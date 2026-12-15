"use client";
import Link from "next/link";
import { useState } from "react";
import { Card } from "@/components/ui";
import { QUESTIONS, PROFILE_INFO, buildProfile, type Answers } from "@/lib/profile";
import { useHorizon, useProfile } from "@/lib/store";
import { HORIZONS, type InvestorProfile, type RiskProfile } from "@/lib/types";

export default function PerfilPage() {
  const [profile, setProfile, ready] = useProfile();
  const [, setHorizon] = useHorizon();
  const [editing, setEditing] = useState(false);
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Answers>({});

  if (!ready) return null;
  if (profile && !editing) return <Result profile={profile} onRetake={() => { setEditing(true); setStep(0); setAnswers({}); }} />;

  const q = QUESTIONS[step];
  const progress = (step / QUESTIONS.length) * 100;

  const choose = (value: string) => {
    const next = { ...answers, [q.id]: value };
    setAnswers(next);
    if (step < QUESTIONS.length - 1) setTimeout(() => setStep(step + 1), 180);
    else {
      const p = buildProfile(next);
      setHorizon(p.horizon);
      setProfile(p);
      setEditing(false);
    }
  };

  return (
    <div className="mx-auto max-w-xl pb-6 pt-10 sm:pt-16">
      <div className="mb-8">
        <div className="mb-2 flex items-center justify-between text-xs text-mute">
          <span>Pregunta {step + 1} de {QUESTIONS.length}</span>
          {step > 0 && (
            <button onClick={() => setStep(step - 1)} className="text-mute transition hover:text-ink">← Atrás</button>
          )}
        </div>
        <div className="h-1 overflow-hidden rounded-full bg-line">
          <div className="h-full rounded-full bg-gradient-to-r from-cold via-accent to-hot transition-all duration-500" style={{ width: `${progress}%` }} />
        </div>
      </div>

      <div key={q.id} className="animate-fadeUp">
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{q.title}</h1>
        {q.hint && <p className="mt-2 text-sm text-mute">{q.hint}</p>}
        <div className="mt-6 grid gap-2.5">
          {q.options.map((o) => {
            const selected = answers[q.id] === o.value;
            return (
              <button
                key={o.value}
                onClick={() => choose(o.value)}
                className={`flex items-center justify-between rounded-xl border px-4 py-3.5 text-left transition ${
                  selected ? "border-accent bg-accent/10" : "border-line bg-panel hover:border-dim hover:bg-panel2"
                }`}
              >
                <span>
                  <span className="block text-[15px] font-medium text-ink">{o.label}</span>
                  {o.detail && <span className="block text-xs text-mute">{o.detail}</span>}
                </span>
                <span className={`grid h-5 w-5 place-items-center rounded-full border ${selected ? "border-accent bg-accent" : "border-dim"}`}>
                  {selected && <span className="h-2 w-2 rounded-full bg-white" />}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function Result({ profile, onRetake }: { profile: InvestorProfile; onRetake: () => void }) {
  const info = PROFILE_INFO[profile.profile];
  const order: RiskProfile[] = ["Conservador", "Moderado", "Agresivo"];
  const pos = Math.min(100, Math.max(0, (profile.points / 20) * 100));
  const hLabel = HORIZONS.find((h) => h.id === profile.horizon)!.long;

  return (
    <div className="mx-auto max-w-2xl animate-fadeUp pb-6 pt-10 sm:pt-16">
      <p className="text-xs uppercase tracking-wider text-dim">Tu perfil de inversor</p>
      <h1 className="mt-2 text-4xl font-semibold tracking-tight sm:text-5xl" style={{ color: info.color }}>{profile.profile}</h1>
      <p className="mt-2 text-lg text-ink">{info.tagline}</p>

      <Card className="mt-8 p-6">
        <div className="relative h-2 rounded-full bg-gradient-to-r from-cold via-accent to-hot">
          <div
            className="absolute top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-4 border-bg shadow-lg transition-all duration-700"
            style={{ left: `${pos}%`, background: info.color }}
          />
        </div>
        <div className="mt-3 flex justify-between text-xs text-mute">
          {order.map((o) => (
            <span key={o} className={o === profile.profile ? "font-semibold text-ink" : ""}>{o}</span>
          ))}
        </div>
        <p className="mt-6 text-[15px] leading-relaxed text-mute">{info.body}</p>
        <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-line pt-5 text-sm sm:grid-cols-4">
          {[
            ["Horizonte", hLabel],
            ["Monto", profile.amount],
            ["Objetivo", profile.goal],
            ["Volatilidad máx.", profile.profile === "Agresivo" ? "Sin tope" : `≤ ${Math.round(info.maxVol * 100)}%`],
          ].map(([k, v]) => (
            <div key={k}>
              <dt className="text-xs text-dim">{k}</dt>
              <dd className="mt-0.5 font-medium text-ink">{v}</dd>
            </div>
          ))}
        </dl>
      </Card>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <Link href="/" className="rounded-xl bg-ink px-5 py-3 text-center text-sm font-semibold text-bg transition hover:bg-white">
          Ver el mercado con mi perfil →
        </Link>
        <button onClick={onRetake} className="rounded-xl border border-line px-5 py-3 text-sm font-medium text-ink transition hover:border-dim">
          Repetir cuestionario
        </button>
      </div>
    </div>
  );
}
