export const SUBJECTS = [
  { id: "matematicas", label: "Matemáticas", emoji: "➗", className: "bg-blue-100 text-blue-800" },
  { id: "lengua", label: "Lengua", emoji: "📖", className: "bg-rose-100 text-rose-800" },
  { id: "ingles", label: "Inglés", emoji: "🇬🇧", className: "bg-indigo-100 text-indigo-800" },
  { id: "historia", label: "Historia", emoji: "🏛️", className: "bg-amber-100 text-amber-800" },
  { id: "fisica", label: "Física", emoji: "🧲", className: "bg-sky-100 text-sky-800" },
  { id: "quimica", label: "Química", emoji: "🧪", className: "bg-fuchsia-100 text-fuchsia-800" },
  { id: "biologia", label: "Biología", emoji: "🌱", className: "bg-emerald-100 text-emerald-800" },
  { id: "geografia", label: "Geografía", emoji: "🗺️", className: "bg-teal-100 text-teal-800" },
  { id: "otra", label: "Otra", emoji: "✏️", className: "bg-slate-100 text-slate-700" },
] as const;

export type SubjectId = (typeof SUBJECTS)[number]["id"];

export function isSubject(value: unknown): value is SubjectId {
  return SUBJECTS.some((s) => s.id === value);
}

export function getSubject(id: string) {
  return SUBJECTS.find((s) => s.id === id) ?? SUBJECTS[SUBJECTS.length - 1];
}
