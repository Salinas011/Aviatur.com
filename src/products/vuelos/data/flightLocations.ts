import type { FlagCode } from '@shared/components/CountryFlag';

export const FLIGHT_CABIN_OPTIONS = [
  {
    id: 'Económica',
    label: 'Económica',
    description: 'Tarifa estándar con equipaje personal',
  },
  {
    id: 'Premium Economy',
    label: 'Premium Economy',
    description: 'Mayor espacio entre asientos y prioridad',
  },
  {
    id: 'Ejecutiva',
    label: 'Ejecutiva',
    description: 'Asiento cama, equipaje incluido y salas VIP',
  },
] as const;

export type FlightLocationKind = 'city' | 'airport';

export interface FlightLocationOption {
  id: string;
  kind: FlightLocationKind;
  city: string;
  name: string;
  code: string;
  subtitle: string;
  country: string;
  countryCode: FlagCode;
  displayValue: string;
  popular?: boolean;
  searchTerms?: string;
}

export const FLIGHT_CITIES: FlightLocationOption[] = [
  {
    id: 'city-bog',
    kind: 'city',
    city: 'Bogotá',
    name: 'Bogotá',
    code: 'BOG',
    subtitle: 'Todos los aeropuertos · Colombia',
    country: 'Colombia',
    countryCode: 'CO',
    displayValue: 'Bogotá (BOG)',
    popular: true,
    searchTerms: 'el dorado cundinamarca capital',
  },
  {
    id: 'city-mde',
    kind: 'city',
    city: 'Medellín',
    name: 'Medellín',
    code: 'MDE',
    subtitle: 'Todos los aeropuertos · Antioquia, Colombia',
    country: 'Colombia',
    countryCode: 'CO',
    displayValue: 'Medellín (MDE)',
    popular: true,
    searchTerms: 'rionegro antioquia olaya',
  },
  {
    id: 'city-ctg',
    kind: 'city',
    city: 'Cartagena',
    name: 'Cartagena de Indias',
    code: 'CTG',
    subtitle: 'Ciudad y zona turística · Bolívar, Colombia',
    country: 'Colombia',
    countryCode: 'CO',
    displayValue: 'Cartagena (CTG)',
    popular: true,
    searchTerms: 'caribe bolivar baru rafael nunez',
  },
  {
    id: 'city-clo',
    kind: 'city',
    city: 'Cali',
    name: 'Santiago de Cali',
    code: 'CLO',
    subtitle: 'Área metropolitana · Valle del Cauca, Colombia',
    country: 'Colombia',
    countryCode: 'CO',
    displayValue: 'Cali (CLO)',
    popular: true,
    searchTerms: 'valle del cauca palmira',
  },
  {
    id: 'city-smr',
    kind: 'city',
    city: 'Santa Marta',
    name: 'Santa Marta',
    code: 'SMR',
    subtitle: 'Costa Caribe · Magdalena, Colombia',
    country: 'Colombia',
    countryCode: 'CO',
    displayValue: 'Santa Marta (SMR)',
    searchTerms: 'tayrona rodadero magdalena',
  },
  {
    id: 'city-adz',
    kind: 'city',
    city: 'San Andrés',
    name: 'San Andrés Isla',
    code: 'ADZ',
    subtitle: 'Archipiélago · Colombia',
    country: 'Colombia',
    countryCode: 'CO',
    displayValue: 'San Andrés (ADZ)',
    popular: true,
    searchTerms: 'isla providencia caribe',
  },
  {
    id: 'city-baq',
    kind: 'city',
    city: 'Barranquilla',
    name: 'Barranquilla',
    code: 'BAQ',
    subtitle: 'Área metropolitana · Atlántico, Colombia',
    country: 'Colombia',
    countryCode: 'CO',
    displayValue: 'Barranquilla (BAQ)',
    searchTerms: 'atlantico costa',
  },
  {
    id: 'city-pei',
    kind: 'city',
    city: 'Pereira',
    name: 'Pereira',
    code: 'PEI',
    subtitle: 'Eje Cafetero · Risaralda, Colombia',
    country: 'Colombia',
    countryCode: 'CO',
    displayValue: 'Pereira (PEI)',
    searchTerms: 'eje cafetero risaralda matecana',
  },
  {
    id: 'city-mad',
    kind: 'city',
    city: 'Madrid',
    name: 'Madrid',
    code: 'MAD',
    subtitle: 'Comunidad de Madrid · España',
    country: 'España',
    countryCode: 'ES',
    displayValue: 'Madrid (MAD)',
    popular: true,
    searchTerms: 'europa espana barajas',
  },
  {
    id: 'city-mia',
    kind: 'city',
    city: 'Miami',
    name: 'Miami',
    code: 'MIA',
    subtitle: 'Florida · Estados Unidos',
    country: 'Estados Unidos',
    countryCode: 'US',
    displayValue: 'Miami (MIA)',
    popular: true,
    searchTerms: 'usa florida eeuu',
  },
  {
    id: 'city-nyc',
    kind: 'city',
    city: 'Nueva York',
    name: 'Nueva York',
    code: 'NYC',
    subtitle: 'Todos los aeropuertos (JFK, EWR, LGA) · Estados Unidos',
    country: 'Estados Unidos',
    countryCode: 'US',
    displayValue: 'Nueva York (JFK)',
    popular: true,
    searchTerms: 'new york jfk ewr lga manhattan',
  },
  {
    id: 'city-cun',
    kind: 'city',
    city: 'Cancún',
    name: 'Cancún',
    code: 'CUN',
    subtitle: 'Quintana Roo · México',
    country: 'México',
    countryCode: 'MX',
    displayValue: 'Cancún (CUN)',
    popular: true,
    searchTerms: 'riviera maya playa del carmen mexico',
  },
  {
    id: 'city-mex',
    kind: 'city',
    city: 'Ciudad de México',
    name: 'Ciudad de México',
    code: 'MEX',
    subtitle: 'Todos los aeropuertos · México',
    country: 'México',
    countryCode: 'MX',
    displayValue: 'Ciudad de México (MEX)',
    searchTerms: 'cdmx df mexico',
  },
  {
    id: 'city-pty',
    kind: 'city',
    city: 'Ciudad de Panamá',
    name: 'Ciudad de Panamá',
    code: 'PTY',
    subtitle: 'Área metropolitana · Panamá',
    country: 'Panamá',
    countryCode: 'PA',
    displayValue: 'Ciudad de Panamá (PTY)',
    searchTerms: 'panama tocumen',
  },
  {
    id: 'city-puj',
    kind: 'city',
    city: 'Punta Cana',
    name: 'Punta Cana',
    code: 'PUJ',
    subtitle: 'La Altagracia · República Dominicana',
    country: 'República Dominicana',
    countryCode: 'DO',
    displayValue: 'Punta Cana (PUJ)',
    searchTerms: 'republica dominicana bavaro caribe',
  },
  {
    id: 'city-bue',
    kind: 'city',
    city: 'Buenos Aires',
    name: 'Buenos Aires',
    code: 'BUE',
    subtitle: 'Todos los aeropuertos (EZE, AEP) · Argentina',
    country: 'Argentina',
    countryCode: 'AR',
    displayValue: 'Buenos Aires (EZE)',
    searchTerms: 'argentina ezeiza aeroparque',
  },
  {
    id: 'city-lim',
    kind: 'city',
    city: 'Lima',
    name: 'Lima',
    code: 'LIM',
    subtitle: 'Área metropolitana · Perú',
    country: 'Perú',
    countryCode: 'PE',
    displayValue: 'Lima (LIM)',
    searchTerms: 'peru miraflores callao',
  },
  {
    id: 'city-scl',
    kind: 'city',
    city: 'Santiago',
    name: 'Santiago de Chile',
    code: 'SCL',
    subtitle: 'Región Metropolitana · Chile',
    country: 'Chile',
    countryCode: 'CL',
    displayValue: 'Santiago (SCL)',
    searchTerms: 'chile andes',
  },
  {
    id: 'city-uio',
    kind: 'city',
    city: 'Quito',
    name: 'Quito',
    code: 'UIO',
    subtitle: 'Pichincha · Ecuador',
    country: 'Ecuador',
    countryCode: 'EC',
    displayValue: 'Quito (UIO)',
    searchTerms: 'ecuador tababela',
  },
  {
    id: 'city-sao',
    kind: 'city',
    city: 'São Paulo',
    name: 'São Paulo',
    code: 'SAO',
    subtitle: 'Todos los aeropuertos · Brasil',
    country: 'Brasil',
    countryCode: 'BR',
    displayValue: 'São Paulo (GRU)',
    searchTerms: 'sao paulo brasil guarulhos',
  },
  {
    id: 'city-par',
    kind: 'city',
    city: 'París',
    name: 'París',
    code: 'PAR',
    subtitle: 'Todos los aeropuertos · Francia',
    country: 'Francia',
    countryCode: 'FR',
    displayValue: 'París (CDG)',
    searchTerms: 'paris francia europa cdg orly',
  },
  {
    id: 'city-lon',
    kind: 'city',
    city: 'Londres',
    name: 'Londres',
    code: 'LON',
    subtitle: 'Todos los aeropuertos · Reino Unido',
    country: 'Reino Unido',
    countryCode: 'GB',
    displayValue: 'Londres (LHR)',
    searchTerms: 'london reino unido uk inglaterra heathrow',
  },
  {
    id: 'city-yto',
    kind: 'city',
    city: 'Toronto',
    name: 'Toronto',
    code: 'YTO',
    subtitle: 'Ontario · Canadá',
    country: 'Canadá',
    countryCode: 'CA',
    displayValue: 'Toronto (YYZ)',
    searchTerms: 'canada ontario pearson',
  },
  {
    id: 'city-rom',
    kind: 'city',
    city: 'Roma',
    name: 'Roma',
    code: 'ROM',
    subtitle: 'Lacio · Italia',
    country: 'Italia',
    countryCode: 'IT',
    displayValue: 'Roma (FCO)',
    searchTerms: 'italia fiumicino europa',
  },
  {
    id: 'city-fra',
    kind: 'city',
    city: 'Fráncfort',
    name: 'Fráncfort del Meno',
    code: 'FRA',
    subtitle: 'Hesse · Alemania',
    country: 'Alemania',
    countryCode: 'DE',
    displayValue: 'Fráncfort (FRA)',
    searchTerms: 'frankfurt alemania germany europa',
  },
];

