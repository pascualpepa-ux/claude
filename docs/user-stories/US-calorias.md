# User Stories — App Contador de Calorías

## Metadatos

| Campo | Detalle |
|---|---|
| Producto | Contador de Calorías v1.1 |
| Autor | Business Analyst |
| Fecha | 2026-12-13 |
| PRD de referencia | docs/prd/PRD-calorias.md |
| Estado | Aprobado con cambios — revisado por PM 2026-12-13 |

---

## Flujo principal (diagrama)

```mermaid
flowchart TD
    A([Usuario abre la app]) --> B[Pantalla de inicio\nResumen del día]
    B --> C{¿Qué quiere hacer?}
    C -->|Foto del plato| D[app/foto/page.tsx]
    C -->|Escanear código| E[app/escanear/page.tsx]
    C -->|Ver registro del día| F[app/hoy/page.tsx]
    C -->|Configurar objetivo| G[Ajustes — objetivo calórico]

    D --> D1{¿Hay conexión?}
    D1 -->|No| D_offline[Mensaje: Sin conexión\nEC-06]
    D1 -->|Sí| D2[Capturar o subir imagen]
    D2 --> D3{¿Permiso de cámara?}
    D3 -->|Denegado| D_perm[Mensaje: cámara denegada\nOfrecer galería — EC-05]
    D3 -->|Concedido| D4[Comprimir imagen en cliente\nlib/image.ts]
    D4 --> D5[POST /api/analizar-plato\nClaude visión claude-sonnet-5-5]
    D5 --> D6{¿Respuesta válida?}
    D6 -->|Error / timeout| D_err[Mensaje de error + Reintentar\nEC-07]
    D6 -->|Sin alimentos detectados| D_noFood[Mensaje: sin alimentos\nEC-01]
    D6 -->|Sin plato de referencia| D_noPlate[Aviso precisión reducida\nEC-02]
    D6 -->|OK| D7[Lista editable de alimentos\nkcal + macros por ítem + totales]
    D_noPlate --> D7
    D7 --> D8[Disclaimer visible permanente\nEstimación aproximada]
    D7 --> D9{¿Corrige alimento\no gramaje?}
    D9 -->|Sí| D10[Recálculo en cliente\nlib/nutrition.ts — BR-01]
    D10 --> D7
    D9 -->|No| D11{¿Veredicto malo?}
    D11 -->|Sí| D12[Buscar alternativa\nBR-08]
    D12 --> D13[AlternativeCard\nCalorías ahorradas BR-04]
    D11 -->|No| D14[Botón Sumar al día]
    D13 --> D14
    D14 --> D15[Guardar en IndexedDB\nlib/storage.ts — BR-06]
    D15 --> F

    E --> E1{¿Permiso de cámara?}
    E1 -->|Denegado| E_perm[Mensaje: cámara denegada\nEC-05]
    E1 -->|Concedido| E2[BarcodeScanner activo\nhtml5-qrcode — solo HTTPS]
    E2 --> E3{¿Código detectado?}
    E3 -->|QR no es EAN| E_qr[Mensaje: no es un producto\nEC-08]
    E_qr --> E2
    E3 -->|EAN/UPC válido| E4{¿Hay conexión?}
    E4 -->|No| E_offline[Mensaje: Sin conexión\nEC-06]
    E4 -->|Sí| E5[GET /api/producto/codigo\nProxy Open Food Facts]
    E5 --> E6{¿Producto encontrado?}
    E6 -->|No| E_notFound[Mensaje: producto no encontrado\nEC-03]
    E6 -->|Sin datos nutricionales| E_noData[Mensaje: sin datos nutricionales\nEC-04]
    E6 -->|OK| E7{¿Tiene Nutri-Score?}
    E7 -->|Sí| E8[Veredicto por Nutri-Score\nBR-02]
    E7 -->|No| E9[Veredicto fallback FSA\nBR-03]
    E8 --> E10[Mostrar nombre, imagen,\nkcal/100g, kcal/porción,\nmacros, veredicto]
    E9 --> E10
    E10 --> E11{¿Veredicto es malo?}
    E11 -->|Bueno o neutro| E12[Sin AlternativeCard]
    E11 -->|Malo| E13[Buscar alternativa\nBR-08]
    E13 --> E14[AlternativeCard\nCalorías ahorradas BR-04]
    E12 --> E15[Botón Sumar al día]
    E14 --> E15
    E15 --> E16[Guardar en IndexedDB — BR-06]
    E16 --> F

    F --> F1[Total kcal del día\nvs objetivo — BR-05\nBarra de progreso]
    F1 --> F2[Lista de ítems del día]
    F2 --> F3{¿Eliminar ítem?}
    F3 -->|Sí| F4[Actualizar IndexedDB\nRecalcular total]
    F4 --> F1

    G --> G1[Campo numérico\nDefault 2000 kcal — BR-05]
    G1 --> G2{¿Valor válido\n800-6000?}
    G2 -->|No| G3[Marcar campo inválido]
    G3 --> G1
    G2 -->|Sí| G4[Guardar en localStorage\nBR-05]
    G4 --> B
```

---

## Flujo de navegación — F5–F9 (scope v1.1)

```mermaid
flowchart TD
    START([App abierta]) --> ONBOARDING_CHECK{¿onboarding_complete\nen localStorage?}
    ONBOARDING_CHECK -->|No| ON1[Paso 1 — Nombre\ncampo obligatorio]
    ONBOARDING_CHECK -->|Sí| TABS[BottomNav — Tabs]

    ON1 --> ON2[Paso 2 — Qué quiero mejorar\nbajar / mantener / músculo / sano]
    ON2 --> ON3[Paso 3 — Para qué uso la app\nmultiselección]
    ON3 --> ON4{Modo objetivo\ncalórico}
    ON4 -->|Manual| ON4M[Ingresar kcal\n800–6 000 — BR-09]
    ON4 -->|Deporte| ON4D[Elegir deporte + días/semana\nFórmula BR-09]
    ON4M --> ON5[Paso 5 — Resumen y confirmación]
    ON4D --> ON5
    ON5 --> ON6[Guardar en localStorage\nonboarding_complete = true\ndatos onboarding + objetivo kcal]
    ON6 --> TABS

    TABS --> TAB_HOY[Tab Hoy — /hoy]
    TABS --> TAB_SEMANA[Tab Semana — /semana]
    TABS --> TAB_ASISTENTE[Tab Asistente — /asistente]
    TABS --> TAB_PERFIL[Tab Perfil — /perfil]

    TAB_HOY --> HOY_AGUA[WaterTracker\nSumar 250 ml — BR-10]
    HOY_AGUA --> HOY_TOTAL[Progreso agua\nvs objetivo — BR-10]
    HOY_TOTAL -->|Objetivo alcanzado| HOY_DONE[Indicador verde\nsigue sumando]
    HOY_TOTAL -->|No alcanzado| HOY_AGUA

    TAB_SEMANA --> SEM_DATA[Leer últimos 7 días\nIndexedDB — BR-06]
    SEM_DATA --> SEM_CHART[WeeklyBarChart\nkcal/día + agua/día\nrecharts]
    SEM_CHART --> SEM_KPI[KPIs: promedio kcal\ndías en objetivo — BR-11\nagua promedio]
    SEM_DATA -->|Sin datos — EC-G2| SEM_EMPTY[Gráficos en 0\nMensaje informativo]

    TAB_ASISTENTE --> AI_LIMIT{¿Límite BR-13\nalcanzado?}
    AI_LIMIT -->|Sí — EC-AI2| AI_LIMIT_MSG[Mensaje: límite 10/10\nbotón deshabilitado]
    AI_LIMIT -->|No| AI_CONN{¿Conexión?}
    AI_CONN -->|No — EC-AI1| AI_OFFLINE[Mensaje: sin conexión]
    AI_CONN -->|Sí| AI_SELECT[Elegir consulta\nResumen hoy / semana\n¿Qué ceno? / Pregunta libre]
    AI_SELECT --> AI_DATA{¿Hay datos\npara resumir?}
    AI_DATA -->|No — EC-AI3| AI_NO_DATA[Mensaje: sin registros\nno llamar API]
    AI_DATA -->|Sí| AI_CALL[POST /api/asistente\nPayload BR-12]
    AI_CALL --> AI_RESP{¿Respuesta OK?}
    AI_RESP -->|Error — EC-AI1| AI_ERROR[Mensaje error + Reintentar\ncontador no sube]
    AI_RESP -->|OK| AI_RESULT[Resumen generado\npor Claude]

    TAB_PERFIL --> PERF_EDIT[Editar nombre, objetivo kcal,\ndeporte, frecuencia, unidades agua,\nobjetivo agua]
    PERF_EDIT --> PERF_SAVE[Guardar en localStorage]
    TAB_PERFIL --> PERF_REHACER[Rehacer onboarding\nEC-ON1]
    PERF_REHACER --> ON1
    TAB_PERFIL --> PERF_BORRAR[Borrar todos los datos\nEC-P1]
    PERF_BORRAR --> PERF_CONFIRM{¿Confirmó?}
    PERF_CONFIRM -->|No| TAB_PERFIL
    PERF_CONFIRM -->|Sí| PERF_CLEAR[Limpiar IndexedDB\n+ localStorage]
    PERF_CLEAR --> ON1
```

---

## Reglas de negocio

### BR-01: Recálculo de calorías y macros

**Fórmula (calculada en cliente, en `lib/nutrition.ts`):**

```
kcal              = (gramos × kcal_por_100g)              ÷ 100
proteinas_g       = (gramos × proteinas_por_100g)         ÷ 100
carbohidratos_g   = (gramos × carbohidratos_por_100g)     ÷ 100
grasas_g          = (gramos × grasas_por_100g)            ÷ 100
```

