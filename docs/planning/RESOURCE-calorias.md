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
| Precio input (estimado) | ~$3,00 / MTok |
| Precio output (estimado) | ~$15,00 / MTok |
| Tokens por llamada | ~1 600 input (prompt + imagen comprimida ≈ 765 tokens) + ~350 output |
| **Costo estimado por foto analizada** | **~$0,007 USD/análisis** ≈ $0,007 × 1 000 fotos = **~$7 USD/mes** por 1 000 análisis/día |
| Gestión de API key | Variable de entorno en servidor (`.env.local`), **nunca expuesta al cliente** |
| Rate limit | Respetar `x-ratelimit-*` headers; implementar retry con backoff exponencial en `/api/analizar-plato` |
| Fallback si falla la API | Mostrar mensaje de error claro; no bloquear el resto de la app |

> **Nota de costo:** A escalas bajas (uso personal o MVP pequeño), el costo mensual es marginal. Si la app llega a miles de usuarios activos diarios → revisar con CTO estrategia de caching o quota por usuario.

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

**ADRs esperados del CTO (paso 2.1):**
- `docs/architecture/ADR-calorias-api-key.md` — gestión y protección de API key Anthropic
- `docs/architecture/ADR-calorias-pwa-capacitor.md` — decisión PWA como entrega v1 con path hacia Capacitor
- `docs/architecture/ADR-calorias-storage.md` — IndexedDB como almacenamiento local (sin backend)

---

## Aprobación

| Rol | Estado |
|-----|--------|
| Engineering Manager | ✅ Aprobado — 2026-12-13 |
| CTO | ⬜ Pendiente (paso 2.1) |
