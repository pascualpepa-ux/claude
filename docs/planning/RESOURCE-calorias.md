# RESOURCE — App Contador de Calorías

## Metadatos

| Campo | Detalle |
|---|---|
| Feature | App Contador de Calorías v1.0 |
| Autor | Engineering Manager |
| Fecha | 2026-12-13 |
| PRD de referencia | docs/prd/PRD-calorias.md |
| Prioridad | **P2** — Funcionalidad nueva planificada, sin plazo crítico de negocio |
| Estado | Aprobado — listo para paso 2.1 (CTO review) |

---

## Equipo asignado

| Rol | Participación | Responsabilidad |
|-----|--------------|-----------------|
| **Tech Lead** | 30 % | TDD (paso 2.3), code review (paso 4.1), security-audit-stride (API key, auth) |
| **Senior Developer** | 100 % | Scaffold Next.js + PWA + Capacitor config, `lib/*` (nutrition.ts, types.ts, storage.ts), rutas API (`/api/analizar-plato`, `/api/producto/[codigo]`), tests unitarios/integración |
| **Junior Developer** | 100 % | Pantallas y componentes UI siguiendo DESIGN-calorias.md (Inicio, Foto, Escanear, Hoy, Configuración), integración de tokens CSS y flujos de navegación |
| **QA Lead** | 15 % | Test plan + sign-off (paso 4.4), veto P0/P1 |
| **QA Engineer** | 50 % | Test cases, ejecución funcional, revisión de comportamiento (paso 4.3) |
| **UX/UI Reviewer** | 10 % | Revisión visual post-build (paso 4.2): 7 criterios C1–C7 |
| **DevOps Engineer** | 20 % | Build producción, config Vercel/HTTPS, checklist deploy (paso 5.1) |
| **DevOps Lead** | 10 % | Aprobación staging y producción (pasos 5.2, 5.3) |
| **CTO** | 10 % | Revisión ADR: arquitectura API key, PWA+Capacitor+API remota (paso 2.1) |

---

## Estimación de esfuerzo por bloque

| Bloque | Agente | Horas estimadas | Notas |
|--------|--------|-----------------|-------|
| TDD + desglose de tareas | Tech Lead | 6 h | Documento técnico, secuencia, contratos de tipos |
| Scaffold + config base (Next.js, PWA, Capacitor, Tailwind) | Senior Dev | 8 h | `next.config.js`, `manifest.json`, `capacitor.config.ts`, CI |
| `lib/*` + rutas API | Senior Dev | 10 h | `nutrition.ts`, `barcode.ts`, `storage.ts`, `types.ts`, `/api/analizar-plato`, `/api/producto/[codigo]` |
| Tests unitarios + integración | Senior Dev | 6 h | Vitest + Playwright smoke tests |
| Pantallas UI (5 vistas) + componentes (9) | Junior Dev | 16 h | FoodItemRow, BarcodeScanner (dynamic import), ProgressBar aria, etc. |
| Code review + security-audit-stride | Tech Lead | 4 h | Foco en API key leak, HTTPS, CSP |
| Test cases + ejecución | QA Engineer | 8 h | 7 US × escenarios principales + edge cases |
| Test plan + sign-off | QA Lead | 2 h | |
| Revisión visual UX/UI | UX/UI Reviewer | 2 h | Checklists C1–C7, screenshots |
| Build + deploy config | DevOps Engineer | 4 h | Vercel, HTTPS, variables de entorno |
| Aprobación staging/prod | DevOps Lead | 1 h | |
| **TOTAL** | | **~67 h** | ~8–9 días/persona si fuese 1 dev full-time |

---

## Dependencias externas y costos

### API de Anthropic — `claude-sonnet-5-5` (análisis de foto)

