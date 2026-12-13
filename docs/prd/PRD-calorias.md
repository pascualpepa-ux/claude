# App Contador de Calorías

## Resumen ejecutivo

| Campo | Detalle |
|---|---|
| Nombre del producto | Contador de Calorías (sin nombre comercial en v1) |
| Versión | v1.0 |
| Autor | Product Manager |
| Fecha | 2026-12-13 |
| Estado | Aprobado — listo para desarrollo |

## Tổng quan

- **Problema:** Las personas que quieren controlar su alimentación no tienen una herramienta rápida y sin fricciones para registrar lo que comen en el momento. Las apps existentes requieren buscar manualmente cada alimento o cruzar datos nutricionales — demasiado esfuerzo para el contexto cotidiano.
- **Usuarios / Persona principal:** Adultos que quieren llevar un control aproximado de su ingesta calórica diaria desde el celular, sin necesidad de crear una cuenta ni aprender una app compleja. Prioridad: simplicidad y velocidad.
- **Valor entregado:** Con una foto o un escaneo de código de barras, el usuario obtiene en segundos las calorías y macros de lo que está comiendo, puede sumarlo a su registro del día y recibir una sugerencia de alternativa más sana si el alimento no es conveniente.

## Objetivos y no-objetivos

### Goals (v1)

- Permitir que el usuario obtenga una estimación de calorías y macros de un plato fotografiado.
- Permitir escanear el código de barras o QR de un producto envasado y ver sus datos nutricionales.
- Mostrar un veredicto de "bueno/malo" del producto escaneado usando Nutri-Score u criterio alternativo.
- Sugerir una alternativa más sana con calorías ahorradas cuando el alimento sea "malo".
- Registrar las comidas del día en el dispositivo y comparar contra un objetivo diario configurable.
- Entregar la app como PWA instalable en el celular, preparada para publicarse como app nativa con Capacitor.

### Non-goals (v1)

- No habrá sistema de login ni cuentas de usuario.
- No habrá backend propio para almacenar datos nutricionales ni historial remoto.
- No se publicará en App Store ni Google Play en esta versión.
- No se implementará seguimiento histórico semanal/mensual (solo vista del día actual).
- No se calculará el gasto calórico basado en actividad física.
- No se ofrecerá planificación de comidas ni recetas.

## Historias de usuario (sínopsis)

| ID | Historia |
|---|---|
| US-01 | Como usuario, quiero fotografiar mi plato y ver las calorías y macros estimadas para saber qué estoy comiendo. |
| US-02 | Como usuario, quiero poder corregir un alimento o su porción si la IA se equivocó, y que el total se recalcule al instante. |
| US-03 | Como usuario, quiero escanear el código de barras de un producto envasado y ver sus calorías, macros y si es "bueno" o "malo". |
| US-04 | Como usuario, quiero recibir una sugerencia de alternativa más sana y ver cuántas calorías me ahorraría. |
| US-05 | Como usuario, quiero agregar lo que comí a mi registro del día con un solo toque. |
| US-06 | Como usuario, quiero ver el total de calorías del día comparado con mi objetivo configurable. |
| US-07 | Como usuario, quiero poder configurar mi objetivo calórico diario. |

## Funcionalidades — Alcance v1

### F1 — Foto del plato: estimación de calorías

**Descripción:** El usuario saca una foto con la cámara del celular o sube una imagen de un plato. La app detecta los alimentos, estima las porciones usando el plato como referencia visual (diámetro estándar de referencia: 26 cm) y muestra: alimentos detectados, gramos estimados, calorías y macros (proteína, carbohidratos, grasa) por alimento y totales.

