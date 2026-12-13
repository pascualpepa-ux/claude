# ADR-004 — Librería de escaneo de códigos de barras y QR

## Metadatos

| Campo | Detalle |
|---|---|
| ID | ADR-calorias-004 |
| Título | `html5-qrcode` como librería primaria, con prefijo `BarcodeDetector` nativo cuando esté disponible |
| Autor | CTO |
| Fecha | 2026-12-13 |
| PRD de referencia | docs/prd/PRD-calorias.md |
| User Stories afectadas | US-04 |
| Versión | 1.0 |

## Estado

**Accepted** — paso 2.1 del plan PLAN-calorias-2026-12-13.

## Contexto

US-04 exige escanear códigos EAN-13, UPC y QR desde la cámara del celular con permisos HTTPS, enviar el código a `/api/producto/[codigo]` y mostrar el resultado. Tres opciones de implementación evaluadas: `html5-qrcode`, `@zxing/browser`, `BarcodeDetector` nativo del navegador.

Edge cases relevantes:
- EC-05: permiso de cámara denegado.
- EC-08: QR escaneado no es un EAN/UPC válido.
- iOS Safari < 17 y Firefox no soportan `BarcodeDetector`.

## Opciones consideradas

### Opción A — `BarcodeDetector` nativo (sin dependencia)

- **Pros:** cero bytes de bundle; implementación del navegador optimizada; API Promise-based.
- **Contras:** disponibilidad irregular — Chrome Android desktop sí, iOS Safari 17+ sí, Firefox no (a 2026-12), Chrome iOS depende de WebKit. Necesita fallback.

### Opción B — `@zxing/browser` (v0.2.x)

- **Pros:** completo (todos los formatos); API moderna.
- **Contras:** bundle ~140 KB gzip; API un poco más verbosa; dependencia pesada para la mayoría de usuarios que solo escanean EAN.

### Opción C — `html5-qrcode` (v2.3.x)

- **Pros:** ~60 KB gzip; API simple (`Html5QrcodeScanner`); usa `BarcodeDetector` internamente si existe; soporta EAN-13, UPC-A, QR y más; UI mínima lista para usar.
- **Contras:** menos activo que zxing (último release 2024); UI por defecto es intrusiva (hay que estilizarla con CSS override).

## Decisión

**Elegida: Opción C — `html5-qrcode` v2.3.x, con detección de `BarcodeDetector` nativo previa cuando esté disponible.**

### Arquitectura

```ts
// components/BarcodeScanner.tsx (client-only, dynamic import)
'use client';

export function BarcodeScanner({ onCode }: { onCode: (codigo: string) => void }) {
  // 1. Capability probe
  const hasNativeBarcode = typeof BarcodeDetector !== 'undefined';

  // 2a. Si nativo disponible → implementación rápida y liviana con <video> + BarcodeDetector
  // 2b. Si no → carga dinámica de html5-qrcode (solo cuando se accede a /escanear)
  //
  // En ambas ramas, el callback onCode se invoca con el string del código.
  // La validación EAN/UPC (regex /^\d{8,14}$/) ocurre acá antes de llamar al onCode.
  // Si el código no cumple → disparar EC-08 (mensaje, seguir activo).
}
```

**Puntos clave:**

1. **Dynamic import de `html5-qrcode`** (`next/dynamic` con `ssr: false`) — evita cargar 60 KB en el shell inicial; solo se descarga cuando el usuario entra a `/escanear`. Impacta positivamente el LCP de la pantalla de inicio.

2. **Validación del código antes de llamar a `/api`:**
   - EAN-13 / EAN-8 / UPC-A / UPC-E → regex `/^\d{8,14}$/`.
   - Si el escáner captura un QR con URL o texto → regex falla → EC-08.
   - El escáner no se detiene (sigue leyendo frames).

3. **Permisos:**
   - Antes de inicializar, chequear `navigator.permissions.query({ name: 'camera' })`.
   - Si `denied` → mostrar EC-05 sin inicializar la cámara.
   - Si `prompt` → html5-qrcode dispara el prompt del navegador.

4. **HTTPS requerido:**
   - La cámara solo funciona en `localhost` o HTTPS. Documentado en README y verificado por DevOps Engineer (paso 5.1).

5. **Estilización mínima:**
   - Override CSS para ocultar el header default de `html5-qrcode`, ajustar bordes al diseño (tokens de DESIGN-calorias.md).

6. **Cleanup en unmount:**
   - `useEffect` return → `scanner.stop()` + `scanner.clear()`. Crítico para liberar la cámara.

## Consecuencias

### Positivas

- Bundle inicial de la app no crece (dynamic import).
- Camino preferido (nativo) cuando el navegador lo soporta → menos CPU.
- Fallback con `html5-qrcode` cubre el long tail.
- Validación de formato antes de pegar al servidor evita llamadas inútiles a OFF (y potencial abuso).

### Negativas / trade-offs

- Dos caminos de código (nativo vs html5-qrcode); Senior Dev debe mantener ambos sincronizados.
- `html5-qrcode` tiene dependencias transitivas; auditar `npm audit` en paso 5.1.

### Riesgos residuales

| Riesgo | Mitigación |
|---|---|
| Rendimiento pobre en celulares de gama baja | `facingMode: 'environment'` + resolución máxima 1280×720; documentar que el escaneo puede tardar en dispositivos antiguos |
| `html5-qrcode` queda sin mantenimiento | Monitorear; en v1.2 migrar a `@zxing/browser` si es necesario (la interfaz del componente `BarcodeScanner` ya está abstraída) |

## Responsable de implementación

- **Senior Developer** — paso 3.1: componente `BarcodeScanner` con ambas ramas + validación.
- **QA Engineer** — paso 4.3: test cases EC-05, EC-08 en Android Chrome e iOS Safari.

## Revisión posterior

- Paso 4.2 (UX/UI Reviewer): verificar UX del escaneo en celular real.

## Firma

- CTO — 2026-12-13
