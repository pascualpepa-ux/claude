"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { safeNext } from "@/lib/redirect";
import { createClient } from "@/lib/supabase/server";
import type { FormState } from "@/lib/types";

async function siteOrigin() {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host");
  const proto = h.get("x-forwarded-proto") ?? (host?.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

export async function sendMagicLink(_prev: FormState, formData: FormData): Promise<FormState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const next = safeNext(String(formData.get("next") ?? "/"));

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { error: "Ese mail no parece válido. Revisalo y probá de nuevo." };
  }

  const supabase = await createClient();
  const callback = new URL("/auth/callback", await siteOrigin());
  callback.searchParams.set("next", next);

  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: { emailRedirectTo: callback.toString() },
  });

  if (error) {
    if (error.status === 429) return { error: "Pediste muchos links seguidos. Esperá un minuto y probá otra vez." };
    return { error: "No pudimos mandarte el mail. Probá de nuevo en un rato." };
  }

  redirect(`/login?enviado=${encodeURIComponent(email)}`);
}
