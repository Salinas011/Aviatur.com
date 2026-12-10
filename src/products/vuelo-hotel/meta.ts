import { Luggage } from 'lucide-react';
import type { ProductModule, ReservationDetailField } from '@products/types';
import { resolveHotelRoomReference } from '@products/hoteles/utils/roomLocators';
import { vueloHotelMockReservations } from './data/mockReservations';

export const vueloHotelProduct: ProductModule = {
  slug: 'vuelo-hotel',
  category: 'Vuelo + Hotel',
  meta: {
    Icon: Luggage,
    filterLabel: 'Vuelo + Hotel',
    dateFieldLabel: 'Fechas',
    detailSectionLabel: 'Detalles del alojamiento',
    providerFieldLabel: 'Servicios incluidos',
    locationFieldLabel: 'Destino',
    participantsLabel: 'Pasajeros',
    taxLabel: 'Impuesto de aeropuerto y tasas',
  },
  mockReservations: vueloHotelMockReservations,
  getReferenceDisplay: resolveHotelRoomReference,
  getDetailFields: (res, meta) => {
    const fields: ReservationDetailField[] = [];
    if (res.tripDetails) {
      const d = res.tripDetails;
      fields.push({ label: meta.dateFieldLabel, value: d.dateSummary, tabular: true });
      if (d.locationSummary) {
        fields.push({ label: meta.locationFieldLabel, value: d.locationSummary });
      }
      if (d.checkIn) {
        fields.push({ label: 'Check-in', value: d.checkIn, tabular: true });
      }
      if (d.checkOut) {
        fields.push({ label: 'Check-out', value: d.checkOut, tabular: true });
      }
      if (d.importantNotes) {
        fields.push({ label: 'Información importante', value: d.importantNotes, muted: true });
      }
    }
    if (res.status !== 'Aprobada') {
      fields.push({ label: 'Observación', value: res.reason });
    }
    return fields;
  },
};
