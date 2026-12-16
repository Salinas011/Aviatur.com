import { Compass } from 'lucide-react';
import type { ProductModule } from '@products/types';
import { armeSuPlanMockReservations } from './data/mockReservations';

export const armeSuPlanProduct: ProductModule = {
  slug: 'arme-su-plan',
  category: 'Arme su plan',
  headerNavLabel: 'Vuelo + hotel',
  headerNavOrder: 3,
  searchVertical: 'Vuelo + hotel',
  meta: {
    Icon: Compass,
    filterLabel: 'Arme su plan',
    dateFieldLabel: 'Fechas',
    detailSectionLabel: 'Detalles del plan',
    providerFieldLabel: 'Servicios incluidos',
    locationFieldLabel: 'Duración y destino',
    participantsLabel: 'Pasajeros',
    taxLabel: 'Impuestos y tasas',
  },
  mockReservations: armeSuPlanMockReservations,
};
