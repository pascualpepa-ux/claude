---
step: "3.2"
plan: ../PLAN-MASTER.md
agent: junior-developer
status: todo
completed_at:
deps: ["3.1"]
---

# STEP 3.2 — Pantallas y componentes (inicio, foto, escanear, hoy)

## Input recibido
- Scaffold completo del paso 3.1 (ver Handoff Payload de STEP-3.1).
- Diseño: `docs/design/DESIGN-calorias.md`
- TDD: `docs/tech-design/TDD-calorias.md`

## Tarea
Implementar todas las pantallas y componentes de la interfaz de usuario sobre el scaffold creado por el Senior Developer, siguiendo el diseño minimalista (Inter, fondo blanco, mobile-first, verde/rojo para veredictos).

## Definition of Done
- [ ] `app/layout.tsx`: fuente Inter, metadata PWA, footer "Un proyecto de Pascual Pepa".
- [ ] `app/page.tsx`: pantalla inicio con BigActionButton para Foto y para Escanear + DaySummary del día.
- [ ] `app/foto/page.tsx`: captura de imagen (cámara o upload), envío a `/api/analizar-plato`, muestra FoodItemRow × N (editable con recálculo), MacroBar, Disclaimer ("estimación aproximada"), botón "Agregar al día".
- [ ] `app/escanear/page.tsx`: BarcodeScanner (client-only, html5-qrcode), resultado con nombre, imagen, kcal/porción y /100g, VerdictBadge, AlternativeCard si es mala, botón "Agregar al día".
- [ ] `app/hoy/page.tsx`: lista de lo comido hoy, total vs objetivo, barra de progreso, botón para editar objetivo.
- [ ] Componentes implementados: BigActionButton, FoodItemRow (editable, recálculo en cliente), MacroBar, VerdictBadge (verde/rojo), AlternativeCard (muestra ahorro de kcal), BarcodeScanner (lazy load, client-only), DaySummary, Disclaimer.
- [ ] Paleta de colores aplicada: fondo blanco, acento único, verde `#22c55e` para bueno, rojo suave `#f87171` para malo.
- [ ] Mobile-first: botones grandes, espaciado generoso, nada de emojis.
- [ ] Tests unitarios básicos para FoodItemRow (recálculo de kcal al editar gramos).
- [ ] `/verify-pr` ejecutado y VERIFICATION REPORT adjunto al commit.
- [ ] PLAN-MASTER.md actualizado: paso 3.2 → ✅.
- [ ] Commit + push realizados.

## Ya hecho
(Completar después de ejecutar el paso)

## Artefactos
- `apps/calorias/app/layout.tsx`
- `apps/calorias/app/page.tsx`
- `apps/calorias/app/foto/page.tsx`
- `apps/calorias/app/escanear/page.tsx`
- `apps/calorias/app/hoy/page.tsx`
- `apps/calorias/components/` (todos los componentes listados)
- `tests/unit/FoodItemRow.test.tsx`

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
