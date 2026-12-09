"use client";

import { useState } from "react";

export function CopyCode({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Sin permiso para el portapapeles: el código igual se ve en pantalla.
    }
  }

  return (
    <button
      type="button"
      onClick={copy}
      className="group inline-flex items-center gap-2 rounded-2xl bg-white/15 px-3 py-2 text-left ring-1 ring-white/30 transition active:scale-95"
      aria-label={`Copiar código de invitación ${code}`}
    >
      <span className="font-mono text-lg font-extrabold tracking-[0.25em]">{code}</span>
      <span className="text-xs font-bold opacity-90">{copied ? "¡Copiado! ✅" : "Copiar"}</span>
    </button>
  );
}
