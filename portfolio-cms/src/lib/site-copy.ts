export type Lang = "es" | "en";

export const siteCopy = {
  es: {
    navBrand: "Portfolio CMS",
    sections: {
      projects: "Proyectos",
      skills: "Habilidades",
      strengths: "Fortalezas",
      experience: "Experiencia",
      education: "Educacion",
      contact: "Contacto",
    },
    hero: { projects: "Ver Proyectos", contact: "Contactar" },
    about: { stack: "Stack tecnologico" },
    actions: { github: "GitHub", demo: "Demo", video: "Video", images: "Imagenes", close: "Cerrar" },
    certs: { open: "Abrir enlace", view: "Ver certificado" },
    footer: { visits: "Visitas" },
    locale: { es: "ES", en: "EN" },
  },
  en: {
    navBrand: "Portfolio CMS",
    sections: {
      projects: "Projects",
      skills: "Skills",
      strengths: "Strengths",
      experience: "Experience",
      education: "Education",
      contact: "Contact",
    },
    hero: { projects: "View Projects", contact: "Contact Me" },
    about: { stack: "Technology Stack" },
    actions: { github: "GitHub", demo: "Demo", video: "Video", images: "Images", close: "Close" },
    certs: { open: "Open link", view: "View certificate" },
    footer: { visits: "Visits" },
    locale: { es: "ES", en: "EN" },
  },
} as const;

export function getSectionTitle(lang: Lang, key: string, fallback: string) {
  return siteCopy[lang].sections[key as keyof typeof siteCopy.es.sections] ?? fallback;
}
