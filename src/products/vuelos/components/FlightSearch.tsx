import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '@aviatur/context/AppContext';
import { Button } from '@shared/components/Button';
import {
  ArrowLeftRight,
  Calendar,
  Clock,
  User,
  Armchair,
  ChevronDown,
  Plane,
  Briefcase,
  Sparkles,
  MapPin,
  Plus,
  Minus,
} from 'lucide-react';

const AIRPORTS = [
  { city: 'Bogotá', code: 'BOG', airport: 'El Dorado Intl.', country: 'Colombia' },
  { city: 'Medellín', code: 'MDE', airport: 'José María Córdova', country: 'Colombia' },
  { city: 'Cartagena', code: 'CTG', airport: 'Rafael Núñez', country: 'Colombia' },
  { city: 'Cali', code: 'CLO', airport: 'Alfonso Bonilla Aragón', country: 'Colombia' },
  { city: 'Santa Marta', code: 'SMR', airport: 'Simón Bolívar', country: 'Colombia' },
  { city: 'San Andrés', code: 'ADZ', airport: 'Gustavo Rojas Pinilla', country: 'Colombia' },
  { city: 'Miami', code: 'MIA', airport: 'Miami Intl.', country: 'Estados Unidos' },
  { city: 'Nueva York', code: 'JFK', airport: 'John F. Kennedy', country: 'Estados Unidos' },
  { city: 'Madrid', code: 'MAD', airport: 'Adolfo Suárez Barajas', country: 'España' },
  { city: 'Cancún', code: 'CUN', airport: 'Cancún Intl.', country: 'México' },
];

