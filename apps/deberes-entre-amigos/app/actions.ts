"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { AVATARS, isValidInviteCode, normalizeInviteCode } from "@/lib/rules";
import { createClient } from "@/lib/supabase/server";
import type { FormState } from "@/lib/types";

export async function createGroup(_prev: FormState, formData: FormData): Promise<FormState> {
  const name = String(formData.get("name") ?? "").trim();
  if (name.length < 1 || name.length > 40) return { error: "Ponele un nombre al grupo (hasta 40 caracteres)." };

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("create_group", { p_name: name }).single<{ id: string }>();
  if (error || !data) return { error: "No pudimos crear el grupo. Probá de nuevo." };

  revalidatePath("/");
  redirect(`/g/${data.id}?nuevo=1`);
}

export async function joinGroup(_prev: FormState, formData: FormData): Promise<FormState> {
  const code = normalizeInviteCode(String(formData.get("code") ?? ""));
  if (!isValidInviteCode(code)) return { error: "El código tiene 6 letras, por ejemplo: KPQRTA." };

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("join_group", { p_code: code });
  if (error || !data) return { error: "No encontramos ningún grupo con ese código. Revisalo con tus amigos." };

  revalidatePath("/");
  redirect(`/g/${data}`);
}

export async function updateProfile(_prev: FormState, formData: FormData): Promise<FormState> {
  const name = String(formData.get("name") ?? "").trim();
  const avatar = String(formData.get("avatar") ?? "");
  if (name.length < 1 || name.length > 40) return { error: "Tu nombre tiene que tener entre 1 y 40 caracteres." };
  if (!AVATARS.includes(avatar)) return { error: "Elegí uno de los emojis de la lista." };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { error } = await supabase.from("profiles").update({ name, avatar }).eq("id", user.id);
  if (error) return { error: "No pudimos guardar los cambios. Probá de nuevo." };

  revalidatePath("/", "layout");
  return { ok: true };
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