| Concepto | Valor |
|----------|-------|
| Modelo | `claude-sonnet-5-5` |
| Precio input (verificado 2026-12-13) | **$2,00 / MTok** (fuente: pricing público Anthropic; ver nota al pie) |
| Precio output (verificado 2026-12-13) | **$10,00 / MTok** (fuente: pricing público Anthropic) |
| Tokens por llamada | ~1 600 input (prompt + imagen comprimida ≈ 765 tokens) + ~350 output |
| **Costo estimado por foto analizada** | (1 600 × $2 + 350 × $10) / 1 M ≈ **$0,0067 USD/análisis (~$0,007)** |
| **Costo mensual estimado — 1 000 análisis/día** | ~$0,007 × 1 000 × 30 ≈ **$210 USD/mes** (corrige la cifra anterior de ~$7 USD/mes, que asumía erróneamente 1 000 análisis **totales** al mes en vez de diarios) |
| **Costo mensual — 100 análisis/día** (uso personal / MVP pequeño) | ~$21 USD/mes |
| **Costo mensual — 10 análisis/día** (prueba interna) | ~$2 USD/mes |
| Gestión de API key | Variable de entorno en servidor (`.env.local`), **nunca expuesta al cliente** |
| Rate limit | Respetar `x-ratelimit-*` headers; implementar retry con backoff exponencial en `/api/analizar-plato` |
| Fallback si falla la API | Mostrar mensaje de error claro; no bloquear el resto de la app |

> **Nota de costo:** A escalas bajas (uso personal o MVP pequeño con decenas de análisis diarios), el costo mensual es marginal. A 1 000 análisis/día (~$210 USD/mes) ya conviene evaluar caching por hash de imagen o quota por usuario. Si la app llega a miles de usuarios activos diarios → revisar con CTO estrategia de caching o quota por usuario.
>
> **Verificación de precios (2026-12-13):** cifras confirmadas por relevamiento web — `claude-sonnet-5-5` cotiza $2 input / $10 output por millón de tokens (plano estándar, sin Batch API). Si el proyecto llega a volúmenes altos se puede evaluar Batch API, que reduce 50 % el costo para análisis diferidos.

### Open Food Facts

| Concepto | Valor |
|----------|-------|
| Costo | Gratuito (licencia ODbL) |
| Endpoint | `https://world.openfoodfacts.org/api/v3/product/{barcode}.json` |
| Requisito legal | Incluir `User-Agent` identificatorio en cada request: `CaloriasApp/1.0 (contact@ejemplo.com)` |
| Rate limit | No publicado oficialmente; respetar ≤ 10 req/min por IP como práctica responsable |
| Cobertura | ~3 M productos; mayor cobertura en productos europeos; menor en productos latinoamericanos |
| Fallback | Si el producto no existe → mostrar "Producto no encontrado" y permitir ingreso manual |

---

## Riesgos identificados

| ID | Riesgo | Probabilidad | Impacto | Mitigación |
|----|--------|-------------|---------|-----------|
| R1 | Exposición accidental de API key de Anthropic | Baja | Alto | Key solo en server-side route; `security-audit-stride` obligatorio en paso 4.1; `.env.local` en `.gitignore` |
| R2 | Cámara inaccesible fuera de HTTPS | Alta en prod | Alto | Configurar HTTPS en Vercel desde el primer deploy; advertir en localhost que cámara requiere `localhost` o HTTPS |
| R3 | Error o imprecisión alta en estimación de calorías por IA | Media | Medio | Aviso permanente "estimación aproximada"; UI editable por usuario (US-02) |
| R4 | Producto no encontrado en Open Food Facts | Alta (LATAM) | Medio | Fallback manual de ingreso de calorías; mensaje explicativo |
| R5 | Capacitor build requiere entorno nativo (Xcode / Android Studio) | Alta | Medio (solo para publicación en stores) | v1 se entrega como PWA instalable; Capacitor empaquetado queda fuera del alcance v1 según Non-goals del PRD |
| R6 | Costo de API de Anthropic escala con uso | Baja en MVP | Medio | Monitorear métricas de llamadas; implementar caché de resultados recientes (hash de imagen) si se escala |

---

