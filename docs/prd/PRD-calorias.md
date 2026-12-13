# App Contador de Calorías

## Resumen ejecutivo

| Campo | Detalle |
|---|---|
| Nombre del producto | Contador de Calorías (sin nombre comercial en v1) |
| Versión | v1.1 |
| Autor | Product Manager |
| Fecha | 2026-12-13 |
| Estado | Cambio de scope aprobado — pendiente re-estimación EM |

## Tổng quan

- **Problema:** Las personas que quieren controlar su alimentación no tienen una herramienta rápida y sin fricciones para registrar lo que comen en el momento. Las apps existentes requieren buscar manualmente cada alimento o cruzar datos nutricionales — demasiado esfuerzo para el contexto cotidiano.
- **Usuarios / Persona principal:** Adultos que quieren llevar un control aproximado de su ingesta calórica diaria y de hidratación desde el celular, con contexto personalizado desde el primer uso (nombre, objetivo, deporte) y sin necesidad de crear una cuenta.
- **Valor entregado:** Con una foto o un escaneo de código de barras, el usuario obtiene en segundos las calorías y macros de lo que está comiendo, puede sumarlo a su registro del día, ver su progreso semanal en gráficos y recibir un resumen diario/semanal generado por IA.

## Objetivos y no-objetivos

### Goals (v1)

- Permitir que el usuario obtenga una estimación de calorías y macros de un plato fotografiado.
- Permitir escanear el código de barras o QR de un producto envasado y ver sus datos nutricionales.
- Mostrar un veredicto de "bueno/malo" del producto escaneado usando Nutri-Score u criterio alternativo.
- Sugerir una alternativa más sana con calorías ahorradas cuando el alimento sea "malo".
- Registrar las comidas del día en el dispositivo y comparar contra un objetivo diario configurable.
- Entregar la app como PWA instalable en el celular, preparada para publicarse como app nativa con Capacitor.
- **[NUEVO v1.1]** Onboarding personalizado al primer uso: nombre, objetivo a mejorar, para qué usa la app, objetivo calórico (manual o calculado según deporte y frecuencia).
- **[NUEVO v1.1]** Registrar vasos de agua con unidades configurables (ml, cl, vasos) y objetivo diario de agua.
- **[NUEVO v1.1]** Gráficos semanales de barras: kcal/día vs objetivo y agua/día.
- **[NUEVO v1.1]** Asistente IA que genera resumen diario y semanal a partir de los datos del usuario.
- **[NUEVO v1.1]** UI "pro" con navegación por tabs (Hoy, Semana, Asistente, Perfil) manteniendo el estilo minimalista.

### Non-goals (v1)

- No habrá sistema de login ni cuentas de usuario.
- No habrá backend propio para almacenar datos nutricionales ni historial remoto.
- **No se publicará en App Store ni Google Play en v1** (ver decisión sobre Capacitor/stores abajo).
- No se calculará el gasto calórico basado en actividad física avanzada (solo se usa deporte/frecuencia para calcular objetivo calórico en el onboarding).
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
| US-09, US-10 | F5 Onboarding: nombre, objetivo a mejorar, para qué usa la app, objetivo calórico manual o calculado (deporte + frecuencia). — **Detallado en paso 1.5** |
| US-11, US-12 | F6 Registro de agua: sumar vaso, unidades configurables (ml/cl/vasos), objetivo diario de agua, progreso en vista Hoy. — **Detallado en paso 1.5** |
| US-13 | F7 Gráficos semanales: barras kcal/día vs objetivo y agua/día, promedios de la semana. — **Detallado en paso 1.5** |
| US-14, US-15 | F8 Asistente IA: resumen diario y semanal generado por Claude desde ruta servidor con datos agregados. — **Detallado en paso 1.5** |
| US-16 | F9 UI pro: tabs Hoy / Semana / Asistente / Perfil; bar charts; sigue minimalista (blanco, Inter, un acento). — **Detallado en paso 1.5** |

> Las historias "Pendiente BA" deben ser detalladas en el paso 1.5 (Business Analyst — scope v1.1) con formato Given/When/Then, BRs y ACs.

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

### F5 — Onboarding personalizado [NUEVO v1.1]

**Descripción:** Al primer uso, la app pregunta al usuario su nombre, qué quiere mejorar (bajar peso, mantener, ganar masa), para qué usa la app (contexto libre), y el objetivo calórico. El objetivo puede ingresarse manualmente o calcularse a partir del deporte y frecuencia semanal seleccionados (tabla de referencia en `lib/onboarding.ts`). Los datos se guardan en `localStorage` y se usan para personalizar la experiencia (saludo, contexto del asistente).

