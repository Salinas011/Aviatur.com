import React, { useState, useEffect, useMemo } from 'react';
import { useApp } from '@aviatur/context/AppContext';
import type { CurrencyCode, FlightSearchQuery } from '@shared/types';
import { formatCurrency } from '@shared/utils/currency';
import {
  ArrowLeft,
  ArrowLeftRight,
  Pencil,
  Users,
  Plane,
  Ticket,
  SlidersHorizontal,
  ChevronDown,
  ChevronUp,
  X,
  Info,
  ShoppingBag,
  Briefcase,
  Luggage,
  TrendingUp,
  SearchX,
} from 'lucide-react';
import { AirlineLogo } from './availability/AirlineLogo';
import { generateMockOffers } from '../data/mockOffers';
import type { RichFlightOffer } from '../types';
import { PriceBreakdownModal } from './availability/PriceBreakdownModal';
import { FlightDetailModal } from './availability/FlightDetailModal';
import { ModifySearchModal } from './availability/ModifySearchModal';
import { UpsellDrawer } from './availability/UpsellDrawer';
import { PriceCalendarAccordion } from './availability/PriceCalendarAccordion';

function extractCityAndCode(label: string, fallbackCity: string, fallbackCode: string) {
  const match = label.match(/^(.+?)\s*\(([A-Z]{3})\)$/);
  if (match) return { city: match[1].trim(), code: match[2] };
  return { city: label || fallbackCity, code: fallbackCode };
}

function formatShortDate(iso?: string) {
  if (!iso) return '10 Dic. 26';
  const parts = iso.split('-').map(Number);
  if (parts.length !== 3 || parts.some(isNaN)) return iso;
  const [y, m, d] = parts;
  const months = ['Ene.', 'Feb.', 'Mar.', 'Abr.', 'May.', 'Jun.', 'Jul.', 'Ago.', 'Sep.', 'Oct.', 'Nov.', 'Dic.'];
  return `${d} ${months[(m - 1) % 12]} ${String(y).slice(2)}`;
}

const CURRENCY_FLAGS: Record<CurrencyCode, string> = {
  COP: '🇨🇴',
  USD: '🇺🇸',
  EUR: '🇪🇺',
};

