import { Ship } from 'lucide-react';
import type { ProductModule } from '@products/types';
import { crucerosMockReservations } from './data/mockReservations';

export const crucerosProduct: ProductModule = {
  slug: 'cruceros',
  category: 'Crucero',
  headerNavLabel: 'Cruceros',
  headerNavOrder: 5,
  searchVertical: 'Cruceros',
  meta: {
    Icon: Ship,
    filterLabel: 'Cruceros',
    dateFieldLabel: 'Embarque',
    detailSectionLabel: 'Detalles del crucero',
    providerFieldLabel: 'Naviera y cabina',
    locationFieldLabel: 'Puerto de embarque',
    participantsLabel: 'Pasajeros',
    taxLabel: 'Tasas portuarias',
  },
  mockReservations: crucerosMockReservations,
};
