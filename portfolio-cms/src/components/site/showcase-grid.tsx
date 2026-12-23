"use client";

import { useMemo, useState } from "react";
import type { ContentItem } from "@/types/cms";
import type { Lang } from "@/lib/site-copy";
import { siteCopy } from "@/lib/site-copy";

type ModalState =
  | { type: "video"; title: string; url: string }
  | { type: "gallery"; title: string; images: string[]; selected: string };

type ShowcaseGridProps = {
  title: string;
  id: string;
  items: ContentItem[];
  lang?: Lang;
};

function getDataValue(item: ContentItem, key: string): string {
  const data = item.data_json as Record<string, unknown>;
  return String(data?.[key] ?? "");
}

function getGallery(item: ContentItem): string[] {
  const data = item.data_json as Record<string, unknown>;
  const gallery = data?.gallery_images ?? data?.gallery;
  if (Array.isArray(gallery)) {
    return gallery.filter((entry): entry is string => typeof entry === "string" && entry.length > 0);
  }
  const imageUrl = getDataValue(item, "image_url");
  return imageUrl ? [imageUrl] : [];
}

function toEmbedUrl(url: string) {
  try {
    const parsed = new URL(url);
    if (parsed.hostname.includes("youtube.com")) {
      const videoId = parsed.searchParams.get("v");
      if (videoId) return `https://www.youtube.com/embed/${videoId}`;
    }
    if (parsed.hostname.includes("youtu.be")) {
      return `https://www.youtube.com/embed/${parsed.pathname.replace("/", "")}`;
    }
  } catch {
    return url;
  }
  return url;
}

export function ShowcaseGrid({ title, id, items, lang = "es" }: ShowcaseGridProps) {
  const [modal, setModal] = useState<ModalState | null>(null);
  const copy = siteCopy[lang];

  const cards = useMemo(() => items, [items]);

  return (
    <section id={id} className="projects-section" style={{ marginBottom: "4rem", padding: "2rem 0" }}>
      <h2 style={{ textAlign: "center", marginBottom: "2rem", fontSize: "2rem" }}>{title}</h2>
      <div className="projects-grid" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "1.5rem" }}>
        {cards.map((item) => {
          const imageUrl = getDataValue(item, "image_url");
          const githubUrl = getDataValue(item, "github_url");
          const vpsUrl = getDataValue(item, "vps_url");
          const badges = getDataValue(item, "badges");
          const videoUrl = getDataValue(item, "video_url");
          const gallery = getGallery(item);

          return (
            <article key={item.id} className="project-card" style={{ border: "1px solid #d0dee5", borderRadius: "16px", overflow: "hidden", transition: "transform 0.24s ease" }}>
              {imageUrl && (
                <button
                  type="button"
                  onClick={() => setModal({ type: "gallery", title: item.title, images: gallery, selected: gallery[0] })}
                  style={{ all: "unset", display: "block", cursor: gallery.length ? "pointer" : "default" }}
                >
                  <img src={imageUrl} alt={getDataValue(item, "image_alt") || item.title} style={{ width: "100%", height: "210px", objectFit: "cover" }} />
                </button>
              )}
              <div style={{ padding: "1rem" }}>
                <h3 style={{ marginBottom: "0.5rem" }}>{item.title}</h3>
                <p className="muted" style={{ marginBottom: "0.5rem" }}>{item.subtitle}</p>
                <p style={{ fontSize: "0.9rem", marginBottom: "1rem" }}>{item.description}</p>

                {badges && (
                  <div className="badges" style={{ display: "flex", gap: "0.3rem", flexWrap: "wrap", marginBottom: "1rem" }}>
                    {badges.split(",").map((badge: string) => (
                      <span key={badge} style={{ background: "#14748f", color: "#fff", padding: "0.2rem 0.5rem", borderRadius: "4px", fontSize: "0.8rem" }}>{badge.trim()}</span>
                    ))}
                  </div>
                )}

                <div className="links" style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
                  {githubUrl && (
                    <a href={githubUrl} target="_blank" rel="noopener noreferrer" style={{ background: "#14748f", color: "#fff", padding: "0.4rem 0.8rem", borderRadius: "6px", textDecoration: "none", fontSize: "0.9rem" }}>{copy.actions.github}</a>
                  )}
                  {vpsUrl && (
                    <a href={vpsUrl} target="_blank" rel="noopener noreferrer" style={{ background: "#28a868", color: "#fff", padding: "0.4rem 0.8rem", borderRadius: "6px", textDecoration: "none", fontSize: "0.9rem" }}>{copy.actions.demo}</a>
                  )}
                  {videoUrl && (
                    <button type="button" onClick={() => setModal({ type: "video", title: item.title, url: videoUrl })} style={{ background: "#111827", color: "#fff", padding: "0.4rem 0.8rem", borderRadius: "6px" }}>
                      {copy.actions.video}
                    </button>
                  )}
                  {gallery.length > 0 && (
                    <button type="button" onClick={() => setModal({ type: "gallery", title: item.title, images: gallery, selected: gallery[0] })} style={{ background: "#6b7280", color: "#fff", padding: "0.4rem 0.8rem", borderRadius: "6px" }}>
                      {copy.actions.images}
                    </button>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {modal ? (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setModal(null)}
          style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.72)", display: "grid", placeItems: "center", padding: "1rem", zIndex: 60 }}
        >
          <div onClick={(event) => event.stopPropagation()} className="showcase-modal" style={{ width: "min(1000px, 100%)", maxHeight: "90vh", background: "var(--surface)", color: "var(--foreground)", borderRadius: "18px", overflow: "hidden", border: "1px solid var(--line)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "1rem 1.25rem", borderBottom: "1px solid var(--line)", background: "var(--surface)", color: "var(--foreground)" }}>
              <h3 style={{ margin: 0 }}>{modal.title}</h3>
              <button type="button" className="secondary" onClick={() => setModal(null)}>{copy.actions.close}</button>
            </div>

            {modal.type === "video" ? (
              <div style={{ aspectRatio: "16/9", background: "#000" }}>
                <iframe
                  src={toEmbedUrl(modal.url)}
                  title={modal.title}
                  width="100%"
                  height="100%"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                />
              </div>
            ) : (
              <div style={{ padding: "1rem", background: "var(--surface)", color: "var(--foreground)", overflowY: "auto" }}>
                <div className="showcase-modal__gallery" style={{ display: "grid", gridTemplateColumns: "1.2fr 0.8fr", gap: "1rem" }}>
                  <img src={modal.selected} alt={modal.title} style={{ width: "100%", height: "auto", borderRadius: "12px", objectFit: "cover" }} />
                  <div style={{ display: "grid", gap: "0.75rem", alignContent: "start" }}>
                    {modal.images.map((src) => (
                      <button key={src} type="button" onClick={() => setModal({ ...modal, selected: src })} style={{ all: "unset", cursor: "pointer" }}>
                        <img src={src} alt={modal.title} style={{ width: "100%", borderRadius: "10px", border: modal.selected === src ? "2px solid #14748f" : "2px solid transparent" }} />
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      ) : null}
    </section>
  );
}
