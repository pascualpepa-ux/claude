import type { AssetData, AssetStats, Band, FactorId, FactorResult, Horizon, ScoreResult } from "./types";

/** Pesos base por horizonte. A corto plazo pesa más el precio; a largo, los fundamentales. */
export const WEIGHTS: Record<Horizon, Record<FactorId, number>> = {
  "1m": { momentum: 0.32, volatility: 0.22, sentiment: 0.2, analysts: 0.12, valuation: 0.07, growth: 0.07 },
  "6m": { momentum: 0.24, volatility: 0.15, sentiment: 0.13, analysts: 0.2, valuation: 0.14, growth: 0.14 },
  "1y": { momentum: 0.15, volatility: 0.12, sentiment: 0.08, analysts: 0.2, valuation: 0.22, growth: 0.23 },
  "5y": { momentum: 0.05, volatility: 0.1, sentiment: 0.03, analysts: 0.12, valuation: 0.32, growth: 0.38 },
};

export const FACTOR_LABELS: Record<FactorId, string> = {
  momentum: "Momentum de precio",
  valuation: "Valoración",
  growth: "Crecimiento de ganancias",
  analysts: "Consenso de analistas",
  volatility: "Estabilidad (volatilidad)",
  sentiment: "Sentimiento de noticias",
};

const clamp = (x: number, lo = 0, hi = 100) => Math.max(lo, Math.min(hi, x));
/** Mapea un valor real a 0-100 con una curva suave (sigmoide). */
const sig = (x: number) => 100 / (1 + Math.exp(-x));
const pct = (x: number, digits = 1) => `${x >= 0 ? "+" : ""}${(x * 100).toFixed(digits)}%`;

function sma(series: number[], n: number) {
  const s = series.slice(-n);
  return s.reduce((a, b) => a + b, 0) / s.length;
}

function ret(series: number[], days: number) {
  const last = series[series.length - 1];
  const prev = series[Math.max(0, series.length - 1 - days)];
  return last / prev - 1;
}

export function computeStats(a: AssetData): AssetStats {
  const s = a.series;
  const rets: number[] = [];
  for (let i = 1; i < s.length; i++) rets.push(Math.log(s[i] / s[i - 1]));
  const mean = rets.reduce((x, y) => x + y, 0) / rets.length;
  const variance = rets.reduce((x, y) => x + (y - mean) ** 2, 0) / Math.max(1, rets.length - 1);
  let peak = s[0];
  let mdd = 0;
  for (const p of s) {
    peak = Math.max(peak, p);
    mdd = Math.min(mdd, p / peak - 1);
  }
  const total = a.analysts ? a.analysts.buy + a.analysts.hold + a.analysts.sell : 0;
  const sentiment = a.news.length ? a.news.reduce((x, n) => x + n.sentiment, 0) / a.news.length : 0;
  return {
    ret1m: ret(s, 21),
    ret3m: ret(s, 63),
    ret6m: ret(s, 126),
    ret1y: ret(s, s.length - 1),
    volatility: Math.sqrt(variance * 252),
    maxDrawdown: mdd,
    sma50: sma(s, 50),
    sma200: sma(s, 200),
    upside: a.targetPrice ? a.targetPrice / a.price - 1 : null,
    buyRatio: total > 0 ? a.analysts!.buy / total : null,
    sentiment,
  };
}

function factorMomentum(a: AssetData, st: AssetStats): [number, string] {
  const trend = a.price / st.sma200 - 1;
  const x = st.ret1m * 6 + st.ret3m * 3 + st.ret6m * 1.5 + trend * 3;
  const score = clamp(sig(x * 1.6));
  const dir = trend >= 0 ? "por encima" : "por debajo";
  const txt =
    score >= 60
      ? `Tendencia alcista: ${pct(st.ret3m)} en 3 meses y cotiza ${dir} de su media de 200 días.`
      : score <= 40
        ? `Tendencia débil: ${pct(st.ret3m)} en 3 meses y cotiza ${dir} de su media de 200 días.`
        : `Precio sin una dirección clara: ${pct(st.ret3m)} en 3 meses.`;
  return [score, txt];
}

function factorValuation(a: AssetData): [number | null, string] {
  const pe = a.forwardPe ?? a.pe;
  if (pe == null || pe <= 0) return [null, "No aplica: este activo no tiene ganancias que valorar (P/E)."];
  const rel = pe / a.sectorPe;
  let x = -(rel - 1) * 3.2;
  if (a.forwardPe && a.pe && a.forwardPe < a.pe) x += 0.25; // se espera que las ganancias crezcan
  const score = clamp(sig(x));
  const ref = a.type === "ETF" ? "el mercado" : "su sector";
  const txt =
    rel < 0.9
      ? `Barata: P/E futuro de ${pe.toFixed(1)} frente a ${a.sectorPe} de ${ref}.`
      : rel > 1.15
        ? `Cara: paga ${pe.toFixed(1)} veces ganancias futuras frente a ${a.sectorPe} de ${ref}.`
        : `Precio razonable: P/E futuro de ${pe.toFixed(1)}, en línea con ${ref} (${a.sectorPe}).`;
  return [score, txt];
}