export const SearchResultsView: React.FC = () => {
  const {
    lastSearch,
    currency,
    setCurrency,
    performSearch,
    selectOfferForCheckout,
    navigateTo,
  } = useApp();

  const [isLoading, setIsLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'price' | 'airline'>('price');
  const [sortBy, setSortBy] = useState<'recommended' | 'cheapest' | 'fastest'>('cheapest');

  // Filter states
  const [selectedStops, setSelectedStops] = useState<number[]>(() => {
    if (lastSearch?.stopsFilter === 'Directo') return [0];
    if (lastSearch?.stopsFilter === '1 escala') return [0, 1];
    return [];
  });
  const [selectedAirlines, setSelectedAirlines] = useState<string[]>(() =>
    lastSearch?.airlineFilter ? [lastSearch.airlineFilter] : []
  );
  const [selectedCabins, setSelectedCabins] = useState<string[]>(() => {
    if (lastSearch?.cabinClass === 'Premium Economy') return ['Premium Economy'];
    if (lastSearch?.cabinClass === 'Ejecutiva' || lastSearch?.cabinClass === 'Business') return ['Business'];
    return [];
  });
  const [selectedAirports, setSelectedAirports] = useState<string[]>([]);
  const [requireCheckedBag, setRequireCheckedBag] = useState<boolean>(
    lastSearch?.baggageFilter === 'Incluido'
  );
  const [maxPriceFilter, setMaxPriceFilter] = useState<number>(600000);
  const [maxDepHour, setMaxDepHour] = useState<number>(24);
  const [maxDurationHours, setMaxDurationHours] = useState<number>(12);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [currencyOpen, setCurrencyOpen] = useState(false);

  // Accordion open states in sidebar
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    sort: false,
    stops: true,
    price: true,
    airlines: true,
    airport: false,
    cabin: false,
    schedule: false,
    duration: false,
  });

  // Modals & Drawers
  const [detailOffer, setDetailOffer] = useState<RichFlightOffer | null>(null);
  const [breakdownOffer, setBreakdownOffer] = useState<RichFlightOffer | null>(null);
  const [upsellOffer, setUpsellOffer] = useState<RichFlightOffer | null>(null);
  const [isModifyOpen, setIsModifyOpen] = useState(false);

  useEffect(() => {
    setIsLoading(true);
    const t = setTimeout(() => setIsLoading(false), 380);
    return () => clearTimeout(t);
  }, [lastSearch]);

  useEffect(() => {
    if (!lastSearch) return;
    setSelectedStops(
      lastSearch.stopsFilter === 'Directo'
        ? [0]
        : lastSearch.stopsFilter === '1 escala'
          ? [0, 1]
          : []
    );
    setSelectedAirlines(lastSearch.airlineFilter ? [lastSearch.airlineFilter] : []);
    setRequireCheckedBag(lastSearch.baggageFilter === 'Incluido');
    if (lastSearch.cabinClass === 'Premium Economy') {
      setSelectedCabins(['Premium Economy']);
    } else if (lastSearch.cabinClass === 'Ejecutiva' || lastSearch.cabinClass === 'Business') {
      setSelectedCabins(['Business']);
    } else {
      setSelectedCabins([]);
    }
  }, [lastSearch]);

  const originInfo = extractCityAndCode(lastSearch?.origin || 'Medellín (MDE)', 'Medellín', 'MDE');
  const destInfo = extractCityAndCode(lastSearch?.destination || 'Bogotá (BOG)', 'Bogotá', 'BOG');
  const tripType = lastSearch?.tripType || 'roundTrip';
  const passengersCount = lastSearch?.passengersCount || 2;

  const allOffers = useMemo(
    () =>
      generateMockOffers({
        tripType,
        originCode: originInfo.code,
        originCity: originInfo.city,
        destCode: destInfo.code,
        destCity: destInfo.city,
        departureDate: lastSearch?.departureDate || '2026-12-10',
        returnDate: lastSearch?.returnDate || '2026-12-15',
      }),
    [tripType, originInfo.code, originInfo.city, destInfo.code, destInfo.city, lastSearch?.departureDate, lastSearch?.returnDate]
  );

  const minPrice = useMemo(() => Math.min(...allOffers.map((o) => o.totalPriceCOP)), [allOffers]);
  const maxPrice = useMemo(() => Math.max(...allOffers.map((o) => o.totalPriceCOP)), [allOffers]);

  useEffect(() => {
    setMaxPriceFilter(maxPrice);
  }, [maxPrice]);

  const toggleSection = (key: string) => {
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const toggleStop = (stop: number) => {
    setSelectedStops((prev) => (prev.includes(stop) ? prev.filter((s) => s !== stop) : [...prev, stop]));
  };

  const toggleAirline = (airline: string) => {
    setSelectedAirlines((prev) =>
      prev.includes(airline) ? prev.filter((a) => a !== airline) : [...prev, airline]
    );
  };

  const toggleCabin = (cabin: string) => {
    setSelectedCabins((prev) =>
      prev.includes(cabin) ? prev.filter((c) => c !== cabin) : [...prev, cabin]
    );
  };

  const toggleAirport = (code: string) => {
    setSelectedAirports((prev) =>
      prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code]
    );
  };

  const clearAllFilters = () => {
    setSelectedStops([]);
    setSelectedAirlines([]);
    setSelectedCabins([]);
    setSelectedAirports([]);
    setRequireCheckedBag(false);
    setMaxPriceFilter(maxPrice);
    setMaxDepHour(24);
    setMaxDurationHours(12);
  };

  const filteredOffers = useMemo(() => {
    return allOffers
      .filter((offer) => {
        if (selectedStops.length > 0) {
          const legStops = offer.legs[0].stops;
          if (!selectedStops.includes(legStops)) return false;
        }
        if (selectedAirlines.length > 0) {
          if (!selectedAirlines.includes(offer.legs[0].airline)) return false;
        }
        if (selectedCabins.length > 0) {
          if (!selectedCabins.includes(offer.cabinClass)) return false;
        }
        if (selectedAirports.length > 0) {
          const matchesAirport =
            selectedAirports.includes(offer.legs[0].originCode) ||
            selectedAirports.includes(offer.legs[0].destCode);
          if (!matchesAirport) return false;
        }
        if (requireCheckedBag && !offer.legs[0].baggage.checkedBag) {
          return false;
        }
        if (offer.totalPriceCOP > maxPriceFilter) return false;
        const depHour = parseInt(offer.legs[0].departureTime.split(':')[0], 10);
        if (depHour > maxDepHour) return false;
        if (offer.legs[0].durationMinutes > maxDurationHours * 60) return false;
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'cheapest') return a.totalPriceCOP - b.totalPriceCOP;
        if (sortBy === 'fastest') return a.legs[0].durationMinutes - b.legs[0].durationMinutes;
        return 0;
      });
  }, [
    allOffers,
    selectedStops,
    selectedAirlines,
    selectedCabins,
    selectedAirports,
    requireCheckedBag,
    maxPriceFilter,
    maxDepHour,
    maxDurationHours,
    sortBy,
  ]);

  const cheapestOffer = useMemo(
    () => [...allOffers].sort((a, b) => a.totalPriceCOP - b.totalPriceCOP)[0],
    [allOffers]
  );
  const fastestOffer = useMemo(
    () => [...allOffers].sort((a, b) => a.legs[0].durationMinutes - b.legs[0].durationMinutes)[0],
    [allOffers]
  );

  const allyStats = useMemo(() => {
    const getStats = (airlineName: string) => {
      const matching = allOffers.filter((o) => o.legs[0].airline === airlineName);
      if (matching.length === 0) return { cheapest: 355000, fastest: 395000 };
      const cheapest = [...matching].sort((a, b) => a.totalPriceCOP - b.totalPriceCOP)[0].totalPriceCOP;
      const fastest = [...matching].sort((a, b) => a.legs[0].durationMinutes - b.legs[0].durationMinutes)[0].totalPriceCOP;
      return { cheapest, fastest };
    };
    return {
      avianca: getStats('Avianca'),
      wingo: getStats('Wingo'),
    };
  }, [allOffers]);

  const handleContinueFromUpsell = (
    offer: RichFlightOffer,
    selectedTier: 'Basic' | 'Classic' | 'Flex',
    finalPriceCOP: number
  ) => {
    const firstLeg = offer.legs[0];
    setUpsellOffer(null);
    selectOfferForCheckout({
      id: offer.id,
      airline: firstLeg.airline,
      flightNumber: firstLeg.flightNumber,
      originCode: firstLeg.originCode,
      originCity: firstLeg.originCity,
      destCode: firstLeg.destCode,
      destCity: firstLeg.destCity,
      departureTime: firstLeg.departureTime,
      departureDate: lastSearch?.departureDate || '2026-12-10',
      arrivalTime: firstLeg.arrivalTime,
      arrivalDate: lastSearch?.departureDate || '2026-12-10',
      duration: firstLeg.duration,
      stops: firstLeg.stops,
      stopsText: firstLeg.stopsText,
      basePriceCOP: finalPriceCOP,
      fareTier: selectedTier,
    });
  };

  const handleApplyModifiedSearch = (query: FlightSearchQuery) => {
    performSearch(query);
  };

  const activeChips: { label: string; onRemove: () => void }[] = [
    ...selectedCabins.map((c) => ({ label: c, onRemove: () => toggleCabin(c) })),
    ...selectedStops.map((s) => ({
      label: s === 0 ? 'Directo' : s === 1 ? '1 escala' : `${s} escalas`,
      onRemove: () => toggleStop(s),
    })),
    ...selectedAirlines.map((a) => ({ label: a, onRemove: () => toggleAirline(a) })),
  ];

  const availableAirlines = ['Avianca', 'Wingo', 'LATAM Airlines', 'JetSmart', 'Satena', 'Copa Airlines'];

  const renderFilterSidebar = () => (
    <div className="space-y-3">
      {/* Header Filtre por */}
      <div className="flex items-center justify-between">
        <div className="inline-flex items-center gap-2 text-sm font-bold text-[#042A44]">
          <SlidersHorizontal className="w-4 h-4 text-[#042A44]" aria-hidden="true" />
          <span>Filtre por</span>
        </div>
        {activeChips.length > 0 && (
          <button
            type="button"
            onClick={clearAllFilters}
            className="text-xs font-semibold text-[#005CB9] hover:underline cursor-pointer"
          >
            Limpiar
          </button>
        )}
      </div>

      {/* Active Filter Chips */}
      {activeChips.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {activeChips.map((chip) => (
            <button
              key={chip.label}
              type="button"
              onClick={chip.onRemove}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#DCEBFB] text-[#005CB9] text-xs font-medium hover:bg-[#CBE2F9] transition-colors cursor-pointer"
            >
              <span>{chip.label}</span>
              <X className="w-3 h-3" aria-hidden="true" />
            </button>
          ))}
        </div>
      )}

      {/* Accordion 1: Ordenar por */}
      <div className="bg-white rounded-2xl border border-[#EBEBEB] px-4 py-3.5">
        <button
          type="button"
          onClick={() => toggleSection('sort')}
          className="w-full flex items-center justify-between text-sm font-bold text-[#042A44] cursor-pointer"
        >
          <span>Ordenar por</span>
          {openSections.sort ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
        {openSections.sort && (
          <div className="mt-3 space-y-2 text-xs text-[#042A44]">
            {[
              { id: 'cheapest', label: 'Más económico' },
              { id: 'fastest', label: 'Más rápido' },
              { id: 'recommended', label: 'Recomendados' },
            ].map((opt) => (
              <label key={opt.id} className="flex items-center gap-2.5 cursor-pointer">
                <input
                  type="radio"
                  name="sidebarSort"
                  checked={sortBy === opt.id}
                  onChange={() => setSortBy(opt.id as 'recommended' | 'cheapest' | 'fastest')}
                  className="accent-[#005CB9]"
                />
                <span>{opt.label}</span>
              </label>
            ))}
          </div>
        )}
      </div>

      {/* Accordion 2: Escalas */}
      <div className="bg-white rounded-2xl border border-[#EBEBEB] px-4 py-3.5">
        <button
          type="button"
          onClick={() => toggleSection('stops')}
          className="w-full flex items-center justify-between text-sm font-bold text-[#042A44] cursor-pointer"
        >
          <span>Escalas</span>
          {openSections.stops ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
        {openSections.stops && (
          <div className="mt-3 space-y-2.5 text-xs text-[#042A44]">
            {[
              { val: 0, label: 'Directo' },
              { val: 1, label: '1 escala' },
              { val: 2, label: '2 Escalas' },
            ].map((opt) => (
              <label key={opt.val} className="flex items-center gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={selectedStops.includes(opt.val)}
                  onChange={() => toggleStop(opt.val)}
                  className="w-4 h-4 rounded accent-[#042A44]"
                />
                <span>{opt.label}</span>
              </label>
            ))}
          </div>
        )}
      </div>

      {/* Accordion 3: Precio */}
      <div className="bg-white rounded-2xl border border-[#EBEBEB] px-4 py-3.5">
        <button
          type="button"
          onClick={() => toggleSection('price')}
          className="w-full flex items-center justify-between text-sm font-bold text-[#042A44] cursor-pointer"
        >
          <span>Precio</span>
          {openSections.price ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
        {openSections.price && (
          <div className="mt-3 space-y-3">
            <input
              type="range"
              min={minPrice}
              max={maxPrice}
              step={5000}
              value={maxPriceFilter}
              onChange={(e) => setMaxPriceFilter(Number(e.target.value))}
              className="w-full accent-[#042A44] cursor-pointer"
              aria-label="Filtrar por precio máximo"
            />
            <div className="flex items-center justify-between text-xs font-bold text-[#042A44]">
              <span>{formatCurrency(minPrice, currency)}</span>
              <span>{formatCurrency(maxPriceFilter, currency)}</span>
            </div>
            <div className="space-y-2">
              <div className="rounded-xl border border-[#EBEBEB] px-3 py-1.5">
                <span className="block text-[10px] text-[#7A7A7A]">Mínimo</span>
                <span className="text-xs text-[#7A7A7A]">{formatCurrency(minPrice, currency)}</span>
              </div>
              <div className="rounded-xl border border-[#EBEBEB] px-3 py-1.5">
                <span className="block text-[10px] text-[#7A7A7A]">Máximo</span>
                <span className="text-xs text-[#042A44] font-medium">
                  {formatCurrency(maxPriceFilter, currency)}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Accordion 4: Aerolíneas */}
      <div className="bg-white rounded-2xl border border-[#EBEBEB] px-4 py-3.5">
        <button
          type="button"
          onClick={() => toggleSection('airlines')}
          className="w-full flex items-center justify-between text-sm font-bold text-[#042A44] cursor-pointer"
        >
          <span>Aerolíneas</span>
          {openSections.airlines ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
        {openSections.airlines && (
          <div className="mt-3 space-y-2.5 text-xs text-[#042A44]">
            <label className="flex items-center gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={selectedAirlines.length === 0}
                onChange={() => setSelectedAirlines([])}
                className="w-4 h-4 rounded accent-[#042A44]"
              />
              <span>Seleccionar todas</span>
            </label>
            {availableAirlines.map((air) => (
              <label key={air} className="flex items-center gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={selectedAirlines.includes(air)}
                  onChange={() => toggleAirline(air)}
                  className="w-4 h-4 rounded accent-[#042A44]"
                />
                <span>{air}</span>
              </label>
            ))}
          </div>
        )}
      </div>

      {/* Accordion 5: Aeropuerto */}
      <div className="bg-white rounded-2xl border border-[#EBEBEB] px-4 py-3.5">
        <button
          type="button"
          onClick={() => toggleSection('airport')}
          className="w-full flex items-center justify-between text-sm font-bold text-[#042A44] cursor-pointer"
        >
          <span>Aeropuerto</span>
          {openSections.airport ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
        {openSections.airport && (
          <div className="mt-3 space-y-2 text-xs text-[#042A44]">
            <label className="flex items-center gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={selectedAirports.length === 0 || selectedAirports.includes(originInfo.code)}
                onChange={() => toggleAirport(originInfo.code)}
                className="w-4 h-4 rounded accent-[#042A44]"
              />
              <span>{originInfo.code} - {originInfo.city}</span>
            </label>
            <label className="flex items-center gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={selectedAirports.length === 0 || selectedAirports.includes(destInfo.code)}
                onChange={() => toggleAirport(destInfo.code)}
                className="w-4 h-4 rounded accent-[#042A44]"
              />
              <span>{destInfo.code} - {destInfo.city}</span>
            </label>
          </div>
        )}
      </div>

      {/* Accordion 6: Clase de cabina */}
      <div className="bg-white rounded-2xl border border-[#EBEBEB] px-4 py-3.5">
        <button
          type="button"
          onClick={() => toggleSection('cabin')}
          className="w-full flex items-center justify-between text-sm font-bold text-[#042A44] cursor-pointer"
        >
          <span>Clase de cabina</span>
          {openSections.cabin ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
        {openSections.cabin && (
          <div className="mt-3 space-y-2.5 text-xs text-[#042A44]">
            {['Economy', 'Premium Economy', 'Business'].map((cab) => (
              <label key={cab} className="flex items-center gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={selectedCabins.includes(cab)}
                  onChange={() => toggleCabin(cab)}
                  className="w-4 h-4 rounded accent-[#042A44]"
                />
                <span>{cab}</span>
              </label>
            ))}
          </div>
        )}
      </div>

      {/* Accordion 7: Horario */}
      <div className="bg-white rounded-2xl border border-[#EBEBEB] px-4 py-3.5">
        <button
          type="button"
          onClick={() => toggleSection('schedule')}
          className="w-full flex items-center justify-between text-sm font-bold text-[#042A44] cursor-pointer"
        >
          <span>Horario</span>
          {openSections.schedule ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
        {openSections.schedule && (
          <div className="mt-3 space-y-2 text-xs">
            <div className="flex items-center justify-between text-[#042A44] font-medium">
              <span>Salida desde {originInfo.city}</span>
              <span className="font-bold">00:00 - {String(maxDepHour).padStart(2, '0')}:00</span>
            </div>
            <input
              type="range"
              min={6}
              max={24}
              value={maxDepHour}
              onChange={(e) => setMaxDepHour(Number(e.target.value))}
              className="w-full accent-[#042A44] cursor-pointer"
            />
          </div>
        )}
      </div>

      {/* Accordion 8: Duración */}
      <div className="bg-white rounded-2xl border border-[#EBEBEB] px-4 py-3.5">
        <button
          type="button"
          onClick={() => toggleSection('duration')}
          className="w-full flex items-center justify-between text-sm font-bold text-[#042A44] cursor-pointer"
        >
          <span>Duración</span>
          {openSections.duration ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
        {openSections.duration && (
          <div className="mt-3 space-y-2 text-xs">
            <div className="flex items-center justify-between text-[#042A44] font-medium">
              <span>Máximo de viaje</span>
              <span className="font-bold">Hasta {maxDurationHours}h</span>
            </div>
            <input
              type="range"
              min={2}
              max={12}
              value={maxDurationHours}
              onChange={(e) => setMaxDurationHours(Number(e.target.value))}
              className="w-full accent-[#042A44] cursor-pointer"
            />
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="bg-[#F5F7F9] min-h-screen flex flex-col">
      {/* TopBar (Figma 5295:398473) */}
      <header className="sticky top-0 z-40 bg-white border-b border-[#EBEBEB] px-4 sm:px-6 py-2.5">
        <div className="max-w-[1440px] mx-auto flex items-center justify-between gap-3">
          {/* Left: Volver */}
          <button
            type="button"
            onClick={() => navigateTo('home')}
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#042A44] hover:text-[#005CB9] transition-colors shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span className="hidden sm:inline">Volver</span>
          </button>

          {/* Center/Right: Search Summary Pill */}
          <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1 justify-end">
            <div className="bg-[#F5F7F9] rounded-2xl sm:rounded-full px-3 py-1.5 sm:px-4 sm:py-2 flex items-center justify-between sm:justify-start gap-2 sm:gap-3 text-xs sm:text-sm text-[#042A44] min-w-0 max-w-full">
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 font-medium truncate">
                  <span className="font-bold">{originInfo.code}</span>
                  <span className="hidden md:inline text-[#5A5A5A]">{originInfo.city}</span>
                  <ArrowLeftRight className="w-3.5 h-3.5 text-[#5A5A5A] shrink-0" aria-hidden="true" />
                  <span className="font-bold">{destInfo.code}</span>
                  <span className="hidden md:inline text-[#5A5A5A]">{destInfo.city}</span>
                </div>
                <div className="flex sm:hidden items-center gap-2 text-[11px] text-[#5A5A5A] truncate">
                  <span>
                    {formatShortDate(lastSearch?.departureDate)}
                    {tripType !== 'oneWay' && ` - ${formatShortDate(lastSearch?.returnDate)}`}
                  </span>
                  <span>·</span>
                  <span className="inline-flex items-center gap-0.5 font-semibold text-[#042A44]">
                    <Users className="w-3 h-3" aria-hidden="true" />
                    {passengersCount}
                  </span>
                </div>
              </div>

              <span className="hidden sm:inline text-gray-300">|</span>

              <span className="hidden sm:inline font-semibold whitespace-nowrap">
                {formatShortDate(lastSearch?.departureDate)}
                {tripType !== 'oneWay' && ` - ${formatShortDate(lastSearch?.returnDate)}`}
              </span>

              <span className="hidden sm:inline text-gray-300">|</span>

              <span className="hidden sm:inline-flex items-center gap-1 font-semibold shrink-0">
                <Users className="w-3.5 h-3.5 text-[#5A5A5A]" aria-hidden="true" />
                <span>{passengersCount}</span>
              </span>

              <button
                type="button"
                onClick={() => setIsModifyOpen(true)}
                aria-label="Modificar búsqueda"
                className="inline-flex items-center justify-center gap-1 text-[#005CB9] font-semibold hover:underline ml-1 shrink-0 min-w-[32px] min-h-[32px] cursor-pointer"
              >
                <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Modificar</span>
              </button>
            </div>

            {/* Currency Selector Pill */}
            <div className="relative shrink-0">
              <button
                type="button"
                onClick={() => setCurrencyOpen(!currencyOpen)}
                className="h-9 px-3 rounded-full border border-[#EBEBEB] bg-white hover:bg-gray-50 flex items-center gap-1.5 text-xs font-bold text-[#042A44] cursor-pointer"
              >
                <span>{CURRENCY_FLAGS[currency]}</span>
                <span>{currency}</span>
              </button>
              {currencyOpen && (
                <div className="absolute right-0 mt-1.5 w-28 bg-white rounded-xl border border-[#EBEBEB] shadow-lg py-1 z-50">
                  {(['COP', 'USD', 'EUR'] as CurrencyCode[]).map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => {
                        setCurrency(c);
                        setCurrencyOpen(false);
                      }}
                      className={`w-full px-3 py-1.5 text-left text-xs font-semibold flex items-center gap-2 hover:bg-[#F5F7F9] cursor-pointer ${currency === c ? 'text-[#005CB9]' : 'text-[#042A44]'
                        }`}
                    >
                      <span>{CURRENCY_FLAGS[c]}</span>
                      <span>{c}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Stepper Bar (Figma containerStepsVuelos) */}
      <div className="bg-white/60 border-b border-[#EBEBEB]/70 px-4 sm:px-8 py-2.5 sm:py-3">
        <div className="max-w-[1100px] mx-auto flex items-center justify-between gap-2 text-xs sm:text-sm">
          <div className="flex items-center gap-1.5 sm:gap-2 text-[#005CB9] font-semibold shrink-0">
            <span className="w-5 h-5 rounded-full bg-[#DCEBFB] text-[#005CB9] text-[11px] font-bold flex items-center justify-center">
              1
            </span>
            <span>Selección vuelos</span>
            <Plane className="w-3.5 h-3.5" aria-hidden="true" />
          </div>

          <div className="flex-1 h-px bg-[#D9D9D9] mx-1 sm:mx-2" />

          <div className="flex items-center gap-2 text-[#5A5A5A] font-medium shrink-0">
            <span className="w-5 h-5 rounded-full bg-[#EBEBEB] text-[#5A5A5A] text-[11px] font-bold flex items-center justify-center">
              2
            </span>
            <span className="hidden sm:inline">Datos pasajeros</span>
            <Users className="w-3.5 h-3.5 hidden sm:inline" aria-hidden="true" />
          </div>

          <div className="flex-1 h-px bg-[#D9D9D9] mx-1 sm:mx-2" />

          <div className="flex items-center gap-2 text-[#5A5A5A] font-medium shrink-0">
            <span className="w-5 h-5 rounded-full bg-[#EBEBEB] text-[#5A5A5A] text-[11px] font-bold flex items-center justify-center">
              3
            </span>
            <span className="hidden sm:inline">Confirmación reserva</span>
            <Ticket className="w-3.5 h-3.5 hidden sm:inline" aria-hidden="true" />
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-[1440px] w-full mx-auto px-4 sm:px-8 py-6 pb-24 lg:pb-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Desktop Left Sidebar */}
          <aside className="hidden lg:block lg:col-span-3">{renderFilterSidebar()}</aside>

          {/* Right Results Column */}
          <div className="lg:col-span-9 space-y-4">
            {/* Top-Right View Toggle: Precio | Aerolínea */}
            <div className="flex justify-end">
              <div className="w-full sm:w-auto grid grid-cols-2 sm:inline-flex items-center p-1 rounded-full bg-[#EBF1F6]">
                <button
                  type="button"
                  onClick={() => setViewMode('price')}
                  className={`inline-flex items-center justify-center gap-1.5 px-4 py-2 sm:py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${viewMode === 'price'
                      ? 'bg-white text-[#042A44] shadow-xs'
                      : 'text-[#042A44]/80 hover:text-[#042A44]'
                    }`}
                >
                  <Ticket className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Precio</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('airline')}
                  className={`inline-flex items-center justify-center gap-1.5 px-4 py-2 sm:py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${viewMode === 'airline'
                      ? 'bg-white text-[#042A44] shadow-xs'
                      : 'text-[#042A44]/80 hover:text-[#042A44]'
                    }`}
                >
                  <Plane className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Aerolínea</span>
                </button>
              </div>
            </div>

            {/* Compara precios y fechas (Tabla de precios) */}
            <PriceCalendarAccordion
              currency={currency}
              basePriceCOP={cheapestOffer?.totalPriceCOP || 340000}
              selectedDate={lastSearch?.departureDate || '2026-12-10'}
              onSelectDate={(newDate) =>
                performSearch({
                  vertical: lastSearch?.vertical || 'Vuelos',
                  tripType,
                  origin: lastSearch?.origin || `${originInfo.city} (${originInfo.code})`,
                  destination: lastSearch?.destination || `${destInfo.city} (${destInfo.code})`,
                  departureDate: newDate,
                  returnDate: lastSearch?.returnDate || '2026-12-15',
                  passengersCount,
                  cabinClass: lastSearch?.cabinClass || 'Económica',
                  stopsFilter: lastSearch?.stopsFilter,
                  baggageFilter: lastSearch?.baggageFilter,
                  airlineFilter: lastSearch?.airlineFilter,
                })
              }
            />

            {/* Recomendados & Aliados Bar */}
            <div className="bg-white rounded-2xl border border-[#EBEBEB] p-4 grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
              {/* Left: Recomendados */}
              <div className="md:col-span-5 md:border-r border-[#EBEBEB] md:pr-4 space-y-2">
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#042A44]">
                  <TrendingUp className="w-3.5 h-3.5 text-[#042A44]" aria-hidden="true" />
                  <span>Recomendados</span>
                </div>
                <div className="grid grid-cols-2 gap-3 text-center">
                  <button
                    type="button"
                    onClick={() => setSortBy('cheapest')}
                    className={`rounded-xl py-1.5 px-2 transition-colors cursor-pointer ${sortBy === 'cheapest' ? 'bg-[#F0F7FF]' : 'hover:bg-gray-50'
                      }`}
                  >
                    <span className="block text-[11px] font-bold text-[#005CB9]">Mejor precio</span>
                    <span className="block text-xs sm:text-sm font-bold text-[#005CB9]">
                      {formatCurrency(cheapestOffer?.totalPriceCOP || 340000, currency)}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSortBy('fastest')}
                    className={`rounded-xl py-1.5 px-2 transition-colors cursor-pointer ${sortBy === 'fastest' ? 'bg-[#F0F7FF]' : 'hover:bg-gray-50'
                      }`}
                  >
                    <span className="block text-[11px] font-bold text-[#005CB9]">Más rápido</span>
                    <span className="block text-xs sm:text-sm font-bold text-[#005CB9]">
                      {formatCurrency(fastestOffer?.totalPriceCOP || 385000, currency)}
                    </span>
                  </button>
                </div>
              </div>

              {/* Right: Aliados */}
              <div className="md:col-span-7 space-y-2">
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#042A44]">
                  <Users className="w-3.5 h-3.5 text-[#042A44]" aria-hidden="true" />
                  <span>Aliados</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => toggleAirline('Avianca')}
                    className="flex items-center justify-between gap-2 rounded-xl px-2.5 py-1.5 hover:bg-[#F5F7F9] transition-colors cursor-pointer sm:border-r border-[#EBEBEB]"
                  >
                    <AirlineLogo code="AVIANCA" compact />
                    <div className="flex items-center gap-3 text-center">
                      <div>
                        <span className="block text-[10px] text-[#5A5A5A]">Mejor precio</span>
                        <span className="block text-xs font-bold text-[#042A44]">
                          {formatCurrency(allyStats.avianca.cheapest, currency)}
                        </span>
                      </div>
                      <div>
                        <span className="block text-[10px] text-[#5A5A5A]">Más rápido</span>
                        <span className="block text-xs font-bold text-[#042A44]">
                          {formatCurrency(allyStats.avianca.fastest, currency)}
                        </span>
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleAirline('Wingo')}
                    className="flex items-center justify-between gap-2 rounded-xl px-2.5 py-1.5 hover:bg-[#F5F7F9] transition-colors cursor-pointer"
                  >
                    <AirlineLogo code="WINGO" compact />
                    <div className="flex items-center gap-3 text-center">
                      <div>
                        <span className="block text-[10px] text-[#5A5A5A]">Mejor precio</span>
                        <span className="block text-xs font-bold text-[#042A44]">
                          {formatCurrency(allyStats.wingo.cheapest, currency)}
                        </span>
                      </div>
                      <div>
                        <span className="block text-[10px] text-[#5A5A5A]">Más rápido</span>
                        <span className="block text-xs font-bold text-[#042A44]">
                          {formatCurrency(allyStats.wingo.fastest, currency)}
                        </span>
                      </div>
                    </div>
                  </button>
                </div>
              </div>
            </div>

            {/* Subtitle */}
            <p className="text-xs sm:text-sm text-[#5A5A5A]">
              Precios totales para {passengersCount} {passengersCount === 1 ? 'pasajero' : 'pasajeros'},
              impuestos, tasas y cargos incluidos
            </p>

            {/* Results List */}
            {isLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((n) => (
                  <div
                    key={n}
                    className="bg-white rounded-2xl border border-[#EBEBEB] p-6 animate-pulse space-y-4"
                  >
                    <div className="h-4 bg-gray-200 rounded w-1/4" />
                    <div className="h-10 bg-gray-100 rounded w-full" />
                  </div>
                ))}
              </div>
            ) : filteredOffers.length === 0 ? (
              /* Sin disponibilidad (Figma 84:40887) */
              <div className="bg-white rounded-2xl border border-[#EBEBEB] p-10 text-center space-y-3">
                <div className="w-12 h-12 rounded-full bg-[#F0F7FF] text-[#005CB9] flex items-center justify-center mx-auto">
                  <SearchX className="w-6 h-6" aria-hidden="true" />
                </div>
                <h2 className="text-base font-bold text-[#042A44]">
                  No encontramos vuelos con estos filtros
                </h2>
                <p className="text-xs text-[#5A5A5A] max-w-md mx-auto">
                  Intente ajustar el rango de precios, las escalas o las aerolíneas seleccionadas para ver más opciones.
                </p>
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="px-6 py-2.5 rounded-full bg-[#005CB9] hover:bg-[#00448C] text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  Limpiar todos los filtros
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {(viewMode === 'airline'
                  ? [...filteredOffers].sort((a, b) => a.legs[0].airline.localeCompare(b.legs[0].airline))
                  : filteredOffers
                ).map((offer) => (
                  <article
                    key={offer.id}
                    className="bg-white rounded-2xl border border-[#EBEBEB] hover:border-[#005CB9]/40 transition-colors overflow-hidden grid grid-cols-1 md:grid-cols-12"
                  >
                    {/* Left: Legs */}
                    <div className="md:col-span-9 divide-y divide-[#F0F0F0]">
                      {offer.legs.map((leg, legIdx) => (
                        <div key={legIdx} className="relative px-4 py-4 sm:px-6 sm:py-5">
                          {/* Top-left blue badge: Ida / Vuelta: / Trayecto N */}
                          <span
                            className={`inline-block bg-[#00448C] text-white text-[11px] font-bold px-4 py-1 ${legIdx === 0
                                ? 'rounded-tl-2xl rounded-br-2xl -ml-4 -mt-4 sm:-ml-6 sm:-mt-5 mb-2'
                                : 'rounded-br-2xl -ml-4 -mt-4 sm:-ml-6 sm:-mt-5 mb-2'
                              }`}
                          >
                            {leg.label}
                          </span>

                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1">
                            {/* Airline Logo */}
                            <div className="sm:w-28 shrink-0 flex items-center justify-between sm:justify-start">
                              <AirlineLogo code={leg.airlineCode} />
                              {/* Mobile baggage icons */}
                              <div className="flex sm:hidden items-center gap-1.5 text-[#005CB9]">
                                <ShoppingBag className="w-4 h-4" aria-label={leg.baggage.personalItemText} />
                                <Briefcase
                                  className={`w-4 h-4 ${leg.baggage.carryOn ? 'text-[#005CB9]' : 'text-gray-300'}`}
                                  aria-label={leg.baggage.carryOnText}
                                />
                                <Luggage
                                  className={`w-4 h-4 ${leg.baggage.checkedBag ? 'text-[#005CB9]' : 'text-gray-300'}`}
                                  aria-label={leg.baggage.checkedBagText}
                                />
                              </div>
                            </div>

                            {/* Times & Timeline */}
                            <div className="flex-1 grid grid-cols-12 items-center gap-2">
                              {/* Departure */}
                              <div className="col-span-3 text-left sm:text-center">
                                <span className="block text-lg sm:text-xl font-bold text-[#042A44] leading-tight">
                                  {leg.departureTime}
                                </span>
                                <span className="block text-xs font-medium text-[#5A5A5A]">
                                  {leg.originCode}
                                </span>
                              </div>

                              {/* Center Timeline */}
                              <div className="col-span-6 flex flex-col items-center gap-1.5">
                                <span className="px-2.5 py-0.5 rounded-md bg-[#F0F0F0] text-[11px] font-medium text-[#042A44]">
                                  {leg.duration}
                                </span>

                                <div className="w-full flex items-center">
                                  <span className="w-1.5 h-1.5 rounded-full bg-[#D9D9D9] shrink-0" />
                                  <div className="h-[1px] flex-1 bg-[#D9D9D9]" />
                                  <span className="w-1.5 h-1.5 rounded-full bg-[#D9D9D9] shrink-0" />
                                </div>

                                <button
                                  type="button"
                                  onClick={() => setDetailOffer(offer)}
                                  className="inline-flex items-center gap-1 text-xs font-medium text-[#005CB9] underline hover:text-[#00448C] cursor-pointer"
                                >
                                  <span>{leg.stopsText}</span>
                                  <Info className="w-3 h-3" aria-hidden="true" />
                                </button>
                              </div>

                              {/* Arrival */}
                              <div className="col-span-3 text-right sm:text-center">
                                <span className="block text-lg sm:text-xl font-bold text-[#042A44] leading-tight">
                                  {leg.arrivalTime}
                                </span>
                                <span className="block text-xs font-medium text-[#5A5A5A]">
                                  {leg.destCode}
                                </span>
                              </div>
                            </div>

                            {/* Desktop Baggage Icons */}
                            <div className="hidden sm:flex items-center gap-2 shrink-0 pl-2">
                              <span title={leg.baggage.personalItemText}>
                                <ShoppingBag className="w-4 h-4 text-[#005CB9]" aria-hidden="true" />
                              </span>
                              <span title={leg.baggage.carryOnText}>
                                <Briefcase
                                  className={`w-4 h-4 ${leg.baggage.carryOn ? 'text-[#005CB9]' : 'text-gray-300'}`}
                                  aria-hidden="true"
                                />
                              </span>
                              <span title={leg.baggage.checkedBagText}>
                                <Luggage
                                  className={`w-4 h-4 ${leg.baggage.checkedBag ? 'text-[#005CB9]' : 'text-gray-300'}`}
                                  aria-hidden="true"
                                />
                              </span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Right: Dashed Divider + Total Price + Seleccionar */}
                    <div className="md:col-span-3 border-t md:border-t-0 md:border-l border-dashed border-[#D9D9D9] px-5 py-4 sm:py-5 flex flex-col items-center md:items-end justify-center gap-2.5 bg-white">
                      <div className="text-center md:text-right">
                        <button
                          type="button"
                          onClick={() => setBreakdownOffer(offer)}
                          className="inline-flex items-center gap-1 text-xs font-medium text-[#005CB9] hover:underline cursor-pointer"
                        >
                          <span>Total tarifa</span>
                          <Info className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                        <p className="text-lg sm:text-xl font-bold text-[#005CB9] leading-tight mt-0.5">
                          {formatCurrency(offer.totalPriceCOP, currency)}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => setUpsellOffer(offer)}
                        className="w-full py-2.5 px-6 rounded-full bg-[#008767] hover:bg-[#007055] text-white text-sm font-medium transition-colors cursor-pointer"
                      >
                        Seleccionar
                      </button>

                      {offer.hasDgTaxNote && (
                        <p className="text-[11px] text-[#042A44] text-center md:text-right leading-snug inline-flex items-center gap-1">
                          <span>Esta tarifa no incluye tarifa de impuesto (DG)</span>
                          <Info className="w-3.5 h-3.5 text-[#042A44] shrink-0" aria-hidden="true" />
                        </p>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Floating Filter Button (Figma 4678:288204) */}
      <div className="lg:hidden fixed bottom-5 left-1/2 -translate-x-1/2 z-30">
        <button
          type="button"
          onClick={() => setMobileFiltersOpen(true)}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white border border-[#D9D9D9] shadow-[0px_4px_16px_rgba(0,0,0,0.14)] text-sm font-bold text-[#042A44] cursor-pointer"
        >
          <SlidersHorizontal className="w-4 h-4 text-[#042A44]" aria-hidden="true" />
          <span>Filtros</span>
        </button>
      </div>

      {/* Mobile Filters Drawer */}
      {mobileFiltersOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex justify-end lg:hidden animate-fade-in"
          onClick={() => setMobileFiltersOpen(false)}
        >
          <div
            className="w-full max-w-sm bg-[#F5F7F9] h-[100dvh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-white px-5 py-4 border-b border-[#EBEBEB] flex items-center justify-between">
              <h2 className="text-base font-bold text-[#042A44]">Filtros</h2>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Cerrar filtros"
                className="w-8 h-8 rounded-full border border-[#D9D9D9] flex items-center justify-center text-[#042A44] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4">{renderFilterSidebar()}</div>
            <div className="bg-white p-4 border-t border-[#EBEBEB]">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="w-full py-2.5 rounded-full bg-[#005CB9] text-white text-sm font-semibold cursor-pointer"
              >
                Ver {filteredOffers.length} vuelos
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modals & Upsell Drawer */}
      <FlightDetailModal offer={detailOffer} onClose={() => setDetailOffer(null)} />
      <PriceBreakdownModal
        offer={breakdownOffer}
        currency={currency}
        passengersCount={passengersCount}
        onClose={() => setBreakdownOffer(null)}
      />
      <ModifySearchModal
        isOpen={isModifyOpen}
        initialSearch={lastSearch}
        onClose={() => setIsModifyOpen(false)}
        onApplySearch={handleApplyModifiedSearch}
      />
      <UpsellDrawer
        offer={upsellOffer}
        currency={currency}
        onClose={() => setUpsellOffer(null)}
        onOpenPriceBreakdown={(o) => setBreakdownOffer(o)}
        onContinue={handleContinueFromUpsell}
      />
    </div>
  );
};
