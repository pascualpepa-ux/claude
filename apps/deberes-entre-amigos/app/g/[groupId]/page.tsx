import Link from "next/link";
import { Avatar } from "@/components/Avatar";
import { SubjectBadge } from "@/components/SubjectBadge";
import { timeAgo } from "@/lib/rules";
import { SUBJECTS, isSubject } from "@/lib/subjects";
import { createClient } from "@/lib/supabase/server";
import type { QuestionRow } from "@/lib/types";

type Props = {
  params: Promise<{ groupId: string }>;
  searchParams: Promise<{ materia?: string; sin?: string; nuevo?: string }>;
};

function filterHref(groupId: string, materia: string | null, sin: boolean) {
  const qs = new URLSearchParams();
  if (materia) qs.set("materia", materia);
  if (sin) qs.set("sin", "1");
  const s = qs.toString();
  return `/g/${groupId}${s ? `?${s}` : ""}`;
}

export default async function GroupPage({ params, searchParams }: Props) {
  const { groupId } = await params;
  const { materia: rawMateria, sin: rawSin, nuevo } = await searchParams;
  const materia = isSubject(rawMateria) ? rawMateria : null;
  const sin = rawSin === "1";

  const supabase = await createClient();
  let query = supabase
    .from("question_list")
    .select("*")
    .eq("group_id", groupId)
    .order("created_at", { ascending: false })
    .limit(100);
  if (materia) query = query.eq("subject", materia);
  if (sin) query = query.eq("answers_count", 0);
  const { data: questions } = await query.returns<QuestionRow[]>();

  const chipBase = "chip";
  const on = "bg-brand text-white ring-brand";
  const off = "bg-white text-ink ring-black/10 hover:ring-brand/40";

  return (
    <div className="space-y-4">
      {nuevo && (
        <p className="card bg-vote-soft text-sm font-semibold text-vote-dark ring-vote/20">
          🎉 ¡Grupo creado! Pasales el código de arriba a tus amigos para que se sumen.
        </p>
      )}

      <Link href={`/g/${groupId}/nueva`} className="btn-primary w-full text-lg">
        ✋ Hacer una pregunta
      </Link>

      <div className="space-y-2">
        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]">
          <Link href={filterHref(groupId, null, sin)} className={`${chipBase} ${!materia ? on : off}`}>
            Todas
          </Link>
          {SUBJECTS.map((s) => (
            <Link
              key={s.id}
              href={filterHref(groupId, materia === s.id ? null : s.id, sin)}
              className={`${chipBase} ${materia === s.id ? on : off}`}
            >
              <span aria-hidden>{s.emoji}</span> {s.label}
            </Link>
          ))}
        </div>
        <Link
          href={filterHref(groupId, materia, !sin)}
          aria-pressed={sin}
          className={`${chipBase} ${sin ? "bg-amber-400 text-amber-950 ring-amber-400" : off}`}
        >
          {sin ? "✓ " : ""}🕳️ Sin responder
        </Link>
      </div>

      {questions && questions.length > 0 ? (
        <ul className="space-y-3">
          {questions.map((q) => (
            <li key={q.id}>
              <Link
                href={`/g/${groupId}/p/${q.id}`}
                className="card block space-y-2 transition hover:ring-brand/40 active:scale-[0.99]"
              >
                <div className="flex items-center justify-between gap-2">
                  <SubjectBadge subject={q.subject} />
                  {q.answers_count === 0 ? (
                    <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-800">
                      Sin responder
                    </span>
                  ) : (
                    <span className="rounded-full bg-vote-soft px-2.5 py-1 text-xs font-bold text-vote-dark">
                      💬 {q.answers_count} {q.answers_count === 1 ? "explicación" : "explicaciones"}
                    </span>
                  )}
                </div>
                <h2 className="text-lg leading-snug font-extrabold">{q.title}</h2>
                <p className="line-clamp-2 text-sm text-muted">{q.body}</p>
                <div className="flex items-center gap-2 pt-1 text-xs text-muted">
                  <Avatar emoji={q.author_avatar} size="sm" />
                  <span className="font-semibold text-ink">{q.author_name || "Alguien"}</span>
                  <span>· {timeAgo(q.created_at)}</span>
                  {q.image_path && <span>· 📷</span>}
                </div>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <div className="card py-10 text-center">
          <div className="text-5xl">{materia || sin ? "🔍" : "🌱"}</div>
          <p className="mt-3 font-bold">
            {materia || sin ? "No hay preguntas con estos filtros." : "Todavía no hay preguntas."}
          </p>
          <p className="text-sm text-muted">
            {materia || sin ? "Probá quitando algún filtro." : "¡Animate a hacer la primera!"}
          </p>
        </div>
      )}
    </div>
  );
}
