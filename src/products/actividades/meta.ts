import { Ticket } from 'lucide-react';
import type { ProductModule } from '@products/types';
import { actividadesMockReservations } from './data/mockReservations';

export const actividadesProduct: ProductModule = {
  slug: 'actividades',
  category: 'Actividad',
  headerNavLabel: 'Actividades',
  headerNavOrder: 10,
  meta: {
    Icon: Ticket,
    filterLabel: 'Actividades',
    dateFieldLabel: 'Fecha',
    detailSectionLabel: 'Detalles de la actividad',
    providerFieldLabel: 'Punto de encuentro',
    locationFieldLabel: 'Duración y lugar',
    participantsLabel: 'Participantes',
    taxLabel: 'Tasas e impuestos',
  },
  mockReservations: actividadesMockReservations,
};
