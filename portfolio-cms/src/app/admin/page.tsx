import Link from "next/link";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export default async function AdminHomePage() {
  const supabase = await createSupabaseServerClient();

  const [sections, items, drafts, published] = await Promise.all([
    supabase.from("sections").select("id", { count: "exact", head: true }),
    supabase.from("content_items").select("id", { count: "exact", head: true }),
    supabase
      .from("content_items")
      .select("id", { count: "exact", head: true })
      .eq("status", "draft"),
    supabase
      .from("content_items")
      .select("id", { count: "exact", head: true })
      .eq("status", "published"),
  ]);

  return (
    <main className="stack">
      <section className="panel">
        <h1>Dashboard</h1>
        <p className="muted">Primera version del panel admin conectada a Supabase.</p>
      </section>

      <section className="grid grid-3 admin-stats">
        <article className="panel">
          <h3>Secciones</h3>
          <p style={{ fontSize: "2rem", marginTop: "0.5rem" }}>{sections.count ?? 0}</p>
        </article>
        <article className="panel">
          <h3>Items totales</h3>
          <p style={{ fontSize: "2rem", marginTop: "0.5rem" }}>{items.count ?? 0}</p>
        </article>
        <article className="panel">
          <h3>Draft / Publicados</h3>
          <p style={{ fontSize: "1.4rem", marginTop: "0.5rem" }}>
            {drafts.count ?? 0} / {published.count ?? 0}
          </p>
        </article>
      </section>

      <section className="panel stack admin-quick-actions">
        <h2>Acciones rapidas</h2>
        <div className="admin-quick-links row">
          <Link href="/admin/sections">Gestionar secciones</Link>
          <Link href="/admin/content">Gestionar contenido</Link>
          <Link href="/admin/assets">Gestionar assets</Link>
          <Link href="/admin/revisions">Historial y rollback</Link>
        </div>
      </section>
    </main>
  );
}