El recálculo ocurre cada vez que el usuario modifica el gramaje o selecciona un nombre de alimento diferente. No se realiza ninguna llamada a la API al editar.

---

### BR-02: Veredicto por Nutri-Score

Cuando Open Food Facts devuelve un Nutri-Score, se usa esta tabla como fuente de verdad:

| Nutri-Score | Veredicto | Color |
|---|---|---|
| A | bueno | verde |
| B | bueno | verde |
| C | neutro | amarillo |
| D | malo | rojo suave |
| E | malo | rojo suave |

**Justificación de C = neutro:** El Nutri-Score C (puntuación 11–18) corresponde a un perfil nutricional intermedio: no es especialmente dañino ni beneficioso. Etiquetar C como "malo" generaría falsas alarmas en alimentos corrientes (ej. pan integral o queso fresco); etiquetar C como "bueno" daría una validación falsa. Se elige "neutro" como la clasificación más honesta y no alarmante. En v1, el veredicto "neutro" **no dispara** sugerencia de alternativa.

La sugerencia de alternativa se activa **solo cuando el veredicto es "malo"** (Nutri-Score D o E).

---

### BR-03: Veredicto fallback (sin Nutri-Score disponible)

Basado en el semáforo FSA (Food Standards Agency, Reino Unido) **por 100 g de producto**:

| Nutriente | Bajo (verde) | Medio (amarillo) | Alto (rojo) |
|---|---|---|---|
| Azúcar | < 5 g | 5–22,5 g | > 22,5 g |
| Grasa saturada | < 1,5 g | 1,5–5 g | > 5 g |
| Sal | < 0,3 g | 0,3–1,5 g | > 1,5 g |
| NOVA | 1–2 | 3 | 4 (equivale a un "alto") |

**Regla de clasificación (implementada en `lib/scoring.ts`):**

- **malo (rojo):** cualquier nutriente con valor en zona roja (alto), **o** NOVA = 4.
- **neutro (amarillo):** todos los nutrientes con valor en zona verde o amarilla, con al menos 2 nutrientes en zona amarilla, **y** NOVA ≤ 3.
- **bueno (verde):** todos los nutrientes en zona verde o como máximo 1 en zona amarilla, **y** NOVA ≤ 2.

Si un dato está ausente en la respuesta de Open Food Facts, ese campo se omite del cálculo (no cuenta a favor ni en contra). Si NOVA no está disponible, se omite también.

La sugerencia de alternativa se activa solo con veredicto "malo".

---

### BR-04: Cálculo de calorías ahorradas con la alternativa

```
kcal_ahorradas = kcal_referencia_original − kcal_referencia_alternativa
```

- Para **productos escaneados**: la referencia es **100 g** (kcal/100 g de cada producto).
- Para **alimentos detectados en foto**: la referencia es el **total de kcal estimadas del alimento** en la porción analizada.
- Si la alternativa es provista por Claude y no incluye un valor de kcal específico, se muestra "ahorrás aprox. X kcal" usando la estimación del modelo.
- Si `kcal_ahorradas` es negativo o cero, el `AlternativeCard` no se muestra (no tiene sentido calórico mostrar una alternativa que engorda más).

---

### BR-05: Objetivo calórico diario por defecto

El objetivo calórico por defecto es **2 000 kcal/día** (referencia adulto promedio, OMS). El usuario puede modificarlo en el rango **800–6 000 kcal**. El valor se persiste en `localStorage` bajo la clave `calorias_objetivo_diario`. Si `localStorage` no está disponible (modo privado), se usa 2 000 kcal en memoria durante la sesión activa.

---

### BR-06: Cambio de día a medianoche local

El registro diario pertenece a un "día" definido por la **fecha del dispositivo en hora local** (`new Date().toLocaleDateString('sv')`). La vista `/hoy` filtra las entradas de IndexedDB cuyo campo `fecha` coincida con la fecha local actual. Los ítems de días anteriores no se eliminan de IndexedDB pero no aparecen en `/hoy`.

---

### BR-07: Porción de referencia para productos escaneados

Si Open Food Facts no devuelve un tamaño de porción (`serving_size`), la app muestra los valores nutricionales **exclusivamente por 100 g**. No se calcula ni muestra un "valor por porción" cuando la porción no está definida.

---

### BR-08: Lógica de búsqueda de alternativas

1. Buscar el alimento en la tabla local (`lib/alternatives.ts`) por coincidencia exacta o parcial del nombre.
2. Si se encuentra → usar la alternativa local (incluye nombre y kcal/100 g estimadas).
3. Si no se encuentra → llamar a Claude con el nombre del alimento, kcal/100 g y veredicto, y pedir respuesta en JSON: `{ "nombre": string, "kcal_por_100g": number }`.
4. Si Claude devuelve un error, respuesta inválida, o `kcal_por_100g` ≤ 0 → no mostrar el `AlternativeCard` (omisión silenciosa, sin mensaje de error visible).

---

### BR-09: Cálculo del objetivo calórico en onboarding

Fórmula implementada en `lib/onboarding.ts`:

```
kcal_base           = { "bajar": 1700, "mantener": 2000, "músculo": 2400, "sano": 2000 }[objetivo_mejorar]
kcal_deporte        = tabla_deportes[deporte_seleccionado]  // kcal/día estimadas; definida en lib/onboarding.ts
                      (si no selecciona deporte → 0)
objetivo_calculado  = kcal_base + (kcal_deporte × dias_por_semana / 7)
objetivo_redondeado = round(objetivo_calculado / 50) × 50   // cincuentena más cercana
objetivo_final      = clamp(objetivo_redondeado, 800, 6000)
```

Modo manual: el usuario ingresa directamente un valor en el rango **800–6 000 kcal**.

Reglas adicionales:
- El cálculo es una estimación de referencia, no personalizada al metabolismo. Se muestra el aviso: "Estimación de referencia — consultá con un profesional de la salud".
- El valor calculado se muestra como sugerencia; el usuario puede modificarlo antes de confirmar el onboarding.
- El objetivo final se guarda en `localStorage` bajo la clave `calorias_objetivo_diario` (misma clave que BR-05).
- **Rango unificado (Q5 cerrada):** Tanto el onboarding como la configuración manual en la tab Perfil usan el rango **800–6 000 kcal** (decisión PM 2026-12-13). BR-05 y BR-09 están alineados.

---

### BR-10: Conversión de unidades de agua

Implementada en `lib/water.ts`. Los datos se almacenan siempre en **ml**; la conversión es solo de visualización.

| Unidad elegida | Incremento por toque | Factor a ml | Ejemplo: 2 000 ml mostrado como |
|---|---|---|---|
| ml | 250 ml | × 1 | 2 000 ml |
| cl | 25 cl | × 10 | 200 cl |
| vasos | 1 vaso | × 250 | 8 vasos |

Reglas adicionales:
- 1 vaso = 250 ml (referencia fija en v1; no configurable por el usuario).
- El objetivo de agua se guarda en `localStorage` bajo la clave `agua_objetivo_ml` (siempre en ml).
- Rango válido del objetivo: **500–5 000 ml**.
- Si `agua_objetivo_ml` no existe en `localStorage`, se usa **2 000 ml** (8 vasos) por defecto.
- Al mostrar progreso, se convierte desde ml a la unidad elegida para visualización.

---

### BR-11: Definición de "día en objetivo" (KPI semanal)

Un día calórico se considera **"en objetivo"** si cumple **ambas** condiciones:
1. Tiene al menos un ítem de alimento registrado en IndexedDB para esa fecha (BR-06).
2. `kcal_consumidas ≤ objetivo_calórico_diario`.

No se aplica tolerancia ni cota mínima: un día sin ítems registrados (kcal = 0) **no** cuenta como "en objetivo" aunque 0 ≤ objetivo.

Este KPI se usa en la tab Semana para mostrar "X/7 días en objetivo" y en el promedio de agua (que solo incluye días con al menos 1 registro de agua).

---

### BR-12: Datos enviados al asistente IA

La ruta `/api/asistente` recibe exclusivamente datos **agregados**. Nunca viajan listas de alimentos individuales, fotos ni información personal más allá del primer nombre y el objetivo declarado.

```typescript
// Resumen diario
{ tipo: "diario", nombre: string,          // primer token del campo nombre del onboarding
  objetivo_kcal: number, kcal_consumidas: number,
  objetivo_agua_ml: number, agua_ml: number,
  macros: { proteinas_g: number, carbohidratos_g: number, grasas_g: number },
  objetivo_usuario: "bajar" | "mantener" | "músculo" | "sano" }

// Resumen semanal (promedios de los últimos 7 días con datos)
{ tipo: "semanal", nombre: string,
  objetivo_kcal: number, kcal_promedio: number, dias_en_objetivo: number,
  agua_promedio_ml: number, objetivo_agua_ml: number,
  objetivo_usuario: "bajar" | "mantener" | "músculo" | "sano" }

// ¿Qué ceno?
{ tipo: "sugerencia_cena", nombre: string,
  objetivo_kcal: number, kcal_consumidas: number,
  objetivo_usuario: "bajar" | "mantener" | "músculo" | "sano" }

// Pregunta libre
{ tipo: "libre", nombre: string,
  pregunta: string,                   // máx. 300 caracteres; validado en cliente antes de enviar
  objetivo_usuario: "bajar" | "mantener" | "músculo" | "sano" }
```

El nombre enviado es el primer token (antes del primer espacio) del campo nombre del onboarding. Los datos nunca se persisten en el servidor.

---

### BR-13: Límite de llamadas al asistente IA por día

