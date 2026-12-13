# ADR-005 — Proxy de Open Food Facts por ruta de servidor

## Metadatos

| Campo | Detalle |
|---|---|
| ID | ADR-calorias-005 |
| Título | Llamadas a Open Food Facts vía Route Handler propio con normalización y caché |
| Autor | CTO |
| Fecha | 2026-12-13 |
| PRD de referencia | docs/prd/PRD-calorias.md |
| User Stories afectadas | US-04 |
| Versión | 1.0 |

## Estado

**Accepted** — paso 2.1 del plan PLAN-calorias-2026-12-13.

## Contexto

US-04 requiere consultar la API gratuita de Open Food Facts por código EAN/UPC. Dos caminos posibles: llamada directa desde el cliente (OFF expone CORS abierto) o proxy a través de una ruta de servidor. RESOURCE-calorias.md exige también un `User-Agent` identificatorio (requisito legal de OFF) y rate limit responsable (≤ 10 req/min por IP).

Además, la respuesta de OFF es un JSON grande (3–10 KB por producto, con cientos de campos) de los cuales la app solo usa ~8. Normalizar del lado servidor reduce el payload hacia el cliente.

## Opciones consideradas

### Opción A — Llamada directa desde el cliente

- **Pros:** menos latencia; menos código; sin costo serverless.
- **Contras:** no podemos controlar el `User-Agent` (los navegadores no permiten setearlo; OFF podría rate-limitar o banear la IP del usuario); no hay normalización (el cliente descarga payload completo); no se puede cachear a nivel de infraestructura; expone la lógica de scoring al cliente (menos control).

### Opción B — Proxy por Route Handler

- **Pros:** `User-Agent` identificatorio controlado por nosotros; normalización + scoring del lado servidor devuelve solo campos útiles; caché por código (reduce llamadas a OFF); rate limit propio compartido con la ruta de foto (ADR-001); versionado de la lógica de scoring sin tocar el cliente.
- **Contras:** salto adicional + cold-start.

### Opción C — Híbrido: cliente llama a OFF directo + servidor calcula scoring

- **Pros:** el cliente paga la latencia inicial.
- **Contras:** peor de dos mundos — dos round-trips con pérdida de la ventaja de cada opción pura.

## Decisión

**Elegida: Opción B — Proxy por Route Handler `app/api/producto/[codigo]/route.ts`.**

### Especificaciones

1. **Endpoint:** `GET /api/producto/[codigo]`.
   - Validar que `codigo` matchea `/^\d{8,14}$/` antes de llamar a OFF. Si no → 400.

2. **Llamada upstream:**
   - URL: `https://world.openfoodfacts.org/api/v2/product/{codigo}.json?fields=product_name,image_small_url,nutriments,nutriscore_grade,nova_group,serving_size,serving_quantity`.
   - Usar `fields=` para reducir el payload de OFF ~80 %.
   - Headers:
     - `User-Agent: CaloriasApp/1.0 (contacto@pascualpepa.ar)` — requisito OFF.
     - `Accept: application/json`.
   - Timeout: 8 segundos (OFF suele responder en < 2 s; margen para fallos regionales).

3. **Normalización en servidor:**
   - El handler construye un `ProductoResult` definido en `lib/types.ts` con **exactamente** los campos que el cliente usa:
     ```ts
     type ProductoResult = {
       codigo: string;
       nombre: string | null;
       imagen_url: string | null;
       kcal_100g: number | null;
       kcal_porcion: number | null;       // null si serving_size ausente (BR-07)
       proteinas_100g: number | null;
       carbohidratos_100g: number | null;
       grasas_100g: number | null;
       azucar_100g: number | null;
       grasa_saturada_100g: number | null;
       sal_100g: number | null;
       nova: 1 | 2 | 3 | 4 | null;
       nutriscore: 'A'|'B'|'C'|'D'|'E' | null;
       veredicto: 'bueno' | 'neutro' | 'malo' | 'sin_datos';
       criterio_veredicto: 'nutriscore' | 'fsa' | 'sin_datos';
     };
     ```
   - Scoring aplicado acá con `lib/scoring.ts` (BR-02 Nutri-Score; BR-03 fallback FSA).
   - Status de OFF `0` o producto no encontrado → 404 con body `{ error: 'not_found' }`.
   - Datos nutricionales insuficientes (sin kcal, sin azúcar/grasa/sal) → 200 con `veredicto: 'sin_datos'` y campos que haya (EC-04).

4. **Caché:**
   - Cache-Control del response: `public, max-age=86400, stale-while-revalidate=604800` (24 h fresh, 7 días stale). Los productos son estables.
   - Vercel Edge Network cachea el response automáticamente a nivel CDN con el header.
   - **No usar `revalidate` de Next.js fetch cache** del servidor en v1 (complica debugging). Si en v1.1 se necesita caché server-side independiente del CDN, agregar `unstable_cache` o Redis.

5. **Rate limit:**
   - Compartido con `/api/analizar-plato` (ADR-001): 20 req/min por IP combinados. Razonable para cualquier uso humano legítimo.

6. **Errores upstream:**
   - OFF 5xx / timeout → 502 con mensaje genérico; cliente muestra "No se pudo consultar el producto. Intentá de nuevo."
   - OFF rate-limit (unlikely dado nuestro proxy) → 429 → el cliente reintenta con backoff.

7. **User-Agent:**
   - Constante en `lib/openfoodfacts.ts`. Documentada como requisito legal — si cambia el email de contacto se actualiza acá.

8. **Fuente de IP para rate limit (mismo stack que ADR-001):**
   - `x-forwarded-for` primera IP → `x-real-ip` fallback.

## Consecuencias

### Positivas

- Cumplimos el requisito legal OFF (`User-Agent` identificatorio controlado).
- Payload hacia el cliente baja de ~5 KB a ~0.5 KB — mejora latencia móvil.
- Scoring en servidor es versionable: podemos ajustar BR-03 sin forzar update de la PWA.
- Caché CDN hace que productos consultados sean prácticamente gratis tras la primera llamada.
- Observabilidad: todas las llamadas pasan por un único punto (métricas, logging sanitizado).

### Negativas / trade-offs

- Salto adicional: cliente → nuestra API → OFF. ~100 ms extra en primera llamada; respuestas cacheadas son ~50 ms más rápidas que ir directo (por CDN cerca del usuario).
- Lógica de scoring vive en servidor; el cliente recibe el veredicto calculado — si queremos permitir al usuario re-evaluar con criterios personales en v1.2, hay que exponer campos crudos (ya están todos en `ProductoResult`).

### Riesgos residuales

| Riesgo | Mitigación |
|---|---|
| OFF cambia el shape de la respuesta | Validación Zod en servidor rechaza respuestas no esperadas → fallback a 502; testear con fixtures |
| Caché CDN sirve datos stale que causan confusión | `stale-while-revalidate` + los datos cambian rarísimo; aceptable para v1 |
| Productos LATAM con cobertura baja | EC-03 ya cubre — mensaje claro; v1.1 considerar agregar fuentes alternativas |

## Responsable de implementación

- **Senior Developer** — paso 3.1: `app/api/producto/[codigo]/route.ts`, `lib/openfoodfacts.ts`, `lib/scoring.ts`.
- **QA Engineer** — paso 4.3: test cases para EC-03, EC-04 con códigos reales (ej. coca-cola, producto latinoamericano inexistente).

## Revisión posterior

- Paso 5.2 (DevOps Lead staging): verificar que Vercel cachea el response (header `age` > 0 en el segundo request).

## Firma

- CTO — 2026-12-13
