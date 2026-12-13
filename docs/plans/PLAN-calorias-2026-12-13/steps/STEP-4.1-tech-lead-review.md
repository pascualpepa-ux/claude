---
step: "4.1"
plan: ../PLAN-MASTER.md
agent: tech-lead
status: todo
completed_at:
deps: ["3.2"]
---

# STEP 4.1 — Code review + security-audit-stride (manejo API key)

## Input recibido
- Código completo de pasos 3.1 y 3.2 (ver Handoff Payload de STEP-3.2).
- TDD: `docs/tech-design/TDD-calorias.md`
- VERIFICATION REPORT de `/verify-pr` adjunto por SD y JD en sus commits.

## Tarea
Revisar el código completo de la aplicación (Tech Lead review) y ejecutar el skill `security-audit-stride` enfocado especialmente en el manejo de la API key de Anthropic (que nunca debe llegar al cliente). Aprobar o solicitar cambios antes de pasar a QA y UX review.

## Definition of Done
- [ ] Code review completo realizado: correctitud, seguridad, performance, legibilidad.
- [ ] `security-audit-stride` ejecutado con foco en: API key management (`ANTHROPIC_API_KEY` en servidor únicamente), rutas API como proxy (no exponen key al cliente), headers CORS configurados, inputs de usuario sanitizados.
- [ ] Verificado que `lib/claude.ts` y las rutas `/api/` no exponen la API key al bundle del cliente.
- [ ] Verificado que `BarcodeScanner` es client-only y no rompe el SSR.
- [ ] Si se detectan issues de seguridad P0/P1 → BLOCK (no continuar a paso 4.2/4.3 hasta resolver).
- [ ] PR aprobado (o changes requested resueltos).
- [ ] PLAN-MASTER.md actualizado: paso 4.1 → ✅.
- [ ] Commit + push realizados.

## Ya hecho
(Completar después de ejecutar el paso)

## Artefactos
- Code review comments (en PR o en este step file como registro)
- Security audit report (inline o referenciado)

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
