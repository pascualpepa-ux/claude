# ADR-003 — Almacenamiento local con IndexedDB detrás de una interfaz `Storage`

## Metadatos

| Campo | Detalle |
|---|---|
| ID | ADR-calorias-003 |
| Título | IndexedDB (librería `idb`) detrás de interfaz `Storage` abstracta |
| Autor | CTO |
| Fecha | 2026-12-13 |
| PRD de referencia | docs/prd/PRD-calorias.md |
| User Stories afectadas | US-06, US-07, US-08 |
| Versión | 1.0 |

## Estado

**Accepted** — paso 2.1 del plan PLAN-calorias-2026-12-13.

## Contexto

El PRD y las user stories establecen:

- **F4 / US-06 / US-07:** registro diario del usuario (ítems: foto analizada o producto escaneado) debe persistirse en el dispositivo sin backend ni login.
- **US-08 / BR-05:** objetivo calórico diario (500–5 000 kcal, default 2 000) debe persistir entre sesiones.
- **Non-goals v1:** no hay backend propio ni sincronización remota.
- **v1.1+:** el PRD menciona "preparar para migrar a backend/sync" sin comprometerse. La arquitectura debe permitir ese salto sin reescribir todos los consumidores.

Volúmenes esperados:
- ítems del registro diario: ~5–20 por día × 30 días = ~600 registros/mes. Son pequeños (<1 KB cada uno).
- Objetivo calórico: 1 valor numérico.
- Alternativas sugeridas por Claude (opcional caching para evitar duplicar llamadas): ~100 entradas con TTL corto.

Edge cases relevantes:
- **EC-S1:** IndexedDB no disponible (modo privado Firefox / Safari con restricciones) → mensaje de error + botón "Sumar al día" deshabilitado.
- **EC-O1:** `localStorage` no disponible → objetivo en memoria con aviso.

## Opciones consideradas

### Opción A — Solo `localStorage` para todo

- **Pros:** API sync trivial; sin dependencia externa; ya persistente.
- **Contras:** límite ~5 MB total; API string-only (todo serializa a JSON manualmente); no soporta queries ni índices; no transaccional; se degrada con muchas entradas (lee/escribe todo el bucket); operaciones bloquean el main thread. Para 600+ registros con borrados frecuentes, es un antipattern.

### Opción B — IndexedDB directo con API nativa

- **Pros:** sin dependencia; soporta grandes volúmenes; transaccional; async.
- **Contras:** API verbosa y basada en eventos; propenso a errores (upgrade handlers, cursors); código boilerplate que no aporta valor al dominio; dificulta testeo.

### Opción C — IndexedDB con la librería `idb` (wrapper Promise + types)

- **Pros:** ~1.5 KB gzip; API moderna Promise-based; mantenida por Jake Archibald (Google Chrome team); sin dependencias; tipada con TypeScript; permite el mismo modelo de datos que la API nativa pero sin boilerplate.
- **Contras:** una dependencia más.

### Opción D — Librería "key-value" (localForage / dexie)

- **localForage:** fallback automático localStorage ↔ IndexedDB ↔ WebSQL, pero sin índices ni queries. Para nuestro caso (necesitamos filtrar por `fecha`), es insuficiente sin un segundo layer.
- **dexie:** más potente, pero ~15 KB gzip + API de querybuilder que es overkill para 3 object stores.

## Decisión

**Elegida: Opción C — IndexedDB con la librería `idb` (v8.x), detrás de una interfaz abstracta `Storage`.**

### Interfaz abstracta (`lib/storage.ts`)

```ts
// lib/storage.ts

export interface ItemRegistro {
  id: string;                   // uuid v4
  fecha: string;                // 'YYYY-MM-DD' local (BR-06)
  nombre: string;
  kcal: number;
  proteinas_g: number;
  carbohidratos_g: number;
  grasas_g: number;
  fuente: 'foto' | 'producto';
  creado_en: number;            // Date.now()
}

export interface Storage {
  // Items del registro diario
  addItem(item: Omit<ItemRegistro, 'id' | 'creado_en'>): Promise<ItemRegistro>;
  getItemsDelDia(fechaLocal: string): Promise<ItemRegistro[]>;
  removeItem(id: string): Promise<void>;
  clearDia(fechaLocal: string): Promise<void>;   // utilidad para tests

  // Objetivo calórico
  getObjetivo(): Promise<number | null>;
  setObjetivo(kcal: number): Promise<void>;

  // Capability probe
  isAvailable(): Promise<boolean>;
}

// Factory: devuelve impl IndexedDB en runtime; impl memoria en tests/SSR
export function getStorage(): Storage { ... }
```

**Reglas:**

1. **Todo consumidor (hooks de React, páginas) depende solo de `Storage`, nunca de `idb` ni de `window.indexedDB` directamente.** Esto permite swap a una impl remota en v1.1 sin tocar la UI.
2. Hay **dos implementaciones** del día uno:
   - `IndexedDBStorage` — la real, usa `idb`.
   - `InMemoryStorage` — para SSR (Next.js server-render), tests unitarios y como fallback automático cuando IndexedDB no está disponible (EC-S1).
3. El objetivo calórico vive en `localStorage` **también envuelto** por la interfaz `Storage`, con fallback a memoria (EC-O1). El PRD menciona `localStorage` explícitamente; mantenemos esa elección por simplicidad (valor único).

### Esquema IndexedDB

- **Nombre DB:** `calorias`
- **Versión:** `1` (bump ante cualquier cambio de schema).

**Object stores:**

