import { describe, expect, it } from "vitest";
import { scoreAsset, bandFor, WEIGHTS } from "@/lib/score";
import { buildProfile, profileFromPoints } from "@/lib/profile";
import type { AssetData } from "@/lib/types";

function asset(over: Partial<AssetData> = {}, trend = 0.001, noise = 0.01): AssetData {
  const series = [100];
  for (let i = 1; i < 252; i++) series.push(series[i - 1] * (1 + trend + (i % 2 ? noise : -noise)));
  return {
    ticker: "TST", name: "Test", type: "Acción", sector: "X", description: "", price: series[251], changePct: 0,
    currency: "USD", pe: 20, forwardPe: 18, sectorPe: 20, epsGrowth: 10, dividendYield: 1,
    analysts: { buy: 10, hold: 5, sell: 1 }, targetPrice: series[251] * 1.1, series, news: [], source: "demo",
    updatedAt: 0, ...over,
  };
}

describe("pesos por horizonte", () => {
  it("suman 1 en cada horizonte", () => {
    for (const w of Object.values(WEIGHTS)) expect(Object.values(w).reduce((a, b) => a + b, 0)).toBeCloseTo(1, 5);
  });
  it("el momentum pesa más a 1 mes y los fundamentales a 5 años", () => {
    expect(WEIGHTS["1m"].momentum).toBeGreaterThan(WEIGHTS["5y"].momentum);
    expect(WEIGHTS["5y"].growth + WEIGHTS["5y"].valuation).toBeGreaterThan(WEIGHTS["1m"].growth + WEIGHTS["1m"].valuation);
  });
});

describe("scoreAsset", () => {
  it("devuelve un puntaje entre 0 y 100", () => {
    for (const h of ["1m", "6m", "1y", "5y"] as const) {
      const s = scoreAsset(asset(), h);
      expect(s.score).toBeGreaterThanOrEqual(0);
      expect(s.score).toBeLessThanOrEqual(100);
    }
  });
  it("tendencia alcista puntúa más que bajista a 1 mes", () => {
    expect(scoreAsset(asset({}, 0.003), "1m").score).toBeGreaterThan(scoreAsset(asset({}, -0.003), "1m").score);
  });
  it("activo barato y con crecimiento puntúa más a 5 años", () => {
    const good = asset({ forwardPe: 12, epsGrowth: 25 });
    const bad = asset({ forwardPe: 45, epsGrowth: -5 });
    expect(scoreAsset(good, "5y").score).toBeGreaterThan(scoreAsset(bad, "5y").score + 15);
  });
  it("un factor que no aplica cuenta como neutral (ETF sin analistas)", () => {
    const s = scoreAsset(asset({ type: "ETF", analysts: null, targetPrice: null }), "1y");
    const analysts = s.factors.find((f) => f.id === "analysts")!;
    expect(analysts.score).toBeNull();
    expect(s.factors.reduce((a, f) => a + f.weight, 0)).toBeCloseTo(1, 5);
    const expected = s.factors.reduce((a, f) => a + (f.score ?? 50) * f.weight, 0);
    expect(s.score).toBe(Math.round(expected));
  });
});

describe("bandas y perfil", () => {
  it("bandas de frío a caliente", () => {
    expect(bandFor(10).id).toBe("helado");
    expect(bandFor(50).id).toBe("templado");
    expect(bandFor(90).id).toBe("rojo");
  });
  it("perfil según puntos", () => {
    expect(profileFromPoints(3)).toBe("Conservador");
    expect(profileFromPoints(10)).toBe("Moderado");
    expect(profileFromPoints(18)).toBe("Agresivo");
  });
  it("construye un perfil agresivo con respuestas de riesgo alto", () => {
    const p = buildProfile({ amount: ">50k", horizon: "5y", drop: "buy", experience: "pro", goal: "growth", share: "<10" });
    expect(p.profile).toBe("Agresivo");
    expect(p.horizon).toBe("5y");
  });
});
