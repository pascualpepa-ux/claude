# ADR-001 — Llamadas a Claude solo desde Route Handler de Next.js (API key en servidor)

## Metadatos

| Campo | Detalle |
|---|---|
| ID | ADR-calorias-001 |
| Título | Llamadas a Claude solo desde Route Handler de Next.js |
| Autor | CTO |
| Fecha | 2026-12-13 |
| PRD de referencia | docs/prd/PRD-calorias.md |
| User Stories afectadas | US-01, US-05 |
| Versión | 1.0 |

## Estado

**Accepted** — paso 2.1 del plan PLAN-calorias-2026-12-13 (WF-FEATURE).

## Contexto

La app contador de calorías usa `claude-sonnet-5-5` con visión para analizar fotos de platos (US-01) y como fallback para sugerir alternativas más sanas cuando no hay coincidencia en la tabla local (US-05, BR-08). El PRD establece dos restricciones duras:

1. **AC-08:** la API key de Anthropic (`ANTHROPIC_API_KEY`) **no puede estar en el bundle de cliente** ni ser visible desde las devtools del navegador.
2. **R1 (RESOURCE):** exposición accidental de la key tiene impacto Alto; requiere `security-audit-stride` obligatorio antes del merge.

Además, la respuesta de la API debe ser **JSON estructurado** validable contra el tipo `AnalysisResult` definido en `lib/types.ts`, y la imagen debe ser comprimida en cliente antes de enviarla al servidor para controlar el costo por llamada (R6 / Nota de costo de RESOURCE).

El contexto adicional es que el runtime de Next.js tiene dos modos para Route Handlers: **Edge** (V8 isolate, rápido, pero sin acceso al SDK nativo de Anthropic y con APIs limitadas) y **Node** (process completo, soporta `@anthropic-ai/sdk`, pero cold-start más alto). La elección impacta la arquitectura.

## Opciones consideradas

### Opción A — Llamar a Claude directamente desde el cliente con la key pública

- **Pros:** menos latencia (un solo salto); no hay costo de serverless; código más simple.
- **Contras:** **inaceptable** — expone la key a cualquier usuario que abra las devtools; viola AC-08 y R1; rotación de la key implicaría forzar actualización en todos los dispositivos; no hay forma de aplicar rate limit del lado nuestro.

### Opción B — Route Handler de Next.js (runtime `nodejs`) proxea las llamadas a Claude

- **Pros:** la key vive solo en variables de entorno del servidor (`.env.local` en dev, config del hosting en prod); podemos validar la imagen (tamaño/tipo) antes de llamar a Anthropic; podemos aplicar rate limit básico, logging y sanitización; soporta `@anthropic-ai/sdk` nativo con `response_format` structured output; permite rotar la key sin tocar al cliente.
- **Contras:** un salto adicional (cliente → nuestra API → Anthropic); cold-start en serverless; el proxy es un vector adicional que debe auditarse (pero bajo nuestro control).

### Opción C — Backend separado (Node/Express/Fastify) dedicado al proxy

- **Pros:** separación total de responsabilidades; mejor control de rate limit persistente (Redis).
- **Contras:** complejidad operativa alta para un MVP sin login; segundo deploy a mantener; costo de infraestructura adicional. Non-goal del PRD (sin backend propio más allá de las rutas `/api`).

### Opción D — Route Handler en runtime `edge`

- **Pros:** menor cold-start; escalado global; cómoda integración con Vercel/CF.
- **Contras:** `@anthropic-ai/sdk` oficialmente soporta Node; en Edge debemos usar `fetch` manual contra el endpoint HTTP; APIs de compresión y validación de imágenes (Buffer, sharp) no están disponibles; limita el tamaño del payload.

## Decisión

**Elegida: Opción B — Route Handler con `runtime = 'nodejs'`.**

Las dos rutas de API relevantes del PRD (`app/api/analizar-plato/route.ts` y `app/api/producto/[codigo]/route.ts` en lo que respecta a la sugerencia de alternativa por Claude) corren en Node. La key solo se lee desde `process.env.ANTHROPIC_API_KEY` del lado servidor.

### Especificaciones técnicas

1. **Variable de entorno:**
   - Nombre: `ANTHROPIC_API_KEY` (sin prefijo `NEXT_PUBLIC_` — crítico).
   - Local: `apps/calorias/.env.local` (git-ignored, Senior Dev crea `.env.example` con la línea `ANTHROPIC_API_KEY=` vacía).
   - Hosting: inyectada vía panel del proveedor (Vercel Environment Variables, protected scope).
   - Arranque: la ruta hace `if (!process.env.ANTHROPIC_API_KEY) throw new Error('ANTHROPIC_API_KEY ausente')` en el handler; si falta, devolver 500 con mensaje genérico ("Servicio no configurado"), nunca el nombre de la variable.

2. **Runtime:** `export const runtime = 'nodejs'` explícito en cada route handler que use el SDK.

3. **Validación de entrada (defensa en profundidad):**
   - **Tipo MIME aceptado:** `image/jpeg`, `image/png`, `image/webp`. Rechazar el resto con 415.
   - **Tamaño máximo:** 2 MB después de la compresión en cliente. Rechazar con 413 si excede. Nota: el servidor reconfirma — nunca confiar en la validación de cliente.
   - **Decodificación mínima:** verificar los magic bytes del archivo coinciden con el MIME declarado (evita payloads enmascarados).

