"use client";

import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import type { Section } from "@/types/cms";

export function SectionManager() {
  const [sections, setSections] = useState<Section[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [newSection, setNewSection] = useState({ key: "", title: "" });
  const [draggingSectionId, setDraggingSectionId] = useState<string | null>(null);
  const supabase = useMemo(() => createSupabaseBrowserClient(), []);

  async function captureRevision(section: Section, reason: string) {
    await supabase.from("revisions").insert({
      entity_type: "section",
      entity_id: section.id,
      snapshot_json: {
        ...section,
        _reason: reason,
      },
    });
  }

  const loadSections = useCallback(async () => {
    setLoading(true);
    const { data, error: queryError } = await supabase
      .from("sections")
      .select("id,key,title,is_enabled,order_index")
      .order("order_index", { ascending: true });

    setLoading(false);
    if (queryError) {
      setError(queryError.message);
      return;
    }

    setError(null);
    setSections((data as Section[]) ?? []);
  }, [supabase]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadSections();
  }, [loadSections]);

  async function handleCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);

    const maxOrder = sections.length > 0 ? Math.max(...sections.map((s) => s.order_index)) : 0;
    const { error: insertError } = await supabase.from("sections").insert({
      key: newSection.key.trim().toLowerCase(),
      title: newSection.title.trim(),
      order_index: maxOrder + 1,
    });

    setSaving(false);
    if (insertError) {
      setError(insertError.message);
      return;
    }

    setNewSection({ key: "", title: "" });
    await loadSections();
  }

  async function toggleSection(section: Section) {
    await captureRevision(section, "toggle-enabled");
    const { error: updateError } = await supabase
      .from("sections")
      .update({ is_enabled: !section.is_enabled })
      .eq("id", section.id);

    if (updateError) {
      setError(updateError.message);
      return;
    }

    await loadSections();
  }

  async function deleteSection(sectionId: string) {
    const confirmed = window.confirm("Esta accion elimina la seccion y su contenido. Continuar?");
    if (!confirmed) return;

    const section = sections.find((entry) => entry.id === sectionId);
    if (section) {
      await captureRevision(section, "delete-section");
    }

    const { error: deleteError } = await supabase.from("sections").delete().eq("id", sectionId);

    if (deleteError) {
      setError(deleteError.message);
      return;
    }

    await loadSections();
  }

  async function moveSection(sectionId: string, direction: "up" | "down") {
    const currentIndex = sections.findIndex((section) => section.id === sectionId);
    if (currentIndex < 0) return;

    const targetIndex = direction === "up" ? currentIndex - 1 : currentIndex + 1;
    if (targetIndex < 0 || targetIndex >= sections.length) return;

    const current = sections[currentIndex];
    const target = sections[targetIndex];

    await captureRevision(current, `move-${direction}`);
    await captureRevision(target, `move-${direction}`);

    const { error: swapError } = await supabase.rpc("swap_section_order", {
      p_first: current.id,
      p_second: target.id,
    });

    if (swapError) {
      setError(swapError.message || "No se pudo reordenar");
      return;
    }

    await loadSections();
  }

  async function reorderSectionsByDrag(draggedId: string, targetId: string) {
    if (draggedId === targetId) return;

    const ordered = [...sections].sort((a, b) => a.order_index - b.order_index);
    const draggedIndex = ordered.findIndex((section) => section.id === draggedId);
    const targetIndex = ordered.findIndex((section) => section.id === targetId);
    if (draggedIndex < 0 || targetIndex < 0) return;

    const [draggedItem] = ordered.splice(draggedIndex, 1);
    ordered.splice(targetIndex, 0, draggedItem);

    const changes = ordered
      .map((section, index) => ({ section, nextOrder: index + 1 }))
      .filter(({ section, nextOrder }) => section.order_index !== nextOrder);

    if (changes.length === 0) return;

    await Promise.all(changes.map(({ section }) => captureRevision(section, "drag-reorder-section")));

    const { error: reorderError } = await supabase.rpc("reorder_sections", {
      p_section_ids: ordered.map((section) => section.id),
    });

    if (reorderError) {
      setError(reorderError.message);
      return;
    }

    await loadSections();
  }

  return (
    <div className="stack admin-stack">
      <section className="panel">
        <h2>Crear seccion</h2>
        <p className="muted">Ejemplos de key: hero, projects, ai, certifications.</p>
        <form className="grid grid-2" onSubmit={handleCreate}>
          <div>
            <label htmlFor="section-key">Key</label>
            <input
              id="section-key"
              value={newSection.key}
              onChange={(event) =>
                setNewSection((current) => ({ ...current, key: event.target.value }))
              }
              required
            />
          </div>
          <div>
            <label htmlFor="section-title">Titulo</label>
            <input
              id="section-title"
              value={newSection.title}
              onChange={(event) =>
                setNewSection((current) => ({ ...current, title: event.target.value }))
              }
              required
            />
          </div>
          <div className="row">
            <button type="submit" disabled={saving}>
              {saving ? "Guardando..." : "Crear seccion"}
            </button>
          </div>
        </form>
      </section>

      <section className="panel">
        <h2>Secciones existentes</h2>
        <p className="muted">Puedes reordenar con drag and drop o con botones subir/bajar.</p>
        {error ? <p style={{ color: "#bb2d3b" }}>{error}</p> : null}
        {loading ? <p>Cargando...</p> : null}
        {!loading && sections.length === 0 ? <p>No hay secciones.</p> : null}
        {!loading && sections.length > 0 ? (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Key</th>
                  <th>Titulo</th>
                  <th>Estado</th>
                  <th>Orden</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {sections.map((section) => (
                  <tr
                    key={section.id}
                    draggable
                    onDragStart={() => setDraggingSectionId(section.id)}
                    onDragEnd={() => setDraggingSectionId(null)}
                    onDragOver={(event) => event.preventDefault()}
                    onDrop={async () => {
                      if (!draggingSectionId) return;
                      await reorderSectionsByDrag(draggingSectionId, section.id);
                      setDraggingSectionId(null);
                    }}
                    style={{
                      cursor: "grab",
                      opacity: draggingSectionId === section.id ? 0.55 : 1,
                    }}
                  >
                    <td>{section.key}</td>
                    <td>{section.title}</td>
                    <td>
                      <span className="pill">{section.is_enabled ? "Activo" : "Oculto"}</span>
                    </td>
                    <td>{section.order_index}</td>
                    <td>
                      <div className="row">
                        <button type="button" className="secondary" onClick={() => toggleSection(section)}>
                          {section.is_enabled ? "Desactivar" : "Activar"}
                        </button>
                        <button
                          type="button"
                          className="secondary"
                          onClick={() => moveSection(section.id, "up")}
                        >
                          Subir
                        </button>
                        <button
                          type="button"
                          className="secondary"
                          onClick={() => moveSection(section.id, "down")}
                        >
                          Bajar
                        </button>
                        <button
                          type="button"
                          className="danger"
                          onClick={() => deleteSection(section.id)}
                        >
                          Eliminar
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
      </section>
    </div>
  );
}
