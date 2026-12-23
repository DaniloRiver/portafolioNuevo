# Interface Design System - Portfolio CMS

## Direction and feel
- **Product context:** CMS admin para portafolio profesional de Full Stack + Data.
- **Visual direction:** tecnico, funcional, sin adornos. Credibilidad primero.
- **Color world:** teal/azul tecnico con surfaces blancas y bordes neutros.
- **Signature:** paneles con bordes sutiles y tarjetas de contenido reordenables.

## Depth strategy
- **Primary:** bordes sutiles (`--line`, `--line-soft`) sin sombras pesadas.
- **Surfaces:** blancas sobre fondo gris claro.
- **Dark mode:** invertir valores de surface y bordes.

## Spacing base unit
- **Base:** 8px
- **Scale:** 8 / 12 / 16 / 24 / 32 / 48 / 64 / 72

## Typography
- **Headings:** `Geist` variable (Next.js default)
- **Body:** sans-serif del sistema
- **Weight hierarchy:** 400/600/700

## Reusable component patterns
- **Admin layout:** `top-nav` con nav links, logout button, breadcrumb
- **Panel:** borde 1px + radio 14px + padding 1rem
- **Grid:** 2 o 3 columnas con gap 1rem
- **Stack:** gap vertical 0.7rem
- **Row:** flex con gap 0.7rem, wrap, align-items
- **Pill:** badge con radio 999px
- **SectionManager, ContentManager, AssetManager, RevisionManager:** componentes principales del admin

## Responsive rules
- Grid pasa a 1 columna bajo 900px
- Top-nav flexible en mobile
- Tables scrollables si es necesario

## Tech stack
- Next.js 16 App Router
- Supabase SSR (`@supabase/ssr`)
- Proxy (Next 16) para auth middleware
- Docker standalone output
- Swarm + Traefik deploy