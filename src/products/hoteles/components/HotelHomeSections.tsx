import React, { useRef, useState } from 'react';
import { useApp } from '@aviatur/context/AppContext';
import { ScrollReveal } from '@shared/components/ScrollReveal';
import {
  User,
  BedDouble,
  ChevronLeft,
  ChevronRight,
  ConciergeBell,
  Building2,
  CircleDollarSign,
  LayoutGrid,
  RefreshCw,
} from 'lucide-react';

interface RecentHotelSearch {
  id: string;
  city: string;
  dates: string;
  guests: number;
  rooms: number;
  destinationValue: string;
}

const RECENT_HOTEL_SEARCHES: RecentHotelSearch[] = [
  {
    id: 'recent-paris',
    city: 'París',
    dates: '20 Feb. 27 - 25 Feb. 27',
    guests: 4,
    rooms: 1,
    destinationValue: 'París, Isla de Francia, Francia (fr)',
  },
  {
    id: 'recent-berlin',
    city: 'Berlín',
    dates: '01 Mar. 27 - 06 Mar. 27',
    guests: 3,
    rooms: 2,
    destinationValue: 'Berlín, Alemania (de)',
  },
  {
    id: 'recent-amsterdam',
    city: 'Ámsterdam',
    dates: '15 Abr. 27 - 20 Abr. 27',
    guests: 6,
    rooms: 3,
    destinationValue: 'Ámsterdam, Países Bajos (nl)',
  },
  {
    id: 'recent-dublin',
    city: 'Dublín',
    dates: '10 May. 27 - 15 May. 27',
    guests: 2,
    rooms: 1,
    destinationValue: 'Dublín, Irlanda (ie)',
  },
];

const FLIGHT_BANNERS = [
  {
    id: 'banner-ny',
    title: 'Vuele a Nueva York: escápese y viva luces infinitas',
    image: '/assets/hoteles-home/banner-1.png',
    alt: 'Vista panorámica de rascacielos en Nueva York',
    destination: 'Nueva York (JFK)',
  },
  {
    id: 'banner-ctg',
    title: 'Paquete Cartagena: arena blanca y noches llenas de magia',
    image: '/assets/hoteles-home/banner-2.png',
    alt: 'Calles coloniales de Cartagena de Indias',
    destination: 'Cartagena (CTG)',
  },
  {
    id: 'banner-islas',
    title: 'Hotel las Islas: Un destino ideal para escaparse',
    image: '/assets/hoteles-home/banner-3.png',
    alt: 'Cabañas frente al mar en Hotel Las Islas, Barú',
    destination: 'Hotel Las Islas',
    isHotelRoomList: true,
  },
];

const HOTEL_RECOMMENDED_CARDS = [
  {
    id: 'hotel-rec-1',
    title: 'Reconecte con la naturaleza',
    subtitle: 'Barú, Colombia',
    cta: 'Reservar ahora',
    image: '/assets/hoteles-home/card-1.png',
    alt: 'Piscina privada rodeada de vegetación tropical en Barú, Colombia',
    isRoomList: true,
  },
  {
    id: 'hotel-rec-2',
    title: 'Donde sus sueños se hacen realidad',
    subtitle: 'Estancias de lujo en Madrid',
    cta: 'Ver disponibilidad',
    image: '/assets/hoteles-home/card-2.png',
    alt: 'Atardecer sobre avenida principal y arco monumental en Madrid',
    destinationValue: 'Madrid, Comunidad de Madrid, España (es)',
  },
  {
    id: 'hotel-rec-3',
    title: 'Experiencia Radisson',
    subtitle: 'Atención a los pequeños detalles',
    cta: 'Reservar ahora',
    image: '/assets/hoteles-home/card-3.png',
    alt: 'Recepción moderna de hotel Radisson con iluminación cálida',
    destinationValue: 'Bogotá, Cundinamarca, Colombia (co)',
  },
  {
    id: 'hotel-rec-4',
    title: 'Plan de ensueño del Carlton',
    subtitle: 'Pensadas para su descanso y confort',
    cta: 'Buscar hotel',
    image: '/assets/hoteles-home/card-4.png',
    alt: 'Habitación y zona de descanso en hotel Carlton',
    destinationValue: 'Medellín, Antioquia, Colombia (co)',
  },
  {
    id: 'hotel-rec-5',
    title: 'Luna Resorts',
    subtitle: 'Encanto y romance bajo el cielo estrellado.',
    cta: 'Reservar ahora',
    image: '/assets/hoteles-home/card-5.png',
    alt: 'Resort iluminado junto al mar al anochecer',
    destinationValue: 'Cartagena de Indias, Bolívar, Colombia (co)',
  },
  {
    id: 'hotel-rec-6',
    title: 'Oceanique Hotels',
    subtitle: 'Frente al mar para escapadas memorables.',
    cta: 'Reservar ahora',
    image: '/assets/hoteles-home/card-6.png',
    alt: 'Terraza frente al océano en Oceanique Hotels',
    destinationValue: 'Cartagena de Indias, Dique, Colombia (co)',
  },
];

