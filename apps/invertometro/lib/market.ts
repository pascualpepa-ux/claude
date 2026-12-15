import type { AssetData, NewsItem } from "./types";
import { UNIVERSE, findEntry, type UniverseEntry } from "./universe";

/* ---------- Serie de precios demo (determinística por ticker y día) ---------- */

function hash(str: string) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619);
  return h >>> 0;
}

function rng(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function gauss(r: () => number) {
  const u = Math.max(1e-9, r());
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * r());
}

/** Genera ~1 año (252 sesiones) de cierres que terminan exactamente en `last`. */
export function demoSeries(e: UniverseEntry, last: number, days = 252): number[] {
  const day = Math.floor(Date.now() / 86_400_000);
  const r = rng(hash(e.ticker) ^ day);
  const dt = 1 / 252;
  const out = [1];
  for (let i = 1; i < days; i++) {
    const shock = gauss(r) * e.vol * Math.sqrt(dt);
    out.push(out[i - 1] * Math.exp((e.drift - 0.5 * e.vol ** 2) * dt + shock));
  }
  const k = last / out[out.length - 1];
  return out.map((p) => +(p * k).toFixed(2));
}

function demoAsset(e: UniverseEntry): AssetData {
  const series = demoSeries(e, e.price);
  const prev = series[series.length - 2];
  return {
    ticker: e.ticker,
    name: e.name,
    type: e.type,
    sector: e.sector,
    description: e.description,
    price: e.price,
    changePct: (e.price / prev - 1) * 100,
    currency: "USD",
    pe: e.pe,
    forwardPe: e.forwardPe,
    sectorPe: e.sectorPe,
    epsGrowth: e.epsGrowth,
    dividendYield: e.dividendYield,
    analysts: e.analysts,
    targetPrice: e.targetPrice,
    series,
    news: e.news.map((n) => ({
      headline: n.headline,
      source: n.source,
      sentiment: n.sentiment,
      datetime: Date.now() - n.daysAgo * 86_400_000,
    })),
    source: "demo",
    updatedAt: Date.now(),
  };
}

/* ---------- Finnhub (opcional, si existe FINNHUB_API_KEY) ---------- */

const FINNHUB = "https://finnhub.io/api/v1";

async function fh<T>(path: string): Promise<T | null> {
  const key = process.env.FINNHUB_API_KEY;
  if (!key) return null;
  try {
    const res = await fetch(`${FINNHUB}${path}${path.includes("?") ? "&" : "?"}token=${key}`, {
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(6000),
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

const POS = ["supera", "beat", "record", "récord", "surge", "soars", "jumps", "rally", "upgrade", "growth", "strong", "raises", "gains", "approval", "buy", "tops", "rises"];
const NEG = ["miss", "falls", "drops", "plunge", "downgrade", "lawsuit", "probe", "weak", "cuts", "loss", "slump", "fraud", "recall", "decline", "warns", "sell-off", "tumbles"];

/** Sentimiento simple por palabras clave para titulares en inglés/español (-1..1). */
export function headlineSentiment(text: string): number {
  const t = text.toLowerCase();
  const p = POS.filter((w) => t.includes(w)).length;
  const n = NEG.filter((w) => t.includes(w)).length;
  if (p + n === 0) return 0;
  return Math.max(-1, Math.min(1, (p - n) / (p + n)));
}

async function liveAsset(e: UniverseEntry): Promise<AssetData> {
  const base = demoAsset(e);
  if (!process.env.FINNHUB_API_KEY) return base;

  const to = new Date();
  const from = new Date(Date.now() - 14 * 86_400_000);
  const d = (x: Date) => x.toISOString().slice(0, 10);

  const [quote, metric, recs, news] = await Promise.all([
    fh<{ c: number; dp: number }>(`/quote?symbol=${e.ticker}`),
    fh<{ metric: Record<string, number | null> }>(`/stock/metric?symbol=${e.ticker}&metric=all`),
    fh<{ buy: number; strongBuy: number; hold: number; sell: number; strongSell: number }[]>(`/stock/recommendation?symbol=${e.ticker}`),
    e.type === "Acción"
      ? fh<{ headline: string; source: string; datetime: number; url: string }[]>(`/company-news?symbol=${e.ticker}&from=${d(from)}&to=${d(to)}`)
      : Promise.resolve(null),
  ]);

  if (!quote || !quote.c) return base;

  const m = metric?.metric ?? {};
  const rec = recs?.[0];
  const liveNews: NewsItem[] | null = news?.length
    ? news.slice(0, 8).map((n) => ({
        headline: n.headline,
        source: n.source,
        datetime: n.datetime * 1000,
        url: n.url,
        sentiment: headlineSentiment(n.headline),
      }))
    : null;

  // La serie histórica diaria requiere plan pago en Finnhub: escalamos la serie
  // de referencia para que termine en el precio real.
  const series = demoSeries(e, quote.c);
  const num = (v: unknown) => (typeof v === "number" && isFinite(v) ? v : null);

  return {
    ...base,
    price: quote.c,
    changePct: quote.dp ?? base.changePct,
    pe: num(m.peTTM) ?? num(m.peExclExtraTTM) ?? base.pe,
    epsGrowth: num(m.epsGrowthTTMYoy) ?? base.epsGrowth,
    dividendYield: num(m.currentDividendYieldTTM) ?? base.dividendYield,
    analysts: rec ? { buy: rec.buy + rec.strongBuy, hold: rec.hold, sell: rec.sell + rec.strongSell } : base.analysts,
    // Escala el precio objetivo de referencia al precio actual si no hay dato propio.
    targetPrice: base.targetPrice ? +(base.targetPrice * (quote.c / e.price)).toFixed(2) : null,
    series,
    news: liveNews ?? base.news,
    source: "live",
    updatedAt: Date.now(),
  };
}

export async function getAsset(ticker: string): Promise<AssetData | null> {
  const e = findEntry(ticker);
  if (!e) return null;
  return liveAsset(e);
}

export async function getAllAssets(): Promise<AssetData[]> {
  return Promise.all(UNIVERSE.map(liveAsset));
}

export function dataMode(): "live" | "demo" {
  return process.env.FINNHUB_API_KEY ? "live" : "demo";
}
