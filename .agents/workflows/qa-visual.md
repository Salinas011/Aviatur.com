---
description: Verifica visualmente las vistas modificadas en 390px y 1440px, audita WCAG 2.2 AA y entrega capturas de evidencia de cada estado.
---

# Workflow: QA Visual (`/qa-visual`)

Valida en el navegador real las vistas modificadas en los viewports oficiales **Phone (`390px`)** y **Desk (`1440px`)** junto con accesibilidad WCAG 2.2 AA.

## Pasos

1. Verifica si el servidor local de desarrollo está activo; si no, inicia `npm run dev` en segundo plano.
2. Delega al subagente **`browser`** la inspección visual de las rutas/vistas modificadas en dos viewports obligatorios:
   - **Phone:** `390px` de ancho (verificar ausencia de `overflow-x`, legibilidad, áreas táctiles ≥ `44×44px` y jerarquía mobile-first).
   - **Desk:** `1440px` de ancho (verificar alineación, espaciado, tokens y ausencia de desbordamientos).
3. Audita contraste y navegación por teclado **WCAG 2.2 AA** (contraste `4.5:1` / `3:1`, `:focus-visible`, semántica HTML5, atributos ARIA y los 4 estados UI: Loading, Empty, Error, Success). Si existe el subagente `ux-a11y-reviewer`, delégale la auditoría específica; de lo contrario, apóyate en la skill `wcag-accessibility` y `auditor-coherencia` (`flash`).
4. Recopila y presenta **capturas de evidencia** de cada vista y estado evaluado, junto con cualquier hallazgo bloqueante o de contraste antes de dar la tarea por terminada.