**Flujo:**
1. El usuario accede a la pantalla de foto.
2. Captura o sube una imagen.
3. La imagen se comprime en cliente y se envía a la ruta del servidor `/api/analizar-plato`.
4. El servidor llama a la API de Claude visión (modelo `claude-sonnet-5-5`) con la imagen y un prompt estructurado que solicita la respuesta en JSON.
5. Se muestra la lista de alimentos con sus valores. Cada fila es editable.
6. El usuario puede corregir el nombre de un alimento o su gramaje; las calorías se recalculan en cliente usando `lib/nutrition.ts`.
7. Un aviso permanente indica: "La estimación es aproximada".
8. Botón "Sumar al día" para agregar el total al registro.

**Requisitos no funcionales específicos:**
- La API key de Anthropic nunca llega al navegador: está en `.env.local` y solo la usa la ruta de servidor.
- El modelo a utilizar es `claude-sonnet-5-5`.
- La respuesta de la API debe ser JSON estructurado (tipo `AnalysisResult` definido en `lib/types.ts`).
- La compresión de imagen debe realizarse en cliente antes de enviar.

### F2 — Escaneo de código QR o de barras

**Descripción:** El usuario escanea el código de un producto envasado con la cámara. La app consulta la API gratuita de Open Food Facts y muestra: nombre del producto, imagen, calorías por porción y por 100 g, macros básicos y un veredicto "bueno/malo" basado en Nutri-Score (si existe) o en criterio propio de azúcar, grasa saturada, sal y nivel de procesamiento (NOVA).

**Flujo:**
1. El usuario accede a la pantalla de escaneo.
2. La librería `html5-qrcode` (o ZXing) activa la cámara y lee el código (EAN-13, UPC, QR).
3. El código detectado se envía a la ruta `/api/producto/[codigo]`.
4. El servidor consulta Open Food Facts y aplica la lógica de scoring (`lib/scoring.ts`).
5. Se muestra el resultado con el veredicto en verde ("bueno") o rojo suave ("malo").
6. Botón "Sumar al día".

**Requisitos no funcionales específicos:**
- El componente `BarcodeScanner` es client-only (no SSR).
- La cámara requiere HTTPS.
- Si Open Food Facts no tiene el producto, se informa al usuario con un mensaje claro.

### F3 — Alternativa más sana

**Descripción:** Cuando un alimento o producto es evaluado como "malo", la app sugiere una alternativa más sana y muestra las calorías ahorradas con el cambio.

**Flujo:**
1. El sistema detecta que el alimento/producto tiene veredicto "malo".
2. Se consulta primero la tabla local de alternativas (`lib/alternatives.ts`).
3. Si no hay coincidencia en la tabla local, se realiza una llamada a Claude con el contexto del alimento.
4. Se muestra la tarjeta de alternativa (`AlternativeCard`) con: nombre de la alternativa, calorías estimadas y ahorro calórico.

**Ejemplos de alternativas:**
- Papas fritas → Papas al horno (ahorró X kcal)
- Gaseosa → Agua con gas con limón o versión zero
- Galletitas de chocolate → Galletitas de avena con chips de chocolate

### F4 — Registro diario

**Descripción:** El usuario puede agregar alimentos analizados (foto o escaneo) al registro del día. Ve el total de calorías consumidas versus su objetivo configurable y la lista de items del día.

**Flujo:**
1. Al presionar "Sumar al día" en cualquier pantalla, el item se persiste en IndexedDB.
2. En la pantalla de inicio y en la vista `/hoy`, se muestra el resumen del día: total de calorías, barra de progreso y lista de items.
3. El usuario puede configurar su objetivo calórico diario (guardado en `localStorage`).
4. El usuario puede eliminar un item del registro del día.

**Requisitos no funcionales específicos:**
- Almacenamiento: IndexedDB (a través de `lib/storage.ts`). Sin login, sin sincronización remota en v1.
- El objetivo calórico diario se guarda en `localStorage`.

## Criterios de aceptación de alto nivel

