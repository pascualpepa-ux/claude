# BRIEF — App Contador de Calorías

## Pedido original del usuario

Quiero que construyas una web app de contador de calorías, muy minimalista, pensada para convertirse después en app de celular.

## Qué hace la app
1. **Foto del plato → calorías**
   - El usuario saca una foto (cámara del celu) o sube una imagen de un plato.
   - La app detecta qué comidas hay en el plato y estima el tamaño de la porción usando el plato como referencia (un plato estándar mide unos 26 cm de diámetro).
   - Muestra: cada alimento detectado, gramos estimados, calorías de cada uno, total de calorías y macros básicos (proteína, carbohidratos, grasa).
   - El usuario puede corregir un alimento o la porción si la IA se equivocó, y el total se recalcula.
   - Usá la API de Claude con visión (modelo claude-sonnet-5-5) desde una ruta del servidor, para que la API key nunca llegue al navegador. Pedí la respuesta en JSON estructurado.
2. **Escanear un código (QR o código de barras) de un producto**
   - El usuario escanea el código de un producto envasado con la cámara.
   - La app muestra: nombre e imagen del producto, calorías por porción y por 100 g, y si es "bueno" o "malo" (usá el Nutri-Score cuando exista; si no, un criterio simple según azúcar, grasa saturada, sal y nivel de procesamiento).
   - Usá la API gratuita de Open Food Facts para los datos del producto.
   - Para escanear, usá una librería tipo html5-qrcode o ZXing que lea QR y códigos de barras (EAN-13, UPC).
3. **Alternativa más sana**
   - Si la comida (de la foto o del producto escaneado) sale "mala", la app sugiere una alternativa parecida pero más sana. Ejemplo: papas fritas → papas al horno; gaseosa → agua con gas con limón o versión zero; galletitas de chocolate → galletitas de avena con chips de chocolate.
   - Mostrá cuántas calorías te ahorrás con el cambio.
4. **Registro diario**
   - Botón para sumar lo que comiste al día de hoy.
   - Vista simple del día: total de calorías comparado con un objetivo diario que el usuario puede configurar, y lista de lo que comió.
   - Por ahora, guardá todo en el dispositivo (localStorage o IndexedDB). Sin login en esta primera versión.

## Diseño
- Muy minimalista: fondo blanco, una sola tipografía limpia (Inter), un color de acento, mucho espacio en blanco.
- Pensado primero para el celular (mobile-first), con botones grandes.
- Pantalla principal: un botón grande de cámara para la foto y otro para escanear un código. Abajo, el resumen del día.
- Verde para "bueno", rojo suave para "malo". Nada de emojis ni pantallas recargadas.
- En el footer: "Un proyecto de Pascual Pepa".

## Tecnología
- Next.js (App Router) + TypeScript + Tailwind.
- Hacelo una PWA (manifest + service worker) para que se pueda instalar en el celu desde el navegador.
- Dejalo preparado para envolverlo después con Capacitor y publicarlo como app en iOS y Android.
- La API key de Anthropic va en una variable de entorno (.env.local). Agregá un .env.example.

## Cómo trabajar
1. Primero proponé la estructura de carpetas y el plan, y esperá mi OK.
2. Después armá la app paso a paso: pantalla principal → foto → escáner → alternativas → registro diario.
3. Cuando termines, decime cómo correrla en local y cómo instalarla como app en el celular.
Avisá siempre que la estimación de calorías es aproximada.

---

## Estructura de carpetas aprobada (`apps/calorias/`)

```
app/layout.tsx          — Inter, metadata PWA, footer
app/page.tsx            — inicio: botón Foto + Escanear + resumen del día
app/foto/page.tsx
app/escanear/page.tsx
app/hoy/page.tsx
app/api/analizar-plato/route.ts    — Claude visión, API key solo acá
app/api/producto/[codigo]/route.ts — proxy Open Food Facts + veredicto

components/
  BigActionButton
  FoodItemRow            — editable con recálculo
  MacroBar
  VerdictBadge
  AlternativeCard
  BarcodeScanner         — html5-qrcode, client-only
  DaySummary
  Disclaimer

lib/
  types.ts
  claude.ts              — prompt + schema JSON, claude-sonnet-5-5
  openfoodfacts.ts
  scoring.ts             — Nutri-Score o fallback azúcar/grasa sat/sal/NOVA
  alternatives.ts        — tabla local + fallback Claude
  nutrition.ts           — kcal/macros desde gramos y valores por 100 g
  storage.ts             — IndexedDB detrás de interfaz
  image.ts               — compresión cliente

public/
  manifest.webmanifest
  sw.js                  — cachea shell; APIs siempre red
  icons/                 — 192, 512, maskable

capacitor.config.ts
.env.example             — ANTHROPIC_API_KEY=
next.config.ts
tailwind
tsconfig
package.json
README.md
```

## Decisiones clave aprobadas
- Las kcal se calculan en cliente desde gramos × valores por 100 g (recálculo instantáneo al corregir).
- Alternativas: tabla local primero; si no hay → Claude sugiere.
- Para Capacitor se usa build estático + `NEXT_PUBLIC_API_BASE` apuntando a las rutas `/api` desplegadas.
- La cámara requiere HTTPS.
- Siempre mostrar aviso "estimación aproximada".
- API key de Anthropic: solo en variable de entorno del servidor, nunca expuesta al navegador.

---

Confirmado por el usuario: 2026-12-13
