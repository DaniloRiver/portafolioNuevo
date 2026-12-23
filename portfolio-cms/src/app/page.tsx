import Link from "next/link";
import { cookies } from "next/headers";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { ContentItem, Section } from "@/types/cms";
import { ShowcaseGrid } from "@/components/site/showcase-grid";
import { MobileNav } from "@/components/site/mobile-nav";
import { CertificationsGrid } from "@/components/site/certifications-grid";
import { VisitCounter } from "@/components/site/visit-counter";
import { getSectionTitle, siteCopy, type Lang } from "@/lib/site-copy";

type SectionWithItems = Section & { items: ContentItem[] };

const techIcons: Record<string, string> = {
  javascript: "bi bi-filetype-js",
  js: "bi bi-filetype-js",
  typescript: "bi bi-filetype-tsx",
  ts: "bi bi-filetype-tsx",
  python: "bi bi-filetype-py",
  py: "bi bi-filetype-py",
  java: "bi bi-cup-hot",
  "spring boot": "bi bi-leaf",
  spring: "bi bi-leaf",
  ".net": "bi bi-microsoft",
  dotnet: "bi bi-microsoft",
  csharp: "bi bi-microsoft",
  nodejs: "bi bi-nodejs",
  "node.js": "bi bi-nodejs",
  node: "bi bi-nodejs",
  react: "bi bi-react",
  nextjs: "bi bi-box-seam",
  "next.js": "bi bi-box-seam",
  angular: "bi bi-braces",
  vue: "bi bi-vue",
  kotlin: "bi bi-android",
  swift: "bi bi-apple",
  php: "bi bi-filetype-php",
  laravel: "bi bi-filetype-laravel",
  django: "bi bi-snake",
  postgresql: "bi bi-database",
  postgres: "bi bi-database",
  mysql: "bi bi-database-fill",
  mongodb: "bi bi-lightning",
  mongo: "bi bi-lightning",
  oracle: "bi bi-building",
  docker: "bi bi-docker",
  aws: "bi bi-aws",
  azure: "bi bi-cloud",
  gcp: "bi bi-google",
  git: "bi bi-git",
  github: "bi bi-github",
  supabase: "bi bi-fire",
  tensorflow: "bi bi-cpu",
  "power bi": "bi bi-graph-up-arrow",
  powerbi: "bi bi-graph-up-arrow",
  power: "bi bi-graph-up-arrow",
  gis: "bi bi-globe",
  rest: "bi bi-arrow-left-right",
  restful: "bi bi-arrow-left-right",
  socket: "bi bi-lightning-charge",
  socketio: "bi bi-lightning-charge",
  bootstrap: "bi bi-bootstrap",
  css: "bi bi-filetype-css",
  html: "bi bi-filetype-html",
  jquery: "bi bi-journal-code",
  spark: "bi bi-lightning-fill",
  sklearn: "bi bi-robot",
  scikit: "bi bi-robot",
  jupyter: "bi bi-journal-text",
  numpy: "bi bi-calculator",
  matplotlib: "bi bi-palette",
  n8n: "bi bi-diagram-3",
  firebase: "bi bi-fire",
  vimeo: "bi bi-play-circle",
  openlayers: "bi bi-map",
  geoserver: "bi bi-map-fill",
  postgis: "bi bi-pin-map",
};

const techLogos: Record<string, string> = {
  react: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/react/react-original.svg",
  nextjs: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/nextjs/nextjs-original.svg",
  "next.js": "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/nextjs/nextjs-original.svg",
  nodejs: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/nodejs/nodejs-original.svg",
  "node.js": "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/nodejs/nodejs-original.svg",
  python: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/python/python-original.svg",
  django: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/django/django-plain.svg",
  postgresql: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/postgresql/postgresql-original.svg",
  postgres: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/postgresql/postgresql-original.svg",
  mongodb: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/mongodb/mongodb-original.svg",
  mongo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/mongodb/mongodb-original.svg",
  docker: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/docker/docker-original.svg",
  aws: "https://cdn.simpleicons.org/amazonwebservices/232F3E",
  powerbi: "https://cdn.simpleicons.org/powerbi/F2C811",
  "power bi": "https://cdn.simpleicons.org/powerbi/F2C811",
  git: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/git/git-original.svg",
  github: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/github/github-original.svg",
  spring: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/spring/spring-original.svg",
  "spring boot": "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/spring/spring-original.svg",
  html: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/html5/html5-original.svg",
  css: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/css3/css3-original.svg",
  bootstrap: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/bootstrap/bootstrap-original.svg",
  firebase: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/firebase/firebase-plain.svg",
  n8n: "https://cdn.simpleicons.org/n8n/ea4b71",
  openlayers: "https://cdn.simpleicons.org/openlayers/1F6B75",
  geoserver: "https://cdn.simpleicons.org/geoserver/1B72B5",
  postgis: "https://cdn.simpleicons.org/postgresql/4169E1",
};

