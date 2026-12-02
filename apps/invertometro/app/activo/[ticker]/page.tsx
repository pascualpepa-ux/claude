"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Card, HorizonTabs, Skeleton, fmtPct } from "@/components/ui";
import { Gauge } from "@/components/Gauge";
import { PriceChart } from "@/components/Charts";
import { useHorizon, useProfile, useWatchlist } from "@/lib/store";
import { heatColor } from "@/lib/score";
import { profileFit } from "@/lib/profile";
import { HORIZONS, type AIAnalysis, type AssetData, type Horizon, type ScoreResult } from "@/lib/types";

export default function AssetPage() {
  const { ticker } = useParams<{ ticker: string }>();
  const [profile] = useProfile();
  const [savedH, setSavedH] = useHorizon();
  const horizon: Horizon = savedH ?? profile?.horizon ?? "1y";
  const { list, toggle } = useWatchlist();
  const [data, setData] = useState<{ asset: AssetData; scores: Record<Horizon, ScoreResult> } | null>(null);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    fetch(`/api/asset/${ticker}`)
      .then((r) => (r.status === 404 ? (setNotFound(true), null) : r.json()))
      .then((d) => d && setData(d));
  }, [ticker]);

  if (notFound)
    return (
      <div className="py-24 text-center">
        <p className="text-mute">No encontramos «{ticker}».</p>
        <Link href="/" className="mt-4 inline-block text-sm text-accent">← Volver al mercado</Link>
      </div>
    );

  if (!data) return <LoadingState />;

  const { asset: a } = data;
  const s = data.scores[horizon];
  const hLabel = HORIZONS.find((h) => h.id === horizon)!.long;
  const fit = profile ? profileFit(profile.profile, s.stats.volatility) : null;

  return (
    <div className="animate-fadeUp pb-6 pt-6 sm:pt-10">
      <Link href="/" className="text-sm text-mute transition hover:text-ink">← Mercado</Link>

      <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-semibold tracking-tight text-ink">{a.ticker}</h1>
            <span className="rounded-md bg-panel2 px-2 py-0.5 text-xs font-medium uppercase text-mute">{a.type}</span>
            <button
              onClick={() => toggle(a.ticker)}
              className={`text-xl transition ${list.includes(a.ticker) ? "text-warn" : "text-dim hover:text-mute"}`}
              aria-label="Favorito"
            >
              ★
            </button>
          </div>
          <p className="mt-1 text-mute">{a.name} · {a.sector}</p>
          <p className="mt-2 max-w-xl text-sm text-dim">{a.description}</p>
        </div>
        <HorizonTabs value={horizon} onChange={setSavedH} />
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        {/* Gauge */}
        <Card className="p-6">
          <div className="mb-2 flex items-center justify-between text-xs uppercase tracking-wider text-dim">
            <span>Invertómetro</span>
            <span>a {hLabel}</span>
          </div>
          <Gauge score={s.score} label={s.band.label} sublabel={s.band.summary} />
          <div className="mt-5 grid grid-cols-4 gap-2">
            {HORIZONS.map((h) => {
              const v = data.scores[h.id].score;
              return (
                <button
                  key={h.id}
                  onClick={() => setSavedH(h.id)}
                  className={`rounded-xl border px-2 py-2 text-center transition ${h.id === horizon ? "border-dim bg-panel2" : "border-line hover:border-dim"}`}
                >
                  <div className="font-mono text-lg font-semibold tabular-nums" style={{ color: heatColor(v) }}>{v}</div>
                  <div className="text-[11px] text-mute">{h.label}</div>
                </button>
              );
            })}
          </div>
          {fit && (
            <div className={`mt-4 rounded-xl border px-4 py-3 text-sm ${fit.ok ? "border-good/30 bg-good/5 text-ink" : "border-warn/30 bg-warn/5 text-ink"}`}>
              <span className={`mr-1.5 font-semibold ${fit.ok ? "text-good" : "text-warn"}`}>{fit.ok ? "✓ Encaja con vos." : "⚠ Atención."}</span>
              {fit.text}
            </div>
          )}
          {!profile && (
            <Link href="/perfil" className="mt-4 block rounded-xl border border-line px-4 py-3 text-sm text-mute transition hover:border-dim hover:text-ink">
              Creá tu perfil para saber si este activo encaja con vos →
            </Link>
          )}
        </Card>

        {/* Precio */}
        <Card className="p-6">
          <PriceChart series={a.series} />
          <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-3 border-t border-line pt-5 text-sm sm:grid-cols-4">
            {[
              ["Hoy", fmtPct(a.changePct), a.changePct >= 0 ? "text-good" : "text-hot"],
              ["1 año", fmtPct(s.stats.ret1y * 100, 1), s.stats.ret1y >= 0 ? "text-good" : "text-hot"],
              ["P/E futuro", a.forwardPe?.toFixed(1) ?? "—", ""],
              ["P/E sector", a.sectorPe.toFixed(0), ""],
              ["Volatilidad", `${(s.stats.volatility * 100).toFixed(0)}%`, ""],
              ["Caída máx.", fmtPct(s.stats.maxDrawdown * 100, 1), "text-hot"],
              ["Dividendo", `${a.dividendYield.toFixed(2)}%`, ""],
              ["Obj. analistas", a.targetPrice ? `$${a.targetPrice.toFixed(0)}` : "—", ""],
            ].map(([k, v, c]) => (
              <div key={k}>
                <dt className="text-xs text-dim">{k}</dt>
                <dd className={`mt-0.5 font-mono tabular-nums text-ink ${c}`}>{v}</dd>
              </div>
            ))}
          </dl>
        </Card>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        {/* Desglose */}
        <Card className="p-6">
          <div className="flex items-baseline justify-between">
            <h2 className="font-semibold text-ink">¿Por qué {s.score}?</h2>
            <span className="text-xs text-dim">Peso según horizonte</span>
          </div>
          <ul className="mt-5 space-y-5">
            {s.factors.map((f) => (
              <li key={f.id}>
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-ink">{f.label}</span>
                  <span className="flex items-center gap-3">
                    <span className="text-xs text-dim">{f.weight ? `${Math.round(f.weight * 100)}%` : "—"}</span>
                    <span className="w-8 text-right font-mono tabular-nums" style={{ color: f.score == null ? "#5b6174" : heatColor(f.score) }}>
                      {f.score ?? "n/a"}
                    </span>
                  </span>
                </div>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-line">
                  <div
                    className="h-full rounded-full transition-all duration-700"
                    style={{ width: `${f.score ?? 0}%`, background: f.score == null ? "transparent" : heatColor(f.score) }}
                  />
                </div>
                <p className="mt-1.5 text-[13px] leading-snug text-mute">{f.explanation}</p>
              </li>
            ))}
          </ul>
        </Card>

        <div className="flex flex-col gap-4">
          <AIPanel ticker={a.ticker} horizon={horizon} profile={profile?.profile ?? null} />

          {/* Noticias */}
          <Card className="p-6">
            <h2 className="font-semibold text-ink">Noticias recientes</h2>
            <ul className="mt-4 divide-y divide-line">
              {a.news.map((n, i) => {
                const tone = n.sentiment > 0.15 ? ["Positiva", "text-good", "bg-good"] : n.sentiment < -0.15 ? ["Negativa", "text-hot", "bg-hot"] : ["Neutral", "text-mute", "bg-mute"];
                const inner = (
                  <>
                    <p className="text-sm leading-snug text-ink">{n.headline}</p>
                    <div className="mt-1 flex items-center gap-2 text-xs text-dim">
                      <span className={`h-1.5 w-1.5 rounded-full ${tone[2]}`} />
                      <span className={tone[1]}>{tone[0]}</span>
                      <span>·</span>
                      <span>{n.source}</span>
                      <span>·</span>
                      <span>{new Date(n.datetime).toLocaleDateString("es-AR", { day: "numeric", month: "short" })}</span>
                    </div>
                  </>
                );
                return (
                  <li key={i} className="py-3 first:pt-0 last:pb-0">
                    {n.url ? <a href={n.url} target="_blank" rel="noreferrer" className="block hover:opacity-80">{inner}</a> : inner}
                  </li>
                );
              })}
            </ul>
            {a.source === "demo" && <p className="mt-4 text-[11px] text-dim">Titulares de referencia (modo demo).</p>}
          </Card>
        </div>
      </div>
    </div>
  );
}

