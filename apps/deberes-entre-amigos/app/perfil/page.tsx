import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Avatar } from "@/components/Avatar";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "../actions";
import { ProfileForm } from "./ProfileForm";

export const metadata: Metadata = { title: "Mi perfil" };

export default async function ProfilePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase.from("profiles").select("name, avatar").eq("id", user.id).maybeSingle();

  return (
    <div className="space-y-5">
      <section className="flex items-center gap-4">
        <Avatar emoji={profile?.avatar} size="lg" />
        <div className="min-w-0">
          <h1 className="truncate text-2xl font-extrabold">{profile?.name || "Mi perfil"}</h1>
          <p className="truncate text-sm text-muted">{user.email}</p>
        </div>
      </section>

      <section className="card">
        <ProfileForm name={profile?.name ?? ""} avatar={profile?.avatar ?? "🙂"} />
      </section>

      <form action={signOut}>
        <button type="submit" className="btn w-full text-rose-600 ring-1 ring-rose-200 hover:bg-rose-50">
          Cerrar sesión
        </button>
      </form>
    </div>
  );
}
