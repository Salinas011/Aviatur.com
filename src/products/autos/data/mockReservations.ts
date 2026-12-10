import type { Reservation } from '@shared/types';

export const autosMockReservations: Reservation[] = [
  {
    id: 'res-04',
    monthGroup: 'Próximos viajes',
    isUpcoming: true,
    category: 'Auto',
    typeLabel: 'Auto',
    status: 'Aprobada',
    purchaseDate: '28 Nov. 25',
    reference: 'ON9102-PN1583',
    description: 'SUV Automático · Miami',
    routeTitle: '4 al 9 Feb. 27 - Alquiler de vehículo Hertz Miami',
    receiptNumber: '00049',
    reason: '00 - Aprobada',
    baseFare: 680000,
    airportTax: 145000,
    otherTaxes: 129200,
    totalWithoutAdminFee: 954200,
    totalFare: 995000,
    currency: 'COP',
    paymentInfo: {
      method: 'Efectivo',
      status: 'Confirmada',
      notes: 'Pago realizado en punto autorizado.',
    },
    tripDetails: {
      dateSummary: '4 al 9 Feb. 27 (5 días)',
      providerSummary: 'Hertz · SUV Automático (Nissan Rogue o similar)',
      locationSummary: 'Aeropuerto Internacional de Miami (MIA)',
      pickupDetails: '4 Feb. 27 · 10:00',
      dropoffDetails: '9 Feb. 27 · 10:00',
      includedItems: 'Kilometraje ilimitado, cobertura básica CDW y asistencia en carretera.',
    },
    assignedPassengers: ['Daniel Galvis (Adulto)'],
  },
];
