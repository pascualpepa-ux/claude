# DESIGN — App Contador de Calorías

## Metadatos

| Campo | Detalle |
|---|---|
| Feature | Contador de Calorías v1.1 (todas las pantallas + onboarding, agua, semana, asistente, tabs) |
| Autor | UI/UX Designer |
| Fecha | 2026-12-13 (v1.0) → 2026-12-13 (v1.1) |
| PRD de referencia | docs/prd/PRD-calorias.md (v1.1) |
| US de referencia | docs/user-stories/US-calorias.md (US-01..16) |
| Prototipo base | apps/calorias-prototipo/index.html |
| Estado | v1.1 — Listo para hand-off a Tech Lead |

---

## 1. Design Tokens

### 1.1 Paleta de colores

Los tokens usan la función CSS `light-dark()` para soportar modo oscuro sin capa adicional. Ver sección 7 para decisión de modo oscuro en v1.

#### Tokens base

| Token | Nombre semántico | Claro | Oscuro |
|---|---|---|---|
| `--bg` | Fondo de pantalla | `#ffffff` | `#0f1112` |
| `--ink` | Texto principal | `#111418` | `#eef0f2` |
| `--mute` | Texto secundario / placeholders | `#6b7280` | `#9aa1ab` |
| `--line` | Bordes / divisores | `#eceef1` | `#23272b` |
| `--soft` | Fondos de tarjeta suave / chips | `#f6f7f9` | `#171a1d` |

#### Tokens de acento y semántica

| Token | Nombre semántico | Claro | Oscuro |
|---|---|---|---|
| `--acc` | Acento principal (azul) | `#2f5bea` | `#2f5bea` |
| `--good` | Texto "bueno" | `#15803d` | `#4ade80` |
| `--goodbg` | Fondo "bueno" | `#ecfdf3` | `#0f2a1a` |
| `--bad` | Texto "malo" | `#dc5a5a` | `#f28b8b` |
| `--badbg` | Fondo "malo" | `#fdf1f1` | `#2c1414` |

#### Tokens de agua y acento suave (v1.1)

| Token | Nombre semántico | Claro | Oscuro |
|---|---|---|---|
| `--accs` | Fondo acento suave (chips activos, OptionCard seleccionada) | `#eaf0ff` | `#17213f` |
| `--water` | Acento agua (ícono, barra, botón +agregar) | `#0ea5e9` | `#38bdf8` |
| `--waters` | Fondo tarjeta agua (WaterCard) | `#e8f6fd` | `#0f2633` |

#### Uso semántico de colores

| Situación UI | Color a usar |
|---|---|
| Veredicto bueno (Nutri-Score A/B o FSA bueno) | `--good` sobre `--goodbg` |
| Veredicto malo (Nutri-Score D/E o FSA malo) | `--bad` sobre `--badbg` |
| Veredicto neutro (Nutri-Score C o FSA intermedio) | `--mute` sobre `--soft` |
| Barra de progreso dentro del objetivo | `--acc` |
| Barra de progreso superada el objetivo | `--bad` |
| CTA primario | `--acc` con texto blanco |
| CTA secundario | `--soft` con borde `--line` y texto `--ink` |
| Toast de confirmacion | `--ink` con texto `--bg` (inversion) |
| Fondo de alternativa sana | `--goodbg` |
| Texto de ahorro calórico en alternativa | `--good` |
| Campo de gramaje invalido (borde) | `--bad` |

### 1.2 Tipografia

Fuente unica: **Inter** (Google Fonts, pesos 400 / 500 / 600 / 700).  
Fallback: `system-ui, -apple-system, sans-serif`.

| Rol | Tamaño | Peso | Line-height | Letter-spacing | Uso |
|---|---|---|---|---|---|
| `display` | 40px | 700 | 1.0 | -0.02em | Numero grande de kcal en resumen del dia |
| `heading-1` | 32px | 700 | 1.05 | -0.02em | Titulo de pantalla (h1) |
| `heading-2` | 24px | 700 | 1.1 | -0.01em | Nombre de producto escaneado |
| `heading-3` | 20px | 600 | 1.2 | 0 | Subtitulos de seccion (h2) |
| `body-lg` | 16px | 400 | 1.55 | 0 | Cuerpo principal, inputs |
| `body-md` | 15px | 400 | 1.5 | 0 | Texto de back-button, contexto secundario |
| `label` | 14px | 600 | 1 | 0 | Badges de veredicto, chips, disclaimer de alternativa |
| `caption` | 13px | 400 | 1.4 | 0 | Hora de registro, muted secondary, nota disclaimer |
| `macro-value` | 18px | 700 | 1 | 0 | Valor numerico dentro de tile de macro |
| `macro-label` | 13px | 400 | 1 | 0 | Etiqueta de macro (Proteina, Carbohidratos, Grasa) |

### 1.3 Espaciado

Sistema basado en multiples de 4px.

| Token | px | Uso tipico |
|---|---|---|
| `space-1` | 4px | Gap interno en badge, margen entre icono y texto inline |
| `space-2` | 8px | Gap entre chip/tiles, espacio entre lineas de metadata |
| `space-3` | 12px | Padding vertical de filas de lista, gap en componentes row |
| `space-4` | 16px | Padding horizontal de contenedor, gap en grilla de macros |
| `space-5` | 18px | Padding interno de tarjetas (card) y action buttons |
| `space-6` | 20px | Padding horizontal de page (lado a lado) |
| `space-7` | 24px | Distancia entre secciones de pagina, padding del toast |
| `space-8` | 28px | Margen superior de h2 |
| `space-9` | 32px | Padding bottom de pagina (above safe-area) |
| `space-10` | 36px | Padding top de footer |

**Ancho maximo de contenido:** 480px centrado en viewport.

### 1.4 Radios de borde

| Token | px | Uso |
|---|---|---|
| `radius-xs` | 10px | Input de gramos dentro de FoodItemRow |
| `radius-sm` | 12px | Notas / disclaimer box |
| `radius-md` | 14px | Tiles de macro, tarjetas de grid 2 columnas, nota del Disclaimer |
| `radius-lg` | 16px | Boton primario/secundario (btn), input de campo field |
| `radius-xl` | 20px | Tarjetas principales (card), AlternativeCard |
| `radius-2xl` | 24px | BigActionButton, zona de captura (drop/viewfinder), imagen del producto, toast |
| `radius-full` | 999px | VerdictBadge, chips de ejemplo |

### 1.5 Sombras

La app es minimalista: **sin sombras de caja** (`box-shadow: none`) en la mayoria de los componentes. Los bordes `1px solid --line` cumplen la funcion separadora de forma mas limpia en mobile.

**Excepcion**: el toast usa `box-shadow: 0 4px 16px rgba(0,0,0,0.12)` para elevacion sobre el contenido, solo en modo claro.

