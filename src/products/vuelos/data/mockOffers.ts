import type { FareOption, RichFlightOffer, FlightLegGroup } from '../types';

export const FARE_OPTIONS: FareOption[] = [
  {
    id: 'Basic',
    name: 'Basic',
    subtitle: 'Viaje ligero',
    multiplier: 1,
    features: [
      { label: 'Artículo personal (morral o bolso)', included: true },
      { label: 'Equipaje de mano 10 kg', included: false },
      { label: 'Equipaje de bodega 23 kg', included: false },
      { label: 'Selección de asiento estándar', included: false },
      { label: 'Cambios de vuelo con penalidad', included: false },
    ],
  },
  {
    id: 'Classic',
    name: 'Classic',
    subtitle: 'La más elegida',
    multiplier: 1.18,
    recommended: true,
    features: [
      { label: 'Artículo personal (morral o bolso)', included: true },
      { label: 'Equipaje de mano 10 kg', included: true },
      { label: 'Equipaje de bodega 23 kg', included: true },
      { label: 'Selección de asiento estándar', included: true },
      { label: 'Cambios de vuelo con penalidad', included: true, detail: 'Aplica diferencia tarifaria' },
    ],
  },
  {
    id: 'Flex',
    name: 'Flex',
    subtitle: 'Máxima flexibilidad',
    multiplier: 1.38,
    features: [
      { label: 'Artículo personal (morral o bolso)', included: true },
      { label: 'Equipaje de mano 10 kg', included: true },
      { label: 'Equipaje de bodega 23 kg', included: true },
      { label: 'Selección de asiento Plus/Delantero', included: true },
      { label: 'Cambios sin penalidad y reembolsable', included: true },
    ],
  },
];

function buildLeg(params: {
  label: string;
  airline: string;
  airlineCode: FlightLegGroup['airlineCode'];
  flightNumber: string;
  departureTime: string;
  arrivalTime: string;
  originCode: string;
  originCity: string;
  destCode: string;
  destCity: string;
  duration: string;
  durationMinutes: number;
  stops: number;
  date: string;
  carryOn?: boolean;
  checkedBag?: boolean;
}): FlightLegGroup {
  const stopsText = params.stops === 0 ? 'Directo' : params.stops === 1 ? '1 escala' : `${params.stops} escalas`;
  const hasLayover = params.stops > 0;

  return {
    label: params.label,
    airline: params.airline,
    airlineCode: params.airlineCode,
    flightNumber: params.flightNumber,
    departureTime: params.departureTime,
    arrivalTime: params.arrivalTime,
    originCode: params.originCode,
    originCity: params.originCity,
    destCode: params.destCode,
    destCity: params.destCity,
    duration: params.duration,
    durationMinutes: params.durationMinutes,
    stops: params.stops,
    stopsText,
    baggage: {
      personalItem: true,
      carryOn: params.carryOn ?? true,
      checkedBag: params.checkedBag ?? false,
      personalItemText: '1 artículo personal (40 x 35 x 20 cm)',
      carryOnText: params.carryOn === false ? 'No incluye equipaje de mano' : '1 equipaje de mano (10 kg)',
      checkedBagText: params.checkedBag ? '1 equipaje en bodega (23 kg)' : 'Equipaje en bodega disponible en siguiente paso',
    },
    segments: hasLayover
      ? [
        {
          airline: params.airline,
          airlineCode: params.airlineCode,
          flightNumber: params.flightNumber,
          aircraft: 'Airbus A320',
          originCode: params.originCode,
          originCity: params.originCity,
          originAirport: `Aeropuerto Intl. de ${params.originCity}`,
          destCode: 'PTY',
          destCity: 'Ciudad de Panamá',
          destAirport: 'Aeropuerto Intl. Tocumen',
          departureTime: params.departureTime,
          arrivalTime: '15:25',
          departureDate: params.date,
          arrivalDate: params.date,
          duration: '1h 25m',
          layoverAfter: {
            city: 'Ciudad de Panamá',
            airportCode: 'PTY',
            airportName: 'Aeropuerto Intl. Tocumen',
            duration: '1h 05m',
          },
        },
        {
          airline: params.airline,
          airlineCode: params.airlineCode,
          flightNumber: `${params.flightNumber}B`,
          aircraft: 'Boeing 737-800',
          originCode: 'PTY',
          originCity: 'Ciudad de Panamá',
          originAirport: 'Aeropuerto Intl. Tocumen',
          destCode: params.destCode,
          destCity: params.destCity,
          destAirport: `Aeropuerto Intl. de ${params.destCity}`,
          departureTime: '16:30',
          arrivalTime: params.arrivalTime,
          departureDate: params.date,
          arrivalDate: params.date,
          duration: '1h 15m',
        },
      ]
      : [
        {
          airline: params.airline,
          airlineCode: params.airlineCode,
          flightNumber: params.flightNumber,
          aircraft: params.airlineCode === 'SATENA' ? 'ATR 72-600' : 'Airbus A320neo',
          originCode: params.originCode,
          originCity: params.originCity,
          originAirport: `Aeropuerto Intl. de ${params.originCity}`,
          destCode: params.destCode,
          destCity: params.destCity,
          destAirport: `Aeropuerto Intl. de ${params.destCity}`,
          departureTime: params.departureTime,
          arrivalTime: params.arrivalTime,
          departureDate: params.date,
          arrivalDate: params.date,
          duration: params.duration,
        },
      ],
  };
}

