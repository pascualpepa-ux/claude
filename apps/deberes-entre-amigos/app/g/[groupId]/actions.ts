"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { IMAGE_TYPES, MAX_IMAGE_BYTES, answerError } from "@/lib/rules";
import { isSubject } from "@/lib/subjects";
import { createClient } from "@/lib/supabase/server";
import type { FormState } from "@/lib/types";

const EXTENSIONS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/heic": "heic",
  "image/heif": "heif",
};

export async function createQuestion(groupId: string, _prev: FormState, formData: FormData): Promise<FormState> {
  const subject = String(formData.get("subject") ?? "");
  const title = String(formData.get("title") ?? "").trim();
  const body = String(formData.get("body") ?? "").trim();
  const stuckOn = String(formData.get("stuck_on") ?? "").trim();
  const image = formData.get("image");

  if (!isSubject(subject)) return { error: "Elegí la materia." };
  if (title.length < 3 || title.length > 120) return { error: "El título tiene que tener entre 3 y 120 caracteres." };
  if (body.length < 1 || body.length > 4000) return { error: "Escribí el enunciado del ejercicio." };
  if (stuckOn.length < 1 || stuckOn.length > 1000) {
    return { error: "Contá en qué te trabaste: así te pueden ayudar mejor." };
  }

  const hasImage = image instanceof File && image.size > 0;
  if (hasImage) {
    if (!IMAGE_TYPES.includes(image.type)) return { error: "La foto tiene que ser JPG, PNG, WEBP o HEIC." };
    if (image.size > MAX_IMAGE_BYTES) return { error: "La foto pesa más de 5 MB. Probá con una más liviana." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  let imagePath: string | null = null;
  if (hasImage) {
    imagePath = `${groupId}/${crypto.randomUUID()}.${EXTENSIONS[image.type]}`;
    const { error } = await supabase.storage
      .from("question-images")
      .upload(imagePath, image, { contentType: image.type, upsert: false });
    if (error) return { error: "No pudimos subir la foto. Probá de nuevo o publicá sin foto." };
  }

  const { data, error } = await supabase
    .from("questions")
    .insert({ group_id: groupId, author_id: user.id, subject, title, body, stuck_on: stuckOn, image_path: imagePath })
    .select("id")
    .single();

  if (error || !data) {
    if (imagePath) await supabase.storage.from("question-images").remove([imagePath]);
    return { error: "No pudimos publicar la pregunta. Probá de nuevo." };
  }

  revalidatePath(`/g/${groupId}`);
  redirect(`/g/${groupId}/p/${data.id}`);
}

export async function createAnswer(
  groupId: string,
  questionId: string,
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const body = String(formData.get("body") ?? "").trim();
  const problem = answerError(body);
  if (problem) return { error: problem };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { error } = await supabase.from("answers").insert({ question_id: questionId, author_id: user.id, body });
  if (error) return { error: "No pudimos publicar tu explicación. Probá de nuevo." };

  revalidatePath(`/g/${groupId}/p/${questionId}`);
  revalidatePath(`/g/${groupId}`);
  revalidatePath(`/g/${groupId}/ranking`);
  return { ok: true };
}

/** Da o quita el 👍. La base impide votar la propia y votar dos veces. */
export async function toggleVote(groupId: string, questionId: string, answerId: string, vote: boolean) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { error } = vote
    ? await supabase.from("votes").insert({ answer_id: answerId, user_id: user.id })
    : await supabase.from("votes").delete().eq("answer_id", answerId).eq("user_id", user.id);

  // 23505 = ya lo había votado (doble toque): no es un problema.
  if (error && error.code !== "23505") {
    return { error: error.message.includes("propia") ? "No podés votar tu propia explicación." : "No pudimos registrar el voto." };
  }

  revalidatePath(`/g/${groupId}/p/${questionId}`);
  revalidatePath(`/g/${groupId}/ranking`);
  return {};
}
