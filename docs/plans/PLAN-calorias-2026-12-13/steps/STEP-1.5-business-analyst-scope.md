---
step: "1.5"
plan: ../PLAN-MASTER.md
agent: business-analyst
status: done
completed_at: 2026-12-13 01:19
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

- Actualizado `docs/user-stories/US-calorias.md` a v1.1: metadatos, diagrama mermaid F5–F9, BR-09 a BR-13, US-09 a US-16, tabla de edge cases extendida (EC-ON1/2, EC-W1/2, EC-G1/2, EC-AI1/2/3, EC-P1), preguntas Q5 (rango kcal) y Q6 (límite caracteres asistente).
- Actualizado `docs/prd/PRD-calorias.md`: filas "Pendiente BA" reemplazadas por referencias US-09 a US-16.
- Exportados ambos archivos a DOCX y PDF con `md_to_docx_kztek.py`.

## Artifact

- `docs/user-stories/US-calorias.md` (US-09 a US-16 + BR-09–13 + mermaid F5–F9)
- `docs/user-stories/US-calorias.docx`
- `docs/user-stories/US-calorias.pdf`
- `docs/prd/PRD-calorias.md` (Pendiente BA → US references)
- `docs/prd/PRD-calorias.docx`
- `docs/prd/PRD-calorias.pdf`

## Quyết định quan trọng

1. **Numeración US-09 a US-16** (no US-08): US-08 ya existía para "Configurar objetivo calórico". Se generaron 8 stories para F5–F9 (2+2+1+2+1).
2. **BR-09 rango 800–6 000 kcal** vs BR-05 que dice 500–5 000 kcal: discrepancia detectada y flaggeada como Q5 para PM. BA mantiene ambos rangos tal cual aparecen en PRD/prototipo hasta resolución PM.
3. **BR-13 límite 10 llamadas/día**: el contador no se incrementa en errores de servidor (5xx/timeout) para no penalizar al usuario por fallas externas.
4. **EC-G1/G2 (semana sin datos)**: confirmado que días sin datos muestran barras vacías, no valores inventados — alineado con PRD §F7.
5. **Q6 (límite texto asistente)**: 300 caracteres propuesto, abierto para PM.

## Handoff Payload — bước sau đọc phần này

- do_not_redo: US-09 a US-16 ya están en docs/user-stories/US-calorias.md. BR-09 a BR-13 ya están definidos. PRD actualizado con referencias. DOCX/PDF ya exportados.
- watch_out: Quedan 2 preguntas abiertas para PM (Q5: unificar rango kcal 800–6 000 vs 500–5 000; Q6: límite caracteres preguntas libres). El paso 1.6 (UX) debe leer las BRs nuevas antes de diseñar wireframes de onboarding y agua.
- next_inputs: `docs/user-stories/US-calorias.md` (US-09–16, BR-09–13), `docs/prd/PRD-calorias.md` v1.1, prototipo `apps/calorias-prototipo/index.html` (referencia visual F5–F9).

## Revisión PM (scope) — Two-Eyes paso 1.5

Realizada por Product Manager el 2026-12-13.

**Q5 — Cerrada:** Rango unificado a 800–6 000 kcal en BR-05, BR-09, US-08, US-09, US-10, flowchart, EC-O2 y tabla Q. Aviso no bloqueante < 1 000 / > 4 000 kcal (Q4) se mantiene.

**Q6 — Cerrada:** 300 caracteres máx. para preguntas libres en asistente; contador visible en cliente; aplicado en BR-12 y US-15 Escenario 3.

**Veredicto:** Aprobado — sin huecos adicionales detectados en US-09–US-16 vs PRD v1.1.

## Commit

- Hash: 57be738 (paso 1.5 original)
- Revisión PM (scope): pendiente commit actual
- Đã push: sí (original); actual: ver abajo

---
**Status icons:** ⬜ Todo | 🔄 In Progress | ✅ Done | 🛑 Blocked | ⏭️ Skipped
