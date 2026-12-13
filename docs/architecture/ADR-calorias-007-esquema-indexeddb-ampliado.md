# ADR-007 — Esquema IndexedDB ampliado (profile, water, meals)

## Metadatos

| Campo | Detalle |
|---|---|
| ID | ADR-calorias-007 |
| Título | Expansión del schema IndexedDB para onboarding, agua y persistencia de ítems; migra DB a v2 |
| Autor | CTO |
| Fecha | 2026-12-13 |
| PRD de referencia | docs/prd/PRD-calorias.md (en actualización por PM — scope ampliado 2026-12-13) |
| User Stories afectadas | US nuevas: onboarding, registro de agua, resumen semanal |
| Versión | 1.0 |
| Depende de | ADR-003 (vigente — mantenemos interfaz abstracta `Storage`) |

## Estado

**Accepted** — paso 2.1 del plan PLAN-calorias-2026-12-13.

## Contexto

El scope ampliado introduce:

1. **Onboarding con perfil local:** nombre de pila, qué quiere mejorar (nota libre), para qué usa la app, objetivo kcal (manual o calculado por actividad + deporte).
2. **Registro de agua:** entradas con cantidad en ml, cl o vasos (con factor de conversión a ml).
3. **Resumen diario y semanal (ADR-006):** necesita agregar ítems rápido por rango de fechas.
4. **Gráficos semanales (ADR-008):** mismo requisito — consulta por rango.

El schema v1 de ADR-003 tiene solo `items` (registro de comidas) y `meta` (reserva). No cubre perfil ni agua ni cache del asistente. Necesitamos bump a v2 **sin perder datos** y manteniendo la interfaz `Storage` abstracta para no romper consumidores.

## Opciones consideradas

### Opción A — Un object store único con campo discriminator `tipo: 'meal' | 'water' | 'profile'`

- **Pros:** menos stores.
- **Contras:** types TypeScript sucios (union discriminada por todos lados); índices más caros; filtrado por tipo cada vez; no permite estructuras diferentes bien tipadas.

### Opción B — Stores separados por entidad (profile, meals, water, assistant_cache)

- **Pros:** types limpios; índices específicos; lectura consistente; evolución de cada store independiente.
- **Contras:** más código boilerplate (migración + factory).

## Decisión

**Elegida: Opción B — Stores separados.**

### Schema v2

```ts
const DB_NAME = 'calorias';
const DB_VERSION = 2;

interface CaloriasDB extends DBSchema {
  // v1 (existente)
  items: {
    key: string;
    value: ItemRegistro;           // renombrado conceptualmente a "meal" pero mantenemos store=items para no romper
    indexes: { 'by_fecha': string };
  };
  meta: { key: string; value: unknown };

  // v2 (nuevos)
  profile: {
    key: 'me';                     // una sola fila con clave fija
    value: PerfilUsuario;
  };
  water: {
    key: string;                   // uuid
    value: ItemAgua;
    indexes: { 'by_fecha': string };
  };
  assistant_cache: {
    key: string;                   // ej. 'resumen_2026-12-13_diario'
    value: { resumen: string; sugerencia: string; expira_en: number };
  };
}

// --- Types ---

type PerfilUsuario = {
  id: 'me';                          // único siempre
  nombre_pila: string | null;        // opcional — requerido para el asistente (ADR-006)
  nota_contexto: string | null;      // "quiero bajar de peso", máx 200 chars, sanitizado al setear
  uso_principal: 'bajar_peso' | 'mantener' | 'subir_masa' | 'control_general' | null;
  actividad: {
    nivel: 'sedentario' | 'ligero' | 'moderado' | 'intenso' | 'muy_intenso' | null;
    deporte: string | null;          // opcional, texto libre máx 40 chars
  };
  objetivo: {
    kcal_diario: number;             // 500-5000, fuente de verdad del objetivo kcal diario (migra desde localStorage al completar onboarding)
    kcal_modo: 'manual' | 'calculado';
    agua_ml_diario: number;          // 500-5000, default 2000 ml
  };
  onboarding_completado_en: number | null;   // timestamp; null = no terminó
  actualizado_en: number;
};

type ItemAgua = {
  id: string;
  fecha: string;                     // 'YYYY-MM-DD' local (BR-06)
  ml: number;                        // siempre en ml (fuente de verdad)
  unidad_ingresada: 'ml' | 'cl' | 'vaso_200' | 'vaso_250' | 'vaso_330';  // auditable
  cantidad_ingresada: number;        // el número que el usuario tipeó (ej. 2 vasos)
  creado_en: number;
};
```

### Conversión de unidades de agua

Fuente de verdad: **ml**. Conversión al insertar:

| Unidad | A ml |
|---|---|
| `ml` | × 1 |
| `cl` | × 10 |
| `vaso_200` | × 200 |
| `vaso_250` | × 250 |
| `vaso_330` | × 330 |

- Se guardan ambos: el valor en ml y la unidad original — permite mostrar "2 vasos" en el historial en lugar de "500 ml" aséptico.
- En resumen / gráficos se agrega siempre en ml.

### Migración de v1 a v2

```ts
upgrade(db, oldVersion) {
  if (oldVersion < 1) {
    const items = db.createObjectStore('items', { keyPath: 'id' });
    items.createIndex('by_fecha', 'fecha');
    db.createObjectStore('meta', { keyPath: 'clave' });
  }
  if (oldVersion < 2) {
    db.createObjectStore('profile', { keyPath: 'id' });
    const water = db.createObjectStore('water', { keyPath: 'id' });
    water.createIndex('by_fecha', 'fecha');
    db.createObjectStore('assistant_cache');
  }
}
```

