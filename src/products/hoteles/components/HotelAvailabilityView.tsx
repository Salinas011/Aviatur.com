import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useApp } from '@aviatur/context/AppContext';
import { HotelAvailabilitySkeleton } from '@shared/components/SkeletonBlocks';
import { List, Map as MapIcon, X } from 'lucide-react';
import { HotelSearch } from './HotelSearch';
import { HotelTopBar, type HotelTopBarSearchSummary } from './HotelTopBar';
import { HotelSteps } from './HotelSteps';
import {
  HotelFiltersBar,
  INITIAL_HOTEL_FILTERS,
  type HotelFilterState,
} from './HotelFiltersBar';
import { HotelFilterModal } from './HotelFilterModal';
import {
  HotelAvailabilityCard,
  type AvailabilityHotel,
} from './HotelAvailabilityCard';
import { HotelMapPanel } from './HotelMapPanel';

const MOCK_HOTELS: AvailabilityHotel[] = [
  {
    id: 'solarium-beach-club',
    name: 'Solarium Beach Club',
    stars: 4,
    zone: 'Playa Tranquila',
    freeCancellationUntil: '05/12/2026',
    totalPriceCOP: 2086563,
    nightlyPriceCOP: 298080,
    roomsCount: 1,
    adultsCount: 1,
    images: [
      '/assets/hoteles-dispo/hotel-2.png',
      '/assets/hoteles-dispo/ai-beach-room.jpg',
      '/assets/hoteles-dispo/ai-ocean-terrace.jpg',
      '/assets/hoteles-dispo/ai-island-bungalow.jpg',
    ],
    distanceKm: 1.2,
    mapPos: { top: '67%', left: '67%' },
  },
  {
    id: 'baru-mandala-beach',
    name: 'Barú Mandala Beach',
    stars: 3,
    zone: 'Barú',
    freeCancellationUntil: '06/12/2026',
    totalPriceCOP: 2135810,
    nightlyPriceCOP: 305116,
    roomsCount: 1,
    adultsCount: 1,
    images: [
      '/assets/hoteles-dispo/hotel-6.png',
      '/assets/hoteles-dispo/ai-beach-room.jpg',
      '/assets/hoteles-dispo/ai-island-bungalow.jpg',
    ],
    distanceKm: 2.4,
    mapPos: { top: '71%', left: '66%' },
  },
  {
    id: 'raices-del-rosario',
    name: 'Raíces del Rosario',
    stars: 3,
    zone: 'Islas del Rosario',
    freeCancellationUntil: '08/12/2026',
    totalPriceCOP: 2669761,
    nightlyPriceCOP: 381394,
    roomsCount: 1,
    adultsCount: 1,
    images: [
      '/assets/hoteles-dispo/hotel-8.png',
      '/assets/hoteles-dispo/ai-island-bungalow.jpg',
      '/assets/hoteles-dispo/ai-beach-room.jpg',
    ],
    distanceKm: 4.5,
    mapPos: { top: '74%', left: '65%' },
  },
  {
    id: 'hotel-las-islas',
    name: 'Hotel Las Islas',
    stars: 5,
    zone: 'Isla Barú',
    freeCancellationUntil: '10/12/2026',
    totalPriceCOP: 12250000,
    nightlyPriceCOP: 1750000,
    roomsCount: 1,
    adultsCount: 1,
    images: [
      '/assets/hoteles-dispo/hotel-1.png',
      '/assets/hoteles-dispo/ai-island-bungalow.jpg',
      '/assets/hoteles-dispo/ai-ocean-terrace.jpg',
      '/assets/hoteles-dispo/ai-beach-room.jpg',
    ],
    distanceKm: 0.5,
    mapPos: { top: '26%', left: '72%' },
  },
  {
    id: 'hotel-bahia-serena',
    name: 'Hotel Bahía Serena',
    stars: 5,
    zone: 'Cartagena de Indias',
    freeCancellationUntil: '12/12/2026',
    totalPriceCOP: 4538595,
    nightlyPriceCOP: 648370,
    roomsCount: 1,
    adultsCount: 1,
    images: [
      '/assets/hoteles-dispo/hotel-4.png',
      '/assets/hoteles-dispo/ai-ocean-terrace.jpg',
      '/assets/hoteles-dispo/ai-beach-room.jpg',
    ],
    distanceKm: 6.0,
    mapPos: { top: '34%', left: '74%' },
  },
  {
    id: 'hotel-costa-azul',
    name: 'Hotel Costa Azul',
    stars: 5,
    zone: 'Bocagrande',
    freeCancellationUntil: '14/12/2026',
    totalPriceCOP: 13913354,
    nightlyPriceCOP: 1987622,
    roomsCount: 1,
    adultsCount: 1,
    images: [
      '/assets/hoteles-dispo/hotel-7.png',
      '/assets/hoteles-dispo/ai-ocean-terrace.jpg',
      '/assets/hoteles-dispo/ai-beach-room.jpg',
    ],
    distanceKm: 8.5,
    mapPos: { top: '57%', left: '71%' },
  },
  {
    id: 'hotel-patio-colonial',
    name: 'Hotel Patio Colonial',
    stars: 4,
    zone: 'Centro Histórico',
    freeCancellationUntil: '11/12/2026',
    totalPriceCOP: 8330522,
    nightlyPriceCOP: 1190074,
    roomsCount: 1,
    adultsCount: 1,
    images: [
      '/assets/hoteles-dispo/hotel-5.png',
      '/assets/hoteles-dispo/ai-colonial-pool.jpg',
      '/assets/hoteles-dispo/ai-ocean-terrace.jpg',
    ],
    distanceKm: 11.2,
    mapPos: { top: '88%', left: '53%' },
  },
  {
    id: 'hotel-la-perla',
    name: 'Hotel La Perla',
    stars: 4,
    zone: 'Playa Blanca',
    freeCancellationUntil: '09/12/2026',
    totalPriceCOP: 9729266,
    nightlyPriceCOP: 1389895,
    roomsCount: 1,
    adultsCount: 1,
    images: [
      '/assets/hoteles-dispo/hotel-3.png',
      '/assets/hoteles-dispo/ai-beach-room.jpg',
      '/assets/hoteles-dispo/ai-colonial-pool.jpg',
    ],
    distanceKm: 3.1,
    mapPos: { top: '95%', left: '46%' },
  },
];

