"use client";

import { useActionState } from "react";
import { FormError } from "@/components/FormError";
import { SubmitButton } from "@/components/SubmitButton";
import { AVATARS } from "@/lib/rules";
import { updateProfile } from "../actions";

export function ProfileForm({ name, avatar }: { name: string; avatar: string }) {
  const [state, action] = useActionState(updateProfile, {});
  return (
    <form action={action} className="space-y-5">
      <div>
        <label htmlFor="name" className="label">
          ¿Cómo te llaman?
        </label>
        <input id="name" name="name" required maxLength={40} defaultValue={name} className="input" />
      </div>

      <fieldset>
        <legend className="label">Tu avatar</legend>
        <div className="grid grid-cols-5 gap-2">
          {AVATARS.map((emoji) => (
            <label key={emoji} className="cursor-pointer">
              <input
                type="radio"
                name="avatar"
                value={emoji}
                defaultChecked={emoji === avatar}
                className="peer sr-only"
              />
              <span className="grid aspect-square place-items-center rounded-2xl bg-slate-50 text-3xl ring-2 ring-transparent transition peer-checked:bg-brand-soft peer-checked:ring-brand peer-focus-visible:ring-brand/50 active:scale-95">
                {emoji}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <FormError message={state.error} />
      {state.ok && (
        <p role="status" className="rounded-2xl bg-vote-soft px-4 py-3 text-sm font-bold text-vote-dark">
          ¡Listo! Guardamos tu perfil ✅
        </p>
      )}
      <SubmitButton pendingText="Guardando…">Guardar</SubmitButton>
    </form>
  );
}
