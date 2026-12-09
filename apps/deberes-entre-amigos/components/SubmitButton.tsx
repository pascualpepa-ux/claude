"use client";

import { useFormStatus } from "react-dom";

type Props = {
  children: React.ReactNode;
  pendingText?: string;
  className?: string;
  disabled?: boolean;
};

/** Botón de envío que se desactiva y cambia el texto mientras el formulario se manda. */
export function SubmitButton({ children, pendingText = "Un segundo…", className = "btn-primary w-full", disabled }: Props) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className={className} disabled={pending || disabled}>
      {pending ? pendingText : children}
    </button>
  );
}
