---
step: "3.1"
plan: ../PLAN-MASTER.md
agent: senior-developer
status: todo
completed_at:
deps: ["2.3"]
---

# STEP 3.1 — Scaffold Next.js + PWA + Capacitor + librerías + rutas API

## Input recibido
- TDD completo: `docs/tech-design/TDD-calorias.md`
- Estructura aprobada: `docs/plans/PLAN-calorias-2026-12-13/BRIEF.md`
- ADRs: `docs/architecture/ADR-calorias-*.md`

## Tarea
Crear el scaffold completo de la aplicación Next.js con toda la infraestructura técnica: configuración del proyecto, librerías en `lib/`, rutas de API del servidor (`app/api/`), configuración PWA, configuración de Capacitor, y tests unitarios para las librerías. El Junior Developer (paso 3.2) construirá encima de esta base.

## Definition of Done
- [ ] `apps/calorias/` creado con estructura completa según TDD y BRIEF.
- [ ] `package.json` con dependencias: next, react, typescript, tailwindcss, @anthropic-ai/sdk, html5-qrcode (o alternativa ZXing), next-pwa o configuración manual de SW.
- [ ] `next.config.ts` configurado (App Router, PWA, variables de entorno).
- [ ] `tailwind.config.ts` con fuente Inter y color de acento.
- [ ] `tsconfig.json` correcto.
- [ ] `.env.example` con `ANTHROPIC_API_KEY=` y `NEXT_PUBLIC_API_BASE=`.
- [ ] `capacitor.config.ts` configurado.
- [ ] `public/manifest.webmanifest` con íconos 192, 512, maskable.
- [ ] `public/sw.js` con estrategia cache-first para shell, network-first para APIs.
- [ ] `lib/types.ts` con todos los tipos TypeScript.
- [ ] `lib/claude.ts` (prompt + schema JSON, modelo claude-sonnet-5-5) implementado.
- [ ] `lib/openfoodfacts.ts` (fetch + transformación) implementado.
- [ ] `lib/scoring.ts` (Nutri-Score + fallback azúcar/grasa sat/sal/NOVA) implementado.
- [ ] `lib/alternatives.ts` (tabla local + fallback Claude) implementado.
- [ ] `lib/nutrition.ts` (kcal/macros desde gramos × por-100g) implementado.
- [ ] `lib/storage.ts` (IndexedDB detrás de interfaz) implementado.
- [ ] `lib/image.ts` (compresión cliente antes de enviar a API) implementado.
- [ ] `app/api/analizar-plato/route.ts` implementado (recibe imagen base64, llama claude.ts, devuelve JSON).
- [ ] `app/api/producto/[codigo]/route.ts` implementado (proxy Open Food Facts + scoring + alternativa).
- [ ] Tests unitarios en `tests/unit/` para: scoring.ts, nutrition.ts, alternatives.ts (casos básicos).
- [ ] `/verify-pr` ejecutado y VERIFICATION REPORT adjunto al commit.
- [ ] PLAN-MASTER.md actualizado: paso 3.1 → ✅.
- [ ] Commit + push realizados.

## Ya hecho
(Completar después de ejecutar el paso)

## Artefactos
- `apps/calorias/` (scaffold completo)
- `tests/unit/scoring.test.ts`
- `tests/unit/nutrition.test.ts`
- `tests/unit/alternatives.test.ts`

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
