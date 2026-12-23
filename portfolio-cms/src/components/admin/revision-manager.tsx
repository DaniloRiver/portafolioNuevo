"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

type Revision = {
  id: string;
  entity_type: string;
  entity_id: string;
  snapshot_json: Record<string, unknown>;
  created_at: string;
};

function cleanSnapshot(snapshot: Record<string, unknown>) {
  const copy = { ...snapshot };
  delete copy._reason;
  delete copy.created_at;
  delete copy.updated_at;
  delete copy.created_by;
  delete copy.updated_by;
  return copy;
}

export function RevisionManager() {
  const [revisions, setRevisions] = useState<Revision[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const supabase = useMemo(() => createSupabaseBrowserClient(), []);

  const loadRevisions = useCallback(async () => {
    setLoading(true);
    setError(null);

    const { data, error: queryError } = await supabase
      .from("revisions")
      .select("id,entity_type,entity_id,snapshot_json,created_at")
      .order("created_at", { ascending: false })
      .limit(80);

    setLoading(false);
    if (queryError) {
      setError(queryError.message);
      return;
    }

    setRevisions((data as Revision[]) ?? []);
  }, [supabase]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadRevisions();
  }, [loadRevisions]);

  async function handleRestore(revision: Revision) {
    const confirmed = window.confirm("Restaurar esta revision?");
    if (!confirmed) return;

    setError(null);
    const snapshot = cleanSnapshot(revision.snapshot_json || {});

    if (revision.entity_type === "section") {
      const payload = {
        id: String(snapshot.id ?? revision.entity_id),
        key: String(snapshot.key ?? ""),
        title: String(snapshot.title ?? ""),
        is_enabled: Boolean(snapshot.is_enabled ?? true),
        order_index: Number(snapshot.order_index ?? 0),
      };

      const { error: restoreError } = await supabase.from("sections").upsert(payload, {
        onConflict: "id",
      });

      if (restoreError) {
        setError(restoreError.message);
        return;
      }
    } else if (revision.entity_type === "content_item") {
      const payload = {
        id: String(snapshot.id ?? revision.entity_id),
        section_id: String(snapshot.section_id ?? ""),
        slug: String(snapshot.slug ?? ""),
        title: String(snapshot.title ?? ""),
        subtitle: snapshot.subtitle ? String(snapshot.subtitle) : null,
        description: snapshot.description ? String(snapshot.description) : null,
        data_json:
          snapshot.data_json && typeof snapshot.data_json === "object"
            ? snapshot.data_json
            : {},
        status: snapshot.status === "published" ? "published" : "draft",
        order_index: Number(snapshot.order_index ?? 0),
      };

      const { error: restoreError } = await supabase.from("content_items").upsert(payload, {
        onConflict: "id",
      });

      if (restoreError) {
        setError(restoreError.message);
        return;
      }
    } else {
      setError(`Tipo no soportado para restore: ${revision.entity_type}`);
      return;
    }

    await loadRevisions();
  }

  return (
    <main className="stack">
      <section className="panel">
        <h1>Revisiones y rollback</h1>
        <p className="muted">
          Historial de cambios para secciones e items de contenido. Puedes restaurar el estado de un registro.
        </p>
      </section>

      <section className="panel">
        <div className="row space-between">
          <h2>Ultimas revisiones</h2>
          <button type="button" className="secondary" onClick={() => loadRevisions()}>
            Recargar
          </button>
        </div>
        {error ? <p style={{ color: "#bb2d3b" }}>{error}</p> : null}
        {loading ? <p>Cargando...</p> : null}
        {!loading && revisions.length === 0 ? <p>No hay revisiones registradas aun.</p> : null}
        {!loading && revisions.length > 0 ? (
          <table>
            <thead>
              <tr>
                <th>Fecha</th>
                <th>Tipo</th>
                <th>Entidad</th>
                <th>Motivo</th>
                <th>Accion</th>
              </tr>
            </thead>
            <tbody>
              {revisions.map((revision) => (
                <tr key={revision.id}>
                  <td>{new Date(revision.created_at).toLocaleString()}</td>
                  <td>{revision.entity_type}</td>
                  <td>{revision.entity_id}</td>
                  <td>{String(revision.snapshot_json?._reason ?? "-")}</td>
                  <td>
                    <button type="button" className="secondary" onClick={() => handleRestore(revision)}>
                      Restaurar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : null}
      </section>
    </main>
  );
}
