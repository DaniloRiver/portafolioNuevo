import Link from "next/link";
import { redirect } from "next/navigation";
import { LogoutButton } from "@/components/admin/logout-button";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role,email")
    .eq("id", user.id)
    .single();

  const role = profile?.role;
  if (role !== "admin" && role !== "editor") {
    redirect("/login");
  }

  return (
    <>
      <header className="top-nav admin-top-nav">
        <div>
          <strong>Portfolio Admin</strong>
          <div className="muted" style={{ fontSize: "0.82rem" }}>
            {profile?.email ?? user.email} ({role})
          </div>
        </div>
        <nav>
          <Link href="/admin">Resumen</Link>
          <Link href="/admin/sections">Secciones</Link>
          <Link href="/admin/content">Contenido</Link>
          <Link href="/admin/assets">Assets</Link>
          <Link href="/admin/revisions">Revisiones</Link>
          <Link href="/">Ver publico</Link>
        </nav>
        <LogoutButton />
      </header>
      {children}
    </>
  );
}