export interface HotelHomeSectionsProps {
  onSelectDestination?: (destination: string) => void;
}

export const HotelHomeSections: React.FC<HotelHomeSectionsProps> = ({
  onSelectDestination,
}) => {
  const { navigateTo, performSearch, recentHotelSearches, showToast } = useApp();
  const carouselRef = useRef<HTMLDivElement>(null);
  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(true);

  const displayedRecentSearches: RecentHotelSearch[] = [
    ...recentHotelSearches.map((s, idx) => ({
      id: `saved-hotel-${idx}-${s.destination}`,
      city: s.destination.split(',')[0].trim(),
      dates: `${s.checkIn} - ${s.checkOut}`,
      guests: s.guests,
      rooms: s.rooms,
      destinationValue: s.destination,
    })),
    ...RECENT_HOTEL_SEARCHES,
  ].slice(0, 4);

  const updateScrollButtons = () => {
    const el = carouselRef.current;
    if (!el) return;
    setCanScrollPrev(el.scrollLeft > 8);
    setCanScrollNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 8);
  };

  const scrollCarousel = (direction: 'prev' | 'next') => {
    const el = carouselRef.current;
    if (!el) return;
    const step = 413;
    el.scrollBy({
      left: direction === 'next' ? step : -step,
      behavior: 'smooth',
    });
  };

  const handleSelectDest = (dest: string) => {
    if (onSelectDestination) {
      onSelectDestination(dest);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      showToast('Destino seleccionado', `Se cargó "${dest}" en el buscador.`);
    }
  };

  return (
    <div className="bg-[var(--ds-white)] pt-6 tablet:pt-8 desk:pt-10">
      <div className="max-w-[1280px] mx-auto px-4 tablet:px-8 space-y-12 tablet:space-y-16 desk:space-y-20 pb-12 tablet:pb-16">
        {/* 1. Búsquedas recientes */}
        <section aria-labelledby="recent-searches-heading" className="pt-2 space-y-6">
          <div className="space-y-3">
            <h2
              id="recent-searches-heading"
              className="text-xl sm:text-2xl font-bold text-[var(--ds-primary)] leading-[1.5]"
            >
              Búsquedas recientes
            </h2>
            <p className="text-sm sm:text-base text-[#2F2F2F] leading-[1.5]">
              Vuelva a ver los destinos que ha buscado recientemente en Aviatur
            </p>
          </div>

          <div className="flex gap-4 sm:gap-6 overflow-x-auto pb-2 desk:grid desk:grid-cols-4 desk:overflow-visible">
            {displayedRecentSearches.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectDest(item.destinationValue)}
                className="min-w-[236px] shrink-0 desk:min-w-0 bg-[var(--ds-white)] border border-[#D9D9D9] hover:border-[var(--ds-primary)] rounded-[var(--ds-radius-16)] px-4 py-3 text-left flex flex-col gap-1 transition-colors cursor-pointer"
              >
                <span className="text-base font-medium text-[var(--ds-secondary)] leading-[1.5]">
                  {item.city}
                </span>
                <span className="text-sm text-[#2F2F2F] leading-[1.5]">
                  {item.dates}
                </span>
                <div className="flex items-center gap-3 text-sm text-[var(--ds-gray-800)] pt-0.5">
                  <span className="inline-flex items-center gap-1">
                    <User className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Huéspedes {item.guests}</span>
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <BedDouble className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Habitaciones {item.rooms}</span>
                  </span>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* 2. Recomendados Aviatur — Banners (compartido con Home de Vuelos) */}
        <ScrollReveal>
          <section aria-labelledby="hotel-banners-heading" className="space-y-6">
            <div className="space-y-3">
              <h2
                id="hotel-banners-heading"
                className="text-xl sm:text-2xl font-bold text-[var(--ds-primary)] leading-[1.5]"
              >
                Recomendados Aviatur
              </h2>
              <p className="text-sm sm:text-base text-[#2F2F2F] leading-[1.5]">
                Variedad de ofertas y destinos seleccionados para usted
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {FLIGHT_BANNERS.map((banner, idx) => (
                <button
                  key={banner.id}
                  type="button"
                  onClick={() => {
                    if (banner.isHotelRoomList) {
                      navigateTo('hoteles/room-list');
                    } else {
                      performSearch({
                        vertical: 'Vuelos',
                        tripType: 'roundTrip',
                        origin: 'Bogotá (BOG)',
                        destination: banner.destination,
                        departureDate: '2026-12-10',
                        returnDate: '2026-12-15',
                        passengersCount: 2,
                        cabinClass: 'Económica',
                      });
                    }
                  }}
                  style={{ '--avia-delay': `${idx * 60}ms` } as React.CSSProperties}
                  className="avia-stagger-card group relative h-[230px] rounded-[var(--ds-radius-16)] overflow-hidden flex flex-col justify-end px-4 py-6 text-left cursor-pointer"
                >
                  <img
                    src={banner.image}
                    alt={banner.alt}
                    className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-b from-[#001E32]/0 via-[#001E32]/60 to-[#001E32]/80"
                  />
                  <span className="relative z-10 text-lg font-bold text-white leading-[1.5]">
                    {banner.title}
                  </span>
                </button>
              ))}
            </div>

            {/* Full-width bottom banner */}
            <button
              type="button"
              onClick={() => navigateTo('hoteles/room-list')}
              className="group relative w-full h-[230px] rounded-[var(--ds-radius-16)] overflow-hidden flex flex-col justify-end px-4 sm:px-6 py-6 text-left cursor-pointer"
            >
              <img
                src="/assets/hoteles-home/banner-4.png"
                alt="Muelle sobre el mar al atardecer con luces cálidas"
                className="absolute inset-0 w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-500"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-b from-[#001E32]/0 via-[#001E32]/60 to-[#001E32]/80"
              />
              <span className="relative z-10 text-lg font-bold text-white leading-[1.5]">
                Descubra la libertad de cómo y dónde viajar. Reserve aquí
              </span>
            </button>
          </section>
        </ScrollReveal>

        {/* 3. Recomendados Aviatur — Carrusel de Hoteles */}
        <ScrollReveal>
          <section aria-labelledby="hotel-carousel-heading" className="space-y-8">
            <div className="space-y-3">
              <h2
                id="hotel-carousel-heading"
                className="text-xl sm:text-2xl font-bold text-[var(--ds-primary)] leading-[1.5]"
              >
                Recomendados Aviatur
              </h2>
              <p className="text-sm sm:text-base text-[#2F2F2F] leading-[1.5]">
                En Aviatur encuentre opciones para reservar vuelos, hoteles, paquetes
                turísticos, cruceros, asistencias de viaje y experiencias en destino,
                con el respaldo de una agencia de viajes colombiana y asesoría
                especializada para cada etapa de su viaje.
              </p>
            </div>

            <div
              ref={carouselRef}
              onScroll={updateScrollButtons}
              className="flex gap-6 overflow-x-auto pb-2 snap-x snap-mandatory scroll-smooth"
            >
              {HOTEL_RECOMMENDED_CARDS.map((card, idx) => (
                <article
                  key={card.id}
                  style={{ '--avia-delay': `${Math.min(idx, 4) * 55}ms` } as React.CSSProperties}
                  className="avia-stagger-card group relative shrink-0 w-[288px] sm:w-[389px] h-[440px] sm:h-[594px] rounded-[var(--ds-radius-16)] shadow-[0_0_10px_0_rgba(0,94,192,0.21)] overflow-hidden flex flex-col justify-end px-4 py-6 snap-start"
                >
                  <img
                    src={card.image}
                    alt={card.alt}
                    className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-b from-[#042A44]/0 to-[#042A44]/75"
                  />
                  <div className="relative z-10 flex flex-col items-start gap-6">
                    <div className="space-y-1 text-white">
                      <h3 className="text-base font-bold leading-[1.5]">
                        {card.title}
                      </h3>
                      <p className="text-sm sm:text-base font-normal leading-[1.5]">
                        {card.subtitle}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        if (card.isRoomList) {
                          navigateTo('hoteles/room-list');
                        } else if (card.destinationValue) {
                          handleSelectDest(card.destinationValue);
                        }
                      }}
                      className="min-h-[44px] px-8 py-3 rounded-full bg-[var(--ds-action)] hover:bg-[var(--ds-action-hover)] text-white text-sm sm:text-base font-medium transition-colors cursor-pointer"
                    >
                      {card.cta}
                    </button>
                  </div>
                </article>
              ))}
            </div>

            {/* Carousel Controls */}
            <div className="flex items-center justify-end gap-4">
              <button
                type="button"
                onClick={() => scrollCarousel('prev')}
                disabled={!canScrollPrev}
                aria-label="Ver hoteles anteriores"
                className="w-11 h-11 rounded-full bg-white border border-[#D9D9D9] flex items-center justify-center text-[var(--ds-secondary)] hover:bg-[var(--ds-surface)] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed transition-colors"
              >
                <ChevronLeft className="w-[18px] h-[18px]" />
              </button>
              <button
                type="button"
                onClick={() => scrollCarousel('next')}
                disabled={!canScrollNext}
                aria-label="Ver más hoteles recomendados"
                className="w-11 h-11 rounded-full bg-white border border-[#D9D9D9] flex items-center justify-center text-[var(--ds-secondary)] hover:bg-[var(--ds-surface)] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed transition-colors"
              >
                <ChevronRight className="w-[18px] h-[18px]" />
              </button>
            </div>
          </section>
        </ScrollReveal>
      </div>

      {/* 4. Consejos para una estancia perfecta (Full-bleed surface) */}
      <ScrollReveal>
        <section
          aria-labelledby="hotel-faq-heading"
          className="bg-[var(--ds-surface)] py-10 px-4 sm:px-8"
        >
          <div className="max-w-[1280px] mx-auto space-y-6">
            <div className="text-center space-y-3 max-w-[68ch] mx-auto">
              <h2
                id="hotel-faq-heading"
                className="text-xl sm:text-2xl font-bold text-[var(--ds-primary)] leading-[1.5]"
              >
                Consejos para una estancia perfecta
              </h2>
              <p className="text-sm sm:text-base text-[#2F2F2F] leading-[1.5]">
                Descubra tips prácticos sobre accesibilidad, servicios, políticas y
                más para asegurar una experiencia inolvidable en nuestros hoteles.
              </p>
            </div>

            {/* Top 3 Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <article className="bg-[var(--ds-white)] rounded-[var(--ds-radius-16)] shadow-[0_1px_7px_rgba(0,0,0,0.1)] px-4 py-6 flex flex-col items-center text-center gap-4">
                <ConciergeBell
                  className="w-8 h-8 text-[var(--ds-primary)]"
                  aria-hidden="true"
                />
                <h3 className="text-base font-bold text-[var(--ds-secondary)] leading-[1.5]">
                  ¿Cómo reservo?
                </h3>
                <p className="text-sm sm:text-base text-[#2F2F2F] leading-[1.5]">
                  Elegir el hotel adecuado es crucial para cualquier tipo de viaje.
                  Aviatur ofrece opciones con ubicación ideal, comodidad, buen
                  servicio y precios accesibles.
                </p>
              </article>

              <article className="bg-[var(--ds-white)] rounded-[var(--ds-radius-16)] shadow-[0_1px_7px_rgba(0,0,0,0.1)] px-4 py-6 flex flex-col items-center text-center gap-4">
                <Building2
                  className="w-8 h-8 text-[var(--ds-primary)]"
                  aria-hidden="true"
                />
                <h3 className="text-base font-bold text-[var(--ds-secondary)] leading-[1.5]">
                  Hoteles
                </h3>
                <p className="text-sm sm:text-base text-[#2F2F2F] leading-[1.5]">
                  Aviatur ofrece variedad de alojamientos para todos los gustos:
                  hoteles baratos, céntricos, complejos de lujo y resorts todo
                  incluido, ideales para vacaciones.
                </p>
              </article>

              <article className="bg-[var(--ds-white)] rounded-[var(--ds-radius-16)] shadow-[0_1px_7px_rgba(0,0,0,0.1)] px-4 py-6 flex flex-col items-center text-center gap-4">
                <CircleDollarSign
                  className="w-8 h-8 text-[var(--ds-primary)]"
                  aria-hidden="true"
                />
                <h3 className="text-base font-bold text-[var(--ds-secondary)] leading-[1.5]">
                  Reservar habitación
                </h3>
                <div className="text-sm sm:text-base text-[#2F2F2F] leading-[1.5] space-y-1">
                  <p>
                    <strong className="font-medium">Pago en línea:</strong> Escribir
                    el nombre del hotel y ajustar el precio.
                  </p>
                  <p>
                    <strong className="font-medium">Pago en destino:</strong> Filtrar
                    por categoría y ubicación según necesidades.
                  </p>
                </div>
              </article>
            </div>

            {/* Bottom 2 Centered Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-[820px] mx-auto">
              <article className="bg-[var(--ds-white)] rounded-[var(--ds-radius-16)] shadow-[0_1px_7px_rgba(0,0,0,0.1)] px-4 py-6 flex flex-col items-center text-center gap-4">
                <LayoutGrid
                  className="w-8 h-8 text-[var(--ds-primary)]"
                  aria-hidden="true"
                />
                <h3 className="text-base font-bold text-[var(--ds-secondary)] leading-[1.5]">
                  Un millón de opciones
                </h3>
                <p className="text-sm sm:text-base text-[#2F2F2F] leading-[1.5]">
                  Aviatur tiene un millón de alojamientos en 85,000 destinos, con
                  pago en el hotel y mismas tarifas que Booking. Las reservas son
                  confiables y garantizan un viaje inolvidable.
                </p>
              </article>

              <article className="bg-[var(--ds-white)] rounded-[var(--ds-radius-16)] shadow-[0_1px_7px_rgba(0,0,0,0.1)] px-4 py-6 flex flex-col items-center text-center gap-4">
                <RefreshCw
                  className="w-8 h-8 text-[var(--ds-primary)]"
                  aria-hidden="true"
                />
                <h3 className="text-base font-bold text-[var(--ds-secondary)] leading-[1.5]">
                  Reserva flexible
                </h3>
                <p className="text-sm sm:text-base text-[#2F2F2F] leading-[1.5]">
                  Aviatur brinda opciones de reserva con cancelación flexible,
                  múltiples métodos de pago y confirmación inmediata para mayor
                  tranquilidad al viajar.
                </p>
              </article>
            </div>
          </div>
        </section>
      </ScrollReveal>
    </div>
  );
};
