import type { Reservation } from '@shared/types';

export const crucerosMockReservations: Reservation[] = [
  {
    id: 'res-03',
    monthGroup: 'Próximos viajes',
    isUpcoming: true,
    category: 'Crucero',
    typeLabel: 'Crucero',
    status: 'Pendiente',
    purchaseDate: '25 Nov. 25',
    reference: 'ON4420-PN1579',
    description: 'Caribe Sur · Royal Caribbean',
    routeTitle: '18 al 25 Ene. 27 - Crucero Caribe Sur Royal Caribbean',
    receiptNumber: '00045',
    reason: '01 - Pendiente confirmación',
    baseFare: 3250000,
    airportTax: 480000,
    otherTaxes: 617500,
    totalWithoutAdminFee: 4347500,
    totalFare: 4490000,
    currency: 'COP',
    paymentInfo: {
      method: 'Cotización',
      status: 'Confirmada',
      reason: '00 - Aprobada',
      notes: 'Cotización generada para validación comercial.',
    },
    tripDetails: {
      dateSummary: '18 al 25 Ene. 27',
      providerSummary: 'Royal Caribbean · Symphony of the Seas (7 noches)',
      locationSummary: 'Puerto de Miami, EE. UU.',
      cabinSummary: 'Cabina Exterior con Balcón · Cubierta 9',
      cruisePorts: 'Miami → Nassau → CocoCay → Cozumel → Miami',
      includedItems: 'Pensión completa, entretenimiento a bordo y tasas portuarias.',
    },
    assignedPassengers: ['Daniel Galvis (Adulto)', 'Mario Gutiérrez (Adulto)', 'Sofía Galvis (Niño)'],
  },
];
