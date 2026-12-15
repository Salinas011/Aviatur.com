import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useApp } from '../context/AppContext';
import { formatCurrency } from '@shared/utils/currency';
import { Button } from '@shared/components/Button';
import { FundamentalsIcon } from '@shared/components/FundamentalsIcon';
import { SegmentedSwitch } from '@shared/components/SegmentedSwitch';
import { ScrollReveal } from '@shared/components/ScrollReveal';
import { CardBrandBadge } from '@shared/components/CardBrandBadge';
import { PartnerAirlineLogo } from '@products/vuelos/components/availability/AirlineLogo';
import { AviChatWidget } from './AviChatWidget';
import { getBrandConfig } from '@shared/config/brand';
import { trackClarityEvent } from '@shared/utils/clarity';
import { Star } from 'lucide-react';
import {
  FLIGHT_DEALS,
  HOTEL_DEALS,
  HOME_FAQS,
  type OriginCityOption,
  type FlightDealItem,
  type HotelDealItem,
} from '../data/homeOffersData';

const DEFAULT_ORIGIN: OriginCityOption = 'Bogotá (BOG)';
const FEATURED_FLIGHT_IDS: Record<'Nacionales' | 'Internacionales', readonly string[]> = {
  Nacionales: [
    'flt-bog-ctg',
    'flt-mde-smr',
    'flt-clo-adz',
    'flt-ctg-mde',
    'flt-bog-baq',
    'flt-mde-bog',
    'flt-clo-mde',
    'flt-ctg-bga',
  ],
  Internacionales: [
    'flt-bog-mia',
    'flt-mde-cun',
    'flt-clo-mad',
    'flt-ctg-jfk',
    'flt-bog-puj',
    'flt-mde-pty',
    'flt-clo-mia',
    'flt-ctg-mad',
  ],
};
const SECTION_HEADING_CLASS =
  'text-xl tablet:text-2xl desk:text-[28px] font-bold text-[var(--ds-primary)] leading-tight tracking-tight';
const SECTION_SUBTITLE_CLASS =
  'mt-1 text-sm tablet:text-base text-[var(--ds-gray-800)] leading-[1.4]';

function useCarouselTrack(depKey: string) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [state, setState] = useState({
    canScrollLeft: false,
    canScrollRight: false,
    pageCount: 1,
    activePage: 0,
  });

  const sync = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    const hasOverflow = maxScroll > 4;
    const pageCount =
      hasOverflow && el.clientWidth > 0
        ? Math.min(5, Math.max(2, Math.ceil((el.scrollWidth - 8) / el.clientWidth)))
        : 1;
    const activePage =
      hasOverflow && pageCount > 1
        ? Math.min(pageCount - 1, Math.round((el.scrollLeft / maxScroll) * (pageCount - 1)))
        : 0;

    setState({
      canScrollLeft: el.scrollLeft > 4,
      canScrollRight: hasOverflow && el.scrollLeft < maxScroll - 4,
      pageCount,
      activePage,
    });
  }, []);

  useEffect(() => {
    const rafId = window.requestAnimationFrame(sync);
    const el = trackRef.current;
    if (!el || typeof ResizeObserver === 'undefined') {
      return () => window.cancelAnimationFrame(rafId);
    }
    const observer = new ResizeObserver(() => sync());
    observer.observe(el);
    return () => {
      window.cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, [sync, depKey]);

  const scrollByDirection = (direction: 'left' | 'right', eventName?: string) => {
    const el = trackRef.current;
    if (!el) return;
    const step = Math.max(260, Math.round(el.clientWidth * 0.78));
    el.scrollBy({ left: direction === 'right' ? step : -step, behavior: 'smooth' });
    if (eventName) trackClarityEvent(eventName);
  };

  const scrollToPage = (pageIdx: number) => {
    const el = trackRef.current;
    if (!el) return;
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    const targetLeft = state.pageCount > 1 ? Math.round((pageIdx / (state.pageCount - 1)) * maxScroll) : 0;
    el.scrollTo({ left: targetLeft, behavior: 'smooth' });
  };

  return [trackRef, { ...state, sync, scrollByDirection, scrollToPage }] as const;
}

const CarouselFooter: React.FC<{
  pageCount: number;
  activePage: number;
  label: string;
  onSelect: (pageIdx: number) => void;
  canScrollLeft: boolean;
  canScrollRight: boolean;
  prevLabel: string;
  nextLabel: string;
  onPrev: () => void;
  onNext: () => void;
}> = ({
  pageCount,
  activePage,
  label,
  onSelect,
  canScrollLeft,
  canScrollRight,
  prevLabel,
  nextLabel,
  onPrev,
  onNext,
}) => {
    const showNav = canScrollLeft || canScrollRight;
    if (pageCount <= 1 && !showNav) return null;

    return (
      <div className="mt-3 flex items-center justify-center gap-2.5 tablet:gap-3">
        {showNav && (
          <button
            type="button"
            onClick={onPrev}
            disabled={!canScrollLeft}
            aria-label={prevLabel}
            className="group w-11 h-11 tablet:w-9 tablet:h-9 shrink-0 rounded-full border border-[var(--color-avia-border)] bg-[var(--ds-white)] flex items-center justify-center text-[var(--ds-secondary)] disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed hover:border-[var(--ds-primary)] hover:text-[var(--ds-primary)] active:scale-95 transition-all duration-200"
          >
            <FundamentalsIcon
              name="chevron_left"
              className="w-4 h-4 transition-transform duration-200 group-hover:-translate-x-0.5"
            />
          </button>
        )}

        {pageCount > 1 && (
          <nav className="flex items-center justify-center gap-0.5 min-w-0" aria-label={label}>
            {Array.from({ length: pageCount }, (_, idx) => {
              const isActive = idx === activePage;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => onSelect(idx)}
                  aria-label={`Ir a la página ${idx + 1} de ${pageCount}`}
                  aria-current={isActive ? 'true' : undefined}
                  className="min-w-[1.5rem] min-h-[2.75rem] tablet:min-h-[2.25rem] flex items-center justify-center cursor-pointer"
                >
                  <span
                    className={`block h-1.5 rounded-full transition-all duration-200 ${isActive
                      ? 'w-5 bg-[var(--ds-primary)]'
                      : 'w-1.5 bg-[var(--ds-gray-300)] hover:bg-[var(--ds-gray-500)]'
                      }`}
                  />
                </button>
              );
            })}
          </nav>
        )}

        {showNav && (
          <button
            type="button"
            onClick={onNext}
            disabled={!canScrollRight}
            aria-label={nextLabel}
            className="group w-11 h-11 tablet:w-9 tablet:h-9 shrink-0 rounded-full border border-[var(--color-avia-border)] bg-[var(--ds-white)] flex items-center justify-center text-[var(--ds-secondary)] disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed hover:border-[var(--ds-primary)] hover:text-[var(--ds-primary)] active:scale-95 transition-all duration-200"
          >
            <FundamentalsIcon
              name="chevron_right"
              className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5"
            />
          </button>
        )}
      </div>
    );
  };

