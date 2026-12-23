# Interface Design System - Portafolio Jose Danilo Rivera

## Direction and feel
- **Product context:** portafolio profesional de Full Stack + Data para reclutadores y clientes.
- **Visual direction:** tecnico, limpio y humano; credibilidad primero, sin look generico de plantilla.
- **Color world:** oceano/cartografia/datos (teal, azul petroleo, aqua, niebla clara) para reflejar desarrollo + GIS + analitica.
- **Signature:** hero con atmosfera en gradiente + tarjetas de proyecto con capturas consistentes y lectura rapida de stack.

## Depth strategy
- **Primary strategy:** bordes sutiles + cambios de superficie (sin sombras pesadas).
- **Surfaces:**
  - `--surface-1` para cards y modales.
  - `--surface-2` para secciones alternas y fondos de grupos visuales.
- **Borders:**
  - `--line-soft` para separacion base.
  - `--line-strong` para hover/estado activo.
- **Dark mode:** mantener misma logica de capas; aumentar contraste de bordes y reducir brillo de fondos.

## Spacing base unit
- **Base unit:** 8px.
- **Scale:** 8 / 12 / 16 / 24 / 32 / 48 / 64 / 72.
- **Current usage:**
  - Secciones principales: 62-74px vertical.
  - Gaps de grids: 12-24px.
  - Padding interno de cards: 16-24px.

## Typography
- **Headings/brand:** `Space Grotesk`.
- **Body/UI:** `Manrope`.
- **Hierarchy:** usar pesos 400/600/700 y tamano fluido en hero con `clamp`.

## Reusable component patterns
- **Navbar fija:** fondo semitransparente oscuro + blur + borde inferior suave.
- **Hero:** gradiente diagonal tecnico, capa de luz sutil, CTA principal y secundaria.
- **Cards de proyecto:** radio 16px, borde suave, elevacion por movimiento leve (`translateY`) y cambio de borde.
- **Galerias verticales (apps mobile):** `project-shot-grid` con miniaturas uniformes (`project-shot`).
- **Imagenes de modal:** `project-modal-shot` con `object-fit: contain`, fondo de superficie y borde suave.
- **Timeline:** dos columnas en desktop, una sola columna en mobile con linea a la izquierda.

## Responsive rules
- Breakpoints activos: `992px` (ajustes navbar) y `768px` (layout mobile principal).
- En mobile:
  - botones del hero a ancho completo.
  - altura de imagenes de card reducida.
  - timeline vertical simplificado.
  - mejor interlineado en contacto.
