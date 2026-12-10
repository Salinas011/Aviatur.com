---
trigger: always_on
---

# Regla 01: Design System, UI Mobile-First y Accesibilidad

Todo componente, vista o ajuste visual en el código debe cumplir estrictamente con los siguientes estándares:

## 1. Arquitectura UI y Design Tokens
- **Mobile-first estricto:** Diseñar e implementar partiendo del viewport móvil hacia pantallas mayores, evitando `overflow-x` horizontal en cualquier resolución.
- **Jerarquía visual limpia y paleta neutral:** Priorizar claridad, contraste, espaciado respirable y consistencia visual.
- **Uso exclusivo de tokens semánticos:** Utilizar únicamente los tokens definidos en `src/index.css` y sincronizados con `Fundamentals ✨` en Figma.
  - **Prohibido** hardcodear colores hexadecimales (`#...`), radios arbitrarios o espaciados fuera del sistema cuando exista un token semántico.

## 2. Breakpoints Oficiales (Single Source of Truth)
Todo diseño responsivo, media query y validación visual debe alinearse a esta escala única:

| Dispositivo | Rango de ancho | Base Viewport |
| :--- | :--- | :--- |
| **Phone** | `320px` – `720px` | `390px` |
| **Tablet** | `721px` – `950px` | `768px` / `834px` |
| **Desk** | `951px` – `1750px` | `1440px` |
| **Wide** | `1751px` – `∞` | `1920px` |

## 3. Accesibilidad (WCAG 2.2 Nivel AA)
- **Contraste mínimo:** `4.5:1` en texto normal y `3:1` en texto grande, iconos y componentes UI.
- **Navegación por teclado y foco:** Todos los elementos interactivos deben ser operables por teclado con indicador de foco visible (`:focus-visible`).
- **Semántica HTML5 y ARIA:** Usar etiquetas semánticas nativas (`<header>`, `<main>`, `<nav>`, `<section>`, `<button>`, etc.) y atributos ARIA mínimos, válidos y consistentes.
- **Áreas táctiles:** Mantener objetivos táctiles mínimos de `44×44px` en controles móviles.

## 4. Microcopy e Idioma
- Todo texto de interfaz orientado al usuario final debe redactarse en **español formal usando "usted"** (**cero tuteo**).
- El copy debe ser claro, conciso, accionable y **libre de placeholders** (*Lorem Ipsum*, textos de prueba genéricos o etiquetas sin traducir).