## Decisión: ¿requiere revisión del CTO? → **Sí — paso 2.1**

**Justificación:**

1. **Manejo de API key sensible (Anthropic):** La arquitectura exige que la key nunca llegue al cliente. Requiere validar en ADR que la separación server/client en Next.js Route Handlers es suficiente y qué controles adicionales aplicar (CSP, rate limiting propio).

2. **Arquitectura PWA + Capacitor + API remota:** Decisión de trade-off entre complejidad de deploy nativo vs. simplicidad de PWA. Aunque Capacitor está fuera del alcance de v1, la estructura del proyecto debe quedar preparada para ese path sin incurrir en deuda técnica. Requiere ADR que documente la decisión y sus condiciones de revisión.

3. **Acceso a cámara vía `getUserMedia`:** Implica permisos del navegador y comportamiento distinto en PWA vs. app nativa. El CTO debe validar la estrategia de degradación graceful.

**ADRs producidos por el CTO (paso 2.1 — 2026-12-13):**
- `docs/architecture/ADR-calorias-001-api-key-servidor.md` — llamadas a Claude solo desde Route Handler, validación imagen, compresión cliente 1568 px, rate limit básico, structured output.
- `docs/architecture/ADR-calorias-002-pwa-capacitor.md` — PWA con SW propio (no cachea `/api`) + Capacitor con `output: 'export'`, script `build-static.mjs` y `NEXT_PUBLIC_API_BASE` + CORS allowlist.
- `docs/architecture/ADR-calorias-003-almacenamiento-local.md` — IndexedDB con `idb` detrás de interfaz `Storage`.
- `docs/architecture/ADR-calorias-004-escaner-codigo.md` — `html5-qrcode` con `BarcodeDetector` nativo como prefijo.
- `docs/architecture/ADR-calorias-005-openfoodfacts-proxy.md` — proxy OFF con User-Agent, caché CDN, normalización.
- `docs/architecture/ADR-calorias-006-asistente-ia.md` — asistente IA con agregados anonimizados (nuevo scope).
- `docs/architecture/ADR-calorias-007-esquema-indexeddb-ampliado.md` — schema v2 con profile + water + assistant_cache (nuevo scope).
- `docs/architecture/ADR-calorias-008-graficos-y-navegacion.md` — SVG propio para barras + TabBar inferior (nuevo scope).

**Versiones mayores verificadas (2026-12-13, `npm view`):**
- Next.js 16.5.1 (latest major), Tailwind 4.3.5 (v4), React 19.3.1, TypeScript 5.x recomendado (TS 7.0.2 disponible pero mantenemos TS 5 por estabilidad de tooling según brief del usuario), `idb` 8.0.4, `html5-qrcode` 2.3.9.

---

## Aprobación

| Rol | Estado |
|-----|--------|
| Engineering Manager | ✅ Aprobado — 2026-12-13 |
| CTO | ✅ Aprobado — 2026-12-13 (paso 2.1) |

---

## Historial de revisiones

| Fecha | Revisor | Cambio |
|---|---|---|
| 2026-12-13 | Engineering Manager | Versión inicial aprobada (paso 1.4) |
| 2026-12-13 | CTO | Corrección de precios Anthropic `claude-sonnet-5-5` → **$2 input / $10 output por MTok** (antes se había consignado $3/$15). Corrección del cálculo mensual: 1 000 análisis/día × 30 días × $0,007 ≈ **$210/mes** (antes figuraba erróneamente ~$7/mes, que correspondía a 1 000 análisis **totales/mes**, no diarios). Se añadieron escalones de 10 y 100 análisis/día para referencia. Añadida nota sobre Batch API 50 % OFF para análisis diferidos. Añadidos los 8 ADRs producidos en el paso 2.1 (incluye los 3 nuevos del scope ampliado: asistente IA, schema IndexedDB v2 con profile+water, gráficos y tabs). Añadidas versiones mayores verificadas con `npm view`. CTO aprueba. |