function getDestinationImage(destination: string): string {
  const d = destination.toLowerCase();
  if (d.includes('cartagena') || d.includes('ctg')) return '/assets/hoteles-home/banner-2.png';
  if (d.includes('medell') || d.includes('mde')) return '/assets/home/medellin.jpg';
  if (d.includes('andrés') || d.includes('andres') || d.includes('adz')) return '/assets/home/san-andres.jpg';
  if (d.includes('miami') || d.includes('mia')) return '/assets/hoteles-home/banner-1.png';
  if (d.includes('bogot') || d.includes('bog')) {
    return 'https://images.unsplash.com/photo-1568632234157-ce7aecd03d0d?auto=format&fit=crop&w=800&q=80';
  }
  if (d.includes('santa marta') || d.includes('smr')) {
    return 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80';
  }
  if (d.includes('nueva york') || d.includes('jfk')) {
    return 'https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?auto=format&fit=crop&w=800&q=80';
  }
  if (d.includes('madrid') || d.includes('mad')) {
    return 'https://images.unsplash.com/photo-1539037116277-4db20889f2d4?auto=format&fit=crop&w=800&q=80';
  }
  if (d.includes('canc') || d.includes('cun')) {
    return 'https://images.unsplash.com/photo-1510097467424-192d713fd8b2?auto=format&fit=crop&w=800&q=80';
  }
  return '/assets/hoteles-home/banner-2.png';
}

function formatRecentDate(iso?: string): string {
  if (!iso) return '';
  const parts = iso.split('-').map(Number);
  if (parts.length !== 3) return iso;
  const [, m, d] = parts;
  const months = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  return `${d} ${months[(m - 1) % 12]}`;
}

