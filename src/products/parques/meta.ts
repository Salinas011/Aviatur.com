import { FerrisWheel } from 'lucide-react';
import type { ProductModule } from '@products/types';
import { parquesMockReservations } from './data/mockReservations';

export const parquesProduct: ProductModule = {
  slug: 'parques',
  category: 'Parque',
  headerNavLabel: 'Parques',
  headerNavOrder: 7,
  searchVertical: 'Parques',
  meta: {
    Icon: FerrisWheel,
    filterLabel: 'Parques',
    dateFieldLabel: 'Ingreso',
    detailSectionLabel: 'Detalles de la entrada',
    providerFieldLabel: 'Tipo de pase',
    locationFieldLabel: 'Ubicación',
    participantsLabel: 'Visitantes',
    taxLabel: 'Tasas e impuestos',
  },
  mockReservations: parquesMockReservations,
};
