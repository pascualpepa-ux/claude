---
step: "2.1"
plan: ../PLAN-MASTER.md
agent: cto
status: done
completed_at: "2026-12-13 01:11"
deps: ["1.4"]
---

# STEP 2.1 — ADRs: arquitectura (API key, PWA+Capacitor, IndexedDB, escáner, OFF proxy, asistente IA, schema v2, gráficos+tabs)

## Input recibido
- PRD: `docs/prd/PRD-calorias.md`
- User stories: `docs/user-stories/US-calorias.md`
- Diseño: `docs/design/DESIGN-calorias.md`
- Recursos: `docs/planning/RESOURCE-calorias.md`
- Handoff del paso 1.4 (EM): prioridad P2 definida, API key solo servidor, Capacitor fuera de v1 pero estructura preparada, error de cálculo en RESOURCE para verificar y corregir.
- Expansión de scope del usuario durante el paso (vía Dispatcher): onboarding+perfil, agua, gráficos semanales, asistente IA, navegación por tabs.

## Tarea
Redactar las Architecture Decision Records que documentan las decisiones arquitectónicas clave para el alcance v1 (ampliado), fijar versiones mayores de las dependencias principales y corregir la cifra errónea del costo mensual en RESOURCE-calorias.md con los precios verificados de Anthropic `claude-sonnet-5-5`.

## Definition of Done
- [x] `ADR-calorias-001-api-key-servidor.md` creado — Route Handler `runtime=nodejs`, `ANTHROPIC_API_KEY` server-only, validación tamaño/tipo imagen, compresión cliente 1568 px JPEG q0.82 ≤ 300 KB, rate limit básico in-memory 20 req/min por IP (best-effort documentado para serverless), structured output JSON con Zod en servidor, sin persistencia de imagen.
- [x] `ADR-calorias-002-pwa-capacitor.md` creado — PWA con SW propio en `public/sw.js` (SWR en shell, Network-only en `/api`), dos builds: web (Vercel full Node) + estático (`output: 'export'`) para Capacitor via script `scripts/build-static.mjs` que renombra `app/api/` → `app/_api_excluded_/` durante el export; variable `NEXT_PUBLIC_API_BASE` + CORS allowlist con `capacitor://localhost`, `https://localhost`, dominio prod.
- [x] `ADR-calorias-003-almacenamiento-local.md` creado — IndexedDB con `idb` detrás de interfaz `Storage`, DB v1 (`items` + `meta`), `InMemoryStorage` fallback para EC-S1 y SSR.
- [x] `ADR-calorias-004-escaner-codigo.md` creado — `html5-qrcode` 2.3.x con dynamic import + preferencia a `BarcodeDetector` nativo cuando esté disponible; validación EAN/UPC con regex antes de pegar al servidor; cleanup en unmount.
- [x] `ADR-calorias-005-openfoodfacts-proxy.md` creado — proxy `/api/producto/[codigo]` con `User-Agent: CaloriasApp/1.0 (contacto@pascualpepa.ar)`, campos reducidos con `fields=`, normalización + scoring en servidor, cache CDN 24 h fresh / 7 días SWR.
- [x] `ADR-calorias-006-asistente-ia.md` creado (nuevo scope) — ruta `/api/asistente` con payload de **agregados anonimizados** (nombre de pila + objetivos + categorías agregadas, nunca ítems específicos ni horarios); prompt restrictivo; structured output + Zod; cache cliente en IndexedDB; sanitización de `nota_contexto` (200 chars, strip email/teléfono/URL).
- [x] `ADR-calorias-007-esquema-indexeddb-ampliado.md` creado (nuevo scope) — bump a DB v2 con stores `profile` + `water` + `assistant_cache`; migración upgrade-only; conversión unidades agua (ml/cl/vaso_200/250/330 → ml); objetivo kcal `manual` vs `calculado` (tabla por nivel de actividad, sin pedir peso/altura/sexo en v1); botón "borrar mis datos".
- [x] `ADR-calorias-008-graficos-y-navegacion.md` creado (nuevo scope) — **SVG propio** (no Recharts) para dos componentes `BarChartKcal`/`BarChartAgua` con a11y (`<title>` por barra, `role=img`); navegación por **TabBar inferior** con route group `app/(tabs)/`: Inicio / Historial / Asistente / Perfil; `/foto` y `/escanear` fuera del route group (full-screen); onboarding gate.
- [x] Cada ADR sigue formato Contexto/Opciones/Decisión/Consecuencias/Responsable/Firma.
- [x] Los 8 ADRs generan `.docx` y `.pdf`.
- [x] `RESOURCE-calorias.md` corregido: precios $2 input / $10 output por MTok; costo mensual 1 000 análisis/día ≈ **$210/mes** (antes figuraba erróneamente ~$7/mes); añadidos escalones 10/100 análisis/día; nota Batch API; versiones mayores verificadas; 8 ADRs listados; CTO aprobado; entrada en historial de revisiones.
- [x] `RESOURCE-calorias.docx/.pdf` re-exportados.
- [x] PLAN-MASTER.md actualizado: paso 2.1 → ✅.
- [x] Commit + push realizados.

