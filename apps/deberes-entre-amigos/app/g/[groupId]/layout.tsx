import Link from "next/link";
import { notFound } from "next/navigation";
import { CopyCode } from "@/components/CopyCode";
import { createClient } from "@/lib/supabase/server";
import { GroupTabs } from "./GroupTabs";

type Props = { children: React.ReactNode; params: Promise<{ groupId: string }> };

export default async function GroupLayout({ children, params }: Props) {
  const { groupId } = await params;
  const supabase = await createClient();
  // Con RLS, si no sos miembro el grupo "no existe" para vos.
  const { data: group } = await supabase.from("groups").select("id, name, invite_code").eq("id", groupId).maybeSingle();
  if (!group) notFound();

  return (
    <div className="space-y-4">
      <section className="relative overflow-hidden rounded-3xl bg-brand p-5 text-white shadow-[0_14px_30px_-14px_rgba(59,91,253,0.9)]">
        <div aria-hidden className="absolute -top-10 -right-8 size-36 rounded-full bg-white/10" />
        <div aria-hidden className="absolute -bottom-12 right-16 size-24 rounded-full bg-white/10" />
        <Link href="/" className="relative text-sm font-bold text-white/80 hover:text-white">
          ‹ Mis grupos
        </Link>
        <h1 className="relative mt-1 truncate text-3xl font-extrabold tracking-tight">{group.name}</h1>
        <div className="relative mt-3 flex flex-wrap items-center gap-2">
          <span className="text-sm text-white/85">Invitá con este código:</span>
          <CopyCode code={group.invite_code} />
        </div>
      </section>
      <GroupTabs groupId={group.id} />
      {children}
    </div>
  );
}
