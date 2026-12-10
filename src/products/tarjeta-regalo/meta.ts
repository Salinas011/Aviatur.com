import { Gift } from 'lucide-react';
import type { ProductModule } from '@products/types';
import { tarjetaRegaloMockReservations } from './data/mockReservations';
import { buildGiftCardDetailFields, isGiftCardEffectiveUpcoming } from './utils/giftCard';

export const tarjetaRegaloProduct: ProductModule = {
  slug: 'tarjeta-regalo',
  category: 'Tarjeta regalo',
  headerNavLabel: 'Tarjeta regalo',
  headerNavOrder: 10,
  meta: {
    Icon: Gift,
    filterLabel: 'Tarjeta regalo',
    dateFieldLabel: 'Validez',
    detailSectionLabel: 'Detalles de la tarjeta regalo',
    providerFieldLabel: 'Aplicabilidad',
    locationFieldLabel: 'Valor del bono',
    participantsLabel: 'Destinatario',
    taxLabel: 'Cargos adicionales',
  },
  mockReservations: tarjetaRegaloMockReservations,
  isEffectiveUpcoming: isGiftCardEffectiveUpcoming,
  getDetailFields: buildGiftCardDetailFields,
};