## Ya hecho
- Verificación web de precios `claude-sonnet-5-5` → $2 input / $10 output por millón de tokens (plano estándar, sin Batch API). Batch API reduce 50 %.
- Verificación `npm view` de versiones mayores vigentes: Next.js 16.5.1, Tailwind 4.3.5, React 19.3.1, TypeScript 7.0.2 disponible pero se recomienda **TS 5** (brief del usuario + estabilidad), `idb` 8.0.4, `html5-qrcode` 2.3.9, recharts 3.11.3 (descartada en ADR-008 a favor de SVG propio).
- Redacción de 8 ADRs con decisiones concretas y especificaciones técnicas listas para el TDD del Tech Lead.
- Corrección de la cifra errónea en RESOURCE (×30 faltante en el cálculo mensual) + añadido escalado por volumen + nota Batch API.
- Reflejado el scope ampliado (onboarding, agua, asistente, tabs, gráficos) en ADR-006/007/008 sin cambiar las decisiones ya cerradas (001-005 intactas).

## Artefactos
- `docs/architecture/ADR-calorias-001-api-key-servidor.md` + `.docx` + `.pdf`
- `docs/architecture/ADR-calorias-002-pwa-capacitor.md` + `.docx` + `.pdf`
- `docs/architecture/ADR-calorias-003-almacenamiento-local.md` + `.docx` + `.pdf`
- `docs/architecture/ADR-calorias-004-escaner-codigo.md` + `.docx` + `.pdf`
- `docs/architecture/ADR-calorias-005-openfoodfacts-proxy.md` + `.docx` + `.pdf`
- `docs/architecture/ADR-calorias-006-asistente-ia.md` + `.docx` + `.pdf`
- `docs/architecture/ADR-calorias-007-esquema-indexeddb-ampliado.md` + `.docx` + `.pdf`
- `docs/architecture/ADR-calorias-008-graficos-y-navegacion.md` + `.docx` + `.pdf`
- `docs/planning/RESOURCE-calorias.md` + `.docx` + `.pdf` (corregido)

