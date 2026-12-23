"use client";

import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import type { Asset, ContentItem, PublishStatus, Section } from "@/types/cms";

type FormState = {
  section_id: string;
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  status: PublishStatus;
  order_index: number;
  data_json: string;
};

const initialForm: FormState = {
  section_id: "",
  slug: "",
  title: "",
  subtitle: "",
  description: "",
  status: "draft",
  order_index: 0,
  data_json: "{}",
};

function safeParseJson(value: string): Record<string, unknown> | null {
  try {
    return JSON.parse(value || "{}");
  } catch {
    return null;
  }
}

function formatJson(value: Record<string, unknown>) {
  return JSON.stringify(value, null, 2);
}

export function ContentManager() {
  const [sections, setSections] = useState<Section[]>([]);
  const [items, setItems] = useState<ContentItem[]>([]);
  const [assets, setAssets] = useState<Asset[]>([]);
  const [form, setForm] = useState<FormState>(initialForm);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [draggingItemId, setDraggingItemId] = useState<string | null>(null);

  const selectedItem = useMemo(
    () => items.find((item) => item.id === selectedId) ?? null,
    [items, selectedId],
  );

  const selectedSection = useMemo(
    () => sections.find((section) => section.id === form.section_id) ?? null,
    [sections, form.section_id],
  );

  const parsedData = useMemo(() => safeParseJson(form.data_json), [form.data_json]);

  const supabase = useMemo(() => createSupabaseBrowserClient(), []);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    const [sectionsResult, itemsResult, assetsResult] = await Promise.all([
      supabase
        .from("sections")
        .select("id,key,title,is_enabled,order_index")
        .order("order_index", { ascending: true }),
      supabase
        .from("content_items")
        .select(
          "id,section_id,slug,title,subtitle,description,data_json,status,order_index,updated_at",
        )
        .order("section_id", { ascending: true })
        .order("order_index", { ascending: true }),
      supabase
        .from("assets")
        .select("id,bucket,path,mime,size_bytes,alt,is_public,created_at")
        .order("created_at", { ascending: false }),
    ]);

    setLoading(false);

    if (sectionsResult.error) {
      setError(sectionsResult.error.message);
      return;
    }

    if (itemsResult.error) {
      setError(itemsResult.error.message);
      return;
    }

    if (assetsResult.error) {
      setError(assetsResult.error.message);
      return;
    }

    const nextSections = (sectionsResult.data as Section[]) ?? [];
    setSections(nextSections);
    setItems((itemsResult.data as ContentItem[]) ?? []);
    setAssets((assetsResult.data as Asset[]) ?? []);

    setForm((current) => {
      if (current.section_id || nextSections.length === 0) return current;
      return { ...current, section_id: nextSections[0].id };
    });
  }, [supabase]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadData();
  }, [loadData]);

  function setFromItem(item: ContentItem) {
    setSelectedId(item.id);
    setForm({
      section_id: item.section_id,
      slug: item.slug,
      title: item.title,
      subtitle: item.subtitle ?? "",
      description: item.description ?? "",
      status: item.status,
      order_index: item.order_index,
      data_json: JSON.stringify(item.data_json ?? {}, null, 2),
    });
  }

  function handleNewItem() {
    setSelectedId(null);
    setForm((current) => ({
      ...initialForm,
      section_id: current.section_id || sections[0]?.id || "",
    }));
  }

  async function captureRevision(item: ContentItem, reason: string) {
    await supabase.from("revisions").insert({
      entity_type: "content_item",
      entity_id: item.id,
      snapshot_json: {
        ...item,
        _reason: reason,
      },
    });
  }

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError(null);

    let parsedJson: Record<string, unknown>;
    try {
      parsedJson = JSON.parse(form.data_json || "{}");
    } catch {
      setSaving(false);
      setError("data_json no es un JSON valido.");
      return;
    }

    const payload = {
      section_id: form.section_id,
      slug: form.slug,
      title: form.title,
      subtitle: form.subtitle || null,
      description: form.description || null,
      data_json: parsedJson,
      status: form.status,
      order_index: Number(form.order_index || 0),
    };

    const query = selectedId
      ? supabase.from("content_items").update(payload).eq("id", selectedId)
      : supabase.from("content_items").insert(payload);

    if (selectedId && selectedItem) {
      await captureRevision(selectedItem, "update-content-item");
    }

    const { error: saveError } = await query;
    setSaving(false);

    if (saveError) {
      setError(saveError.message);
      return;
    }

    await loadData();
    if (!selectedId) {
      handleNewItem();
    }
  }

  async function handleDelete() {
    if (!selectedId) return;
    if (!window.confirm("Eliminar este item?")) return;

    if (selectedItem) {
      await captureRevision(selectedItem, "delete-content-item");
    }

    const { error: deleteError } = await supabase
      .from("content_items")
      .delete()
      .eq("id", selectedId);

    if (deleteError) {
      setError(deleteError.message);
      return;
    }

    await loadData();
    handleNewItem();
  }

  async function moveItem(itemId: string, direction: "up" | "down") {
    const current = items.find((item) => item.id === itemId);
    if (!current) return;

    const siblings = items
      .filter((item) => item.section_id === current.section_id)
      .sort((a, b) => a.order_index - b.order_index);

    const currentIndex = siblings.findIndex((item) => item.id === itemId);
    const targetIndex = direction === "up" ? currentIndex - 1 : currentIndex + 1;
    if (currentIndex < 0 || targetIndex < 0 || targetIndex >= siblings.length) return;

    const target = siblings[targetIndex];

    await captureRevision(current, `move-${direction}`);
    await captureRevision(target, `move-${direction}`);

    const { error: swapError } = await supabase.rpc("swap_content_item_order", {
      p_first: current.id,
      p_second: target.id,
    });

    if (swapError) {
      setError(swapError.message || "No se pudo reordenar");
      return;
    }

    await loadData();
  }

  async function reorderItemsByDrag(draggedId: string, targetId: string) {
    if (draggedId === targetId) return;

    const dragged = items.find((item) => item.id === draggedId);
    const target = items.find((item) => item.id === targetId);
    if (!dragged || !target) return;

    if (dragged.section_id !== target.section_id) {
      setError("Solo puedes arrastrar dentro de la misma seccion.");
      return;
    }

    const siblings = items
      .filter((item) => item.section_id === dragged.section_id)
      .sort((a, b) => a.order_index - b.order_index);

    const draggedIndex = siblings.findIndex((item) => item.id === draggedId);
    const targetIndex = siblings.findIndex((item) => item.id === targetId);
    if (draggedIndex < 0 || targetIndex < 0) return;

    const [draggedItem] = siblings.splice(draggedIndex, 1);
    siblings.splice(targetIndex, 0, draggedItem);

    const changes = siblings
      .map((item, index) => ({ item, nextOrder: index + 1 }))
      .filter(({ item, nextOrder }) => item.order_index !== nextOrder);

    if (changes.length === 0) return;

    await Promise.all(changes.map(({ item }) => captureRevision(item, "drag-reorder-content-item")));

    const { error: reorderError } = await supabase.rpc("reorder_content_items", {
      p_section_id: dragged.section_id,
      p_item_ids: siblings.map((item) => item.id),
    });

    if (reorderError) {
      setError(reorderError.message);
      return;
    }

    await loadData();
  }

  function setImageFromAsset(asset: Asset) {
    const publicUrl = supabase.storage.from(asset.bucket).getPublicUrl(asset.path).data.publicUrl;

    try {
      const parsed = JSON.parse(form.data_json || "{}");
      const next = {
        ...parsed,
        image_url: publicUrl,
        image_alt: asset.alt || parsed.image_alt || "",
      };
      setForm((current) => ({
        ...current,
        data_json: JSON.stringify(next, null, 2),
      }));
    } catch {
      setError("No se pudo actualizar image_url porque data_json no es valido.");
    }
  }

  function updateDataPatch(patch: Record<string, unknown>) {
    const current = safeParseJson(form.data_json) ?? {};
    const next = { ...current, ...patch };
    setForm((state) => ({
      ...state,
      data_json: formatJson(next),
    }));
  }

  function applyTemplateForSection() {
    const key = selectedSection?.key;
    const base = safeParseJson(form.data_json) ?? {};

    let template: Record<string, unknown> = {};
    if (key === "projects" || key === "ai") {
      template = {
        image_url: "",
        image_alt: "",
        github_url: "",
        vps_url: "",
        video_url: "",
        badges: [],
        gallery_images: [],
      };
    } else if (key === "certifications") {
      template = {
        image_url: "",
        image_alt: "",
        issuer: "",
        cert_url: "",
        repos: [],
      };
    } else {
      template = {
        image_url: "",
        image_alt: "",
      };
    }

    setForm((state) => ({
      ...state,
      data_json: formatJson({ ...template, ...base }),
    }));
  }

  function listToLines(value: unknown) {
    if (!Array.isArray(value)) return "";
    return value.map((entry) => String(entry)).join("\n");
  }

  function parseGalleryUrls(text: string) {
    return text
      .split("\n")
      .map((entry) => entry.trim())
      .filter(Boolean);
  }

  function badgesToComma(value: unknown) {
    if (!Array.isArray(value)) return "";
    return value.map((entry) => String(entry)).join(", ");
  }

  function reposToLines(value: unknown) {
    if (!Array.isArray(value)) return "";
    return value
      .map((entry) => {
        if (!entry || typeof entry !== "object") return "";
        const repo = entry as { label?: unknown; url?: unknown };
        return `${String(repo.label ?? "")}|${String(repo.url ?? "")}`;
      })
      .filter(Boolean)
      .join("\n");
  }

  function isYoutubeUrl(value: string) {
    if (!value) return false;
    try {
      const parsed = new URL(value);
      return parsed.hostname.includes("youtube.com") || parsed.hostname.includes("youtu.be");
    } catch {
      return false;
    }
  }

  return (
    <div className="grid grid-2 admin-grid">
      <section className="panel stack">
        <div className="row space-between">
          <h2>Items</h2>
          <button type="button" className="secondary" onClick={handleNewItem}>
            Nuevo item
          </button>
        </div>
        <p className="muted">Arrastra y suelta para reordenar items dentro de la misma seccion.</p>
        {loading ? <p>Cargando...</p> : null}
        {!loading && items.length === 0 ? <p>No hay items todavia.</p> : null}
        <div className="stack">
          {items.map((item) => {
            const section = sections.find((entry) => entry.id === item.section_id);
            return (
              <div
                key={item.id}
                className="panel"
                draggable
                onDragStart={() => setDraggingItemId(item.id)}
                onDragEnd={() => setDraggingItemId(null)}
                onDragOver={(event) => event.preventDefault()}
                onDrop={async () => {
                  if (!draggingItemId) return;
                  await reorderItemsByDrag(draggingItemId, item.id);
                  setDraggingItemId(null);
                }}
                style={{
                  cursor: "grab",
                  opacity: draggingItemId === item.id ? 0.55 : 1,
                }}
              >
                <button
                  type="button"
                  className="secondary"
                  onClick={() => setFromItem(item)}
                  style={{ textAlign: "left", width: "100%" }}
                >
                  <strong>{item.title}</strong>
                  <div className="muted">
                    {item.slug} / {section?.key ?? "sin-seccion"} / orden {item.order_index}
                  </div>
                </button>
                <div className="row" style={{ marginTop: "0.55rem" }}>
                  <button type="button" className="secondary" onClick={() => moveItem(item.id, "up")}>
                    Subir
                  </button>
                  <button
                    type="button"
                    className="secondary"
                    onClick={() => moveItem(item.id, "down")}
                  >
                    Bajar
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="panel">
        <h2>{selectedItem ? "Editar item" : "Crear item"}</h2>
        {error ? <p style={{ color: "#bb2d3b" }}>{error}</p> : null}
        <form className="stack" onSubmit={handleSave}>
          <div>
            <label htmlFor="section">Seccion</label>
            <select
              id="section"
              value={form.section_id}
              onChange={(event) =>
                setForm((current) => ({ ...current, section_id: event.target.value }))
              }
              required
            >
              <option value="">Selecciona una seccion</option>
              {sections.map((section) => (
                <option key={section.id} value={section.id}>
                  {section.title} ({section.key})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-2">
            <div>
              <label htmlFor="slug">Slug</label>
              <input
                id="slug"
                value={form.slug}
                onChange={(event) =>
                  setForm((current) => ({ ...current, slug: event.target.value }))
                }
                required
              />
            </div>
            <div>
              <label htmlFor="status">Estado</label>
              <select
                id="status"
                value={form.status}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    status: event.target.value as PublishStatus,
                  }))
                }
              >
                <option value="draft">draft</option>
                <option value="published">published</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="title">Titulo</label>
            <input
              id="title"
              value={form.title}
              onChange={(event) =>
                setForm((current) => ({ ...current, title: event.target.value }))
              }
              required
            />
          </div>

          <div>
            <label htmlFor="subtitle">Subtitulo</label>
            <input
              id="subtitle"
              value={form.subtitle}
              onChange={(event) =>
                setForm((current) => ({ ...current, subtitle: event.target.value }))
              }
            />
          </div>

          <div>
            <label htmlFor="description">Descripcion</label>
            <textarea
              id="description"
              value={form.description}
              onChange={(event) =>
                setForm((current) => ({ ...current, description: event.target.value }))
              }
            />
          </div>

          <div>
            <label htmlFor="order_index">Orden</label>
            <input
              id="order_index"
              type="number"
              value={form.order_index}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  order_index: Number(event.target.value),
                }))
              }
            />
          </div>

          <div>
            <label htmlFor="data_json">Data JSON</label>
            <p className="muted" style={{ marginBottom: "0.45rem" }}>
              Usa campos asistidos abajo para evitar editar JSON manualmente.
            </p>
            <div className="row" style={{ marginBottom: "0.6rem" }}>
              <button type="button" className="secondary" onClick={applyTemplateForSection}>
                Aplicar plantilla de seccion
              </button>
            </div>

            <div className="grid grid-2" style={{ marginBottom: "0.8rem" }}>
              <div>
                <label htmlFor="d-video">Video URL (YouTube)</label>
                <input
                  id="d-video"
                  value={String(parsedData?.video_url ?? "")}
                  onChange={(event) => updateDataPatch({ video_url: event.target.value })}
                />
                <div className="row" style={{ marginTop: "0.4rem" }}>
                  <button
                    type="button"
                    className="secondary"
                    onClick={() => {
                      const value = String(parsedData?.video_url ?? "");
                      if (!isYoutubeUrl(value)) {
                        setError("La URL del video no parece ser de YouTube.");
                        return;
                      }
                      window.open(value, "_blank", "noopener,noreferrer");
                    }}
                  >
                    Probar video
                  </button>
                </div>
              </div>
              <div>
                <label htmlFor="d-image-url">Imagen URL</label>
                <input
                  id="d-image-url"
                  value={String(parsedData?.image_url ?? "")}
                  onChange={(event) => updateDataPatch({ image_url: event.target.value })}
                />
              </div>
              <div>
                <label htmlFor="d-image-alt">Imagen alt</label>
                <input
                  id="d-image-alt"
                  value={String(parsedData?.image_alt ?? "")}
                  onChange={(event) => updateDataPatch({ image_alt: event.target.value })}
                />
              </div>
              <div>
                <label htmlFor="d-github">GitHub URL</label>
                <input
                  id="d-github"
                  value={String(parsedData?.github_url ?? "")}
                  onChange={(event) => updateDataPatch({ github_url: event.target.value })}
                />
              </div>
              <div>
                <label htmlFor="d-vps">VPS/Demo URL</label>
                <input
                  id="d-vps"
                  value={String(parsedData?.vps_url ?? "")}
                  onChange={(event) => updateDataPatch({ vps_url: event.target.value })}
                />
              </div>
            </div>

            <div className="grid grid-2" style={{ marginBottom: "0.8rem" }}>
              <div>
                <label htmlFor="d-badges">Badges (coma separada)</label>
                <input
                  id="d-badges"
                  value={badgesToComma(parsedData?.badges)}
                  onChange={(event) => {
                    const badges = event.target.value
                      .split(",")
                      .map((entry) => entry.trim())
                      .filter(Boolean);
                    updateDataPatch({ badges });
                  }}
                />
              </div>
              <div>
                <label htmlFor="d-gallery">Gallery Images (una por linea)</label>
                <textarea
                  id="d-gallery"
                  value={listToLines(parsedData?.gallery_images ?? parsedData?.gallery)}
                  onChange={(event) => {
                    const gallery_images = parseGalleryUrls(event.target.value);
                    updateDataPatch({ gallery_images });
                  }}
                />
              </div>
            </div>

            <div style={{ marginBottom: "0.8rem" }}>
              <label htmlFor="d-repos">Repos (formato: label|url, una linea por repo)</label>
              <textarea
                id="d-repos"
                value={reposToLines(parsedData?.repos)}
                onChange={(event) => {
                  const repos = event.target.value
                    .split("\n")
                    .map((line) => line.trim())
                    .filter(Boolean)
                    .map((line) => {
                      const [label, url] = line.split("|");
                      return {
                        label: (label || "Repo").trim(),
                        url: (url || "").trim(),
                      };
                    });
                  updateDataPatch({ repos });
                }}
              />
            </div>

            {parsedData ? null : (
              <p style={{ color: "#bb2d3b", marginBottom: "0.5rem" }}>
                El JSON actual es invalido. Corrigelo para usar campos asistidos.
              </p>
            )}

            <textarea
              id="data_json"
              value={form.data_json}
              onChange={(event) =>
                setForm((current) => ({ ...current, data_json: event.target.value }))
              }
            />
          </div>

          <div className="row">
            <button type="submit" disabled={saving}>
              {saving ? "Guardando..." : "Guardar"}
            </button>
            {selectedId ? (
              <button type="button" className="danger" onClick={handleDelete}>
                Eliminar
              </button>
            ) : null}
          </div>
        </form>

        <div className="panel" style={{ marginTop: "1rem" }}>
          <h3>Selector de imagen (assets)</h3>
          <p className="muted">
            Haz clic en usar para guardar <code>image_url</code> e <code>image_alt</code> dentro de <code>data_json</code>.
          </p>
          {assets.length === 0 ? <p>No hay assets cargados.</p> : null}
          <div className="stack">
            {assets.slice(0, 12).map((asset) => {
              const publicUrl = supabase.storage
                .from(asset.bucket)
                .getPublicUrl(asset.path).data.publicUrl;

              return (
                <div key={asset.id} className="row space-between panel">
                  <div className="row" style={{ alignItems: "center" }}>
                    {asset.mime?.startsWith("image/") ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={publicUrl}
                        alt={asset.alt ?? asset.path}
                        style={{ width: 58, height: 42, borderRadius: 8, objectFit: "cover" }}
                      />
                    ) : (
                      <span className="pill">Archivo</span>
                    )}
                    <div>
                      <strong>{asset.alt || "Sin alt"}</strong>
                      <div className="muted" style={{ fontSize: "0.82rem" }}>
                        {asset.path}
                      </div>
                    </div>
                  </div>
                  <button type="button" className="secondary" onClick={() => setImageFromAsset(asset)}>
                    Usar en item
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