export const FLIGHT_AIRPORTS: FlightLocationOption[] = [
  {
    id: 'apt-bog',
    kind: 'airport',
    city: 'Bogotá',
    name: 'Aeropuerto Intl. El Dorado',
    code: 'BOG',
    subtitle: 'Bogotá, Colombia',
    country: 'Colombia',
    countryCode: 'CO',
    displayValue: 'Bogotá (BOG)',
    popular: true,
    searchTerms: 'terminal 1 puente aereo el dorado',
  },
  {
    id: 'apt-mde',
    kind: 'airport',
    city: 'Medellín',
    name: 'Aeropuerto Intl. José María Córdova',
    code: 'MDE',
    subtitle: 'Rionegro / Medellín, Colombia',
    country: 'Colombia',
    countryCode: 'CO',
    displayValue: 'Medellín (MDE)',
    popular: true,
    searchTerms: 'rionegro antioquia',
  },
  {
    id: 'apt-eoh',
    kind: 'airport',
    city: 'Medellín',
    name: 'Aeropuerto Olaya Herrera',
    code: 'EOH',
    subtitle: 'Medellín urbana, Colombia',
    country: 'Colombia',
    countryCode: 'CO',
    displayValue: 'Medellín Olaya (EOH)',
    searchTerms: 'regional antioquia',
  },
  {
    id: 'apt-ctg',
    kind: 'airport',
    city: 'Cartagena',
    name: 'Aeropuerto Intl. Rafael Núñez',
    code: 'CTG',
    subtitle: 'Cartagena, Colombia',
    country: 'Colombia',
    countryCode: 'CO',
    displayValue: 'Cartagena (CTG)',
    popular: true,
    searchTerms: 'crespo bolivar',
  },
  {
    id: 'apt-clo',
    kind: 'airport',
    city: 'Cali',
    name: 'Aeropuerto Intl. Alfonso Bonilla Aragón',
    code: 'CLO',
    subtitle: 'Palmira / Cali, Colombia',
    country: 'Colombia',
    countryCode: 'CO',
    displayValue: 'Cali (CLO)',
    searchTerms: 'palmaseca valle',
  },
  {
    id: 'apt-smr',
    kind: 'airport',
    city: 'Santa Marta',
    name: 'Aeropuerto Intl. Simón Bolívar',
    code: 'SMR',
    subtitle: 'Santa Marta, Colombia',
    country: 'Colombia',
    countryCode: 'CO',
    displayValue: 'Santa Marta (SMR)',
  },
  {
    id: 'apt-adz',
    kind: 'airport',
    city: 'San Andrés',
    name: 'Aeropuerto Intl. Gustavo Rojas Pinilla',
    code: 'ADZ',
    subtitle: 'San Andrés Isla, Colombia',
    country: 'Colombia',
    countryCode: 'CO',
    displayValue: 'San Andrés (ADZ)',
  },
  {
    id: 'apt-mad',
    kind: 'airport',
    city: 'Madrid',
    name: 'Aeropuerto Adolfo Suárez Madrid-Barajas',
    code: 'MAD',
    subtitle: 'Madrid, España',
    country: 'España',
    countryCode: 'ES',
    displayValue: 'Madrid (MAD)',
    popular: true,
  },
  {
    id: 'apt-mia',
    kind: 'airport',
    city: 'Miami',
    name: 'Aeropuerto Intl. de Miami',
    code: 'MIA',
    subtitle: 'Miami, Estados Unidos',
    country: 'Estados Unidos',
    countryCode: 'US',
    displayValue: 'Miami (MIA)',
    popular: true,
  },
  {
    id: 'apt-jfk',
    kind: 'airport',
    city: 'Nueva York',
    name: 'Aeropuerto Intl. John F. Kennedy',
    code: 'JFK',
    subtitle: 'Queens / Nueva York, Estados Unidos',
    country: 'Estados Unidos',
    countryCode: 'US',
    displayValue: 'Nueva York (JFK)',
    popular: true,
    searchTerms: 'new york',
  },
  {
    id: 'apt-ewr',
    kind: 'airport',
    city: 'Nueva York',
    name: 'Aeropuerto Intl. Libertad de Newark',
    code: 'EWR',
    subtitle: 'Newark / Nueva York, Estados Unidos',
    country: 'Estados Unidos',
    countryCode: 'US',
    displayValue: 'Newark / Nueva York (EWR)',
    searchTerms: 'new york nueva jersey',
  },
  {
    id: 'apt-cun',
    kind: 'airport',
    city: 'Cancún',
    name: 'Aeropuerto Intl. de Cancún',
    code: 'CUN',
    subtitle: 'Cancún, México',
    country: 'México',
    countryCode: 'MX',
    displayValue: 'Cancún (CUN)',
  },
  {
    id: 'apt-mex',
    kind: 'airport',
    city: 'Ciudad de México',
    name: 'Aeropuerto Intl. Benito Juárez',
    code: 'MEX',
    subtitle: 'Ciudad de México, México',
    country: 'México',
    countryCode: 'MX',
    displayValue: 'Ciudad de México (MEX)',
  },
  {
    id: 'apt-pty',
    kind: 'airport',
    city: 'Ciudad de Panamá',
    name: 'Aeropuerto Intl. de Tocumen',
    code: 'PTY',
    subtitle: 'Ciudad de Panamá, Panamá',
    country: 'Panamá',
    countryCode: 'PA',
    displayValue: 'Ciudad de Panamá (PTY)',
  },
  {
    id: 'apt-puj',
    kind: 'airport',
    city: 'Punta Cana',
    name: 'Aeropuerto Intl. de Punta Cana',
    code: 'PUJ',
    subtitle: 'Punta Cana, República Dominicana',
    country: 'República Dominicana',
    countryCode: 'DO',
    displayValue: 'Punta Cana (PUJ)',
  },
  {
    id: 'apt-eze',
    kind: 'airport',
    city: 'Buenos Aires',
    name: 'Aeropuerto Intl. Ministro Pistarini (Ezeiza)',
    code: 'EZE',
    subtitle: 'Buenos Aires, Argentina',
    country: 'Argentina',
    countryCode: 'AR',
    displayValue: 'Buenos Aires (EZE)',
  },
  {
    id: 'apt-aep',
    kind: 'airport',
    city: 'Buenos Aires',
    name: 'Aeroparque Intl. Jorge Newbery',
    code: 'AEP',
    subtitle: 'Buenos Aires centro, Argentina',
    country: 'Argentina',
    countryCode: 'AR',
    displayValue: 'Buenos Aires Aeroparque (AEP)',
  },
  {
    id: 'apt-lim',
    kind: 'airport',
    city: 'Lima',
    name: 'Aeropuerto Intl. Jorge Chávez',
    code: 'LIM',
    subtitle: 'Callao / Lima, Perú',
    country: 'Perú',
    countryCode: 'PE',
    displayValue: 'Lima (LIM)',
  },
  {
    id: 'apt-scl',
    kind: 'airport',
    city: 'Santiago',
    name: 'Aeropuerto Intl. Arturo Merino Benítez',
    code: 'SCL',
    subtitle: 'Santiago, Chile',
    country: 'Chile',
    countryCode: 'CL',
    displayValue: 'Santiago (SCL)',
  },
  {
    id: 'apt-uio',
    kind: 'airport',
    city: 'Quito',
    name: 'Aeropuerto Intl. Mariscal Sucre',
    code: 'UIO',
    subtitle: 'Quito, Ecuador',
    country: 'Ecuador',
    countryCode: 'EC',
    displayValue: 'Quito (UIO)',
  },
  {
    id: 'apt-gru',
    kind: 'airport',
    city: 'São Paulo',
    name: 'Aeropuerto Intl. de São Paulo-Guarulhos',
    code: 'GRU',
    subtitle: 'São Paulo, Brasil',
    country: 'Brasil',
    countryCode: 'BR',
    displayValue: 'São Paulo (GRU)',
  },
  {
    id: 'apt-cdg',
    kind: 'airport',
    city: 'París',
    name: 'Aeropuerto de París-Charles de Gaulle',
    code: 'CDG',
    subtitle: 'París, Francia',
    country: 'Francia',
    countryCode: 'FR',
    displayValue: 'París (CDG)',
  },
  {
    id: 'apt-lhr',
    kind: 'airport',
    city: 'Londres',
    name: 'Aeropuerto de Londres-Heathrow',
    code: 'LHR',
    subtitle: 'Londres, Reino Unido',
    country: 'Reino Unido',
    countryCode: 'GB',
    displayValue: 'Londres (LHR)',
  },
  {
    id: 'apt-yyz',
    kind: 'airport',
    city: 'Toronto',
    name: 'Aeropuerto Intl. Toronto Pearson',
    code: 'YYZ',
    subtitle: 'Toronto, Canadá',
    country: 'Canadá',
    countryCode: 'CA',
    displayValue: 'Toronto (YYZ)',
  },
  {
    id: 'apt-fco',
    kind: 'airport',
    city: 'Roma',
    name: 'Aeropuerto de Roma-Fiumicino',
    code: 'FCO',
    subtitle: 'Roma, Italia',
    country: 'Italia',
    countryCode: 'IT',
    displayValue: 'Roma (FCO)',
  },
  {
    id: 'apt-fra',
    kind: 'airport',
    city: 'Fráncfort',
    name: 'Aeropuerto de Fráncfort del Meno',
    code: 'FRA',
    subtitle: 'Fráncfort, Alemania',
    country: 'Alemania',
    countryCode: 'DE',
    displayValue: 'Fráncfort (FRA)',
  },
];