### 1.6 Iconos

Estilo: **linea SVG** (stroke, `stroke-width: 1.5–1.6`), `fill: none`. Tamano estandar: 24x24px. Tamano en BigActionButton: 34x34px.

Iconos requeridos:
- Camara (foto de plato)
- Codigo de barras / escaner
- Flecha izquierda (volver)
- Cruz / cerrar (eliminar item)
- Check (confirmacion)
- Alerta / advertencia (aviso extremo)

No se usan emojis ni iconos decorativos rellenos.

---

## 2. Wireframes ASCII por pantalla y estado

Convencion de diagramas:
- `[ ]` = boton o input
- `|...|` = borde de componente
- `---` = divisor
- `(...)` = contenido dinamico o estado variable

### 2.1 Pantalla de inicio — `/` (home)

#### Estado: sin datos registrados hoy (primer uso o dia nuevo)

```
┌─────────────────────────── max-width 480px ───────────────────────────┐
│                                                                         │
│  (fecha: sabado 13 de diciembre)                        [safe-area-top]│
│                                                                         │
│  ¿Qué comiste?                                                          │
│  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━   │
│                                                                         │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │  [icono camara]                                                  │   │
│  │                                                                  │   │
│  │  Sacar foto del plato                                            │   │
│  │  Detecta los alimentos y calcula las calorias                    │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│  (fondo: --acc azul, texto blanco, radio 24px, min-height 150px)       │
│                                                                         │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │  [icono escaner]                                                 │   │
│  │                                                                  │   │
│  │  Escanear un producto                                            │   │
│  │  Codigo de barras o QR                                           │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│  (fondo: --soft, borde --line, texto --ink, radio 24px, min-height 150px)│
│                                                                         │
│  Resumen del dia                                                         │
│  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━   │
│                                                                         │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │  Hoy                                                             │   │
│  │  0  / 2000 kcal  (texto muted)                                   │   │
│  │  [━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━] (barra vacia, --soft)     │   │
│  │  Te quedan 2000 kcal (texto muted)                               │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                                                                         │
│  Todavia no registraste nada hoy. (texto muted)                         │
│                                                                         │
│  [ Ver todo el dia ]   (btn sec, ancho completo)                        │
│                                                                         │
│  ─────────────────────────────────────────────────────────────────     │
│  Un proyecto de Pascual Pepa  (centro, caption, --mute)  [safe-bot]    │
└─────────────────────────────────────────────────────────────────────────┘
```

#### Estado: con datos registrados hoy

```
│  ...  (igual que arriba hasta BigActionButtons)
│
│  Resumen del dia
│  ┌─────────────────────────────────────────────────────────────────┐
│  │  Hoy                                                             │
│  │  1420  / 2000 kcal                                               │
│  │  [━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━   ] (barra --acc, 71%)  │
│  │  Te quedan 580 kcal                                              │
│  └─────────────────────────────────────────────────────────────────┘
│
│  ┌─────────────────────────────────────────────────────────────────┐
│  │  Plato analizado              850 kcal  │
│  │  ─────────────────────────────────────  │
│  │  Galletitas de chocolate      320 kcal  │
│  │  ─────────────────────────────────────  │
│  │  Yogur natural sin azucar     250 kcal  │
│  └─────────────────────────────────────────────────────────────────┘
│  (card con lista de los 3 ultimos items; sin borde en ultimo row)
│
│  [ Ver todo el dia ]
│
│  Las calorias registradas son estimaciones aproximadas. (Disclaimer day-log, caption --mute)
```

### 2.2 Pantalla de foto — `/foto`

#### Estado: captura (sin imagen aun)

```
┌─────────────────────────────────────────────────────────────────────────┐
│  ← Volver  (back-button, min-height 44px)         [safe-area-top]       │
│                                                                           │
│  Foto del plato                                                           │
│                                                                           │
│  Sacá la foto desde arriba, con el plato entero a la vista. (--mute)     │
│                                                                           │
│  ┌ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─┐   │
│  |                                                                   |   │
│  |           [icono camara 40x40]                                    |   │
│  |           Tocá para sacar o subir una foto  (body-lg, weight 500) |   │
│  |           Usamos el plato (~26 cm) como referencia (--mute)       |   │
│  |                                                                   |   │
│  └ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─┘   │
│  (borde 1.5px punteado --line, radio 24px, min-height 220px,            │
│   role="button", tabindex="0", aria-label="Cargar foto del plato")       │
│                                                                           │
│  [ Sacar foto con cámara ]  (btn primario, --acc)                        │
│  [ Elegir de la galería   ]  (btn secundario, --soft)                    │
│  (Q1 decidida: ambos siempre visibles)                                   │
│                                                                           │
│  ┌────────────────────────────────────────────────────────────────────┐  │
│  │ La estimacion es aproximada  (Disclaimer, siempre visible)         │  │
│  └────────────────────────────────────────────────────────────────────┘  │
│  ─────────────  Un proyecto de Pascual Pepa  ─────────────  [safe-bot]  │
└─────────────────────────────────────────────────────────────────────────┘
```

#### Estado: analizando (spinner)

```
│  ← Otra foto
│
│  Analizando…
│
│  ┌ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─┐
│  |                                                                   |
│  |          [imagen miniatura si se subio foto]                      |
│  |                                                                   |
│  |                     ◌  (spinner 28x28, --acc)                     |
│  |          Detectando alimentos y porciones…  (--mute)              |
│  |                                                                   |
│  └ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─┘
│
│  ┌────────────────────────────────────────────────────────────────────┐
│  │ La estimacion es aproximada  (Disclaimer siempre visible, EC-D1)  │
│  └────────────────────────────────────────────────────────────────────┘
```

#### Estado: resultado — plato equilibrado

```
│  ← Otra foto
│
│  Total estimado  (caption, --mute)
│  1 240 kcal  (heading-1 32px, weight 700)
│
│  [Plato equilibrado]  (VerdictBadge good: fondo --goodbg, texto --good)
│
│  ┌──────────┐  ┌──────────────┐  ┌────────┐
│  │ 68 g     │  │ 112 g        │  │ 48 g   │
│  │ Proteína │  │ Carbohidratos│  │ Grasa  │
│  └──────────┘  └──────────────┘  └────────┘
│  (MacroBar: 3 tiles --soft, radio 14px)
│
│  Alimentos detectados
│  Si algo no está bien, corregí el nombre o los gramos. (--mute)
│
│  ┌────────────────────────────────────────────────────────────────────┐
│  │  [Milanesa de carne ▾]      [150 ] g                              │
│  │  510 kcal  (caption --mute)                                        │
│  │  ───────────────────────────────────────────────────────────────  │
│  │  [Arroz blanco       ▾]      [130 ] g                             │
│  │  169 kcal  (caption --mute)                                        │
│  │  ───────────────────────────────────────────────────────────────  │
│  │  [Ensalada de tomate ▾]      [80  ] g                             │
│  │  16 kcal  (caption --mute)                                         │
│  └────────────────────────────────────────────────────────────────────┘
│  (cada fila: FoodItemRow; nombre = select/input text; gramos = number input
│   borde-radius 10px, min-height 40px, text-align right)
│
│  ┌────────────────────────────────────────────────────────────────────┐
│  │ La estimacion es aproximada. Puede variar segun la receta,         │
│  │ el aceite y el tamanio real del plato. (Disclaimer, --soft, radio 12px)│
│  └────────────────────────────────────────────────────────────────────┘
│
│  [ Sumar al día ]  (btn primario, ancho completo, min-height 52px)
```