export const HomeSections: React.FC = () => {
  const {
    currency,
    performSearch,
    performHotelSearch,
    recentSearches,
    removeRecentSearch,
    clearRecentSearches,
    navigateTo,
    showToast,
    currentRoute,
  } = useApp();
  const brand = getBrandConfig(currentRoute);

  // Flight deals state
  const selectedOrigin = DEFAULT_ORIGIN;
  const [flightScope, setFlightScope] = useState<'Nacionales' | 'Internacionales'>('Nacionales');
  const [isLoadingFlights, setIsLoadingFlights] = useState(false);

  // FAQs accordion state
  const [openFaqId, setOpenFaqId] = useState<string | null>(null);
  const [showAllFaqs, setShowAllFaqs] = useState(false);

  // Help floating popover & carousels
  const [helpOpen, setHelpOpen] = useState(false);
  const helpRef = useRef<HTMLDivElement>(null);
  const [recentTrackRef, recentCarousel] = useCarouselTrack(`${recentSearches.length}`);
  const [flightsTrackRef, flightsCarousel] = useCarouselTrack(`${flightScope}-${isLoadingFlights}`);
  const [hotelsTrackRef, hotelsCarousel] = useCarouselTrack(`${HOTEL_DEALS.length}`);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (helpRef.current && !helpRef.current.contains(e.target as Node)) {
        setHelpOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setHelpOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, []);

  const handleFlightScopeChange = (nextScope: 'Nacionales' | 'Internacionales') => {
    if (nextScope === flightScope) return;
    setFlightScope(nextScope);
    setIsLoadingFlights(true);
    trackClarityEvent('home_flight_scope_change');
    window.setTimeout(() => setIsLoadingFlights(false), 220);
  };

  const handleSelectFlightDeal = (deal: FlightDealItem) => {
    trackClarityEvent('home_flight_deal_click');
    performSearch({
      vertical: 'Vuelos',
      tripType: 'roundTrip',
      origin: deal.origin,
      destination: deal.destinationQuery,
      departureDate: deal.departureDate,
      returnDate: deal.returnDate,
      passengersCount: 1,
      cabinClass: 'Económica',
      stopsFilter: deal.stopsLabel === 'Directo' ? 'Directo' : undefined,
    });
  };

  const handleSelectAirlinePromo = (
    dest: string,
    dep: string,
    ret: string,
    airline: string
  ) => {
    trackClarityEvent('home_airline_promo_banner_click');
    performSearch({
      vertical: 'Vuelos',
      tripType: 'roundTrip',
      origin: selectedOrigin,
      destination: dest,
      departureDate: dep,
      returnDate: ret,
      passengersCount: 1,
      cabinClass: 'Económica',
      airlineFilter: airline,
    });
  };

  const handleSelectPromoPackage = (dest: string, dep: string, ret: string) => {
    trackClarityEvent('home_promo_banner_click');
    performSearch({
      vertical: 'Paquetes',
      tripType: 'roundTrip',
      origin: selectedOrigin,
      destination: dest,
      departureDate: dep,
      returnDate: ret,
      passengersCount: 2,
      cabinClass: 'Económica',
    });
  };

  const handleSelectHotelDeal = (hotel: HotelDealItem) => {
    trackClarityEvent('home_hotel_deal_click');
    performHotelSearch({
      destination: hotel.destinationQuery,
      checkIn: '2026-05-15',
      checkOut: '2026-05-18',
      guests: 2,
      adults: 2,
      children: 0,
      rooms: 1,
      paymentMode: 'online',
    });
  };

  const visibleFlightDeals = FEATURED_FLIGHT_IDS[flightScope]
    .map((id) => FLIGHT_DEALS.find((d) => d.id === id && d.scope === flightScope))
    .filter((d): d is FlightDealItem => Boolean(d));

  return (
    <div className="bg-[var(--ds-white)] overflow-x-clip">
      <div className="pt-6 pb-0 tablet:pt-8 desk:pt-10 space-y-10 tablet:space-y-12 desk:space-y-14">
        {/* 1. Continúe su búsqueda (carrusel horizontal de una sola fila con entrada escalonada rápida) */}
        {recentSearches.length > 0 && (
          <section className="max-w-[1280px] mx-auto px-4 tablet:px-8" aria-labelledby="recent-searches-heading">
            <ScrollReveal>
              <div className="mb-4 flex items-end justify-between gap-3">
                <div>
                  <h2
                    id="recent-searches-heading"
                    className={SECTION_HEADING_CLASS}
                  >
                    Continúe su búsqueda
                  </h2>
                  <p className={SECTION_SUBTITLE_CLASS}>
                    Retome sus consultas recientes en un clic.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={clearRecentSearches}
                  className="text-xs font-semibold text-[var(--ds-primary)] hover:underline px-2 py-1.5 min-h-[2.75rem] tablet:min-h-[2rem] cursor-pointer shrink-0"
                >
                  Limpiar historial
                </button>
              </div>

              <div
                ref={recentTrackRef}
                onScroll={recentCarousel.sync}
                className="flex gap-3 overflow-x-auto no-scrollbar avia-snap-track pt-1.5 pb-3 -mx-4 px-4 tablet:mx-0 tablet:px-0"
              >
                {recentSearches.slice(0, 8).map((item, idx) => {
                  const originCity = item.origin.split(' (')[0];
                  const destCity = item.destination.split(' (')[0];
                  const dateLabel =
                    item.tripType === 'oneWay' || !item.returnDate
                      ? `${formatRecentDate(item.departureDate)} · Solo ida`
                      : `${formatRecentDate(item.departureDate)} – ${formatRecentDate(item.returnDate)}`;

                  return (
                    <div
                      key={`${item.origin}-${item.destination}-${idx}`}
                      style={{ '--avia-delay': `${Math.min(idx, 4) * 50}ms` } as React.CSSProperties}
                      className="avia-stagger-card avia-snap-item group relative w-[78vw] tablet:w-[300px] min-w-0 shrink-0"
                    >
                      <button
                        type="button"
                        aria-label={`Retomar búsqueda de ${item.vertical.toLowerCase()}: ${originCity} a ${destCity}, ${dateLabel}`}
                        onClick={() => {
                          trackClarityEvent('home_recent_search_click');
                          performSearch(item);
                        }}
                        className="w-full flex items-center gap-3 p-2.5 pr-9 min-h-[5rem] rounded-2xl border border-[var(--ds-gray-200)] bg-[var(--ds-white)] hover:-translate-y-0.5 hover:border-[var(--ds-primary)]/50 hover:shadow-[var(--ds-shadow-lg)] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] text-left cursor-pointer"
                      >
                        <img
                          src={getDestinationImage(item.destination)}
                          alt={`Destino ${destCity}`}
                          className="w-20 h-full rounded-xl object-cover shrink-0 avia-skeleton group-hover:scale-[1.03] transition-transform duration-300"
                        />
                        <div className="min-w-0 flex-1 space-y-1">
                          <span className="inline-block text-xs leading-[1.4] font-bold text-[var(--ds-primary)]">
                            {item.vertical}
                          </span>
                          <p className="text-sm tablet:text-base font-bold text-[var(--ds-secondary)] truncate group-hover:text-[var(--ds-primary)] transition-colors">
                            {originCity} → {destCity}
                          </p>
                          <p className="flex items-center gap-1.5 text-xs tablet:text-sm leading-[1.4] text-[var(--ds-gray-800)] avia-tabular truncate">
                            <FundamentalsIcon name="calendar_month" className="w-3.5 h-3.5 text-[var(--ds-gray-700)] shrink-0" />
                            <span>{dateLabel}</span>
                          </p>
                          <p className="flex items-center gap-1.5 text-xs tablet:text-sm text-[var(--ds-gray-800)] avia-tabular truncate">
                            <FundamentalsIcon name="person" className="w-3.5 h-3.5 text-[var(--ds-gray-700)] shrink-0" />
                            <span>
                              {item.passengersCount} {item.passengersCount === 1 ? 'pasajero' : 'pasajeros'} · {item.cabinClass}
                            </span>
                          </p>
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          removeRecentSearch(idx);
                        }}
                        aria-label={`Quitar búsqueda ${originCity} a ${destCity}`}
                        className="absolute top-2 right-2 w-7 h-7 rounded-full flex items-center justify-center text-[var(--ds-gray-600)] hover:text-[var(--ds-secondary)] hover:bg-[var(--ds-surface)] transition-colors cursor-pointer"
                      >
                        <FundamentalsIcon name="close" className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>

              <CarouselFooter
                pageCount={recentCarousel.pageCount}
                activePage={recentCarousel.activePage}
                label="Paginación de búsquedas recientes"
                onSelect={recentCarousel.scrollToPage}
                canScrollLeft={recentCarousel.canScrollLeft}
                canScrollRight={recentCarousel.canScrollRight}
                prevLabel="Ver búsquedas recientes anteriores"
                nextLabel="Ver más búsquedas recientes"
                onPrev={() => recentCarousel.scrollByDirection('left')}
                onNext={() => recentCarousel.scrollByDirection('right')}
              />
            </ScrollReveal>
          </section>
        )}

        {/* 2. Campaña promocional de temporada (separa Continúe su búsqueda de Vuelos baratos y evita banners contiguos) */}
        <section
          id="ofertas-aviatur"
          className="max-w-[1280px] mx-auto px-4 tablet:px-8 scroll-mt-20"
          aria-label="Campaña promocional de temporada"
        >
          <ScrollReveal>
            <article className="relative rounded-2xl overflow-hidden min-h-[220px] tablet:min-h-[235px] flex items-end p-6 tablet:p-9 bg-[var(--ds-secondary)] text-[var(--ds-white)]">
              <img
                src="/assets/hoteles-home/banner-2.png"
                alt="Calles coloniales y cúpula histórica en Cartagena de Indias"
                loading="lazy"
                className="absolute inset-0 w-full h-full object-cover object-center"
              />
              <div aria-hidden="true" className="avia-banner-scrim-wide absolute inset-0" />

              <div className="relative z-10 w-full flex flex-col tablet:flex-row tablet:items-end justify-between gap-5">
                <div className="max-w-[34rem] space-y-2">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--ds-white)]/95 shadow-xs">
                    <PartnerAirlineLogo code="AVIANCA" compact />
                    <span aria-hidden="true" className="w-px h-3.5 bg-[var(--ds-gray-300)]" />
                    <span className="text-xs font-semibold text-[var(--ds-secondary)]">
                      Tarifa promocional
                    </span>
                  </div>
                  <h2 className="text-xl tablet:text-2xl desk:text-[28px] font-bold leading-snug text-[var(--ds-white)]">
                    Vuelos a Cartagena
                  </h2>
                  <p className="text-sm tablet:text-base leading-[1.4] text-[var(--ds-white)]/95">
                    Desde Bogotá · Equipaje incluido
                  </p>
                </div>

                <div className="flex flex-wrap tablet:flex-col items-center tablet:items-end justify-between gap-3 shrink-0">
                  <div className="tablet:text-right">
                    <span className="block text-xs leading-[1.4] text-[var(--ds-white)]/90">
                      Desde · Ida y vuelta
                    </span>
                    <span
                      key={currency}
                      className="text-2xl tablet:text-3xl font-extrabold text-[var(--ds-white)] avia-tabular leading-tight block animate-fade-in"
                    >
                      {formatCurrency(289900, currency)}
                    </span>
                  </div>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    aria-label="Ver vuelos con Avianca a Cartagena"
                    onClick={() =>
                      handleSelectAirlinePromo('Cartagena (CTG)', '2026-05-15', '2026-05-18', 'Avianca')
                    }
                  >
                    Ver vuelos
                  </Button>
                </div>
              </div>
            </article>
          </ScrollReveal>
        </section>

        {/* 3. Vuelos Baratos (Título azul primario + carrusel horizontal en todas las pantallas) */}
        <section className="max-w-[1280px] mx-auto px-4 tablet:px-8" aria-labelledby="flights-deals-heading">
          <ScrollReveal>
            <div className="flex flex-col desk:flex-row desk:items-end justify-between gap-4 mb-4">
              <div>
                <h2
                  id="flights-deals-heading"
                  className={SECTION_HEADING_CLASS}
                >
                  Vuelos baratos
                </h2>
                <p className={SECTION_SUBTITLE_CLASS}>
                  Tarifas ida y vuelta sujetas a disponibilidad desde distintas ciudades.
                </p>
              </div>

              <div className="flex items-center justify-start desk:justify-end shrink-0">
                <SegmentedSwitch
                  role="tablist"
                  ariaLabel="Alcance de destinos"
                  value={flightScope}
                  options={[
                    { value: 'Nacionales', label: 'Nacionales' },
                    { value: 'Internacionales', label: 'Internacionales' },
                  ]}
                  onChange={handleFlightScopeChange}
                />
              </div>

              {HOME_FAQS.length > 4 && (
                <div className="pt-2 text-center">
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => setShowAllFaqs((prev) => !prev)}
                  >
                    <span>{showAllFaqs ? 'Ver menos preguntas' : 'Ver todas las preguntas'}</span>
                    <FundamentalsIcon
                      name="keyboard_arrow_down"
                      className={`w-4 h-4 transition-transform duration-200 ${showAllFaqs ? 'rotate-180' : ''}`}
                    />
                  </Button>
                </div>
              )}
            </div>

            <div aria-live="polite" className="sr-only">
              {isLoadingFlights
                ? 'Cargando tarifas de vuelos disponibles'
                : `Mostrando vuelos ${flightScope.toLowerCase()} desde distintas ciudades`}
            </div>

            {isLoadingFlights ? (
              <div className="flex gap-4 overflow-hidden" role="status" aria-busy="true" aria-label="Cargando ofertas de vuelos">
                {[0, 1, 2, 3].map((idx) => (
                  <div
                    key={idx}
                    className="w-[74vw] tablet:w-[calc((100%-1rem)/2)] desk:w-[calc((100%-3rem)/4)] shrink-0 rounded-2xl border border-[var(--ds-gray-200)] overflow-hidden bg-[var(--ds-white)]"
                  >
                    <div className="h-36 avia-skeleton" />
                    <div className="p-4 space-y-3">
                      <div className="space-y-1.5">
                        <div className="h-4 w-3/5 rounded avia-skeleton" />
                        <div className="h-3.5 w-4/5 rounded avia-skeleton" />
                      </div>
                      <div className="pt-3 border-t border-[var(--ds-gray-200)]">
                        <div className="space-y-1.5">
                          <div className="h-3 w-20 rounded avia-skeleton" />
                          <div className="h-5 w-24 rounded avia-skeleton" />
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <>
                <div
                  ref={flightsTrackRef}
                  onScroll={flightsCarousel.sync}
                  className="flex gap-4 overflow-x-auto no-scrollbar avia-snap-track pt-1.5 pb-3 -mx-4 px-4 tablet:mx-0 tablet:px-0"
                >
                  {visibleFlightDeals.map((deal, idx) => {
                    const originCity = deal.origin.split(' (')[0];
                    return (
                      <button
                        key={deal.id}
                        type="button"
                        aria-label={`Vuelo desde ${originCity} a ${deal.destinationCity} desde ${formatCurrency(deal.priceCOP, currency)}`}
                        onClick={() => handleSelectFlightDeal(deal)}
                        style={{ '--avia-delay': `${Math.min(idx, 4) * 55}ms` } as React.CSSProperties}
                        className="avia-stagger-card avia-snap-item group w-[74vw] tablet:w-[calc((100%-1rem)/2)] desk:w-[calc((100%-3rem)/4)] min-w-0 shrink-0 text-left rounded-2xl border border-[var(--ds-gray-200)] bg-[var(--ds-white)] overflow-hidden hover:-translate-y-0.5 hover:border-[var(--ds-primary)]/50 hover:shadow-[var(--ds-shadow-lg)] active:scale-[0.99] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer flex flex-col"
                      >
                        <div className="h-36 w-full overflow-hidden avia-skeleton">
                          <img
                            src={deal.image}
                            alt={deal.alt}
                            loading="lazy"
                            className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                          />
                        </div>

                        <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                          <div className="space-y-1.5">
                            <h3 className="text-base tablet:text-lg font-bold text-[var(--ds-secondary)] group-hover:text-[var(--ds-primary)] transition-colors truncate">
                              {deal.destinationCity}
                            </h3>
                            <p className="flex items-center gap-1 text-sm leading-[1.4] font-medium text-[var(--ds-gray-800)] truncate">
                              <FundamentalsIcon name="flight_takeoff" className="w-4 h-4 text-[var(--ds-gray-700)] shrink-0" />
                              <span>Saliendo desde {originCity}</span>
                            </p>
                            <p className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs tablet:text-sm leading-[1.4] text-[var(--ds-gray-800)] avia-tabular">
                              <FundamentalsIcon name="schedule" className="w-3.5 h-3.5 text-[var(--ds-gray-700)] shrink-0" />
                              <span>{deal.duration}</span>
                              <span
                                className={`font-semibold ${deal.stopsLabel === 'Directo' ? 'text-[var(--ds-action)]' : 'text-[var(--ds-secondary)]'
                                  }`}
                              >
                                {deal.stopsLabel}
                              </span>
                              <span className="text-[var(--ds-gray-700)]">{deal.dateWindow}</span>
                            </p>
                          </div>

                          <div className="pt-3 border-t border-[var(--ds-gray-200)] text-left">
                            <span className="block text-xs leading-[1.4] text-[var(--ds-gray-800)]">
                              {deal.tripLabel} · por persona
                            </span>
                            <span className="text-xl font-extrabold text-[var(--ds-primary)] avia-tabular">
                              {formatCurrency(deal.priceCOP, currency)}
                            </span>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
                <CarouselFooter
                  pageCount={flightsCarousel.pageCount}
                  activePage={flightsCarousel.activePage}
                  label="Paginación de vuelos baratos"
                  onSelect={flightsCarousel.scrollToPage}
                  canScrollLeft={flightsCarousel.canScrollLeft}
                  canScrollRight={flightsCarousel.canScrollRight}
                  prevLabel="Ver vuelos anteriores"
                  nextLabel="Ver más vuelos"
                  onPrev={() => flightsCarousel.scrollByDirection('left', 'home_flights_carousel_prev')}
                  onNext={() => flightsCarousel.scrollByDirection('right', 'home_flights_carousel_next')}
                />
              </>
            )}
          </ScrollReveal>
        </section>

        {/* 3b. Banda compacta de Formas de Pago y Financiación */}
        <section
          id="medios-de-pago"
          className="max-w-[1280px] mx-auto px-4 tablet:px-8"
          aria-label="Medios de pago y opciones de financiación"
        >
          <ScrollReveal>
            <div className="rounded-xl border border-[var(--ds-gray-200)] bg-[var(--ds-surface)]/70 px-4 py-3.5 tablet:px-5 tablet:py-4 flex flex-col desk:flex-row desk:items-center justify-between gap-3.5">
              <div className="flex items-center gap-3 min-w-0">
                <span
                  aria-hidden="true"
                  className="w-9 h-9 rounded-lg bg-[var(--ds-white)] border border-[var(--ds-gray-200)] flex items-center justify-center text-[var(--ds-primary)] shrink-0"
                >
                  <FundamentalsIcon name="payments" className="w-4 h-4" />
                </span>
                <div className="min-w-0">
                  <h2 className="text-sm tablet:text-base font-bold text-[var(--ds-secondary)] leading-snug">
                    Pague como prefiera, 100 % respaldado
                  </h2>
                  <p className="text-xs tablet:text-sm text-[var(--ds-gray-800)] leading-[1.4]">
                    Débito PSE, crédito hasta en 36 cuotas y respaldo PlacetoPay.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-3 tablet:flex tablet:flex-wrap items-center gap-1.5 shrink-0">
                  <span className="inline-flex items-center justify-center px-2.5 min-h-[2.25rem] tablet:min-h-[2rem] rounded-lg bg-[var(--ds-white)] border border-[var(--ds-gray-200)]">
                    <img
                      src="/assets/payments/pse.png"
                      alt="PSE"
                      className="h-6 w-6 object-contain shrink-0"
                    />
                  </span>
                  {(['VISA', 'MASTERCARD', 'AMEX', 'DINERS CLUB'] as const).map((brand) => (
                    <span
                      key={brand}
                      className="inline-flex items-center justify-center px-2 min-h-[2.25rem] tablet:min-h-[2rem] rounded-lg bg-[var(--ds-white)] border border-[var(--ds-gray-200)]"
                    >
                      <CardBrandBadge brand={brand} />
                    </span>
                  ))}
                  <span className="inline-flex items-center justify-center px-2 min-h-[2.25rem] tablet:min-h-[2rem] rounded-lg bg-[var(--ds-white)] border border-[var(--ds-gray-200)]">
                    <span
                      role="img"
                      aria-label="PlacetoPay"
                      className="inline-block w-[68px] h-[16px] bg-[var(--ds-secondary)] shrink-0"
                      style={{
                        WebkitMaskImage: 'url("/assets/footer/logo_placetopay.png")',
                        maskImage: 'url("/assets/footer/logo_placetopay.png")',
                        WebkitMaskRepeat: 'no-repeat',
                        maskRepeat: 'no-repeat',
                        WebkitMaskPosition: 'center',
                        maskPosition: 'center',
                        WebkitMaskSize: 'contain',
                        maskSize: 'contain',
                      }}
                    />
                  </span>
              </div>

              {HOME_FAQS.length > 4 && (
                <div className="pt-2 text-center">
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => setShowAllFaqs((prev) => !prev)}
                  >
                    <span>{showAllFaqs ? 'Ver menos preguntas' : 'Ver todas las preguntas'}</span>
                    <FundamentalsIcon
                      name="keyboard_arrow_down"
                      className={`w-4 h-4 transition-transform duration-200 ${showAllFaqs ? 'rotate-180' : ''}`}
                    />
                  </Button>
                </div>
              )}
            </div>
          </ScrollReveal>
        </section>

        {/* 4. Dupla de Banners Visuales con Precio (CTAs unificados y scrim WCAG AA) */}
        <section className="max-w-[1280px] mx-auto px-4 tablet:px-8" aria-label="Ofertas destacadas de paquetes y vuelos">
          <ScrollReveal>
            <div className="mb-5">
              <h2 className={SECTION_HEADING_CLASS}>
                Escapadas y todo incluido
              </h2>
              <p className={SECTION_SUBTITLE_CLASS}>
                Paquetes con vuelo y alojamiento listos para cotizar.
              </p>
            </div>

            <div className="grid grid-cols-1 tablet:grid-cols-2 gap-5">
              {/* Banner A: San Andrés Todo Incluido */}
              <ScrollReveal>
                <article className="group relative rounded-2xl overflow-hidden min-h-[290px] tablet:min-h-[320px] flex flex-col justify-end p-6 tablet:p-7 bg-[var(--ds-secondary)] text-[var(--ds-white)]">
                  <img
                    src="/assets/home/san-andres.jpg"
                    alt="Playa de arena blanca y mar de siete colores en San Andrés"
                    loading="lazy"
                    className="absolute inset-0 w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
                  />
                  <div aria-hidden="true" className="avia-banner-scrim-card absolute inset-0" />

                  <div className="relative z-10 space-y-1.5">
                    <h3 className="text-xl tablet:text-2xl font-bold leading-snug text-[var(--ds-white)]">
                      San Andrés frente al mar
                    </h3>
                    <p className="text-sm tablet:text-base leading-[1.4] text-[var(--ds-white)]/95">
                      Bogotá · Directo + 4 noches todo incluido
                    </p>
                    <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <span className="block text-xs leading-[1.4] text-[var(--ds-white)]/90">
                          Desde · por persona
                        </span>
                        <span
                          key={currency}
                          className="text-xl tablet:text-2xl font-extrabold text-[var(--ds-white)] avia-tabular block leading-tight animate-fade-in"
                        >
                          {formatCurrency(1677000, currency)}
                        </span>
                      </div>
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        aria-label="Ver oferta San Andrés frente al mar"
                        onClick={() => handleSelectPromoPackage('San Andrés (ADZ)', '2026-06-19', '2026-06-23')}
                      >
                        Ver oferta
                      </Button>
                    </div>
                  </div>
                </article>
              </ScrollReveal>

              {/* Banner B: Riviera Maya / Cancún */}
              <ScrollReveal delayMs={80}>
                <article className="group relative rounded-2xl overflow-hidden min-h-[290px] tablet:min-h-[320px] flex flex-col justify-end p-6 tablet:p-7 bg-[var(--ds-secondary)] text-[var(--ds-white)]">
                  <img
                    src="https://images.unsplash.com/photo-1510097467424-192d713fd8b2?auto=format&fit=crop&w=1000&q=80"
                    alt="Costa caribeña con palmeras en Riviera Maya"
                    loading="lazy"
                    className="absolute inset-0 w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
                  />
                  <div aria-hidden="true" className="avia-banner-scrim-card absolute inset-0" />

                  <div className="relative z-10 space-y-1.5">
                    <h3 className="text-xl tablet:text-2xl font-bold leading-snug text-[var(--ds-white)]">
                      Riviera Maya · Resort 5 estrellas
                    </h3>
                    <p className="text-sm tablet:text-base leading-[1.4] text-[var(--ds-white)]/95">
                      Bogotá · Vuelo + 5 noches todo incluido
                    </p>
                    <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <span className="block text-xs leading-[1.4] text-[var(--ds-white)]/90">
                          Desde · por persona
                        </span>
                        <span
                          key={currency}
                          className="text-xl tablet:text-2xl font-extrabold text-[var(--ds-white)] avia-tabular block leading-tight animate-fade-in"
                        >
                          {formatCurrency(3073000, currency)}
                        </span>
                      </div>
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        aria-label="Ver paquete Riviera Maya Resort 5 estrellas"
                        onClick={() => handleSelectPromoPackage('Cancún (CUN)', '2026-07-24', '2026-07-29')}
                      >
                        Ver paquete
                      </Button>
                    </div>
                  </div>
                </article>
              </ScrollReveal>
            </div>
          </ScrollReveal>
        </section>

        {/* 5. Hospedajes Recomendados (carrusel horizontal en todas las pantallas con flechas y paginación) */}
        <section className="max-w-[1280px] mx-auto px-4 tablet:px-8" aria-labelledby="hotels-deals-heading">
          <ScrollReveal>
            <div className="mb-5">
              <h2
                id="hotels-deals-heading"
                className={SECTION_HEADING_CLASS}
              >
                Hospedajes recomendados
              </h2>
              <p className={SECTION_SUBTITLE_CLASS}>
                Propiedades seleccionadas con tarifa por noche para su estadía.
              </p>
            </div>

            <div
              ref={hotelsTrackRef}
              onScroll={hotelsCarousel.sync}
              className="flex gap-5 overflow-x-auto no-scrollbar avia-snap-track pt-1.5 pb-3 -mx-4 px-4 tablet:mx-0 tablet:px-0"
            >
              {HOTEL_DEALS.map((hotel, idx) => (
                <article
                  key={hotel.id}
                  style={{ '--avia-delay': `${Math.min(idx, 4) * 55}ms` } as React.CSSProperties}
                  className="avia-stagger-card avia-snap-item group w-[78vw] tablet:w-[calc((100%-1.25rem)/2)] desk:w-[calc((100%-2.5rem)/3)] min-w-0 shrink-0 rounded-2xl border border-[var(--ds-gray-200)] bg-[var(--ds-white)] overflow-hidden hover:-translate-y-0.5 hover:border-[var(--ds-primary)]/45 hover:shadow-[var(--ds-shadow-lg)] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] flex flex-col"
                >
                  <div className="h-44 w-full overflow-hidden avia-skeleton">
                    <img
                      src={hotel.image}
                      alt={hotel.alt}
                      loading="lazy"
                      className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>

                  <button
                    type="button"
                    aria-label={`Ver hospedaje ${hotel.name} en ${hotel.city} desde ${formatCurrency(hotel.pricePerNightCOP, currency)} por noche`}
                    onClick={() => handleSelectHotelDeal(hotel)}
                    className="p-4 flex-1 flex flex-col justify-between gap-3 text-left cursor-pointer"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <div
                          className="flex items-center gap-0.5"
                          aria-label={`Categoría ${hotel.stars} estrellas`}
                        >
                          {Array.from({ length: hotel.stars }).map((_, starIdx) => (
                            <Star
                              key={starIdx}
                              className="w-3.5 h-3.5 fill-[var(--ds-alert)] text-[var(--ds-alert)] shrink-0"
                              aria-hidden="true"
                            />
                          ))}
                        </div>
                        {hotel.discountPercent && (
                          <span className="text-xs leading-[1.4] font-bold text-[var(--ds-success-800)] avia-tabular">
                            -{hotel.discountPercent} %
                          </span>
                        )}
                      </div>
                      <h3 className="text-base tablet:text-lg font-bold text-[var(--ds-secondary)] group-hover:text-[var(--ds-primary)] transition-colors leading-snug">
                        {hotel.name}
                      </h3>
                      <p className="inline-flex items-center gap-1 text-sm leading-[1.4] text-[var(--ds-gray-800)]">
                        <FundamentalsIcon name="location_on" className="w-4 h-4 text-[var(--ds-gray-700)] shrink-0" />
                        <span>{hotel.city}</span>
                      </p>
                      <ul className="pt-1 space-y-1">
                        {hotel.perks.split(' · ').map((perk) => (
                          <li key={perk} className="flex items-center gap-1.5 text-sm leading-[1.4] text-[var(--ds-success-800)] font-medium">
                            <FundamentalsIcon name="check" className="w-4 h-4 shrink-0" />
                            <span>{perk}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="pt-3 border-t border-[var(--ds-gray-200)] text-left">
                      <div className="flex items-baseline justify-start gap-2">
                        <span className="block text-xs leading-[1.4] text-[var(--ds-gray-800)]">Desde</span>
                        {hotel.originalPriceCOP && (
                          <span className="text-xs leading-[1.4] text-[var(--ds-gray-700)] line-through avia-tabular">
                            {formatCurrency(hotel.originalPriceCOP, currency)}
                          </span>
                        )}
                      </div>
                      <div className="flex items-baseline justify-start gap-1">
                        <span className="text-xl font-extrabold text-[var(--ds-primary)] avia-tabular">
                          {formatCurrency(hotel.pricePerNightCOP, currency)}
                        </span>
                        <span className="text-xs leading-[1.4] text-[var(--ds-gray-800)]">por noche</span>
                      </div>
                    </div>
                  </button>
                </article>
              ))}
            </div>

            <CarouselFooter
              pageCount={hotelsCarousel.pageCount}
              activePage={hotelsCarousel.activePage}
              label="Paginación de hospedajes recomendados"
              onSelect={hotelsCarousel.scrollToPage}
              canScrollLeft={hotelsCarousel.canScrollLeft}
              canScrollRight={hotelsCarousel.canScrollRight}
              prevLabel="Ver hoteles anteriores"
              nextLabel="Ver más hoteles"
              onPrev={() => hotelsCarousel.scrollByDirection('left', 'home_hotels_carousel_prev')}
              onNext={() => hotelsCarousel.scrollByDirection('right', 'home_hotels_carousel_next')}
            />
          </ScrollReveal>
        </section>

        {/* 6. Preguntas Frecuentes (fondo suave alternado y 4 esenciales por defecto) */}
        <section
          id="ayuda-aviatur"
          className="bg-[var(--ds-surface)]/45 border-t border-[var(--ds-gray-200)]/70 py-10 tablet:py-12"
          aria-labelledby="faq-heading"
        >
          <ScrollReveal>
            <div className="max-w-[1280px] mx-auto px-4 tablet:px-8">
              <div className="mb-4">
                <h2 id="faq-heading" className={SECTION_HEADING_CLASS}>
                  Preguntas frecuentes
                </h2>
                <p className={SECTION_SUBTITLE_CLASS}>
                  Respuestas rápidas sobre pagos, reservas y equipaje.
                </p>
              </div>

              <div className="bg-[var(--ds-white)] rounded-2xl border border-[var(--ds-gray-200)] divide-y divide-[var(--ds-gray-200)] overflow-hidden">
                {(showAllFaqs ? HOME_FAQS : HOME_FAQS.slice(0, 4)).map((faq) => {
                  const isOpen = openFaqId === faq.id;
                  return (
                    <div key={faq.id}>
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        aria-controls={`panel-${faq.id}`}
                        onClick={() => {
                          setOpenFaqId(isOpen ? null : faq.id);
                          trackClarityEvent('home_faq_toggle');
                        }}
                        className="w-full flex items-center justify-between gap-4 px-5 py-3.5 min-h-[3.25rem] text-left cursor-pointer group hover:bg-[var(--ds-surface)]/50 transition-colors"
                      >
                        <span className="text-sm tablet:text-base font-semibold text-[var(--ds-secondary)] group-hover:text-[var(--ds-primary)] transition-colors">
                          {faq.question}
                        </span>
                        <FundamentalsIcon
                          name="keyboard_arrow_down"
                          className={`w-4 h-4 text-[var(--ds-gray-800)] shrink-0 transition-transform duration-200 ${isOpen ? 'rotate-180 text-[var(--ds-primary)]' : ''
                            }`}
                        />
                      </button>

                      <div id={`panel-${faq.id}`} className="avia-accordion-content" data-open={isOpen}>
                        <div className="avia-accordion-inner">
                          <p className="px-5 pb-4 text-sm tablet:text-base text-[var(--ds-gray-800)] leading-relaxed max-w-[78ch]">
                            {faq.answer}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {HOME_FAQS.length > 4 && (
                <div className="pt-2 text-center">
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => setShowAllFaqs((prev) => !prev)}
                  >
                    <span>{showAllFaqs ? 'Ver menos preguntas' : 'Ver todas las preguntas'}</span>
                    <FundamentalsIcon
                      name="keyboard_arrow_down"
                      className={`w-4 h-4 transition-transform duration-200 ${showAllFaqs ? 'rotate-180' : ''}`}
                    />
                  </Button>
                </div>
              )}
            </div>
          </ScrollReveal>
        </section>
      </div>

      {/* Floating Actions:
          - Phone & Tablet (<= 950px): Chat de Avi en la posición fija inferior derecha (Contacto está en el menú hamburguesa)
          - Desktop (951px+): Chat de Avi arriba + Botón de contacto abajo */}
      <div className="fixed bottom-4 right-4 z-30 flex flex-col items-end gap-2.5">
        <div className={`transition-opacity duration-150 ${helpOpen ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}>
          <AviChatWidget />
        </div>

        <div ref={helpRef} className="hidden desk:block relative">
          {helpOpen && (
            <div
              role="dialog"
              aria-label="Opciones rápidas de ayuda"
              className="absolute bottom-[calc(100%+0.625rem)] right-0 z-40 w-72 bg-white rounded-2xl border border-[var(--ds-gray-200)] shadow-[var(--ds-shadow-lg)] p-4 space-y-2.5 animate-scale-in"
            >
              <div className="flex items-center justify-between pb-2 border-b border-[var(--ds-gray-200)]">
                <p className="text-xs font-bold text-[var(--ds-secondary)]">¿En qué podemos ayudarle?</p>
                <button
                  type="button"
                  onClick={() => setHelpOpen(false)}
                  aria-label="Cerrar panel de ayuda"
                  className="w-8 h-8 rounded-full hover:bg-[var(--ds-surface)] flex items-center justify-center text-[var(--ds-gray-800)] cursor-pointer"
                >
                  <FundamentalsIcon name="close" className="w-4 h-4" />
                </button>
              </div>

              <Button
                type="button"
                variant="stroke"
                size="xs"
                fullWidth
                onClick={() => {
                  setHelpOpen(false);
                  showToast(brand.whatsappToastTitle, 'Un asesor atenderá su solicitud en instantes.', 'info');
                }}
                className="justify-start px-3 min-h-[2.75rem] font-bold"
              >
                <FundamentalsIcon name="whatsapp" className="w-4 h-4 text-[var(--ds-primary)] shrink-0" />
                <span>{brand.whatsappLabel}</span>
              </Button>

              <button
                type="button"
                onClick={() => {
                  setHelpOpen(false);
                  navigateTo('dashboard/mis-reservas');
                }}
                className="w-full flex items-center gap-2.5 px-3 min-h-[2.75rem] rounded-xl bg-[var(--ds-surface)] hover:bg-[var(--ds-primary-50)] text-[var(--ds-secondary)] text-xs font-semibold cursor-pointer transition-colors"
              >
                <FundamentalsIcon name="confirmation_number" className="w-4 h-4 text-[var(--ds-primary)] shrink-0" />
                <span>Ver Mis reservas y facturación</span>
              </button>

              <a
                href={brand.supportPhoneHref}
                className="w-full flex items-center gap-2.5 px-3 min-h-[2.75rem] rounded-xl bg-[var(--ds-surface)] hover:bg-[var(--ds-primary-50)] text-[var(--ds-secondary)] text-xs font-semibold transition-colors avia-tabular"
              >
                <FundamentalsIcon name="call" className="w-4 h-4 text-[var(--ds-primary)] shrink-0" />
                <span>{brand.supportPhoneDisplay}</span>
              </a>
            </div>
          )}

          <button
            type="button"
            aria-expanded={helpOpen}
            aria-haspopup="dialog"
            aria-label="¿Necesita ayuda?"
            onClick={() => {
              setHelpOpen((prev) => !prev);
              trackClarityEvent('home_help_popover_toggle');
            }}
            className="flex items-center gap-2 bg-white border border-[var(--color-avia-border)] shadow-md hover:shadow-lg rounded-full p-1.5 tablet:pl-2 tablet:pr-4 min-h-[2.75rem] text-xs font-bold text-[var(--ds-secondary)] transition-all cursor-pointer active:scale-[0.97]"
          >
            <span
              aria-hidden="true"
              className="w-8 h-8 rounded-full bg-[var(--ds-primary)] text-white flex items-center justify-center shrink-0"
            >
              <FundamentalsIcon name="chat" className="w-4 h-4" />
            </span>
            <span className="hidden tablet:inline">¿Necesita ayuda?</span>
          </button>
        </div>
      </div>
    </div>
  );
};
