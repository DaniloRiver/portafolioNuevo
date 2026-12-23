"use client";

import { useEffect, useState } from "react";
import type { Lang } from "@/lib/site-copy";

const VISIT_KEY = "portfolio-visit-counted";

type VisitCounterProps = { lang?: Lang };

export function VisitCounter({ lang = "es" }: VisitCounterProps) {
  const [count, setCount] = useState<number | null>(null);

  useEffect(() => {
    const seen = window.localStorage.getItem(VISIT_KEY);
    const method = seen ? "GET" : "POST";

    fetch("/api/visits", { method })
      .then((response) => response.json())
      .then((data) => {
        setCount(Number(data.count ?? 0));
        if (!seen) {
          window.localStorage.setItem(VISIT_KEY, "1");
        }
      })
      .catch(() => setCount(0));
  }, []);

  return (
    <span className="pill" aria-live="polite" style={{ whiteSpace: "nowrap" }}>
      {count === null ? (lang === "en" ? "Visits…" : "Visitas…") : `${lang === "en" ? "Visits" : "Visitas"} ${count}`}
    </span>
  );
}