- Máximo **10 llamadas por día por dispositivo**.
- El conteo se guarda en `localStorage` bajo las claves `asistente_llamadas_fecha` (fecha local `YYYY-MM-DD`) y `asistente_llamadas_count` (número de llamadas realizadas hoy).
- El contador se resetea a medianoche hora local del dispositivo (misma lógica que BR-06).
- Si se alcanza el límite: mostrar mensaje no bloqueante "Alcanzaste el límite de consultas de hoy (10/10). Volvé mañana." y deshabilitar el botón de enviar.
- El contador **no se incrementa** si la llamada al servidor devuelve error HTTP 5xx o timeout (falla del servidor, no del usuario).
- Si `localStorage` no está disponible: no aplicar límite (caso excepcional, no bloquear al usuario por falla de storage).

---

## US-01: Foto del plato — estimación de calorías y macros

**Como** usuario / **quiero** fotografiar mi plato o subir una imagen y obtener un desglose de calorías y macros estimados por alimento / **para** saber qué estoy comiendo sin tener que buscar cada ingrediente manualmente.

### Criterios de aceptación

**Escenario 1 — Happy path: foto con alimentos detectados**

```gherkin
Dado que el usuario está en /foto y el dispositivo tiene conexión a internet
Cuando captura o sube una imagen que muestra al menos un alimento sobre un plato
Entonces la app comprime la imagen en cliente (lib/image.ts)
  Y envía la imagen a POST /api/analizar-plato
  Y muestra una lista con al menos un alimento detectado
  Y cada fila muestra: nombre del alimento, gramos estimados, kcal, proteínas, carbohidratos y grasas
  Y muestra el total de kcal y macros al pie de la lista
  Y el componente Disclaimer con el texto "La estimación es aproximada" está visible de forma permanente
  Y el botón "Sumar al día" está habilitado
```

**Escenario 2 — Foto sin alimentos visibles (EC-01)**

```gherkin
Dado que el usuario envió una imagen que no contiene comida reconocible
Cuando la API de Claude devuelve una lista de alimentos vacía o con cero ítems
Entonces la app muestra el mensaje "No se detectó ningún alimento en la imagen. Intentá con una foto más clara o con mejor iluminación."
  Y no muestra lista de alimentos
  Y el botón "Sumar al día" no está visible
```

**Escenario 3 — Foto sin plato visible como referencia de tamaño (EC-02)**

```gherkin
Dado que la imagen contiene alimentos pero Claude no detecta un plato de referencia
Cuando la API devuelve alimentos detectados sin indicación de referencia de diámetro
Entonces la app muestra los alimentos, gramos estimados, kcal y macros normalmente
  Y muestra el aviso adicional "No se detectó un plato de referencia; la estimación de porciones puede ser menos precisa."
  Y el Disclaimer estándar sigue visible
```

**Escenario 4 — Sin conexión a internet (EC-06)**

```gherkin
Dado que el dispositivo del usuario no tiene conexión a internet
Cuando el usuario intenta capturar o subir una imagen para analizar
Entonces la app muestra el mensaje "Sin conexión. Revisá tu conexión a internet e intentá de nuevo."
  Y no realiza ninguna llamada a /api/analizar-plato
```

**Escenario 5 — Error o timeout de la API de Claude (EC-07)**

```gherkin
Dado que la app envió la imagen al servidor
Cuando la ruta /api/analizar-plato devuelve un error HTTP 5xx, timeout o JSON inválido
Entonces la app muestra el mensaje "No se pudo analizar la imagen. Intentá de nuevo más tarde."
  Y no muestra ningún resultado parcial
  Y ofrece un botón "Reintentar" que permite volver a enviar la misma imagen
```

**Escenario 6 — Permiso de cámara denegado (EC-05)**

```gherkin
Dado que el usuario está en /foto
Cuando el navegador deniega el permiso para acceder a la cámara
Entonces la app muestra el mensaje "Permiso de cámara denegado. Habilitalo en la configuración de tu navegador."
  Y ofrece además la opción de subir una imagen desde la galería del dispositivo
```

### Reglas de negocio aplicables
BR-01 (recálculo) · BR-05 (objetivo por defecto) · BR-06 (fecha del día)

### Edge cases
- EC-01: foto sin comida → mensaje claro, sin lista, sin botón "Sumar al día".
- EC-02: sin plato visible → aviso adicional de precisión reducida; sigue mostrando resultados.
- EC-05: cámara denegada → ofrecer subida desde galería.
- EC-06: sin conexión → error previo a la llamada.
- EC-07: error/timeout de Claude → mensaje + botón Reintentar.

### Preguntas abiertas para PM
- Q1: ¿Se ofrece siempre la opción de subir imagen desde galería en /foto aunque la cámara esté disponible? **Cerrada — decisión PM 2026-12-13: sí, cámara y galería siempre visibles en /foto.**

---

## US-02: Corrección manual de alimento o porción con recálculo inmediato

**Como** usuario / **quiero** poder editar el nombre de un alimento o su gramaje en la lista de resultados de /foto / **para** corregir errores de la IA y obtener un cálculo más preciso de mis calorías reales.

### Criterios de aceptación

**Escenario 1 — Corrección de gramaje**

```gherkin
Dado que la app muestra la lista de alimentos detectados en /foto
Cuando el usuario toca el campo de gramos de un alimento y escribe un nuevo valor numérico positivo
Entonces las kcal y macros de ese alimento se recalculan instantáneamente en cliente siguiendo BR-01
  Y el total de kcal y macros al pie de la lista se actualiza de inmediato
  Y no se realiza ninguna llamada a la API
```

**Escenario 2 — Corrección del nombre del alimento**

```gherkin
Dado que la app muestra la lista de alimentos detectados
Cuando el usuario edita el nombre de un alimento (campo de texto libre) y confirma
Entonces el nombre actualizado se refleja en la lista
  Y si el alimento editado tiene sus valores por 100 g ya disponibles, el recálculo se aplica con BR-01
  Y si no hay valores por 100 g para el nuevo nombre, los campos de kcal y macros de ese ítem se muestran como "—"
```

**Escenario 3 — Gramaje ingresado inválido**

```gherkin
Dado que el usuario está editando el gramaje de un alimento
Cuando ingresa un valor no numérico, cero o negativo
Entonces el campo de gramaje se marca visualmente como inválido (borde rojo)
  Y no se actualiza el total calórico hasta que se ingrese un valor válido
  Y el último valor válido se mantiene como referencia para el cálculo
```

**Escenario 4 — Campo de gramaje dejado vacío**

```gherkin
Dado que el usuario borró el contenido del campo de gramaje
Cuando el campo queda vacío (string vacío)
Entonces el campo se trata como inválido (igual que EC-R1)
  Y se mantiene el último valor válido hasta que el usuario ingrese uno nuevo
```

### Reglas de negocio aplicables
BR-01 (recálculo en cliente sin llamada a API)

### Edge cases
- EC-R1: campo vacío o valor ≤ 0 → mantener último valor válido, marcar campo inválido.
- EC-R2: nombre editado sin valores nutricionales disponibles → mostrar "—" sin crashear.

---

## US-03: Aviso permanente de estimación aproximada

**Como** usuario / **quiero** ver siempre un aviso claro de que los datos nutricionales estimados por IA son aproximados / **para** tomar decisiones informadas sin confiar ciegamente en los valores mostrados.

### Criterios de aceptación

**Escenario 1 — Aviso en pantalla de foto**

```gherkin
Dado que el usuario está en /foto (con o sin resultados cargados)
Cuando visualiza la pantalla en cualquier momento — incluso durante el estado de carga
Entonces el componente Disclaimer está visible mostrando el texto "La estimación es aproximada"
  Y no puede ser cerrado ni ocultado por el usuario
```

**Escenario 2 — Aviso en pantalla de escaneo con datos de Open Food Facts**

```gherkin
Dado que el usuario está en /escanear y hay un resultado de producto cargado desde Open Food Facts
Cuando el resultado fue obtenido de la base de datos (no de IA)
Entonces el componente Disclaimer está visible
  Y el texto es "Datos nutricionales provistos por Open Food Facts"
```

**Escenario 3 — Aviso adicional cuando la alternativa fue sugerida por Claude**

```gherkin
Dado que se muestra un AlternativeCard cuya alternativa fue provista por Claude (no por tabla local)
Cuando el AlternativeCard es visible
Entonces debajo del ahorro calórico aparece el texto "(estimación aproximada)"
```

### Reglas de negocio aplicables
Ninguna regla de negocio numérica — es un requisito de UI obligatorio (AC-09 del PRD).

### Edge cases
- EC-D1: el Disclaimer debe ser visible incluso si la lista de alimentos está en estado de carga (spinner activo).

---

## US-04: Escaneo de código de barras de producto envasado

**Como** usuario / **quiero** escanear el código de barras o QR de un producto envasado / **para** ver sus datos nutricionales y saber si es un producto "bueno" o "malo" sin tener que leer la etiqueta.

### Criterios de aceptación

**Escenario 1 — Happy path: producto encontrado con Nutri-Score**

```gherkin
Dado que el usuario está en /escanear con permiso de cámara concedido y conexión disponible
Cuando apunta la cámara a un código EAN-13 o UPC válido de un producto existente en Open Food Facts con Nutri-Score
Entonces la app decodifica el código con html5-qrcode
  Y consulta /api/producto/[codigo] que llama a Open Food Facts
  Y muestra: nombre del producto, imagen (si disponible), kcal por 100 g, kcal por porción (si disponible), macros básicos (proteínas, carbohidratos, grasas) y veredicto calculado con BR-02
  Y el VerdictBadge muestra "bueno" en verde (Nutri-Score A/B) o "malo" en rojo suave (D/E)
  Y el Disclaimer "Datos nutricionales provistos por Open Food Facts" está visible
```

