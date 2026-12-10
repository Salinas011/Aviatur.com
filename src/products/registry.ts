import type { Reservation, ReservationCategory, SearchVertical } from '@shared/types';
import { vuelosProduct } from './vuelos/meta';
import { vueloHotelProduct } from './vuelo-hotel/meta';
import { armeSuPlanProduct } from './arme-su-plan/meta';
import { paquetesProduct } from './paquetes/meta';
import { crucerosProduct } from './cruceros/meta';
import { hotelesProduct } from './hoteles/meta';
import { actividadesProduct } from './actividades/meta';
import { parquesProduct } from './parques/meta';
import { autosProduct } from './autos/meta';
import { asistenciaProduct } from './asistencia/meta';
import { tarjetaRegaloProduct } from './tarjeta-regalo/meta';
import { trenesProduct } from './trenes/meta';
import { getGiftCardDates } from './tarjeta-regalo/utils/giftCard';
import type {
  ProductModule,
  ProductSlug,
  ReferenceDisplay,
  ReservationCategoryMeta,
  ReservationDetailField,
  ReservationSummary,
  UpcomingTripCardData,
} from './types';

export { getGiftCardDates };
export type {
  ProductModule,
  ProductSlug,
  ReferenceDisplay,
  ReservationCategoryMeta,
  ReservationDetailField,
  ReservationSummary,
  UpcomingTripCardData,
};

/** Registro canónico de los 12 módulos de producto de Aviatur.com. */
export const PRODUCT_MODULES: readonly ProductModule[] = [
  vuelosProduct,
  vueloHotelProduct,
  armeSuPlanProduct,
  paquetesProduct,
  crucerosProduct,
  hotelesProduct,
  actividadesProduct,
  parquesProduct,
  autosProduct,
  asistenciaProduct,
  tarjetaRegaloProduct,
  trenesProduct,
];

export const RESERVATION_CATEGORIES: readonly ReservationCategory[] = PRODUCT_MODULES.map(
  (product) => product.category
);

export interface HeaderProductLink {
  slug: ProductSlug;
  label: string;
  searchVertical?: SearchVertical;
}

/** Enlaces de productos visibles en la barra superior de Aviatur.com en su orden oficial. */
export const HEADER_PRODUCT_LINKS: readonly HeaderProductLink[] = PRODUCT_MODULES.filter(
  (product): product is ProductModule & { headerNavLabel: string; headerNavOrder: number } =>
    Boolean(product.headerNavLabel) && typeof product.headerNavOrder === 'number'
)
  .slice()
  .sort((a, b) => a.headerNavOrder - b.headerNavOrder)
  .map((product) => ({
    slug: product.slug,
    label: product.headerNavLabel,
    searchVertical: product.searchVertical,
  }));

const PRODUCT_BY_CATEGORY = new Map<ReservationCategory, ProductModule>(
  PRODUCT_MODULES.map((product) => [product.category, product])
);

const PRODUCT_BY_SLUG = new Map<ProductSlug, ProductModule>(
  PRODUCT_MODULES.map((product) => [product.slug, product])
);

export function getProductModuleByCategory(category: ReservationCategory): ProductModule {
  return PRODUCT_BY_CATEGORY.get(category) ?? vuelosProduct;
}

export function getProductModuleBySlug(slug: ProductSlug): ProductModule {
  return PRODUCT_BY_SLUG.get(slug) ?? vuelosProduct;
}

export function getReservationCategoryMeta(
  category: ReservationCategory
): ReservationCategoryMeta {
  return getProductModuleByCategory(category).meta;
}

export function getReservationSummary(res: Reservation): ReservationSummary {
  const headline = res.description || res.routeTitle;

  if (res.tripDetails) {
    return {
      headline,
      primaryMeta: res.tripDetails.dateSummary,
      secondaryMeta: res.tripDetails.providerSummary,
    };
  }

  if (res.itinerary) {
    return {
      headline,
      primaryMeta: res.routeTitle.split(' - ')[0] || res.purchaseDate,
      secondaryMeta: `${res.itinerary.airline} (${res.itinerary.flightNumber})`,
    };
  }

  return {
    headline,
    primaryMeta: res.routeTitle,
    secondaryMeta: `${res.typeLabel}, compra ${res.purchaseDate}`,
  };
}

/**
 * Formatea cualquier producto al formato unificado de tarjeta de próximo viaje.
 */
