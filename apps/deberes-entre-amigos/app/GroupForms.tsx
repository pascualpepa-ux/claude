"use client";

import { useActionState } from "react";
import { FormError } from "@/components/FormError";
import { SubmitButton } from "@/components/SubmitButton";
import { createGroup, joinGroup } from "./actions";

export function JoinGroupForm() {
  const [state, action] = useActionState(joinGroup, {});
  return (
    <form action={action} className="space-y-3">
      <label htmlFor="code" className="label">
        ¿Te pasaron un código?
      </label>
      <div className="flex gap-2">
        <input
          id="code"
          name="code"
          required
          maxLength={8}
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          placeholder="KPQRTA"
          className="input min-w-0 flex-1 font-mono text-lg font-bold tracking-[0.3em] uppercase"
        />
        <SubmitButton className="btn-primary shrink-0" pendingText="…">
          Entrar
        </SubmitButton>
      </div>
      <FormError message={state.error} />
    </form>
  );
}

export function CreateGroupForm() {
  const [state, action] = useActionState(createGroup, {});
  return (
    <form action={action} className="space-y-3">
      <label htmlFor="name" className="label">
        O armá un grupo nuevo
      </label>
      <div className="flex gap-2">
        <input
          id="name"
          name="name"
          required
          maxLength={40}
          placeholder="Ej: 4ºB"
          className="input min-w-0 flex-1"
        />
        <SubmitButton className="btn-ghost shrink-0" pendingText="…">
          Crear
        </SubmitButton>
      </div>
      <FormError message={state.error} />
    </form>
  );
}
