# User Stories — App Contador de Calorías

## Metadatos

| Campo | Detalle |
|---|---|
| Producto | Contador de Calorías v1.0 |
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
    G1 --> G2{¿Valor válido\n500-5000?}
    G2 -->|No| G3[Marcar campo inválido]
    G3 --> G1
    G2 -->|Sí| G4[Guardar en localStorage\nBR-05]
    G4 --> B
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

El objetivo calórico por defecto es **2 000 kcal/día** (referencia adulto promedio, OMS). El usuario puede modificarlo en el rango **500–5 000 kcal**. El valor se persiste en `localStorage` bajo la clave `calorias_objetivo_diario`. Si `localStorage` no está disponible (modo privado), se usa 2 000 kcal en memoria durante la sesión activa.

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
Cuando ingresa un número entero entre 500 y 5 000 (kcal) y confirma
Entonces el nuevo valor se guarda en localStorage bajo la clave calorias_objetivo_diario
  Y la barra de progreso en /hoy y en la pantalla de inicio se recalcula con el nuevo objetivo de forma inmediata
  Y el valor persiste al cerrar y reabrir la app
```

**Escenario 2 — Valor inválido**

```gherkin
Dado que el usuario está configurando su objetivo
Cuando ingresa un valor no numérico, cero, negativo, menor a 500 o mayor a 5 000 kcal
Entonces el campo se marca visualmente como inválido (borde rojo)
  Y no se guarda el nuevo valor
  Y se muestra el mensaje de validación "Ingresá un valor entre 500 y 5 000 kcal"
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
BR-05 (objetivo por defecto 2 000 kcal, rango válido 500–5 000 kcal)

### Edge cases
- EC-O1: localStorage no disponible → objetivo en memoria, 2 000 kcal, aviso al usuario.
- EC-O2: objetivo ingresado > 5 000 kcal → rechazar; mensaje de validación.

### Preguntas abiertas para PM
- Q4: ¿Se muestra advertencia adicional cuando el objetivo ingresado parece extremo (ej. < 1 000 kcal o > 4 000 kcal) aunque sea técnicamente válido? **Cerrada — decisión PM 2026-12-13: sí, mostrar aviso no bloqueante: "Este objetivo parece inusualmente bajo/alto. ¿Querés continuar?"**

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
| EC-O2 | Objetivo ingresado > 5 000 kcal o < 500 kcal | US-08 | Rechazar con validación; mantener valor anterior |
| EC-R1 | Gramaje editado vacío o valor ≤ 0 | US-02 | Mantener último valor válido; marcar campo inválido |
| EC-R2 | Nombre editado sin valores nutricionales conocidos | US-02 | Mostrar "—" en kcal/macros de ese ítem; no crashear |
| EC-S1 | IndexedDB no disponible (modo privado) | US-06 | Mensaje de error; botón "Sumar al día" deshabilitado |
| EC-S2 | Usuario agrega el mismo análisis dos veces | US-06 | Se permiten duplicados en v1 (sin restricción) |

---

## Preguntas abiertas para PM (consolidado)

| ID | Pregunta | Decisión BA provisional |
|---|---|---|
| Q1 | ¿Se ofrece siempre la opción de subir imagen desde galería en /foto aunque la cámara esté disponible? | **Cerrada 2026-12-13:** sí, cámara y galería siempre visibles |
| Q2 | ¿El veredicto "neutro" (Nutri-Score C o fallback ≥ 2 medios) dispara AlternativeCard en algún caso? | **Cerrada 2026-12-13:** no en v1 (ver BR-02 justificación) |
| Q3 | ¿"Sumar al día" navega automáticamente a /hoy o muestra toast y queda en pantalla actual? | **Cerrada 2026-12-13:** toast + navegar a /hoy |
| Q4 | ¿Se muestra advertencia no bloqueante cuando el objetivo parece extremo (< 1 000 o > 4 000 kcal dentro del rango válido)? | **Cerrada 2026-12-13:** sí, aviso no bloqueante |

---

## Revisión PM

| Campo | Detalle |
|---|---|
| Revisor | Product Manager |
| Fecha | 2026-12-13 |
| Veredicto | **Aprobado con cambios** |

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