function getTechIcon(tech: string): string {
  const normalized = tech.toLowerCase().trim().replace(/\./g, "");
  for (const [key, icon] of Object.entries(techIcons)) {
    const keyNormalized = key.toLowerCase().replace(/\./g, "");
    if (normalized.includes(keyNormalized) || keyNormalized.includes(normalized)) {
      return icon;
    }
  }
  return "bi bi-code-slash";
}

function getTechLogoUrl(tech: string): string | null {
  const normalized = tech.toLowerCase().trim();
  for (const [key, url] of Object.entries(techLogos)) {
    const keyNormalized = key.toLowerCase().trim();
    if (normalized.includes(keyNormalized) || keyNormalized.includes(normalized)) {
      return url;
    }
  }
  return null;
}

export default async function HomePage() {
  const cookieStore = await cookies();
  const lang = (cookieStore.get("portfolio-lang")?.value === "en" ? "en" : "es") as Lang;
  const copy = siteCopy[lang];
  const supabase = await createSupabaseServerClient();

  const [sectionsResult, itemsResult] = await Promise.all([
    supabase
      .from("sections")
      .select("id,key,title,is_enabled,order_index")
      .eq("is_enabled", true)
      .order("order_index", { ascending: true }),
    supabase
      .from("content_items")
      .select(
        "id,section_id,slug,title,subtitle,description,data_json,status,order_index,updated_at",
      )
      .eq("status", "published")
      .order("order_index", { ascending: true }),
  ]);

  const sections = (sectionsResult.data as Section[]) ?? [];
  const items = (itemsResult.data as ContentItem[]) ?? [];

  const mapped: SectionWithItems[] = sections.map((section) => ({
    ...section,
    items: items.filter((item) => item.section_id === section.id),
  }));

  function getDataValue(item: ContentItem, key: string): string {
    const data = item.data_json as Record<string, unknown>;
    return String(data?.[key] ?? "");
  }

return (
    <main style={{ padding: "2rem", maxWidth: "1200px", margin: "0 auto" }}>
      <MobileNav lang={lang} />

      {mapped.map((section) => {
        if (section.key === "hero" && section.items.length > 0) {
          const hero = section.items[0];
          const data = hero.data_json as Record<string, unknown>;
          return (
            <section key={section.id} className="hero-section" style={{
              background: "linear-gradient(135deg, #14546a, #1e8aa2)",
              color: "#fff",
              padding: "96px 0 84px",
              textAlign: "center",
              borderRadius: "0 0 20px 20px",
              marginBottom: "4rem"
            }}>
              <h1 style={{ fontSize: "3rem", fontWeight: 700 }}>{hero.title}</h1>
              <p style={{ maxWidth: "760px", margin: "0.9rem auto", fontSize: "1.2rem" }}>
                {hero.description || hero.subtitle}
              </p>
              <div className="hero-buttons" style={{ marginTop: "1.5rem" }}>
                <Link href="/#proyectos" style={{
                  background: "#fff",
                  color: "#14546a",
                  padding: "0.8rem 1.5rem",
                  borderRadius: "8px",
                  textDecoration: "none",
                  fontWeight: 600,
                  marginRight: "1rem",
                  display: "inline-block"
                }}>
                  {copy.hero.projects}
                </Link>
                <Link href="/#contacto" style={{
                  background: "transparent",
                  border: "2px solid #fff",
                  color: "#fff",
                  padding: "0.8rem 1.5rem",
                  borderRadius: "8px",
                  textDecoration: "none",
                  fontWeight: 600,
                  display: "inline-block"
                }}>
                  {copy.hero.contact}
                </Link>
              </div>
            </section>
          );
        }

        if (section.key === "about" && section.items.length > 0) {
          const about = section.items[0];
          return (
            <section key={section.id} className="about-section" style={{ marginBottom: "4rem", padding: "2rem 0" }}>
              <h2 style={{ textAlign: "center", marginBottom: "2rem", fontSize: "2rem" }}>{section.title}</h2>
              <div style={{ display: "flex", gap: "2rem", flexWrap: "wrap" }}>
                <div style={{ flex: "1", minWidth: "300px" }}>
                  <p style={{ lineHeight: 1.8 }}>{about.description}</p>
                  <div style={{ marginTop: "1.5rem" }}>
                    <h3>{copy.about.stack}</h3>
                    <div className="stack-tags" style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", marginTop: "0.5rem" }}>
                      {getDataValue(about, "stack")?.split(",").map((tech: string) => {
                        const icon = getTechIcon(tech);
                        const logoUrl = getTechLogoUrl(tech);
                        return (
                          <span key={tech} style={{
                            background: "#e8f0f4",
                            padding: "0.55rem 0.7rem",
                            borderRadius: "20px",
                            fontSize: "0.82rem",
                            display: "flex",
                            flexDirection: "column",
                            alignItems: "center",
                            justifyContent: "center",
                            gap: "0.35rem",
                            minWidth: "92px",
                            textAlign: "center"
                          }}>
                            {logoUrl ? (
                              <span className="tech-logo-tile" style={{ width: 24, height: 24, borderRadius: 6, display: "inline-flex", alignItems: "center", justifyContent: "center", background: "#fff", flex: "0 0 auto" }}>
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                  src={logoUrl}
                                  alt={`${tech.trim()} logo`}
                                  width={16}
                                  height={16}
                                  style={{ width: "16px", height: "16px", objectFit: "contain" }}
                                />
                              </span>
                            ) : (
                              <i className={icon} aria-hidden="true" style={{ fontSize: "1.1rem", color: "#1e8aa2" }}></i>
                            )}
                            {tech.trim()}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            </section>
          );
        }

        if ((section.key === "projects" || section.key === "ai") && section.items.length > 0) {
          return <ShowcaseGrid key={section.id} id={section.key === "projects" ? "proyectos" : "data-science-ai"} title={getSectionTitle(lang, section.key, section.title)} items={section.items} lang={lang} />;
        }

        if (section.key === "certifications" && section.items.length > 0) {
          return <CertificationsGrid key={section.id} title={getSectionTitle(lang, section.key, section.title)} items={section.items} lang={lang} />;
        }

        if (section.key === "skills" && section.items.length > 0) {
          const skillIcons: Record<string, string> = {
            backend: "bi bi-server",
            frontend: "bi bi-window-desktop",
            databases: "bi bi-database",
            "data & ai": "bi bi-cpu",
            qa: "bi bi-shield-check",
            automatización: "bi bi-gear",
            automation: "bi bi-gear",
          };
          return (
            <section key={section.id} id="habilidades" className="skills-section" style={{ marginBottom: "4rem", padding: "2rem 0", background: "#f8fafc" }}>
              <h2 style={{ textAlign: "center", marginBottom: "2rem", fontSize: "2rem" }}>{getSectionTitle(lang, section.key, section.title)}</h2>
              <div className="skills-grid" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "1.5rem", textAlign: "center" }}>
                {section.items.map((item) => {
                  const iconKey = item.title.toLowerCase();
                  const icon = skillIcons[iconKey] || getDataValue(item, "icon") || "bi bi-code-slash";
                  return (
                    <div key={item.id} style={{ 
                      padding: "1.5rem", 
                      background: "#fff", 
                      borderRadius: "16px",
                      border: "1px solid #e8f0f4",
                      transition: "transform 0.2s ease, box-shadow 0.2s ease"
                    }}>
                      <div style={{ 
                        width: "60px", 
                        height: "60px", 
                        margin: "0 auto 1rem",
                        background: "linear-gradient(135deg, #1e8aa2, #14546a)",
                        borderRadius: "12px",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center"
                      }}>
                        <i className={`bi ${icon}`} style={{ fontSize: "1.8rem", color: "#fff" }}></i>
                      </div>
                      <h5 style={{ marginBottom: "0.5rem" }}>{item.title}</h5>
                      <p style={{ fontSize: "0.85rem", color: "#666" }}>{item.description}</p>
                    </div>
                  );
                })}
              </div>
            </section>
          );
        }

        if (section.key === "strengths" && section.items.length > 0) {
          const strengthIcons: Record<string, string> = {
            interdisciplinario: "bi bi-stars",
            interdisciplinary: "bi bi-stars",
            aprendizaje: "bi bi-mortarboard",
            learning: "bi bi-mortarboard",
            optimización: "bi bi-speedometer2",
            optimization: "bi bi-speedometer2",
            "trabajo en equipo": "bi bi-people",
            teamwork: "bi bi-people",
          };
          const strengthColors: Record<string, string> = {
            interdisciplinario: "#8b5cf6",
            interdisciplinary: "#8b5cf6",
            aprendizaje: "#f59e0b",
            learning: "#f59e0b",
            optimización: "#10b981",
            optimization: "#10b981",
            "trabajo en equipo": "#ec4899",
            teamwork: "#ec4899",
          };
          return (
            <section key={section.id} id="fortalezas" className="strengths-section" style={{ marginBottom: "4rem", padding: "2rem 0" }}>
              <h2 style={{ textAlign: "center", marginBottom: "2rem", fontSize: "2rem" }}>{getSectionTitle(lang, section.key, section.title)}</h2>
              <div className="strengths-grid" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "1.5rem", textAlign: "center" }}>
                {section.items.map((item) => {
                  const iconKey = item.title.toLowerCase();
                  const icon = strengthIcons[iconKey] || getDataValue(item, "icon") || "bi bi-lightbulb";
                  const color = strengthColors[iconKey] || "#1e8aa2";
                  return (
                    <article key={item.id} style={{ 
                      border: "1px solid #d0dee5", 
                      borderRadius: "16px", 
                      padding: "1.5rem", 
                      background: "#fff",
                      transition: "transform 0.2s ease",
                    }}>
                      <div style={{ 
                        width: "70px", 
                        height: "70px", 
                        margin: "0 auto 1rem",
                        background: `${color}15`,
                        borderRadius: "50%",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        border: `2px solid ${color}`
                      }}>
                        <i className={`bi ${icon}`} style={{ fontSize: "2rem", color: color }}></i>
                      </div>
                      <h5 style={{ marginBottom: "0.5rem" }}>{item.title}</h5>
                      <p style={{ fontSize: "0.9rem", color: "#666" }}>{item.description}</p>
                    </article>
                  );
                })}
              </div>
            </section>
          );
        }

        if (section.key === "experience" && section.items.length > 0) {
          return (
            <section key={section.id} id="experiencia" className="timeline-section" style={{ marginBottom: "4rem", padding: "2rem 0" }}>
              <h2 style={{ textAlign: "center", marginBottom: "2rem", fontSize: "2rem" }}>{getSectionTitle(lang, section.key, section.title)}</h2>
              <div style={{ position: "relative", padding: "1rem 0" }}>
                <div className="timeline-line" style={{ position: "absolute", left: "50%", transform: "translateX(-50%)", width: "3px", height: "100%", background: "#1e8aa2" }}></div>
                {section.items.map((item, idx) => {
                  const year = getDataValue(item, "year");
                  const details = getDataValue(item, "details");
                  const isLeft = idx % 2 === 0;
                  return (
                    <div key={item.id} className="timeline-item" style={{
                      position: "relative",
                      width: "50%",
                      padding: "1rem 2rem",
                      textAlign: isLeft ? "right" : "left",
                      marginLeft: isLeft ? 0 : "50%",
                    }}>
                      <div style={{
                        position: "absolute",
                        top: "1rem",
                        width: "14px",
                        height: "14px",
                        background: "#1e8aa2",
                        borderRadius: "50%",
                        [isLeft ? "right" : "left"]: "-7px",
                      }}></div>
                      <div className="year" style={{
                        position: "absolute",
                        top: "0.5rem",
                        fontWeight: 700,
                        color: "#1e8aa2",
                        [isLeft ? "right" : "left"]: isLeft ? "-90px" : "auto",
                        [isLeft ? "left" : "right"]: isLeft ? "auto" : "-90px",
                      }}>{year}</div>
                      <div style={{ background: "#fff", border: "1px solid #d0dee5", borderRadius: "12px", padding: "1rem" }}>
                        <h5 style={{ marginBottom: "0.5rem" }}>{item.title}</h5>
                        {details && (
                          <ul style={{ marginBottom: 0, paddingLeft: "1.2rem", fontSize: "0.9rem" }}>
                            {details.split(",").map((d: string) => <li key={d}>{d}</li>)}
                          </ul>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          );
        }

        if (section.key === "education" && section.items.length > 0) {
          return (
            <section key={section.id} id="educacion" className="timeline-section" style={{ marginBottom: "4rem", padding: "2rem 0", background: "#f8fafc" }}>
              <h2 style={{ textAlign: "center", marginBottom: "2rem", fontSize: "2rem" }}>{getSectionTitle(lang, section.key, section.title)}</h2>
              <div style={{ position: "relative", padding: "1rem 0" }}>
                <div className="timeline-line" style={{ position: "absolute", left: "50%", transform: "translateX(-50%)", width: "3px", height: "100%", background: "#1e8aa2" }}></div>
                {section.items.map((item, idx) => {
                  const year = getDataValue(item, "year");
                  const isLeft = idx % 2 === 0;
                  return (
                    <div key={item.id} className="timeline-item" style={{
                      position: "relative",
                      width: "50%",
                      padding: "1rem 2rem",
                      textAlign: isLeft ? "right" : "left",
                      marginLeft: isLeft ? 0 : "50%",
                    }}>
                      <div style={{
                        position: "absolute",
                        top: "1rem",
                        width: "14px",
                        height: "14px",
                        background: "#1e8aa2",
                        borderRadius: "50%",
                        [isLeft ? "right" : "left"]: "-7px",
                      }}></div>
                      <div className="year" style={{
                        position: "absolute",
                        top: "0.5rem",
                        fontWeight: 700,
                        color: "#1e8aa2",
                        [isLeft ? "right" : "left"]: isLeft ? "-50px" : "auto",
                        [isLeft ? "left" : "right"]: isLeft ? "auto" : "-50px",
                      }}>{year}</div>
                      <div style={{ background: "#fff", border: "1px solid #d0dee5", borderRadius: "12px", padding: "1rem" }}>
                        <h5 style={{ marginBottom: "0.25rem" }}>{item.title}</h5>
                        {getDataValue(item, "institution") && (
                          <p style={{ fontSize: "0.9rem", color: "#666", marginBottom: 0 }}>{getDataValue(item, "institution")}</p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          );
        }

        if (section.key === "contact" && section.items.length > 0) {
          const contact = section.items[0];
          const data = contact.data_json as Record<string, unknown>;
          const email = data?.email as string || "";
          const linkedin = data?.linkedin as string || "";
          const github = data?.github as string || "";
          
          return (
            <section key={section.id} id="contacto" className="contact-section" style={{ marginBottom: "4rem", padding: "3rem 2rem", textAlign: "center", background: "#071a24", color: "#fff" }}>
              <h2 style={{ marginBottom: "1rem", fontSize: "2rem" }}>{section.title}</h2>
              <p style={{ marginBottom: "2rem", color: "#a5b7bf" }}>{contact.description}</p>
              <div className="contact-buttons" style={{ display: "flex", gap: "1rem", justifyContent: "center", flexWrap: "wrap" }}>
                {email && (
                  <a href={`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(email)}`} target="_blank" rel="noopener noreferrer" style={{ background: "#14748f", color: "#fff", padding: "0.8rem 1.5rem", borderRadius: "8px", textDecoration: "none" }}>
                    Email
                  </a>
                )}
                {linkedin && (
                  <a href={linkedin} target="_blank" rel="noopener noreferrer" style={{ background: "#0077b5", color: "#fff", padding: "0.8rem 1.5rem", borderRadius: "8px", textDecoration: "none" }}>
                    LinkedIn
                  </a>
                )}
                {github && (
                  <a href={github} target="_blank" rel="noopener noreferrer" style={{ background: "#333", color: "#fff", padding: "0.8rem 1.5rem", borderRadius: "8px", textDecoration: "none" }}>
                    GitHub
                  </a>
                )}
              </div>
            </section>
          );
        }

        return null;
      })}

      <footer style={{ textAlign: "center", padding: "2rem", color: "#666", borderTop: "1px solid #ddd" }}>
        <div className="footer-counter" style={{ marginBottom: "0.75rem" }}>
          <VisitCounter lang={lang} />
        </div>
        <p>{lang === "en" ? `© ${new Date().getFullYear()} - Portfolio powered by CMS` : `© ${new Date().getFullYear()} - Portafolio desde CMS`}</p>
      </footer>
    </main>
  );
}
