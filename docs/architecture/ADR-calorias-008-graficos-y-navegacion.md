# ADR-008 — Gráficos semanales con SVG propio + navegación por tabs

## Metadatos

| Campo | Detalle |
|---|---|
| ID | ADR-calorias-008 |
| Título | SVG propio para gráficos (no Recharts) + navegación principal por tabs inferiores |
| Autor | CTO |
| Fecha | 2026-12-13 |
| PRD de referencia | docs/prd/PRD-calorias.md (en actualización por PM — scope ampliado 2026-12-13) |
| Design de referencia | docs/design/DESIGN-calorias.md |
| User Stories afectadas | US nueva (gráficos semanales), US de navegación principal |
| Versión | 1.0 |

## Estado

**Accepted** — paso 2.1 del plan PLAN-calorias-2026-12-13.

## Contexto

Scope ampliado pide:

1. **Gráficos semanales:** barras de kcal y agua por día (7 barras × 2 series). Nada más complejo — no se piden líneas, pies, áreas, interacciones avanzadas.
2. **Look "más pro":** navegación principal por tabs (tipo celular nativo: Inicio / Historial / Asistente / Perfil). Reemplaza el flujo lineal actual.

## Opciones consideradas — Gráficos

### Opción A — Recharts (v3.11.x)

- **Pros:** API declarativa React; muchos ejemplos.
- **Contras:** ~95 KB gzip (+ dependencia de D3); overkill para dos gráficos de barras simples; añade ~40 % al bundle inicial si no se hace dynamic import.

### Opción B — `visx` / `@visx/*`

- **Pros:** más modular, se puede cargar solo lo que se usa.
- **Contras:** aún requiere instalar varios paquetes; curva de aprendizaje; igual que Recharts, trae D3 como dependencia.

### Opción C — SVG propio (~60 líneas de JSX)

- **Pros:** cero dependencia; 100 % control de estilos (tokens de DESIGN); accesibilidad fácil de controlar; bundle intacto; animaciones con CSS transitions.
- **Contras:** escribirlo nosotros; no reutilizable automáticamente si el scope crece (líneas, áreas). Pero el scope solo pide barras.

### Decisión — Gráficos

**Elegida: Opción C — SVG propio.**

Dos componentes dedicados:

```
components/charts/
├── BarChartKcal.tsx    ← 7 barras horizontales o verticales, color por cumplimiento vs objetivo
└── BarChartAgua.tsx    ← 7 barras, color por cumplimiento vs objetivo_agua
```

**Especificaciones:**

- **ViewBox fijo** (ej. `0 0 350 180`) para responsividad; width 100 % del contenedor, altura proporcional.
- **Escala Y lineal manual:** `altura_barra = (valor / max) × (altura_util - margen_superior)`.
- **Color por barra:**
  - Dentro del objetivo (± 10 %): `--good`.
  - Por debajo del objetivo significativo (< 70 %): `--mute`.
  - Por encima del objetivo (> 110 %): `--bad`.
- **Accesibilidad:**
  - `<title>` por barra con texto screen-reader (ej. "Lunes: 1 850 kcal, objetivo 2 000 kcal").
  - `role="img"` en el `<svg>` + `aria-label` general ("Gráfico de calorías de la última semana").
- **Interacción mínima:**
  - Hover/touch en barra → tooltip simple (div absoluto) con valor exacto.
  - Tap en barra → scroll al detalle del día (en el componente padre).
- **Animación:**
  - `transition: height 0.4s ease-out` CSS. No requerir librería de animación.

**Si en v1.2 el scope añade line charts / múltiples series:** re-evaluar Recharts (ADR nuevo).

## Opciones consideradas — Navegación

### Opción D — Links en pantalla de inicio (status quo del prototipo actual)

- **Pros:** más simple.
- **Contras:** no es el "look pro"; no acompaña la mano del pulgar en el celu.

### Opción E — Tab bar inferior (iOS-like) con 4 tabs

