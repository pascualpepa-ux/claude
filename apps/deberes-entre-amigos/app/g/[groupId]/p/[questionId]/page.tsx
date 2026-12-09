import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Avatar } from "@/components/Avatar";
import { SubjectBadge } from "@/components/SubjectBadge";
import { timeAgo } from "@/lib/rules";
import { createClient } from "@/lib/supabase/server";
import type { AnswerRow, QuestionRow } from "@/lib/types";
import { AnswerForm } from "./AnswerForm";
import { VoteButton } from "./VoteButton";

export const metadata: Metadata = { title: "Pregunta" };

type Props = { params: Promise<{ groupId: string; questionId: string }> };

export default async function QuestionPage({ params }: Props) {
  const { groupId, questionId } = await params;
  const supabase = await createClient();

  const [{ data: question }, { data: answers }, { data: userData }] = await Promise.all([
    supabase
      .from("question_list")
      .select("*")
      .eq("id", questionId)
      .eq("group_id", groupId)
      .maybeSingle<QuestionRow>(),
    supabase
      .from("answer_scores")
      .select("*")
      .eq("question_id", questionId)
      .order("votes_count", { ascending: false })
      .order("created_at", { ascending: true })
      .returns<AnswerRow[]>(),
    supabase.auth.getUser(),
  ]);
  if (!question) notFound();

  const userId = userData.user?.id;
  const imageUrl = question.image_path
    ? (await supabase.storage.from("question-images").createSignedUrl(question.image_path, 60 * 60)).data?.signedUrl
    : null;
  const list = answers ?? [];
  const alreadyAnswered = list.some((a) => a.author_id === userId);
  const isMyQuestion = question.author_id === userId;

  return (
    <div className="space-y-5">
      <Link href={`/g/${groupId}`} className="text-sm font-bold text-brand">
        ‹ Volver a las preguntas
      </Link>

      <article className="card space-y-4">
        <div className="flex items-center justify-between gap-2">
          <SubjectBadge subject={question.subject} />
          <span className="text-xs text-muted">{timeAgo(question.created_at)}</span>
        </div>
        <h2 className="text-2xl leading-tight font-extrabold">{question.title}</h2>
        <p className="whitespace-pre-wrap">{question.body}</p>
        {imageUrl && (
          <a href={imageUrl} target="_blank" rel="noreferrer" className="block">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={imageUrl}
              alt={`Foto del ejercicio: ${question.title}`}
              className="max-h-96 w-full rounded-2xl bg-slate-50 object-contain ring-1 ring-black/5"
            />
          </a>
        )}
        <div className="rounded-2xl bg-amber-50 p-4 ring-1 ring-amber-200">
          <p className="text-xs font-extrabold tracking-wide text-amber-800 uppercase">🤔 Se trabó en</p>
          <p className="mt-1 whitespace-pre-wrap text-amber-950">{question.stuck_on}</p>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <Avatar emoji={question.author_avatar} size="sm" />
          <span className="font-bold">{question.author_name || "Alguien"}</span>
          {isMyQuestion && <span className="text-muted">(vos)</span>}
        </div>
      </article>

      <section className="space-y-3" aria-labelledby="explicaciones">
        <h3 id="explicaciones" className="text-lg font-extrabold">
          {list.length === 0
            ? "Todavía nadie explicó 🕳️"
            : `${list.length} ${list.length === 1 ? "explicación" : "explicaciones"}`}
        </h3>

        {list.map((a, i) => {
          const best = i === 0 && a.votes_count > 0;
          const isMine = a.author_id === userId;
          return (
            <article
              key={a.id}
              className={`card space-y-3 ${best ? "ring-2 ring-vote shadow-[0_12px_28px_-14px_rgba(23,178,106,0.8)]" : ""}`}
            >
              {best && (
                <span className="inline-flex items-center gap-1 rounded-full bg-vote px-3 py-1 text-xs font-extrabold text-white">
                  ⭐ La más clara
                </span>
              )}
              <p className="whitespace-pre-wrap">{a.body}</p>
              <div className="flex items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-2 text-sm">
                  <Avatar emoji={a.author_avatar} size="sm" />
                  <span className="truncate font-bold">{a.author_name || "Alguien"}</span>
                  <span className="shrink-0 text-xs text-muted">
                    {isMine ? "(vos) · " : ""}
                    {timeAgo(a.created_at)}
                  </span>
                </div>
                <VoteButton
                  groupId={groupId}
                  questionId={questionId}
                  answerId={a.id}
                  votes={a.votes_count}
                  votedByMe={a.voted_by_me}
                  isMine={isMine}
                />
              </div>
            </article>
          );
        })}
      </section>

      <section className="card space-y-3" aria-labelledby="explicar">
        <h3 id="explicar" className="text-lg font-extrabold">
          {alreadyAnswered ? "¿Querés sumar otra explicación?" : isMyQuestion ? "¿Lo resolviste? Contá cómo" : "¿Lo resolviste? Explicalo"}
        </h3>
        <AnswerForm groupId={groupId} questionId={questionId} />
      </section>
    </div>
  );
}
