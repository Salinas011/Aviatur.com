import { Package } from 'lucide-react';
import type { ProductModule } from '@products/types';
import { paquetesMockReservations } from './data/mockReservations';

export const paquetesProduct: ProductModule = {
  slug: 'paquetes',
  category: 'Paquete',
  headerNavLabel: 'Paquetes',
  headerNavOrder: 4,
  searchVertical: 'Paquetes',
  meta: {
    Icon: Package,
    filterLabel: 'Paquetes',
    dateFieldLabel: 'Fechas',
    detailSectionLabel: 'Detalles del paquete',
    providerFieldLabel: 'Alojamiento y régimen',
    locationFieldLabel: 'Destino y estancia',
    participantsLabel: 'Pasajeros',
    taxLabel: 'Impuesto de aeropuerto y tasas',
  },
  mockReservations: paquetesMockReservations,
};