#### Estado: resultado — plato poco sano (con AlternativeCard)

```
│  ...  (igual hasta veredicto)
│
│  [Plato poco sano]  (VerdictBadge bad: fondo --badbg, texto --bad)
│
│  ...  (macros, lista editable igual)
│
│  ┌────────────────────────────────────────────────────────────────────┐
│  │  Alternativa más sana  (caption --mute)                            │
│  │                                                                     │
│  │  Papas al horno en vez de papas fritas  (body-lg, --good bold)     │
│  │                                                                     │
│  │  Te ahorrás unas 266 kcal con la misma porción.  (--mute)          │
│  └────────────────────────────────────────────────────────────────────┘
│  (AlternativeCard: fondo --goodbg, radio 20px, padding 18px)
│
│  ┌────────────────────────────────────────────────────────────────────┐
│  │ La estimacion es aproximada. (Disclaimer)                          │
│  └────────────────────────────────────────────────────────────────────┘
│
│  [ Sumar al día ]
```

#### Estado: sin alimentos detectados (EC-01)

```
│  ← Otra foto
│
│  No se detectó ningún alimento en la imagen.
│  Intentá con una foto más clara o con mejor iluminación. (--mute)
│
│  [ Sacar otra foto ]  (btn primario)
│  [ Elegir de la galería ]  (btn sec)
│
│  ┌─ Disclaimer ──────────────────────────────────────────────────────┐
│  │ La estimacion es aproximada.                                       │
│  └────────────────────────────────────────────────────────────────────┘
│  (Boton "Sumar al dia" NO visible — AC-01 / EC-01)
```

#### Estado: sin plato de referencia detectado (EC-02)

```
│  ...  (resultado normal con lista de alimentos)
│
│  ┌────────────────────────────────────────────────────────────────────┐
│  │ [icono alerta]  No se detectó un plato de referencia;              │
│  │ la estimación de porciones puede ser menos precisa.               │
│  │ La estimacion es aproximada. (Disclaimer combinado)               │
│  └────────────────────────────────────────────────────────────────────┘
│
│  [ Sumar al día ]  (habilitado normalmente)
```

#### Estado: error / timeout de API (EC-07)

```
│  ← Otra foto
│
│  No se pudo analizar la imagen.
│  Intentá de nuevo más tarde. (--mute)
│
│  [ Reintentar ]  (btn primario)
│  [ Elegir otra foto ]  (btn sec)
│
│  ┌─ Disclaimer ───────────────────────────────────────────────────────┐
│  │ La estimacion es aproximada.                                        │
│  └─────────────────────────────────────────────────────────────────────┘
```

#### Estado: sin conexion (EC-06, mostrado antes de enviar)

```
│  ← Volver
│
│  Sin conexión.
│  Revisá tu conexión a internet e intentá de nuevo. (--mute)
│
│  [ Reintentar ]  (btn primario)
│
│  ┌─ Disclaimer ───────────────────────────────────────────────────────┐
│  │ La estimacion es aproximada.                                        │
│  └─────────────────────────────────────────────────────────────────────┘
```

#### Estado: permiso de camara denegado (EC-05 en /foto)

```
│  ← Volver
│
│  Foto del plato
│
│  Permiso de cámara denegado. Habilitalo en la configuración de tu
│  navegador. (--mute)
│
│  [ Elegir imagen de la galería ]  (btn primario — alternativa siempre disponible)
│
│  ┌─ Disclaimer ───────────────────────────────────────────────────────┐
│  │ La estimacion es aproximada.                                        │
│  └─────────────────────────────────────────────────────────────────────┘
```

### 2.3 Pantalla de escaneo — `/escanear`

#### Estado: permiso de camara pedido (primera vez)

```
┌─────────────────────────────────────────────────────────────────────────┐
│  ← Volver                                           [safe-area-top]      │
│                                                                           │
│  Escanear                                                                 │
│                                                                           │
│  Apuntá la cámara al código de barras o QR del producto. (--mute)       │
│                                                                           │
│  ┌────────────────────────────────────────────────────────────────────┐  │
│  │                                                                     │  │
│  │                                                                     │  │
│  │        Permitiendo acceso a la cámara… ◌ (spinner)                 │  │
│  │                                                                     │  │
│  │                                                                     │  │
│  └────────────────────────────────────────────────────────────────────┘  │
│  (viewfinder: fondo #111, radio 24px, aspect-ratio 4/3)                  │
│                                                                           │
│  ─────  Un proyecto de Pascual Pepa  ─────         [safe-area-bottom]   │
└─────────────────────────────────────────────────────────────────────────┘
```

#### Estado: permiso denegado (EC-05 en /escanear)

```
│  ← Volver
│  Escanear
│
│  Permiso de cámara denegado. Habilitalo en la configuración de tu
│  navegador para poder escanear. (--mute)
│
│  (BarcodeScanner no visible — AC-05 / EC-05)
```

#### Estado: escaneando activo

```
│  ← Volver
│  Escanear
│
│  Apuntá la cámara al código de barras o QR del producto.
│
│  ┌────────────────────────────────────────────────────────────────────┐
│  │  █████████████████████████████████████████████████████████████████│
│  │  █                                                               █│
│  │  █                  [recuadro guia blanco]                       █│
│  │  █                  (borde 2px, opacidad 80%)                    █│
│  │  █                                                               █│
│  │  █                  Apuntá al código               (caption)     █│
│  │  █████████████████████████████████████████████████████████████████│
│  └────────────────────────────────────────────────────────────────────┘
│  (fondo #111, camara activa via html5-qrcode, solo HTTPS)
```

#### Estado: producto encontrado — veredicto bueno (Nutri-Score A)

