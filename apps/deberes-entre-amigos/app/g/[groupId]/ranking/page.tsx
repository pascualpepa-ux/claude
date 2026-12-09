import type { Metadata } from "next";
import { Avatar } from "@/components/Avatar";
import { medal } from "@/lib/rules";
import { createClient } from "@/lib/supabase/server";
import type { RankingRow } from "@/lib/types";

export const metadata: Metadata = { title: "Ranking" };

export default async function RankingPage({ params }: { params: Promise<{ groupId: string }> }) {
  const { groupId } = await params;
  const supabase = await createClient();
  const [{ data }, { data: userData }] = await Promise.all([
    supabase
      .from("group_ranking")
      .select("*")
      .eq("group_id", groupId)
      .order("points", { ascending: false })
      .order("answers_count", { ascending: false })
      .order("name", { ascending: true })
      .returns<RankingRow[]>(),
    supabase.auth.getUser(),
  ]);
  const ranking = data ?? [];
  const userId = userData.user?.id;
  const podium = ranking.slice(0, 3).filter((r) => r.points > 0);
  // Orden visual del podio: 2º, 1º, 3º.
  const podiumOrder = [podium[1], podium[0], podium[2]];
  const heights = ["h-20", "h-28", "h-14"];
  const places = [1, 0, 2];

  return (
    <div className="space-y-5">
      <section className="card">
        <h2 className="text-xl font-extrabold">🏆 Los que mejor explican</h2>
        <p className="text-sm text-muted">Sumás 1 punto por cada 👍 que recibe una explicación tuya.</p>

        {podium.length > 0 ? (
          <div className="mt-6 grid grid-cols-3 items-end gap-2">
            {podiumOrder.map((r, i) => (
              <div key={places[i]} className="flex flex-col items-center gap-1 text-center">
                {r ? (
                  <>
                    <span className="text-3xl">{medal(places[i])}</span>
                    <Avatar emoji={r.avatar} size={places[i] === 0 ? "lg" : "md"} />
                    <span className="w-full truncate text-sm font-extrabold">{r.name || "Alguien"}</span>
                    <span className="text-xs font-bold text-vote-dark">
                      {r.points} {r.points === 1 ? "punto" : "puntos"}
                    </span>
                  </>
                ) : (
                  <span className="text-3xl opacity-30">{medal(places[i])}</span>
                )}
                <div
                  className={`mt-1 w-full rounded-t-2xl ${heights[i]} ${
                    places[i] === 0 ? "bg-brand" : "bg-brand/25"
                  }`}
                />
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-6 rounded-2xl bg-slate-50 p-4 text-center text-sm text-muted">
            Todavía nadie recibió 👍. ¡Explicá algún ejercicio y estrená el podio!
          </p>
        )}
      </section>

      <section className="card p-2">
        <ol className="divide-y divide-slate-100">
          {ranking.map((r, i) => (
            <li
              key={r.user_id}
              className={`flex items-center gap-3 rounded-2xl px-3 py-3 ${r.user_id === userId ? "bg-brand-soft" : ""}`}
            >
              <span className="w-7 text-center font-extrabold text-muted">{r.points > 0 && medal(i) ? medal(i) : i + 1}</span>
              <Avatar emoji={r.avatar} />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-bold">
                  {r.name || "Alguien"} {r.user_id === userId && <span className="font-semibold text-muted">(vos)</span>}
                </span>
                <span className="text-xs text-muted">
                  {r.answers_count} {r.answers_count === 1 ? "explicación" : "explicaciones"}
                </span>
              </span>
              <span className="rounded-full bg-vote-soft px-3 py-1 text-sm font-extrabold text-vote-dark">👍 {r.points}</span>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
