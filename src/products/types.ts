import type { LucideIcon } from 'lucide-react';
import type {
  AssistanceVoucher,
  HotelRoomDetail,
  Reservation,
  ReservationCategory,
  SearchVertical,
} from '@shared/types';

export type ProductSlug =
  | 'vuelos'
  | 'vuelo-hotel'
  | 'arme-su-plan'
  | 'paquetes'
  | 'cruceros'
  | 'hoteles'
  | 'actividades'
  | 'parques'
  | 'autos'
  | 'asistencia'
  | 'tarjeta-regalo'
  | 'trenes';

export interface ReservationCategoryMeta {
  Icon: LucideIcon;
  filterLabel: string;
  dateFieldLabel: string;
  detailSectionLabel: string;
  providerFieldLabel: string;
  locationFieldLabel: string;
  participantsLabel: string;
  taxLabel: string;
}

export interface ReservationSummary {
  headline: string;
  primaryMeta: string;
  secondaryMeta: string;
}

export interface UpcomingTripCardData {
  categoryLabel: string;
  headline: string;
  dateRange: string;
  scopeSummary: string;
}

export interface ReferenceDisplay {
  primaryCode: string;
  copyValue: string;
  badgeText?: string;
  roomCodes?: string[];
  roomDetails?: HotelRoomDetail[];
  vouchers?: AssistanceVoucher[];
}

export interface ReservationDetailField {
  label: string;
  value: string;
  tabular?: boolean;
  muted?: boolean;
}

export interface ProductModule {
  slug: ProductSlug;
  category: ReservationCategory;
  headerNavLabel?: string;
  headerNavOrder?: number;
  searchVertical?: SearchVertical;
  meta: ReservationCategoryMeta;
  mockReservations: Reservation[];
  isEffectiveUpcoming?: (res: Reservation) => boolean;
  getReferenceDisplay?: (res: Reservation) => Partial<ReferenceDisplay>;
  getDetailFields?: (
    res: Reservation,
    meta: ReservationCategoryMeta
  ) => ReservationDetailField[];
  getScopeCandidates?: (res: Reservation) => Array<string | undefined>;
}
