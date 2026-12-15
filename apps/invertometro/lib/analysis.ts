import type { AIAnalysis, AssetData, Horizon, RiskProfile, ScoreResult } from "./types";
import { HORIZONS } from "./types";
import { profileFit } from "./profile";

const hLabel = (h: Horizon) => HORIZONS.find((x) => x.id === h)!.long;
const pct = (x: number) => `${x >= 0 ? "+" : ""}${(x * 100).toFixed(1)}%`;

/** Análisis por reglas: se usa cuando no hay ANTHROPIC_API_KEY o la API falla. */
export function ruleAnalysis(a: AssetData, s: ScoreResult, profile: RiskProfile | null): AIAnalysis {
  const sorted = s.factors.filter((f) => f.score != null).sort((x, y) => y.score! - x.score!);
  const best = sorted.slice(0, 2);
  const worst = sorted.slice(-2).reverse();
  const summary = [
    `${a.name} obtiene ${s.score}/100 en el Invertómetro a ${hLabel(s.horizon)}: «${s.band.label}». ${s.band.summary}`,
    `En el último año rindió ${pct(s.stats.ret1y)}, con una volatilidad anual del ${(s.stats.volatility * 100).toFixed(0)}% y una caída máxima de ${pct(s.stats.maxDrawdown)}.`,
    `Lo que más suma: ${best.map((f) => f.label.toLowerCase()).join(" y ")}. Lo que más resta: ${worst.map((f) => f.label.toLowerCase()).join(" y ")}.`,
  ];
  if (s.stats.upside != null) summary.push(`Los analistas ven un precio objetivo ${pct(s.stats.upside)} respecto del actual.`);
  return {
    summary,
    pros: best.map((f) => f.explanation),
    risks: worst.map((f) => f.explanation),
    profileFit: profile ? profileFit(profile, s.stats.volatility).text : "Completá tu perfil para ver si este activo encaja con vos.",
    generatedBy: "reglas",
  };
}

function buildPrompt(a: AssetData, s: ScoreResult, profile: RiskProfile | null) {
  const facts = {
    activo: `${a.name} (${a.ticker}) — ${a.type}, ${a.sector}`,
    precio: a.price,
    horizonte: hLabel(s.horizon),
    invertometro: `${s.score}/100 (${s.band.label})`,
    factores: s.factors.map((f) => ({ factor: f.label, puntaje: f.score, peso: `${Math.round(f.weight * 100)}%`, dato: f.explanation })),
    rendimiento: { "1m": pct(s.stats.ret1m), "3m": pct(s.stats.ret3m), "1a": pct(s.stats.ret1y) },
    volatilidadAnual: `${(s.stats.volatility * 100).toFixed(0)}%`,
    caidaMaxima: pct(s.stats.maxDrawdown),
    peActual: a.pe,
    peFuturo: a.forwardPe,
    peSector: a.sectorPe,
    crecimientoGanancias: a.epsGrowth,
    dividendo: `${a.dividendYield}%`,
    titulares: a.news.slice(0, 6).map((n) => n.headline),
    perfilUsuario: profile ?? "desconocido",
  };
  return `Sos el analista de "Invertómetro", una app que ayuda a personas comunes a entender inversiones. Con SOLO estos datos, escribí un análisis claro en español rioplatense neutro, sin jerga innecesaria y sin inventar cifras que no estén abajo.

DATOS:
${JSON.stringify(facts, null, 2)}

Respondé ÚNICAMENTE con un JSON válido con esta forma exacta:
{
  "summary": ["3 a 5 oraciones cortas que expliquen la situación del activo para el horizonte indicado"],
  "pros": ["2 o 3 puntos a favor, concretos"],
  "risks": ["2 o 3 riesgos, concretos"],
  "profileFit": "1-2 oraciones sobre si encaja con el perfil del usuario y cómo dimensionar la posición"
}
No des órdenes de compra/venta; es información educativa, no asesoramiento financiero.`;
}

export async function claudeAnalysis(a: AssetData, s: ScoreResult, profile: RiskProfile | null): Promise<AIAnalysis> {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) return ruleAnalysis(a, s, profile);
  const model = process.env.ANTHROPIC_MODEL || "claude-sonnet-5-5";
  try {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "content-type": "application/json", "x-api-key": key, "anthropic-version": "2023-06-01" },
      body: JSON.stringify({ model, max_tokens: 900, messages: [{ role: "user", content: buildPrompt(a, s, profile) }] }),
      signal: AbortSignal.timeout(30000),
    });
    if (!res.ok) throw new Error(`Anthropic ${res.status}`);
    const data = (await res.json()) as { content: { type: string; text?: string }[] };
    const text = data.content.filter((c) => c.type === "text").map((c) => c.text).join("");
    const json = JSON.parse(text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1));
    const arr = (x: unknown) => (Array.isArray(x) ? x.map(String).slice(0, 5) : []);
    const out: AIAnalysis = {
      summary: arr(json.summary),
      pros: arr(json.pros),
      risks: arr(json.risks),
      profileFit: String(json.profileFit ?? ""),
      generatedBy: "claude",
      model,
    };
    if (!out.summary.length) throw new Error("respuesta vacía");
    return out;
  } catch (err) {
    console.error("[analysis] fallback a reglas:", err);
    return ruleAnalysis(a, s, profile);
  }
}
