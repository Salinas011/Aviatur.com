import type { SearchVertical } from '@shared/types';

export interface FlightLayover {
  airportCode: string;
  city: string;
  duration: string;
}

export interface FlightSubLeg {
  legLabel?: string;
  originCode: string;
  originCity: string;
  originAirport?: string;
  destCode: string;
  destCity: string;
  destAirport?: string;
  departureTime: string;
  arrivalTime: string;
  duration: string;
  airline: string;
  flightNumber: string;
  serviceCode?: string;
  aircraft?: string;
  cabinClass?: string;
  baggage?: string;
}

export interface FlightFarePolicy {
  passengerType: string;
  changes: string;
  refunds: string;
}

export interface FlightLeg {
  originCode: string;
  originCity: string;
  originAirport?: string;
  destCode: string;
  destCity: string;
  destAirport?: string;
  departureTime: string;
  departureDate?: string;
  arrivalTime: string;
  arrivalDate?: string;
  duration: string;
  airline: string;
  flightNumber: string;
  serviceCode?: string;
  aircraft?: string;
  cabinClass?: string;
  fareName?: string;
  fareBenefits?: string[];
  policies?: FlightFarePolicy[];
  stopsText: string;
  baggage?: string;
  layovers?: FlightLayover[];
  subLegs?: FlightSubLeg[];
}

export interface ItineraryInfo extends FlightLeg {
  returnLeg?: FlightLeg;
  legs?: FlightLeg[];
}

export interface FlightSearchQuery {
  vertical: SearchVertical;
  tripType: 'roundTrip' | 'oneWay' | 'multiCity';
  origin: string;
  destination: string;
  departureDate: string;
  returnDate: string;
  passengersCount: number;
  adults?: number;
  children?: number;
  infants?: number;
  cabinClass: string;
  stopsFilter?: string;
  baggageFilter?: string;
  airlineFilter?: string;
  departureTimePref?: string;
  returnTimePref?: string;
  negotiatedFares?: boolean;
  withoutTaxes?: boolean;
}

export interface FlightOffer {
  id: string;
  airline: string;
  flightNumber: string;
  originCode: string;
  originCity: string;
  destCode: string;
  destCity: string;
  departureTime: string;
  departureDate?: string;
  arrivalTime: string;
  arrivalDate?: string;
  duration: string;
  stops: number;
  stopsText: string;
  basePriceCOP: number;
  fareTier: 'Basic' | 'Classic' | 'Flex';
}

export type AirlineCode = 'SATENA' | 'AVIANCA' | 'WINGO' | 'LATAM' | 'JETSMART' | 'COPA';

export interface BaggageAllowance {
  personalItem: boolean;
  carryOn: boolean;
  checkedBag: boolean;
  personalItemText: string;
  carryOnText: string;
  checkedBagText: string;
}

export interface FlightSegmentDetail {
  airline: string;
  airlineCode: AirlineCode;
  flightNumber: string;
  aircraft: string;
  originCode: string;
  originCity: string;
  originAirport: string;
  destCode: string;
  destCity: string;
  destAirport: string;
  departureTime: string;
  arrivalTime: string;
  departureDate: string;
  arrivalDate: string;
  duration: string;
  nextDayArrival?: boolean;
  layoverAfter?: {
    city: string;
    airportCode: string;
    airportName: string;
    duration: string;
    airportChange?: boolean;
  };
}

export interface FlightLegGroup {
  label: string; // 'Ida', 'Vuelta:', 'Trayecto 1', etc.
  airline: string;
  airlineCode: AirlineCode;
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
  stopsText: string; // 'Directo', '1 escala', '2 escalas'
  baggage: BaggageAllowance;
  segments: FlightSegmentDetail[];
}

export interface FareOption {
  id: 'Basic' | 'Classic' | 'Flex';
  name: string;
  subtitle: string;
  multiplier: number;
  recommended?: boolean;
  features: {
    label: string;
    included: boolean;
    detail?: string;
  }[];
}

export interface RichFlightOffer {
  id: string;
  legs: FlightLegGroup[];
  basePriceCOP: number;
  taxesCOP: number;
  qseCOP: number;
  insuranceCOP: number;
  totalPriceCOP: number;
  cabinClass: 'Economy' | 'Premium Economy' | 'Business';
  hasDgTaxNote?: boolean;
  isCombinedAirlines?: boolean;
}
