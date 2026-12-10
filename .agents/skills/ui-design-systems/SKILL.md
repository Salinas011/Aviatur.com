---
name: ui-design-systems
description: Define arquitectura de Design Tokens semánticos compatibles con Tailwind CSS v4, taxonomía estricta de componentes ([Domain] / [Atomic Level] / [ComponentName]), escalas tipográficas fluidas, estados interactivos consistentes y criterios visuales de alta calidad evitando estéticas genéricas de IA. Activar al crear o refactorizar componentes UI, tokens, temas, estilos o bibliotecas de diseño.
---

# Sistemas de Diseño e Ingeniería de UI

Construye interfaces consistentes, escalables y con identidad visual intencional mediante tokens semánticos, taxonomía estricta y estados interactivos completos.

## 1. Arquitectura de Design Tokens Semánticos (Tailwind CSS v4)

Prohibido hardcodear valores visuales arbitrarios (`#hex`, `px` sueltos, sombras improvisadas) directamente en componentes cuando exista un token semántico. Define los tokens en CSS con `@theme` (Tailwind v4) separando tokens primitivos de tokens semánticos:

- **Color (semántico por intención, nunca por nombre visual en componentes):**
  - Superficies: `--color-bg-canvas`, `--color-bg-surface`, `--color-bg-elevated`, `--color-bg-muted`.
  - Texto: `--color-text-primary`, `--color-text-secondary`, `--color-text-muted`, `--color-text-inverse`.
  - Marca y acción: `--color-brand-primary`, `--color-brand-hover`, `--color-brand-active`.
  - Estados: `--color-status-success`, `--color-status-warning`, `--color-status-danger`, `--color-status-info` (con sus variantes de fondo sutil y borde).
  - Bordes: `--color-border-subtle`, `--color-border-default`, `--color-border-focus`.
- **Tipografía:** Familias (`--font-sans`, `--font-display`, `--font-mono`), pesos y escalas fluidas.
- **Espaciado:** Escala base de `4px` (`0.25rem`), usando tokens consistentes para *padding* interno, *gap* entre elementos y márgenes de sección.
- **Radios:** Escala acotada (`--radius-sm`, `--radius-md`, `--radius-lg`, `--radius-full`) coherente entre controles anidados (`radio externo >= radio interno + padding`).
- **Elevación:** Máximo 3–4 niveles (`--shadow-sm`, `--shadow-md`, `--shadow-lg`) combinados con bordes sutiles para mantener jerarquía clara en modo claro y oscuro.

## 2. Taxonomía Estricta de Componentes

Todo componente nuevo o documentado debe ubicarse y nombrarse siguiendo la taxonomía:

`[Domain] / [Atomic Level] / [ComponentName]`

- **Domain:** Contexto de negocio o transversal (ej. `Common`, `Auth`, `Booking`, `Dashboard`, `Checkout`).
- **Atomic Level:** `Atoms`, `Molecules`, `Organisms`, `Templates`.
- **ComponentName:** Siempre en `PascalCase` (ej. `Booking / Molecules / PassengerCard`, `Common / Atoms / PrimaryButton`).
- **Iconos:** Todos los nombres de iconos, assets vectoriales o claves de registro de iconos deben usar `snake_case` (ej. `arrow_left`, `calendar_check`, `user_circle`, `alert_triangle`).

## 3. Jerarquía Tipográfica y Escalas Fluidas

- Establece una jerarquía clara con contraste de tamaño, peso y color entre: Display, H1, H2, H3, Body, Small/Caption y Label.
- Usa escalas fluidas con `clamp()` para títulos principales y contenedores amplios, manteniendo `line-height` legible (`1.1–1.25` en títulos, `1.45–1.6` en cuerpo de texto) y ancho de línea controlado (`45ch–75ch` en párrafos).
- Usa `font-variant-numeric: tabular-nums` en precios, fechas, contadores y tablas numéricas para evitar saltos visuales.

## 4. Consistencia de Estados Interactivos

Todo elemento interactivo (botón, enlace, input, tarjeta clicable, tab, item de menú) debe implementar explícitamente los 5 estados:

1. **`default`**: Apariencia base con contraste suficiente y affordance claro.
2. **`hover`**: Cambio sutil y perceptible (fondo, borde o elevación) sin desplazar el layout.
3. **`focus-visible`**: Anillo de foco de alto contraste (`outline` / `ring` con offset visible) nunca suprimido con `outline-none` sin reemplazo.
4. **`active`**: Feedback táctil inmediato (`scale` sutil o tono presionado) para confirmar la pulsación.
5. **`disabled`**: Reducción visual clara (`opacity`, cursor `not-allowed` o sin puntero, sin efectos hover) y semántica accesible (`disabled` / `aria-disabled`).

## 5. Prohibición de Estética Genérica de IA

Rechaza patrones visuales clichés y sin intención de producto:
- **Prohibido:** Gradientes neón morado/azul genéricos sin relación con la marca, abuso de *glassmorphism* borroso sobre fondos cargados, tarjetas idénticas llenas de badges decorativos sin jerarquía, sombras pesadas difusas en cada caja y uso gratuito de emojis como reemplazo de iconografía profesional.
- **Exigido:** Paleta disciplinada guiada por la marca, espacio en blanco intencional, alineación estricta a grilla, iconografía uniforme (`snake_case`) y microdetalles funcionales que sirvan a la tarea del usuario.
