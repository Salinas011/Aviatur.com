import type {
  FlightFarePolicy,
  FlightLayover,
  FlightLeg,
  FlightOffer,
  FlightSearchQuery,
  FlightSubLeg,
  ItineraryInfo,
} from '@products/vuelos/types';
import type { HotelRoomDetail } from '@products/hoteles/types';
import type { AssistanceVoucher } from '@products/asistencia/types';

export type {
  FlightFarePolicy,
  FlightLayover,
  FlightLeg,
  FlightOffer,
  FlightSearchQuery,
  FlightSubLeg,
  ItineraryInfo,
  HotelRoomDetail,
  AssistanceVoucher,
};

export type DocType = 'C.C' | 'C.E' | 'PASAPORTE' | 'T.I' | 'NIT';
export type Gender = 'Masculino' | 'Femenino' | 'Otro';
export type CurrencyCode = 'COP' | 'USD' | 'EUR';
export type SearchVertical =
  | 'Vuelos'
  | 'Hoteles'
  | 'Vuelo + hotel'
  | 'Paquetes'
  | 'Cruceros'
  | 'Autos'
  | 'Parques'
  | 'Asistencia';

export interface User {
  id: string;
  name: string;
  lastName: string;
  email: string;
  phone: string;
  docType: DocType;
  docNumber: string;
  birthDate: string;
  gender: Gender;
  address: string;
  country: string;
  city: string;
  receiveEmailPromo: boolean;
  receiveSmsPromo: boolean;
}

export interface BillingInfo {
  id: string;
  docType: DocType;
  docNumber: string;
  firstName: string;
  lastName: string;
  businessName?: string;
  email: string;
  address: string;
  country: string;
  city: string;
  phone: string;
  isDefault?: boolean;
}

export type ReservationStatus = 'Aprobada' | 'Pendiente' | 'Cancelada';
export type ReservationCategory =
  | 'Vuelo'
  | 'Vuelo + Hotel'
  | 'Arme su plan'
  | 'Paquete'
  | 'Crucero'
  | 'Hotel'
  | 'Actividad'
  | 'Parque'
  | 'Auto'
  | 'Asistencia'
  | 'Tarjeta regalo'
  | 'Tren';

export interface TripDetails {
  dateSummary: string;
  providerSummary: string;
  locationSummary?: string;
  buyerName?: string;
  checkIn?: string;
  checkOut?: string;
  roomSummary?: string;
  cabinSummary?: string;
  cruisePorts?: string;
  pickupDetails?: string;
  dropoffDetails?: string;
  includedItems?: string;
  importantNotes?: string;
  redemptionInfo?: string;
}

export type PaymentMethodType =
  | 'Tarjeta'
  | 'Efectivo'
  | 'Tarjeta regalo'
  | 'Cotización';
export type PaymentStatus = 'Confirmada' | 'Pendiente' | 'Rechazada';

export interface ReservationPaymentInfo {
  concept?: string;
  method?: PaymentMethodType;
  status: PaymentStatus;
  cardBrand?: CardBrand;
  last4?: string;
  installments?: number;
  transactionDate?: string;
  authorizationCode?: string;
  reason?: string;
  notes?: string;
}

export interface Reservation {
  id: string;
  monthGroup: string;
  isUpcoming: boolean;
  category: ReservationCategory;
  typeLabel: string;
  status: ReservationStatus;
  purchaseDate: string;
  issueDate?: string;
  reference: string;
  roomLocators?: string;
  roomDetails?: HotelRoomDetail[];
  description: string;
  routeTitle: string;
  receiptNumber: string;
  reason: string;
  baseFare: number;
  airportTax: number;
  otherTaxes: number;
  totalWithoutAdminFee: number;
  adminFeeBase?: number;
  adminFeeTax?: number;
  totalFare: number;
  currency: string;
  tripDetails?: TripDetails;
  itinerary?: ItineraryInfo;
  assignedPassengers?: string[];
  assistanceVouchers?: AssistanceVoucher[];
  paymentInfo?: ReservationPaymentInfo;
  paymentTransactions?: ReservationPaymentInfo[];
}

export type CardBrand = 'VISA' | 'MASTERCARD' | 'AMEX' | 'AMERICAN EXPRESS' | 'DINERS CLUB';

export interface PaymentCard {
  id: string;
  docType: DocType;
  docNumber: string;
  firstName: string;
  lastName: string;
  last4: string;
  expiry: string;
  brand: CardBrand;
  isDefault?: boolean;
}

export interface Passenger {
  id: string;
  docType: DocType;
  docNumber: string;
  firstName: string;
  lastName: string;
  birthDate: string;
  gender: Gender | '';
  nationality: string;
  passportExpiry: string;
  frequentFlyerProgram?: string;
  frequentFlyerNumber?: string;
  isOwner?: boolean;
}

export type RoutePath =
  | 'home'
  | 'agencia'
  | 'resultados'
  | 'checkout'
  | 'hoteles/disponibilidad'
  | 'hoteles/room-list'
  | 'hoteles/checkout'
  | 'dashboard/mi-cuenta'
  | 'dashboard/mis-reservas'
  | 'dashboard/facturacion'
  | 'dashboard/mis-tarjetas'
  | 'dashboard/mis-pasajeros';

export interface ToastNotification {
  id: string;
  type: 'success' | 'error' | 'info';
  title: string;
  message: string;
}
