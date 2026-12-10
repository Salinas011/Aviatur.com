---
description: Inspecciona un archivo de Figma vía MCP en modo solo lectura y entrega inventario por página con propuesta de migración hacia la taxonomía oficial.
---

# Workflow: Auditar Figma (`/auditar-figma`)

Inspecciona el archivo de Figma indicado vía MCP en **modo estrictamente solo lectura** (sin mutar nodos ni propiedades).

## Pasos

1. Solicita o confirma la URL / `fileKey` del archivo de Figma a auditar (y las páginas objetivo si el archivo es grande, procesando siempre por lotes de página).
2. Invoca al subagente **`ds-nomenclature-architect`** (o ejecuta la lectura MCP directamente si es una sola página acotada) usando herramientas de lectura (`get_metadata`, `get_variable_defs`, `get_design_context`, `get_code_connect_map`).
   - **Prohibido** llamar a `use_figma` con mutaciones, fusionar Component Sets o modificar instancias.
3. Genera un **inventario por página** que identifique:
   - **Typos** y prefijos heredados/redundantes (`front*Org`, `Vuelos_Org_`, etc.).
   - **Colisiones de nombres** (candidatos a sufijo `Alt` bajo protocolo Anti-Colisión).
   - **Propiedades provisionales** (`Property 1`, `Variant`, nombres en español o inconsistentes).
   - **Ejes mezclados** (ej. `Size` mezclado con `Device`, estados fuera de `"Default" | "Active" | "Selected" | "Completed" | "Closed" | "OpenFull" | "Rejected"`).
4. Entrega una **tabla propuesta de migración** por página:
   - `Node ID` | `Nombre actual` | `Nombre propuesto ([Dominio] / [Ato | Mol | Org] / [Componente])` | `Propiedades actuales -> Propuestas` | `Riesgo / Overrides`
5. Espera aprobación explícita del usuario antes de ejecutar cualquier mutación en Figma.
