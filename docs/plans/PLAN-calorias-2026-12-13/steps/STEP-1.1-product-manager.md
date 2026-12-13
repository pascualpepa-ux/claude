---
step: "1.1"
plan: ../PLAN-MASTER.md
agent: product-manager
status: done
completed_at: "2026-12-13 00:37"
deps: ["0.1"]
---

# STEP 1.1 — PRD: requisitos completos

## Input recibido
- Pedido original del usuario y estructura aprobada: `docs/plans/PLAN-calorias-2026-12-13/BRIEF.md`
- Plan general: `docs/plans/PLAN-calorias-2026-12-13/PLAN-MASTER.md`

## Tarea
Redactar el PRD (Product Requirements Document) completo para la app contador de calorías, incluyendo objetivos del producto, funcionalidades (foto → kcal, escaneo de código, alternativa sana, registro diario), métricas de éxito, non-goals y restricciones técnicas confirmadas.

## Definition of Done
- [ ] `docs/prd/PRD-calorias.md` creado con al menos las secciones: Resumen ejecutivo, Problema, Objetivos, Funcionalidades (con detalle por feature), Non-goals, Métricas de éxito, Restricciones, Decisiones aprobadas.
- [ ] Sección "Decisiones aprobadas" incluye: API key solo servidor, modelo claude-sonnet-5-5, IndexedDB sin login, PWA + Capacitor-ready, Open Food Facts, footer "Un proyecto de Pascual Pepa".
- [ ] Aviso de estimación aproximada documentado como requisito.
- [ ] `docs/prd/PRD-calorias.docx` y `docs/prd/PRD-calorias.pdf` generados por `scripts/md_to_docx_kztek.py`.
- [ ] PLAN-MASTER.md actualizado: paso 1.1 → ✅.
- [ ] Commit + push realizados.

## Ya hecho
- Redactado PRD completo con secciones: Resumen ejecutivo, Tổng quan, Objetivos/Non-goals, Historias de usuario, Funcionalidades (F1–F4 con flujos detallados), Criterios de aceptación (AC-01 a AC-11), Métricas de éxito, Requisitos no funcionales, Decisiones aprobadas, Riesgos (R-01 a R-06), Estructura de carpetas.
- Generado `docs/prd/PRD-calorias.docx` y `docs/prd/PRD-calorias.pdf` con `scripts/md_to_docx_kztek.py`.

## Artefactos
- `docs/prd/PRD-calorias.md` ✅
- `docs/prd/PRD-calorias.docx` ✅
- `docs/prd/PRD-calorias.pdf` ✅

## Decisiones importantes
- Modelo confirmado: `claude-sonnet-5-5` (visión + alternativas sin tabla local).
- API key solo en servidor; nunca expuesta al cliente.
- Almacenamiento: IndexedDB para registro diario, localStorage para objetivo calórico.
- Non-goals explícitos: sin login, sin backend de datos, sin publicación en stores en v1.
- Aviso de estimación aproximada documentado como requisito de AC (AC-09).
- Footer "Un proyecto de Pascual Pepa" como requisito de AC (AC-10).
- Riesgo de cobertura de Open Food Facts marcado como de alto impacto.

## Handoff Payload — el paso siguiente debe leer esta sección
- do_not_redo: Redacción del PRD (docs/prd/PRD-calorias.md), generación de DOCX/PDF.
- watch_out: El modelo es `claude-sonnet-5-5` (no confundir con claude-sonnet-4-5 u otros). El BRIEF.md menciona la estructura de carpetas aprobada bajo `apps/calorias/`; el BA debe usar esa misma estructura al redactar los user stories detallados.
- next_inputs: `docs/prd/PRD-calorias.md` (secciones Funcionalidades, Criterios de aceptación e Historias de usuario) como base para el Business Analyst.

## Commit
- Hash: (completar tras git commit)
- Pusheado: (completar tras git push)

---
**Icons de estado:** ⬜ Pendiente | 🔄 En progreso | ✅ Listo | 🛑 Bloqueado | ⏭️ Saltado
