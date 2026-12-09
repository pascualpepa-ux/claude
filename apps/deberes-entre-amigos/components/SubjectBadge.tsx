import { getSubject } from "@/lib/subjects";

export function SubjectBadge({ subject }: { subject: string }) {
  const s = getSubject(subject);
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold ${s.className}`}>
      <span aria-hidden>{s.emoji}</span>
      {s.label}
    </span>
  );
}