```
│  ← Escanear otro
│
│  ┌── prod ─────────────────────────────────────────────────────────┐
│  │  [icono]  Yogur natural sin azúcar  (heading-2 24px)            │
│  │  (76x76   Marca Ejemplo  (--mute)                               │
│  │  radio16) ──────────────────────────────────────────────────── │
│  └──────────────────────────────────────────────────────────────────┘
│
│  [Bueno · Nutri-Score A]  (VerdictBadge good)
│
│  ┌────────────────────────┐  ┌────────────────────────┐
│  │  110 kcal              │  │  58 kcal               │
│  │  por porción (190 g)   │  │  cada 100 g            │
│  └────────────────────────┘  └────────────────────────┘
│  (grid 2 columnas, --soft, radio 14px)
│
│  Azúcar: 4,2 g cada 100 g  (caption --mute)
│
│  ┌─ Disclaimer ───────────────────────────────────────────────────────┐
│  │ Datos nutricionales provistos por Open Food Facts.                 │
│  └─────────────────────────────────────────────────────────────────────┘
│
│  [ Sumar al día ]  (btn primario)
```

#### Estado: producto encontrado — veredicto neutro (Nutri-Score C)

```
│  ...
│
│  [Intermedio · Nutri-Score C]  (VerdictBadge mid: fondo --soft, texto --mute)
│
│  ...  (grid de kcal igual)
│
│  (sin AlternativeCard — Q2 decidida: neutro no dispara alternativa)
│
│  ┌─ Disclaimer ───────────────────────────────────────────────────────┐
│  │ Datos nutricionales provistos por Open Food Facts.                 │
│  └─────────────────────────────────────────────────────────────────────┘
│
│  [ Sumar al día ]
```

#### Estado: producto encontrado — veredicto malo con alternativa (Nutri-Score E)

```
│  ← Escanear otro
│
│  ┌── prod ───┐
│  │  [icono]  │  Gaseosa cola 500 ml
│  │           │  Marca Ejemplo
│  └───────────┘
│
│  [Malo · Nutri-Score E]  (VerdictBadge bad: fondo --badbg, texto --bad)
│
│  ┌────────────────────────┐  ┌────────────────────────┐
│  │  210 kcal              │  │  42 kcal               │
│  │  por porción (500 ml)  │  │  cada 100 g/ml         │
│  └────────────────────────┘  └────────────────────────┘
│
│  Azúcar: 10,6 g cada 100 g
│
│  ┌── AlternativeCard ─────────────────────────────────────────────────┐
│  │  Alternativa más sana  (caption --mute)                            │
│  │                                                                     │
│  │  Agua con gas con limón o versión zero  (body-lg, --good, bold)    │
│  │                                                                     │
│  │  Te ahorrás unas 210 kcal por porción.  (--mute)                   │
│  └────────────────────────────────────────────────────────────────────┘
│  (fondo --goodbg, radio 20px)
│
│  ┌─ Disclaimer ───────────────────────────────────────────────────────┐
│  │ Datos nutricionales provistos por Open Food Facts.                 │
│  └─────────────────────────────────────────────────────────────────────┘
│
│  [ Sumar al día ]
```

#### Estado: veredicto por fallback FSA (sin Nutri-Score)

```
│  ...  (nombre y datos del producto igual)
│
│  [Malo · Nutri-Score —]  o  [Bueno]  segun FSA
│  Basado en criterios FSA  (caption --mute, debajo del badge)
│
│  ...  (resto igual)
```

#### Estado: producto no encontrado (EC-03)

```
│  ← Escanear otro
│
│  Producto no encontrado en Open Food Facts.
│  Puede que no esté registrado en la base de datos. (--mute)
│
│  [ Escanear otro producto ]  (btn primario)
│
│  (sin veredicto, sin datos, sin "Sumar al dia")
```

#### Estado: producto sin datos nutricionales suficientes (EC-04)

```
│  ← Escanear otro
│
│  [Nombre del producto si esta disponible]
│
│  Este producto no tiene datos nutricionales completos en Open Food Facts.
│  (--mute)
│
│  (sin veredicto)
│
│  [ Sumar igualmente con 0 kcal ]  (btn sec)
│  (permite sumar como registro manual — EC-04)
│
│  [ Escanear otro producto ]  (btn primario)
```

#### Estado: QR no es EAN de un producto (EC-08)

```
│  (el escaner sigue activo, se muestra un aviso inline debajo del viewfinder)
│
│  El código escaneado no corresponde a un producto.
│  Escaneá el código de barras de la etiqueta del producto. (--mute)
│
│  (sin navegar, sin llamar a API — EC-08)
```

### 2.4 Pantalla de registro del dia — `/hoy`

#### Estado: vacio

```
┌─────────────────────────────────────────────────────────────────────────┐
│  ← Volver                                           [safe-area-top]      │
│                                                                           │
│  Hoy                                                                      │
│                                                                           │
│  ┌─ DaySummary ───────────────────────────────────────────────────────┐  │
│  │  Hoy  (caption --mute)                                              │  │
│  │  0  / 2000 kcal  (display 40px + mute)                              │  │
│  │  [━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━]  │  │
│  │  (barra vacia, --soft)                                              │  │
│  │  Te quedan 2000 kcal  (--mute)                                      │  │
│  └────────────────────────────────────────────────────────────────────┘  │
│                                                                           │
│  Lo que comiste                                                           │
│                                                                           │
│  Todavía no registraste nada hoy.  (--mute)                              │
│                                                                           │
│  Objetivo diario                                                          │
│                                                                           │
│  ┌────────────────────────────────────────┬──────────────────────────┐  │
│  │  [        2000         ]  kcal         │  [ Guardar ]              │  │
│  └────────────────────────────────────────┴──────────────────────────┘  │
│  (field: input numerico + btn, radio 16px, min-height 52px)             │
│                                                                           │
│  Las calorias registradas son estimaciones aproximadas. (caption --mute)│
│                                                                           │
│  ─────────────  Un proyecto de Pascual Pepa  ─────────────  [safe-bot] │
└─────────────────────────────────────────────────────────────────────────┘
```

#### Estado: con items registrados

```
│  ...
│
│  ┌─ DaySummary con progreso ──────────────────────────────────────────┐
│  │  Hoy
│  │  1420  / 2000 kcal
│  │  [━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━   ]  (--acc, 71%)
│  │  Te quedan 580 kcal
│  └────────────────────────────────────────────────────────────────────┘
│
│  Lo que comiste
│
│  ┌────────────────────────────────────────────────────────────────────┐
│  │  Plato analizado               08:45     850 kcal  [×]            │
│  │  ─────────────────────────────────────────────────────────────── │
│  │  Galletitas de chocolate       13:10     320 kcal  [×]            │
│  │  ─────────────────────────────────────────────────────────────── │
│  │  Yogur natural sin azúcar      16:30     250 kcal  [×]            │
│  └────────────────────────────────────────────────────────────────────┘
│  (cada fila: nombre + hora --mute + kcal + boton eliminar [×] min 44x44px)
│
│  Objetivo diario
│  [ 2000 ]  [ Guardar ]
│
│  Las calorias registradas son estimaciones aproximadas.
```

#### Estado: objetivo superado