export const normalizeSearchText = (value: string): string =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();

export const MIN_AUTOCOMPLETE_CHARS = 3;

/**
 * Busca destinos para el autocompletado de vuelos:
 * - Consulta vacía: muestra únicamente destinos populares (sin aeropuertos).
 * - Menos de 3 caracteres: no devuelve resultados hasta alcanzar el mínimo.
 * - 3+ caracteres: devuelve destinos coincidentes por ciudad, país, término o IATA.
 */
export function searchFlightLocations(rawQuery: string): {
  destinations: FlightLocationOption[];
  airports: FlightLocationOption[];
  isDefaultSuggestions: boolean;
  requiresMoreChars: boolean;
  trimmedLength: number;
} {
  const cleaned = normalizeSearchText(rawQuery.replace(/[()]/g, ' '));
  if (!cleaned) {
    return {
      destinations: FLIGHT_CITIES.filter((c) => c.popular).slice(0, 7),
      airports: [],
      isDefaultSuggestions: true,
      requiresMoreChars: false,
      trimmedLength: 0,
    };
  }

  if (cleaned.length < MIN_AUTOCOMPLETE_CHARS) {
    return {
      destinations: [],
      airports: [],
      isDefaultSuggestions: false,
      requiresMoreChars: true,
      trimmedLength: cleaned.length,
    };
  }

  const tokens = cleaned.split(/\s+/).filter(Boolean);
  const matchesTokens = (item: FlightLocationOption) => {
    const haystack = normalizeSearchText(
      `${item.city} ${item.name} ${item.code} ${item.country} ${item.subtitle} ${item.searchTerms ?? ''}`
    );
    return tokens.every((token) => haystack.includes(token));
  };

  return {
    destinations: FLIGHT_CITIES.filter(matchesTokens),
    airports: FLIGHT_AIRPORTS.filter(matchesTokens),
    isDefaultSuggestions: false,
    requiresMoreChars: false,
    trimmedLength: cleaned.length,
  };
}

