---
step: "4.2"
plan: ../PLAN-MASTER.md
agent: ux-ui-reviewer
status: todo
completed_at:
deps: ["4.1"]
---

# STEP 4.2 — Revisión visual UX/UI (paralelo con 4.3)

## Input recibido
- Código aprobado por Tech Lead (paso 4.1). Ver Handoff Payload de STEP-4.1.
- Diseño de referencia: `docs/design/DESIGN-calorias.md`

> Este paso es paralelo al paso 4.3 (qa-engineer). Ambos reciben el mismo código aprobado de 4.1 y son independientes entre si.

## Tarea
Ejecutar la app localmente, recorrer todas las pantallas, tomar screenshots y evaluar la experiencia visual según los 7 criterios UX (C1–C7) antes del sign-off de QA Lead.

## Definition of Done
- [ ] App ejecutada en local (`npm run dev`) y accedida desde móvil o viewport móvil.
- [ ] Screenshots tomados de todas las pantallas: inicio, foto/análisis, escanear, resultado producto, alternativa sana, registro del día.
- [ ] `docs/ux-review/UX-REVIEW-calorias.md` creado con:
  - C1 Consistencia visual (Inter, colores, espaciado).
  - C2 Legibilidad en mobile (tamaño de fuentes, contraste).
  - C3 Usabilidad (botones grandes, flujo claro).
  - C4 Feedback al usuario (estados de carga, errores, éxito).
  - C5 Accesibilidad básica (alt texts, contraste WCAG AA mínimo).
  - C6 Fidelidad al diseño aprobado (DESIGN-calorias.md).
  - C7 Disclaimer de estimación aproximada visible.
  - Verde/rojo para veredictos correctamente aplicados.
  - Footer "Un proyecto de Pascual Pepa" presente.
- [ ] Issues identificados catalogados como P0/P1/P2/P3.
- [ ] Si hay issues P0/P1 → BLOCK hacia paso 4.4.
- [ ] `docs/ux-review/UX-REVIEW-calorias.docx` y `.pdf` generados.
- [ ] PLAN-MASTER.md actualizado: paso 4.2 → ✅.
- [ ] Commit + push realizados.

## Ya hecho
(Completar después de ejecutar el paso)

## Artefactos
- `docs/ux-review/UX-REVIEW-calorias.md`
- `docs/ux-review/UX-REVIEW-calorias.docx`
- `docs/ux-review/UX-REVIEW-calorias.pdf`
- `docs/ux-review/screenshots/` (capturas de pantalla)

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
