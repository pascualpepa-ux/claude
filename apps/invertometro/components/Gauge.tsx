"use client";
import { useEffect, useRef, useState } from "react";
import { heatColor } from "@/lib/score";

function useCountUp(target: number, ms = 1100) {
  const [v, setV] = useState(0);
  const from = useRef(0);
  useEffect(() => {
    const start = performance.now();
    const f0 = from.current;
    let raf = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / ms);
      const e = 1 - Math.pow(1 - t, 3);
      const val = f0 + (target - f0) * e;
      setV(val);
      if (t < 1) raf = requestAnimationFrame(tick);
      else from.current = target;
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, ms]);
  return v;
}

const TICKS = 50;

/** Medidor principal del Invertómetro (semicírculo 0-100, azul frío → rojo caliente). */
export function Gauge({ score, label, sublabel }: { score: number; label: string; sublabel?: string }) {
  const v = useCountUp(score);
  const cx = 160, cy = 160, r = 128;
  const angle = (s: number) => Math.PI * (1 - s / 100); // 0 → izquierda, 100 → derecha
  const needleA = angle(v);
  const color = heatColor(v);

  return (
    <div className="relative mx-auto w-full max-w-[360px]">
      <svg viewBox="0 0 320 192" className="w-full" role="img" aria-label={`Invertómetro: ${score} de 100, ${label}`}>
        <defs>
          <radialGradient id="glow" cx="50%" cy="100%" r="70%">
            <stop offset="0%" stopColor={color} stopOpacity="0.28" />
            <stop offset="100%" stopColor={color} stopOpacity="0" />
          </radialGradient>
        </defs>
        <path d={`M ${cx - r - 16} ${cy} A ${r + 16} ${r + 16} 0 0 1 ${cx + r + 16} ${cy} Z`} fill="url(#glow)" />
        {Array.from({ length: TICKS + 1 }, (_, i) => {
          const s = (i / TICKS) * 100;
          const a = angle(s);
          const major = i % 5 === 0;
          const r1 = r - (major ? 20 : 14);
          const lit = s <= v + 0.01;
          return (
            <line
              key={i}
              x1={cx + Math.cos(a) * r1}
              y1={cy - Math.sin(a) * r1}
              x2={cx + Math.cos(a) * r}
              y2={cy - Math.sin(a) * r}
              stroke={lit ? heatColor(s) : "#232736"}
              strokeWidth={major ? 4 : 3}
              strokeLinecap="round"
            />
          );
        })}
        {[0, 25, 50, 75, 100].map((s) => {
          const a = angle(s);
          return (
            <text key={s} x={cx + Math.cos(a) * (r + 16)} y={cy - Math.sin(a) * (r + 16) + 4} textAnchor="middle" fontSize="10" fill="#5b6174" fontFamily="ui-monospace, monospace">
              {s}
            </text>
          );
        })}
        <text x={cx - r} y={cy + 24} textAnchor="middle" fontSize="10" fontWeight="600" fill="#3b82f6" letterSpacing="1">FRÍO</text>
        <text x={cx + r} y={cy + 24} textAnchor="middle" fontSize="10" fontWeight="600" fill="#ef4444" letterSpacing="1">CALIENTE</text>
        <g>
          <line
            x1={cx}
            y1={cy}
            x2={cx + Math.cos(needleA) * (r - 30)}
            y2={cy - Math.sin(needleA) * (r - 30)}
            stroke={color}
            strokeWidth="3.5"
            strokeLinecap="round"
            style={{ filter: `drop-shadow(0 0 6px ${color})` }}
          />
          <circle cx={cx} cy={cy} r="9" fill="#0e1017" stroke={color} strokeWidth="3" />
        </g>
      </svg>
      <div className="-mt-1 flex flex-col items-center">
        <div className="font-mono text-5xl font-semibold tabular-nums tracking-tight" style={{ color }}>
          {Math.round(v)}
        </div>
        <div className="mt-1 text-sm font-medium text-ink">{label}</div>
        {sublabel && <div className="text-center text-xs text-mute">{sublabel}</div>}
      </div>
    </div>
  );
}

/** Anillo compacto para listas. */
export function MiniGauge({ score, size = 44 }: { score: number; size?: number }) {
  const r = (size - 6) / 2;
  const c = 2 * Math.PI * r;
  const arc = c * 0.75;
  const color = heatColor(score);
  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="rotate-[135deg]">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#1f2330" strokeWidth="4" strokeDasharray={`${arc} ${c}`} strokeLinecap="round" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth="4"
          strokeDasharray={`${(arc * score) / 100} ${c}`}
          strokeLinecap="round"
          style={{ transition: "stroke-dasharray .8s cubic-bezier(.2,.8,.2,1), stroke .5s" }}
        />
      </svg>
      <span className="absolute inset-0 grid place-items-center font-mono text-[13px] font-semibold tabular-nums" style={{ color }}>
        {score}
      </span>
    </div>
  );
}
