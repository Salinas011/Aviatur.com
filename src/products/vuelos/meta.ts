import { Plane } from 'lucide-react';
import type { ProductModule } from '@products/types';
import { vuelosMockReservations } from './data/mockReservations';

export const vuelosProduct: ProductModule = {
  slug: 'vuelos',
  category: 'Vuelo',
  headerNavLabel: 'Vuelos',
  headerNavOrder: 1,
  searchVertical: 'Vuelos',
  meta: {
    Icon: Plane,
    filterLabel: 'Vuelos',
    dateFieldLabel: 'Fechas',
    detailSectionLabel: 'Detalles del vuelo',
    providerFieldLabel: 'Aerolínea y vuelo',
    locationFieldLabel: 'Ruta',
    participantsLabel: 'Pasajeros',
    taxLabel: 'Impuesto de aeropuerto',
  },
  mockReservations: vuelosMockReservations,
  getScopeCandidates: (res) =>
    res.typeLabel === 'Vuelo multidestino'
      ? [res.tripDetails?.locationSummary, res.itinerary?.stopsText, '6 trayectos']
      : [res.itinerary?.stopsText, 'Vuelo'],
};
