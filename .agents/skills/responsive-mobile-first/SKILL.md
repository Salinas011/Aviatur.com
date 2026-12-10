---
name: responsive-mobile-first
description: Aplica diseño Responsive Mobile-First real con breakpoints estructurados (Phone 320-720px, Tablet 721-950px, Desktop 951-1750px, Wide 1751px+), CSS Grid y Flexbox fluidos, prevención absoluta de scroll horizontal (overflow-x), unidades modernas (rem, dvh, clamp()) y ergonomía para pulgar en móviles. Activar al maquetar páginas, layouts, grillas, navegación o adaptar vistas a múltiples pantallas.
---

# Diseño Responsive Mobile-First

Diseña y construye primero para la pantalla más estrecha y restringida (`320px`), escalando progresivamente la densidad de información y la composición hacia pantallas medianas, grandes y ultra anchas.

## 1. Breakpoints Estructurados (Mobile-First)

Escribe los estilos base sin media queries para **Phone** y escala hacia arriba usando `min-width`:

| Rango | Nombre | Enfoque de Layout |
| :--- | :--- | :--- |
| **`320px – 720px`** | **Phone** (Base) | Columna única fluida, navegación compacta/inferior, acciones en zona de pulgar, formularios apilados. |
| **`721px – 950px`** | **Tablet** | Grillas de 2 columnas, sidebars colapsables o drawers, tablas adaptadas o tarjetas en par. |
| **`951px – 1750px`** | **Desktop** | Layout multipanel/columnas completas, navegación horizontal o sidebar persistente, tablas completas. |
| **`1751px+`** | **Wide** | Contenedor máximo (`max-width`) centrado para evitar líneas interminables, aprovechamiento lateral equilibrado sin estirar formularios ni texto. |

## 2. CSS Grid y Flexbox Fluidos

- Prefiere layouts intrínsecos que se adapten al espacio disponible antes que saturar de media queries:
  - CSS Grid: `grid-template-columns: repeat(auto-fit, minmax(min(100%, 280px), 1fr))` para tarjetas y catálogos.
  - Flexbox con `flex-wrap: wrap` y `gap` consistente para barras de filtros, chips y grupos de botones.
- En componentes complejos, prioriza contenedores fluidos con `min-width: 0` en hijos de Grid/Flex para evitar que texto largo o URLs rompan la grilla.

## 3. Prevención Absoluta de Scroll Horizontal

- **Cero `overflow-x` no deseado** en ningún breakpoint desde `320px` en adelante.
- Reglas obligatorias:
  - Nunca fijes anchos rígidos en píxeles (`width: 500px`) en contenedores principales; usa `width: 100%` combinado con `max-width`.
  - Aplica `max-width: 100%` y `height: auto` a imágenes, videos y SVGs de contenido.
  - Envuelve tablas densas de datos en un contenedor dedicado con `overflow-x: auto` o transfórmalas en tarjetas apiladas en Phone (`<= 720px`).
  - Usa `overflow-wrap: break-word` / `word-break` controlado en textos dinámicos, códigos de reserva y correos largos.

## 4. Unidades Relativas y Fluidas

- **`rem`**: Para tipografía, espaciados y dimensiones estructurales escalables.
- **`dvh` / `svh`**: Para alturas de viewport en móviles (modales de pantalla completa, drawers, hero sections), evitando el salto de la barra de direcciones que provoca `100vh`.
- **`clamp(min, ideal, max)`**: Para tipografía fluida, *paddings* de sección y brechas (*gaps*) que escalan suavemente entre Phone y Desktop.

## 5. Ergonomía para Pulgar en Móviles (`<= 720px`)

- **Zona de alcance natural:** Coloca la navegación principal móvil, botones de acción primaria (CTAs de confirmación/compra/reserva) y filtros clave en el tercio inferior de la pantalla o de fácil alcance con una mano.
- **Acciones destructivas o secundarias:** Sepáralas de la zona de pulsación frecuente para evitar toques accidentales.
- **Inputs móviles:** Usa los atributos `type` e `inputmode` adecuados (`email`, `tel`, `numeric`, `search`) para desplegar el teclado correcto y evita zoom automático indeseado en iOS manteniendo `font-size >= 16px` en inputs.
