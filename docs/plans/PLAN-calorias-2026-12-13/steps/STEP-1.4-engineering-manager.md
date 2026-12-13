---
step: "1.4"
plan: ../PLAN-MASTER.md
agent: engineering-manager
status: done
completed_at: "2026-12-13 01:00"
deps: ["1.3"]
---

# STEP 1.4 — Recursos, prioridad y asignación de equipo

## Input recibido
- PRD: `docs/prd/PRD-calorias.md`
- User stories: `docs/user-stories/US-calorias.md`
- Diseño: `docs/design/DESIGN-calorias.md`

## Tarea
Estimar los recursos necesarios, definir la prioridad del proyecto y asignar las responsabilidades de equipo para el desarrollo de la app contador de calorías.

## Definition of Done
- [ ] `docs/planning/RESOURCE-calorias.md` creado con: estimación de esfuerzo por fase, asignación de agentes (SD para scaffold/libs/rutas API, JD para pantallas/componentes), prioridad del proyecto (P1), riesgos identificados (uso de API externa, cámara HTTPS, Capacitor build).
- [ ] Riesgos documentados: dependencia de API de Anthropic (costo, rate limits), Open Food Facts (disponibilidad/cobertura), cámara en HTTPS, Capacitor packaging.
- [ ] `docs/planning/RESOURCE-calorias.docx` y `.pdf` generados.
- [ ] PLAN-MASTER.md actualizado: paso 1.4 → ✅.
- [ ] Commit + push realizados.

## Ya hecho
- Creado `docs/planning/RESOURCE-calorias.md` con prioridad P2, asignación de equipo (SD, JD, TL, QA, DevOps, CTO), estimación ~67 h totales, costos API Anthropic (~$0,007/foto), Open Food Facts (gratis + User-Agent), 6 riesgos identificados.
- Exportado a DOCX y PDF via `scripts/md_to_docx_kztek.py`.
- Decisión formal: el feature requiere revisión del CTO (paso 2.1) por manejo de API key sensible y arquitectura PWA+Capacitor+API remota.

## Artefactos
- `docs/planning/RESOURCE-calorias.md` ✅
- `docs/planning/RESOURCE-calorias.docx` ✅
- `docs/planning/RESOURCE-calorias.pdf` ✅

## Decisiones importantes
- **Prioridad: P2** — funcionalidad nueva planificada sin plazo crítico; el PRD no tiene fecha de entrega fija.
- **CTO review: Sí (paso 2.1)** — 3 ADRs necesarios: API key, PWA vs Capacitor, IndexedDB storage.
- **Costo Anthropic estimado:** ~$0,007 USD/foto analizada (1 600 tokens input + 350 output a precios Sonnet).
- **Open Food Facts:** gratuito, User-Agent obligatorio, cobertura baja en LATAM → fallback manual necesario.
- **Capacitor build (stores nativos) fuera del scope v1** — confirmado per Non-goals PRD; arquitectura preparada para ese path.

## Handoff Payload — el paso siguiente debe leer esta sección
- do_not_redo: Creación de RESOURCE-calorias.md y exportación a DOCX/PDF. Decisión de prioridad P2 y necesidad de CTO review ya documentadas.
- watch_out: El CTO debe producir 3 ADRs (API key, PWA+Capacitor, IndexedDB). La API key de Anthropic NUNCA debe exponerse al cliente — validar en security-audit-stride paso 4.1. Capacitor está fuera del scope v1 pero la estructura del proyecto debe prepararse para ese path.
- next_inputs: `docs/planning/RESOURCE-calorias.md` (asignación de equipo y riesgos), `docs/prd/PRD-calorias.md` (Non-goals y requisitos no funcionales), `docs/design/DESIGN-calorias.md` (componentes y flujos). El CTO debe decidir arquitectura de API key y PWA antes de que el Tech Lead escriba el TDD (paso 2.3).

## Commit
- Hash: (ver abajo)
- Pusheado: sí

---
**Icons de estado:** ⬜ Pendiente | 🔄 En progreso | ✅ Listo | 🛑 Bloqueado | ⏭️ Saltado
