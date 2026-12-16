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
import {
  SupportChannelsWidget,
} from './SupportChannelsWidget';
import { trackClarityEvent } from '@shared/utils/clarity';
import { Star } from 'lucide-react';
import {
  FLIGHT_DEALS,
  HOTEL_DEALS,
  HOME_FAQS,
  HOTEL_HOME_FAQS,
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
  'text-xl tablet:text-2xl desk:text-[28px] font-bold text-[var(--ds-secondary)] leading-tight tracking-tight';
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

function getLocalTodayISO(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

function addDaysISO(baseIso: string, days: number): string {
  const parts = baseIso.split('-').map(Number);
  const dt = parts.length === 3 ? new Date(Date.UTC(parts[0], parts[1] - 1, parts[2])) : new Date();
  dt.setUTCDate(dt.getUTCDate() + days);
  return dt.toISOString().slice(0, 10);
}

function ensureFutureDateRange(
  startIso: string,
  endIso?: string,
  minGapDays = 0
): { start: string; end: string; adjusted: boolean } {
  const todayIso = getLocalTodayISO();
  let spanDays = minGapDays;
  if (startIso && endIso) {
    const startMs = Date.parse(`${startIso}T00:00:00Z`);
    const endMs = Date.parse(`${endIso}T00:00:00Z`);
    if (Number.isFinite(startMs) && Number.isFinite(endMs) && endMs >= startMs) {
      spanDays = Math.max(minGapDays, Math.round((endMs - startMs) / 86400000));
    }
  }
  if (!startIso || startIso < todayIso) {
    const nextStart = addDaysISO(todayIso, 3);
    const nextEnd = endIso ? addDaysISO(nextStart, Math.max(1, spanDays)) : '';
    return { start: nextStart, end: nextEnd, adjusted: true };
  }
  if (endIso && minGapDays > 0 && endIso <= startIso) {
    return { start: startIso, end: addDaysISO(startIso, minGapDays), adjusted: true };
  }
  return { start: startIso, end: endIso ?? '', adjusted: false };
}

export const HomeSections: React.FC = () => {
  const {
    activeVertical,
    currency,
    performSearch,
    performHotelSearch,
    recentSearches,
    removeRecentSearch,
    recentHotelSearches,
    removeRecentHotelSearch,
    showToast,
  } = useApp();

  const isHoteles = activeVertical === 'Hoteles';

  const VERTICAL_PROMO_MAP: Record<
    string,
    { badge: string; title: string; subtitle: string; priceLabel: string; priceCOP: number; cta: string; image: string; alt: string }
  > = {
    Hoteles: {
      badge: 'Estadía destacada',
      title: 'Estadías en Cartagena',
      subtitle: 'Desayuno incluido · Cancelación flexible',
      priceLabel: 'Desde · por noche',
      priceCOP: 389000,
      cta: 'Ver hoteles',
      image: '/assets/hoteles-home/banner-2.png',
      alt: 'Calles coloniales y cúpula histórica en Cartagena de Indias',
    },
    'Vuelo + hotel': {
      badge: 'Tarifa combinada',
      title: 'Vuelo + hotel a Cartagena',
      subtitle: 'Desde Bogotá · 3 noches con desayuno incluido',
      priceLabel: 'Desde · por persona',
      priceCOP: 1290000,
      cta: 'Ver combinación',
      image: '/assets/hoteles-home/banner-2.png',
      alt: 'Calles coloniales de Cartagena de Indias',
    },
    Paquetes: {
      badge: 'Todo incluido',
      title: 'Paquetes turísticos a San Andrés',
      subtitle: 'Vuelo directo + hotel frente al mar',
      priceLabel: 'Desde · por persona',
      priceCOP: 1677000,
      cta: 'Ver paquetes',
      image: '/assets/home/san-andres.jpg',
      alt: 'Playa de arena blanca en San Andrés',
    },
    Cruceros: {
      badge: 'Salida especial',
      title: 'Cruceros por el Caribe sin visa',
      subtitle: 'Embarque desde Cartagena · Todo incluido a bordo',
      priceLabel: 'Desde · por persona',
      priceCOP: 2890000,
      cta: 'Ver cruceros',
      image: '/assets/home/san-andres.jpg',
      alt: 'Mar Caribe en ruta de crucero',
    },
    Autos: {
      badge: 'Kilometraje libre',
      title: 'Alquiler de vehículos en Colombia',
      subtitle: 'Recogida en aeropuerto · Cobertura básica incluida',
      priceLabel: 'Desde · por día',
      priceCOP: 169000,
      cta: 'Ver vehículos',
      image: '/assets/home/medellin.jpg',
      alt: 'Ruta panorámica para viaje en auto',
    },
    Parques: {
      badge: 'Entradas oficiales',
      title: 'Parques temáticos en Orlando',
      subtitle: 'Universal Orlando Resort y Walt Disney World',
      priceLabel: 'Desde · por día',
      priceCOP: 540000,
      cta: 'Ver entradas',
      image: '/assets/hoteles-home/banner-1.png',
      alt: 'Destino turístico en Estados Unidos',
    },
    Asistencia: {
      badge: 'Cobertura internacional',
      title: 'Tarjeta de asistencia al viajero',
      subtitle: 'Atención médica 24/7 y respaldo ante imprevistos',
      priceLabel: 'Desde · por día',
      priceCOP: 29900,
      cta: 'Cotizar asistencia',
      image: '/assets/hoteles-home/banner-2.png',
      alt: 'Viaje seguro con cobertura internacional',
    },
  };
  const promoBanner = VERTICAL_PROMO_MAP[activeVertical];

  // Flight deals state
  const selectedOrigin = DEFAULT_ORIGIN;
  const [flightScope, setFlightScope] = useState<'Nacionales' | 'Internacionales'>('Nacionales');
  const [isLoadingFlights, setIsLoadingFlights] = useState(false);

  // FAQs accordion state
  const [openFaqId, setOpenFaqId] = useState<string | null>(null);

  // Help floating popover & carousels
  const [helpOpen, setHelpOpen] = useState(false);
  const [removingRecentIdx, setRemovingRecentIdx] = useState<number | null>(null);
  const removeRecentTimerRef = useRef<number | null>(null);
  const [recentTrackRef, recentCarousel] = useCarouselTrack(
    `${isHoteles ? recentHotelSearches.length : recentSearches.length}-${activeVertical}`
  );
  const [flightsTrackRef, flightsCarousel] = useCarouselTrack(`${flightScope}-${isLoadingFlights}`);
  const [hotelsTrackRef, hotelsCarousel] = useCarouselTrack(`${HOTEL_DEALS.length}-${activeVertical}`);

  useEffect(() => {
    return () => {
      if (removeRecentTimerRef.current !== null) {
        window.clearTimeout(removeRecentTimerRef.current);
      }
    };
  }, []);

  const handleRemoveRecent = (idx: number) => {
    if (removingRecentIdx !== null) return;
    setRemovingRecentIdx(idx);
    removeRecentTimerRef.current = window.setTimeout(() => {
      if (isHoteles) {
        removeRecentHotelSearch(idx);
      } else {
        removeRecentSearch(idx);
      }
      setRemovingRecentIdx(null);
      removeRecentTimerRef.current = null;
    }, 240);
  };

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
    if (isHoteles) {
      performHotelSearch({
        destination: dest.split(' (')[0],
        checkIn: dep,
        checkOut: ret,
        guests: 2,
        adults: 2,
        children: 0,
        rooms: 1,
        paymentMode: 'online',
      });
      return;
    }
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

  const activeRecentCount = isHoteles ? recentHotelSearches.length : recentSearches.length;

  const hotelsDealsSection = (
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
            <button
              key={hotel.id}
              type="button"
              aria-label={`Ver hospedaje ${hotel.name} en ${hotel.city} desde ${formatCurrency(hotel.pricePerNightCOP, currency)} por noche`}
              onClick={() => handleSelectHotelDeal(hotel)}
              style={{ '--avia-delay': `${Math.min(idx, 4) * 55}ms` } as React.CSSProperties}
              className="avia-stagger-card avia-snap-item group w-[78vw] tablet:w-[calc((100%-1.25rem)/2)] desk:w-[calc((100%-2.5rem)/3)] min-w-0 shrink-0 rounded-2xl border border-[var(--ds-gray-200)] bg-[var(--ds-white)] overflow-hidden hover:-translate-y-0.5 hover:border-[var(--ds-primary)]/45 hover:shadow-[var(--ds-shadow-lg)] active:scale-[0.99] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] flex flex-col text-left cursor-pointer"
            >
              <div className="relative h-44 w-full overflow-hidden avia-skeleton">
                <img
                  src={hotel.image}
                  alt={hotel.alt}
                  loading="lazy"
                  className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                />
              </div>

              <div className="p-4 flex-1 w-full min-w-0 flex flex-col justify-between gap-3">
                <div className="space-y-1.5 min-w-0">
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
                    {hotel.discountPercent ? (
                      <span className="inline-flex items-center rounded-full bg-[var(--ds-destructive-50)] px-2.5 py-0.5 text-xs font-semibold text-[var(--ds-destructive)] border border-[var(--ds-destructive)]/15 shrink-0">
                        Hasta {hotel.discountPercent} % de dto.
                      </span>
                    ) : null}
                  </div>
                  <h3 className="text-base tablet:text-lg font-bold text-[var(--ds-secondary)] leading-snug line-clamp-2 [overflow-wrap:anywhere]">
                    {hotel.name}
                  </h3>
                  <p className="flex items-center gap-1 text-sm leading-[1.4] text-[var(--ds-gray-800)] truncate">
                    <FundamentalsIcon name="location_on" className="w-4 h-4 text-[var(--ds-gray-700)] shrink-0" />
                    <span className="truncate">{hotel.city}</span>
                  </p>
                  <div className="flex items-center gap-1.5 pt-0.5 text-xs leading-[1.4]">
                    <span className="inline-flex items-center px-1.5 py-0.5 rounded-md bg-[var(--ds-secondary)] text-[var(--ds-white)] font-bold avia-tabular">
                      {hotel.ratingScore.toFixed(1)}
                    </span>
                    <span className="font-semibold text-[var(--ds-secondary)]">
                      {hotel.ratingLabel}
                    </span>
                    <span className="text-[var(--ds-gray-700)] avia-tabular">
                      ({hotel.reviewsCount} reseñas)
                    </span>
                  </div>
                </div>

                <div className="pt-3 border-t border-[var(--ds-gray-200)] text-left">
                  <div className="flex items-center gap-2">
                    <span className="text-xs leading-[1.4] text-[var(--ds-gray-800)]">Desde</span>
                    {hotel.originalPriceCOP ? (
                      <span className="text-xs leading-[1.4] text-[var(--ds-gray-600)] line-through avia-tabular">
                        {formatCurrency(hotel.originalPriceCOP, currency)}
                      </span>
                    ) : null}
                  </div>
                  <div className="flex items-baseline justify-start gap-1">
                    <span
                      key={currency}
                      className="text-xl font-extrabold text-[var(--ds-primary)] avia-tabular leading-tight animate-fade-in"
                    >
                      {formatCurrency(hotel.pricePerNightCOP, currency)}
                    </span>
                    <span className="text-xs leading-[1.4] text-[var(--ds-gray-800)]">/ noche</span>
                  </div>
                </div>
              </div>
            </button>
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
  );

  return (
    <div className="bg-[var(--ds-white)] overflow-x-clip">
      <div className="pt-6 pb-0 tablet:pt-8 desk:pt-10 space-y-10 tablet:space-y-12 desk:space-y-14">
        {/* 1. Continúe su búsqueda (carrusel horizontal de una sola fila con entrada escalonada rápida) */}
        {activeRecentCount > 0 && (
          <section className="max-w-[1280px] mx-auto px-4 tablet:px-8" aria-labelledby="recent-searches-heading">
            <ScrollReveal>
              <div className="mb-4">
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

              <div
                ref={recentTrackRef}
                onScroll={recentCarousel.sync}
                className="flex gap-3 overflow-x-auto no-scrollbar avia-snap-track pt-1.5 pb-3 -mx-4 px-4 tablet:mx-0 tablet:px-0"
              >
                {isHoteles
                  ? recentHotelSearches.slice(0, 8).map((item, idx) => {
                    const destCity = item.destination.split(',')[0].split(' (')[0];
                    const dateLabel = `${formatRecentDate(item.checkIn)} – ${formatRecentDate(item.checkOut)}`;
                    const isRemoving = removingRecentIdx === idx;

                    return (
                      <div
                        key={`htl-${item.destination}-${item.checkIn}-${idx}`}
                        style={{ '--avia-delay': `${Math.min(idx, 4) * 50}ms` } as React.CSSProperties}
                        className={`avia-stagger-card avia-snap-item group relative min-w-0 shrink-0 transition-[width,opacity,transform,margin] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] ${isRemoving
                          ? 'w-0 opacity-0 scale-95 -mr-3 pointer-events-none overflow-hidden'
                          : 'w-[78vw] tablet:w-[300px] opacity-100 scale-100'
                          }`}
                      >
                        <button
                          type="button"
                          aria-label={`Retomar búsqueda de hotel en ${destCity}, ${dateLabel}`}
                          onClick={() => {
                            trackClarityEvent('home_recent_search_click');
                            const safeDates = ensureFutureDateRange(item.checkIn, item.checkOut, 1);
                            if (safeDates.adjusted) {
                              showToast(
                                'Fechas actualizadas',
                                'Ajustamos su búsqueda reciente a próximas fechas disponibles.',
                                'info'
                              );
                            }
                            performHotelSearch({
                              ...item,
                              checkIn: safeDates.start,
                              checkOut: safeDates.end,
                            });
                          }}
                          className="w-full h-full flex items-stretch gap-3 p-2.5 pr-9 min-h-[5.5rem] rounded-2xl border border-[var(--ds-gray-200)] bg-[var(--ds-white)] hover:-translate-y-0.5 hover:border-[var(--ds-primary)]/50 hover:shadow-[var(--ds-shadow-lg)] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] text-left cursor-pointer"
                        >
                          <img
                            src={getDestinationImage(item.destination)}
                            alt={`Destino ${destCity}`}
                            className="w-24 self-stretch rounded-xl object-cover shrink-0 avia-skeleton group-hover:scale-[1.03] transition-transform duration-300"
                          />
                          <div className="min-w-0 flex-1 space-y-1">
                            <span className="inline-block text-xs leading-[1.4] font-bold text-[var(--ds-primary)]">
                              Hoteles
                            </span>
                            <p className="text-sm tablet:text-base font-bold text-[var(--ds-secondary)] truncate">
                              {destCity}
                            </p>
                            <p className="flex items-center gap-1.5 text-sm leading-[1.4] text-[var(--ds-gray-800)] avia-tabular truncate">
                              <FundamentalsIcon name="calendar_month" className="w-3.5 h-3.5 text-[var(--ds-gray-700)] shrink-0" />
                              <span>{dateLabel}</span>
                            </p>
                            <p className="flex items-center gap-1.5 text-sm text-[var(--ds-gray-800)] avia-tabular truncate">
                              <FundamentalsIcon name="person" className="w-3.5 h-3.5 text-[var(--ds-gray-700)] shrink-0" />
                              <span>
                                {item.guests} {item.guests === 1 ? 'huésped' : 'huéspedes'} · {item.rooms} {item.rooms === 1 ? 'hab.' : 'habs.'}
                              </span>
                            </p>
                          </div>
                        </button>
                        <button
                          type="button"
                          disabled={isRemoving}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleRemoveRecent(idx);
                          }}
                          aria-label={`Quitar búsqueda ${destCity}`}
                          className="absolute top-2 right-2 w-7 h-7 rounded-full flex items-center justify-center text-[var(--ds-gray-600)] hover:text-[var(--ds-secondary)] hover:bg-[var(--ds-surface)] transition-colors cursor-pointer"
                        >
                          <FundamentalsIcon name="close" className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    );
                  })
                  : recentSearches.slice(0, 8).map((item, idx) => {
                    const originCity = item.origin.split(' (')[0];
                    const destCity = item.destination.split(' (')[0];
                    const dateLabel =
                      item.tripType === 'oneWay' || !item.returnDate
                        ? `${formatRecentDate(item.departureDate)} · Solo ida`
                        : `${formatRecentDate(item.departureDate)} – ${formatRecentDate(item.returnDate)}`;

                    const isRemoving = removingRecentIdx === idx;

                    return (
                      <div
                        key={`${item.origin}-${item.destination}-${idx}`}
                        style={{ '--avia-delay': `${Math.min(idx, 4) * 50}ms` } as React.CSSProperties}
                        className={`avia-stagger-card avia-snap-item group relative min-w-0 shrink-0 transition-[width,opacity,transform,margin] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] ${isRemoving
                          ? 'w-0 opacity-0 scale-95 -mr-3 pointer-events-none overflow-hidden'
                          : 'w-[78vw] tablet:w-[300px] opacity-100 scale-100'
                          }`}
                      >
                        <button
                          type="button"
                          aria-label={`Retomar búsqueda de ${item.vertical.toLowerCase()}: ${originCity} a ${destCity}, ${dateLabel}`}
                          onClick={() => {
                            trackClarityEvent('home_recent_search_click');
                            const safeDates = ensureFutureDateRange(
                              item.departureDate,
                              item.tripType === 'oneWay' ? undefined : item.returnDate,
                              0
                            );
                            if (safeDates.adjusted) {
                              showToast(
                                'Fechas actualizadas',
                                'Ajustamos su búsqueda reciente a próximas fechas disponibles.',
                                'info'
                              );
                            }
                            performSearch({
                              ...item,
                              departureDate: safeDates.start,
                              returnDate: item.tripType === 'oneWay' ? '' : safeDates.end,
                            });
                          }}
                          className="w-full h-full flex items-stretch gap-3 p-2.5 pr-9 min-h-[5.5rem] rounded-2xl border border-[var(--ds-gray-200)] bg-[var(--ds-white)] hover:-translate-y-0.5 hover:border-[var(--ds-primary)]/50 hover:shadow-[var(--ds-shadow-lg)] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] text-left cursor-pointer"
                        >
                          <img
                            src={getDestinationImage(item.destination)}
                            alt={`Destino ${destCity}`}
                            className="w-24 self-stretch rounded-xl object-cover shrink-0 avia-skeleton group-hover:scale-[1.03] transition-transform duration-300"
                          />
                          <div className="min-w-0 flex-1 space-y-1">
                            <span className="inline-block text-xs leading-[1.4] font-bold text-[var(--ds-primary)]">
                              {item.vertical}
                            </span>
                            <p className="text-sm tablet:text-base font-bold text-[var(--ds-secondary)] truncate">
                              {originCity} → {destCity}
                            </p>
                            <p className="flex items-center gap-1.5 text-sm leading-[1.4] text-[var(--ds-gray-800)] avia-tabular truncate">
                              <FundamentalsIcon name="calendar_month" className="w-3.5 h-3.5 text-[var(--ds-gray-700)] shrink-0" />
                              <span>{dateLabel}</span>
                            </p>
                            <p className="flex items-center gap-1.5 text-sm text-[var(--ds-gray-800)] avia-tabular truncate">
                              <FundamentalsIcon name="person" className="w-3.5 h-3.5 text-[var(--ds-gray-700)] shrink-0" />
                              <span>
                                {item.passengersCount} {item.passengersCount === 1 ? 'pasajero' : 'pasajeros'} · {item.cabinClass}
                              </span>
                            </p>
                          </div>
                        </button>
                        <button
                          type="button"
                          disabled={isRemoving}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleRemoveRecent(idx);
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
            <article className="relative rounded-2xl overflow-hidden min-h-[220px] tablet:min-h-[235px] flex flex-col justify-between gap-6 p-6 tablet:p-9 bg-[var(--ds-secondary)] text-[var(--ds-white)]">
              <img
                src={promoBanner?.image ?? '/assets/hoteles-home/banner-2.png'}
                alt={promoBanner?.alt ?? 'Calles coloniales y cúpula histórica en Cartagena de Indias'}
                loading="lazy"
                className="absolute inset-0 w-full h-full object-cover object-center"
              />
              <div aria-hidden="true" className="avia-banner-scrim-wide absolute inset-0" />

              <div className="relative z-10 self-start">
                {promoBanner ? (
                  <span className="inline-flex items-center rounded-full bg-[var(--ds-white)]/15 backdrop-blur-sm px-3 py-1 text-xs font-semibold text-[var(--ds-white)] border border-[var(--ds-white)]/30">
                    {promoBanner.badge}
                  </span>
                ) : (
                  <PartnerAirlineLogo
                    code="AVIANCA"
                    className="brightness-0 invert drop-shadow-xs"
                  />
                )}
              </div>

              <div className="relative z-10 w-full flex flex-col tablet:flex-row tablet:items-end justify-between gap-5">
                <div className="max-w-[34rem] space-y-1.5">
                  <h2 className="text-xl tablet:text-2xl desk:text-[28px] font-bold leading-snug text-[var(--ds-white)]">
                    {promoBanner?.title ?? 'Vuelos a Cartagena'}
                  </h2>
                  <p className="text-sm tablet:text-base leading-[1.4] text-[var(--ds-white)]/95">
                    {promoBanner?.subtitle ?? 'Desde Bogotá · Equipaje incluido'}
                  </p>
                </div>

                <div className="flex flex-wrap tablet:flex-col items-center tablet:items-end justify-between gap-3 shrink-0">
                  <div className="tablet:text-right">
                    <span className="block text-xs leading-[1.4] text-[var(--ds-white)]/90">
                      {promoBanner?.priceLabel ?? 'Desde · Ida y vuelta'}
                    </span>
                    <span
                      key={currency}
                      className="text-2xl tablet:text-3xl font-extrabold text-[var(--ds-white)] avia-tabular leading-tight block animate-fade-in"
                    >
                      {formatCurrency(promoBanner?.priceCOP ?? 289900, currency)}
                    </span>
                  </div>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    aria-label={promoBanner ? promoBanner.cta : 'Ver vuelos con Avianca a Cartagena'}
                    onClick={() => {
                      if (isHoteles) {
                        trackClarityEvent('home_promo_banner_click');
                        performHotelSearch({
                          destination: 'Cartagena',
                          checkIn: '2026-05-15',
                          checkOut: '2026-05-18',
                          guests: 2,
                          adults: 2,
                          children: 0,
                          rooms: 1,
                          paymentMode: 'online',
                        });
                        return;
                      }
                      if (promoBanner) {
                        trackClarityEvent('home_promo_banner_click');
                        showToast(promoBanner.title, promoBanner.subtitle, 'info');
                        return;
                      }
                      handleSelectAirlinePromo('Cartagena (CTG)', '2026-05-15', '2026-05-18', 'Avianca');
                    }}
                  >
                    {promoBanner?.cta ?? 'Ver vuelos'}
                  </Button>
                </div>
              </div>
            </article>
          </ScrollReveal>
        </section>

        {/* 3. Sección principal según vertical: Hospedajes recomendados en Hoteles, Vuelos baratos en el resto */}
        {isHoteles ? hotelsDealsSection : (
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
                    Tarifas ida y vuelta en rutas nacionales e internacionales, sujetas a disponibilidad.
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
                          <div className="relative h-36 w-full overflow-hidden avia-skeleton">
                            <img
                              src={deal.image}
                              alt={deal.alt}
                              loading="lazy"
                              className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                            />
                          </div>

                          <div className="p-4 flex-1 min-w-0 flex flex-col justify-between gap-3">
                            <div className="space-y-1 min-w-0">
                              <h3 className="text-base tablet:text-lg font-bold text-[var(--ds-secondary)] line-clamp-2 [overflow-wrap:anywhere]">
                                {deal.destinationCity}
                              </h3>
                              <p className="flex items-center gap-1 text-sm leading-[1.4] font-medium text-[var(--ds-gray-800)] truncate">
                                <FundamentalsIcon name="flight_takeoff" className="w-4 h-4 text-[var(--ds-gray-700)] shrink-0" />
                                <span>Desde {originCity}</span>
                              </p>
                              <p className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-sm leading-[1.4] avia-tabular">
                                <span className="font-semibold text-[var(--ds-secondary)]">
                                  {deal.stopsLabel}
                                </span>
                                <span className="text-[var(--ds-gray-500)]" aria-hidden="true">·</span>
                                <span className="text-[var(--ds-gray-700)]">{deal.dateWindow}</span>
                              </p>
                            </div>

                            <div className="pt-3 border-t border-[var(--ds-gray-200)] text-left">
                              <span className="block text-xs leading-[1.4] text-[var(--ds-gray-800)]">
                                {deal.tripLabel}
                              </span>
                              <span
                                key={currency}
                                className="text-xl font-extrabold text-[var(--ds-primary)] avia-tabular block leading-tight animate-fade-in"
                              >
                                {formatCurrency(deal.priceCOP, currency)}
                              </span>
                              <span className="block text-xs leading-[1.4] text-[var(--ds-gray-700)]">
                                Por pasajero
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
        )}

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
                <article className="group relative rounded-2xl overflow-hidden min-h-[290px] tablet:min-h-[320px] flex flex-col justify-between gap-6 p-6 tablet:p-7 bg-[var(--ds-secondary)] text-[var(--ds-white)]">
                  <img
                    src="/assets/home/san-andres.jpg"
                    alt="Playa de arena blanca y mar de siete colores en San Andrés"
                    loading="lazy"
                    className="absolute inset-0 w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
                  />
                  <div aria-hidden="true" className="avia-banner-scrim-card absolute inset-0" />

                  <div className="relative z-10 self-start">
                    <PartnerAirlineLogo
                      code="LATAM"
                      className="brightness-0 invert drop-shadow-xs"
                    />
                  </div>

                  <div className="relative z-10 space-y-1.5">
                    <span className="inline-flex items-center rounded-full bg-[var(--ds-white)]/15 backdrop-blur-sm px-2.5 py-0.5 text-xs font-semibold text-[var(--ds-white)] border border-[var(--ds-white)]/30">
                      Hasta 20 % de dto.
                    </span>
                    <h3 className="text-xl tablet:text-2xl font-bold leading-snug text-[var(--ds-white)]">
                      San Andrés frente al mar
                    </h3>
                    <p className="text-sm tablet:text-base leading-[1.4] text-[var(--ds-white)]/95">
                      Bogotá · Directo + 4 noches todo incluido
                    </p>
                    <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs leading-[1.4] text-[var(--ds-white)]/90">
                            Desde · por persona
                          </span>
                          <span className="text-xs leading-[1.4] text-[var(--ds-white)]/75 line-through avia-tabular">
                            {formatCurrency(2096000, currency)}
                          </span>
                        </div>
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
                <article className="group relative rounded-2xl overflow-hidden min-h-[290px] tablet:min-h-[320px] flex flex-col justify-between gap-6 p-6 tablet:p-7 bg-[var(--ds-secondary)] text-[var(--ds-white)]">
                  <img
                    src="https://images.unsplash.com/photo-1510097467424-192d713fd8b2?auto=format&fit=crop&w=1000&q=80"
                    alt="Costa caribeña con palmeras en Riviera Maya"
                    loading="lazy"
                    className="absolute inset-0 w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
                  />
                  <div aria-hidden="true" className="avia-banner-scrim-card absolute inset-0" />

                  <div className="relative z-10 self-start">
                    <PartnerAirlineLogo
                      code="COPA"
                      className="brightness-0 invert drop-shadow-xs"
                    />
                  </div>

                  <div className="relative z-10 space-y-1.5">
                    <span className="inline-flex items-center rounded-full bg-[var(--ds-white)]/15 backdrop-blur-sm px-2.5 py-0.5 text-xs font-semibold text-[var(--ds-white)] border border-[var(--ds-white)]/30">
                      Hasta 25 % de dto.
                    </span>
                    <h3 className="text-xl tablet:text-2xl font-bold leading-snug text-[var(--ds-white)]">
                      Riviera Maya · Resort 5 estrellas
                    </h3>
                    <p className="text-sm tablet:text-base leading-[1.4] text-[var(--ds-white)]/95">
                      Bogotá · Vuelo + 5 noches todo incluido
                    </p>
                    <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs leading-[1.4] text-[var(--ds-white)]/90">
                            Desde · por persona
                          </span>
                          <span className="text-xs leading-[1.4] text-[var(--ds-white)]/75 line-through avia-tabular">
                            {formatCurrency(4097000, currency)}
                          </span>
                        </div>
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

        {/* 5. Hospedajes Recomendados (en Vuelos/general; en Hoteles ya se muestran en la posición 3) */}
        {!isHoteles && hotelsDealsSection}

        {/* 5b. Banda compacta de Formas de Pago y Financiación */}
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
                  <p className="text-sm text-[var(--ds-gray-800)] leading-[1.4]">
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
            </div>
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
                  {isHoteles
                    ? 'Respuestas rápidas sobre reservas, pagos y estadías.'
                    : 'Respuestas rápidas sobre pagos, reservas y equipaje.'}
                </p>
              </div>

              <div className="bg-[var(--ds-white)] rounded-2xl border border-[var(--ds-gray-200)] divide-y divide-[var(--ds-gray-200)] overflow-hidden">
                {(isHoteles ? HOTEL_HOME_FAQS : HOME_FAQS).map((faq) => {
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

        <SupportChannelsWidget open={helpOpen} onOpenChange={setHelpOpen} />
      </div>
    </div>
  );
};