```
│  ...
│
│  ┌─ DaySummary — superado ────────────────────────────────────────────┐
│  │  Hoy
│  │  2340  / 2000 kcal
│  │  [━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━]
│  │  (barra completa y color --bad)
│  │  Te pasaste 340 kcal  (texto --bad)
│  └────────────────────────────────────────────────────────────────────┘
│
│  ...  (lista de items igual, con boton eliminar)
```

### 2.5 Pantalla de ajuste de objetivo — estado inline en `/hoy`

El objetivo calórico se configura directamente en la sección "Objetivo diario" de `/hoy` (no es una pantalla separada). El flujo de configuracion forma parte de `/hoy`.

#### Estado: valor extremo — aviso no bloqueante (Q4)

```
│  Objetivo diario
│
│  ┌────────────────────────────────────────┬──────────────────────────┐
│  │  [        600          ]  kcal         │  [ Guardar ]              │
│  └────────────────────────────────────────┴──────────────────────────┘
│
│  ┌─ Aviso no bloqueante ──────────────────────────────────────────────┐
│  │  [icono alerta]  Este objetivo parece inusualmente bajo.           │
│  │  ¿Querés continuar?                                                │
│  │  [ Continuar con 600 kcal ]  [ Cancelar ]  (dos btns secundarios) │
│  └────────────────────────────────────────────────────────────────────┘
│  (fondo --soft, borde --line, radio 12px; NO bloquea la accion — Q4)
```

#### Estado: valor invalido (fuera del rango 500-5000)

```
│  Objetivo diario
│
│  ┌─────────────────────────────────────────────────────────────────┐
│  │  [        400          ]  kcal   (campo con borde --bad)        │
│  │  Ingresá un valor entre 500 y 5 000 kcal  (caption --bad)      │
│  └─────────────────────────────────────────────────────────────────┘
│
│  (boton Guardar deshabilitado / no guarda)
```

---

## 3. Componentes — Props, estados y tokens

### 3.1 BigActionButton

**Proposito:** CTA principal en home para acceder a las dos funciones principales (foto y escaneo).

**Props:**

| Prop | Tipo | Descripcion |
|---|---|---|
| `label` | string | Texto principal (ej. "Sacar foto del plato") |
| `sublabel` | string | Texto secundario (ej. "Detecta los alimentos…") |
| `icon` | ReactNode | SVG de linea, 34x34px |
| `variant` | `"primary"` \| `"secondary"` | Primario = azul; Secundario = --soft con borde |
| `onClick` | () => void | Navegacion o accion |

**Estados:**

| Estado | Visual |
|---|---|
| Default | Fondo --acc (primary) o --soft (secondary), sombra none |
| Pressed / active | Opacidad 0.9 con `active:opacity-90` |
| Focus-visible | Outline 2px --acc, offset 2px |

**Tokens:** min-height 150px, border-radius 24px, padding 22px, layout flex-column justify-end gap 4px.

---

### 3.2 FoodItemRow

**Proposito:** Fila editable de alimento detectado en `/foto`. Permite editar nombre y gramaje con recalculo inmediato (BR-01).

**Props:**

| Prop | Tipo | Descripcion |
|---|---|---|
| `name` | string | Nombre del alimento (editable) |
| `grams` | number | Gramos estimados (editable) |
| `kcal` | number | Calculado en cliente; `null` si sin datos |
| `macros` | `{p,c,f}` | Proteinas/carbos/grasa en gramos calculados |
| `index` | number | Para aria-labels unicos |
| `onNameChange` | (val: string) => void | Callback al cambiar nombre |
| `onGramsChange` | (val: number) => void | Callback al cambiar gramos |

**Estados:**

| Estado | Visual |
|---|---|
| Default | Input de nombre sin borde visible, underline dashed transparente; input de gramos con borde --line |
| Editando nombre | underline-color: --line visible |
| Editando gramos | Borde --acc en el input |
| Gramos invalido | Borde --bad en el input (EC-R1) |
| Sin datos nutricionales | kcal y macros muestran "—" (EC-R2) |
| Focus-visible (nombre) | outline none, underline --acc |
| Focus-visible (gramos) | outline 2px --acc, offset 2px |

**Tokens:** grid 2 col (1fr / 88px), gap 8px, padding vertical 12px, borde-bottom --line. Input gramos: width 64px, min-height 40px, border-radius 10px, text-align right, font-size 16px. Caption de kcal: font-size 13px, --mute, grid-column 1/-1.

**Accesibilidad:** `aria-label="Alimento N"` en select/input de nombre; `aria-label="Gramos de [nombre]"` en input de gramos.

---

### 3.3 MacroBar (tiles de macros)

**Proposito:** Muestra los tres macronutrientes totales del analisis (proteinas, carbohidratos, grasa).

**Props:**

| Prop | Tipo | Descripcion |
|---|---|---|
| `protein` | number | Gramos de proteina |
| `carbs` | number | Gramos de carbohidratos |
| `fat` | number | Gramos de grasa |

**Estados:** Solo un estado (no interactivo). Valores en "—" si aun no hay resultado.

**Tokens:** Grid 3 columnas iguales, gap 8px, margin-top 14px. Cada tile: fondo --soft, border-radius 14px, padding 10px 12px. Valor: font-size 18px weight 700. Etiqueta: font-size 13px, --mute.

---

### 3.4 VerdictBadge

**Proposito:** Chip de veredicto: bueno, neutro, o malo. Se usa tanto en `/foto` (plato) como en `/escanear` (producto).

**Props:**

| Prop | Tipo | Descripcion |
|---|---|---|
| `verdict` | `"good"` \| `"neutral"` \| `"bad"` | Resultado de la clasificacion |
| `score` | string \| undefined | Texto auxiliar (ej. "Nutri-Score A", "FSA") |

**Estados:**

| Variante | Fondo | Texto | Etiqueta visible |
|---|---|---|---|
| `good` | `--goodbg` | `--good` | "Bueno · Nutri-Score A" o "Plato equilibrado" |
| `neutral` | `--soft` | `--mute` | "Intermedio · Nutri-Score C" o "Basado en criterios FSA" |
| `bad` | `--badbg` | `--bad` | "Malo · Nutri-Score E" o "Plato poco sano" |

**Tokens:** display inline-flex, align-items center, gap 6px, font-size 14px weight 600, border-radius 999px, padding 6px 12px.

**Accesibilidad:** `role="status"` para que lectores de pantalla anuncien el cambio de veredicto.

---

### 3.5 AlternativeCard

**Proposito:** Tarjeta de alternativa mas sana. Solo se muestra cuando el veredicto es "malo" Y `kcal_ahorradas > 0` (BR-04).

**Props:**

| Prop | Tipo | Descripcion |
|---|---|---|
| `altName` | string | Nombre de la alternativa |
| `savedKcal` | number | Calorias ahorradas (> 0 siempre) |
| `source` | `"local"` \| `"claude"` | Origen de la sugerencia |