export const HotelAvailabilityView: React.FC = () => {
  const {
    currency,
    navigateTo,
    showToast,
    lastHotelSearch,
    performHotelSearch,
    selectHotelForRoomList,
  } = useApp();

  const [mobileShowMap, setMobileShowMap] = useState(false);
  const [selectedMapHotelId, setSelectedMapHotelId] = useState<string | null>(null);
  const [searchSummary, setSearchSummary] = useState<HotelTopBarSearchSummary>(() => ({
    destination: lastHotelSearch?.destination || 'Hotel las Islas, Barú (co)',
    checkIn: lastHotelSearch?.checkIn || '2026-12-08',
    checkOut: lastHotelSearch?.checkOut || '2026-12-15',
    guests: lastHotelSearch?.guests || 1,
    rooms: lastHotelSearch?.rooms || 1,
  }));
  const [isModifyModalOpen, setIsModifyModalOpen] = useState(false);
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);
  const [filters, setFilters] = useState<HotelFilterState>(INITIAL_HOTEL_FILTERS);
  const [isLoading, setIsLoading] = useState(true);
  const loadingTimerRef = useRef<number | null>(null);

  useEffect(() => {
    loadingTimerRef.current = window.setTimeout(() => {
      setIsLoading(false);
      loadingTimerRef.current = null;
    }, 300);
    return () => {
      if (loadingTimerRef.current !== null) {
        window.clearTimeout(loadingTimerRef.current);
      }
    };
  }, []);

  const handleFiltersUpdate = (nextFilters: HotelFilterState) => {
    setFilters(nextFilters);
    if (loadingTimerRef.current !== null) {
      window.clearTimeout(loadingTimerRef.current);
    }
    setIsLoading(true);
    loadingTimerRef.current = window.setTimeout(() => {
      setIsLoading(false);
      loadingTimerRef.current = null;
    }, 240);
  };

  const nights = useMemo(() => {
    const diffMs =
      new Date(searchSummary.checkOut).getTime() -
      new Date(searchSummary.checkIn).getTime();
    return Math.max(1, Math.round(diffMs / (1000 * 60 * 60 * 24)) || 1);
  }, [searchSummary.checkIn, searchSummary.checkOut]);

  const filteredHotels = useMemo(() => {
    const list = MOCK_HOTELS.map((hotel) => ({
      ...hotel,
      roomsCount: searchSummary.rooms,
      adultsCount: searchSummary.guests,
      totalPriceCOP: hotel.nightlyPriceCOP * nights * searchSummary.rooms,
    })).filter((hotel) => {
      if (
        filters.name.trim() &&
        !hotel.name.toLowerCase().includes(filters.name.trim().toLowerCase())
      ) {
        return false;
      }
      if (filters.priceRange === 'under_3m' && hotel.totalPriceCOP > 3000000) {
        return false;
      }
      if (
        filters.priceRange === '3m_10m' &&
        (hotel.totalPriceCOP < 3000000 || hotel.totalPriceCOP > 10000000)
      ) {
        return false;
      }
      if (filters.priceRange === 'over_10m' && hotel.totalPriceCOP <= 10000000) {
        return false;
      }
      if (filters.stars !== null && hotel.stars !== filters.stars) {
        return false;
      }
      if (
        filters.maxRadiusKm !== null &&
        hotel.distanceKm > filters.maxRadiusKm
      ) {
        return false;
      }
      if (filters.freeCancellationOnly && !hotel.freeCancellationUntil) {
        return false;
      }
      return true;
    });

    if (filters.sortBy === 'price_asc') {
      return [...list].sort((a, b) => a.totalPriceCOP - b.totalPriceCOP);
    }
    if (filters.sortBy === 'price_desc') {
      return [...list].sort((a, b) => b.totalPriceCOP - a.totalPriceCOP);
    }
    if (filters.sortBy === 'stars_desc') {
      return [...list].sort((a, b) => b.stars - a.stars);
    }
    return list;
  }, [filters, nights, searchSummary.guests, searchSummary.rooms]);

  const handleSelectHotel = (hotel: AvailabilityHotel) => {
    showToast('Hotel seleccionado', `Cargando habitaciones de ${hotel.name}`);
    selectHotelForRoomList({
      id: hotel.id,
      name: hotel.name,
      stars: hotel.stars,
      zone: hotel.zone,
      freeCancellationUntil: hotel.freeCancellationUntil,
      totalPriceCOP: hotel.totalPriceCOP,
      nightlyPriceCOP: hotel.nightlyPriceCOP,
      images: hotel.images,
    });
  };

  return (
    <div className="flex-1 bg-[var(--ds-white)] pb-24 desk:pb-8">
      {/* 1. TopBar + Steps (Componentes reutilizables del flujo Hoteles) */}
      <header className="sticky top-0 z-30 bg-[var(--ds-white)] border-b border-[var(--ds-gray-200)]">
        <HotelTopBar
          searchSummary={searchSummary}
          onBack={() => navigateTo('home')}
          onModifySearch={() => setIsModifyModalOpen(true)}
        />
        <HotelSteps currentStep={1} />
      </header>

      {/* Main Content */}
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 pt-4 space-y-4">
        {/* 2. Filter Pills Bar */}
        <HotelFiltersBar
          filters={filters}
          onChange={handleFiltersUpdate}
          onOpenAllFiltersModal={() => setIsFilterModalOpen(true)}
        />

        {/* 3. Subtitle Line */}
        <p className="text-sm font-medium text-[var(--ds-primary)]">
          {isLoading
            ? `Buscando hoteles disponibles en ${searchSummary.destination}...`
            : `Hoteles en ${searchSummary.destination} • ${filteredHotels.length} resultados`}
        </p>

        {/* 4. Split View: List + Map */}
        <div className="grid grid-cols-1 desk:grid-cols-[1.35fr_1fr] gap-5 items-start">
          {/* Left Column: Hotel Cards */}
          <div
            className={`space-y-4 ${mobileShowMap ? 'hidden desk:block' : 'block'}`}
          >
            {isLoading ? (
              <HotelAvailabilitySkeleton />
            ) : filteredHotels.length === 0 ? (
              <div className="rounded-[var(--ds-radius-16)] border border-[var(--ds-gray-200)] bg-[var(--ds-surface)] p-8 text-center space-y-3">
                <p className="text-base font-bold text-[var(--ds-secondary)]">
                  No se encontraron hoteles con los filtros seleccionados
                </p>
                <button
                  type="button"
                  onClick={() => setFilters(INITIAL_HOTEL_FILTERS)}
                  className="min-h-[40px] px-5 py-2 rounded-full bg-[var(--ds-action)] hover:bg-[var(--ds-action-hover)] text-white text-sm font-medium cursor-pointer"
                >
                  Restablecer filtros
                </button>
              </div>
            ) : (
              filteredHotels.map((hotel) => (
                <HotelAvailabilityCard
                  key={hotel.id}
                  hotel={hotel}
                  currency={currency}
                  isSelected={selectedMapHotelId === hotel.id}
                  onSelect={handleSelectHotel}
                  onViewOnMap={(hotelId) => {
                    setSelectedMapHotelId(hotelId);
                    setMobileShowMap(true);
                  }}
                />
              ))
            )}
          </div>

          {/* Right Column: Interactive Map */}
          <HotelMapPanel
            hotels={filteredHotels}
            currency={currency}
            selectedHotelId={selectedMapHotelId}
            visibleOnMobile={mobileShowMap}
            onSelectPin={(hotelId) => setSelectedMapHotelId(hotelId)}
            onSelectHotel={handleSelectHotel}
            onHelpClick={() =>
              showToast(
                'Asesoría Aviatur',
                'Un asesor especializado está listo para atenderle.'
              )
            }
          />
        </div>
      </div>

      {/* Mobile Floating "Ver mapa" / "Ver lista" Pill */}
      <div className="desk:hidden fixed bottom-5 left-1/2 -translate-x-1/2 z-40">
        <button
          type="button"
          onClick={() => setMobileShowMap((v) => !v)}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white border border-[#D9D9D9] shadow-[0_4px_16px_rgba(0,0,0,0.16)] text-sm font-semibold text-[var(--ds-secondary)] cursor-pointer"
        >
          {mobileShowMap ? (
            <>
              <List className="w-4 h-4" aria-hidden="true" />
              <span>Ver lista</span>
            </>
          ) : (
            <>
              <MapIcon className="w-4 h-4" aria-hidden="true" />
              <span>Ver mapa</span>
            </>
          )}
        </button>
      </div>

      {/* Todos los Filtros Modal (HotelesFilterModal) */}
      <HotelFilterModal
        isOpen={isFilterModalOpen}
        filters={filters}
        onClose={() => setIsFilterModalOpen(false)}
        onApply={handleFiltersUpdate}
      />

      {/* Modificar Búsqueda Modal */}
      {isModifyModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Modificar búsqueda de hoteles"
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 overflow-y-auto"
        >
          <div className="w-full max-w-[1000px] space-y-3">
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setIsModifyModalOpen(false)}
                aria-label="Cerrar modal de búsqueda"
                className="w-9 h-9 rounded-full bg-white text-[var(--ds-secondary)] shadow-md flex items-center justify-center cursor-pointer hover:bg-[var(--ds-surface)]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <HotelSearch
              selectedDestination={searchSummary.destination}
              onSearchSubmit={(params) => {
                setSearchSummary(params);
                performHotelSearch({
                  destination: params.destination,
                  checkIn: params.checkIn,
                  checkOut: params.checkOut,
                  guests: params.guests,
                  adults: params.guests,
                  children: 0,
                  rooms: params.rooms,
                  paymentMode: lastHotelSearch?.paymentMode ?? 'online',
                });
                setIsModifyModalOpen(false);
                handleFiltersUpdate(filters);
                showToast('Búsqueda actualizada', params.destination);
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
};