function factorGrowth(a: AssetData): [number | null, string] {
  if (a.epsGrowth == null) return [null, "No aplica: activo sin ganancias corporativas (bonos, oro…)."];
  const score = clamp(sig((a.epsGrowth - 8) / 9));
  const txt =
    a.epsGrowth >= 15
      ? `Ganancias creciendo fuerte: ${a.epsGrowth.toFixed(1)}% anual esperado.`
      : a.epsGrowth >= 5
        ? `Crecimiento moderado de ganancias: ${a.epsGrowth.toFixed(1)}% anual.`
        : a.epsGrowth >= 0
          ? `Ganancias casi estancadas: ${a.epsGrowth.toFixed(1)}% anual.`
          : `Ganancias en caída: ${a.epsGrowth.toFixed(1)}% anual.`;
  return [score, txt];
}

function factorAnalysts(st: AssetStats): [number | null, string] {
  if (st.buyRatio == null) return [null, "No aplica: los ETFs no tienen cobertura de analistas."];
  const upsideScore = st.upside != null ? sig(st.upside * 9) : 50;
  const score = clamp(st.buyRatio * 100 * 0.55 + upsideScore * 0.45);
  const up = st.upside != null ? ` Precio objetivo medio: ${pct(st.upside)} vs. hoy.` : "";
  return [score, `${Math.round(st.buyRatio * 100)}% de los analistas recomienda comprar.${up}`];
}

function factorVolatility(st: AssetStats): [number, string] {
  const score = clamp(sig((0.3 - st.volatility) * 9));
  const v = (st.volatility * 100).toFixed(0);
  const txt =
    st.volatility < 0.18
      ? `Movimientos tranquilos: volatilidad anual del ${v}%.`
      : st.volatility < 0.32
        ? `Volatilidad media del ${v}% anual: espera subidas y bajadas normales.`
        : `Muy volátil (${v}% anual): puede moverse mucho en poco tiempo.`;
  return [score, txt];
}

function factorSentiment(a: AssetData, st: AssetStats): [number, string] {
  if (!a.news.length) return [50, "Sin noticias recientes relevantes."];
  const score = clamp(50 + st.sentiment * 55);
  const txt =
    st.sentiment > 0.2
      ? `Noticias recientes mayormente positivas (${a.news.length} analizadas).`
      : st.sentiment < -0.2
        ? `Noticias recientes mayormente negativas (${a.news.length} analizadas).`
        : `Noticias mixtas o neutrales (${a.news.length} analizadas).`;
  return [score, txt];
}

export function bandFor(score: number): Band {
  if (score < 25) return { id: "helado", label: "Helado", color: "#3b82f6", summary: "Poco atractivo para este horizonte." };
  if (score < 42) return { id: "frio", label: "Frío", color: "#38bdf8", summary: "Más señales en contra que a favor." };
  if (score < 58) return { id: "templado", label: "Templado", color: "#a3a3a3", summary: "Señales mixtas: ni frío ni caliente." };
  if (score < 75) return { id: "caliente", label: "Caliente", color: "#f97316", summary: "Buenas señales para este horizonte." };
  return { id: "rojo", label: "Al rojo vivo", color: "#ef4444", summary: "Señales muy fuertes a favor." };
}

/** Color del gauge interpolado de azul (frío) a rojo (caliente). */
export function heatColor(score: number): string {
  const stops = [
    [0, [59, 130, 246]],
    [35, [56, 189, 248]],
    [50, [163, 163, 163]],
    [70, [249, 115, 22]],
    [100, [239, 68, 68]],
  ] as const;
  for (let i = 1; i < stops.length; i++) {
    const [p1, c1] = stops[i];
    const [p0, c0] = stops[i - 1];
    if (score <= p1) {
      const t = (score - p0) / (p1 - p0);
      const c = c0.map((v, k) => Math.round(v + (c1[k] - v) * t));
      return `rgb(${c[0]},${c[1]},${c[2]})`;
    }
  }
  return "rgb(239,68,68)";
}

export function scoreAsset(a: AssetData, horizon: Horizon): ScoreResult {
  const st = computeStats(a);
  const raw: Record<FactorId, [number | null, string]> = {
    momentum: factorMomentum(a, st),
    valuation: factorValuation(a),
    growth: factorGrowth(a),
    analysts: factorAnalysts(st),
    volatility: factorVolatility(st),
    sentiment: factorSentiment(a, st),
  };
  const w = WEIGHTS[horizon];
  // Un factor que no aplica (p. ej. P/E de un bono) cuenta como neutral (50) con su peso,
  // para no premiar artificialmente a los activos sin fundamentales.
  const factors: FactorResult[] = (Object.keys(raw) as FactorId[]).map((id) => ({
    id,
    label: FACTOR_LABELS[id],
    score: raw[id][0] == null ? null : Math.round(raw[id][0]!),
    weight: w[id],
    explanation: raw[id][0] == null ? `${raw[id][1]} Cuenta como neutral (50).` : raw[id][1],
  }));
  const score = Math.round(factors.reduce((s, f) => s + (f.score ?? 50) * f.weight, 0));
  return { score, band: bandFor(score), horizon, factors: factors.sort((x, y) => y.weight - x.weight), stats: st };
}
