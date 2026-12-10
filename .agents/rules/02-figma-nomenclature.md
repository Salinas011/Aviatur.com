---
trigger: always_on
---

# Regla 02: Nomenclatura y Gobierno de Figma

Toda creación, auditoría o migración de componentes, variantes y nodos en Figma debe respetar estrictamente esta taxonomía y protocolo de seguridad.

## 1. Taxonomía de Componentes
- **Estructura obligatoria:** `[Dominio] / [Ato | Mol | Org] / [Componente]`
- **Formato de nombres:**
  - Dominios, niveles atómicos y componentes en `PascalCase`.
  - Iconos en `snake_case`.
- **Limpieza de prefijos:** Eliminar prefijos redundantes o heredados como `front*Org`, `Vuelos_Org_`, etc.

## 2. Propiedades Estandarizadas (en inglés)
Todas las propiedades y valores de variantes deben mantenerse en **inglés** bajo los siguientes ejes desacoplados:

- **Eje responsivo (`Device`):**
  - Valores simples: `"Phone"`, `"Tablet"`, `"Desk"`, `"Wide"`
  - Valores compuestos (con guion): `"Desk-Tablet"`, `"Wide-Desk"`, `"Desk-Tablet-Phone"`
  - Conservar `"Size"` **únicamente** para escala física (`XS`, `SM`, `MD`, `LG`) en controles atómicos (botones, inputs, badges, iconos).
- **Eje de estado (`State`):**
  - Valores permitidos: `"Default"`, `"Active"`, `"Selected"`, `"Completed"`, `"Closed"`, `"OpenFull"`, `"Rejected"`
- **Ejes desacoplados adicionales:**
  - `"Channel"`: `Web`, `Correo`
  - `"Orientation"`: `Horizontal`, `Vertical`
  - Otros ejes permitidos según dominio: `"Type"`, `"Filter"`, `"View"`, `"TripType"`, `"Passengers"`

## 3. Protección de Integridad en Figma MCP
- **Prohibido fusionar Component Sets duplicados:** Si existe colisión de nombres, aplicar el sufijo `Alt` bajo protocolo **Anti-Colisión**.
- **Prohibido mutar instancias (`INSTANCE`):** No modificar ni destruir instancias ni perder *overrides* al migrar propiedades o renombrar variantes.
- **Ejecución por lotes de página:** Procesar siempre las inspecciones y migraciones por lotes acotados de página para evitar timeouts, pérdida de contexto o cambios no verificables.
