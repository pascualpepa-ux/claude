export type Horizon = "1m" | "6m" | "1y" | "5y";

export const HORIZONS: { id: Horizon; label: string; long: string }[] = [
  { id: "1m", label: "1 mes", long: "1 mes" },
  { id: "6m", label: "6 meses", long: "6 meses" },
  { id: "1y", label: "1 año", long: "1 año" },
  { id: "5y", label: "5+ años", long: "5 años o más" },
];

export type FactorId = "momentum" | "valuation" | "growth" | "analysts" | "volatility" | "sentiment";

export interface NewsItem {
  headline: string;
  source: string;
  datetime: number; // epoch ms
  url?: string;
  sentiment: number; // -1..1
}

export interface AssetData {
  ticker: string;
  name: string;
  type: "Acción" | "ETF";
  sector: string;
  description: string;
  price: number;
  changePct: number; // daily %
  currency: string;
  pe: number | null; // trailing P/E
  forwardPe: number | null;
  sectorPe: number;
  epsGrowth: number | null; // % YoY esperado
  dividendYield: number; // %
  analysts: { buy: number; hold: number; sell: number } | null;
  targetPrice: number | null;
  series: number[]; // ~1 año de cierres diarios
  news: NewsItem[];
  source: "live" | "demo";
  updatedAt: number;
}

export interface FactorResult {
  id: FactorId;
  label: string;
  score: number | null; // 0-100, null = no aplica
  weight: number; // peso efectivo (0-1) en este horizonte
  explanation: string;
}

export interface ScoreResult {
  score: number;
  band: Band;
  horizon: Horizon;
  factors: FactorResult[];
  stats: AssetStats;
}

export interface AssetStats {
  ret1m: number;
  ret3m: number;
  ret6m: number;
  ret1y: number;
  volatility: number; // anualizada (0.25 = 25%)
  maxDrawdown: number; // negativo
  sma50: number;
  sma200: number;
  upside: number | null;
  buyRatio: number | null;
  sentiment: number;
}

export interface Band {
  id: "helado" | "frio" | "templado" | "caliente" | "rojo";
  label: string;
  color: string;
  summary: string;
}

export type RiskProfile = "Conservador" | "Moderado" | "Agresivo";

export interface InvestorProfile {
  profile: RiskProfile;
  points: number;
  horizon: Horizon;
  amount: string;
  goal: string;
  experience: string;
  createdAt: number;
}

export interface AssetSummary {
  ticker: string;
  name: string;
  type: AssetData["type"];
  sector: string;
  price: number;
  changePct: number;
  score: number;
  band: Band;
  volatility: number;
  spark: number[];
  source: AssetData["source"];
}

export interface AIAnalysis {
  summary: string[];
  pros: string[];
  risks: string[];
  profileFit: string;
  generatedBy: "claude" | "reglas";
  model?: string;
}
