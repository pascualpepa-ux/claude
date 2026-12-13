---
step: "1.6"
plan: ../PLAN-MASTER.md
agent: ui-ux-designer
status: todo
completed_at:
deps: ["1.3", "1.5"]
---

# STEP 1.6 — UI/UX Designer: Diseño F5–F9 (scope v1.1)

## Input nhận

Del paso 1.3 (DESIGN-calorias.md v1.0) y del paso 1.5 (US F5–F9 completadas).

**Handoff Payload del paso 1.3 (UX — v1.0):**
- do_not_redo: DESIGN-calorias.md ya tiene design tokens, wireframes F1–F4, 9 componentes, user flow, a11y, dark mode, safe areas. No reescribir esas secciones — solo agregar secciones nuevas.
- watch_out: El diseño v1.0 no tenía tabs ni onboarding. La incorporación de bottom nav cambia el layout global — revisar que los wireframes existentes no queden incongruentes con la nueva navegación.
- next_inputs: `docs/design/DESIGN-calorias.md` (v1.0), `docs/user-stories/US-calorias.md` (US-08 a US-15+), `docs/prd/PRD-calorias.md` (v1.1 — sección F9 define tokens visuales de tabs).

## Tarea

Actualizar `docs/design/DESIGN-calorias.md` agregando wireframes y especificaciones para:
- Onboarding Wizard (pasos: nombre → objetivo → deporte/frecuencia → confirmación)
- Bottom Navigation Bar (tabs: Hoy, Semana, Asistente, Perfil)
- Tab Hoy actualizada (con WaterTracker integrado)
- Tab Semana (bar charts kcal y agua)
- Tab Asistente (estado vacío, cargando, con resultado)
- Tab Perfil (formulario de edición de onboarding + configuración de unidades de agua)
- Nuevos componentes: BottomNav, WaterTracker, WeeklyBarChart, OnboardingWizard, AIAssistant

## Definition of Done

- [ ] Wireframes o especificaciones de los 6 flujos nuevos agregados a `docs/design/DESIGN-calorias.md`.
- [ ] Lista de nuevos componentes con props y estados mínimos documentados.
- [ ] User flow actualizado incluyendo onboarding y navegación por tabs.
- [ ] El archivo exportado con `python3 scripts/md_to_docx_kztek.py docs/design/DESIGN-calorias.md`.
- [ ] Commit + push realizados.
- [ ] Esta step file completada (Hecho, artefactos, Handoff Payload, status: done, completed_at).
- [ ] PLAN-MASTER.md actualizado: fila 1.6 → ✅.

## Đã làm

[Completar después de ejecutar el paso]

## Artifact

- `docs/design/DESIGN-calorias.md` (actualizado con F5–F9)
- `docs/design/DESIGN-calorias.docx`
- `docs/design/DESIGN-calorias.pdf`

## Quyết định quan trọng

[Completar después de ejecutar el paso]

## Handoff Payload — bước sau đọc phần này

- do_not_redo: [Completar después de ejecutar el paso]
- watch_out: [Completar después de ejecutar el paso]
- next_inputs: [Completar después de ejecutar el paso]

## Commit

- Hash: [Completar después de ejecutar el paso]
- Đã push: [sí/no]

---
**Status icons:** ⬜ Todo | 🔄 In Progress | ✅ Done | 🛑 Blocked | ⏭️ Skipped