**Escenario 2 — Producto encontrado sin Nutri-Score (fallback BR-03)**

```gherkin
Dado que el producto escaneado existe en Open Food Facts pero no tiene Nutri-Score registrado
Cuando la app aplica lib/scoring.ts con la lógica de BR-03
Entonces el VerdictBadge muestra "bueno", "neutro" o "malo" según la clasificación FSA
  Y el criterio utilizado se indica en un texto auxiliar pequeño: "Basado en criterios FSA"
```

**Escenario 3 — Producto no encontrado en Open Food Facts (EC-03)**

```gherkin
Dado que el usuario escaneó un código EAN/UPC válido (formato numérico correcto)
Cuando Open Food Facts devuelve status 0 o no encuentra el producto
Entonces la app muestra el mensaje "Producto no encontrado en Open Food Facts. Puede que no esté registrado en la base de datos."
  Y no muestra veredicto ni datos nutricionales
  Y no muestra el botón "Sumar al día"
```

**Escenario 4 — Producto encontrado sin datos nutricionales suficientes (EC-04)**

```gherkin
Dado que el producto existe en Open Food Facts pero su entrada carece de kcal, azúcar, grasa saturada y sal
Cuando la app no puede calcular ningún veredicto
Entonces muestra el nombre del producto (si está disponible)
  Y muestra el mensaje "Este producto no tiene datos nutricionales completos en Open Food Facts."
  Y no muestra veredicto
  Y permite igualmente agregar el ítem al registro del día con kcal = 0 (como registro manual)
```

**Escenario 5 — Código QR que no es EAN de un producto (EC-08)**

```gherkin
Dado que el usuario escaneó un código QR que contiene texto libre o una URL (no un EAN/UPC numérico de 8–14 dígitos)
Cuando la app detecta el código
Entonces muestra el mensaje "El código escaneado no corresponde a un producto. Escaneá el código de barras de la etiqueta del producto."
  Y el escáner sigue activo sin navegar a ningún lado
  Y no llama a /api/producto/[codigo]
```

**Escenario 6 — Permiso de cámara denegado (EC-05)**

```gherkin
Dado que el usuario está en /escanear
Cuando el navegador deniega el permiso para la cámara
Entonces la app muestra el mensaje "Permiso de cámara denegado. Habilitalo en la configuración de tu navegador para poder escanear."
  Y no muestra el componente BarcodeScanner
```

**Escenario 7 — Sin conexión a internet (EC-06)**

```gherkin
Dado que el dispositivo no tiene conexión a internet
Cuando el usuario apunta la cámara a un código y este es detectado
Entonces la app muestra el mensaje "Sin conexión. Revisá tu conexión e intentá de nuevo."
  Y no llama a /api/producto/[codigo]
```

### Reglas de negocio aplicables
BR-02 (veredicto Nutri-Score) · BR-03 (veredicto fallback FSA) · BR-07 (referencia 100 g sin porción)

### Edge cases
- EC-03: producto no encontrado en Open Food Facts.
- EC-04: producto sin datos nutricionales → no mostrar veredicto.
- EC-05: cámara denegada → sin componente BarcodeScanner.
- EC-06: sin conexión → error previo a la llamada.
- EC-08: QR no es EAN → mensaje + escáner sigue activo.

### Preguntas abiertas para PM
- Q2: ¿El veredicto "neutro" (Nutri-Score C o fallback con 2+ medios) debería mostrar el `AlternativeCard` en algún caso? **Cerrada — decisión PM 2026-12-13: no, el veredicto neutro no dispara AlternativeCard en v1 (coincide con justificación BA en BR-02).**

---

## US-05: Alternativa más sana con calorías ahorradas

**Como** usuario / **quiero** recibir una sugerencia de alternativa más sana cuando el alimento que consumí tiene veredicto "malo" / **para** saber qué podría comer en su lugar y cuántas calorías me ahorraría el cambio.

### Criterios de aceptación

**Escenario 1 — Alternativa encontrada en tabla local**

```gherkin
Dado que el alimento (desde foto o escaneo) tiene veredicto "malo"
Cuando el nombre del alimento coincide exacta o parcialmente con una entrada de lib/alternatives.ts
Entonces se muestra el AlternativeCard con: nombre de la alternativa, kcal estimadas de la alternativa y el texto "Ahorrás aprox. X kcal" calculado con BR-04
  Y el valor X es un número entero positivo
  Y no se muestra la etiqueta "(estimación aproximada)" porque el dato viene de tabla local
```

**Escenario 2 — Alternativa sugerida por Claude (fallback BR-08)**

```gherkin
Dado que el alimento tiene veredicto "malo" y no hay coincidencia en lib/alternatives.ts
Cuando la app llama a Claude con el nombre y kcal del alimento y recibe JSON válido con nombre y kcal_por_100g
Entonces se muestra el AlternativeCard con la alternativa sugerida
  Y debajo del ahorro calórico aparece el texto "(estimación aproximada)"
```

**Escenario 3 — Claude no puede sugerir alternativa (EC-A1)**

```gherkin
Dado que el alimento tiene veredicto "malo" y no hay coincidencia local
Cuando Claude devuelve un error HTTP, timeout o JSON inválido (sin los campos requeridos)
Entonces el AlternativeCard no se muestra
  Y el resto de la pantalla (datos del alimento, veredicto) sigue mostrándose normalmente
  Y no se muestra ningún mensaje de error relacionado con la alternativa
```

**Escenario 4 — kcal ahorradas sería cero o negativo (EC-A2)**

```gherkin
Dado que se calculó una alternativa (local o de Claude)
Cuando BR-04 calcula kcal_ahorradas ≤ 0 (la alternativa tiene igual o más calorías que el original)
Entonces el AlternativeCard no se muestra
```

### Reglas de negocio aplicables
BR-04 (calorías ahorradas) · BR-08 (lógica tabla local → Claude)

### Edge cases
- EC-A1: Claude devuelve error al buscar alternativa → no mostrar AlternativeCard, sin mensaje de error visible.
- EC-A2: kcal_ahorradas ≤ 0 → no mostrar AlternativeCard.

---

## US-06: Agregar alimento al registro del día

**Como** usuario / **quiero** agregar con un toque lo que comí al registro del día / **para** acumular el total calórico de todas mis comidas y ver cuánto llevo consumido.

### Criterios de aceptación

**Escenario 1 — Agregar desde análisis de foto**

```gherkin
Dado que el usuario está viendo los resultados de un análisis de foto con al menos un alimento detectado
Cuando presiona el botón "Sumar al día"
Entonces se persiste en IndexedDB (lib/storage.ts) un ítem con: label "Plato analizado", kcal: total estimado (con correcciones si las hay), macros totales y fecha: fecha local actual (BR-06)
  Y se muestra un toast de confirmación "Sumado al día"
  Y la app navega a la vista /hoy para que el usuario vea el impacto en su objetivo
  Y el total calórico del día se actualiza de inmediato al llegar a /hoy
```

**Escenario 2 — Agregar desde escaneo de producto**

```gherkin
Dado que el usuario está viendo el resultado de un producto escaneado con datos nutricionales disponibles
Cuando presiona el botón "Sumar al día"
Entonces se persiste en IndexedDB un ítem con: nombre del producto, kcal/100 g como referencia y fecha local (BR-06)
  Y se muestra un toast de confirmación "Sumado al día"
  Y la app navega a la vista /hoy para que el usuario vea el impacto en su objetivo
  Y el total del día se actualiza de inmediato al llegar a /hoy
```

**Escenario 3 — Eliminar un ítem del registro**

```gherkin
Dado que el usuario está en /hoy y ve la lista de ítems del día
Cuando desliza o toca el botón de eliminar de un ítem
Entonces ese ítem se elimina de IndexedDB (lib/storage.ts)
  Y el total calórico del día se recalcula y actualiza de inmediato
```

**Escenario 4 — Sin datos disponibles para sumar**

```gherkin
Dado que el análisis de foto no detectó ningún alimento (lista vacía)
Cuando la pantalla no muestra botón "Sumar al día"
Entonces el usuario no puede agregar un ítem vacío al registro
```

**Escenario 5 — IndexedDB no disponible (EC-S1)**

```gherkin
Dado que el navegador del usuario no permite acceder a IndexedDB (ej. modo privado con restricciones)
Cuando el usuario intenta usar cualquier función de registro
Entonces la app muestra el mensaje "El almacenamiento local no está disponible en este navegador. Intentá en modo normal."
  Y el botón "Sumar al día" se muestra deshabilitado
```

### Reglas de negocio aplicables
BR-05 (objetivo por defecto) · BR-06 (fecha del día a medianoche local)

### Edge cases
- EC-S1: IndexedDB no disponible → mensaje de error + botón deshabilitado.
- EC-S2: el usuario presiona "Sumar al día" dos veces para el mismo análisis → se permiten duplicados en v1 (sin restricción).

### Preguntas abiertas para PM
- Q3: ¿Al presionar "Sumar al día" se debe navegar a /hoy o mostrar toast y quedar en pantalla actual? **Cerrada — decisión PM 2026-12-13: toast de confirmación + navegar a /hoy, para que el usuario vea el impacto en su objetivo (coincide con el prototipo interactivo en apps/calorias-prototipo/index.html).**

---

## US-07: Ver resumen del día con progreso calórico

**Como** usuario / **quiero** ver el total de calorías que consumí hoy comparado con mi objetivo diario / **para** saber cuánto margen calórico me queda en el día.

