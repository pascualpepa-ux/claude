# ADR-006 — Asistente IA `/api/asistente` con agregados anonimizados

## Metadatos

| Campo | Detalle |
|---|---|
| ID | ADR-calorias-006 |
| Título | Asistente IA (resumen diario / semanal) con Claude vía ruta de servidor y datos agregados mínimos |
| Autor | CTO |
| Fecha | 2026-12-13 |
| PRD de referencia | docs/prd/PRD-calorias.md (en actualización por PM — scope ampliado 2026-12-13) |
| User Stories afectadas | US nueva (resumen diario/semanal con IA) |
| Versión | 1.0 |

## Estado

**Accepted** — paso 2.1 del plan PLAN-calorias-2026-12-13. Scope añadido por el usuario tras la primera versión del PRD; PM está actualizando el PRD en paralelo.

## Contexto

El scope ampliado agrega un asistente IA que genera un resumen (diario y semanal) para el usuario: cuánta kcal consumió, cuánta agua tomó, cómo se compara con su objetivo, qué podría mejorar. Debe ejecutarse del lado servidor (misma razón que ADR-001: no exponer la API key).

Tres tensiones de diseño:

1. **Privacidad:** el perfil local contiene datos (nombre, condiciones que quiere mejorar, actividad física). Si pasamos todo al servidor, enviamos datos a Anthropic sin que el usuario haya aceptado una política de privacidad fuerte (v1 no tiene login ni T&C).
2. **Costo:** cada resumen implica input tokens (los agregados) + output tokens. El resumen semanal puede ser más caro que un análisis de foto si pasamos los ~50 ítems de la semana en bruto.
3. **UX:** el asistente no puede bloquear la app — genera resumen on-demand, nunca en background.

## Opciones consideradas

### Opción A — Enviar el `IndexedDB` crudo del usuario al servidor

- **Pros:** el modelo tiene máximo contexto.
- **Contras:** inaceptable — manda nombre, histórico de alimentos (que puede incluir productos sensibles como anti-concepción, suplementos, etc.), objetivo médico; viola el principio de minimización de datos; ningún usuario leyó T&C porque no los hay.

### Opción B — Agregados del lado cliente + perfil mínimo

- **Pros:** respeta minimización; costo controlado; latencia baja.
- **Contras:** el modelo pierde granularidad (no sabe qué ítems específicos).

### Opción C — Opción B + opt-in para incluir ítems detallados

- **Pros:** máximo contexto si el usuario lo permite.
- **Contras:** complejidad UX extra; posterga v1.

## Decisión

**Elegida: Opción B — Agregados del lado cliente + perfil mínimo (solo nombre de pila y objetivo kcal).**

### Endpoint

```
POST /api/asistente
Content-Type: application/json
```

### Payload (contrato duro — Zod en servidor)

```ts
type AsistentePayload = {
  modo: 'diario' | 'semanal';
  usuario: {
    nombre_pila: string;             // 'Juan', 'María' — máx 30 chars, trim, sin apellido
    objetivo_kcal: number;           // 500-5000
    objetivo_agua_ml: number;        // 500-5000
    nota_contexto?: string;          // opcional, máx 200 chars, lo que puso en onboarding ("quiero bajar de peso") — SIN detalles médicos
  };
  agregado: {
    // Resumen diario (modo='diario')
    hoy?: {
      fecha: string;                 // 'YYYY-MM-DD'
      kcal_total: number;
      proteinas_g: number;
      carbohidratos_g: number;
      grasas_g: number;
      agua_ml: number;
      categorias: Array<{ nombre: string; kcal: number }>;  // top 5, sin horarios, sin productos específicos
    };
    // Resumen semanal (modo='semanal')
    semana?: {
      desde: string; hasta: string;
      kcal_por_dia: number[];        // 7 números
      agua_por_dia_ml: number[];     // 7 números
      kcal_promedio: number;
      agua_promedio_ml: number;
      dias_cumplio_objetivo_kcal: number;  // 0-7
      dias_cumplio_objetivo_agua: number;
    };
  };
};
```

**Reglas duras de privacidad:**

