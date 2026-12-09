export function Avatar({ emoji, size = "md" }: { emoji?: string | null; size?: "sm" | "md" | "lg" }) {
  const sizes = { sm: "size-7 text-base", md: "size-10 text-xl", lg: "size-16 text-4xl" };
  return (
    <span aria-hidden className={`grid shrink-0 place-items-center rounded-full bg-brand-soft ${sizes[size]}`}>
      {emoji || "🙂"}
    </span>
  );
}