### Criterios de aceptación

**Escenario 1 — Resumen con ítems registrados**

```gherkin
Dado que el usuario tiene al menos un ítem registrado para el día actual
Cuando accede a la pantalla de inicio o a /hoy
Entonces ve el total de kcal consumidas (suma de todos los ítems de hoy)
  Y ve una barra de progreso que representa consumed/objetivo × 100
  Y ve la lista de ítems del día con nombre y kcal de cada uno
  Y si consumed ≥ objetivo, la barra se muestra en rojo suave indicando que se superó el objetivo
  Y el total del día se actualiza en tiempo real si se agrega o elimina un ítem
```

**Escenario 2 — Sin ítems registrados hoy**

```gherkin
Dado que el usuario no registró ningún alimento hoy (o es un día nuevo según BR-06)
Cuando accede a /hoy o a la pantalla de inicio
Entonces ve 0 kcal consumidas y la barra de progreso en 0%
  Y ve el mensaje "Todavía no registraste nada hoy"
  Y ve el objetivo configurable (o 2 000 kcal por defecto — BR-05)
```

**Escenario 3 — Cambio de día a medianoche local (BR-06)**

```gherkin
Dado que el usuario tiene ítems registrados del día anterior
Cuando abre la app luego de la medianoche hora local del dispositivo
Entonces la vista /hoy muestra 0 kcal consumidas y la lista vacía
  Y los ítems del día anterior siguen en IndexedDB pero no aparecen en /hoy
  Y el mensaje "Todavía no registraste nada hoy" está visible
```

### Reglas de negocio aplicables
BR-05 (objetivo por defecto 2 000 kcal) · BR-06 (cambio de día a medianoche local)

### Edge cases
- EC-H1: si el objetivo almacenado en localStorage es 0 (valor inválido), la app usa 2 000 kcal y muestra advertencia visual: "Objetivo inválido; usando 2 000 kcal por defecto."

---

## US-08: Configurar objetivo calórico diario

**Como** usuario / **quiero** poder cambiar mi objetivo calórico diario / **para** adaptar el seguimiento a mis necesidades personales (dieta, restricción calórica, entrenamiento, etc.).

### Criterios de aceptación

**Escenario 1 — Cambiar el objetivo exitosamente**

```gherkin
Dado que el usuario accede a la pantalla de configuración de objetivo
Cuando ingresa un número entero entre 800 y 6 000 (kcal) y confirma
Entonces el nuevo valor se guarda en localStorage bajo la clave calorias_objetivo_diario
  Y la barra de progreso en /hoy y en la pantalla de inicio se recalcula con el nuevo objetivo de forma inmediata
  Y el valor persiste al cerrar y reabrir la app
```

**Escenario 2 — Valor inválido**

```gherkin
Dado que el usuario está configurando su objetivo
Cuando ingresa un valor no numérico, cero, negativo, menor a 800 o mayor a 6 000 kcal
Entonces el campo se marca visualmente como inválido (borde rojo)
  Y no se guarda el nuevo valor
  Y se muestra el mensaje de validación "Ingresá un valor entre 800 y 6 000 kcal"
  Y el último valor guardado (o 2 000 kcal por defecto) sigue en uso
```

**Escenario 3 — Objetivo no configurado (primer uso)**

```gherkin
Dado que el usuario abre la app por primera vez y calorias_objetivo_diario no existe en localStorage
Cuando accede a cualquier pantalla que muestre el objetivo
Entonces se usa el valor por defecto de 2 000 kcal (BR-05)
  Y el objetivo se muestra con la etiqueta "(por defecto)"
```

**Escenario 4 — localStorage no disponible (EC-O1)**

```gherkin
Dado que el navegador del usuario no permite acceder a localStorage (modo privado con restricciones)
Cuando el usuario intenta configurar o leer el objetivo calórico
Entonces se usa 2 000 kcal en memoria durante la sesión activa
  Y se muestra el aviso "El objetivo no puede guardarse en este modo de navegación. Se usarán 2 000 kcal mientras la app esté abierta."
```

### Reglas de negocio aplicables
BR-05 (objetivo por defecto 2 000 kcal, rango válido 800–6 000 kcal)

### Edge cases
- EC-O1: localStorage no disponible → objetivo en memoria, 2 000 kcal, aviso al usuario.
- EC-O2: objetivo ingresado > 6 000 kcal o < 800 kcal → rechazar; mensaje de validación.

### Preguntas abiertas para PM
- Q4: ¿Se muestra advertencia adicional cuando el objetivo ingresado parece extremo (ej. < 1 000 kcal o > 4 000 kcal) aunque sea técnicamente válido? **Cerrada — decisión PM 2026-12-13: sí, mostrar aviso no bloqueante: "Este objetivo parece inusualmente bajo/alto. ¿Querés continuar?"**

---

## US-09: F5 — Onboarding al primer uso

**Como** usuario nuevo / **quiero** completar una bienvenida de 5 pasos que me pregunta mi nombre, mis objetivos y cuánto quiero comer al día / **para** que la app esté personalizada para mí desde el primer uso.

### Criterios de aceptación

**Escenario 1 — Happy path: completar onboarding con objetivo calculado por deporte**

```gherkin
Dado que el usuario abre la app por primera vez y onboarding_complete no existe en localStorage
Cuando navega automáticamente a app/onboarding/page.tsx
Entonces ve los 5 pasos del wizard en orden:
  Paso 1: campo de texto para su nombre (obligatorio, mínimo 1 carácter no espacio)
  Paso 2: selección única de objetivo a mejorar (bajar peso / mantener / ganar músculo / estar más sano)
  Paso 3: selección múltiple de para qué usa la app (opciones predefinidas + libre)
  Paso 4: modo objetivo calórico — elige entre "deporte" (selecciona deporte + días/semana, fórmula BR-09) con valor calculado visible
  Paso 5: resumen con nombre, objetivo elegido, kcal/día calculadas y aviso "Estimación de referencia — consultá con un profesional de la salud"; botón "Empezar"
Y al presionar "Empezar" en el paso 5:
  objetivo calculado se guarda en localStorage (clave calorias_objetivo_diario)
  datos de onboarding (nombre, objetivo_mejorar, deporte, dias_semana) se guardan en localStorage
  onboarding_complete = true se guarda en localStorage
  la app navega a /hoy (tab Hoy)
  la BottomNav es visible a partir de este momento
```

**Escenario 2 — Completar onboarding con objetivo manual**

```gherkin
Dado que el usuario está en el paso 4 del onboarding
Cuando elige modo "manual" e ingresa un valor entre 800 y 6 000 kcal
Entonces el valor ingresado se usa como objetivo calórico (sin aplicar la fórmula de BR-09)
  Y el paso 5 muestra el valor ingresado como objetivo diario
  Y el aviso de referencia sigue visible
```

**Escenario 3 — Nombre vacío o solo espacios**

```gherkin
Dado que el usuario está en el paso 1 del onboarding
Cuando intenta avanzar al paso 2 con el campo nombre vacío o con solo espacios en blanco
Entonces el campo se marca visualmente como inválido (borde rojo)
  Y el avance al siguiente paso no ocurre
  Y se muestra el mensaje "Ingresá tu nombre para continuar"
```

**Escenario 4 — Valor manual fuera de rango en paso 4**

```gherkin
Dado que el usuario está en el paso 4 en modo manual
Cuando ingresa un valor menor a 800 o mayor a 6 000 kcal
Entonces el campo se marca como inválido (borde rojo)
  Y el avance al paso 5 no ocurre
  Y se muestra el mensaje "Ingresá un valor entre 800 y 6 000 kcal"
```

**Escenario 5 — Onboarding interrumpido (EC-ON1)**

```gherkin
Dado que el usuario cerró la app en el paso 2, 3 o 4 del onboarding (antes de completarlo)
Cuando vuelve a abrir la app
Entonces onboarding_complete sigue siendo false (o ausente en localStorage)
  Y la app navega al onboarding nuevamente desde el paso 1
  Y no se precarga ningún dato parcial del intento anterior (v1 no guarda estado parcial del wizard)
```

### Reglas de negocio aplicables
BR-09 (fórmula de objetivo calórico) · BR-05 (clave `calorias_objetivo_diario` en localStorage)

### Edge cases
- EC-ON1: onboarding interrumpido → retomar desde paso 1 sin estado parcial.
- EC-ON2: `onboarding_complete = true` pero datos ausentes o corruptos en localStorage → la app ignora el flag, muestra onboarding nuevamente y sobreescribe al completar.

---

## US-10: F5 — Editar datos de onboarding desde Perfil

**Como** usuario / **quiero** editar mi nombre, objetivo, deporte, frecuencia y objetivo calórico desde la tab Perfil / **para** actualizar mi perfil si mis objetivos cambian sin perder el historial.

### Criterios de aceptación

**Escenario 1 — Happy path: editar y guardar objetivo calórico**

```gherkin
Dado que el usuario está en la tab Perfil con datos de onboarding ya cargados
Cuando modifica el objetivo calórico a un valor válido (800–6 000 kcal) y presiona "Guardar"
Entonces el nuevo valor se guarda en localStorage (clave calorias_objetivo_diario)
  Y la barra de progreso en la tab Hoy se recalcula con el nuevo objetivo de forma inmediata
  Y el gráfico de la tab Semana actualiza la línea de objetivo
  Y se muestra el toast "Cambios guardados"
```

**Escenario 2 — Rehacer onboarding**

```gherkin
Dado que el usuario está en la tab Perfil
Cuando presiona "Rehacer bienvenida" y confirma la acción con un diálogo
Entonces onboarding_complete se elimina de localStorage
  Y la app navega al flujo de onboarding desde el paso 1
  Y los datos de onboarding previos no se precargan (empieza desde cero)
  Y el historial de alimentos y agua en IndexedDB no se elimina
```

