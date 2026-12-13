---
task: calorias
created: 2026-12-13
updated: 2026-12-13 01:19
status: in-progress
workflow: WF-FEATURE
priority: P1
---

# PLAN MASTER: Web App Contador de Calorías

> File de trazabilidad. Solo contiene estado general y links. Los detalles de cada paso (tareas, artefactos, Handoff Payload) están en el `steps/STEP-N.M-*.md` correspondiente.

## Descripción
Construir una web app minimalista (Next.js + TypeScript + Tailwind + PWA + Capacitor-ready) que permite:
1. Analizar una foto de un plato con IA (Claude vision) y estimar calorías/macros.
2. Escanear códigos de barras/QR para consultar productos envasados (Open Food Facts).
3. Sugerir alternativas más sanas cuando la comida es "mala".
4. Llevar un registro diario de calorías en el dispositivo (IndexedDB).

## Fuente del pedido
- Pedido original: ver `BRIEF.md` en esta misma carpeta.
- Workflow: WF-FEATURE — Requisito de nueva funcionalidad.
- Cadena de agentes: PM → BA → UX → EM → CTO → PJM → TL → SD ∥ JD → TL (review + security) → UXR ∥ QAE → QAL → DOE → DOL.

## Phases & Steps

> **Aislamiento de sesión (CLAUDE.md §16.5):** Cada paso ⬜/🔄 DEBE ejecutarse en sesión separada — LOCAL usa subagente `Agent`, WEB usa `RemoteTrigger`. El agente actualiza su step file, hace commit+push y luego marca ✅ exactamente en esta tabla.

### Phase 0: Planificación
| # | Paso | Agente | Estado | Step file | Completado |
|---|------|--------|--------|-----------|------------|
| 0.1 | Crear plan MASTER + step files | task-planner | ✅ | `steps/STEP-0.1-plan.md` | 2026-12-13 |

### Phase 1: Análisis y Diseño
| # | Paso | Agente | Estado | Step file | Completado |
|---|------|--------|--------|-----------|------------|
| 1.1 | PRD — requisitos completos | product-manager | ✅ | `steps/STEP-1.1-product-manager.md` | 2026-12-13 00:37 |
| 1.2 | User stories + AC (Given/When/Then) | business-analyst | ✅ | `steps/STEP-1.2-business-analyst.md` | 2026-12-13 00:45 |
| 1.3 | Diseño/wireframes/flujos | ui-ux-designer | ✅ | `steps/STEP-1.3-ui-ux-designer.md` | 2026-12-13 00:55 |
| 1.4 | Recursos, prioridad y asignación de equipo | engineering-manager | ✅ | `steps/STEP-1.4-engineering-manager.md` | 2026-12-13 01:00 |

### Phase 1b: Análisis y Diseño — scope v1.1 (NUEVO — cambio de scope 2026-12-13)
| # | Paso | Agente | Estado | Step file | Completado |
|---|------|--------|--------|-----------|------------|
| 1.5 | User stories F5–F9 (onboarding, agua, gráficos, asistente, tabs) | business-analyst | ✅ | `steps/STEP-1.5-business-analyst-scope.md` | 2026-12-13 01:19 |
| 1.6 | Diseño/wireframes F5–F9 | ui-ux-designer | ⬜ | `steps/STEP-1.6-ui-ux-scope.md` | - |
| 1.7 | Re-estimación de recursos y cronograma v1.1 | engineering-manager | ⬜ | `steps/STEP-1.7-engineering-manager-scope.md` | - |

### Phase 2: Arquitectura y Planificación Técnica
| # | Paso | Agente | Estado | Step file | Completado |
|---|------|--------|--------|-----------|------------|
| 2.1 | ADR — arquitectura (API key, PWA+Capacitor, IndexedDB, escáner, OFF proxy, asistente IA, schema v2, gráficos+tabs) | cto | ✅ | `steps/STEP-2.1-cto.md` | 2026-12-13 01:11 |
| 2.2 | Sprint plan + task board | project-manager | ⬜ | `steps/STEP-2.2-project-manager.md` | - |
| 2.3 | TDD + desglose de tareas detallado | tech-lead | ⬜ | `steps/STEP-2.3-tech-lead-tdd.md` | - |

### Phase 3: Desarrollo
| # | Paso | Agente | Estado | Step file | Completado |
|---|------|--------|--------|-----------|------------|
| 3.1 | Scaffold Next.js + PWA + Capacitor + librerías + rutas API | senior-developer | ⬜ | `steps/STEP-3.1-senior-developer.md` | - |
| 3.2 | Pantallas y componentes (inicio, foto, escanear, hoy) | junior-developer | ⬜ | `steps/STEP-3.2-junior-developer.md` | - |

### Phase 4: Revisión, QA y Pruebas
| # | Paso | Agente | Estado | Step file | Completado |
|---|------|--------|--------|-----------|------------|
| 4.1 | Code review + security-audit-stride (manejo API key) | tech-lead | ⬜ | `steps/STEP-4.1-tech-lead-review.md` | - |
| 4.2 | Revisión visual UX/UI (∥ 4.3) | ux-ui-reviewer | ⬜ | `steps/STEP-4.2-ux-ui-reviewer.md` | - |
| 4.3 | Test cases + ejecución (∥ 4.2) | qa-engineer | ⬜ | `steps/STEP-4.3-qa-engineer.md` | - |
| 4.4 | Test plan + sign-off | qa-lead | ⬜ | `steps/STEP-4.4-qa-lead.md` | - |