export const FlightSearch: React.FC = () => {
  const { activeVertical, performSearch, recentSearches } = useApp();

  const [tripType, setTripType] = useState<'roundTrip' | 'oneWay' | 'multiCity'>('roundTrip');
  const [origin, setOrigin] = useState('');
  const [destination, setDestination] = useState('');
  const [departureDate, setDepartureDate] = useState('2026-12-10');
  const [returnDate, setReturnDate] = useState('2026-12-15');
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [infants, setInfants] = useState(0);
  const [cabinClass, setCabinClass] = useState('Tipo de cabina');
  const [stopsFilter, setStopsFilter] = useState('Escalas');
  const [baggageFilter, setBaggageFilter] = useState('Equipaje');
  const [airlineFilter, setAirlineFilter] = useState('Preferencia aerolínea');

  const [openPopover, setOpenPopover] = useState<
    null | 'origin' | 'destination' | 'dates' | 'passengers'
  >(null);

  const containerRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpenPopover(null);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenPopover(null);
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const totalPassengers = adults + children + infants;

  const formatShortDate = (iso: string) => {
    if (!iso) return 'Seleccionar';
    const [y, m, d] = iso.split('-').map(Number);
    const months = ['Ene.', 'Feb.', 'Mar.', 'Abr.', 'May.', 'Jun.', 'Jul.', 'Ago.', 'Sep.', 'Oct.', 'Nov.', 'Dic.'];
    return `${d} ${months[(m - 1) % 12]} ${String(y).slice(2)}`;
  };

  const filterAirports = (query: string) => {
    const q = query.trim().toLowerCase();
    if (!q) return AIRPORTS.slice(0, 6);
    return AIRPORTS.filter(
      (a) =>
        a.city.toLowerCase().includes(q) ||
        a.code.toLowerCase().includes(q) ||
        a.country.toLowerCase().includes(q)
    );
  };

  const handleSwap = () => {
    const temp = origin;
    setOrigin(destination);
    setDestination(temp);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setOpenPopover(null);
    performSearch({
      vertical: activeVertical,
      tripType,
      origin: origin || 'Bogotá (BOG)',
      destination: destination || 'Cartagena (CTG)',
      departureDate,
      returnDate,
      passengersCount: totalPassengers,
      cabinClass: cabinClass === 'Tipo de cabina' ? 'Económica' : cabinClass,
      stopsFilter: stopsFilter !== 'Escalas' ? stopsFilter : undefined,
      baggageFilter: baggageFilter !== 'Equipaje' ? baggageFilter : undefined,
      airlineFilter: airlineFilter !== 'Preferencia aerolínea' ? airlineFilter : undefined,
    });
  };

  return (
    <div className="w-full max-w-[1280px] mx-auto px-4 sm:px-8 relative z-20">
      <form
        ref={containerRef}
        onSubmit={handleSearch}
        className="bg-white rounded-2xl border border-[#EBEBEB] p-6 md:px-7 md:py-6 space-y-4"
      >
        {/* Row 1: Trip Type Radios or Vertical Subtitle */}
        {activeVertical === 'Hoteles' || activeVertical === 'Autos' ? (
          <div className="py-1 text-xs font-bold text-[#042A44]">
            {activeVertical === 'Hoteles'
              ? 'Encuentra hoteles y resorts con tarifa garantizada'
              : 'Alquila tu vehículo en aeropuertos y ciudades principales'}
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-5 py-1">
            {[
              { id: 'roundTrip', label: 'Ida y vuelta' },
              { id: 'oneWay', label: 'Solo ida' },
              { id: 'multiCity', label: 'Multidestino' },
            ].map((opt) => (
              <label key={opt.id} className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="tripType"
                  checked={tripType === opt.id}
                  onChange={() => setTripType(opt.id as 'roundTrip' | 'oneWay' | 'multiCity')}
                  className="w-4 h-4 accent-[#005CB9] cursor-pointer"
                />
                <span
                  className={`text-xs ${
                    tripType === opt.id ? 'font-bold text-[#042A44]' : 'text-[#5A5A5A]'
                  }`}
                >
                  {opt.label}
                </span>
              </label>
            ))}
          </div>
        )}

        {/* Row 2: Main Horizontal Search Inputs + Green Buscar Button */}
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center gap-3">
          {/* Origin & Destination Combined Box */}
          <div className="flex-1 lg:flex-[1.5] relative border border-gray-300 rounded-xl h-20 lg:h-[112px] grid grid-cols-2 items-center bg-white focus-within:border-[#005CB9] transition-colors">
            {/* Origin */}
            <div className="relative px-4 sm:px-6 flex items-center justify-center border-r border-[#EBEBEB] h-full">
              <input
                type="text"
                aria-label="Ciudad o aeropuerto de origen"
                value={origin}
                onFocus={() => setOpenPopover('origin')}
                onChange={(e) => {
                  setOrigin(e.target.value);
                  setOpenPopover('origin');
                }}
                placeholder="Origen"
                className="w-full text-center text-xl sm:text-2xl font-normal text-[#042A44] placeholder-[#64748B] bg-transparent focus:outline-hidden truncate"
              />

              {openPopover === 'origin' && (
                <div className="absolute left-0 top-[calc(100%+8px)] w-72 bg-white rounded-2xl shadow-[0px_4px_20px_rgba(0,0,0,0.12)] border border-gray-100 py-2 z-40 animate-scale-in">
                  <p className="px-4 py-1.5 text-[10px] font-bold uppercase tracking-wider text-[#5A5A5A]">
                    Ciudades y aeropuertos
                  </p>
                  {filterAirports(origin).map((a) => (
                    <button
                      key={a.code}
                      type="button"
                      onClick={() => {
                        setOrigin(`${a.city} (${a.code})`);
                        setOpenPopover('destination');
                      }}
                      className="w-full px-4 py-2 flex items-center justify-between hover:bg-[#F8FAFC] text-left cursor-pointer transition-colors"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <MapPin className="w-3.5 h-3.5 text-[#005CB9] shrink-0" />
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-[#042A44] truncate">{a.city}</p>
                          <p className="text-[10px] text-[#5A5A5A] truncate">{a.airport}</p>
                        </div>
                      </div>
                      <span className="text-[11px] font-bold text-[#005CB9] bg-blue-50 px-2 py-0.5 rounded-md">
                        {a.code}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={handleSwap}
              aria-label="Intercambiar ciudad de origen y destino"
              className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white border border-gray-200 shadow-sm flex items-center justify-center text-[#042A44] hover:bg-gray-50 hover:scale-105 transition-all cursor-pointer z-10"
              title="Intercambiar origen y destino"
            >
              <ArrowLeftRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>

            {/* Destination */}
            <div className="relative px-4 sm:px-6 flex items-center justify-center h-full">
              <input
                type="text"
                aria-label="Ciudad o aeropuerto de destino"
                value={destination}
                onFocus={() => setOpenPopover('destination')}
                onChange={(e) => {
                  setDestination(e.target.value);
                  setOpenPopover('destination');
                }}
                placeholder="Destino"
                className="w-full text-center text-xl sm:text-2xl font-normal text-[#042A44] placeholder-[#64748B] bg-transparent focus:outline-hidden truncate"
              />

              {openPopover === 'destination' && (
                <div className="absolute right-0 top-[calc(100%+8px)] w-72 bg-white rounded-2xl shadow-[0px_4px_20px_rgba(0,0,0,0.12)] border border-gray-100 py-2 z-40 animate-scale-in">
                  <p className="px-4 py-1.5 text-[10px] font-bold uppercase tracking-wider text-[#5A5A5A]">
                    Destinos sugeridos
                  </p>
                  {filterAirports(destination).map((a) => (
                    <button
                      key={a.code}
                      type="button"
                      onClick={() => {
                        setDestination(`${a.city} (${a.code})`);
                        setOpenPopover(null);
                      }}
                      className="w-full px-4 py-2 flex items-center justify-between hover:bg-[#F8FAFC] text-left cursor-pointer transition-colors"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <MapPin className="w-3.5 h-3.5 text-[#005CB9] shrink-0" />
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-[#042A44] truncate">{a.city}</p>
                          <p className="text-[10px] text-[#5A5A5A] truncate">{a.airport}</p>
                        </div>
                      </div>
                      <span className="text-[11px] font-bold text-[#005CB9] bg-blue-50 px-2 py-0.5 rounded-md">
                        {a.code}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Fechas y horarios */}
          <div className="flex-1 relative border border-gray-300 rounded-xl lg:h-[112px] px-4 py-2.5 flex flex-col justify-between bg-white focus-within:border-[#005CB9] transition-colors">
            <span className="absolute -top-2.5 left-3 bg-white px-1 text-xs font-medium text-[#5A5A5A]">
              Fechas y horarios
            </span>

            {/* Top row: Dates */}
            <div className="grid grid-cols-2 gap-2 items-center py-1.5 border-b border-[#EBEBEB]">
              <button
                type="button"
                aria-expanded={openPopover === 'dates'}
                aria-haspopup="dialog"
                aria-label={`Fecha de ida: ${formatShortDate(departureDate)}`}
                onClick={() => setOpenPopover(openPopover === 'dates' ? null : 'dates')}
                className="flex items-center gap-1.5 min-h-[2rem] text-xs font-medium text-[#042A44] truncate cursor-pointer hover:text-[#005CB9]"
              >
                <Calendar className="w-4 h-4 text-[#042A44] shrink-0" aria-hidden="true" />
                <span>{formatShortDate(departureDate)}</span>
              </button>

              <button
                type="button"
                disabled={tripType === 'oneWay'}
                aria-expanded={openPopover === 'dates'}
                aria-haspopup="dialog"
                aria-label={`Fecha de regreso: ${tripType === 'oneWay' ? 'Solo ida' : formatShortDate(returnDate)}`}
                onClick={() => setOpenPopover(openPopover === 'dates' ? null : 'dates')}
                className={`flex items-center gap-1.5 min-h-[2rem] text-xs font-medium text-[#042A44] truncate cursor-pointer hover:text-[#005CB9] ${tripType === 'oneWay' ? 'opacity-50 cursor-not-allowed' : ''
                  }`}
              >
                <Calendar className="w-4 h-4 text-[#042A44] shrink-0" aria-hidden="true" />
                <span>{tripType === 'oneWay' ? 'Solo ida' : formatShortDate(returnDate)}</span>
              </button>
            </div>

            {/* Bottom row: Time preferences */}
            <div className="grid grid-cols-2 gap-2 items-center py-2">
              <div className="flex items-center gap-1.5 text-xs text-[#5A5A5A] truncate">
                <Clock className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="truncate">Sin preferencia</span>
              </div>
              <div className="flex items-center gap-1.5 text-xs text-[#5A5A5A] truncate">
                <Clock className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="truncate">Sin preferencia</span>
              </div>
            </div>

            {openPopover === 'dates' && (
              <div className="absolute left-0 top-[calc(100%+8px)] w-80 bg-white rounded-2xl shadow-[0px_4px_20px_rgba(0,0,0,0.12)] border border-gray-100 p-4 z-40 space-y-3 animate-scale-in">
                <p className="text-xs font-bold text-[#042A44]">Seleccionar fechas de viaje</p>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] text-[#5A5A5A] mb-1">Fecha de ida</label>
                    <input
                      type="date"
                      value={departureDate}
                      onChange={(e) => setDepartureDate(e.target.value)}
                      className="w-full px-2.5 py-2 border border-[#D9D9D9] rounded-lg text-xs text-[#042A44] focus:outline-hidden focus:border-[#005CB9]"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-[#5A5A5A] mb-1">Fecha de regreso</label>
                    <input
                      type="date"
                      disabled={tripType === 'oneWay'}
                      min={departureDate}
                      value={returnDate}
                      onChange={(e) => setReturnDate(e.target.value)}
                      className="w-full px-2.5 py-2 border border-[#D9D9D9] rounded-lg text-xs text-[#042A44] focus:outline-hidden focus:border-[#005CB9] disabled:opacity-50"
                    />
                  </div>
                </div>
                <div className="flex justify-end">
                  <Button type="button" variant="primary" size="xs" onClick={() => setOpenPopover(null)}>
                    Aplicar
                  </Button>
                </div>
              </div>
            )}
          </div>

          {/* Pasajeros y cabina */}
          <div className="flex-1 relative border border-gray-300 rounded-xl lg:h-[112px] px-4 py-2.5 flex flex-col justify-between bg-white focus-within:border-[#005CB9] transition-colors">
            <span className="absolute -top-2.5 left-3 bg-white px-1 text-xs font-medium text-[#5A5A5A]">
              Pasajeros y cabina
            </span>

            {/* Top row: Passengers trigger */}
            <button
              type="button"
              aria-expanded={openPopover === 'passengers'}
              aria-haspopup="dialog"
              aria-label={`Pasajeros seleccionados: ${totalPassengers}`}
              onClick={() => setOpenPopover(openPopover === 'passengers' ? null : 'passengers')}
              className="flex items-center justify-between py-1.5 min-h-[2rem] border-b border-[#EBEBEB] w-full text-left cursor-pointer"
            >
              <div className="flex items-center gap-2 text-xs font-medium text-[#042A44]">
                <User className="w-4 h-4 text-[#042A44] shrink-0" aria-hidden="true" />
                <span>
                  {totalPassengers} {totalPassengers === 1 ? 'pasajero' : 'pasajeros'}
                </span>
              </div>
              <ChevronDown className="w-4 h-4 text-[#5A5A5A] shrink-0" aria-hidden="true" />
            </button>

            {/* Bottom row: Cabin */}
            <div className="flex items-center justify-between py-1.5 min-h-[2rem]">
              <div className="flex items-center gap-2 text-xs text-[#5A5A5A] w-full">
                <Armchair className="w-4 h-4 shrink-0" aria-hidden="true" />
                <select
                  aria-label="Tipo de cabina"
                  value={cabinClass}
                  onChange={(e) => setCabinClass(e.target.value)}
                  className="w-full bg-transparent text-xs text-[#042A44] focus:outline-hidden appearance-none cursor-pointer"
                >
                  <option value="Tipo de cabina">Tipo de cabina</option>
                  <option value="Económica">Económica</option>
                  <option value="Premium Economy">Premium Economy</option>
                  <option value="Ejecutiva">Ejecutiva</option>
                </select>
                <ChevronDown className="w-4 h-4 text-[#5A5A5A] shrink-0 pointer-events-none" aria-hidden="true" />
              </div>
            </div>

            {openPopover === 'passengers' && (
              <div className="absolute right-0 top-[calc(100%+8px)] w-72 bg-white rounded-2xl shadow-[0px_4px_20px_rgba(0,0,0,0.12)] border border-gray-100 p-4 z-40 space-y-3 animate-scale-in">
                <p className="text-xs font-bold text-[#042A44]">Pasajeros</p>

                {[
                  { label: 'Adultos', sub: '12+ años', value: adults, min: 1, set: setAdults },
                  { label: 'Niños', sub: '2 a 11 años', value: children, min: 0, set: setChildren },
                  { label: 'Bebés', sub: 'Menores de 2 años', value: infants, min: 0, set: setInfants },
                ].map((item) => (
                  <div key={item.label} className="flex items-center justify-between text-xs">
                    <div>
                      <p className="font-semibold text-[#042A44]">{item.label}</p>
                      <p className="text-xs text-[#5A5A5A]">{item.sub}</p>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <button
                        type="button"
                        aria-label={`Disminuir ${item.label}`}
                        disabled={item.value <= item.min}
                        onClick={() => item.set(Math.max(item.min, item.value - 1))}
                        className="w-9 h-9 rounded-full border border-gray-300 flex items-center justify-center text-[#042A44] disabled:opacity-40 cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                      <span className="w-4 text-center font-bold text-[#042A44]">{item.value}</span>
                      <button
                        type="button"
                        aria-label={`Aumentar ${item.label}`}
                        onClick={() => item.set(Math.min(9, item.value + 1))}
                        className="w-9 h-9 rounded-full border border-gray-300 flex items-center justify-center text-[#042A44] hover:border-[#005CB9] cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                ))}

                <div className="flex justify-end pt-1">
                  <Button type="button" variant="primary" size="xs" onClick={() => setOpenPopover(null)}>
                    Listo
                  </Button>
                </div>
              </div>
            )}
          </div>

          {/* Search Button (Keep green #008767) */}
          <Button
            type="submit"
            variant="primary"
            size="xl"
            className="shrink-0"
          >
            Buscar
          </Button>
        </div>

        {/* Row 3: Quick Dropdown Filters */}
        <div className="flex flex-wrap items-center gap-6 pt-1 text-sm font-medium text-[#042A44]">
          <div className="flex items-center gap-1.5 min-h-[2rem]">
            <Plane className="w-4 h-4 text-[#042A44]" aria-hidden="true" />
            <select
              aria-label="Filtrar por escalas"
              value={stopsFilter}
              onChange={(e) => setStopsFilter(e.target.value)}
              className="bg-transparent focus:outline-hidden cursor-pointer pr-1 py-1"
            >
              <option value="Escalas">Escalas</option>
              <option value="Directo">Solo directo</option>
              <option value="1 escala">Hasta 1 escala</option>
            </select>
          </div>

          <div className="flex items-center gap-1.5 min-h-[2rem]">
            <Briefcase className="w-4 h-4 text-[#042A44]" aria-hidden="true" />
            <select
              aria-label="Filtrar por equipaje"
              value={baggageFilter}
              onChange={(e) => setBaggageFilter(e.target.value)}
              className="bg-transparent focus:outline-hidden cursor-pointer pr-1 py-1"
            >
              <option value="Equipaje">Equipaje</option>
              <option value="Incluido">Equipaje de bodega</option>
              <option value="Solo mano">Solo equipaje de mano</option>
            </select>
          </div>

          <div className="flex items-center gap-1.5 min-h-[2rem]">
            <Sparkles className="w-4 h-4 text-[#042A44]" aria-hidden="true" />
            <select
              aria-label="Filtrar por preferencia de aerolínea"
              value={airlineFilter}
              onChange={(e) => setAirlineFilter(e.target.value)}
              className="bg-transparent focus:outline-hidden cursor-pointer pr-1 py-1"
            >
              <option value="Preferencia aerolínea">Preferencia aerolínea</option>
              <option value="Avianca">Avianca</option>
              <option value="LATAM">LATAM</option>
              <option value="Iberia">Iberia</option>
            </select>
          </div>
        </div>
      </form>

      {/* Recent Searches Strip */}
      {recentSearches.length > 0 && (
        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
          <span className="text-white/90 font-medium mr-1">Búsquedas recientes:</span>
          {recentSearches.map((item, idx) => (
            <button
              key={`${item.origin}-${item.destination}-${idx}`}
              type="button"
              onClick={() => performSearch(item)}
              className="px-3 py-1 rounded-full bg-white/15 hover:bg-white/25 text-white backdrop-blur-xs border border-white/20 transition-colors cursor-pointer"
            >
              {item.origin.split(' ')[0]} → {item.destination.split(' ')[0]} ({item.passengersCount} pax)
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