| Store | Key path | Índices | Descripción |
|---|---|---|---|
| `items` | `id` (uuid) | `by_fecha` sobre `fecha` | Ítems del registro diario |
| `meta` | `clave` (string) | — | Key-value libre (futuro: config adicional) |

En v1 solo usamos `items`. El store `meta` queda creado pero vacío — reserva barata para v1.1 sin tener que hacer migración.

### Versionado y migraciones

```ts
import { openDB, type DBSchema, type IDBPDatabase } from 'idb';

interface CaloriasDB extends DBSchema {
  items: {
    key: string;
    value: ItemRegistro;
    indexes: { 'by_fecha': string };
  };
  meta: {
    key: string;
    value: unknown;
  };
}

const DB_NAME = 'calorias';
const DB_VERSION = 1;

async function openCaloriasDB(): Promise<IDBPDatabase<CaloriasDB>> {
  return openDB<CaloriasDB>(DB_NAME, DB_VERSION, {
    upgrade(db, oldVersion, newVersion) {
      if (oldVersion < 1) {
        const items = db.createObjectStore('items', { keyPath: 'id' });
        items.createIndex('by_fecha', 'fecha');
        db.createObjectStore('meta', { keyPath: 'clave' });
      }
      // v2 futuro: if (oldVersion < 2) { ... }
    },
    blocked() { console.warn('calorias DB upgrade blocked'); },
    blocking() { /* cerrar conexión para no bloquear otra tab */ },
  });
}
```

**Política de migración:**
- Cada bump de `DB_VERSION` agrega un bloque `if (oldVersion < N)`.
- **Nunca eliminar datos del usuario sin su consentimiento.** Si en v1.1 agregamos un campo, usar `cursor` para completar registros viejos con defaults; no borrar.
- Documentar cada bump en `docs/architecture/` con un ADR de migración.

### Capability probe (`isAvailable`)

```ts
async isAvailable(): Promise<boolean> {
  if (typeof indexedDB === 'undefined') return false;
  try {
    const db = await openCaloriasDB();
    db.close();
    return true;
  } catch {
    return false;
  }
}
```

La UI llama `isAvailable()` al montar el provider; si retorna `false`, usa `InMemoryStorage` y muestra el aviso de EC-S1.

### Querying optimizado — `getItemsDelDia(fecha)`

Usa el índice `by_fecha`:

```ts
async getItemsDelDia(fechaLocal: string): Promise<ItemRegistro[]> {
  const db = await openCaloriasDB();
  const items = await db.getAllFromIndex('items', 'by_fecha', fechaLocal);
  db.close();
  return items.sort((a, b) => b.creado_en - a.creado_en);
}
```

Esto evita escanear todos los ítems y escala bien aunque el usuario acumule un año de registros.

### Formato de `fecha` — consistencia con BR-06

Usar `new Date().toLocaleDateString('sv')` → formato `YYYY-MM-DD` en hora local. Centralizado en `lib/date.ts`:

```ts
export function hoyLocal(): string {
  return new Date().toLocaleDateString('sv');
}
```

Toda inserción usa `hoyLocal()`. Toda consulta usa `hoyLocal()`. Imposible desalinear.

### Interacción con el service worker

El SW (ADR-002) **no toca** IndexedDB — el acceso es solo desde el main thread. Simplifica la concurrencia (una sola tab suele ser el caso; si el usuario abre varias, `blocking()` las coordina).

## Consecuencias

### Positivas

- UI y hooks desacoplados del motor de almacenamiento — migrar a backend/sync en v1.1 significa escribir `RemoteStorage implements Storage` y cambiar el factory.
- Capability probe + `InMemoryStorage` cubre EC-S1 de forma limpia (sin crashes).
- Índice `by_fecha` escala bien para años de uso.
- `localStorage` fallback de memoria cubre EC-O1 sin romper US-08.
- Versionado explícito del schema facilita evolución.

### Negativas / trade-offs

- Capa de abstracción agrega ~30 líneas de boilerplate vs. llamar a `idb` directo. Vale la pena por la migración futura.
- `InMemoryStorage` pierde datos al cerrar la pestaña — es correcto para el caso "modo privado"; el usuario ya recibe aviso explícito.
- Objetivo calórico queda en `localStorage` y no en IndexedDB — dos backends. Aceptado porque el valor es trivial y el PRD lo especifica así.

### Riesgos residuales

| Riesgo | Mitigación |
|---|---|
| Usuario borra datos del navegador y pierde registro | Documentar en el README; v1.1 considerar export/import JSON |
| iOS Safari agresivo con "7-day eviction" para apps no instaladas | La PWA una vez instalada (A2HS) queda exenta; documentar en el onboarding |
| Conflictos entre tabs del mismo navegador | `blocking()` handler + un único hook `useStorage` con React Context (no múltiples instancias) |
| Datos corruptos en IndexedDB (upgrade fallido) | `blocked()` + mensaje UI; opción "reset local data" en configuración (v1.1) |

## Responsable de implementación

- **Senior Developer** — paso 3.1: `lib/storage.ts` (interfaz + ambas implementaciones), `lib/date.ts`, hook `useStorage` con React Context.
- **Junior Developer** — paso 3.2: integración en pantallas US-06, US-07, US-08.
- **QA Engineer** — paso 4.3: test cases para EC-S1 (modo privado Firefox) y EC-O1.

## Revisión posterior

- Paso 4.3: QA verifica EC-S1 y EC-O1 en Firefox modo privado y Safari con restricciones.
- v1.1: evaluar si agregar `RemoteStorage` con sync + login opcional según feedback de usuarios.

## Firma

- CTO — 2026-12-13