**Escenario 3 — Borrar todos los datos con confirmación (EC-P1)**

```gherkin
Dado que el usuario está en la tab Perfil
Cuando presiona "Borrar todos los datos"
Entonces la app muestra un diálogo de confirmación: "Esta acción eliminará todo tu historial y configuración. ¿Querés continuar?"
  Y si el usuario confirma: se limpian IndexedDB (historial de alimentos y agua) y localStorage (objetivos, datos de onboarding, contador asistente)
    Y onboarding_complete se elimina
    Y la app navega al onboarding desde el paso 1
  Y si el usuario cancela: no se elimina ningún dato y permanece en la tab Perfil
```

**Escenario 4 — Datos de perfil ausentes o corruptos (EC-ON2)**

```gherkin
Dado que localStorage tiene onboarding_complete = true pero los datos de perfil están ausentes o corruptos
Cuando el usuario accede a la tab Perfil
Entonces la app muestra los campos con valores por defecto (nombre vacío, objetivo 2 000 kcal, sin deporte seleccionado)
  Y permite al usuario completar y guardar los datos faltantes
  Y no genera un crash ni un estado de error irrecuperable
```

### Reglas de negocio aplicables
BR-09 (recálculo si cambia deporte/frecuencia) · BR-05 (rango objetivo kcal: 800–6 000 kcal)

### Edge cases
- EC-ON2: datos ausentes o corruptos → mostrar defaults y permitir completar.
- EC-P1: borrar datos requiere confirmación explícita; sin confirmación no se elimina nada.

---

## US-11: F6 — Registrar agua desde tab Hoy

**Como** usuario / **quiero** sumar vasos de agua con un toque desde la vista de hoy / **para** controlar mi hidratación diaria sin salir de la pantalla principal.

### Criterios de aceptación

**Escenario 1 — Happy path: sumar agua**

```gherkin
Dado que el usuario está en la tab Hoy con almacenamiento disponible
Cuando presiona el botón de sumar agua en el componente WaterTracker
Entonces se registra un incremento de 250 ml en IndexedDB para la fecha actual (BR-06, BR-10)
  Y el contador de agua del día se actualiza de inmediato (sin recarga de página)
  Y la barra de progreso de agua muestra el nuevo total en la unidad configurada (ml, cl o vasos)
  Y si el total supera el objetivo, la barra se muestra en verde indicando objetivo alcanzado (no bloquea sumar más)
```

**Escenario 2 — Sin datos de agua registrados hoy**

```gherkin
Dado que el usuario no registró agua hoy (nuevo día o primer uso)
Cuando accede a la tab Hoy
Entonces WaterTracker muestra 0 en la unidad configurada frente al objetivo de agua
  Y el mensaje "Todavía no tomaste agua hoy" (u equivalente) está visible
```

**Escenario 3 — Cambio de día a medianoche (BR-06)**

```gherkin
Dado que el usuario sumó agua antes de medianoche
Cuando abre la app luego de la medianoche
Entonces el contador de agua de la tab Hoy muestra 0 (el día actual no tiene registros)
  Y el historial del día anterior sigue en IndexedDB y aparece en la tab Semana
```

**Escenario 4 — IndexedDB no disponible (EC-S1)**

```gherkin
Dado que el navegador no permite acceder a IndexedDB
Cuando el usuario intenta sumar agua
Entonces el botón de sumar agua se muestra deshabilitado
  Y se muestra el mensaje "El almacenamiento local no está disponible en este navegador."
```

### Reglas de negocio aplicables
BR-06 (fecha a medianoche local) · BR-10 (incremento de 250 ml, conversión de unidades)

### Edge cases
- EC-S1 (extendido): aplica también a sumar agua (mismo mecanismo de IndexedDB que sumar alimento).
- EC-W1: objetivo de agua = 0 o inválido en localStorage → usar 2 000 ml (8 vasos) por defecto; aviso visual.

---

## US-12: F6 — Configurar unidades y objetivo de agua

**Como** usuario / **quiero** elegir la unidad de agua (ml, cl, vasos) y definir mi objetivo diario de agua / **para** que el seguimiento use la unidad que yo prefiero y un objetivo acorde a mis necesidades.

### Criterios de aceptación

**Escenario 1 — Cambiar unidad de visualización**

```gherkin
Dado que el usuario está en la tab Perfil
Cuando elige una nueva unidad de agua (ml, cl o vasos) y guarda
Entonces la unidad elegida se guarda en localStorage (clave agua_unidad)
  Y el WaterTracker en la tab Hoy muestra el total y el objetivo en la nueva unidad de inmediato
  Y la tab Semana muestra el eje de agua con la nueva unidad
  Y los valores internos siguen almacenados en ml (BR-10)
```

**Escenario 2 — Cambiar objetivo de agua**

```gherkin
Dado que el usuario está en la tab Perfil
Cuando ingresa un nuevo objetivo de agua entre 500 y 5 000 ml (o su equivalente en la unidad elegida) y guarda
Entonces el nuevo objetivo se guarda en localStorage (clave agua_objetivo_ml, siempre en ml)
  Y la barra de progreso de agua en la tab Hoy se recalcula con el nuevo objetivo de inmediato
  Y el valor persiste al cerrar y reabrir la app
```

**Escenario 3 — Objetivo de agua fuera de rango**

```gherkin
Dado que el usuario está configurando el objetivo de agua
Cuando ingresa un valor equivalente a menos de 500 ml o más de 5 000 ml
Entonces el campo se marca como inválido (borde rojo)
  Y no se guarda el nuevo valor
  Y se muestra el mensaje "Ingresá un valor entre 500 y 5 000 ml"
  Y el último valor guardado (o 2 000 ml por defecto) sigue en uso
```

**Escenario 4 — localStorage no disponible (EC-W2)**

```gherkin
Dado que el navegador no permite acceder a localStorage
Cuando el usuario intenta configurar unidades u objetivo de agua
Entonces se usan los valores por defecto en memoria (2 000 ml, unidad vasos)
  Y se muestra el aviso "La configuración no puede guardarse en este modo de navegación. Se usarán los valores por defecto."
```

### Reglas de negocio aplicables
BR-10 (conversión de unidades, objetivo default 2 000 ml, rango 500–5 000 ml)

### Edge cases
- EC-W1: objetivo = 0 o inválido en localStorage → usar 2 000 ml (8 vasos) por defecto.
- EC-W2: localStorage no disponible → defaults en memoria, aviso al usuario.

---

## US-13: F7 — Gráficos semanales de calorías y agua

**Como** usuario / **quiero** ver un gráfico de barras de mis calorías y agua de los últimos 7 días / **para** entender mis tendencias semanales y si estoy cumpliendo mis objetivos.

### Criterios de aceptación

**Escenario 1 — Happy path: semana con datos en todos los días**

```gherkin
Dado que el usuario tiene ítems registrados en IndexedDB para los 7 días (incluido hoy)
Cuando accede a la tab Semana
Entonces ve dos bar charts (con recharts o librería aprobada en TDD):
  Chart 1: barras de kcal por día para los últimos 7 días con una línea horizontal del objetivo calórico
  Chart 2: barras de agua en ml por día con una línea horizontal del objetivo de agua
  Eje X: etiquetas de día de la semana (Lun, Mar, ..., Dom) o fecha corta
Y ve los KPIs: promedio de kcal/día, días en objetivo calórico (BR-11) y promedio de agua/día
  (los promedios se calculan solo sobre días con al menos 1 ítem registrado)
Y los días que superaron el objetivo calórico tienen la barra en rojo suave; el resto en el color acento
```

**Escenario 2 — Semana con días sin datos (EC-G1)**

```gherkin
Dado que el usuario tiene datos solo para algunos días de la semana (ej. 3 de los 7 días)
Cuando accede a la tab Semana
Entonces los días sin datos muestran barras con altura 0 (vacías) en ambos gráficos
  Y no se genera ni se muestra ningún valor inventado o estimado para esos días
  Y los KPIs (promedio kcal, días en objetivo, agua promedio) solo consideran los días con al menos 1 ítem registrado
```

**Escenario 3 — Semana sin ningún dato (EC-G2)**

```gherkin
Dado que el usuario no tiene ítems registrados en ninguno de los últimos 7 días
Cuando accede a la tab Semana
Entonces los gráficos muestran todas las barras en 0
  Y se muestra el mensaje "Todavía no hay datos registrados esta semana"
  Y los KPIs muestran "— kcal" y "0/7 días" según corresponda
```

**Escenario 4 — Cambio de objetivo calórico a mitad de semana**

```gherkin
Dado que el usuario cambió su objetivo calórico en la tab Perfil
Cuando accede a la tab Semana
Entonces la línea de objetivo horizontal refleja el objetivo calórico actual (no el histórico)
  Y los días previos se comparan contra el objetivo actual (simplificación v1 — sin historial de objetivos)
```

### Reglas de negocio aplicables
BR-06 (filtro por fecha local) · BR-10 (unidades de agua para eje Y) · BR-11 (definición "día en objetivo")

### Edge cases
- EC-G1: días sin datos → barras vacías, no inventadas; promedios solo con días con datos.
- EC-G2: semana completamente sin datos → gráficos en 0 + mensaje descriptivo.

---

## US-14: F8 — Resumen del día con asistente IA

**Como** usuario / **quiero** pedirle al asistente un resumen de lo que comí y tomé de agua hoy / **para** recibir una evaluación personalizada y una sugerencia de mejora basada en mis objetivos.

### Criterios de aceptación

