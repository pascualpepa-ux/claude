"use client";

import { useActionState } from "react";
import { FormError } from "@/components/FormError";
import { SubmitButton } from "@/components/SubmitButton";
import { sendMagicLink } from "./actions";

export function LoginForm({ next }: { next: string }) {
  const [state, action] = useActionState(sendMagicLink, {});
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="next" value={next} />
      <div>
        <label htmlFor="email" className="label">
          Tu mail
        </label>
        <input
          id="email"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          required
          placeholder="vos@mail.com"
          className="input"
        />
      </div>
      <FormError message={state.error} />
      <SubmitButton pendingText="Mandando…">Mandame el link ✉️</SubmitButton>
    </form>
  );
}
