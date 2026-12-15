"use client";
import { useMemo, useRef, useState } from "react";

export function Sparkline({ data, width = 96, height = 32 }: { data: number[]; width?: number; height?: number }) {
  const min = Math.min(...data), max = Math.max(...data);
  const up = data[data.length - 1] >= data[0];
  const pts = data.map((v, i) => `${(i / (data.length - 1)) * width},${height - 2 - ((v - min) / (max - min || 1)) * (height - 4)}`).join(" ");
  return (
    <svg width={width} height={height} aria-hidden>
      <polyline points={pts} fill="none" stroke={up ? "#22c55e" : "#ef4444"} strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}

const RANGES = [
  { id: "1M", days: 21 },
  { id: "3M", days: 63 },
  { id: "6M", days: 126 },
  { id: "1A", days: 252 },
] as const;

export function PriceChart({ series }: { series: number[] }) {
  const [range, setRange] = useState<(typeof RANGES)[number]["id"]>("6M");
  const [hover, setHover] = useState<number | null>(null);
  const ref = useRef<SVGSVGElement>(null);
  const W = 640, H = 220, P = 8;

  const data = useMemo(() => series.slice(-RANGES.find((r) => r.id === range)!.days), [series, range]);
  const min = Math.min(...data), max = Math.max(...data);
  const x = (i: number) => P + (i / (data.length - 1)) * (W - 2 * P);
  const y = (v: number) => P + (1 - (v - min) / (max - min || 1)) * (H - 2 * P);
  const up = data[data.length - 1] >= data[0];
  const color = up ? "#22c55e" : "#ef4444";
  const line = data.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join("");
  const area = `${line} L${x(data.length - 1)},${H} L${x(0)},${H} Z`;
  const change = data[data.length - 1] / data[0] - 1;
  const hv = hover != null ? data[hover] : null;
  const daysAgo = hover != null ? data.length - 1 - hover : 0;

  const onMove = (e: React.PointerEvent) => {
    const rect = ref.current!.getBoundingClientRect();
    const rel = (e.clientX - rect.left) / rect.width;
    setHover(Math.max(0, Math.min(data.length - 1, Math.round(rel * (data.length - 1)))));
  };

  return (
    <div>
      <div className="mb-3 flex items-end justify-between gap-3">
        <div>
          <div className="font-mono text-2xl font-semibold tabular-nums text-ink">US${(hv ?? data[data.length - 1]).toFixed(2)}</div>
          <div className="text-xs text-mute">
            {hover != null ? (daysAgo === 0 ? "Hoy" : `Hace ${daysAgo} sesiones`) : (
              <span style={{ color }}>{change >= 0 ? "+" : ""}{(change * 100).toFixed(2)}% en el período</span>
            )}
          </div>
        </div>
        <div className="flex rounded-lg bg-panel2 p-0.5 text-xs">
          {RANGES.map((r) => (
            <button
              key={r.id}
              onClick={() => setRange(r.id)}
              className={`rounded-md px-2.5 py-1 font-medium transition ${range === r.id ? "bg-line text-ink" : "text-mute hover:text-ink"}`}
            >
              {r.id}
            </button>
          ))}
        </div>
      </div>
      <svg
        ref={ref}
        viewBox={`0 0 ${W} ${H}`}
        className="h-[200px] w-full touch-none sm:h-[220px]"
        preserveAspectRatio="none"
        onPointerMove={onMove}
        onPointerLeave={() => setHover(null)}
      >
        <defs>
          <linearGradient id="area" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.25" />
            <stop offset="100%" stopColor={color} stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0.25, 0.5, 0.75].map((f) => (
          <line key={f} x1={0} x2={W} y1={H * f} y2={H * f} stroke="#1a1d28" strokeDasharray="3 5" vectorEffect="non-scaling-stroke" />
        ))}
        <path d={area} fill="url(#area)" />
        <path d={line} fill="none" stroke={color} strokeWidth="2" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
        {hover != null && (
          <>
            <line x1={x(hover)} x2={x(hover)} y1={0} y2={H} stroke="#5b6174" strokeDasharray="2 3" vectorEffect="non-scaling-stroke" />
            <circle cx={x(hover)} cy={y(data[hover])} r="4" fill={color} stroke="#07080c" strokeWidth="2" vectorEffect="non-scaling-stroke" />
          </>
        )}
      </svg>
    </div>
  );
}
