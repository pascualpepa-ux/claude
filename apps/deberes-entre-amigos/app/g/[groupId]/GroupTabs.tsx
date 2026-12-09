"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function GroupTabs({ groupId }: { groupId: string }) {
  const pathname = usePathname();
  const base = `/g/${groupId}`;
  const tabs = [
    { href: base, label: "📝 Preguntas", active: pathname === base || pathname.startsWith(`${base}/p/`) || pathname === `${base}/nueva` },
    { href: `${base}/ranking`, label: "🏆 Ranking", active: pathname === `${base}/ranking` },
  ];
  return (
    <nav className="grid grid-cols-2 gap-1 rounded-2xl bg-white p-1 ring-1 ring-black/5">
      {tabs.map((t) => (
        <Link
          key={t.href}
          href={t.href}
          aria-current={t.active ? "page" : undefined}
          className={`rounded-xl py-2.5 text-center text-sm font-bold transition ${
            t.active ? "bg-brand text-white shadow" : "text-muted hover:text-ink"
          }`}
        >
          {t.label}
        </Link>
      ))}
    </nav>
  );
}
