import { TrainFront } from 'lucide-react';
import type { ProductModule } from '@products/types';
import { trenesMockReservations } from './data/mockReservations';

export const trenesProduct: ProductModule = {
  slug: 'trenes',
  category: 'Tren',
  headerNavLabel: 'Trenes',
  headerNavOrder: 11,
  meta: {
    Icon: TrainFront,
    filterLabel: 'Trenes',
    dateFieldLabel: 'Fechas',
    detailSectionLabel: 'Detalles del tren',
    providerFieldLabel: 'Operador y clase',
    locationFieldLabel: 'Modalidad',
    participantsLabel: 'Pasajeros',
    taxLabel: 'Tasas ferroviarias',
  },
  mockReservations: trenesMockReservations,
};
