import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

export async function Header() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const { data: profile } = user
    ? await supabase.from("profiles").select("name, avatar").eq("id", user.id).maybeSingle()
    : { data: null };

  return (
    <header className="sticky top-0 z-20 border-b border-black/5 bg-white/85 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-xl items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2 font-extrabold tracking-tight text-ink">
          <span className="grid size-8 place-items-center rounded-xl bg-brand text-lg">📚</span>
          <span>
            Deberes <span className="text-brand">entre amigos</span>
          </span>
        </Link>
        {user && (
          <Link
            href="/perfil"
            aria-label="Mi perfil"
            className="flex items-center gap-2 rounded-full bg-brand-soft py-1 pr-3 pl-1 text-sm font-bold text-brand"
          >
            <span className="grid size-8 place-items-center rounded-full bg-white text-lg">{profile?.avatar ?? "🙂"}</span>
            <span className="max-w-24 truncate">{profile?.name || "Perfil"}</span>
          </Link>
        )}
      </div>
    </header>
  );
}