export function findFlightLocationFlag(displayOrQuery: string): FlagCode | null {
  const norm = normalizeSearchText(displayOrQuery);
  if (!norm) return null;
  const exact = [...FLIGHT_CITIES, ...FLIGHT_AIRPORTS].find(
    (loc) =>
      normalizeSearchText(loc.displayValue) === norm ||
      normalizeSearchText(loc.city) === norm ||
      normalizeSearchText(loc.code) === norm
  );
  if (exact) return exact.countryCode;
  const codeMatch = displayOrQuery.match(/\(([A-Z]{3})\)/i);
  if (codeMatch) {
    const byCode = [...FLIGHT_CITIES, ...FLIGHT_AIRPORTS].find(
      (loc) => loc.code.toUpperCase() === codeMatch[1].toUpperCase()
    );
    if (byCode) return byCode.countryCode;
  }
  return null;
}

export function resolveFlightCityKey(displayOrQuery: string): string {
  const norm = normalizeSearchText(displayOrQuery);
  if (!norm) return '';

  const allLocations = [...FLIGHT_CITIES, ...FLIGHT_AIRPORTS];
  const exact = allLocations.find(
    (loc) =>
      normalizeSearchText(loc.displayValue) === norm ||
      normalizeSearchText(loc.name) === norm ||
      normalizeSearchText(loc.city) === norm ||
      normalizeSearchText(loc.code) === norm
  );
  if (exact) return normalizeSearchText(exact.city);

  const codeMatch = displayOrQuery.match(/\(([A-Z]{3})\)/i);
  if (codeMatch) {
    const byCode = allLocations.find(
      (loc) => loc.code.toUpperCase() === codeMatch[1].toUpperCase()
    );
    if (byCode) return normalizeSearchText(byCode.city);
  }

  return normalizeSearchText(displayOrQuery.replace(/\([A-Z]{3}\)/gi, ' ').trim()) || norm;
}

export function isSameFlightCity(originValue: string, destValue: string): boolean {
  const cityA = resolveFlightCityKey(originValue);
  const cityB = resolveFlightCityKey(destValue);
  return Boolean(cityA && cityB && cityA === cityB);
}