- [ ] AC-01: Dada una foto de un plato, la app muestra al menos un alimento detectado con sus calorías y macros estimados, y el aviso de estimación aproximada.
- [ ] AC-02: Al corregir el gramaje de un alimento en la lista, el total de calorías se actualiza instantáneamente sin recargar la página ni llamar a la API.
- [ ] AC-03: Al escanear un código EAN-13 o UPC válido de un producto existente en Open Food Facts, la app muestra nombre, calorías por porción/100 g y veredicto.
- [ ] AC-04: Al escanear un producto con veredicto "malo", la app muestra una alternativa más sana con las calorías ahorradas.
- [ ] AC-05: Al presionar "Sumar al día", el item aparece en la vista del día y el total calórico se actualiza.
- [ ] AC-06: El objetivo calórico diario se puede cambiar y persiste entre sesiones del navegador.
- [ ] AC-07: La app se puede instalar como PWA desde un navegador móvil moderno (Chrome/Safari) mediante el prompt de instalación o el menú "Agregar a pantalla de inicio".
- [ ] AC-08: La API key de Anthropic no es visible en el bundle de cliente ni en las herramientas de desarrollo del navegador.
- [ ] AC-09: El aviso "La estimación es aproximada" está visible de forma permanente en las pantallas de análisis de foto y escaneo.
- [ ] AC-10: El footer en todas las pantallas muestra "Un proyecto de Pascual Pepa".
- [ ] AC-11: El diseño es mobile-first; los botones de acción principal tienen un tamaño mínimo de 48 px de alto y son operables con el pulgar.

## Métricas de éxito

| Métrica | Objetivo v1 (referencia) |
|---|---|
| Tiempo desde abrir la app hasta obtener un análisis de foto | Menor a 10 segundos en conexión 4G |
| Tasa de error de la API de Claude (timeout o respuesta inválida) | Menor al 5% de los intentos |
| Cobertura de Open Food Facts para productos escaneados | Referencia: > 70% de los productos comunes de supermercado en la región |
| App instalable como PWA | 100% de los navegadores objetivo (Chrome Android, Safari iOS 16+) |
| Satisfacción subjetiva con la precisión de la estimación | A medir con encuesta breve en v1.1 |

## Requisitos no funcionales

