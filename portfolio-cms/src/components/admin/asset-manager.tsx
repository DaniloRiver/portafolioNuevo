"use client";

import { ChangeEvent, FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import type { Asset } from "@/types/cms";

const BUCKET = "portfolio-assets";

export function AssetManager() {
  const [assets, setAssets] = useState<Asset[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [alt, setAlt] = useState("");
  const [pathPrefix, setPathPrefix] = useState("certs");

  const supabase = useMemo(() => createSupabaseBrowserClient(), []);

  const loadAssets = useCallback(async () => {
    setLoading(true);
    setError(null);

    const { data, error: queryError } = await supabase
      .from("assets")
      .select("id,bucket,path,mime,size_bytes,alt,is_public,created_at")
      .order("created_at", { ascending: false });

    setLoading(false);
    if (queryError) {
      setError(queryError.message);
      return;
    }

    setAssets((data as Asset[]) ?? []);
  }, [supabase]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadAssets();
  }, [loadAssets]);

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null;
    setSelectedFile(file);
  }

  async function handleUpload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedFile) {
      setError("Selecciona un archivo para subir.");
      return;
    }

    setUploading(true);
    setError(null);

    const safePrefix = pathPrefix.trim().replace(/^\/+|\/+$/g, "") || "misc";
    const filename = `${Date.now()}-${selectedFile.name.replace(/\s+/g, "-")}`;
    const storagePath = `${safePrefix}/${filename}`;

    const { error: uploadError } = await supabase.storage
      .from(BUCKET)
      .upload(storagePath, selectedFile, {
        cacheControl: "3600",
        contentType: selectedFile.type || undefined,
        upsert: false,
      });

    if (uploadError) {
      setUploading(false);
      setError(uploadError.message);
      return;
    }

    const { error: insertError } = await supabase.from("assets").insert({
      bucket: BUCKET,
      path: storagePath,
      mime: selectedFile.type || null,
      size_bytes: selectedFile.size,
      alt: alt || null,
      is_public: true,
    });

    setUploading(false);
    if (insertError) {
      setError(insertError.message);
      return;
    }

    setSelectedFile(null);
    setAlt("");
    await loadAssets();
  }

  async function handleDelete(asset: Asset) {
    if (!window.confirm("Eliminar asset? Esta accion no se puede deshacer.")) return;

    setError(null);
    const { error: storageError } = await supabase.storage.from(asset.bucket).remove([asset.path]);
    if (storageError) {
      setError(storageError.message);
      return;
    }

    const { error: deleteError } = await supabase.from("assets").delete().eq("id", asset.id);
    if (deleteError) {
      setError(deleteError.message);
      return;
    }

    await loadAssets();
  }

  function getPublicUrl(asset: Asset) {
    return supabase.storage.from(asset.bucket).getPublicUrl(asset.path).data.publicUrl;
  }

  return (
    <main className="stack">
      <section className="panel">
        <h1>Assets</h1>
        <p className="muted">
          Sube imagenes/certificados a Storage y registra metadatos para usarlos en proyectos y certificaciones.
        </p>
      </section>

      <section className="panel">
        <h2>Subir archivo</h2>
        <form className="grid grid-2" onSubmit={handleUpload}>
          <div>
            <label htmlFor="asset-file">Archivo</label>
            <input id="asset-file" type="file" onChange={handleFileChange} required />
          </div>
          <div>
            <label htmlFor="asset-path-prefix">Carpeta destino</label>
            <input
              id="asset-path-prefix"
              value={pathPrefix}
              onChange={(event) => setPathPrefix(event.target.value)}
              placeholder="certs"
            />
          </div>
          <div>
            <label htmlFor="asset-alt">Texto alt</label>
            <input
              id="asset-alt"
              value={alt}
              onChange={(event) => setAlt(event.target.value)}
              placeholder="Certificado AWS"
            />
          </div>
          <div className="row" style={{ alignItems: "flex-end" }}>
            <button type="submit" disabled={uploading}>
              {uploading ? "Subiendo..." : "Subir"}
            </button>
          </div>
        </form>
        {error ? <p style={{ color: "#bb2d3b", marginTop: "0.7rem" }}>{error}</p> : null}
      </section>

      <section className="panel">
        <h2>Biblioteca</h2>
        {loading ? <p>Cargando assets...</p> : null}
        {!loading && assets.length === 0 ? <p>No hay assets todavia.</p> : null}
        {!loading && assets.length > 0 ? (
          <table>
            <thead>
              <tr>
                <th>Preview</th>
                <th>Path</th>
                <th>Alt</th>
                <th>URL publica</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {assets.map((asset) => {
                const publicUrl = getPublicUrl(asset);
                return (
                  <tr key={asset.id}>
                    <td>
                      {asset.mime?.startsWith("image/") ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={publicUrl}
                          alt={asset.alt ?? asset.path}
                          style={{ width: 72, height: 52, objectFit: "cover", borderRadius: 8 }}
                        />
                      ) : (
                        <span className="pill">Archivo</span>
                      )}
                    </td>
                    <td>{asset.path}</td>
                    <td>{asset.alt ?? "-"}</td>
                    <td>
                      <a href={publicUrl} target="_blank" rel="noopener noreferrer">
                        Abrir
                      </a>
                    </td>
                    <td>
                      <div className="row">
                        <button
                          type="button"
                          className="secondary"
                          onClick={() => navigator.clipboard.writeText(publicUrl)}
                        >
                          Copiar URL
                        </button>
                        <button type="button" className="danger" onClick={() => handleDelete(asset)}>
                          Eliminar
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        ) : null}
      </section>
    </main>
  );
}
