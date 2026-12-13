---
step: "5.2"
plan: ../PLAN-MASTER.md
agent: devops-lead
status: todo
completed_at:
deps: ["5.1"]
---

# STEP 5.2 — Aprobación staging (sin deploy real)

## Input recibido
- Checklist y config de deploy: `docs/devops/DEPLOY-calorias.md`
- Build de producción verificado en paso 5.1.

> NOTA: No se realiza el deploy real a staging por falta de credenciales de hosting. Este paso documenta la aprobación formal y verifica que todo esté listo para cuando se disponga de las credenciales.

## Tarea
Revisar el checklist de deploy generado por DevOps Engineer, verificar que el build sea correcto y todas las variables de entorno estén documentadas. Emitir la aprobación formal de staging.

## Definition of Done
- [ ] Revisado `docs/devops/DEPLOY-calorias.md` — checklist completo.
- [ ] Verificado que `ANTHROPIC_API_KEY` está en variables de entorno del servidor únicamente (nunca expuesta en bundle cliente).
- [ ] Verificado que HTTPS es requerido y documentado (cámara + PWA).
- [ ] Verificado que el build de producción fue exitoso (paso 5.1).
- [ ] Aprobación formal emitida en este step file: ✅ Staging aprobado — pendiente de deploy real con credenciales.
- [ ] PLAN-MASTER.md actualizado: paso 5.2 → ✅.
- [ ] Commit + push realizados.

## Ya hecho
(Completar después de ejecutar el paso)

## Artefactos
- Aprobación formal registrada en este step file.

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
