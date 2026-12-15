import { NextResponse } from "next/server";
import { getAsset } from "@/lib/market";
import { scoreAsset } from "@/lib/score";
import type { Horizon } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET(_req: Request, { params }: { params: { ticker: string } }) {
  const asset = await getAsset(params.ticker);
  if (!asset) return NextResponse.json({ error: "Activo no encontrado" }, { status: 404 });
  const scores = Object.fromEntries((["1m", "6m", "1y", "5y"] as Horizon[]).map((h) => [h, scoreAsset(asset, h)]));
  return NextResponse.json({ asset, scores });
}
