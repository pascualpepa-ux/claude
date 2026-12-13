---
step: "2.3"
plan: ../PLAN-MASTER.md
agent: tech-lead
status: todo
completed_at:
deps: ["2.2"]
---

# STEP 2.3 — TDD + desglose de tareas detallado

## Input recibido
- PRD: `docs/prd/PRD-calorias.md`
- User stories: `docs/user-stories/US-calorias.md`
- Diseño: `docs/design/DESIGN-calorias.md`
- ADRs: `docs/architecture/ADR-calorias-*.md`
- Sprint plan: `docs/planning/SPRINT-calorias-PLAN.md`

## Tarea
Redactar el Technical Design Document con la arquitectura de la aplicación, contratos de API, estructura de datos, pseudocódigo de los módulos clave y el desglose detallado de tareas para Senior Developer (scaffold + libs + API routes) y Junior Developer (pantallas + componentes).

## Definition of Done
- [ ] `docs/tech-design/TDD-calorias.md` creado con:
  - Estructura de carpetas `apps/calorias/` completa y anotada.
  - Contratos de tipos TypeScript principales (`types.ts`): `FoodItem`, `PlateAnalysis`, `ProductInfo`, `DailyLog`, `DailyEntry`.
  - Contrato de la ruta `POST /api/analizar-plato`: request (imagen base64), response JSON (array de FoodItem con nombre, gramos, kcal, macros), manejo de errores.
  - Contrato de la ruta `GET /api/producto/[codigo]`: response (ProductInfo + veredicto Nutri-Score/fallback + alternativa si mala).
  - Descripción de cada módulo en `lib/`: claude.ts, openfoodfacts.ts, scoring.ts, alternatives.ts, nutrition.ts, storage.ts, image.ts.
  - Lógica de scoring (Nutri-Score cuando existe; fallback: azúcar/grasa sat/sal/NOVA).
  - Estrategia de alternativas (tabla local → fallback Claude).
  - Estructura IndexedDB: stores, indexes.
  - Service worker: qué cachea, qué va siempre a red.
  - Capacitor config clave y variable `NEXT_PUBLIC_API_BASE`.
  - Desglose de tareas para SD y JD.
- [ ] `docs/tech-design/TDD-calorias.docx` y `.pdf` generados.
- [ ] PLAN-MASTER.md actualizado: paso 2.3 → ✅.
- [ ] Commit + push realizados.

## Ya hecho
(Completar después de ejecutar el paso)

## Artefactos
- `docs/tech-design/TDD-calorias.md`
- `docs/tech-design/TDD-calorias.docx`
- `docs/tech-design/TDD-calorias.pdf`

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
