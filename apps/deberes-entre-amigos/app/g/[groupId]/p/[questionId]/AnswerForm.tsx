"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { FormError } from "@/components/FormError";
import { SubmitButton } from "@/components/SubmitButton";
import { MIN_ANSWER_LENGTH } from "@/lib/rules";
import { createAnswer } from "../../actions";

export function AnswerForm({ groupId, questionId }: { groupId: string; questionId: string }) {
  const [state, action] = useActionState(createAnswer.bind(null, groupId, questionId), {});
  const [text, setText] = useState("");
  const formRef = useRef<HTMLFormElement>(null);
  const length = text.trim().length;
  const ready = length >= MIN_ANSWER_LENGTH;
  const progress = Math.min(100, Math.round((length / MIN_ANSWER_LENGTH) * 100));

  useEffect(() => {
    if (state.ok) {
      formRef.current?.reset();
      setText("");
    }
  }, [state]);

  return (
    <form ref={formRef} action={action} className="space-y-3">
      <div className="rounded-2xl bg-brand-soft px-4 py-3 text-sm text-brand">
        <p className="font-extrabold">💡 Explicá POR QUÉ hacés cada paso</p>
        <p className="mt-0.5 text-brand/80">
          No pases solo el resultado: contá cómo lo pensaste para que tu amigo lo pueda resolver solo la próxima.
        </p>
      </div>
      <label htmlFor="answer" className="sr-only">
        Tu explicación
      </label>
      <textarea
        id="answer"
        name="body"
        required
        rows={6}
        maxLength={5000}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Primero hice… porque… Después…"
        className="input resize-y"
        aria-describedby="answer-count"
      />
      <div id="answer-count" className="space-y-1.5" aria-live="polite">
        <div className="h-2 overflow-hidden rounded-full bg-slate-100">
          <div
            className={`h-full rounded-full transition-all ${ready ? "bg-vote" : "bg-brand"}`}
            style={{ width: `${progress}%` }}
          />
        </div>
        <p className={`text-xs font-bold ${ready ? "text-vote-dark" : "text-muted"}`}>
          {ready
            ? `✅ ${length} caracteres: ¡buena explicación!`
            : `${length}/${MIN_ANSWER_LENGTH} caracteres · te faltan ${MIN_ANSWER_LENGTH - length}`}
        </p>
      </div>
      <FormError message={state.error} />
      {state.ok && (
        <p role="status" className="rounded-2xl bg-vote-soft px-4 py-3 text-sm font-bold text-vote-dark">
          ¡Gracias por explicar! 🙌
        </p>
      )}
      <SubmitButton disabled={!ready} pendingText="Publicando…">
        Publicar explicación
      </SubmitButton>
    </form>
  );
}