1. **Nunca enviar nombres de alimentos individuales ni productos escaneados** — solo categorías agregadas (ej. "desayuno", "bebida", "snack"). El agregado por categoría lo hace el cliente a partir del `ItemRegistro.fuente` + una clasificación simple en `lib/categorias.ts`.
2. **Nunca enviar horarios de comida.**
3. **Nunca enviar la foto original** (ya validado por ADR-001 que no se guarda; acá se refuerza que tampoco se referencia).
4. **Nombre de pila** — opcional, validado con regex `/^[\p{L}\p{M} '-]{1,30}$/u`, se usa solo para personalizar el saludo. Si el usuario lo omite, el modelo recibe `nombre_pila: 'usuario'`.
5. **`nota_contexto`** — opcional, texto libre del onboarding. **Sanitizado en cliente antes de enviar:** máx 200 chars, strip de emails/teléfonos/URLs con regex. Tech Lead define la sanitización en TDD.

### Prompt del modelo

```
Sistema: Sos un asistente nutricional empático y conciso. Hablás en español rioplatense neutro
("vos" no obligatorio). NO das consejos médicos específicos; SÍ das sugerencias generales y
alentás al usuario. Máx 180 palabras. Nunca preguntás datos. Nunca mencionás información
sensible (salud, peso, enfermedades) a menos que el usuario la haya mencionado en
'nota_contexto', y aún así de forma general.

Usuario: [JSON del payload]

Tarea: generá un resumen {modo} para {nombre_pila}. Mencioná:
- Cumplimiento del objetivo de kcal y agua.
- 1 observación positiva.
- 1 sugerencia concreta para mañana/próxima semana.
Devolvé JSON: { "resumen": string, "sugerencia": string }.
```

### Structured output + validación

- `response_format: json_schema` con schema `{ resumen: string (max 400 chars), sugerencia: string (max 200 chars) }`.
- Validación Zod en servidor; si falla → 502 → cliente muestra "El asistente no está disponible por ahora".

### Costo / rate limit

- Input estimado: ~400 tokens (payload + prompt); output: ~200 tokens.
- Costo estimado por llamada con `claude-sonnet-5-5` ($2/MTok input, $10/MTok output): (400 × $2 + 200 × $10) / 1 M ≈ $0,0028 USD por resumen.
- Rate limit: 10 req/min por IP **específico para esta ruta** (menor que el de foto porque un usuario legítimo pide ~2 resúmenes por día).
- Cache del lado cliente: el resumen diario se guarda en IndexedDB (`store meta`) con `clave = 'asistente_YYYY-MM-DD_diario'` y se reusa hasta que el usuario agregue un ítem nuevo o toque "Actualizar resumen".

### UX

- Botón "Generar resumen" en la pantalla de inicio (visible solo si hay al menos 1 ítem registrado hoy).
- Estado de carga explícito (skeleton de la tarjeta).
- Si el usuario no completó onboarding → pedir nombre de pila antes del primer resumen (US onboarding).

## Consecuencias

### Positivas

- Minimización de datos: Anthropic solo ve agregados anonimizados + nombre de pila opcional.
- Costo acotado y predecible.
- Cacheable a nivel cliente → menos llamadas repetidas.
- Lógica de agregación en cliente + validación Zod en servidor cierra el contrato.

### Negativas / trade-offs

- El modelo pierde granularidad (no sabe que el usuario comió pizza anoche) → sugerencias más genéricas. Aceptable como trade-off de privacidad.
- `nota_contexto` libre tiene riesgo residual (el usuario podría escribir data médica); mitigado con 200 char limit + sanitización + prompt que instruye al modelo a no repetir info sensible.

### Riesgos residuales

| Riesgo | Mitigación |
|---|---|
| Usuario escribe dato sensible en `nota_contexto` | Aviso en el onboarding: "No incluyas datos médicos o personales sensibles"; strip de emails/tel/URL antes de enviar |
| Modelo alucina y da consejo médico | Prompt lo prohíbe explícitamente; QA valida con test cases que incluyan contextos médicos |
| Abuso de la ruta para usar Claude como chatbot general | Payload es JSON estricto validado con Zod — no acepta texto libre del usuario fuera de `nota_contexto` 200 chars |

## Responsable de implementación

- **Senior Developer** — paso 3.1: `app/api/asistente/route.ts`, `lib/asistente-client.ts`, `lib/categorias.ts` (agregador), sanitización de `nota_contexto`.
- **Tech Lead** — paso 4.1: `security-audit-stride` con foco en Information Disclosure y Privacy; verificar payload matches schema.
- **PM** — actualizar PRD con AC específicos del asistente.

## Revisión posterior

- Paso 4.3 (QA): test con payload malformado (debe rechazarse), con `nota_contexto` conteniendo email/teléfono (debe sanitizarse), con usuario sin ítems (botón no visible).
- v1.1: evaluar opt-in para incluir ítems detallados si usuarios piden más granularidad.

## Firma

- CTO — 2026-12-13
