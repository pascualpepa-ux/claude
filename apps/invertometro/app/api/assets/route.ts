import { NextResponse } from "next/server";
import { getAllAssets, dataMode } from "@/lib/market";
import { scoreAsset } from "@/lib/score";
import type { AssetSummary, Horizon } from "@/lib/types";

export const dynamic = "force-dynamic";
const VALID: Horizon[] = ["1m", "6m", "1y", "5y"];

export async function GET(req: Request) {
  const h = new URL(req.url).searchParams.get("h") as Horizon;
  const horizon: Horizon = VALID.includes(h) ? h : "1y";
  const assets = await getAllAssets();
  const items: AssetSummary[] = assets.map((a) => {
    const s = scoreAsset(a, horizon);
    return {
      ticker: a.ticker, name: a.name, type: a.type, sector: a.sector,
      price: a.price, changePct: a.changePct, score: s.score, band: s.band,
      volatility: s.stats.volatility,
      spark: a.series.filter((_, i) => i % 4 === 0 || i === a.series.length - 1),
      source: a.source,
    };
  });
  items.sort((x, y) => y.score - x.score);
  return NextResponse.json({ horizon, mode: dataMode(), items });
}
