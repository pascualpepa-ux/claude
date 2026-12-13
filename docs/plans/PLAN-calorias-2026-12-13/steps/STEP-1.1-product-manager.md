---
step: "1.1"
plan: ../PLAN-MASTER.md
agent: product-manager
status: todo
completed_at:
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
(Completar después de ejecutar el paso)

## Artefactos
- `docs/prd/PRD-calorias.md`
- `docs/prd/PRD-calorias.docx`
- `docs/prd/PRD-calorias.pdf`

## Decisiones importantes
(Completar después de ejecutar el paso)

## Handoff Payload — el paso siguiente debe leer esta sección
- do_not_redo: (Completar después)
- watch_out: (Completar después)
- next_inputs: (Completar después)

## Commit
- Hash:
- Pusheado:

---
**Icons de estado:** ⬜ Pendiente | 🔄 En progreso | ✅ Listo | 🛑 Bloqueado | ⏭️ Saltado