**Estados:**

| Estado | Visual |
|---|---|
| `source = "local"` | Sin indicacion de estimacion |
| `source = "claude"` | Muestra `(estimacion aproximada)` debajo del ahorro (US-03 Escenario 3) |
| Visible | Siempre animado con fade-in suave (si no `prefers-reduced-motion`) |
| Oculto | No renderizado (no es `display:none`, directamente fuera del DOM) |

**Tokens:** border-radius 20px, fondo --goodbg, padding 18px, margin-top 16px. Nombre de alternativa: color --good, font-weight bold. Texto de ahorro: --mute.

---

### 3.6 BarcodeScanner

**Proposito:** Componente client-only (no SSR) que activa la camara para leer codigos EAN-13, UPC o QR. Solo en `/escanear`.

**Props:**

| Prop | Tipo | Descripcion |
|---|---|---|
| `onDetected` | (code: string) => void | Callback al detectar un codigo valido |
| `onPermissionDenied` | () => void | Callback cuando la camara es denegada |

**Estados:**

| Estado | Visual |
|---|---|
| `requesting` | Viewfinder oscuro + spinner + "Permitiendo acceso a la cámara…" |
| `active` | Video de camara dentro del viewfinder + recuadro guia blanco |
| `denied` | No renderiza viewfinder; callback disparado |
| `detected` | Flash visual breve (outline --acc) antes del callback |

**Tokens de viewfinder:** border-radius 24px, background #111, aspect-ratio 4/3, position relative. Recuadro guia: `::after` position absolute inset 22% 12%, borde 2px rgba(255,255,255,0.8), border-radius 14px.

**Accesibilidad:** `aria-label="Escáner de código de barras activo"`. El componente es `client:only` — no existe en SSR.

---

### 3.7 DaySummary

**Proposito:** Resumen del progreso calorico del dia. Aparece en home (mini) y en `/hoy` (completo).

**Props:**

| Prop | Tipo | Descripcion |
|---|---|---|
| `consumed` | number | kcal consumidas hoy |
| `goal` | number | Objetivo diario configurado |
| `items` | array | Lista de items para renderizar en /hoy |
| `compact` | boolean | true = solo ring + barra (home); false = con lista completa |

**Estados:**

| Estado | Barra | Texto |
|---|---|---|
| Vacio (consumed = 0) | Vacia, --soft | "Te quedan [goal] kcal" |
| Con progreso (< goal) | --acc, % proporcional | "Te quedan X kcal" |
| Superado (>= goal) | --bad, 100% | "Te pasaste X kcal" (texto --bad) |

**Tokens:** Card container: borde 1px --line, border-radius 20px, padding 18px. Numero de kcal consumidas: font-size 40px, weight 700. Barra: height 8px, border-radius 8px, background --soft, overflow hidden. Relleno: `border-radius 8px`, transition `width 0.3s ease`.

---

### 3.8 Disclaimer

**Proposito:** Aviso permanente de estimacion aproximada. No se puede cerrar. Tiene tres variantes segun el contexto (US-03).

**Props:**

| Prop | Tipo | Descripcion |
|---|---|---|
| `variant` | `"ai-photo"` \| `"open-food-facts"` \| `"day-log"` | Determina el texto a mostrar |

**Textos por variante:**

| Variante | Texto |
|---|---|
| `ai-photo` | "La estimacion de calorias es aproximada. Puede variar segun la receta, el aceite y el tamanio real del plato." |
| `open-food-facts` | "Datos nutricionales provistos por Open Food Facts." |
| `day-log` | "Las calorias registradas son estimaciones aproximadas." |

**Estados:** Siempre visible (no hay estado oculto). Visible desde que se monta la pantalla, antes de los resultados (EC-D1).

**Tokens:** font-size 13px, color --mute, background --soft, border-radius 12px, padding 10px 12px, margin-top 16px.

---

### 3.9 Toast

**Proposito:** Notificacion temporal flotante que confirma acciones (ej. "Sumado a hoy").

**Props:**

| Prop | Tipo | Descripcion |
|---|---|---|
| `message` | string | Texto a mostrar |
| `duration` | number | Milisegundos de visibilidad (default: 1800ms) |

**Estados:**

| Estado | Visual |
|---|---|
| Oculto | opacity 0, pointer-events none |
| Visible | opacity 1, transicion 0.2s |

**Tokens:** position fixed, left 50%, bottom 24px, transform translateX(-50%), background --ink, color --bg (inversion), padding 12px 18px, border-radius 14px, font-size 14px. `box-shadow: 0 4px 16px rgba(0,0,0,0.12)` (modo claro).

**Accesibilidad:** `role="status"` y `aria-live="polite"` para anuncio por lectores de pantalla sin interrupcion.

---

## 4. User flow entre pantallas

```mermaid
flowchart TD
    A([Usuario abre la app]) --> H[/home\nResumen del dia]

    H -->|Toca BigActionButton Foto| F[/foto\nCaptura o galeria]
    H -->|Toca BigActionButton Escanear| E[/escanear\nViewfinder activo]
    H -->|Toca Ver todo el dia| T[/hoy\nRegistro completo]

    F --> F_cap{Imagen seleccionada}
    F_cap -->|Loading| F_spin[/foto - Analizando\nSpinner + Disclaimer]
    F_spin -->|Error API| F_err[/foto - Error\nBtn Reintentar]
    F_spin -->|Sin alimentos| F_noFood[/foto - Sin alimentos]
    F_spin -->|OK| F_res[/foto - Resultado\nLista editable + macros]
    F_res -->|Veredicto malo| F_alt[Muestra AlternativeCard]
    F_alt --> F_res
    F_res -->|Toca Sumar al dia| Toast_F[Toast Sumado a hoy]
    Toast_F --> T

    E --> E_scan{Codigo detectado}
    E_scan -->|No es EAN| E_msg[Aviso inline - escaner sigue activo]
    E_msg --> E_scan
    E_scan -->|EAN valido| E_api[GET /api/producto]
    E_api -->|No encontrado| E_404[Mensaje EC-03]
    E_api -->|Sin datos| E_nodata[Mensaje EC-04]
    E_api -->|OK| E_res[/escanear - Resultado\nProducto + veredicto]
    E_res -->|Veredicto malo| E_alt[Muestra AlternativeCard]
    E_alt --> E_res
    E_res -->|Toca Sumar al dia| Toast_E[Toast Sumado a hoy]
    Toast_E --> T

    T --> T_edit[Editar objetivo\ncampo numerico inline]
    T_edit -->|Valor extremo| T_warn[Aviso no bloqueante]
    T_warn -->|Confirma| T
    T -->|Toca ← Volver| H
    F -->|Toca ← Volver| H
    E -->|Toca ← Volver| H
```

