"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { HORIZONS, type Horizon } from "@/lib/types";
import { useProfile } from "@/lib/store";
import { PROFILE_INFO } from "@/lib/profile";

export function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2.5">
      <span className="relative grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-cold via-accent to-hot">
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="white" strokeWidth="2.4" strokeLinecap="round">
          <path d="M4 16a8 8 0 0 1 16 0" />
          <path d="M12 16l4-5" />
        </svg>
      </span>
      <span className="text-[15px] font-semibold tracking-tight text-ink">Invertómetro</span>
    </Link>
  );
}

export function Nav() {
  const [profile] = useProfile();
  const path = usePathname();
  return (
    <header className="sticky top-0 z-30 border-b border-line/70 bg-bg/80 backdrop-blur-xl">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
        <Logo />
        <nav className="flex items-center gap-1 text-sm">
          <Link href="/" className={`rounded-md px-3 py-1.5 transition ${path === "/" ? "text-ink" : "text-mute hover:text-ink"}`}>
            Mercado
          </Link>
          <Link
            href="/perfil"
            className="ml-1 flex items-center gap-2 rounded-full border border-line bg-panel px-3 py-1.5 text-ink transition hover:border-dim"
          >
            <span className="h-2 w-2 rounded-full" style={{ background: profile ? PROFILE_INFO[profile.profile].color : "#5b6174" }} />
            <span className="hidden sm:inline">{profile ? profile.profile : "Crear perfil"}</span>
            <span className="sm:hidden">Perfil</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}

export function HorizonTabs({ value, onChange }: { value: Horizon; onChange: (h: Horizon) => void }) {
  return (
    <div className="inline-flex rounded-xl border border-line bg-panel p-1" role="tablist" aria-label="Horizonte de inversión">
      {HORIZONS.map((h) => (
        <button
          key={h.id}
          role="tab"
          aria-selected={value === h.id}
          onClick={() => onChange(h.id)}
          className={`relative rounded-lg px-3 py-1.5 text-sm font-medium transition sm:px-4 ${
            value === h.id ? "bg-ink text-bg shadow" : "text-mute hover:text-ink"
          }`}
        >
          {h.label}
        </button>
      ))}
    </div>
  );
}

export function Card({ className = "", children }: { className?: string; children: React.ReactNode }) {
  return <section className={`rounded-2xl border border-line bg-panel ${className}`}>{children}</section>;
}

export function Skeleton({ className = "" }: { className?: string }) {
  return (
    <div
      className={`animate-shimmer rounded-lg bg-[length:800px_100%] ${className}`}
      style={{ backgroundImage: "linear-gradient(90deg,#11131b 0%,#1a1d29 40%,#11131b 80%)" }}
    />
  );
}

export function Disclaimer() {
  return (
    <p className="mx-auto max-w-3xl px-4 pb-10 pt-6 text-center text-xs leading-relaxed text-dim">
      Invertómetro es una herramienta educativa. Los puntajes y análisis no constituyen asesoramiento financiero ni una
      recomendación de compra o venta. Invertir implica riesgo de pérdida de capital. Rendimientos pasados no garantizan
      resultados futuros.
    </p>
  );
}

export function fmtPct(x: number, digits = 2) {
  return `${x >= 0 ? "+" : ""}${x.toFixed(digits)}%`;
}