4. **Compresión en cliente (obligatoria):**
   - Librería: `browser-image-compression` o canvas nativo.
   - **Lado largo máximo:** 1568 px (alineado con la guía de Anthropic Vision — reduce tokens de visión manteniendo precisión).
   - **Formato de salida:** JPEG con quality 0.82.
   - **Objetivo de tamaño:** ≤ 300 KB por imagen antes del `fetch`.
   - Si la compresión falla en cliente (imagen corrupta, API no disponible), no enviar — mostrar error UI "No se pudo procesar la imagen".

5. **Structured output JSON:**
   - Usar `response_format: { type: 'json_schema', json_schema: { ... } }` del SDK con el schema de `AnalysisResult` (tipo en `lib/types.ts`).
   - En servidor: validar la respuesta con `zod` antes de devolverla al cliente. Si no pasa el schema, devolver 502 con mensaje genérico — el cliente dispara EC-07 ("No se pudo analizar la imagen").
   - El schema congela: `{ alimentos: Array<{ nombre, gramos_estimados, kcal, proteinas_g, carbohidratos_g, grasas_g }>, plato_detectado: boolean }`.

6. **Rate limit básico por IP (in-memory, best-effort):**
   - Librería: implementación propia con `Map<string, number[]>` en memoria del proceso. Librerías como `@upstash/ratelimit` quedan fuera (requieren Redis, no justificado para v1).
   - **Umbral:** 20 requests / minuto / IP (combinado foto + producto).
   - **Fuente de IP:** header `x-forwarded-for` (primera IP) con fallback a `x-real-ip`. Documentar en el header del archivo que esto es **best-effort en serverless** — cada instancia tiene su propio Map, los límites se evaden si el proveedor escala horizontalmente.
   - **Respuesta al exceder:** HTTP 429 con header `Retry-After: 60`.
   - **Decisión explícita:** este rate limit es anti-abuso casual, no protección anti-DDoS. Si en v1.1 se detecta abuso significativo, migrar a Redis (Upstash) o a `@vercel/kv`.

7. **No persistencia de imágenes:**
   - El servidor **no guarda** la imagen en disco, almacenamiento temporal, ni logs. Después de la llamada a Anthropic la referencia se descarta.
   - Logging sanitizado: no loggear el cuerpo de la request ni la respuesta cruda del modelo; solo metadatos (tamaño, latencia, código de resultado, IP hasheada con HMAC si se quiere trazabilidad anti-abuso).

8. **Timeouts:**
   - Timeout del `fetch` hacia Anthropic: 45 segundos (análisis de visión puede tardar).
   - Timeout del handler Next.js: configurar `maxDuration = 60` en el route handler.

9. **CORS:**
   - En v1 PWA pura: la ruta es same-origin — CORS no aplica.
   - En v1 con Capacitor: ver ADR-002 (se expone `NEXT_PUBLIC_API_BASE` + allowlist de orígenes).

## Consecuencias

### Positivas

- `ANTHROPIC_API_KEY` **nunca** aparece en el bundle JS enviado al navegador (verificable con `grep -r "ANTHROPIC_API_KEY" .next/` tras el build — debe retornar solo referencias en `.next/server/...`, nunca en `.next/static/` o `.next/standalone/public/`).
- Podemos rotar la key en el panel del hosting sin redeploy.
- La validación de tamaño/tipo cierra el vector de subida de archivos maliciosos.
- Structured output + validación zod bloquea respuestas malformadas que podrían romper la UI.
- La compresión en cliente baja el costo por llamada ~50 % y la latencia percibida ~30 %.

### Negativas / trade-offs

- Latencia adicional: cliente → nuestra API → Anthropic (vs. ir directo). Mitigado porque Anthropic domina la latencia total; el salto extra agrega < 150 ms.
- Rate limit in-memory es best-effort: en Vercel con múltiples instancias el límite real por IP es `20 × N_instancias`. Documentado y aceptado para v1.
- `nodejs` runtime tiene cold-start más alto que `edge`. Aceptable: la primera foto del día puede tardar ~1 s extra; UX cubierta con el estado de carga explícito.
- Cada nueva ruta de API debe recordar `export const runtime = 'nodejs'`. Tech Lead agrega en el TDD una nota + lint custom (futuro).

### Riesgos residuales

| Riesgo | Mitigación |
|---|---|
| Alguien agrega `NEXT_PUBLIC_ANTHROPIC_API_KEY` por error | Lint rule (eslint-plugin) que bloquea `NEXT_PUBLIC_` + `KEY`/`SECRET`/`TOKEN` en nombres; revisión obligatoria en `security-audit-stride` del paso 4.1a |
| Ruta expuesta públicamente usada como oráculo gratuito | Rate limit básico + considerar captcha/origen allowlist en v1.1 si se detecta abuso |
| Respuesta del modelo con contenido no deseado | Structured output + zod rechaza; si pasa el schema pero tiene alimentos absurdos, el usuario puede editar (US-02) |

## Responsable de implementación

- **Senior Developer** — paso 3.1: scaffold de `app/api/analizar-plato/route.ts`, `lib/claude.ts`, `lib/image.ts`, validación zod, rate limit, `.env.example`.
- **Tech Lead** — paso 4.1: code review + `security-audit-stride` (STRIDE: foco en Spoofing de origen, Information Disclosure de la key, DoS por abuso de la ruta).

## Revisión posterior

- Al cierre del paso 4.4 (QA sign-off): verificar que en el bundle de producción (`.next/static/`) no hay rastros de `ANTHROPIC_API_KEY`.
- En v1.1: re-evaluar si migrar el rate limit a `@vercel/kv` / Upstash según métricas reales de abuso.

## Firma

- CTO — 2026-12-13
