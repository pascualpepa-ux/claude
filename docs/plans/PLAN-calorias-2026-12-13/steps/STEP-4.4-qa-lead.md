---
step: "4.4"
plan: ../PLAN-MASTER.md
agent: qa-lead
status: todo
completed_at:
deps: ["4.2", "4.3"]
---

# STEP 4.4 — Test plan + sign-off de QA

## Input recibido
- Test cases ejecutados: `docs/test-cases/TC-calorias.md`
- UX review: `docs/ux-review/UX-REVIEW-calorias.md`
- User stories: `docs/user-stories/US-calorias.md`

## Tarea
Revisar los resultados de QA Engineer y UX Reviewer, redactar el test plan definitivo con la estrategia de pruebas completa y emitir el sign-off de calidad. Puede vetear el release si quedan bugs P0/P1 sin resolver.

## Definition of Done
- [ ] `docs/test-plans/TEST-PLAN-calorias.md` creado con: estrategia de pruebas, tipos de testing (unitario, integración, E2E manual, visual), cobertura por feature, criterios de aprobación (sin P0/P1 abiertos).
- [ ] Revisados los resultados de TC-calorias.md y UX-REVIEW-calorias.md.
- [ ] Sign-off emitido: ✅ Aprobado para deploy / 🛑 VETO (con lista de issues bloqueantes).
- [ ] Si hay veto → BLOCK paso 5.1 hasta resolver issues.
- [ ] `docs/test-plans/TEST-PLAN-calorias.docx` y `.pdf` generados.
- [ ] PLAN-MASTER.md actualizado: paso 4.4 → ✅.
- [ ] Commit + push realizados.

## Ya hecho
(Completar después de ejecutar el paso)

## Artefactos
- `docs/test-plans/TEST-PLAN-calorias.md`
- `docs/test-plans/TEST-PLAN-calorias.docx`
- `docs/test-plans/TEST-PLAN-calorias.pdf`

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