**Escenario 1 — Happy path: resumen diario con datos disponibles**

```gherkin
Dado que el usuario tiene al menos 1 ítem registrado hoy y hay conexión disponible
Cuando accede a la tab Asistente y elige "Resumen de hoy"
Entonces la app agrega los datos del día según BR-12 (tipo "diario")
  Y llama a POST /api/asistente con el payload agregado (nunca con datos raw o imágenes)
  Y muestra un indicador de carga durante la llamada
  Y cuando recibe la respuesta, muestra el texto generado por Claude
  Y el tiempo de respuesta es menor a 15 segundos en conexión 4G (AC-15)
  Y el contador de llamadas del día se incrementa en 1 (BR-13)
```

**Escenario 2 — Sin datos registrados hoy (EC-AI3)**

```gherkin
Dado que el usuario no tiene ningún ítem registrado hoy
Cuando accede a la tab Asistente y elige "Resumen de hoy"
Entonces la app no llama a /api/asistente
  Y muestra el mensaje "Todavía no registraste nada hoy. Registrá alimentos o agua para obtener un resumen."
  Y el contador de llamadas no se incrementa
```

**Escenario 3 — Sin conexión a internet (EC-AI1)**

```gherkin
Dado que el dispositivo no tiene conexión a internet
Cuando el usuario intenta consultar al asistente
Entonces la app muestra el mensaje "Sin conexión. Revisá tu internet e intentá de nuevo."
  Y no llama a /api/asistente
  Y el botón de consulta se mantiene habilitado para reintentar
  Y el contador de llamadas no se incrementa
```

**Escenario 4 — Error de la API de Claude (EC-AI1)**

```gherkin
Dado que el usuario tiene conexión y realizó una consulta al asistente
Cuando /api/asistente devuelve un error HTTP 5xx o timeout
Entonces la app muestra el mensaje "No se pudo generar el resumen. Intentá de nuevo más tarde."
  Y ofrece un botón "Reintentar"
  Y el contador de llamadas (BR-13) no se incrementa (falla del servidor, no del usuario)
```

**Escenario 5 — Límite diario de consultas alcanzado (EC-AI2)**

```gherkin
Dado que el usuario ya realizó 10 consultas al asistente en el día actual (BR-13)
Cuando intenta realizar una consulta más
Entonces el botón de enviar está deshabilitado
  Y se muestra el mensaje "Alcanzaste el límite de consultas de hoy (10/10). Volvé mañana."
  Y el límite se resetea automáticamente al día siguiente (medianoche local BR-06)
```

### Reglas de negocio aplicables
BR-12 (payload enviado al asistente) · BR-13 (límite 10 llamadas/día) · BR-06 (reset a medianoche)

### Edge cases
- EC-AI1: sin conexión o error de servidor → mensaje + reintentar; contador no incrementa.
- EC-AI2: límite diario alcanzado → botón deshabilitado + mensaje; reset a medianoche.
- EC-AI3: sin datos registrados → no llamar a la API; mensaje descriptivo; contador no incrementa.

---

## US-15: F8 — Resumen semanal y preguntas libres al asistente

**Como** usuario / **quiero** pedirle al asistente un resumen de mi semana, una sugerencia de cena y hacerle preguntas libres sobre mi alimentación / **para** obtener orientación personalizada más allá del día actual.

### Criterios de aceptación

**Escenario 1 — Happy path: resumen semanal**

```gherkin
Dado que el usuario tiene datos en al menos 1 día de los últimos 7 y hay conexión disponible
Cuando accede a la tab Asistente y elige "Resumen de la semana"
Entonces la app calcula los promedios de los últimos 7 días (BR-12 tipo "semanal", BR-11)
  Y llama a POST /api/asistente con el payload agregado de la semana
  Y muestra el resumen generado por Claude con evaluación semanal y sugerencia personalizada
  Y el contador de llamadas del día se incrementa en 1 (BR-13)
```

**Escenario 2 — Happy path: "¿Qué ceno?"**

```gherkin
Dado que el usuario está en la tab Asistente con conexión disponible
Cuando elige la opción "¿Qué ceno?"
Entonces la app calcula las kcal ya consumidas hoy y el margen calórico restante (BR-12 tipo "sugerencia_cena")
  Y llama a /api/asistente con ese payload
  Y Claude devuelve una sugerencia de cena contextualizada al objetivo del usuario y al margen restante
  Y la respuesta se muestra en pantalla
  Y el contador de llamadas se incrementa en 1
```

**Escenario 3 — Pregunta libre**

```gherkin
Dado que el usuario está en la tab Asistente con conexión disponible
Cuando escribe una pregunta libre en el campo de texto (máx. 300 caracteres con contador visible) y la envía
Entonces la app envía a /api/asistente el payload tipo "libre" (BR-12) con la pregunta y el contexto mínimo
  Y Claude responde de forma contextualizada al objetivo del usuario
  Y la respuesta se muestra debajo del campo de texto
  Y el contador de llamadas se incrementa en 1
```

**Escenario 4 — Semana sin datos suficientes (EC-AI3)**

```gherkin
Dado que el usuario no tiene datos en ninguno de los últimos 7 días
Cuando elige "Resumen de la semana"
Entonces la app no llama a /api/asistente
  Y muestra el mensaje "No hay datos suficientes de la semana para generar un resumen. Registrá alimentos esta semana."
  Y el contador de llamadas no se incrementa
```

### Reglas de negocio aplicables
BR-12 (payload por tipo de consulta) · BR-13 (límite 10 llamadas/día compartido con US-14) · BR-06 · BR-11

### Edge cases
- EC-AI1: sin conexión o error de servidor → aplica a todas las opciones (resumen diario, semanal, ¿qué ceno?, libre).
- EC-AI2: límite diario alcanzado → aplica a todas las opciones (un solo contador para los 4 tipos).
- EC-AI3: sin datos para resumen diario o semanal → no llamar a API; mensaje descriptivo.

### Quy tắc nghiệp vụ: BR-12 · BR-13

---

## US-16: F9 — Navegación por tabs

**Como** usuario / **quiero** navegar entre las secciones Hoy, Semana, Asistente y Perfil con una barra fija en la parte inferior / **para** acceder a todas las funciones de la app con un solo toque desde cualquier pantalla.

### Criterios de aceptación

**Escenario 1 — Happy path: navegación entre tabs**

```gherkin
Dado que el usuario completó el onboarding y está en cualquier tab
Cuando toca cualquiera de los 4 íconos en la BottomNav (Hoy / Semana / Asistente / Perfil)
Entonces la app navega inmediatamente a la tab correspondiente
  Y el ícono activo se distingue visualmente del resto (color acento vs inactivo)
  Y la navegación no recarga la página (SPA behavior — no hay flash de pantalla blanca)
```

**Escenario 2 — Acceso a /foto y /escanear desde tab Hoy**

```gherkin
Dado que el usuario está en la tab Hoy
Cuando presiona el botón de acción de foto o escaneo
Entonces la app navega a /foto o /escanear respectivamente
  Y la BottomNav sigue visible con "Hoy" marcado como tab activo
  Y el botón "Volver" (o la navegación del navegador) lleva de regreso a /hoy
```

**Escenario 3 — Touch targets accesibles (AC-11)**

```gherkin
Dado que el usuario está en cualquier pantalla de la app con onboarding completado
Cuando visualiza la BottomNav
Entonces cada ícono de tab tiene un área de toque mínima de 48 × 48 px (AC-11)
  Y la BottomNav está fija en la parte inferior de la pantalla en todo momento
  Y no interfiere con el contenido principal al hacer scroll
```

**Escenario 4 — Acceso antes de completar onboarding**

```gherkin
Dado que el usuario no completó el onboarding (onboarding_complete = false o ausente)
Cuando intenta acceder directamente a cualquier URL de tab (/hoy, /semana, /asistente, /perfil)
Entonces la app redirige automáticamente a /onboarding
  Y la BottomNav no es visible durante el flujo de onboarding
```

### Reglas de negocio aplicables
Ninguna regla de negocio numérica — es un requisito de UI y navegación (AC-16 del PRD).

### Edge cases
- Ningún edge case numérico. Validación visual en Escenario 3 (touch targets). Redirección en Escenario 4.

---

## Tabla de edge cases globales

