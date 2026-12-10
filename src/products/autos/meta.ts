import { Car } from 'lucide-react';
import type { ProductModule, ReservationDetailField } from '@products/types';
import { autosMockReservations } from './data/mockReservations';

export const autosProduct: ProductModule = {
  slug: 'autos',
  category: 'Auto',
  headerNavLabel: 'Autos',
  headerNavOrder: 6,
  searchVertical: 'Autos',
  meta: {
    Icon: Car,
    filterLabel: 'Autos',
    dateFieldLabel: 'Fecha de recogida',
    detailSectionLabel: 'Detalles del alquiler',
    providerFieldLabel: 'Arrendadora y vehículo',
    locationFieldLabel: 'Lugar de recogida',
    participantsLabel: 'Conductor',
    taxLabel: 'Tasas de recogida',
  },
  mockReservations: autosMockReservations,
  getDetailFields: (res, meta) => {
    const fields: ReservationDetailField[] = [];
    if (res.tripDetails) {
      const d = res.tripDetails;
      if (d.pickupDetails) {
        fields.push({ label: 'Fecha de recogida', value: d.pickupDetails, tabular: true });
      }
      if (d.locationSummary) {
        fields.push({ label: 'Lugar de recogida', value: d.locationSummary });
      }
      if (d.dropoffDetails) {
        fields.push({ label: 'Fecha de devolución', value: d.dropoffDetails, tabular: true });
      }
      if (d.locationSummary) {
        fields.push({ label: 'Lugar de devolución', value: d.locationSummary });
      }
      fields.push({ label: meta.providerFieldLabel, value: d.providerSummary });
      if (d.includedItems) {
        fields.push({ label: 'Incluido en el precio', value: d.includedItems });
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
