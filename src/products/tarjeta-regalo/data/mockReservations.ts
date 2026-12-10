import type { Reservation } from '@shared/types';

export const tarjetaRegaloMockReservations: Reservation[] = [
  {
    id: 'res-15',
    monthGroup: 'Historial',
    isUpcoming: false,
    category: 'Tarjeta regalo',
    typeLabel: 'Tarjeta regalo',
    status: 'Aprobada',
    purchaseDate: '2026-12-02',
    issueDate: '2026-12-02',
    reference: 'ON9910-PN1595',
    description: 'Tarjeta de regalo Aviatur',
    routeTitle: 'Válida hasta: 2027-12-02 - Bono digital al portador',
    receiptNumber: '00056',
    reason: '00 - Aprobada',
    baseFare: 500000,
    airportTax: 0,
    otherTaxes: 0,
    totalWithoutAdminFee: 500000,
    totalFare: 500000,
    currency: 'COP',
    paymentInfo: {
      method: 'Tarjeta regalo',
      status: 'Confirmada',
      transactionDate: '02/Dic/2026',
      authorizationCode: 'TR-991045',
    },
    tripDetails: {
      dateSummary: 'Válida hasta: 2027-12-02',
      providerSummary: 'Bono digital al portador enviado por correo electrónico',
      locationSummary: 'COP $500.000',
      buyerName: 'Daniel Galvis',
      redemptionInfo: 'Redimible en oficinas físicas de Aviatur.',
      importantNotes:
        'Bono al portador redimible en oficinas físicas de Aviatur. El estado no refleja el saldo consumido.',
    },
    assignedPassengers: ['María Gómez (Adulto)'],
  },
];
