---
step: "2.1"
plan: ../PLAN-MASTER.md
agent: cto
status: todo
completed_at:
deps: ["1.4"]
---

# STEP 2.1 — ADR: arquitectura (API key, PWA+Capacitor, IndexedDB)

## Input recibido
- PRD: `docs/prd/PRD-calorias.md`
- Diseño: `docs/design/DESIGN-calorias.md`
- Recursos: `docs/planning/RESOURCE-calorias.md`

## Tarea
Redactar las Architecture Decision Records (ADR) que documentan las decisiones arquitectónicas clave ya aprobadas por el usuario: (1) gestión segura de API key de Anthropic solo en servidor, (2) estrategia PWA + Capacitor para distribución móvil, (3) almacenamiento local con IndexedDB sin backend.

## Definition of Done
- [ ] `docs/architecture/ADR-calorias-api-key.md` creado: documenta la decisión de usar rutas de servidor Next.js como proxy para la API de Anthropic, con `ANTHROPIC_API_KEY` en `.env.local`, sin exposición al cliente.
- [ ] `docs/architecture/ADR-calorias-pwa-capacitor.md` creado: documenta la decisión de PWA (manifest + SW) como distribución primaria + Capacitor como wrapper nativo, con `NEXT_PUBLIC_API_BASE` para apuntar a las rutas `/api` desplegadas.
- [ ] `docs/architecture/ADR-calorias-storage.md` creado: documenta la decisión de IndexedDB (sin login, sin backend) con interfaz abstracta en `lib/storage.ts`.
- [ ] Cada ADR sigue el formato estándar: Contexto, Decisión, Consecuencias, Alternativas consideradas.
- [ ] Los tres ADRs generan `.docx` y `.pdf` correspondientes.
- [ ] PLAN-MASTER.md actualizado: paso 2.1 → ✅.
- [ ] Commit + push realizados.

## Ya hecho
(Completar después de ejecutar el paso)

## Artefactos
- `docs/architecture/ADR-calorias-api-key.md` + `.docx` + `.pdf`
- `docs/architecture/ADR-calorias-pwa-capacitor.md` + `.docx` + `.pdf`
- `docs/architecture/ADR-calorias-storage.md` + `.docx` + `.pdf`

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
