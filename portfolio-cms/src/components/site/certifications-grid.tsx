"use client";

import { useState } from "react";
import type { ContentItem } from "@/types/cms";
import type { Lang } from "@/lib/site-copy";
import { siteCopy } from "@/lib/site-copy";

type CertificationsGridProps = {
  title: string;
  items: ContentItem[];
  lang?: Lang;
};

function getDataValue(item: ContentItem, key: string): string {
  const data = item.data_json as Record<string, unknown>;
  return String(data?.[key] ?? "");
}

export function CertificationsGrid({ title, items, lang = "es" }: CertificationsGridProps) {
  const [preview, setPreview] = useState<{ src: string; title: string } | null>(null);
  const copy = siteCopy[lang];

  return (
    <section className="certifications-section" style={{ marginBottom: "4rem", padding: "2rem 0", background: "#f8fafc" }}>
      <h2 style={{ textAlign: "center", marginBottom: "2rem", fontSize: "2rem" }}>{title}</h2>
      <div className="certifications-grid" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: "1.5rem" }}>
        {items.map((item) => {
          const issuer = getDataValue(item, "issuer");
          const area = getDataValue(item, "area");
          const imageUrl = getDataValue(item, "image_url");
          const certUrl = getDataValue(item, "cert_url");

          return (
            <article key={item.id} style={{ border: "1px solid #d0dee5", borderRadius: "16px", padding: "1.5rem", textAlign: "center", background: "#fff" }}>
              <h3 style={{ marginBottom: "0.5rem" }}>{item.title}</h3>
              <p style={{ color: "#666", fontSize: "0.9rem" }}>{issuer}</p>
              {area && (
                <span style={{ display: "inline-block", background: "#e8f0f4", padding: "0.2rem 0.6rem", borderRadius: "20px", fontSize: "0.8rem", marginTop: "0.5rem" }}>{area}</span>
              )}
              <div style={{ marginTop: "1rem" }}>
                <button type="button" className="secondary" onClick={() => imageUrl && setPreview({ src: imageUrl, title: item.title })}>
                  {copy.certs.view}
                </button>
                {certUrl && (
                  <a
                    href={certUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ display: "inline-block", marginLeft: "0.5rem", background: "#14748f", color: "#fff", padding: "0.55rem 0.8rem", borderRadius: "8px", textDecoration: "none" }}
                    >
                    {copy.certs.open}
                  </a>
                )}
              </div>
            </article>
          );
        })}
      </div>

      {preview ? (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setPreview(null)}
          style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.72)", display: "grid", placeItems: "center", padding: "1rem", zIndex: 60 }}
        >
          <div onClick={(event) => event.stopPropagation()} style={{ width: "min(900px, 100%)", background: "var(--surface)", color: "var(--foreground)", borderRadius: "18px", overflow: "hidden", border: "1px solid var(--line)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "1rem 1.25rem", borderBottom: "1px solid var(--line)" }}>
              <h3 style={{ margin: 0 }}>{preview.title}</h3>
              <button type="button" className="secondary" onClick={() => setPreview(null)}>{copy.actions.close}</button>
            </div>
            <div style={{ padding: "1rem", background: "var(--surface)" }}>
              <img src={preview.src} alt={preview.title} style={{ width: "100%", height: "auto", borderRadius: "12px" }} />
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
