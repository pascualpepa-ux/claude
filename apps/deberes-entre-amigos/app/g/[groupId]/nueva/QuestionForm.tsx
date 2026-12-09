"use client";

import { useActionState, useState } from "react";
import { FormError } from "@/components/FormError";
import { SubmitButton } from "@/components/SubmitButton";
import { IMAGE_TYPES, MAX_IMAGE_BYTES } from "@/lib/rules";
import { SUBJECTS } from "@/lib/subjects";
import { createQuestion } from "../actions";

export function QuestionForm({ groupId }: { groupId: string }) {
  const [state, action] = useActionState(createQuestion.bind(null, groupId), {});
  const [preview, setPreview] = useState<string | null>(null);
  const [imageError, setImageError] = useState<string | null>(null);

  function onImage(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    setImageError(null);
    if (preview) URL.revokeObjectURL(preview);
    setPreview(null);
    if (!file) return;
    if (file.size > MAX_IMAGE_BYTES) {
      setImageError("La foto pesa más de 5 MB. Probá con una más liviana.");
      e.target.value = "";
      return;
    }
    setPreview(URL.createObjectURL(file));
  }

  return (
    <form action={action} className="space-y-5">
      <fieldset>
        <legend className="label">Materia</legend>
        <div className="grid grid-cols-3 gap-2">
          {SUBJECTS.map((s, i) => (
            <label key={s.id} className="cursor-pointer">
              <input type="radio" name="subject" value={s.id} required={i === 0} className="peer sr-only" />
              <span className="flex h-full flex-col items-center gap-0.5 rounded-2xl bg-slate-50 px-1 py-2.5 text-center text-xs font-bold ring-2 ring-transparent transition peer-checked:bg-brand-soft peer-checked:text-brand peer-checked:ring-brand peer-focus-visible:ring-brand/50">
                <span className="text-xl" aria-hidden>
                  {s.emoji}
                </span>
                {s.label}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <div>
        <label htmlFor="title" className="label">
          Título
        </label>
        <input
          id="title"
          name="title"
          required
          minLength={3}
          maxLength={120}
          placeholder="Ej: Ecuación con fracciones del ejercicio 4"
          className="input"
        />
      </div>

      <div>
        <label htmlFor="body" className="label">
          Enunciado
        </label>
        <textarea
          id="body"
          name="body"
          required
          maxLength={4000}
          rows={4}
          placeholder="Copiá el ejercicio tal cual está en la hoja o el libro."
          className="input resize-y"
        />
      </div>

      <div>
        <label htmlFor="stuck_on" className="label">
          ¿En qué te trabaste? 🤔
        </label>
        <textarea
          id="stuck_on"
          name="stuck_on"
          required
          maxLength={1000}
          rows={3}
          placeholder="Ej: Llegué hasta pasar el 3 restando, pero no sé qué hacer con el denominador."
          className="input resize-y"
        />
      </div>

      <div>
        <span className="label">
          Foto del ejercicio <span className="font-semibold text-muted">(opcional)</span>
        </span>
        <label className="flex cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 px-4 py-5 text-sm font-bold text-muted transition hover:border-brand hover:text-brand">
          <span className="text-2xl">📷</span> {preview ? "Cambiar foto" : "Sacar o elegir una foto"}
          <input type="file" name="image" accept={IMAGE_TYPES.join(",")} onChange={onImage} className="sr-only" />
        </label>
        {preview && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={preview} alt="Vista previa de la foto" className="mt-3 max-h-64 w-full rounded-2xl object-contain ring-1 ring-black/5" />
        )}
        {imageError && <p className="mt-2 text-sm font-semibold text-rose-600">{imageError}</p>}
      </div>

      <FormError message={state.error} />
      <SubmitButton pendingText="Publicando…">Publicar pregunta</SubmitButton>
    </form>
  );
}