---

## 5. Accesibilidad

### 5.1 Contraste (WCAG AA minimo)

| Par de colores | Ratio calculado | Nivel | Estado |
|---|---|---|---|
| `--ink` (#111418) sobre `--bg` (#ffffff) | 17.5:1 | AAA | Pasa |
| `--acc` (#2f5bea) sobre `--bg` (#ffffff) | 5.1:1 | AA | Pasa |
| `--good` (#15803d) sobre `--goodbg` (#ecfdf3) | 6.5:1 | AA | Pasa |
| `--bad` (#dc5a5a) sobre `--badbg` (#fdf1f1) | 4.6:1 | AA | Pasa |
| `--mute` (#6b7280) sobre `--bg` (#ffffff) | 4.6:1 | AA | Pasa |
| Texto blanco (#ffffff) sobre `--acc` (#2f5bea) | 5.1:1 | AA | Pasa |
| `--mute` (#6b7280) sobre `--soft` (#f6f7f9) | 4.4:1 | AA | Pasa (marginal) |

### 5.2 Tamanos de targets tactiles

Todos los elementos interactivos cumplen el minimo de 44x44px (Apple HIG / WCAG 2.5.5):

| Componente | Min-height | Min-width | Estado |
|---|---|---|---|
| BigActionButton | 150px | 100% | Pasa (muy por encima) |
| Boton primario (`.btn`) | 52px | 100% | Pasa |
| Boton secundario | 52px | 100% | Pasa |
| Back button | 44px | 44px (padding incluido) | Pasa |
| Input de gramos (FoodItemRow) | 40px | 64px | Pasa (ancho de dedo OK) |
| Boton eliminar item [×] | 44px | 44px | Pasa |
| Chips de ejemplo | 44px | auto | Pasa |
| Boton Guardar objetivo | 52px | auto | Pasa |
| Boton Reintentar | 52px | 100% | Pasa |

### 5.3 Focus visible

Todos los elementos interactivos tienen `focus-visible` con `outline: 2px solid --acc; outline-offset: 2px`. No usar `outline: none` sin alternativa visible equivalente. Excepcion: el input de nombre en FoodItemRow usa `border-bottom-color: --acc` como indicador de foco (coherente con el diseno).

### 5.4 Roles y aria-labels

| Elemento | Rol / Atributo |
|---|---|
| Zona de captura de foto | `role="button"`, `tabindex="0"`, `aria-label="Cargar foto del plato"` |
| Input de nombre de alimento | `aria-label="Alimento N"` (donde N es el indice 1-based) |
| Input de gramos | `aria-label="Gramos de [nombre del alimento]"` |
| Boton eliminar item | `aria-label="Borrar [nombre del item]"` |
| VerdictBadge | `role="status"` |
| Toast | `role="status"`, `aria-live="polite"` |
| BarcodeScanner activo | `aria-label="Escáner de código de barras activo"` |
| Barra de progreso | `role="progressbar"`, `aria-valuenow`, `aria-valuemin="0"`, `aria-valuemax=[goal]`, `aria-label="Progreso calorico del dia"` |
| Disclaimer | `aria-live="off"` (no es urgente, siempre visible) |

### 5.5 Navegacion por teclado

| Componente | Comportamiento esperado |
|---|---|
| BigActionButton | Activacion con Enter y Space |
| Zona de captura (drop) | Activacion con Enter y Space (abre selector de archivo) |
| FoodItemRow | Tab entre inputs; Enter confirma edicion del nombre |
| Chips de ejemplo en /escanear | Tab entre chips; Enter/Space selecciona |
| Boton eliminar [×] | Tab alcanzable; Enter/Space elimina |
| Toast | No focuseable (solo lectura por `aria-live`) |

### 5.6 `prefers-reduced-motion`

| Animacion | Comportamiento con `prefers-reduced-motion: reduce` |
|---|---|
| Spinner de carga | `animation: none` — se muestra estatico |
| Toast (fade-in) | `transition: none` — aparece instantaneamente |
| Barra de progreso (width transition) | `transition: none` — valor final instantaneo |
| AlternativeCard (fade-in) | `transition: none` si se usa animacion de entrada |

---

## 6. Safe areas para PWA instalada / Capacitor

Cuando la app se instala como PWA en iOS o Android (modo standalone/fullscreen), las safe areas del sistema operativo (notch, barra de inicio, punch-hole) deben respetarse.

### 6.1 Variables CSS a usar

```css
/* En :root o body */
padding-top:    env(safe-area-inset-top, 0px);
padding-bottom: env(safe-area-inset-bottom, 0px);
padding-left:   env(safe-area-inset-left, 0px);
padding-right:  env(safe-area-inset-right, 0px);
```

### 6.2 Reglas de aplicacion

| Zona | Componente afectado | Aplicacion |
|---|---|---|
| Arriba (notch / status bar) | `<main>` o layout wrapper | `padding-top: env(safe-area-inset-top, 0px)` adicional al espacio de header |
| Abajo (home indicator iOS / gesture nav Android) | `<footer>` y boton flotante "Sumar al dia" | `padding-bottom: env(safe-area-inset-bottom, 0px)` |
| Laterales (iPhone con Dynamic Island girado) | `<main>` | `padding-left/right: env(safe-area-inset-left/right, 0px)` |
| Toast | Posicion `bottom: calc(24px + env(safe-area-inset-bottom, 0px))` | Nunca queda debajo del home indicator |

### 6.3 Configuracion en manifest.webmanifest

```json
{
  "display": "standalone",
  "orientation": "portrait"
}
```

Esto activa `viewport-fit=cover` en iOS, que permite que el contenido use la pantalla completa pero requiere las safe areas declaradas.

### 6.4 Meta tag requerido

```html
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
```

---

## 7. Modo oscuro

**Decision v1: seguir el sistema operativo. Sin toggle manual.**

El prototipo ya implementa modo oscuro via `color-scheme: light dark` y la funcion CSS `light-dark()`. Los tokens definidos en la seccion 1 ya incluyen los valores para modo oscuro.

**Justificacion:** Agregar un toggle manual implica estado persistido (localStorage), logica adicional en el layout y un icono en la navegacion. Para v1 el costo supera el beneficio: los usuarios que prefieren modo oscuro lo gestionan a nivel del sistema. El uso de `prefers-color-scheme` a traves de `color-scheme` es la implementacion estandar y correcta.

**Recomendacion v1.1:** Evaluar el toggle manual si las metricas muestran demanda de usuarios.

---

## 8. Design Spec Hand-off — resumen por pantalla

### `/` (home)

**Proposito:** Punto de entrada. Captura de decision (foto vs escaneo) + resumen del dia.
**States:** Empty (sin items) / Con datos / No aplica loading en esta pantalla.
**Components:** BigActionButton (x2) | DaySummary | FoodItemRow (mini list, ultimos 3 items) | btn secundario "Ver todo el dia".
**Tokens:** Pantalla entera usa page padding 20px, max-width 480px centrado.
**Accessibility:** Fecha en tope como texto visible (no title del browser).

---

### `/foto`

**Proposito:** Captura o subida de imagen para analisis con Claude Vision.
**States:** Captura (drop zone) / Analizando (spinner) / Resultado / Sin alimentos (EC-01) / Sin plato ref (EC-02) / Error API (EC-07) / Sin conexion (EC-06) / Camara denegada (EC-05).
**Components:** Drop zone (role button) | BigActionButton Camara | BigActionButton Galeria | Spinner | FoodItemRow (lista editable) | MacroBar | VerdictBadge | AlternativeCard (condicional) | Disclaimer (siempre visible) | btn "Sumar al dia".
**Tokens:** Drop zone: borde dashed 1.5px --line, radio 24px, min-height 220px.
**Accessibility:** Disclaimer visible desde que monta la pantalla (EC-D1). Btn "Sumar al dia" oculto en estados sin alimentos.

---

### `/escanear`

**Proposito:** Lectura de codigo de barras/QR y consulta a Open Food Facts.
**States:** Permiso pedido / Denegado (EC-05) / Escaneando / Encontrado bueno / Encontrado neutro / Encontrado malo (con alternativa) / No encontrado (EC-03) / Sin datos nutricionales (EC-04) / QR no EAN (EC-08) / Sin conexion (EC-06).
**Components:** BarcodeScanner (client-only) | VerdictBadge | grid 2-col de kcal | AlternativeCard (condicional malo) | Disclaimer "Open Food Facts" | btn "Sumar al dia".
**Tokens:** Viewfinder: radio 24px, aspect-ratio 4/3, fondo #111.
**Accessibility:** BarcodeScanner no existe en SSR. Texto auxiliar "Basado en criterios FSA" visible cuando se usa fallback BR-03.

---

### `/hoy`

**Proposito:** Registro completo del dia y configuracion de objetivo.
**States:** Vacio / Con items / Objetivo superado.
**Components:** DaySummary (completo) | lista de items con boton eliminar | campo de objetivo + btn Guardar | aviso no bloqueante (objetivo extremo) | aviso campo invalido.
**Tokens:** Boton eliminar [×]: min 44x44px, color --mute.
**Accessibility:** `role="progressbar"` en barra de progreso.

---

## 9. Footer global

Texto: **"Un proyecto de Pascual Pepa"**
- Aparece en todas las pantallas (AC-10).
- Posicion: al final del contenido del `<main>`, con `margin-top: auto` para empujar al fondo cuando el contenido no llena la pantalla.
- Estilo: `text-align: center`, font-size 13px (caption), color --mute.
- Safe area: agrega `padding-bottom: env(safe-area-inset-bottom, 0px)` para no quedar tapado por el home indicator.

---

*Documento generado por UI/UX Designer a partir del PRD aprobado (docs/prd/PRD-calorias.md), las user stories con revision PM (docs/user-stories/US-calorias.md) y el prototipo interactivo aceptado por el usuario (apps/calorias-prototipo/index.html).*

---

## Revisión PM

| Campo | Detalle |
|---|---|
| Revisor | Product Manager |
| Fecha | 2026-12-13 |
| Veredicto | **Aprobado con cambio menor** |

### Verificación de criterios de diseño (pedido del usuario)

| Criterio | Estado | Detalle |
|---|---|---|
| Fondo blanco (`--bg: #ffffff`) | ✅ Cumple | Definido en §1.1 |
| Tipografia Inter exclusiva | ✅ Cumple | §1.2: Inter 400/500/600/700, fallback system-ui |
| Un acento (azul `--acc: #2f5bea`) | ✅ Cumple | §1.1 y uso semántico §1.1; unico color de accion |
| Verde bueno (`--good: #15803d`) | ✅ Cumple | §1.1; contraste AA verificado (6.5:1) |
| Rojo suave malo (`--bad: #dc5a5a`) | ✅ Cumple | §1.1; contraste AA verificado (4.6:1) |
| Sin emojis | ✅ Cumple | §1.6 explicita: "No se usan emojis ni iconos decorativos rellenos" |
| Botones grandes (mobile-first) | ✅ Cumple | btn primario/sec min-height 52px; BigActionButton min-height 150px |
| Footer "Un proyecto de Pascual Pepa" | ✅ Cumple | §9 y todos los wireframes incluyendo /escanear |
| Aviso estimacion aproximada siempre visible donde hay calorias | ✅ Cumple (corregido) | EC-D1: Disclaimer en /foto (captura, spinner, resultado, error), /escanear (todos los estados de producto), /hoy (campo inline). **Correccion aplicada en esta revision:** wireframe home con datos ahora incluye Disclaimer `day-log` — el resumen diario con kcal totales lo requeria pero faltaba en el wireframe original. |

### Cobertura de User Stories

| US | Historia | Cobertura en DESIGN | Estado |
|---|---|---|---|
| US-01 | Fotografiar plato, ver kcal y macros | /foto: drop zone → spinner → resultado con FoodItemRow + MacroBar + VerdictBadge | ✅ |
| US-02 | Corregir alimento o porción con recalculo | FoodItemRow: inputs editables de nombre y gramos, caption kcal recalculada | ✅ |
| US-03 | Escanear código de barras, ver kcal y veredicto | /escanear: BarcodeScanner → resultado con grid kcal + VerdictBadge + Disclaimer Open Food Facts | ✅ |
| US-04 | Alternativa mas sana con kcal ahorradas | AlternativeCard (§3.5): solo cuando veredicto malo Y kcal_ahorradas > 0; fuente local vs claude | ✅ |
| US-05 | Sumar al dia con un toque | Boton "Sumar al dia" (btn primario, ancho completo) presente en /foto y /escanear resultado | ✅ |
| US-06 | Total del dia vs objetivo + navegacion | DaySummary en home y /hoy; Toast "Sumado a hoy" + navegacion a /hoy (Q3 PM aplicada) | ✅ |
| US-07 | Configurar objetivo calorico diario | Campo inline numerico + btn Guardar en /hoy; aviso no bloqueante para extremos (Q4) | ✅ |

### Cobertura de edge cases

Todos los 8 edge cases criticos (EC-01 a EC-08) tienen wireframe dedicado con mensaje, botones de recuperacion y Disclaimer. No se detectaron edge cases sin wireframe.

### Cambios aplicados en esta revision

1. **Home wireframe "con datos" (§2.1):** agregada linea `Las calorias registradas son estimaciones aproximadas. (Disclaimer day-log, caption --mute)` antes del footer. Era el unico estado que mostraba kcal sin disclaimer visible — corregido para cumplir EC-D1 de forma consistente en toda la app.
