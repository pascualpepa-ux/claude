---
step: "5.3"
plan: ../PLAN-MASTER.md
agent: devops-lead
status: todo
completed_at:
deps: ["5.2"]
---

# STEP 5.3 — Aprobación producción (sin deploy real)

## Input recibido
- Aprobación de staging: STEP-5.2.
- Checklist y config de deploy: `docs/devops/DEPLOY-calorias.md`

> NOTA: No se realiza el deploy real a producción por falta de credenciales de hosting. Este paso documenta la aprobación formal final y el resumen de todo lo necesario para que el usuario pueda deployer cuando tenga las credenciales.

## Tarea
Emitir la aprobación final de producción, confirmar que todo el proceso de desarrollo, revisión y QA se completó satisfactoriamente, y entregar al usuario el resumen de cómo correr la app en local y cómo deployarla.

## Definition of Done
- [ ] Revisado que todos los pasos anteriores están ✅ sin blockers abiertos.
- [ ] Aprobación formal de producción emitida en este step file.
- [ ] Resumen de entrega al usuario incluido:
  - Cómo correr en local: `cd apps/calorias && npm install && npm run dev`.
  - Variables de entorno necesarias: `ANTHROPIC_API_KEY` en `.env.local`.
  - Cómo instalar como PWA desde el navegador (HTTPS requerido).
  - Cómo envolver con Capacitor para iOS/Android.
  - Referencia a `apps/calorias/README.md` para instrucciones completas.
- [ ] PLAN-MASTER.md actualizado: paso 5.3 → ✅ y status general → `completed`.
- [ ] Commit + push realizados.

## Ya hecho
(Completar después de ejecutar el paso)

## Artefactos
- Aprobación formal y resumen de entrega en este step file.

## Decisiones importantes
(Completar después de ejecutar el paso)

## Handoff Payload — el paso siguiente debe leer esta sección
- do_not_redo: No hay paso siguiente — workflow completado.
- watch_out: El deploy real requiere credenciales de hosting (Vercel o similar) y una `ANTHROPIC_API_KEY` válida. Ver `docs/devops/DEPLOY-calorias.md`.
- next_inputs: No hay paso siguiente.

## Commit
- Hash:
- Pusheado:

---
**Icons de estado:** ⬜ Pendiente | 🔄 En progreso | ✅ Listo | 🛑 Bloqueado | ⏭️ Saltado
