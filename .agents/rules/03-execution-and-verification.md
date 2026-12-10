---
trigger: always_on
---

# Regla 03: Ejecución, Delegación y Verificación con Evidencia

## 1. Planificación Antes de Mutar
- Ante tareas complejas o multi-archivo (código o Figma), presentar primero un **plan corto** indicando los archivos exactos o `nodeIds` a intervenir antes de aplicar ediciones masivas.

## 2. Delegación Inteligente y Enrutamiento de Modelos
- **Alto razonamiento (orquestador / `inherit`):** Reservar para planificación arquitectónica, rediseños complejos (`ui-redesigner`), arquitectura de nomenclatura (`ds-nomenclature-architect`), traducción a Figma (`code-to-figma-designer`) y mutaciones críticas en Figma MCP.
- **Modelos rápidos (`flash`):** Delegar barridos masivos, auditorías de texto/tokens/coherencia (`auditor-coherencia`), verificaciones con `grep_search` y QA visual en navegador para maximizar velocidad y cuidar la cuota.
- **Escalamiento automático:** Si un subagente con modelo rápido entra en bucle o falla una edición compleja, escalar esa tarea puntual al orquestador con modelo de razonamiento profundo.

## 3. Cero Suposiciones y Verificación con Evidencia
- **Nunca asumir** que un cambio surtió efecto sin comprobarlo en disco o en ejecución.
- **Verificación en código:**
  - Tras editar código, ejecutar búsqueda global (`grep_search` o equivalente) para confirmar que los valores, clases o textos anteriores desaparecieron por completo.
  - Validar que `dist/`, cachés o archivos duplicados/huérfanos no estén ocultando los cambios.
  - Verificar tipado y compilación (`npx tsc --noEmit` y `npm run build` cuando aplique).
- **Verificación visual en UI:**
  - Comprobar las vistas afectadas al menos en **`390px` (Phone)** y **`1440px` (Desk)** mediante el navegador integrado o capturas MCP.
