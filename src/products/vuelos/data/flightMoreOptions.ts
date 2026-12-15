import { normalizeSearchText } from './flightLocations';

export const AIRLINE_OPTIONS = [
  'Avianca',
  'LATAM',
  'Copa Airlines',
  'Wingo',
  'JetSMART',
  'SATENA',
  'Clic Air',
  'American Airlines',
  'Delta Air Lines',
  'United Airlines',
  'Air Canada',
  'Aeroméxico',
  'Iberia',
  'Air Europa',
  'Air France',
  'KLM',
  'Lufthansa',
  'Turkish Airlines',
  'Emirates',
] as const;

export const FLIGHT_TIME_SLOTS = [
  { id: 'Sin preferencia', label: 'Sin preferencia', detail: 'Todo el día' },
  { id: 'Madrugada', label: 'Madrugada', detail: '00:00 – 05:59' },
  { id: 'Mañana', label: 'Mañana', detail: '06:00 – 11:59' },
  { id: 'Tarde', label: 'Tarde', detail: '12:00 – 17:59' },
  { id: 'Noche', label: 'Noche', detail: '18:00 – 23:59' },
] as const;

export const FLIGHT_HOURS_24 = Array.from(
  { length: 24 },
  (_, h) => `${String(h).padStart(2, '0')}:00`
);

export const DEFAULT_AIRLINE_FILTER = 'Preferencia aerolínea';

export function formatFlightTimeSummary(pref: string): string {
  const slot = FLIGHT_TIME_SLOTS.find((s) => s.id === pref);
  if (slot) {
    return slot.id === 'Sin preferencia' ? 'Sin preferencia' : `${slot.label} (${slot.detail})`;
  }
  return pref;
}

export function parseSelectedAirlines(airlineFilter: string): string[] {
  if (!airlineFilter || airlineFilter === DEFAULT_AIRLINE_FILTER) return [];
  return airlineFilter
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

export function formatAirlinesSummary(selectedAirlines: string[], compact = false): string {
  if (selectedAirlines.length === 0) return 'Cualquiera';
  if (selectedAirlines.length <= 2) return selectedAirlines.join(', ');
  return compact
    ? `${selectedAirlines.length} seleccionadas`
    : `${selectedAirlines.length} aerolíneas seleccionadas`;
}

export function toggleAirlineSelection(selectedAirlines: string[], airline: string): string {
  const next = selectedAirlines.includes(airline)
    ? selectedAirlines.filter((item) => item !== airline)
    : [...selectedAirlines, airline];
  return next.length > 0 ? next.join(', ') : DEFAULT_AIRLINE_FILTER;
}

export function filterAirlinesByQuery(query: string): string[] {
  const q = normalizeSearchText(query);
  if (!q) return [...AIRLINE_OPTIONS];
  return AIRLINE_OPTIONS.filter((name) => normalizeSearchText(name).includes(q));
}