### Phase 5: Deploy
| # | Paso | Agente | Estado | Step file | Completado |
|---|------|--------|--------|-----------|------------|
| 5.1 | Build producción + config Vercel + checklist deploy | devops-engineer | ⬜ | `steps/STEP-5.1-devops-engineer.md` | - |
| 5.2 | Aprobación staging (sin deploy real — sin credenciales) | devops-lead | ⬜ | `steps/STEP-5.2-devops-lead-staging.md` | - |
| 5.3 | Aprobación producción (sin deploy real — sin credenciales) | devops-lead | ⬜ | `steps/STEP-5.3-devops-lead-produccion.md` | - |

## Artefactos esperados (resumen)
- [x] `docs/prd/PRD-calorias.md`
- [x] `docs/user-stories/US-calorias.md`
- [x] `docs/design/DESIGN-calorias.md`
- [x] `docs/planning/RESOURCE-calorias.md`
- [x] `docs/architecture/ADR-calorias-001-api-key-servidor.md`
- [x] `docs/architecture/ADR-calorias-002-pwa-capacitor.md`
- [x] `docs/architecture/ADR-calorias-003-almacenamiento-local.md`
- [x] `docs/architecture/ADR-calorias-004-escaner-codigo.md`
- [x] `docs/architecture/ADR-calorias-005-openfoodfacts-proxy.md`
- [x] `docs/architecture/ADR-calorias-006-asistente-ia.md`
- [x] `docs/architecture/ADR-calorias-007-esquema-indexeddb-ampliado.md`
- [x] `docs/architecture/ADR-calorias-008-graficos-y-navegacion.md`
- [ ] `docs/planning/SPRINT-calorias-PLAN.md`
- [ ] `docs/tech-design/TDD-calorias.md`
- [ ] `apps/calorias/` — codebase completo (Next.js + PWA + Capacitor-ready)
- [ ] `docs/ux-review/UX-REVIEW-calorias.md`
- [ ] `docs/test-cases/TC-calorias.md`
- [ ] `docs/test-plans/TEST-PLAN-calorias.md`
- [ ] `docs/devops/DEPLOY-calorias.md`

## Cambio de scope — 2026-12-13

**Trigger:** Usuario solicitó ampliación de scope el 2026-12-13 (audio transcripto). Se incorporan F5–F9: onboarding personalizado, registro de agua, gráficos semanales, asistente IA, UI pro con tabs.

**Impacto:**
- PRD actualizado a v1.1 (ver `docs/prd/PRD-calorias.md`, sección "Cambio de scope").
- 3 pasos nuevos insertados antes de 2.1: pasos 1.5 (BA), 1.6 (UX), 1.7 (EM re-estimación).
- Pasos 2.x en adelante no se modifican todavía — el EM confirma delta real en el paso 1.7.
- Costo de API adicional por F8 (Asistente IA): ~1000–1500 tokens/consulta — ver R-07 en PRD.
- Capacitor build se prepara en v1; publicación en stores → v2.

## Blockers
Ninguno al momento. Pasos 1.5–1.7 dependen del cambio de scope aprobado (ya aprobado).

## Decisiones / Notas generales
- API key de Anthropic: SOLO en variable de entorno del servidor (`ANTHROPIC_API_KEY`). Nunca expuesta al cliente. Las rutas `/api/analizar-plato` y `/api/producto/[codigo]` actúan como proxy.
- Modelo Claude para visión: `claude-sonnet-5-5`.
- Almacenamiento: IndexedDB detrás de interfaz en `lib/storage.ts`. Sin login en v1.
- Capacitor: build estático de Next.js + `NEXT_PUBLIC_API_BASE` apuntando a rutas `/api` desplegadas.
- Cámara: requiere HTTPS (tanto para PWA como para Capacitor).
- Aviso de estimación aproximada: presente en todas las pantallas de análisis.
- Footer: "Un proyecto de Pascual Pepa".
- Pasos 4.2 y 4.3 son paralelos (∥): ambos reciben el código revisado de 4.1 y son independientes entre sí.
- Deploy real (pasos 5.2 y 5.3): no se ejecuta por falta de credenciales de hosting; se genera checklist completo.

## Historial de actualizaciones
| Fecha | Actualización | Agente |
|-------|--------------|--------|
| 2026-12-13 | Plan creado y confirmado por usuario | task-planner |
| 2026-12-13 00:37 | Paso 1.1 Done — PRD-calorias.md creado + DOCX + PDF | product-manager |
| 2026-12-13 00:45 | Paso 1.2 Done — US-calorias.md creado (8 US, 8 BR, 18 EC, diagrama mermaid) + DOCX + PDF | business-analyst |
| 2026-12-13 00:55 | Paso 1.3 Done — DESIGN-calorias.md (design tokens, wireframes 21 estados, 9 componentes, user flow, a11y, dark mode, safe areas) + DOCX + PDF | ui-ux-designer |
| 2026-12-13 | Cambio de scope aprobado — PRD v1.1 (F5–F9), pasos 1.5/1.6/1.7 agregados, step files creados | product-manager |
| 2026-12-13 01:11 | Paso 2.1 Done — 8 ADRs (001 API key / 002 PWA+Capacitor / 003 IndexedDB / 004 escáner / 005 OFF proxy / 006 Asistente IA / 007 schema v2 / 008 gráficos+tabs) + RESOURCE corregido (precios Anthropic $2/$10 MTok, costo 1 000/día ≈ $210/mes vs. $7/mes erróneo) + versiones mayores verificadas (Next 16, Tailwind 4, React 19, TS 5) + DOCX/PDF | cto |

---
**Icons de estado:** ⬜ Pendiente | 🔄 En progreso | ✅ Listo | 🛑 Bloqueado | ⏭️ Saltado
**Cómo leer:** Revisá MASTER primero → si necesitás detalles de un paso específico, abrí el step file correspondiente.