**Decisiones:**
- Onboarding se muestra solo una vez (flag `onboarding_complete` en `localStorage`).
- El cálculo de calorías por deporte es una estimación de referencia, no un cálculo médico. Se muestra aviso al usuario.
- El usuario puede editar estos datos en la tab Perfil.

### F6 — Registro de agua [NUEVO v1.1]

**Descripción:** En la vista Hoy, el usuario puede sumar vasos de agua con un botón. La unidad puede configurarse como ml, cl o "vaso" (equivalente a 250 ml por defecto). Se muestra el progreso diario de agua versus el objetivo (configurable, default 8 vasos / 2000 ml). Los datos se persisten en IndexedDB junto con el registro de alimentos.

**Decisiones:**
- Las unidades se configuran en la tab Perfil.
- 1 vaso = 250 ml (referencia por defecto, configurable).
- El objetivo de agua se guarda en `localStorage`.

### F7 — Gráficos semanales [NUEVO v1.1]

**Descripción:** La tab Semana muestra dos bar charts usando `recharts` (o librería equivalente liviana):
1. Kcal/día vs objetivo (barras por día, línea de objetivo).
2. Agua/día vs objetivo.
Se muestran los promedios de la semana y el delta respecto al objetivo.

**Decisiones:**
- Los datos se leen de IndexedDB (últimos 7 días).
- Si no hay datos de un día, la barra aparece vacía (no se genera dato inventado).
- Librería de gráficos: `recharts` (ya compatible con React/Next.js, liviana). Decisión final: Tech Lead confirma en TDD.

### F8 — Asistente IA [NUEVO v1.1]

**Descripción:** La tab Asistente muestra un resumen generado por Claude. El usuario puede pedir "resumen de hoy" o "resumen de la semana". La app agrega los datos del día/semana (calorías, agua, macro promedio), los envía a la ruta `/api/asistente` junto con el contexto de onboarding (nombre, objetivo, deporte), y Claude devuelve un párrafo de resumen + sugerencia personalizada.

**Flujo:**
1. El usuario accede a la tab Asistente.
2. Elige resumen diario o semanal.
3. Se muestra estado de carga.
4. La app llama a `/api/asistente` con los datos agregados (nunca datos raw o personales más allá del nombre y objetivo).
5. Se muestra el resumen generado.

**Decisiones:**
- Ruta `/api/asistente` en servidor: agrega datos, llama a `claude-sonnet-5-5`, devuelve texto.
- El resumen NO se guarda (se regenera cada vez que el usuario lo pide).
- Costo adicional de API: estimado ~1000 tokens por consulta. Monitorear en producción (ver R-07).
- El nombre del usuario y el objetivo viajan al servidor solo para esta ruta; se usan en el prompt pero no se persisten en ningún backend.

### F9 — UI "pro" con navegación por tabs [NUEVO v1.1]

**Descripción:** La app pasa de un diseño de pantallas separadas a una navegación por bottom tabs:
- **Hoy:** Resumen del día, barra de progreso kcal, registro de agua, lista de alimentos del día, accesos a foto y escaneo.
- **Semana:** Gráficos de barras semanales (F7).
- **Asistente:** Resumen IA (F8).
- **Perfil:** Nombre, objetivo, deporte, frecuencia, unidades de agua, objetivo calórico, objetivo de agua.

