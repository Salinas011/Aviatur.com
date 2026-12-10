import React, { useState } from 'react';
import {
  BedDouble,
  Check,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Star,
  Users,
} from 'lucide-react';
import { formatCurrency } from '@shared/utils/currency';
import type { CurrencyCode } from '@shared/types';

export interface AvailabilityHotel {
  id: string;
  name: string;
  stars: number;
  zone: string;
  freeCancellationUntil?: string;
  totalPriceCOP: number;
  nightlyPriceCOP: number;
  roomsCount: number;
  adultsCount: number;
  images: string[];
  distanceKm: number;
  mapPos: { top: string; left: string };
  isSuggested?: boolean;
}

export interface HotelAvailabilityCardProps {
  hotel: AvailabilityHotel;
  currency: CurrencyCode;
  isSelected?: boolean;
  onSelect: (hotel: AvailabilityHotel) => void;
  onViewOnMap: (hotelId: string) => void;
}

export const HotelAvailabilityCard: React.FC<HotelAvailabilityCardProps> = ({
  hotel,
  currency,
  isSelected = false,
  onSelect,
  onViewOnMap,
}) => {
  const [imgIdx, setImgIdx] = useState(0);
  const currentImg = hotel.images[imgIdx % hotel.images.length];

  const cycleImage = (e: React.MouseEvent, delta: number) => {
    e.stopPropagation();
    setImgIdx((prev) => (prev + delta + hotel.images.length) % hotel.images.length);
  };

  return (
    <article
      onClick={() => onSelect(hotel)}
      className={`group bg-[var(--ds-white)] rounded-[var(--ds-radius-16)] border overflow-hidden flex flex-col sm:flex-row cursor-pointer transition-all ${
        isSelected
          ? 'border-[var(--ds-primary)] shadow-[0_0_0_2px_rgba(0,92,185,0.2)]'
          : 'border-[var(--ds-gray-200)] shadow-[0_1px_7px_rgba(0,0,0,0.08)] hover:border-[var(--ds-primary)]'
      }`}
    >
      {/* Card Image with Carousel Arrows & Dots */}
      <div className="relative w-full sm:w-[230px] h-[200px] sm:h-auto shrink-0 bg-[var(--ds-gray-100)] overflow-hidden">
        <img
          src={currentImg}
          alt={hotel.name}
          className="w-full h-full object-cover"
        />
        {hotel.isSuggested && (
          <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[var(--ds-primary)] text-white text-[11px] font-semibold shadow-sm">
            Opción sugerida
          </span>
        )}
        {hotel.images.length > 1 && (
          <>
            <button
              type="button"
              onClick={(e) => cycleImage(e, -1)}
              aria-label={`Imagen anterior de ${hotel.name}`}
              className="absolute left-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/95 text-[var(--ds-secondary)] shadow flex items-center justify-center sm:opacity-0 sm:group-hover:opacity-100 transition-opacity cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={(e) => cycleImage(e, 1)}
              aria-label={`Siguiente imagen de ${hotel.name}`}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/95 text-[var(--ds-secondary)] shadow flex items-center justify-center sm:opacity-0 sm:group-hover:opacity-100 transition-opacity cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </>
        )}
        <div
          aria-hidden="true"
          className="absolute bottom-2.5 left-1/2 -translate-x-1/2 flex items-center gap-1.5"
        >
          {Array.from({ length: 5 }).map((_, i) => (
            <span
              key={i}
              className={`h-1.5 rounded-full transition-all ${
                i === imgIdx % 5 ? 'w-3.5 bg-white' : 'w-1.5 bg-white/60'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Card Info + Price Split */}
      <div className="flex-1 p-4 flex flex-col sm:flex-row justify-between gap-4 min-w-0">
        {/* Middle Info */}
        <div className="flex flex-col justify-between gap-3 min-w-0">
          <div className="space-y-1.5">
            <h2 className="text-base sm:text-lg font-bold text-[var(--ds-secondary)] leading-[1.3]">
              {hotel.name}
            </h2>
            <div
              className="flex items-center gap-0.5"
              aria-label={`${hotel.stars} estrellas`}
            >
              {Array.from({ length: hotel.stars }).map((_, idx) => (
                <Star
                  key={idx}
                  className="w-4 h-4 fill-[#F5B82E] text-[#F5B82E]"
                  aria-hidden="true"
                />
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-[var(--ds-gray-800)]">
              <span className="inline-flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{hotel.zone}</span>
              </span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onViewOnMap(hotel.id);
                }}
                className="font-semibold text-[var(--ds-primary)] hover:underline cursor-pointer"
              >
                Ver en mapa
              </button>
            </div>
            <div className="flex items-center gap-3 text-xs sm:text-sm text-[var(--ds-gray-800)] pt-0.5">
              <span className="inline-flex items-center gap-1">
                <BedDouble className="w-3.5 h-3.5" aria-hidden="true" />
                <span>
                  {hotel.roomsCount}{' '}
                  {hotel.roomsCount === 1 ? 'habitación' : 'habitaciones'}
                </span>
              </span>
              <span className="inline-flex items-center gap-1">
                <Users className="w-3.5 h-3.5" aria-hidden="true" />
                <span>
                  {hotel.adultsCount}{' '}
                  {hotel.adultsCount === 1 ? 'adulto' : 'adultos'}
                </span>
              </span>
            </div>
          </div>

          {hotel.freeCancellationUntil && (
            <p className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-[var(--ds-success-600)]">
              <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Cancelación gratis hasta {hotel.freeCancellationUntil}</span>
            </p>
          )}
        </div>

        {/* Right Price Column */}
        <div className="sm:border-l sm:border-dashed sm:border-[#D9D9D9] sm:pl-4 flex flex-col justify-start sm:items-end sm:text-right shrink-0 sm:min-w-[135px]">
          <span className="text-xs text-[var(--ds-gray-800)]">
            Total noches desde
          </span>
          <span className="text-xl font-bold text-[var(--ds-primary)] leading-tight mt-0.5">
            {formatCurrency(hotel.totalPriceCOP, currency)}
          </span>
          <span className="text-base font-bold text-[var(--ds-primary)] leading-tight">
            {currency}
          </span>
          <span className="text-xs text-[var(--ds-gray-800)] mt-1">
            {formatCurrency(hotel.nightlyPriceCOP, currency)} {currency} / noche
          </span>
        </div>
      </div>
    </article>
  );
};
