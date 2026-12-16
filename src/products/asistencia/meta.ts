import { ShieldCheck } from 'lucide-react';
import type { ProductModule } from '@products/types';
import { asistenciaMockReservations } from './data/mockReservations';
import { resolveAssistanceReference } from './utils/vouchers';

export const asistenciaProduct: ProductModule = {
  slug: 'asistencia',
  category: 'Asistencia',
  headerNavLabel: 'Asistencia',
  headerNavOrder: 8,
  searchVertical: 'Asistencia',
  meta: {
    Icon: ShieldCheck,
    filterLabel: 'Asistencia',
    dateFieldLabel: 'Vigencia',
    detailSectionLabel: 'Detalles de la asistencia',
    providerFieldLabel: 'Cobertura',
    locationFieldLabel: 'Región',
    participantsLabel: 'Asegurados',
    taxLabel: 'Tasas e impuestos',
  },
  mockReservations: asistenciaMockReservations,
  getReferenceDisplay: resolveAssistanceReference,
};
