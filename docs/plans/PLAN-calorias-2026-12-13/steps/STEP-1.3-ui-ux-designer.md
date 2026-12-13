---
step: "1.3"
plan: ../PLAN-MASTER.md
agent: ui-ux-designer
status: done
completed_at: "2026-12-13 00:55"
deps: ["1.2"]
---

# STEP 1.3 — Diseño UI/UX: wireframes y flujos

## Input recibido
- PRD: `docs/prd/PRD-calorias.md`
- User stories: `docs/user-stories/US-calorias.md`
- Pedido original: `docs/plans/PLAN-calorias-2026-12-13/BRIEF.md`
- Prototipo aceptado: `apps/calorias-prototipo/index.html`

## Tarea
Diseñar los wireframes (en Markdown/ASCII o descripción estructurada), flujos de usuario y especificaciones de componentes para todas las pantallas de la app: inicio, foto/análisis, escaneo, resultado del análisis, alternativa sana y registro del día.

## Definition of Done
- [x] `docs/design/DESIGN-calorias.md` creado con: descripción de cada pantalla, wireframes o descripción detallada del layout, flujos de usuario entre pantallas, lista de componentes con sus estados.
- [x] Pantallas cubiertas: inicio (home), foto → análisis, escáner → resultado producto, alternativa sana, hoy (registro diario), configuración (objetivo calórico).
- [x] Sistema de diseño documentado: tipografía Inter, color de acento, espaciado, verde/rojo para veredictos, botones grandes mobile-first.
- [x] Footer "Un proyecto de Pascual Pepa" especificado.
- [x] Componentes documentados: BigActionButton, FoodItemRow (editable), MacroBar, VerdictBadge, AlternativeCard, BarcodeScanner, DaySummary, Disclaimer, Toast.
- [x] `docs/design/DESIGN-calorias.docx` y `.pdf` generados.
- [x] PLAN-MASTER.md actualizado: paso 1.3 → ✅.
- [x] Commit + push realizados.

## Ya hecho
- Leidos PRD, US-calorias.md (con revision PM), BRIEF.md y codigo fuente del prototipo (apps/calorias-prototipo/index.html).
- Documentados todos los design tokens del prototipo (colores, tipografia, espaciado, radios, sombras).
- Wireframes ASCII para cada pantalla y cada estado relevante (21 estados cubiertos).
- Especificados 9 componentes con props, estados y tokens.
- User flow mermaid que cubre todos los caminos principales y edge cases.
- Accesibilidad: contraste AA verificado para 7 pares de colores, targets 44px, focus-visible, aria-labels, roles, prefers-reduced-motion.
- Modo oscuro: decision documentada (seguir sistema en v1, sin toggle manual).
- Safe areas PWA/Capacitor: env(safe-area-inset-*), viewport-fit=cover, toast bottom offset.
- DOCX y PDF exportados correctamente.

## Artefactos
- `docs/design/DESIGN-calorias.md`
- `docs/design/DESIGN-calorias.docx`
- `docs/design/DESIGN-calorias.pdf`

## Decisiones importantes

| Decision | Razon |
|---|---|
| Modo oscuro: seguir sistema (sin toggle en v1) | El prototipo ya usa `color-scheme: light dark` / `light-dark()`. Toggle manual es complejidad sin demanda demostrada en v1. Reevaluar en v1.1. |
| Q1 ya cerrada: camara Y galeria siempre visibles en /foto | Seguido; ambos BigActionButton visibles en estado de captura. |
| Q2 ya cerrada: neutro no dispara AlternativeCard | VerdictBadge "neutral" sin AlternativeCard. |
| Q3 ya cerrada: toast + navegar a /hoy | Especificado en user flow y en componente Toast. |
| Q4 ya cerrada: aviso no bloqueante para objetivo extremo | Wireframe especifico para ese sub-estado en /hoy. |
| Sin sombras de caja | App minimalista; bordes `1px solid --line` cumplen la separacion visual. Unica excepcion: sombra minima en toast para elevacion. |
| Neutro = `--soft` / `--mute` (ni verde ni rojo) | Coherente con BR-02 justificacion: Nutri-Score C no es alarma ni validacion. |
| Disclaimer siempre visible desde que monta la pantalla | Cumple EC-D1 explicitamente. |

## Handoff Payload — el paso siguiente debe leer esta sección

- Đã làm: Creado docs/design/DESIGN-calorias.md con design system completo, wireframes ASCII de 21 estados, especificacion de 9 componentes con props/estados/tokens, user flow mermaid, accesibilidad AA verificada, safe areas PWA y decision documentada de modo oscuro. DOCX y PDF exportados.

- do_not_redo: Tokens de color (ya formalizados desde el prototipo y documentados en §1.1); decision de modo oscuro (seguir sistema, sin toggle en v1); decision de no sombras; cualquier wireframe ASCII (es la especificacion final, no hay Figma adicional).

- watch_out: El prototipo usa `select` para editar el nombre del alimento (lista de FOOD conocida); en la app real (con resultado de Claude) sera un input de texto libre con autocomplete opcional — FoodItemRow debe soportar ambos modes. El BarcodeScanner es client-only (no SSR): el Tech Lead debe marcarlo con `dynamic import` + `ssr: false` en Next.js. La barra de progreso necesita `role="progressbar"` con aria-valuenow dinamico. Los safe areas requieren `viewport-fit=cover` en el meta viewport.

- next_inputs: `docs/design/DESIGN-calorias.md` (design system + wireframes + componentes + accesibilidad); `docs/prd/PRD-calorias.md` (funcionalidades F1-F4 y estructura de carpetas); `docs/user-stories/US-calorias.md` (8 US con AC en Gherkin y 18 edge cases). El Tech Lead necesita estos tres archivos para el TDD.

## Revisión PM (Two-Eyes §8) — 2026-12-13

| Hallazgo | Acción |
|---|---|
| Home wireframe "con datos" mostraba kcal sin Disclaimer day-log (gap EC-D1) | Corregido directamente en DESIGN-calorias.md |
| Todos los demás criterios del usuario (blanco, Inter, acento, verde/rojo, sin emojis, botones grandes, footer, Disclaimer en /foto y /escanear) | Verificados ✅ |
| Cobertura US-01 a US-07 | Completa ✅ |
| Edge cases EC-01 a EC-08 | Todos tienen wireframe dedicado ✅ |
| Sección "Revisión PM" agregada al final de DESIGN-calorias.md | ✅ |
| Re-exportado DOCX + PDF | ✅ |

Veredicto PM: **Aprobado con cambio menor** — el diseño puede avanzar al Tech Lead.

## Commits
- Hash diseño original: f628286
- Hash revisión PM: (ver siguiente commit)

---
**Icons de estado:** ⬜ Pendiente | 🔄 En progreso | ✅ Listo | 🛑 Bloqueado | ⏭️ Saltado
