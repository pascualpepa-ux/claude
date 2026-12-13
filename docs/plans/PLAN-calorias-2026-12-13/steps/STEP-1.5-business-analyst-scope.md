---
step: "1.5"
plan: ../PLAN-MASTER.md
agent: business-analyst
status: todo
completed_at:
deps: ["1.1", "1.2"]
---

# STEP 1.5 — Business Analyst: User Stories F5–F9 (scope v1.1)

## Input nhận

Del paso 1.1 (PRD v1.1) y del cambio de scope aprobado el 2026-12-13.

**Handoff Payload del paso 1.1 (PM — scope v1.1):**
- do_not_redo: PRD-calorias.md ya fue actualizado a v1.1 con F5–F9 descritos a nivel funcional. No reescribir la sección "Cambio de scope".
- watch_out: Las US de F1–F4 ya existen en US-calorias.md (paso 1.2). Solo agregar las nuevas US para F5–F9. No duplicar US existentes.
- next_inputs: `docs/prd/PRD-calorias.md` (v1.1), `docs/user-stories/US-calorias.md` (US-01 a US-07 ya redactadas).

## Tarea

Agregar al archivo `docs/user-stories/US-calorias.md` las user stories detalladas para las funcionalidades F5 (Onboarding), F6 (Agua), F7 (Gráficos semanales), F8 (Asistente IA) y F9 (UI pro con tabs). Cada US debe seguir el formato Given/When/Then con BRs y ACs ya establecido en el archivo existente.

Mínimo esperado:
- 2 US para F5 Onboarding (primer uso + edición en Perfil)
- 2 US para F6 Agua (sumar vaso + configurar unidades/objetivo)
- 1 US para F7 Gráficos semanales
- 2 US para F8 Asistente IA (resumen diario + resumen semanal)
- 1 US para F9 UI tabs (navegación)

## Definition of Done

- [ ] US-08 a US-15 (mínimo) agregadas a `docs/user-stories/US-calorias.md` en formato Given/When/Then.
- [ ] Cada US tiene al menos 1 BR y 2 ACs medibles.
- [ ] El archivo exportado con `python3 scripts/md_to_docx_kztek.py docs/user-stories/US-calorias.md`.
- [ ] Commit + push realizados.
- [ ] Esta step file completada (Hecho, artefactos, Handoff Payload, status: done, completed_at).
- [ ] PLAN-MASTER.md actualizado: fila 1.5 → ✅.

## Đã làm

[Completar después de ejecutar el paso]

## Artifact

- `docs/user-stories/US-calorias.md` (actualizado con US-08 a US-15+)
- `docs/user-stories/US-calorias.docx`
- `docs/user-stories/US-calorias.pdf`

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
