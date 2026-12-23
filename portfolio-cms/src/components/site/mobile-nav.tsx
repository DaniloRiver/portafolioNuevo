"use client";

import Link from "next/link";
import { useState } from "react";
import type { Lang } from "@/lib/site-copy";
import { siteCopy } from "@/lib/site-copy";
import { LanguageToggle } from "./language-toggle";
import { ThemeToggle } from "./theme-toggle";

const links = ["projects", "skills", "strengths", "experience", "education", "contact"] as const;

type MobileNavProps = { lang: Lang };

export function MobileNav({ lang }: MobileNavProps) {
  const [open, setOpen] = useState(false);
  const copy = siteCopy[lang];

  function closeMenu() {
    setOpen(false);
  }

  return (
    <header className="site-nav">
      <div className="site-nav__desktop">
        <div className="site-nav__brand">
          <strong>{copy.navBrand}</strong>
        </div>
        <nav className="site-nav__links" aria-label="Secciones">
          {links.map((key) => (
            <Link key={key} href={`/#${key === "projects" ? "proyectos" : key === "skills" ? "habilidades" : key === "strengths" ? "fortalezas" : key === "experience" ? "experiencia" : key === "education" ? "educacion" : "contacto"}`} onClick={closeMenu}>
              {copy.sections[key]}
            </Link>
          ))}
        </nav>
        <div className="site-nav__actions">
          <LanguageToggle />
          <ThemeToggle />
          <Link href="/admin">Admin</Link>
          <Link href="/login">Login</Link>
        </div>
      </div>

      <div className="site-nav__mobile">
        <div className="site-nav__mobile-top">
          <strong>{copy.navBrand}</strong>
          <div className="row">
            <LanguageToggle />
            <ThemeToggle />
            <button
              type="button"
              className="secondary"
              aria-label={open ? "Cerrar menu" : "Abrir menu"}
              aria-expanded={open}
              aria-controls="mobile-nav-menu"
              onClick={() => setOpen((value) => !value)}
            >
              {open ? "Cerrar" : "Menu"}
            </button>
          </div>
        </div>

        {open ? (
          <nav id="mobile-nav-menu" className="site-nav__drawer" aria-label="Navegacion movil">
            {links.map((key) => (
              <Link key={key} href={`/#${key === "projects" ? "proyectos" : key === "skills" ? "habilidades" : key === "strengths" ? "fortalezas" : key === "experience" ? "experiencia" : key === "education" ? "educacion" : "contacto"}`} onClick={closeMenu}>
                {copy.sections[key]}
              </Link>
            ))}
            <Link href="/admin" onClick={closeMenu}>
              Admin
            </Link>
            <Link href="/login" onClick={closeMenu}>
              Login
            </Link>
          </nav>
        ) : null}
      </div>
    </header>
  );
}
