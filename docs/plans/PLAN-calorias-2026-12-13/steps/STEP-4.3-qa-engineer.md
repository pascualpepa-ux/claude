---
step: "4.3"
plan: ../PLAN-MASTER.md
agent: qa-engineer
status: todo
completed_at:
deps: ["4.1"]
---

# STEP 4.3 — Test cases + ejecución (paralelo con 4.2)

## Input recibido
- Código aprobado por Tech Lead (paso 4.1). Ver Handoff Payload de STEP-4.1.
- User stories + AC: `docs/user-stories/US-calorias.md`
- TDD: `docs/tech-design/TDD-calorias.md`

> Este paso es paralelo al paso 4.2 (ux-ui-reviewer). Ambos reciben el mismo código aprobado de 4.1 y son independientes entre sí.

## Tarea
Escribir y ejecutar los test cases para la app, cubriendo los flujos principales: análisis de foto, escaneo de código, alternativa sana, registro diario y configuración de objetivo. Verificar que todos los criterios de aceptación de las user stories se cumplan.

## Definition of Done
- [ ] `docs/test-cases/TC-calorias.md` creado con test cases para:
  - Análisis de foto: imagen válida → resultado con alimentos/kcal/macros; imagen inválida → error amigable; corrección de porción → recálculo instantáneo.
  - Escaneo: código válido → datos del producto + veredicto; código inválido/no encontrado → mensaje claro.
  - Alternativa sana: producto "malo" → alternativa mostrada con ahorro de kcal; producto "bueno" → no muestra alternativa.
  - Registro diario: agregar comida → aparece en registro del día; total de kcal se actualiza; objetivo configurable.
  - PWA: manifest detectado; service worker registrado; app instalable.
  - Disclaimer "estimación aproximada" visible en pantallas de análisis.
- [ ] Tests ejecutados en la app real (o ambiente local) — no solo unitarios.
- [ ] Bugs encontrados catalogados como P0/P1/P2/P3.
- [ ] Si hay bugs P0/P1 → BLOCK hacia paso 4.4.
- [ ] `docs/test-cases/TC-calorias.docx` y `.pdf` generados.
- [ ] PLAN-MASTER.md actualizado: paso 4.3 → ✅.
- [ ] Commit + push realizados.

## Ya hecho
(Completar después de ejecutar el paso)

## Artefactos
- `docs/test-cases/TC-calorias.md`
- `docs/test-cases/TC-calorias.docx`
- `docs/test-cases/TC-calorias.pdf`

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