| ID | Descripción | Stories afectadas | Comportamiento esperado |
|---|---|---|---|
| EC-01 | Foto enviada sin comida detectada por Claude | US-01 | Mensaje claro; sin lista ni botón "Sumar al día" |
| EC-02 | Foto sin plato visible como referencia de tamaño | US-01 | Aviso adicional de precisión reducida; sigue mostrando resultados |
| EC-03 | Código escaneado no encontrado en Open Food Facts | US-04 | Mensaje "Producto no encontrado"; sin veredicto ni botón sumar |
| EC-04 | Producto en Open Food Facts sin datos nutricionales | US-04 | Mensaje explicativo; sin veredicto; opción de sumar con kcal = 0 |
| EC-05 | Permiso de cámara denegado | US-01, US-04 | Mensaje de error; alternativa galería en /foto; sin BarcodeScanner en /escanear |
| EC-06 | Sin conexión a internet | US-01, US-04 | Mensaje "Sin conexión"; sin llamada a API |
| EC-07 | Error o timeout de la API de Claude | US-01 | Mensaje de error + botón "Reintentar" |
| EC-08 | QR escaneado que no es código EAN de un producto | US-04 | Mensaje explicativo; escáner sigue activo |
| EC-A1 | Claude no puede sugerir alternativa | US-05 | No mostrar AlternativeCard; resto de pantalla normal, sin mensaje de error |
| EC-A2 | kcal ahorradas ≤ 0 en alternativa calculada | US-05 | No mostrar AlternativeCard |
| EC-D1 | Disclaimer debe estar visible durante estado de carga | US-03 | Visible desde que se carga la pantalla, antes de los resultados |
| EC-H1 | Objetivo calórico = 0 en localStorage | US-07 | Usar 2 000 kcal por defecto con advertencia visual |
| EC-O1 | localStorage no disponible (modo privado) | US-08 | Objetivo de 2 000 kcal en memoria; aviso al usuario; sin persistencia |
| EC-O2 | Objetivo ingresado > 6 000 kcal o < 800 kcal | US-08 | Rechazar con validación; mantener valor anterior |
| EC-R1 | Gramaje editado vacío o valor ≤ 0 | US-02 | Mantener último valor válido; marcar campo inválido |
| EC-R2 | Nombre editado sin valores nutricionales conocidos | US-02 | Mostrar "—" en kcal/macros de ese ítem; no crashear |
| EC-S1 | IndexedDB no disponible (modo privado) | US-06, US-11 | Mensaje de error; botones "Sumar al día" y sumar agua deshabilitados |
| EC-S2 | Usuario agrega el mismo análisis dos veces | US-06 | Se permiten duplicados en v1 (sin restricción) |
| EC-ON1 | Onboarding interrumpido a mitad del wizard (pasos 2–4) | US-09 | App retoma desde el paso 1; no se guarda estado parcial del wizard en v1 |
| EC-ON2 | `onboarding_complete = true` pero datos de perfil ausentes o corruptos | US-09, US-10 | App muestra defaults; permite completar sin crash; sobrescribe al guardar |
| EC-W1 | Objetivo de agua = 0 o inválido en localStorage | US-11, US-12 | Usar 2 000 ml (8 vasos) por defecto; aviso visual al usuario |
| EC-W2 | localStorage no disponible para configuración de agua | US-12 | Defaults en memoria (2 000 ml, unidad vasos); aviso al usuario; sin persistencia |
| EC-G1 | Semana con días sin datos (barras parciales) | US-13 | Barras vacías (no inventadas); promedios calculados solo con días con al menos 1 ítem |
| EC-G2 | Semana completamente sin datos | US-13 | Todos los gráficos en 0; mensaje descriptivo "sin datos esta semana" |
| EC-AI1 | Asistente sin conexión o error de API (5xx/timeout) | US-14, US-15 | Mensaje + botón reintentar; contador de llamadas no se incrementa en error de servidor |
| EC-AI2 | Límite diario de consultas al asistente alcanzado (10/10) | US-14, US-15 | Botón deshabilitado; mensaje con cuenta y reset a medianoche local |
| EC-AI3 | Sin datos registrados para generar resumen diario o semanal | US-14, US-15 | No llamar a /api/asistente; mensaje descriptivo; contador no incrementa |
| EC-P1 | Borrar todos los datos sin confirmación explícita | US-10 | El borrado requiere confirmación en diálogo; cancelar no elimina ningún dato |

---

## Preguntas abiertas para PM (consolidado)

| ID | Pregunta | Decisión BA provisional |
|---|---|---|
| Q1 | ¿Se ofrece siempre la opción de subir imagen desde galería en /foto aunque la cámara esté disponible? | **Cerrada 2026-12-13:** sí, cámara y galería siempre visibles |
| Q2 | ¿El veredicto "neutro" (Nutri-Score C o fallback ≥ 2 medios) dispara AlternativeCard en algún caso? | **Cerrada 2026-12-13:** no en v1 (ver BR-02 justificación) |
| Q3 | ¿"Sumar al día" navega automáticamente a /hoy o muestra toast y queda en pantalla actual? | **Cerrada 2026-12-13:** toast + navegar a /hoy |
| Q4 | ¿Se muestra advertencia no bloqueante cuando el objetivo parece extremo (< 1 000 o > 4 000 kcal dentro del rango válido)? | **Cerrada 2026-12-13:** sí, aviso no bloqueante |
| Q5 | El rango del objetivo calórico en el onboarding (BR-09: 800–6 000 kcal) difiere del rango de configuración manual en la tab Perfil (BR-05: 500–5 000 kcal). ¿Se unifica el rango? Propuesta BA: usar 800–6 000 en ambos contextos (más seguro en el límite inferior, más flexible para atletas). | **Cerrada 2026-12-13 (PM):** unificado a 800–6 000 kcal en todos los contextos — BR-05, BR-09, US-08, US-09, US-10. Aviso no bloqueante para objetivos < 1 000 o > 4 000 kcal (ya aprobado en Q4) se mantiene. |
| Q6 | ¿Hay un límite de caracteres para preguntas libres en el asistente (US-15, BR-12 tipo "libre")? Sin límite podría generar prompts muy costosos en tokens. Propuesta BA: 300 caracteres con contador visible en el campo de texto. | **Cerrada 2026-12-13 (PM):** aceptado — 300 caracteres máx. con contador visible. Validado en cliente antes de enviar a `/api/asistente`. Aplicado en BR-12 y US-15 Escenario 3. |

---

## Revisión PM

| Campo | Detalle |
|---|---|
| Revisor | Product Manager |
| Fecha | 2026-12-13 |
| Veredicto | **Aprobado con cambios** |

---

## Revisión PM (scope) — Two-Eyes paso 1.5

| Campo | Detalle |
|---|---|
| Revisor | Product Manager |
| Fecha | 2026-12-13 |
| Veredicto | **Aprobado — Q5 y Q6 cerradas** |

### Cobertura PRD v1.1

US-09–US-16 cubren todas las funcionalidades del scope v1.1 (F5–F9) con criterios testeables en formato Given/When/Then. BRs (BR-09–BR-13) son consistentes con el PRD. No se detectaron huecos mayores.

### Decisiones PM — Q5 y Q6

| ID | Decisión | Justificación |
|---|---|---|
| Q5 | Rango unificado **800–6 000 kcal** en todos los contextos | Un solo rango evita confusión entre onboarding y tab Perfil. El límite inferior 800 kcal es más seguro que 500 (evita objetivos clínicamente peligrosos sin bloquear al usuario). El límite superior 6 000 kcal cubre atletas de alto rendimiento. El aviso no bloqueante para < 1 000 o > 4 000 kcal (decisión Q4) permanece vigente como capa de protección adicional. |
| Q6 | Límite de **300 caracteres** para preguntas libres con contador visible | Previene prompts excesivos que encarecerían el costo de API. 300 caracteres es suficiente para una pregunta concreta y bien formulada. El contador visible en tiempo real da feedback inmediato al usuario sin bloquearlo hasta llegar al límite. |

### Cambios aplicados en este documento

1. **Flowchart (G2):** `500-5000` → `800-6000`.
2. **BR-05:** rango actualizado de `500–5 000 kcal` a `800–6 000 kcal`.
3. **BR-09 nota:** reemplazado el aviso de discrepancia por nota de unificación (Q5 cerrada).
4. **BR-12 (libre):** agregado comentario `// máx. 300 caracteres; validado en cliente`.
5. **US-08 (Escenarios 1 y 2):** mensajes de validación y rango actualizados a `800–6 000 kcal`.
6. **US-10 Reglas:** referencia a `500–5 000 kcal` eliminada; unificado a `800–6 000 kcal`.
7. **EC-O2 (inline y tabla global):** actualizado a `> 6 000 kcal o < 800 kcal`.
8. **US-15 Escenario 3:** referencia a Q6 reemplazada por decisión concreta (máx. 300 caracteres).
9. **Q5 y Q6 (tabla consolidada):** marcadas como cerradas con decisión y justificación.

### Cobertura PRD

Las 8 user stories cubren todas las funcionalidades del PRD (F1–F4) y los 11 criterios de aceptación de alto nivel (AC-01–AC-11). Los requisitos no funcionales AC-07 (PWA instalable), AC-08 (API key en servidor), AC-10 (footer) y AC-11 (mobile-first, botones 48 px) están cubiertos en el PRD como requisitos no funcionales y no requieren user story propia; quedan bajo responsabilidad de Tech Lead en el TDD.

Los AC son testeables en formato Given/When/Then sin ambigüedad. No se detectaron huecos mayores.

### Decisiones PM — Q1–Q4

| ID | Decisión | Justificación |
|---|---|---|
| Q1 | Cámara y galería siempre visibles en /foto | Reduce fricción: el usuario puede elegir sin depender de que la cámara esté disponible. Sin impacto en complejidad. |
| Q2 | Veredicto neutro no dispara AlternativeCard en v1 | Coincide con la justificación del BA (BR-02): Nutri-Score C no es alarmante. Evita ruido innecesario. |
| Q3 | "Sumar al día" muestra toast de confirmación y navega a /hoy | El usuario debe ver inmediatamente el impacto en su objetivo diario. Coincide con el prototipo interactivo (apps/calorias-prototipo/index.html). Esta decisión revierte la provisional del BA ("quedar en pantalla actual"). |
| Q4 | Aviso no bloqueante para objetivo extremo (< 1 000 o > 4 000 kcal) | Protege al usuario de objetivos inadecuados sin bloquear el flujo. Coincide con la provisional del BA. |

### Cambios aplicados en este documento

1. **US-06, Escenario 1 (foto):** reemplazado "el usuario permanece en la pantalla actual" por "la app navega a la vista /hoy".
2. **US-06, Escenario 2 (escaneo):** agregado toast explícito "Sumado al día" y navegación a /hoy.
3. **Q1–Q4 (inline y tabla consolidada):** marcadas como "Cerrada — decisión PM 2026-12-13" con justificación.
4. **Estado del documento:** actualizado a "Aprobado con cambios".