**Requisitos visuales:**
- Mantiene: fondo blanco (#FFFFFF), tipografía Inter, un solo color de acento, sin emojis.
- Bar charts con colores del acento, sin decoración innecesaria.
- Bottom navigation bar fija, touch targets mínimo 48 px.
- Transiciones suaves entre tabs (sin animaciones pesadas).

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
- [ ] **AC-12 [v1.1]:** Al primer uso, la app presenta el flujo de onboarding y no permite acceder al contenido principal hasta completarlo.
- [ ] **AC-13 [v1.1]:** El usuario puede sumar agua desde la tab Hoy; el contador se actualiza de inmediato y persiste al cerrar y reabrir la app.
- [ ] **AC-14 [v1.1]:** La tab Semana muestra barras para los últimos 7 días; los días sin datos muestran barra vacía.
- [ ] **AC-15 [v1.1]:** Al pedir resumen al asistente IA, la app muestra un texto generado por Claude en menos de 15 segundos en conexión 4G.
- [ ] **AC-16 [v1.1]:** La navegación por tabs es visible y funcional en toda la app desde la pantalla principal.

## Métricas de éxito

| Métrica | Objetivo v1 (referencia) |
|---|---|
| Tiempo desde abrir la app hasta obtener un análisis de foto | Menor a 10 segundos en conexión 4G |
| Tasa de error de la API de Claude (timeout o respuesta inválida) | Menor al 5% de los intentos |
| Cobertura de Open Food Facts para productos escaneados | Referencia: > 70% de los productos comunes de supermercado en la región |
| App instalable como PWA | 100% de los navegadores objetivo (Chrome Android, Safari iOS 16+) |
| Satisfacción subjetiva con la precisión de la estimación | A medir con encuesta breve en v1.1 |
| Tiempo de respuesta del asistente IA | Menor a 15 segundos en conexión 4G |
| Tasa de onboarding completado en la primera sesión | Referencia: > 90% |

## Requisitos no funcionales

| Categoría | Requisito |
|---|---|
| **Mobile-first** | Diseño pensado primero para pantallas de 375 px a 430 px de ancho. Escala a escritorio. |
| **PWA instalable** | Debe incluir `manifest.webmanifest`, `sw.js` (service worker) e íconos en 192 y 512 px. |
| **Preparado para Capacitor** | La app debe poder envolvarse con Capacitor sin cambios en la lógica principal. Se usa `NEXT_PUBLIC_API_BASE` para las rutas de API cuando el cliente es nativo. Build Capacitor se prepara en v1 (Android + iOS targets). Publicación en stores queda para v2 (requiere cuentas de desarrollador Apple/Google del usuario). |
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
| Modelo de IA | `claude-sonnet-5-5` para análisis de foto (visión), sugerencia de alternativas y asistente IA. |
| API key | Solo en variable de entorno del servidor (`.env.local`). Nunca expuesta al navegador. |
| Almacenamiento | IndexedDB (detrás de `lib/storage.ts`) para el registro diario y datos de agua. `localStorage` para configuración (objetivo kcal, objetivo agua, unidad de agua, datos de onboarding). Sin login en v1. |
| PWA | `manifest.webmanifest` + `sw.js`. El service worker cachea el shell; las llamadas a API siempre van a la red. |
| Capacitor | Build estático + `NEXT_PUBLIC_API_BASE` apuntando al servidor de API desplegado. **Build Capacitor se prepara en v1** (targets Android e iOS configurados). Publicación en App Store / Google Play se deja para v2 — requiere cuentas de desarrollador de Apple y Google del usuario (no automatizable sin credenciales). |
| Open Food Facts | API gratuita, sin API key. Proxy en `/api/producto/[codigo]` para evitar CORS. |
| Scoring de productos | Nutri-Score si está disponible en la respuesta de Open Food Facts; criterio alternativo (azúcar, grasa saturada, sal, NOVA) si no. Lógica en `lib/scoring.ts`. |
| Alternativas | Tabla local en `lib/alternatives.ts` primero; fallback a Claude si no hay coincidencia. |
| Recálculo de calorías | En cliente, desde gramos × valores por 100 g (`lib/nutrition.ts`). Sin llamada a la API al editar. |
| Framework | Next.js (App Router) + TypeScript + Tailwind CSS. |
| Footer | "Un proyecto de Pascual Pepa" en todas las pantallas. |
| Gráficos | `recharts` (decisión preliminar — Tech Lead confirma en TDD). |
| Asistente IA — ruta | `/api/asistente`: recibe datos agregados del día/semana + contexto onboarding, llama a `claude-sonnet-5-5`, devuelve texto. No persiste datos en backend. |
| Onboarding | Flujo de 3-4 pasos al primer uso. Flag `onboarding_complete` en `localStorage`. Editable desde tab Perfil. |

## Riesgos y preguntas abiertas

| ID | Riesgo | Probabilidad | Impacto | Mitigación |
|---|---|---|---|---|
| R-01 | **Precisión de la IA:** La estimación de calorías por foto puede ser inexacta, especialmente con platos mixtos o porciones difíciles de estimar. | Alta | Medio | Aviso permanente de "estimación aproximada". El usuario puede corregir alimentos y gramajes. |
| R-02 | **Cobertura de Open Food Facts:** Muchos productos de la región pueden no estar en la base de datos. | Media | Alto | Mostrar mensaje claro cuando no se encuentra el producto. En v1.1, considerar bases de datos alternativas. |
| R-03 | **Permisos de cámara / HTTPS:** El acceso a la cámara requiere contexto seguro (HTTPS). En algunos navegadores móviles, el permiso puede ser denegado. | Baja | Alto | Instrucciones de despliegue deben incluir HTTPS como requisito. Manejar el rechazo de permisos con un mensaje de error claro. |
| R-04 | **Costo de la API de Anthropic:** Un uso intensivo de la función de foto y del asistente IA puede generar costos significativos. | Media | Medio | Comprimir imágenes en cliente para reducir tokens de visión. Monitorear consumo del asistente en producción. |
| R-05 | **Latencia de análisis:** La llamada a Claude puede tardar más de lo esperado en conexiones lentas. | Media | Medio | Estados de carga explícitos en la UI. Timeout razonable en la ruta de servidor. |
| R-06 | **Compatibilidad de Capacitor:** Algunas APIs del navegador pueden comportarse diferente en WebView de Capacitor. | Baja | Medio | Documentar las diferencias conocidas en `README.md`. Testear en WebView antes de publicar. |
| R-07 | **Costo adicional del asistente IA (F8):** Cada consulta al asistente genera ~1000 tokens adicionales. Con uso frecuente, el costo de API puede escalar. | Media | Medio | Monitorear en producción. Considerar caché de resúmenes (últimas 24 h) en v1.1 si el costo es elevado. |
| R-08 | **Precisión del cálculo calórico por deporte (F5):** El cálculo es una estimación de referencia, no personalizada al metabolismo del usuario. | Media | Bajo | Mostrar aviso claro: "Estimación de referencia — consultá con un profesional de la salud". |

## Estructura de carpetas aprobada

```
apps/calorias/
  app/layout.tsx
  app/page.tsx                      ← redirect a /hoy o a /onboarding si no completó
  app/onboarding/page.tsx           ← [NUEVO v1.1]
  app/hoy/page.tsx
  app/semana/page.tsx               ← [NUEVO v1.1]
  app/asistente/page.tsx            ← [NUEVO v1.1]
  app/perfil/page.tsx               ← [NUEVO v1.1]
  app/foto/page.tsx
  app/escanear/page.tsx
  app/api/analizar-plato/route.ts
  app/api/producto/[codigo]/route.ts
  app/api/asistente/route.ts        ← [NUEVO v1.1]

  components/
    BigActionButton
    FoodItemRow
    MacroBar
    VerdictBadge
    AlternativeCard
    BarcodeScanner
    DaySummary
    Disclaimer
    BottomNav                       ← [NUEVO v1.1]
    WaterTracker                    ← [NUEVO v1.1]
    WeeklyBarChart                  ← [NUEVO v1.1]
    OnboardingWizard                ← [NUEVO v1.1]
    AIAssistant                     ← [NUEVO v1.1]

  lib/
    types.ts
    claude.ts
    openfoodfacts.ts
    scoring.ts
    alternatives.ts
    nutrition.ts
    storage.ts
    image.ts
    onboarding.ts                   ← [NUEVO v1.1] cálculo kcal por deporte, tipos onboarding
    water.ts                        ← [NUEVO v1.1] conversiones ml/cl/vasos, objetivos agua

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

## Cambio de scope — 2026-12-13

### Resumen del cambio

El usuario solicitó una ampliación de scope el 2026-12-13 después de que PM, BA, UX y EM completaron la versión inicial (v1.0). Se incorporan 5 nuevas funcionalidades (F5–F9) que transforman la app de un simple contador de calorías a una herramienta de salud más completa con onboarding personalizado, seguimiento de agua, gráficos semanales, asistente IA y UI profesional con tabs.

### Impacto en cronograma estimado

| Fase | v1.0 (original) | v1.1 (nuevo scope) | Delta estimado |
|---|---|---|---|
| Análisis y diseño | 4 pasos completados | +3 pasos nuevos (1.5 BA, 1.6 UX, 1.7 EM re-estimación) | +1–2 días |
| Desarrollo | SD + JD (2 pasos) | +F5–F9 en cada paso | +3–5 días (a confirmar por EM en paso 1.7) |
| QA | 2 pasos | +casos de test para F5–F9 | +1 día |
| **Total estimado** | — | — | **+5–8 días** (EM confirma en paso 1.7) |

### Impacto en costo de API

La incorporación del asistente IA (F8) agrega llamadas a la API de Anthropic que no estaban previstas. Estimación:
- Por consulta al asistente: ~1000–1500 tokens (prompt + datos agregados + respuesta).
- Si el usuario consulta 2 veces/día: ~2000–3000 tokens adicionales/día/usuario activo.
- Mitigación: considerar caché de resúmenes en v1.1 si el costo escala.

### Decisiones tomadas en este cambio

| Decisión | Detalle |
|---|---|
| PWA instalable | Sigue siendo el camino principal en v1. |
| Build Capacitor | Se prepara en v1 (configurar targets Android/iOS, generar build nativo). |
| Publicación en stores | Se pospone a v2 — requiere cuentas de desarrollador Apple/Google del usuario, proceso de revisión de cada store y assets adicionales (capturas, descripción, privacidad). No es automatizable sin credenciales. |
| Tienda de datos | Sigue siendo local (IndexedDB + localStorage). No se agrega backend en v1 a pesar del asistente IA — los datos agregados se calculan en cliente antes de enviarlos a la ruta servidor. |

---

*PRD v1.0 redactado el 2026-12-13. Actualizado a v1.1 el 2026-12-13 por cambio de scope (F5–F9: onboarding, agua, gráficos semanales, asistente IA, UI pro).*