export function getUpcomingTripCardData(res: Reservation): UpcomingTripCardData {
  const product = getProductModuleByCategory(res.category);
  const summary = getReservationSummary(res);
  const categoryLabel =
    res.category === 'Vuelo' && res.typeLabel ? res.typeLabel : res.category;

  const dateRange = summary.primaryMeta.split(',')[0].trim() || res.purchaseDate;

  const normalizedHeadline = summary.headline.toLowerCase();
  const candidates = product.getScopeCandidates
    ? product.getScopeCandidates(res)
    : [
        res.tripDetails?.locationSummary,
        res.tripDetails?.providerSummary?.split(',')[0]?.trim(),
        res.typeLabel,
        res.category,
      ];

  const primaryScope =
    candidates.find((item) => {
      if (!item) return false;
      const normalized = item.trim().toLowerCase();
      return normalized.length > 0 && !normalizedHeadline.includes(normalized);
    }) || res.category;

  const passengerCount = res.assignedPassengers?.length ?? 0;
  const secondaryScope =
    passengerCount > 0
      ? `${passengerCount} ${passengerCount === 1 ? 'viajero' : 'viajeros'}`
      : 'Reserva confirmada';

  return {
    categoryLabel,
    headline: summary.headline,
    dateRange,
    scopeSummary: `${primaryScope} · ${secondaryScope}`,
  };
}

/** Delega a cada producto la regla de vigencia (ej. Tarjeta Regalo siempre va a Historial). */
export function isEffectiveUpcoming(res: Reservation): boolean {
  const product = getProductModuleByCategory(res.category);
  if (product.isEffectiveUpcoming) {
    return product.isEffectiveUpcoming(res);
  }
  return res.isUpcoming && res.status !== 'Cancelada';
}

/** Resuelve el código de referencia, localizadores por habitación o vouchers según el producto. */
export function getReservationReferenceDisplay(res: Reservation): ReferenceDisplay {
  const product = getProductModuleByCategory(res.category);
  const extra = product.getReferenceDisplay ? product.getReferenceDisplay(res) : {};

  return {
    primaryCode: res.reference,
    copyValue: res.reference,
    ...extra,
  };
}

/** Construye los pares etiqueta/valor del detalle delegando en reglas propias cuando existen. */
export function getReservationDetailFields(res: Reservation): ReservationDetailField[] {
  const product = getProductModuleByCategory(res.category);
  if (product.getDetailFields) {
    return product.getDetailFields(res, product.meta);
  }

  const meta = product.meta;
  const fields: ReservationDetailField[] = [];
  const skipTripDetails =
    (res.category === 'Vuelo' || res.category === 'Tren') && Boolean(res.itinerary);

  if (!skipTripDetails && res.tripDetails) {
    const d = res.tripDetails;
    fields.push({ label: meta.dateFieldLabel, value: d.dateSummary, tabular: true });

    if (d.locationSummary) {
      fields.push({ label: meta.locationFieldLabel, value: d.locationSummary });
    }
    if (d.buyerName) {
      fields.push({ label: 'Comprado por', value: d.buyerName });
    }

    fields.push({ label: meta.providerFieldLabel, value: d.providerSummary });

    if (d.roomSummary && !(res.roomLocators || res.roomDetails?.length)) {
      fields.push({ label: 'Habitaciones seleccionadas', value: d.roomSummary });
    }
    if (d.checkIn) {
      fields.push({ label: 'Check-in', value: d.checkIn, tabular: true });
    }
    if (d.checkOut) {
      fields.push({ label: 'Check-out', value: d.checkOut, tabular: true });
    }
    if (d.cabinSummary) {
      fields.push({ label: 'Cabina seleccionada', value: d.cabinSummary });
    }
    if (d.cruisePorts) {
      fields.push({ label: 'Itinerario del crucero', value: d.cruisePorts });
    }
    if (d.pickupDetails) {
      fields.push({ label: 'Recogida', value: d.pickupDetails, tabular: true });
    }
    if (d.dropoffDetails) {
      fields.push({ label: 'Devolución', value: d.dropoffDetails, tabular: true });
    }
    if (d.includedItems) {
      fields.push({ label: 'Incluido en el precio', value: d.includedItems });
    }
    if (d.redemptionInfo) {
      fields.push({ label: 'Dónde redimir', value: d.redemptionInfo });
    }
    if (d.importantNotes) {
      fields.push({ label: 'Información importante', value: d.importantNotes, muted: true });
    }
  }

  if (res.status !== 'Aprobada') {
    fields.push({ label: 'Observación', value: res.reason });
  }

  return fields;
}

const DEFAULT_RESERVATION_ORDER = [
  'res-00',
  'res-01',
  'res-02',
  'res-03',
  'res-04',
  'res-09',
  'res-10',
  'res-11',
  'res-12',
  'res-13',
  'res-14',
  'res-15',
  'res-16',
  'res-05',
  'res-06',
  'res-07',
  'res-17',
] as const;

const allProductReservations = PRODUCT_MODULES.flatMap((product) => product.mockReservations);
const reservationById = new Map(allProductReservations.map((res) => [res.id, res]));

/** Catálogo inicial unificado de reservas recolectado desde las carpetas de cada producto. */
export const initialReservations: Reservation[] = [
  ...DEFAULT_RESERVATION_ORDER.map((id) => reservationById.get(id)).filter(
    (res): res is Reservation => Boolean(res)
  ),
  ...allProductReservations.filter(
    (res) => !DEFAULT_RESERVATION_ORDER.includes(res.id as (typeof DEFAULT_RESERVATION_ORDER)[number])
  ),
];