- **Pros:** patrón nativo que el usuario conoce; thumb-reachable; da identidad "pro"; cada tab es una `app/(tabs)/<nombre>/page.tsx`.
- **Contras:** requiere layout nuevo; limita a 4-5 tabs máximo (ya es nuestro caso); el flujo "Foto" y "Escanear" dejan de ser tabs y pasan a ser **FAB** (Floating Action Button) o botones grandes dentro de la tab Inicio.

### Decisión — Navegación

**Elegida: Opción E — Tab bar inferior.**

**Estructura de rutas:**

```
app/
├── (tabs)/
│   ├── layout.tsx              ← layout con TabBar inferior sticky
│   ├── page.tsx                ← Inicio (resumen del día + CTAs Foto/Escanear/Agua)
│   ├── historial/page.tsx     ← Gráficos semanales + historial de días
│   ├── asistente/page.tsx     ← Resumen diario/semanal (ADR-006)
│   └── perfil/page.tsx        ← Perfil + objetivos + borrar datos
├── foto/page.tsx               ← ruta modal/full-screen, SIN TabBar visible
├── escanear/page.tsx           ← idem
├── onboarding/page.tsx         ← solo primera vez, redirige al completarse
└── api/...
```

**Especificaciones del TabBar:**

- **4 tabs:** Inicio / Historial / Asistente / Perfil.
- Ícono + label corto debajo (usar íconos SVG inline o `lucide-react` — Junior Dev elige en implementación).
- Alto 56 px (iOS HIG), fondo `--bg`, borde superior `--line`.
- Tab activa: ícono + label en `--acc`; inactivas: `--mute`.
- `safe-area-inset-bottom` respetado (iOS notched devices) con `padding-bottom: env(safe-area-inset-bottom)`.
- Oculto en las rutas full-screen (`/foto`, `/escanear`, `/onboarding`).

**Primer load:**

- Si el usuario no completó onboarding → redirect server-side a `/onboarding` desde `app/(tabs)/layout.tsx`.
- Al completar onboarding → `router.replace('/')` (tab Inicio).

## Consecuencias

### Positivas

- Bundle intacto (SVG propio vs +95 KB de Recharts).
- Navegación móvil-first alineada con el look pro.
- Rutas quedan claras y separadas (tabs vs full-screen modales).
- Accesibilidad explícita en los gráficos (muchas librerías de charts son débiles en a11y).

### Negativas / trade-offs

- SVG propio requiere mantenimiento si el scope crece (líneas, áreas); documentado como v1.2 trigger para re-evaluar Recharts.
- Cambio de IA del layout: hay que refactorizar `app/layout.tsx` existente para el route group `(tabs)`.
- Junior Developer necesita cuidado con el refactor de rutas; Tech Lead valida en TDD que el route group no rompa SSR.

### Riesgos residuales

| Riesgo | Mitigación |
|---|---|
| Gráfico se ve mal en pantallas muy angostas (< 320 px) | ViewBox + font-size min; QA valida en paso 4.2 |
| TabBar tapa contenido en scroll | `padding-bottom` en todas las pages dentro de `(tabs)` igual al alto de la TabBar |
| Rendering de `BarChart` con 0 datos | Fallback UI "Todavía no hay datos de la semana" cuando `max === 0` |

## Responsable de implementación

- **Senior Developer** — paso 3.1: `app/(tabs)/layout.tsx` con TabBar, redirect de onboarding, shell de rutas.
- **Junior Developer** — paso 3.2: `components/charts/BarChartKcal.tsx`, `components/charts/BarChartAgua.tsx`, pantallas de las tabs (Historial, Asistente, Perfil).
- **UX/UI Reviewer** — paso 4.2: validar look pro + legibilidad de gráficos en 375 px.

## Revisión posterior

- Paso 4.2: UX/UI Reviewer verifica gráficos con datos reales + TabBar sin conflictos de safe-area.
- v1.2: si el PM quiere agregar gráficos de tendencia mensual → ADR nuevo re-evaluando Recharts.

## Firma

- CTO — 2026-12-13