export function generateMockOffers(params: {
  tripType: 'roundTrip' | 'oneWay' | 'multiCity';
  originCode: string;
  originCity: string;
  destCode: string;
  destCity: string;
  departureDate: string;
  returnDate: string;
}): RichFlightOffer[] {
  const { tripType, originCode, originCity, destCode, destCity, departureDate, returnDate } = params;

  const templates = [
    {
      id: 'off-1',
      airline: 'Satena',
      airlineCode: 'SATENA' as const,
      outFlight: '9R 8701',
      retFlight: '9R 8708',
      outDep: '05:30',
      outArr: '06:40',
      outDur: '1h 10m',
      outMin: 70,
      retDep: '17:00',
      retArr: '18:10',
      retDur: '1h 10m',
      retMin: 70,
      stops: 0,
      totalPriceCOP: 340000,
      carryOn: true,
      checkedBag: false,
      hasDgTaxNote: true,
    },
    {
      id: 'off-2',
      airline: 'Avianca',
      airlineCode: 'AVIANCA' as const,
      outFlight: 'AV 9304',
      retFlight: 'AV 9311',
      outDep: '07:15',
      outArr: '08:25',
      outDur: '1h 10m',
      outMin: 70,
      retDep: '18:30',
      retArr: '19:45',
      retDur: '1h 15m',
      retMin: 75,
      stops: 0,
      totalPriceCOP: 355000,
      carryOn: true,
      checkedBag: true,
      hasDgTaxNote: false,
    },
    {
      id: 'off-3',
      airline: 'LATAM Airlines',
      airlineCode: 'LATAM' as const,
      outFlight: 'LA 4118',
      retFlight: 'LA 4125',
      outDep: '09:00',
      outArr: '10:15',
      outDur: '1h 15m',
      outMin: 75,
      retDep: '20:00',
      retArr: '21:15',
      retDur: '1h 15m',
      retMin: 75,
      stops: 0,
      totalPriceCOP: 385000,
      carryOn: true,
      checkedBag: true,
      hasDgTaxNote: false,
    },
    {
      id: 'off-4',
      airline: 'Wingo',
      airlineCode: 'WINGO' as const,
      outFlight: 'P5 7120',
      retFlight: 'P5 7129',
      outDep: '11:30',
      outArr: '12:50',
      outDur: '1h 20m',
      outMin: 80,
      retDep: '14:00',
      retArr: '15:15',
      retDur: '1h 15m',
      retMin: 75,
      stops: 0,
      totalPriceCOP: 410000,
      carryOn: false,
      checkedBag: false,
      hasDgTaxNote: true,
    },
    {
      id: 'off-5',
      airline: 'JetSmart',
      airlineCode: 'JETSMART' as const,
      outFlight: 'JA 5210',
      retFlight: 'JA 5219',
      outDep: '14:00',
      outArr: '15:20',
      outDur: '1h 20m',
      outMin: 80,
      retDep: '09:30',
      retArr: '10:40',
      retDur: '1h 10m',
      retMin: 70,
      stops: 0,
      totalPriceCOP: 458000,
      carryOn: true,
      checkedBag: false,
      hasDgTaxNote: false,
    },
    {
      id: 'off-6',
      airline: 'Copa Airlines',
      airlineCode: 'COPA' as const,
      outFlight: 'CM 218',
      retFlight: 'CM 223',
      outDep: '14:00',
      outArr: '17:45',
      outDur: '3h 45m',
      outMin: 225,
      retDep: '11:00',
      retArr: '14:30',
      retDur: '3h 30m',
      retMin: 210,
      stops: 1,
      totalPriceCOP: 535000,
      carryOn: true,
      checkedBag: true,
      hasDgTaxNote: false,
    },
  ];

  return templates.map((t) => {
    const basePriceCOP = Math.round(t.totalPriceCOP * 0.72);
    const taxesCOP = Math.round(t.totalPriceCOP * 0.18);
    const qseCOP = Math.round(t.totalPriceCOP * 0.06);
    const insuranceCOP = t.totalPriceCOP - basePriceCOP - taxesCOP - qseCOP;

    const legs: FlightLegGroup[] = [
      buildLeg({
        label: tripType === 'multiCity' ? 'Trayecto 1' : 'Ida',
        airline: t.airline,
        airlineCode: t.airlineCode,
        flightNumber: t.outFlight,
        departureTime: t.outDep,
        arrivalTime: t.outArr,
        originCode,
        originCity,
        destCode,
        destCity,
        duration: t.outDur,
        durationMinutes: t.outMin,
        stops: t.stops,
        date: departureDate,
        carryOn: t.carryOn,
        checkedBag: t.checkedBag,
      }),
    ];

    if (tripType === 'roundTrip') {
      legs.push(
        buildLeg({
          label: 'Vuelta:',
          airline: t.airline,
          airlineCode: t.airlineCode,
          flightNumber: t.retFlight,
          departureTime: t.retDep,
          arrivalTime: t.retArr,
          originCode: destCode,
          originCity: destCity,
          destCode: originCode,
          destCity: originCity,
          duration: t.retDur,
          durationMinutes: t.retMin,
          stops: t.stops,
          date: returnDate,
          carryOn: t.carryOn,
          checkedBag: t.checkedBag,
        })
      );
    } else if (tripType === 'multiCity') {
      legs.push(
        buildLeg({
          label: 'Trayecto 2',
          airline: t.airline,
          airlineCode: t.airlineCode,
          flightNumber: t.retFlight,
          departureTime: t.retDep,
          arrivalTime: t.retArr,
          originCode: destCode,
          originCity: destCity,
          destCode: 'CTG',
          destCity: 'Cartagena',
          duration: t.retDur,
          durationMinutes: t.retMin,
          stops: 0,
          date: returnDate,
          carryOn: t.carryOn,
          checkedBag: t.checkedBag,
        }),
        buildLeg({
          label: 'Trayecto 3',
          airline: t.airline,
          airlineCode: t.airlineCode,
          flightNumber: 'AV 9402',
          departureTime: '19:15',
          arrivalTime: '20:30',
          originCode: 'CTG',
          originCity: 'Cartagena',
          destCode: originCode,
          destCity: originCity,
          duration: '1h 15m',
          durationMinutes: 75,
          stops: 0,
          date: returnDate,
          carryOn: t.carryOn,
          checkedBag: t.checkedBag,
        })
      );
    }

    return {
      id: t.id,
      legs,
      basePriceCOP,
      taxesCOP,
      qseCOP,
      insuranceCOP,
      totalPriceCOP: t.totalPriceCOP,
      cabinClass: 'Economy',
      hasDgTaxNote: t.hasDgTaxNote,
    };
  });
}
