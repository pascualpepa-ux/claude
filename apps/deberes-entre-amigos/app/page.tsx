import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { CreateGroupForm, JoinGroupForm } from "./GroupForms";

type GroupWithCount = { id: string; name: string; invite_code: string; group_members: { count: number }[] };

export default async function HomePage() {
  const supabase = await createClient();
  const [{ data: profile }, { data: groups }] = await Promise.all([
    supabase.from("profiles").select("name").maybeSingle(),
    supabase
      .from("groups")
      .select("id, name, invite_code, group_members(count)")
      .order("created_at", { ascending: false })
      .returns<GroupWithCount[]>(),
  ]);

  return (
    <div className="space-y-6">
      <section>
        <h1 className="text-2xl font-extrabold tracking-tight">¡Hola{profile?.name ? `, ${profile.name}` : ""}! 👋</h1>
        <p className="text-muted">Elegí un grupo para ver las preguntas.</p>
      </section>

      <section aria-labelledby="mis-grupos" className="space-y-3">
        <h2 id="mis-grupos" className="text-sm font-extrabold tracking-wide text-muted uppercase">
          Mis grupos
        </h2>
        {groups && groups.length > 0 ? (
          <ul className="space-y-3">
            {groups.map((g) => {
              const members = g.group_members[0]?.count ?? 0;
              return (
                <li key={g.id}>
                  <Link
                    href={`/g/${g.id}`}
                    className="card flex items-center gap-4 transition hover:ring-brand/40 active:scale-[0.99]"
                  >
                    <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-brand text-xl font-extrabold text-white">
                      {g.name.slice(0, 2).toUpperCase()}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-lg font-extrabold">{g.name}</span>
                      <span className="text-sm text-muted">
                        {members} {members === 1 ? "integrante" : "integrantes"} · código{" "}
                        <span className="font-mono font-bold">{g.invite_code}</span>
                      </span>
                    </span>
                    <span aria-hidden className="text-2xl text-brand">
                      ›
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        ) : (
          <div className="card text-center">
            <div className="text-4xl">🏫</div>
            <p className="mt-2 font-bold">Todavía no estás en ningún grupo.</p>
            <p className="text-sm text-muted">Pedile el código a un amigo o creá uno para tu curso.</p>
          </div>
        )}
      </section>

      <section className="card space-y-5">
        <JoinGroupForm />
        <div className="h-px bg-slate-100" />
        <CreateGroupForm />
      </section>
    </div>
  );
}
