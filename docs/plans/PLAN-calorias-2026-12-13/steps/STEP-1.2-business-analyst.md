---
step: "1.2"
plan: ../PLAN-MASTER.md
agent: business-analyst
status: done
completed_at: "2026-12-13 00:45"
deps: ["1.1"]
---

# STEP 1.2 — User stories + AC (Given/When/Then)

## Input recibido
- PRD completo: `docs/prd/PRD-calorias.md`
- Pedido original: `docs/plans/PLAN-calorias-2026-12-13/BRIEF.md`

## Tarea
Redactar las user stories detalladas con criterios de aceptación en formato Given/When/Then para cada funcionalidad de la app (foto → kcal, escaneo, alternativa sana, registro diario, configuración de objetivo calórico).

## Definition of Done
- [x] `docs/user-stories/US-calorias.md` creado con 8 user stories (US-01 a US-08).
- [x] Cada story sigue el formato: "Como [usuario], quiero [acción], para [beneficio]".
- [x] Cada story tiene al menos 2 criterios de aceptación en Given/When/Then (formato gherkin).
- [x] Story de corrección manual de alimento/porción con recálculo inmediato incluida (US-02).
- [x] Story de aviso "estimación aproximada" incluida (US-03).
- [x] Story de objetivo calórico configurable incluida (US-08).
- [x] `docs/user-stories/US-calorias.docx` y `.pdf` generados.
- [x] PLAN-MASTER.md actualizado: paso 1.2 → ✅.
- [x] Commit + push realizados.

## Ya hecho
- Leído PRD-calorias.md, BRIEF.md y STEP-1.2 con handoff del PM.
- Definidas 8 reglas de negocio (BR-01 a BR-08) con valores concretos:
  - BR-01: fórmula de recálculo kcal = (gramos × kcal_por_100g) ÷ 100.
  - BR-02: Nutri-Score A/B = bueno, C = neutro, D/E = malo (justificado).
  - BR-03: fallback FSA UK con umbrales por 100 g (azúcar, grasa sat., sal, NOVA).
  - BR-04: calorías ahorradas = kcal_original − kcal_alternativa (referencia 100 g para escaneo, total para foto).
  - BR-05: objetivo por defecto 2 000 kcal, rango válido 500–5 000 kcal.
  - BR-06: cambio de día a medianoche local (`new Date().toLocaleDateString('sv')`).
  - BR-07: sin porción definida en OFF → solo mostrar por 100 g.
  - BR-08: alternativas → tabla local primero, luego Claude; no mostrar AlternativeCard si falla.
- Escritas 8 user stories (US-01 a US-08) con 2–7 escenarios Given/When/Then cada una.
- Documentados 18 edge cases (EC-01 a EC-S2) con comportamiento esperado.
- Incluido diagrama mermaid del flujo principal (foto + escaneo + registro + ajustes).
- Incluidas 4 preguntas abiertas (Q1–Q4) con decisiones BA provisionales.
- Exportado a DOCX + PDF con `scripts/md_to_docx_kztek.py`.

## Artefactos
- `docs/user-stories/US-calorias.md` ← fuente principal
- `docs/user-stories/US-calorias.docx` ← exportado
- `docs/user-stories/US-calorias.pdf` ← exportado

## Decisiones importantes

| Decisión | Detalle | Justificación |
|---|---|---|
| Nutri-Score C = neutro | No dispara alternativa en v1 | C (puntuación 11–18) no es ni favorecedor ni alarmante; evita falsas alarmas (pan integral, queso fresco) y falsa validación |
| Fallback FSA UK por 100 g | Umbrales azúcar/grasa sat./sal + NOVA | Estándar público conocido, aplicable sin Nutri-Score; NOVA 4 equivale a "alto" |
| Alternativa solo con veredicto "malo" (D/E o fallback con ≥1 alto o NOVA 4) | No para neutro | Reduce ruido; el usuario neutro no necesita cambio inmediato |
| Objetivo por defecto 2 000 kcal | Recomendación OMS adulto promedio | Valor estándar conocido; configurable 500–5 000 kcal |
| Cambio de día a medianoche local | `new Date().toLocaleDateString('sv')` | La app no tiene servidor de tiempo; usa el reloj del dispositivo |
| kcal_ahorradas ≤ 0 → no mostrar AlternativeCard | Silencioso | La alternativa no tiene sentido calórico; no mostrar antes que confundir |
| Toast de confirmación + quedar en pantalla al sumar al día | Sin redirección | El usuario puede querer seguir explorando (Q3) |

## Handoff Payload — el paso siguiente debe leer esta sección

- **do_not_redo:** BR-01 a BR-08 están definidas y justificadas en `docs/user-stories/US-calorias.md` — no redefinirlas. Los 18 edge cases están documentados. No reescribir ni reinterpretar las decisiones sobre Nutri-Score C = neutro.
- **watch_out:** 4 preguntas abiertas (Q1–Q4) están marcadas como "decisión BA provisional" — el UX Designer (paso 1.3) debe consultar con PM antes de diseñar flujos que dependan de Q1 (galería siempre visible), Q2 (neutro + alternativa), Q3 (toast vs. redirección) y Q4 (advertencia de objetivo extremo). BR-02 justifica C=neutro pero el PM podría cambiarlo.
- **next_inputs:**
  - `docs/user-stories/US-calorias.md` — 8 user stories con AC, flujo mermaid y edge cases para diseño de wireframes.
  - `docs/prd/PRD-calorias.md` — estructura de carpetas y componentes aprobados.
  - Componentes clave a diseñar: `BigActionButton`, `FoodItemRow` (editable), `VerdictBadge`, `AlternativeCard`, `DaySummary`, `Disclaimer`, `BarcodeScanner`.
  - Pantallas: inicio (/, resumen), /foto, /escanear, /hoy, ajustes de objetivo.

## Revisión PM — 2026-12-13

Revisión Two-Eyes (§8 CLAUDE.md) realizada por Product Manager.

**Veredicto:** Aprobado con cambios.

**Cobertura:** US-01–US-08 cubren todos los AC del PRD (AC-01–AC-11). AC-07/08/10/11 son NFRs → responsabilidad de Tech Lead en TDD, no requieren user story.

**Decisiones cerradas:**
- Q1: cámara y galería siempre visibles en /foto — sin impacto en complejidad.
- Q2: veredicto neutro no dispara AlternativeCard en v1 — confirma BR-02.
- Q3 (cambio de BA): toast + navegar a /hoy, no quedar en pantalla actual — usuario ve impacto en objetivo; coincide con prototipo interactivo (apps/calorias-prototipo/index.html).
- Q4: aviso no bloqueante para objetivo extremo (< 1 000 o > 4 000 kcal) — confirma provisional BA.

**Cambios en US-calorias.md:** US-06 Esc. 1 y 2 actualizados con navegación a /hoy; Q1–Q4 cerradas; estado → "Aprobado con cambios"; sección "Revisión PM" agregada al final.

## Commit
- Hash: (ver abajo después del commit)
- Pusheado: sí

---
**Icons de estado:** ⬜ Pendiente | 🔄 En progreso | ✅ Listo | 🛑 Bloqueado | ⏭️ Saltado
