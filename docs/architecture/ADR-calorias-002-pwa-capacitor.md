# ADR-002 — PWA primero + Capacitor preparado para build nativo

## Metadatos

| Campo | Detalle |
|---|---|
| ID | ADR-calorias-002 |
| Título | PWA primero con service worker propio + preparación para Capacitor |
| Autor | CTO |
| Fecha | 2026-12-13 |
| PRD de referencia | docs/prd/PRD-calorias.md |
| User Stories afectadas | US-01, US-04, US-06, US-07, US-08 (todas — distribución) |
| Versión | 1.0 |

## Estado

**Accepted** — paso 2.1 del plan PLAN-calorias-2026-12-13.

## Contexto

El PRD exige dos cosas que conviven:

1. **v1 se entrega como PWA instalable** (AC-07): `manifest.webmanifest` + service worker + íconos en 192/512 px.
2. **Preparada para envolverse con Capacitor** posteriormente para publicar en App Store / Google Play (non-goal de v1 pero la estructura no puede obstaculizarlo — R5 de RESOURCE).

La app usa rutas `/api/*` que son Route Handlers de Next.js con lógica de servidor (ADR-001). Esto genera tensión:

- **Vercel / Node server:** las rutas `/api` funcionan server-side. Perfecto para la PWA servida desde Vercel.
- **Capacitor:** empaqueta assets estáticos en un bundle nativo (iOS/Android). Capacitor **no ejecuta** las rutas `/api` localmente — necesita apuntar a un servidor remoto donde esas rutas estén desplegadas.

Hay que decidir: ¿cómo convivir con las rutas `/api` cuando se hace el build nativo? ¿Cómo estructurar el service worker para no caché llamadas a la API? ¿Qué variables de entorno diferencian los dos targets?

## Opciones consideradas

### Opción A — Solo PWA, Capacitor queda fuera totalmente

- **Pros:** proyecto más simple; un solo `next build`; una sola configuración de deploy.
- **Contras:** incumple el requisito del PRD de dejarlo "preparado para Capacitor"; si en v1.1 queremos publicar en stores, habrá que refactorizar la estructura y posiblemente separar el repo.

### Opción B — Un único build que sirve para los dos (Next.js full + Capacitor usa el host desplegado)

- **Pros:** un solo build.
- **Contras:** Capacitor necesita assets estáticos locales; no puede "envolver" un server Next.js corriendo; forzaríamos a Capacitor a cargar todo desde la red (defeating the purpose del app nativa). Mala UX offline.

### Opción C — Dos builds con mismo código: `next build` para la web (Node/Vercel) + `next build` con `output: 'export'` para Capacitor, apuntando a `NEXT_PUBLIC_API_BASE` remoto

- **Pros:** la UI es exactamente la misma; comparte código 100 %; Capacitor empaqueta assets estáticos y las llamadas a `/api/*` se reescriben a `${NEXT_PUBLIC_API_BASE}/api/*` que apunta al deploy web (Vercel). Separa artifacts y despliegues; permite v1 solo PWA sin bloquear el camino de Capacitor.
- **Contras:** `output: 'export'` **no permite** Route Handlers dinámicos en el build estático — hay que excluir físicamente `app/api/` del export. Dos scripts de build en `package.json`. Dos lógicas de deploy.

### Opción D — Separar por completo: UI estática (frontend) + API en un repo aparte

- **Pros:** separación ideológicamente limpia.
- **Contras:** complejidad operativa alta; dos deploys desde el día 1; duplica tipos compartidos; non-goal del PRD (sin backend propio más allá de las rutas `/api`).

## Decisión

**Elegida: Opción C — Dos builds del mismo código base.**

### Arquitectura

```
apps/calorias/
├── app/
│   ├── (shell)/           ← pantallas: layout, page, foto, escanear, hoy
│   ├── api/
│   │   ├── analizar-plato/route.ts
│   │   └── producto/[codigo]/route.ts
├── public/
│   ├── manifest.webmanifest
│   ├── sw.js              ← service worker PROPIO (no next-pwa)
│   └── icons/
├── next.config.ts         ← base (web Vercel, incluye /api)
├── next.config.static.mjs ← export estático (Capacitor, excluye /api)
├── capacitor.config.ts
└── package.json
```

### Scripts de build en `package.json`

