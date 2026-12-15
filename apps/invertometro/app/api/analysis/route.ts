import { NextResponse } from "next/server";
import { getAsset } from "@/lib/market";
import { scoreAsset } from "@/lib/score";
import { claudeAnalysis } from "@/lib/analysis";
import type { Horizon, RiskProfile } from "@/lib/types";

export const dynamic = "force-dynamic";

const cache = new Map<string, { at: number; data: unknown }>();
const TTL = 30 * 60 * 1000;

export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as { ticker?: string; horizon?: Horizon; profile?: RiskProfile };
  const horizon: Horizon = ["1m", "6m", "1y", "5y"].includes(body.horizon ?? "") ? body.horizon! : "1y";
  const profile: RiskProfile | null = ["Conservador", "Moderado", "Agresivo"].includes(body.profile ?? "") ? body.profile! : null;
  const asset = body.ticker ? await getAsset(body.ticker) : null;
  if (!asset) return NextResponse.json({ error: "Activo no encontrado" }, { status: 404 });

  const key = `${asset.ticker}:${horizon}:${profile}`;
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < TTL) return NextResponse.json(hit.data);

  const data = await claudeAnalysis(asset, scoreAsset(asset, horizon), profile);
  cache.set(key, { at: Date.now(), data });
  return NextResponse.json(data);
}