function AIPanel({ ticker, horizon, profile }: { ticker: string; horizon: Horizon; profile: string | null }) {
  const [ai, setAi] = useState<AIAnalysis | null>(null);
  const [err, setErr] = useState(false);

  useEffect(() => {
    let alive = true;
    setAi(null);
    setErr(false);
    fetch("/api/analysis", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ ticker, horizon, profile }),
    })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d) => alive && setAi(d))
      .catch(() => alive && setErr(true));
    return () => {
      alive = false;
    };
  }, [ticker, horizon, profile]);

  return (
    <Card className="relative overflow-hidden p-6">
      <div className="pointer-events-none absolute -right-20 -top-20 h-48 w-48 rounded-full bg-accent/20 blur-3xl" />
      <div className="relative flex items-center justify-between">
        <h2 className="flex items-center gap-2 font-semibold text-ink">
          <svg viewBox="0 0 24 24" className="h-4 w-4 text-accent" fill="currentColor"><path d="M12 2l1.9 5.6L19.5 9.5l-5.6 1.9L12 17l-1.9-5.6L4.5 9.5l5.6-1.9z" /></svg>
          Análisis con IA
        </h2>
        {ai && (
          <span className="rounded-full border border-line px-2 py-0.5 text-[10px] uppercase tracking-wider text-dim">
            {ai.generatedBy === "claude" ? "Claude" : "Automático"}
          </span>
        )}
      </div>
      {err && <p className="relative mt-4 text-sm text-mute">No pudimos generar el análisis ahora.</p>}
      {!ai && !err && (
        <div className="relative mt-4 space-y-2">
          <Skeleton className="h-3.5 w-full" />
          <Skeleton className="h-3.5 w-11/12" />
          <Skeleton className="h-3.5 w-4/5" />
          <Skeleton className="h-3.5 w-3/5" />
        </div>
      )}
      {ai && (
        <div className="relative animate-fadeUp">
          <div className="mt-4 space-y-2 text-[14px] leading-relaxed text-ink/90">
            {ai.summary.map((l, i) => <p key={i}>{l}</p>)}
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-good">A favor</div>
              <ul className="mt-2 space-y-1.5 text-[13px] text-mute">{ai.pros.map((p, i) => <li key={i}>+ {p}</li>)}</ul>
            </div>
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-hot">Riesgos</div>
              <ul className="mt-2 space-y-1.5 text-[13px] text-mute">{ai.risks.map((p, i) => <li key={i}>− {p}</li>)}</ul>
            </div>
          </div>
          {ai.profileFit && <p className="mt-4 rounded-xl bg-panel2 px-4 py-3 text-[13px] text-ink/90">{ai.profileFit}</p>}
          {ai.generatedBy === "reglas" && (
            <p className="mt-3 text-[11px] text-dim">Configurá ANTHROPIC_API_KEY para obtener el análisis redactado por Claude.</p>
          )}
        </div>
      )}
    </Card>
  );
}

function LoadingState() {
  return (
    <div className="pb-6 pt-10">
      <Skeleton className="h-8 w-40" />
      <Skeleton className="mt-3 h-4 w-72" />
      <div className="mt-8 grid gap-4 lg:grid-cols-[5fr_7fr]">
        <Skeleton className="h-[420px]" />
        <Skeleton className="h-[420px]" />
      </div>
    </div>
  );
}
