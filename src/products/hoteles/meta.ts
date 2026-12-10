import { Building2 } from 'lucide-react';
import type { ProductModule } from '@products/types';
import { hotelesMockReservations } from './data/mockReservations';
import { resolveHotelRoomReference } from './utils/roomLocators';

export const hotelesProduct: ProductModule = {
  slug: 'hoteles',
  category: 'Hotel',
  headerNavLabel: 'Hoteles',
  headerNavOrder: 2,
  searchVertical: 'Hoteles',
  meta: {
    Icon: Building2,
    filterLabel: 'Hoteles',
    dateFieldLabel: 'Estadía',
    detailSectionLabel: 'Detalles del alojamiento',
    providerFieldLabel: 'Alojamiento y plan',
    locationFieldLabel: 'Ubicación',
    participantsLabel: 'Huéspedes',
    taxLabel: 'Impuesto hotelero',
  },
  mockReservations: hotelesMockReservations,
  getReferenceDisplay: resolveHotelRoomReference,
};