```json
{
  "scripts": {
    "build": "next build",
    "build:static": "NEXT_BUILD_TARGET=static next build && next-export-exclude-api",
    "build:capacitor": "npm run build:static && cap sync"
  }
}
```

### 1. PWA — service worker propio (no `next-pwa`)

Razones para implementarlo a mano en `public/sw.js`:
- `next-pwa` tiene mantenimiento inestable y acopla el service worker al pipeline de Webpack/Turbopack.
- Nuestras reglas de caché son simples y específicas (3 reglas); escribirlas a mano es más auditable.

**Estrategias:**

| Recurso | Estrategia | Justificación |
|---|---|---|
| `/` + shell (HTML, JS, CSS, íconos, manifest) | `stale-while-revalidate` | Permite abrir la app offline con última versión conocida, actualiza en background |
| `/api/*` | **Network only** (nunca cachear) | AC-08 — jamás servir respuestas cacheadas que podrían filtrar datos; además son dinámicas por naturaleza |
| Open Food Facts imágenes (si se usan directas) | `cache-first` con TTL 7 días | No cambian; reducen ancho de banda |
| `/foto`, `/escanear`, `/hoy` (páginas) | `stale-while-revalidate` | Igual que shell |

**Código base del SW (fragmento prescriptivo, Senior Dev lo implementa):**

```js
// public/sw.js
const SHELL_CACHE = 'calorias-shell-v1';
const PRECACHE = ['/', '/manifest.webmanifest', '/icons/icon-192.png', '/icons/icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(SHELL_CACHE).then(c => c.addAll(PRECACHE)));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  // Limpiar caches viejos
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== SHELL_CACHE).map(k => caches.delete(k)))));
  clients.claim();
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  // REGLA CRITICA: /api NUNCA se cachea
  if (url.pathname.startsWith('/api/')) {
    return; // deja pasar a red, sin interceptar
  }
  // Shell: stale-while-revalidate
  e.respondWith(
    caches.match(e.request).then(cached => {
      const fetched = fetch(e.request).then(res => {
        if (res.ok) caches.open(SHELL_CACHE).then(c => c.put(e.request, res.clone()));
        return res;
      }).catch(() => cached);
      return cached || fetched;
    })
  );
});
```

**Versionado:** cambiar `SHELL_CACHE` a `v2`, `v3`... en cada release que necesite invalidar el shell (ej. cambios en tokens CSS globales).

### 2. Script para excluir `/api` del export estático

Capacitor requiere un bundle 100 % estático. Hay dos formas de implementarlo; se decide por un script simple:

**Opción elegida:** un archivo `scripts/build-static.mjs` que:
1. Renombra temporalmente `app/api/` → `app/_api_excluded_/` antes de `next build`.
2. Ejecuta `next build` con la config `next.config.static.mjs` (que setea `output: 'export'`).
3. Restaura `app/_api_excluded_/` → `app/api/` al terminar (incluso si falla).
4. El output queda en `out/` y se copia a `www/` que Capacitor usa como webDir.

```js
// scripts/build-static.mjs (esqueleto)
import { renameSync, cpSync } from 'node:fs';
import { execSync } from 'node:child_process';

const API_SRC = 'app/api';
const API_HIDDEN = 'app/_api_excluded_';

try {
  renameSync(API_SRC, API_HIDDEN);
  execSync('NEXT_CONFIG_FILE=next.config.static.mjs next build', { stdio: 'inherit' });
  cpSync('out', 'www', { recursive: true });
} finally {
  renameSync(API_HIDDEN, API_SRC);
}
```

Alternativa descartada: usar un flag `process.env.NEXT_BUILD_TARGET` en `next.config.ts` con `output: 'export'` condicional + `basePath` — más limpio en teoría pero `output: 'export'` falla el build si encuentra Route Handlers; renombrar la carpeta es el workaround menos frágil.

### 3. Variable `NEXT_PUBLIC_API_BASE`

```ts
// lib/api-base.ts
export const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE ?? ''; // '' = same-origin (web Vercel)

// Uso:
fetch(`${API_BASE}/api/analizar-plato`, { method: 'POST', body: formData });
```

- **Web (PWA desde Vercel):** `NEXT_PUBLIC_API_BASE` se deja vacío → mismo origen.
- **Capacitor nativo:** `NEXT_PUBLIC_API_BASE=https://calorias.ejemplo.com` apunta al deploy web.

### 4. CORS en el servidor web (para Capacitor)

