---
name: wcag-accessibility
description: Garantiza cumplimiento estricto de WCAG 2.2 Nivel AA en interfaces web: ratios de contraste (4.5:1 y 3:1), tipografía legible sin bloquear zoom, navegación completa por teclado con :focus-visible, HTML semántico, uso mínimo y correcto de ARIA, y áreas táctiles mínimas de 44x44px. Activar al crear o auditar componentes UI, formularios, modales, navegación o estilos.
---

# Accesibilidad Web Estándar WCAG 2.2 Nivel AA

Toda interfaz debe ser operable, perceptible, comprensible y robusta para cualquier usuario, incluyendo lectores de pantalla, navegación exclusiva por teclado y dispositivos táctiles.

## 1. Contraste de Color (WCAG 1.4.3 y 1.4.11)

- **Texto normal:** Ratio de contraste mínimo **4.5:1** respecto a su fondo.
- **Texto grande** (`>= 24px` regular o `>= 18.66px` bold): Ratio mínimo **3:1**.
- **Componentes UI y gráficos esenciales** (bordes de inputs, iconos informativos, indicadores de foco, barras de estado): Ratio mínimo **3:1** frente al fondo adyacente.
- **Nunca comuniques estado solo con color:** Combina color con texto, icono o patrón visual (ej. errores de validación, estados de reserva).

## 2. Tipografía Legible y Zoom (WCAG 1.4.4)

- **Tamaño base mínimo:** `16px` (`1rem`) en desktop y tablet; mínimo `14px` en móvil para textos secundarios o densos, evitando textos `< 12px` salvo metadatos no críticos.
- **Zoom obligatorio:** Prohibido usar `user-scalable=no` o `maximum-scale=1` en la etiqueta `<meta name="viewport">`. El diseño debe soportar zoom del navegador hasta **200%** sin pérdida de contenido ni superposición.
- Usa unidades relativas (`rem`, `em`) para tipografía y contenedores de texto para respetar las preferencias del usuario.

## 3. Navegación por Teclado y Foco Visible (WCAG 2.1.1, 2.4.7, 2.4.11)

- **Operabilidad total por teclado:** Todo flujo debe completarse con `Tab`, `Shift+Tab`, `Enter`, `Space`, `Escape` y flechas (en menús/tabs/selectores).
- **Orden lógico de tabulación:** El DOM debe seguir el orden visual de lectura. Evita `tabindex > 0`; usa `tabindex="0"` solo si es imprescindible en un control custom y `tabindex="-1"` para gestión programática de foco.
- **Anillos `:focus-visible`:** Nunca elimines el indicador de foco (`outline: none`) sin proveer un estilo `:focus-visible` de alto contraste (`>= 3:1`) y claramente visible.
- **Modales y Drawers:** Al abrirse, mueve el foco al interior, mantén *focus trap* mientras estén abiertos, permite cerrar con `Escape` y devuelve el foco al elemento disparador al cerrarse.

## 4. HTML Semántico y Regla de ARIA

- **HTML semántico primero:** Usa `<button>` para acciones, `<a href>` para navegación, `<nav>`, `<main>`, `<header>`, `<footer>`, `<section>`, `<label for>` y jerarquía de encabezados (`<h1>`–`<h6>`) sin saltar niveles.
- **Primera regla de ARIA:** No uses atributos ARIA si existe un elemento HTML nativo con la semántica y comportamiento integrados.
- **Cuando ARIA sea necesario** (componentes complejos como combobox, tabs, modales custom, regiones dinámicas):
  - Provee nombre accesible (`aria-label` o `aria-labelledby`), estado (`aria-expanded`, `aria-selected`, `aria-invalid`, `aria-disabled`) y anuncios dinámicos (`aria-live="polite"` o `role="alert"`).
  - Toda imagen informativa requiere `alt` descriptivo; las decorativas usan `alt=""` y `aria-hidden="true"`.

## 5. Áreas Táctiles Mínimas (WCAG 2.5.5 / 2.5.8)

- Todo objetivo interactivo (botones, iconos clicables, checkboxes, enlaces de acción, controles de cierre) debe tener un área interactiva mínima de **`44x44px`** (con *padding* o área clicable extendida si el icono visual es más pequeño, ej. `24x24px` dentro de un botón `44x44px`).
- Mantén espaciado suficiente entre objetivos adyacentes para evitar pulsaciones accidentales.
