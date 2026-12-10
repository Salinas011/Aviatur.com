---
description: Audita el proyecto en modo solo lectura con auditor-coherencia para detectar archivos muertos, incoherencias de datos, estados rotos y textos con tuteo o fuera de estándar.
---

# Workflow: Auditar Proyecto (`/auditar-proyecto`)

Ejecuta una auditoría integral del repositorio en **modo solo lectura** antes de aplicar cualquier cambio.

## Pasos

1. Invoca al subagente **`auditor-coherencia`** (en modo solo lectura / Fase 1, con modelo rápido `flash`).
2. Indícale inspeccionar:
   - Árbol real de archivos activos vs. archivos muertos, duplicados o artefactos en `dist/`.
   - Puntos de entrada (`index.html`, `src/main.tsx`, `src/App.tsx`, rutas y módulos de productos).
   - Coherencia de datos, tipos, totales, estados UI (Loading, Empty, Error, Success) y rutas.
   - Microcopy orientado al usuario final: detectar cualquier **tuteo**, placeholders (`Lorem ipsum`, `TODO`, `FIXME`) o textos fuera del estándar formal en **usted**.
   - Uso de tokens semánticos de `src/index.css` vs. valores hexadecimales o arbitrarios hardcodeados.
3. Exige un **reporte estructurado por archivo, línea exacta y severidad** (Crítica / Alta / Media / Baja) sin modificar ningún archivo.
4. Presenta el resumen de hallazgos al usuario y espera confirmación antes de pasar a Fase 2 (corrección).
