export { vuelosProduct } from './meta';
export { vuelosMockReservations } from './data/mockReservations';
export { generateMockOffers, FARE_OPTIONS } from './data/mockOffers';
export { FlightSearch } from './components/FlightSearch';
export { SearchResultsView } from './components/SearchResultsView';
export { CheckoutView } from './components/CheckoutView';
export { FlightItinerarySection } from './components/itinerary/FlightItinerarySection';
export { AirlineBadge } from './components/itinerary/AirlineBadge';
export { CondicionesTarifa } from './components/itinerary/CondicionesTarifa';
export { InfoEquipaje } from './components/itinerary/InfoEquipaje';
export { SeccionServicios } from './components/itinerary/SeccionServicios';
export {
  BaggageGroup,
  ItineraryFlightFooter,
  LayoverSegmentCard,
  TarifaNoDisponible,
} from './components/itinerary/FlightItineraryMolecules';
export { parseBaggageItems, formatInlineBaggage, type BaggageItem } from './utils/itineraryUtils';
export * from './types';