En el route handler, agregar headers CORS **restringidos**:

```ts
const ALLOWED_ORIGINS = new Set([
  'https://calorias.ejemplo.com',           // PWA
  'capacitor://localhost',                   // iOS
  'https://localhost',                       // Android (Capacitor WebView)
  'ionic://localhost',                       // retrocompat
]);

export async function POST(req: Request) {
  const origin = req.headers.get('origin');
  const corsOrigin = origin && ALLOWED_ORIGINS.has(origin) ? origin : null;
  if (!corsOrigin) return new Response('Origin not allowed', { status: 403 });
  // ... lógica ...
  return new Response(JSON.stringify(payload), {
    headers: {
      'content-type': 'application/json',
      'access-control-allow-origin': corsOrigin,
      'access-control-allow-methods': 'POST, GET, OPTIONS',
      'vary': 'origin',
    },
  });
}
```

También agregar handler `OPTIONS` para preflight.

### 5. `capacitor.config.ts` base

```ts
import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'ar.com.pascualpepa.calorias',
  appName: 'Calorias',
  webDir: 'www',
  server: {
    // En producción: null (usar assets locales); durante dev: url: 'http://10.0.2.2:3000'
    androidScheme: 'https',
  },
  plugins: {
    Camera: {
      // Permisos configurados en AndroidManifest.xml / Info.plist
    },
  },
};

export default config;
```

### 6. Install prompt PWA

- Interceptar `beforeinstallprompt` en `app/layout.tsx` (client component), guardar el event, mostrar un botón "Instalar app" en el footer de inicio.
- No bloquear la primera visita con un prompt forzado — espera a que el usuario tenga una interacción exitosa (ej. tras el primer análisis).

## Consecuencias

### Positivas

- v1 se entrega como PWA sin complicación operativa (un solo deploy a Vercel).
- Capacitor ya tiene su script de build (`npm run build:capacitor`) listo cuando se decida publicar en stores — sin refactor doloroso.
- Service worker propio simple de auditar; **no** cachea `/api` — AC-08 queda blindado también desde el cliente.
- CORS restrictivo evita que cualquier otra app use nuestras rutas como oráculo gratuito.

### Negativas / trade-offs

- Dos builds para mantener. El script de renombrar `app/api/` es un workaround — si Next.js futura rompe `output: 'export'`, hay que revisarlo.
- Allowlist de orígenes Capacitor requiere documentación clara para el DevOps Engineer en paso 5.1.
- Service worker propio — nos hacemos cargo del ciclo de vida (install, activate, skipWaiting, versioning). Si el equipo crece, considerar Workbox en v2.
- Install prompt es específico por navegador — iOS Safari no dispara `beforeinstallprompt`; para Safari usamos instrucciones manuales ("Compartir → Agregar a inicio").

### Riesgos residuales

| Riesgo | Mitigación |
|---|---|
| Alguien agrega lógica server-only a un componente que termina en el export estático de Capacitor | Tech Lead valida en paso 4.1 que ningún componente "use server" o acceso directo a `process.env.ANTHROPIC_API_KEY` esté fuera de `app/api/` |
| SW cachea una versión vieja de la UI y el usuario queda atascado | Header "Clear-Site-Data: cache" en update crítico; o bump de `SHELL_CACHE` en cada release |
| Capacitor no puede subir a stores por política (ej. requerimientos de privacidad por usar cámara + IA) | Fuera de scope v1 (R5 RESOURCE); documentar en v1.1 roadmap |

## Responsable de implementación

- **Senior Developer** — paso 3.1: `public/sw.js`, `app/layout.tsx` (registro del SW), `lib/api-base.ts`, `capacitor.config.ts`, `scripts/build-static.mjs`, `next.config.ts` + `next.config.static.mjs`, CORS en los route handlers.
- **Junior Developer** — paso 3.2: componente Install Prompt en el footer de la pantalla de inicio.
- **DevOps Engineer** — paso 5.1: Vercel config con `NEXT_PUBLIC_API_BASE` vacío y `ANTHROPIC_API_KEY` en secret store.

## Revisión posterior

- Paso 4.2 (UX/UI Reviewer): verificar comportamiento del install prompt en Android Chrome.
- v1.1: evaluar migración a Workbox si crecen las reglas de caché o se añaden sync queues.

## Firma

- CTO — 2026-12-13
