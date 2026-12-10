# Aviatur.com

Aplicación web de **Aviatur.com** (React 19 + TypeScript + Vite + Tailwind CSS v4) organizada modularmente por núcleo general, capa compartida, portal **Mi Cuenta** y carpetas dedicadas por cada uno de los **12 productos**.

## Arquitectura del proyecto

```text
Aviatur.com/
├── public/
│   ├── favicon.svg
│   └── airlines/                     # Logos de aerolíneas (producto Vuelos)
└── src/
    ├── main.tsx                      # Punto de entrada
    ├── index.css                     # Tokens y estilos globales (Design System)
    ├── App.tsx                       # Orquestador de rutas (Aviatur.com, Mi Cuenta y Productos)
    │
    ├── aviatur/                      # Núcleo general de Aviatur.com (alias: @aviatur/*)
    │   ├── components/               # Header, Footer, HomeSections, LoginModal, ToastContainer
    │   ├── context/                  # AppContext (estado global, navegación y persistencia)
    │   ├── data/                     # accountMockData (usuario, facturación, tarjetas, pasajeros)
    │   └── index.ts
    │
    ├── shared/                       # Design System y utilidades transversales (alias: @shared/*)
    │   ├── components/               # Button, InputField, ConfirmModal, Tooltip, PaymentSection, etc.
    │   │   └── itinerary/            # Primitivas de ruta compartidas (Vuelos y Trenes)
    │   ├── types/                    # Tipos base compartidos
    │   ├── utils/                    # currency, date, validators, useScrollLock
    │   └── index.ts
    │
    ├── mi-cuenta/                    # Portal Mi Cuenta (alias: @mi-cuenta/*)
    │   ├── components/               # DashboardLayout, MiCuentaView, MisReservasView,
    │   │                             # ReservationDetailView, FacturacionView, MisTarjetasView,
    │   │                             # MisPasajerosView, ModuleSkeleton
    │   └── index.ts
    │
    └── products/                     # Los 12 productos empaquetados (alias: @products/*)
        ├── types.ts                  # Contrato común ProductModule
        ├── registry.ts               # Registro central, navegación, metadatos y catálogo de reservas
        ├── index.ts
        ├── vuelos/                   # Buscador, disponibilidad, checkout, itinerario aéreo, ofertas y reservas
        ├── hoteles/                  # Localizadores por habitación (Expedia), metadatos y reservas
        ├── vuelo-hotel/              # Metadatos, localizadores de habitación y reservas
        ├── arme-su-plan/             # Metadatos y reservas
        ├── paquetes/                 # Metadatos y reservas
        ├── cruceros/                 # Metadatos y reservas
        ├── autos/                    # Metadatos y reservas
        ├── actividades/              # Metadatos y reservas
        ├── parques/                  # Metadatos y reservas
        ├── asistencia/               # Vouchers por asegurado, metadatos y reservas
        ├── tarjeta-regalo/           # Reglas de vigencia (+1 año) e historial automático, metadatos y reservas
        └── trenes/                   # Itinerario en tren, metadatos y reservas
```

## Convención por producto

Cada carpeta en `src/products/<producto>/` sigue un contrato uniforme (`ProductModule`):

- `meta.ts`: ícono, etiquetas de detalle/filtros, visibilidad en el header y reglas propias del producto.
- `data/mockReservations.ts` (y otros datos propios como `mockOffers.ts`): datos mock del producto.
- `components/`: pantallas y bloques UI propios del producto.
- `utils/` y `types.ts`: lógica y tipos de dominio propios.
- `index.ts`: punto de exportación público del producto.

## Comandos

```bash
npm run dev       # Servidor de desarrollo Vite
npm run build     # Verificación TypeScript (tsc -b) + bundle de producción
npm run lint      # Análisis estático con Oxlint
npm run preview   # Vista previa del build de producción
```
