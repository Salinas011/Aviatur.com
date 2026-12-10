import type { Reservation } from '@shared/types';

export const asistenciaMockReservations: Reservation[] = [
  {
    id: 'res-14',
    monthGroup: 'Próximos viajes',
    isUpcoming: true,
    category: 'Asistencia',
    typeLabel: 'Asistencia',
    status: 'Aprobada',
    purchaseDate: '11 Dic. 25',
    reference: 'ON6041-PN1594',
    description: 'Plan Internacional Multiviaje',
    routeTitle: '12 Mar. 27 al 12 Mar. 28 - Asistencia Médica Internacional USD 100K',
    receiptNumber: '00055',
    reason: '00 - Aprobada',
    baseFare: 480000,
    airportTax: 0,
    otherTaxes: 91200,
    totalWithoutAdminFee: 571200,
    totalFare: 595000,
    currency: 'COP',
    paymentInfo: {
      method: 'Tarjeta',
      status: 'Confirmada',
      cardBrand: 'DINERS CLUB',
      last4: '3319',
      installments: 1,
    },
    tripDetails: {
      dateSummary: '12 Mar. 27 al 12 Mar. 28',
      providerSummary: 'Cobertura médica hasta USD 100.000 + equipaje',
      locationSummary: 'Europa y Espacio Schengen',
    },
    assignedPassengers: [
      'Daniel Galvis (Adulto)',
      'María Gómez (Adulto)',
      'Sofía Galvis (Niño)',
    ],
    assistanceVouchers: [
      { passengerName: 'Daniel Galvis (Adulto)', voucherNumber: '123456789', isHolder: true },
      { passengerName: 'María Gómez (Adulto)', voucherNumber: '123456790' },
      { passengerName: 'Sofía Galvis (Niño)', voucherNumber: '123456791' },
    ],
  },
];
