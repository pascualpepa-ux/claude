/** Reglas de negocio compartidas entre la pantalla y el servidor (la base las vuelve a validar). */

export const MIN_ANSWER_LENGTH = 80;
export const MAX_ANSWER_LENGTH = 5000;
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
export const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/heic", "image/heif"];

export const AVATARS = [
  "🙂", "😎", "🤓", "🦊", "🐼", "🐸", "🦁", "🐙", "🦄", "🐝",
  "🚀", "⚽", "🎸", "🎨", "📚", "🌈", "🔥", "🍕", "🌵", "👾",
];

/** Normaliza un código de invitación: mayúsculas y sin espacios. */
export function normalizeInviteCode(raw: string): string {
  return raw.replace(/\s+/g, "").toUpperCase();
}

export function isValidInviteCode(code: string): boolean {
  return /^[A-Z]{6}$/.test(code);
}

/** Devuelve el mensaje de error de una explicación, o null si está bien. */
export function answerError(body: string): string | null {
  const length = body.trim().length;
  if (length < MIN_ANSWER_LENGTH) {
    return `Tu explicación tiene ${length} caracteres. Necesita al menos ${MIN_ANSWER_LENGTH}: contá por qué hacés cada paso, no solo el resultado.`;
  }
  if (length > MAX_ANSWER_LENGTH) return `Tu explicación es muy larga (máximo ${MAX_ANSWER_LENGTH} caracteres).`;
  return null;
}

/** Medalla para el puesto del ranking (0 = primero). */
export function medal(position: number): string {
  return ["🥇", "🥈", "🥉"][position] ?? "";
}

/** "hace 5 min", "hace 2 h", "hace 3 días"... */
export function timeAgo(iso: string, now: Date = new Date()): string {
  const seconds = Math.max(0, Math.floor((now.getTime() - new Date(iso).getTime()) / 1000));
  if (seconds < 60) return "recién";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `hace ${minutes} min`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `hace ${hours} h`;
  const days = Math.floor(hours / 24);
  if (days < 30) return days === 1 ? "hace 1 día" : `hace ${days} días`;
  return new Date(iso).toLocaleDateString("es-AR", { day: "numeric", month: "short" });
}
