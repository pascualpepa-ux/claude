"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Card, HorizonTabs, Skeleton, fmtPct } from "@/components/ui";
import { MiniGauge } from "@/components/Gauge";
import { Sparkline } from "@/components/Charts";
import { useHorizon, useProfile, useWatchlist } from "@/lib/store";
import { PROFILE_INFO } from "@/lib/profile";
import { HORIZONS, type AssetSummary, type Horizon } from "@/lib/types";
import { heatColor } from "@/lib/score";

type Filter = "todos" | "Acción" | "ETF" | "favoritos" | "perfil";

export default function Home() {
  const [profile, , profileReady] = useProfile();
  const [savedH, setSavedH] = useHorizon();
  const horizon: Horizon = savedH ?? profile?.horizon ?? "1y";
  const { list: watch, toggle } = useWatchlist();
  const [data, setData] = useState<{ items: AssetSummary[]; mode: string } | null>(null);
  const [error, setError] = useState(false);
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<Filter>("todos");

  useEffect(() => {
    let alive = true;
    setError(false);
    fetch(`/api/assets?h=${horizon}`)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d) => alive && setData(d))
      .catch(() => alive && setError(true));
    return () => {
      alive = false;
    };
  }, [horizon]);

  const items = useMemo(() => {
    if (!data) return [];
    const maxVol = profile ? PROFILE_INFO[profile.profile].maxVol : 1;
    return data.items.filter((a) => {
      if (q && !`${a.ticker} ${a.name} ${a.sector}`.toLowerCase().includes(q.toLowerCase())) return false;
      if (filter === "Acción" || filter === "ETF") return a.type === filter;
      if (filter === "favoritos") return watch.includes(a.ticker);
      if (filter === "perfil") return a.volatility <= maxVol;
      return true;
    });
  }, [data, q, filter, watch, profile]);

  const top = data?.items.slice(0, 3) ?? [];
  const avg = data ? Math.round(data.items.reduce((s, a) => s + a.score, 0) / data.items.length) : null;
  const hLabel = HORIZONS.find((h) => h.id === horizon)!.long;

  return (
    <div className="animate-fadeUp pb-6 pt-8 sm:pt-12">
      {/* Hero */}
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-xl">
          <p className="mb-3 inline-flex items-center gap-2 rounded-full border border-line bg-panel px-3 py-1 text-xs text-mute">
            <span className={`h-1.5 w-1.5 rounded-full ${data?.mode === "live" ? "bg-good" : "bg-warn"}`} />
            {data?.mode === "live" ? "Datos de mercado en tiempo real" : "Modo demo · datos de referencia"}
          </p>
          <h1 className="text-3xl font-semibold tracking-tight text-ink sm:text-[42px] sm:leading-[1.1]">
            ¿Está <span className="text-cold">frío</span> o <span className="text-hot">caliente</span>?
          </h1>
          <p className="mt-3 text-[15px] leading-relaxed text-mute">
            Cada activo recibe un puntaje de 0 a 100 según tu horizonte de inversión, combinando momentum, valoración,
            crecimiento, analistas, volatilidad y noticias. Siempre te mostramos el porqué.
          </p>
        </div>
        <div className="flex flex-col items-start gap-2 lg:items-end">
          <span className="text-xs uppercase tracking-wider text-dim">Horizonte</span>
          <HorizonTabs value={horizon} onChange={setSavedH} />
        </div>
      </div>

      {/* Perfil CTA */}
      {profileReady && !profile && (
        <Card className="mt-8 flex flex-col items-start justify-between gap-4 overflow-hidden bg-gradient-to-r from-panel to-panel2 p-5 sm:flex-row sm:items-center">
          <div>
            <div className="text-sm font-semibold text-ink">Personalizá tu Invertómetro</div>
            <div className="mt-1 text-sm text-mute">Respondé 6 preguntas (1 minuto) y te decimos qué activos encajan con tu perfil.</div>
          </div>
          <Link href="/perfil" className="shrink-0 rounded-xl bg-ink px-4 py-2.5 text-sm font-semibold text-bg transition hover:bg-white">
            Descubrir mi perfil →
          </Link>
        </Card>
      )}

      {/* Destacados */}
      <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="p-5">
          <div className="text-xs uppercase tracking-wider text-dim">Temperatura del mercado</div>
          {avg == null ? (
            <Skeleton className="mt-3 h-10 w-24" />
          ) : (
            <div className="mt-2 flex items-baseline gap-2">
              <span className="font-mono text-4xl font-semibold tabular-nums" style={{ color: heatColor(avg) }}>{avg}</span>
              <span className="text-sm text-mute">/ 100 promedio</span>
            </div>
          )}
          <div className="mt-2 text-xs text-mute">Horizonte: {hLabel}</div>
        </Card>
        {(top.length ? top : [null, null, null]).map((a, i) =>
          a ? (
            <Link key={a.ticker} href={`/activo/${a.ticker}`} className="group">
              <Card className="h-full p-5 transition group-hover:border-dim">
                <div className="flex items-center justify-between">
                  <span className="text-xs uppercase tracking-wider text-dim">#{i + 1} más caliente</span>
                  <MiniGauge score={a.score} size={40} />
                </div>
                <div className="mt-2 text-lg font-semibold text-ink">{a.ticker}</div>
                <div className="truncate text-sm text-mute">{a.name}</div>
              </Card>
            </Link>
          ) : (
            <Card key={i} className="p-5"><Skeleton className="h-20 w-full" /></Card>
          ),
        )}
      </div>

      {/* Lista */}
      <Card className="mt-6 overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-line p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-xs">
            <svg className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-dim" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" />
            </svg>
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Buscar ticker, empresa o sector"
              className="w-full rounded-xl border border-line bg-bg py-2 pl-9 pr-3 text-sm text-ink placeholder:text-dim focus:border-accent focus:outline-none"
            />
          </div>
          <div className="flex gap-1 overflow-x-auto text-sm">
            {([
              ["todos", "Todos"],
              ["Acción", "Acciones"],
              ["ETF", "ETFs"],
              ["favoritos", "★ Favoritos"],
              ...(profile ? [["perfil", `Aptos ${profile.profile.toLowerCase()}`]] : []),
            ] as [Filter, string][]).map(([id, label]) => (
              <button
                key={id}
                onClick={() => setFilter(id)}
                className={`whitespace-nowrap rounded-lg px-3 py-1.5 transition ${filter === id ? "bg-panel2 text-ink" : "text-mute hover:text-ink"}`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="hidden grid-cols-[2.5rem_1fr_7rem_6rem_6rem_7rem] gap-4 px-4 py-2 text-[11px] uppercase tracking-wider text-dim md:grid">
          <span />
          <span>Activo</span>
          <span className="text-right">Precio</span>
          <span className="text-right">Hoy</span>
          <span className="text-center">1 año</span>
          <span className="text-right">Invertómetro</span>
        </div>

        {error && <div className="p-8 text-center text-sm text-mute">No pudimos cargar los datos. Reintentá en unos segundos.</div>}
        {!data && !error &&
          Array.from({ length: 6 }, (_, i) => (
            <div key={i} className="border-t border-line/60 p-4"><Skeleton className="h-10 w-full" /></div>
          ))}
        {data && items.length === 0 && <div className="p-8 text-center text-sm text-mute">No hay activos que coincidan.</div>}

        <ul>
          {items.map((a) => (
            <li key={a.ticker} className="group relative border-t border-line/60 transition hover:bg-panel2/60">
              <div className="grid grid-cols-[2rem_1fr_auto] items-center gap-3 px-4 py-3 md:grid-cols-[2.5rem_1fr_7rem_6rem_6rem_7rem] md:gap-4">
                <button
                  onClick={() => toggle(a.ticker)}
                  aria-label={watch.includes(a.ticker) ? `Quitar ${a.ticker} de favoritos` : `Agregar ${a.ticker} a favoritos`}
                  className={`relative z-10 text-lg leading-none transition ${watch.includes(a.ticker) ? "text-warn" : "text-line hover:text-mute"}`}
                >
                  ★
                </button>
                <Link href={`/activo/${a.ticker}`} className="min-w-0 after:absolute after:inset-0">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-ink">{a.ticker}</span>
                    <span className="rounded bg-panel2 px-1.5 py-0.5 text-[10px] font-medium uppercase text-mute">{a.type}</span>
                  </div>
                  <div className="truncate text-sm text-mute">{a.name} · {a.sector}</div>
                </Link>
                <div className="hidden text-right font-mono text-sm tabular-nums text-ink md:block">${a.price.toFixed(2)}</div>
                <div className={`hidden text-right font-mono text-sm tabular-nums md:block ${a.changePct >= 0 ? "text-good" : "text-hot"}`}>
                  {fmtPct(a.changePct)}
                </div>
                <div className="hidden justify-center md:flex"><Sparkline data={a.spark} /></div>
                <div className="flex items-center justify-end gap-3">
                  <span className="hidden text-xs font-medium lg:inline" style={{ color: a.band.color }}>{a.band.label}</span>
                  <MiniGauge score={a.score} />
                </div>
              </div>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