| Categoría | Requisito |
|---|---|
| **Mobile-first** | Diseño pensado primero para pantallas de 375 px a 430 px de ancho. Escala a escritorio. |
| **PWA instalable** | Debe incluir `manifest.webmanifest`, `sw.js` (service worker) e íconos en 192 y 512 px. |
| **Preparado para Capacitor** | La app debe poder envolvarse con Capacitor sin cambios en la lógica principal. Se usa `NEXT_PUBLIC_API_BASE` para las rutas de API cuando el cliente es nativo. |
| **API key en servidor** | `ANTHROPIC_API_KEY` solo en `.env.local`, usada únicamente en rutas de servidor Next.js. Debe haber un `.env.example` con `ANTHROPIC_API_KEY=`. |
| **HTTPS** | La cámara requiere contexto seguro; el despliegue en producción debe ser HTTPS. En local: `localhost` es suficiente para desarrollo. |
| **Aviso de estimación** | El componente `Disclaimer` debe estar visible en todas las pantallas que muestren datos nutricionales derivados de visión IA. |
| **Minimalismo visual** | Tipografía: Inter. Paleta: fondo blanco (#FFFFFF), un solo color de acento, verde para "bueno", rojo suave para "malo". Sin emojis. Sin pantallas recargadas. |
| **Footer** | Todas las pantallas muestran el footer: "Un proyecto de Pascual Pepa". |
| **Sin emojis** | No usar emojis en ningún elemento de la interfaz. |
| **Rendimiento** | Comprimir imágenes en cliente antes de enviar a la API. El análisis de foto no debe bloquear la UI (usar estados de carga explícitos). |

## Decisiones aprobadas

| Decisión | Detalle |
|---|---|
| Modelo de IA | `claude-sonnet-5-5` para análisis de foto (visión) y sugerencia de alternativas sin tabla local. |
| API key | Solo en variable de entorno del servidor (`.env.local`). Nunca expuesta al navegador. |
| Almacenamiento | IndexedDB (detrás de `lib/storage.ts`) para el registro diario. `localStorage` para el objetivo calórico. Sin login en v1. |
| PWA | `manifest.webmanifest` + `sw.js`. El service worker cachea el shell; las llamadas a API siempre van a la red. |
| Capacitor | Build estático + `NEXT_PUBLIC_API_BASE` apuntando al servidor de API desplegado. |
| Open Food Facts | API gratuita, sin API key. Proxy en `/api/producto/[codigo]` para evitar CORS. |
| Scoring de productos | Nutri-Score si está disponible en la respuesta de Open Food Facts; criterio alternativo (azúcar, grasa saturada, sal, NOVA) si no. Lógica en `lib/scoring.ts`. |
| Alternativas | Tabla local en `lib/alternatives.ts` primero; fallback a Claude si no hay coincidencia. |
| Recálculo de calorías | En cliente, desde gramos × valores por 100 g (`lib/nutrition.ts`). Sin llamada a la API al editar. |
| Framework | Next.js (App Router) + TypeScript + Tailwind CSS. |
| Footer | "Un proyecto de Pascual Pepa" en todas las pantallas. |

## Riesgos y preguntas abiertas

| ID | Riesgo | Probabilidad | Impacto | Mitigación |
|---|---|---|---|---|
| R-01 | **Precisión de la IA:** La estimación de calorías por foto puede ser inexacta, especialmente con platos mixtos o porciones difíciles de estimar. | Alta | Medio | Aviso permanente de "estimación aproximada". El usuario puede corregir alimentos y gramajes. |
| R-02 | **Cobertura de Open Food Facts:** Muchos productos de la región pueden no estar en la base de datos. | Media | Alto | Mostrar mensaje claro cuando no se encuentra el producto. En v1.1, considerar bases de datos alternativas. |
| R-03 | **Permisos de cámara / HTTPS:** El acceso a la cámara requiere contexto seguro (HTTPS). En algunos navegadores móviles, el permiso puede ser denegado. | Baja | Alto | Instrucciones de despliegue deben incluir HTTPS como requisito. Manejar el rechazo de permisos con un mensaje de error claro. |
| R-04 | **Costo de la API de Anthropic:** Un uso intensivo de la función de foto puede generar costos significativos. | Media | Medio | Comprimir imágenes en cliente para reducir tokens de visión. No hay límite de uso en v1; monitorear en producción. |
| R-05 | **Latencia de análisis:** La llamada a Claude puede tardar más de lo esperado en conexiones lentas. | Media | Medio | Estados de carga explícitos en la UI. Timeout razonable en la ruta de servidor. |
| R-06 | **Compatibilidad de Capacitor:** Algunas APIs del navegador pueden comportarse diferente en WebView de Capacitor. | Baja | Medio | Documentar las diferencias conocidas en `README.md`. Testear en WebView antes de publicar. |

## Estructura de carpetas aprobada

```
apps/calorias/
  app/layout.tsx
  app/page.tsx
  app/foto/page.tsx
  app/escanear/page.tsx
  app/hoy/page.tsx
  app/api/analizar-plato/route.ts
  app/api/producto/[codigo]/route.ts

  components/
    BigActionButton
    FoodItemRow
    MacroBar
    VerdictBadge
    AlternativeCard
    BarcodeScanner
    DaySummary
    Disclaimer

  lib/
    types.ts
    claude.ts
    openfoodfacts.ts
    scoring.ts
    alternatives.ts
    nutrition.ts
    storage.ts
    image.ts

  public/
    manifest.webmanifest
    sw.js
    icons/

  capacitor.config.ts
  .env.example
  next.config.ts
  tailwind.config.ts
  tsconfig.json
  package.json
  README.md
```

---

*Este PRD fue redactado a partir del pedido original del usuario (confirmado el 2026-12-13) y la estructura aprobada registrada en `docs/plans/PLAN-calorias-2026-12-13/BRIEF.md`.*
