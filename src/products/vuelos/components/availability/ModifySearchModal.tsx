import React, { useState, useEffect } from 'react';
import { X, ArrowLeftRight, Calendar, Users, Armchair } from 'lucide-react';
import type { FlightSearchQuery } from '@shared/types';

interface ModifySearchModalProps {
  isOpen: boolean;
  initialSearch: FlightSearchQuery | null;
  onClose: () => void;
  onApplySearch: (query: FlightSearchQuery) => void;
}

const QUICK_AIRPORTS = [
  'Bogotá (BOG)',
  'Medellín (MDE)',
  'Cartagena (CTG)',
  'Cali (CLO)',
  'Santa Marta (SMR)',
  'San Andrés (ADZ)',
  'Miami (MIA)',
  'Madrid (MAD)',
  'Cancún (CUN)',
];

export const ModifySearchModal: React.FC<ModifySearchModalProps> = ({
  isOpen,
  initialSearch,
  onClose,
  onApplySearch,
}) => {
  const [tripType, setTripType] = useState<'roundTrip' | 'oneWay' | 'multiCity'>(
    initialSearch?.tripType || 'roundTrip'
  );
  const [origin, setOrigin] = useState(initialSearch?.origin || 'Medellín (MDE)');
  const [destination, setDestination] = useState(initialSearch?.destination || 'Bogotá (BOG)');
  const [departureDate, setDepartureDate] = useState(initialSearch?.departureDate || '2026-12-10');
  const [returnDate, setReturnDate] = useState(initialSearch?.returnDate || '2026-12-15');
  const [passengersCount, setPassengersCount] = useState(initialSearch?.passengersCount || 2);
  const [cabinClass, setCabinClass] = useState(initialSearch?.cabinClass || 'Economy');

  useEffect(() => {
    if (isOpen && initialSearch) {
      setTripType(initialSearch.tripType || 'roundTrip');
      setOrigin(initialSearch.origin || 'Medellín (MDE)');
      setDestination(initialSearch.destination || 'Bogotá (BOG)');
      setDepartureDate(initialSearch.departureDate || '2026-12-10');
      setReturnDate(initialSearch.returnDate || '2026-12-15');
      setPassengersCount(initialSearch.passengersCount || 2);
      setCabinClass(initialSearch.cabinClass || 'Economy');
    }
  }, [isOpen, initialSearch]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSwap = () => {
    setOrigin(destination);
    setDestination(origin);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onApplySearch({
      vertical: initialSearch?.vertical || 'Vuelos',
      tripType,
      origin,
      destination,
      departureDate,
      returnDate: tripType === 'oneWay' ? '' : returnDate,
      passengersCount,
      cabinClass,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-[2px] p-4 animate-fade-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modify-search-title"
    >
      <div
        className="w-full max-w-[784px] flex flex-col gap-3 animate-scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Close Pill Button (Figma 84:40742) */}
        <div className="flex justify-end px-2">
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar modificar búsqueda"
            className="w-8 h-8 rounded-full bg-white shadow-[0px_1px_14px_1px_rgba(0,0,0,0.1)] flex items-center justify-center text-[#042A44] hover:bg-gray-50 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* White Search Box */}
        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-2xl border border-[#EBEBEB] p-6 flex flex-col gap-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="modify-search-title" className="text-lg font-bold text-[#042A44]">
              Modificar búsqueda
            </h2>

            {/* Trip Type Radios */}
            <div className="flex items-center gap-4 text-xs sm:text-sm font-medium text-[#042A44]">
              {[
                { id: 'roundTrip', label: 'Ida y vuelta' },
                { id: 'oneWay', label: 'Solo ida' },
                { id: 'multiCity', label: 'Multidestino' },
              ].map((opt) => (
                <label key={opt.id} className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="radio"
                    name="modifyTripType"
                    checked={tripType === opt.id}
                    onChange={() => setTripType(opt.id as 'roundTrip' | 'oneWay' | 'multiCity')}
                    className="accent-[#005CB9]"
                  />
                  <span>{opt.label}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
            {/* Origin */}
            <div className="md:col-span-5">
              <label className="block text-xs font-semibold text-[#5A5A5A] mb-1">Origen</label>
              <select
                value={origin}
                onChange={(e) => setOrigin(e.target.value)}
                className="w-full h-11 rounded-xl border border-[#D9D9D9] px-3 text-sm font-medium text-[#042A44] bg-white focus:border-[#005CB9] focus:outline-none"
              >
                {!QUICK_AIRPORTS.includes(origin) && <option value={origin}>{origin}</option>}
                {QUICK_AIRPORTS.map((ap) => (
                  <option key={ap} value={ap}>
                    {ap}
                  </option>
                ))}
              </select>
            </div>

            {/* Swap Button */}
            <div className="md:col-span-2 flex justify-center">
              <button
                type="button"
                onClick={handleSwap}
                aria-label="Intercambiar origen y destino"
                className="w-10 h-10 rounded-full border border-[#D9D9D9] bg-[#F5F7F9] hover:bg-[#EBF4FD] text-[#005CB9] flex items-center justify-center transition-colors cursor-pointer"
              >
                <ArrowLeftRight className="w-4 h-4" />
              </button>
            </div>

            {/* Destination */}
            <div className="md:col-span-5">
              <label className="block text-xs font-semibold text-[#5A5A5A] mb-1">Destino</label>
              <select
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                className="w-full h-11 rounded-xl border border-[#D9D9D9] px-3 text-sm font-medium text-[#042A44] bg-white focus:border-[#005CB9] focus:outline-none"
              >
                {!QUICK_AIRPORTS.includes(destination) && <option value={destination}>{destination}</option>}
                {QUICK_AIRPORTS.map((ap) => (
                  <option key={ap} value={ap}>
                    {ap}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
            <div>
              <label className="flex items-center gap-1 text-xs font-semibold text-[#5A5A5A] mb-1">
                <Calendar className="w-3.5 h-3.5 text-[#005CB9]" aria-hidden="true" />
                Fecha ida
              </label>
              <input
                type="date"
                value={departureDate}
                onChange={(e) => setDepartureDate(e.target.value)}
                className="w-full h-11 rounded-xl border border-[#D9D9D9] px-3 text-sm text-[#042A44] focus:border-[#005CB9] focus:outline-none"
              />
            </div>

            <div>
              <label className="flex items-center gap-1 text-xs font-semibold text-[#5A5A5A] mb-1">
                <Calendar className="w-3.5 h-3.5 text-[#005CB9]" aria-hidden="true" />
                Fecha vuelta
              </label>
              <input
                type="date"
                value={returnDate}
                disabled={tripType === 'oneWay'}
                onChange={(e) => setReturnDate(e.target.value)}
                className="w-full h-11 rounded-xl border border-[#D9D9D9] px-3 text-sm text-[#042A44] disabled:bg-gray-100 disabled:text-gray-400 focus:border-[#005CB9] focus:outline-none"
              />
            </div>

            <div>
              <label className="flex items-center gap-1 text-xs font-semibold text-[#5A5A5A] mb-1">
                <Users className="w-3.5 h-3.5 text-[#005CB9]" aria-hidden="true" />
                Pasajeros
              </label>
              <select
                value={passengersCount}
                onChange={(e) => setPassengersCount(Number(e.target.value))}
                className="w-full h-11 rounded-xl border border-[#D9D9D9] px-3 text-sm text-[#042A44] bg-white focus:border-[#005CB9] focus:outline-none"
              >
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <option key={n} value={n}>
                    {n} {n === 1 ? 'pasajero' : 'pasajeros'}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="flex items-center gap-1 text-xs font-semibold text-[#5A5A5A] mb-1">
                <Armchair className="w-3.5 h-3.5 text-[#005CB9]" aria-hidden="true" />
                Cabina
              </label>
              <select
                value={cabinClass}
                onChange={(e) => setCabinClass(e.target.value)}
                className="w-full h-11 rounded-xl border border-[#D9D9D9] px-3 text-sm text-[#042A44] bg-white focus:border-[#005CB9] focus:outline-none"
              >
                <option value="Economy">Economy</option>
                <option value="Premium Economy">Premium Economy</option>
                <option value="Business">Business</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-full border border-[#D9D9D9] text-sm font-medium text-[#042A44] hover:bg-gray-50 transition-colors cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-7 py-2.5 rounded-full bg-[#008767] hover:bg-[#007055] text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              Buscar vuelos
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