## Decisiones importantes
1. **API key:** Route Handler `runtime=nodejs` + validación imagen + compresión cliente 1568 px + rate limit in-memory 20 req/min por IP (best-effort documentado).
2. **PWA+Capacitor:** SW propio (no `next-pwa`); dos builds del mismo código; `output: 'export'` para nativo + script que renombra `/api` durante export; CORS allowlist estricta.
3. **Almacenamiento:** `idb` + interfaz abstracta `Storage` + `InMemoryStorage` fallback — permite swap a remote sync en v1.1 sin tocar UI.
4. **Escáner:** `html5-qrcode` 2.3.x con dynamic import + preferencia `BarcodeDetector` nativo.
5. **Open Food Facts:** proxy con `User-Agent` identificatorio + normalización + scoring en servidor + cache CDN; cliente recibe `ProductoResult` reducido (~0,5 KB vs 5 KB crudo).
6. **Asistente IA (nuevo scope):** **minimización de datos** — nunca ítems específicos, nunca horarios; solo agregados + nombre de pila + nota 200 chars sanitizada; structured output + Zod; cache cliente.
7. **Schema IndexedDB v2 (nuevo scope):** stores separados `profile`/`items`/`water`/`assistant_cache`/`meta`; fuente de verdad agua en ml; objetivo kcal `calculado` por tabla de actividad (no pedir peso/altura en v1).
8. **Gráficos+tabs (nuevo scope):** SVG propio (no Recharts) → bundle intacto; TabBar inferior 4 tabs; `/foto` y `/escanear` full-screen fuera del route group `(tabs)`.
9. **Versiones mayores:** Next 16, Tailwind 4, React 19, TypeScript 5 (como pide el brief, pese a TS 7 disponible).
10. **Corrección de costos:** 1 000 análisis/día ≈ $210/mes (no $7/mes). Añadido escalado 10/100/1 000 análisis/día.

## Handoff Payload — el paso siguiente debe leer esta sección
- do_not_redo: 8 ADRs ya redactados + firmados + exportados DOCX/PDF; RESOURCE corregido con precios verificados ($2/$10 por MTok) y escalado mensual; versiones mayores ya fijadas (Next 16 / Tailwind 4 / React 19 / TS 5 / idb 8 / html5-qrcode 2.3). No re-hacer la verificación de precios ni de versiones. No reabrir decisiones 001-005 (las amplían 006-008 sin tocarlas).
- watch_out:
  - PM está actualizando el PRD en paralelo para reflejar el scope ampliado (onboarding, agua, asistente, tabs, gráficos); el Project Manager (paso 2.2) debe sincronizar el sprint plan con esa versión actualizada y con los ADRs 006/007/008.
  - Tech Lead (paso 2.3) debe contemplar el **route group `app/(tabs)/`** + rutas full-screen `/foto` `/escanear` `/onboarding` fuera del grupo (ADR-008).
  - `ANTHROPIC_API_KEY` **nunca** con prefijo `NEXT_PUBLIC_`; la ruta `/api/asistente` también la usa (ADR-006).
  - Service worker `public/sw.js` **no** debe cachear `/api/*` (regla crítica ADR-002 — AC-08).
  - Schema IndexedDB bumpea a v2 con migración upgrade-only; `localStorage` se mantiene como espejo del objetivo kcal pero `profile` es la fuente de verdad (ADR-007).
  - Rate limit in-memory 20 req/min combinado (foto + producto); `/api/asistente` tiene un bucket aparte de 10 req/min (ADR-006).
  - Librería de gráficos: **no instalar Recharts**; se implementa SVG propio (ADR-008).
  - `TypeScript 5` por brief del usuario, pese a que `npm view typescript` devuelve 7.0.2 — no upgradear sin consenso.
- next_inputs:
  - 8 ADRs en `docs/architecture/ADR-calorias-00[1-8]-*.md`.
  - RESOURCE corregido en `docs/planning/RESOURCE-calorias.md`.
  - PRD actualizado (cuando PM termine) en `docs/prd/PRD-calorias.md`.
  - US `docs/user-stories/US-calorias.md`.
  - DESIGN `docs/design/DESIGN-calorias.md`.

## Commit
- Hash: 43cedf6
- Pusheado: ✅ 2026-12-13 01:11 — `origin/claude/kind-ritchie-r6rkdg`

---
**Icons de estado:** ⬜ Pendiente | 🔄 En progreso | ✅ Listo | 🛑 Bloqueado | ⏭️ Saltado