**Migración del objetivo kcal desde `localStorage`:**
- En el primer acceso tras el bump, el provider lee `localStorage['calorias_objetivo_diario']`.
- Si existe y no hay `profile` en IndexedDB → crea `profile` con `objetivo.kcal_diario` cargado desde `localStorage`, el resto en null.
- `localStorage` se mantiene como "espejo" por retrocompatibilidad hasta v1.1 (lectura preferente desde `profile`, si hay desalineación → ganan los datos de `profile`).

### Extensión de la interfaz `Storage`

Mantenemos el contrato de ADR-003 y agregamos:

```ts
interface Storage {
  // v1
  addItem, getItemsDelDia, removeItem, clearDia, getObjetivo, setObjetivo, isAvailable;

  // v2 — perfil
  getPerfil(): Promise<PerfilUsuario | null>;
  setPerfil(perfil: Partial<PerfilUsuario>): Promise<PerfilUsuario>;   // merge + updateAt

  // v2 — agua
  addAgua(entrada: Omit<ItemAgua, 'id' | 'ml' | 'creado_en'> & { ml?: number }): Promise<ItemAgua>;
  getAguaDelDia(fechaLocal: string): Promise<ItemAgua[]>;
  removeAgua(id: string): Promise<void>;

  // v2 — rangos (para semanales + asistente)
  getItemsPorRango(desde: string, hasta: string): Promise<ItemRegistro[]>;
  getAguaPorRango(desde: string, hasta: string): Promise<ItemAgua[]>;

  // v2 — cache del asistente (ADR-006)
  getCacheAsistente(clave: string): Promise<{ resumen: string; sugerencia: string } | null>;
  setCacheAsistente(clave: string, data: { resumen: string; sugerencia: string }, ttl_seg: number): Promise<void>;
}
```

- `getItemsPorRango` usa cursor sobre el índice `by_fecha` con `IDBKeyRange.bound(desde, hasta)`.
- `InMemoryStorage` mantiene sincronía (Map in-memory para cada store).

### Cálculo de objetivo kcal (modo `calculado`)

Si el usuario elige "calculado" en el onboarding:

- Fórmula Mifflin-St Jeor **no se implementa en v1** porque requiere peso/altura/sexo (datos médicos sensibles que preferimos NO pedir).
- **v1 usa una tabla por nivel de actividad:**
  | Nivel | kcal/día (default adulto) |
  |---|---|
  | Sedentario | 1 800 |
  | Ligero | 2 000 |
  | Moderado | 2 200 |
  | Intenso | 2 400 |
  | Muy intenso | 2 700 |
- Se marca `kcal_modo: 'calculado'` + el usuario puede ajustarlo manualmente en cualquier momento (vuelve a `manual`).
- Documentar en UI: "Estos valores son una referencia general. Consultá con un nutricionista para un objetivo personalizado."

### Borrado del perfil (derecho al olvido)

- Opción "Borrar mis datos" en Configuración → `db.clear('profile')` + `db.clear('items')` + `db.clear('water')` + `db.clear('assistant_cache')` + `localStorage.removeItem('calorias_objetivo_diario')`.
- Documentar en el onboarding que todos los datos viven solo en el dispositivo.

## Consecuencias

### Positivas

- Schema expandido cubre el scope ampliado sin cambiar la interfaz `Storage` para los consumidores existentes.
- Agregados por rango (semanales) corren con índice, performance O(k) donde k = ítems del rango.
- Cache del asistente reduce costo de API (ADR-006).
- Migración upgrade-only — nunca borra datos.

### Negativas / trade-offs

- Más boilerplate en `lib/storage.ts` (~200 líneas en lugar de ~80).
- Dos "fuentes de verdad" del objetivo kcal durante el período de transición (localStorage + profile) — mitigado con regla clara: `profile` gana.
- `kcal_modo: 'calculado'` es aproximado — aceptable con disclaimer visible.

### Riesgos residuales

| Riesgo | Mitigación |
|---|---|
| Migración v1→v2 falla en el navegador del usuario | `blocked()` handler + log a Sentry (v1.1); en v1 mostrar aviso UI "Error al actualizar el almacenamiento. Contactanos." |
| Usuario tiene datos en localStorage de versión vieja + perfil medio creado | Reconciliación determinística al abrir (profile gana > localStorage) |
| Nota de contexto contiene datos médicos sensibles y queda en IndexedDB | IndexedDB es local al dispositivo — no sale sin acción explícita; ADR-006 sanitiza antes de enviar al asistente |

## Responsable de implementación

- **Senior Developer** — paso 3.1: ampliación de `lib/storage.ts` + migraciones + `InMemoryStorage` espejada.
- **Junior Developer** — paso 3.2: pantallas de onboarding + registro de agua + sección "mis datos" con botón borrar.
- **QA Engineer** — paso 4.3: tests de migración (crear DB v1, bump a v2, verificar datos intactos + nuevos stores creados).

## Revisión posterior

- Paso 4.3: QA ejecuta regresión completa incluyendo escenarios de modo privado (EC-S1 aplica a todos los stores).
- v1.1: evaluar si agregar Mifflin-St Jeor para `kcal_modo: 'calculado'` más preciso (requiere pedir peso/altura/sexo — decisión de PM).

## Firma

- CTO — 2026-12-13
