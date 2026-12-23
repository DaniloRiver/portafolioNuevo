"use client";

import { useEffect, useState } from "react";
import type { Lang } from "@/lib/site-copy";

const KEY = "portfolio-lang";

export function LanguageToggle() {
  const [lang, setLang] = useState<Lang>("es");

  useEffect(() => {
    const saved = window.localStorage.getItem(KEY);
    if (saved === "en" || saved === "es") setLang(saved);
  }, []);

  function toggle() {
    const next: Lang = lang === "es" ? "en" : "es";
    setLang(next);
    window.localStorage.setItem(KEY, next);
    document.cookie = `portfolio-lang=${next}; path=/; max-age=31536000`;
    window.location.reload();
  }

  return (
    <button type="button" className="secondary" onClick={toggle} aria-label="Cambiar idioma">
      {lang.toUpperCase()}
    </button>
  );
}
