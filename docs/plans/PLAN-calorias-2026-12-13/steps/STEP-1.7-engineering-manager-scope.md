---
step: "1.7"
plan: ../PLAN-MASTER.md
agent: engineering-manager
status: todo
completed_at:
deps: ["1.4", "1.5", "1.6"]
---

# STEP 1.7 — Engineering Manager: Re-estimación de recursos (scope v1.1)

## Input nhận

Del paso 1.4 (RESOURCE-calorias.md v1.0) y de los pasos 1.5 (US F5–F9) y 1.6 (DESIGN F5–F9).

**Handoff Payload del paso 1.4 (EM — v1.0):**
- do_not_redo: RESOURCE-calorias.md ya tiene la estimación para F1–F4 (SD + JD, 2 sprints). No reescribir esa estimación — agregar delta por F5–F9.
- watch_out: El cambio de scope agrega: onboarding wizard (nuevo estado global), tabs navigation (cambio layout global), water tracker (nuevo store IndexedDB), weekly charts (nueva lib recharts), AI assistant (nueva ruta API + nueva tab). El impacto en SD es mayor que en JD dado que las rutas API y el store son trabajo de Senior.
- next_inputs: `docs/planning/RESOURCE-calorias.md` (v1.0), `docs/user-stories/US-calorias.md` (US-08 a US-15+), `docs/design/DESIGN-calorias.md` (F5–F9 diseñados), `docs/prd/PRD-calorias.md` (v1.1 — sección "Cambio de scope" con delta estimado +5–8 días).

## Tarea

Actualizar `docs/planning/RESOURCE-calorias.md` con:
1. Re-estimación de esfuerzo para F5–F9 (SD y JD por separado).
2. Actualización del cronograma total (impacto de los nuevos pasos 1.5 y 1.6 en la línea de tiempo).
3. Decisión de asignación: qué tareas de F5–F9 van a SD y cuáles a JD.
4. Revisión de riesgos: agregar R-07 y R-08 del PRD v1.1 a la evaluación de recursos.
5. Confirmación o ajuste de la decisión "Build Capacitor en v1, publicación en stores en v2".

## Definition of Done

- [ ] `docs/planning/RESOURCE-calorias.md` actualizado con delta de estimación para F5–F9.
- [ ] Cronograma actualizado con nuevos pasos 1.5–1.7.
- [ ] Asignación SD vs JD para F5–F9 documentada.
- [ ] El archivo exportado con `python3 scripts/md_to_docx_kztek.py docs/planning/RESOURCE-calorias.md`.
- [ ] Commit + push realizados.
- [ ] Esta step file completada (Hecho, artefactos, Handoff Payload, status: done, completed_at).
- [ ] PLAN-MASTER.md actualizado: fila 1.7 → ✅.

## Đã làm

[Completar después de ejecutar el paso]

## Artifact

- `docs/planning/RESOURCE-calorias.md` (actualizado con re-estimación v1.1)
- `docs/planning/RESOURCE-calorias.docx`
- `docs/planning/RESOURCE-calorias.pdf`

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
