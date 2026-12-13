---
step: "5.1"
plan: ../PLAN-MASTER.md
agent: devops-engineer
status: todo
completed_at:
deps: ["4.4"]
---

# STEP 5.1 — Build producción + config Vercel + checklist deploy

## Input recibido
- Sign-off de QA Lead: `docs/test-plans/TEST-PLAN-calorias.md`
- Código aprobado en la rama actual.
- ADRs: `docs/architecture/ADR-calorias-*.md`

## Tarea
Preparar el build de producción, documentar la configuración de Vercel y completar el checklist de deploy. No se realiza el deploy real (sin credenciales de hosting), pero sí se verifica que el build sea exitoso y se documenta todo lo necesario para que un operador pueda desplegarlo.

## Definition of Done
- [ ] `npm run build` ejecutado sin errores en `apps/calorias/`.
- [ ] `docs/devops/DEPLOY-calorias.md` creado con: pasos para deploy en Vercel, variables de entorno requeridas (`ANTHROPIC_API_KEY`, `NEXT_PUBLIC_API_BASE`), configuración de dominio/HTTPS (requerido para cámara y PWA), instrucciones para Capacitor build (iOS/Android), cómo instalar como PWA desde el navegador.
- [ ] Checklist de deploy completado (entorno, variables de entorno, build exitoso, HTTPS habilitado).
- [ ] README.md actualizado en `apps/calorias/` con instrucciones para: correr en local (`npm run dev`), hacer build, instalar como PWA, envolver con Capacitor.
- [ ] `docs/devops/DEPLOY-calorias.docx` y `.pdf` generados.
- [ ] PLAN-MASTER.md actualizado: paso 5.1 → ✅.
- [ ] Commit + push realizados.

## Ya hecho
(Completar después de ejecutar el paso)

## Artefactos
- `docs/devops/DEPLOY-calorias.md`
- `docs/devops/DEPLOY-calorias.docx`
- `docs/devops/DEPLOY-calorias.pdf`
- `apps/calorias/README.md` (actualizado)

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
