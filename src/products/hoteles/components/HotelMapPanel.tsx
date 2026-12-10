import React, { useState } from 'react';
import { Headphones, Minus, Plus } from 'lucide-react';
import { formatCurrency } from '@shared/utils/currency';
import type { CurrencyCode } from '@shared/types';
import type { AvailabilityHotel } from './HotelAvailabilityCard';

export interface HotelMapPanelProps {
  hotels: AvailabilityHotel[];
  currency: CurrencyCode;
  selectedHotelId: string | null;
  visibleOnMobile: boolean;
  onSelectPin: (hotelId: string) => void;
  onSelectHotel: (hotel: AvailabilityHotel) => void;
  onHelpClick: () => void;
}

export const HotelMapPanel: React.FC<HotelMapPanelProps> = ({
  hotels,
  currency,
  selectedHotelId,
  visibleOnMobile,
  onSelectPin,
  onSelectHotel,
  onHelpClick,
}) => {
  const [mapZoom, setMapZoom] = useState(1);
  const selectedHotel = hotels.find((h) => h.id === selectedHotelId) || null;

  return (
    <div
      className={`${
        visibleOnMobile ? 'block' : 'hidden desk:block'
      } desk:sticky desk:top-[124px] h-[calc(100dvh-210px)] min-h-[480px] rounded-[var(--ds-radius-16)] overflow-hidden border border-[var(--ds-gray-200)] relative bg-[#BEE3F8]`}
    >
      <img
        src="/assets/hoteles-dispo/map-bg.png"
        alt="Mapa de hoteles disponibles"
        style={{ transform: `scale(${mapZoom})` }}
        className="w-full h-full object-cover transition-transform duration-300"
      />

      {/* Top Center Results Pill */}
      <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-white px-4 py-1.5 rounded-[var(--ds-radius-8)] shadow-md text-xs sm:text-sm font-semibold text-[var(--ds-secondary)] z-10">
        {hotels.length} Resultados
      </div>

      {/* Price Pins */}
      {hotels.map((hotel) => {
        const isSelected = selectedHotelId === hotel.id;
        return (
          <button
            key={hotel.id}
            type="button"
            onClick={() => onSelectPin(hotel.id)}
            style={{ top: hotel.mapPos.top, left: hotel.mapPos.left }}
            className={`absolute -translate-x-1/2 -translate-y-1/2 px-3 py-1.5 rounded-full text-xs font-bold shadow-md transition-transform whitespace-nowrap cursor-pointer ${
              isSelected
                ? 'bg-[var(--ds-primary)] text-white scale-110 z-20'
                : 'bg-white text-[var(--ds-secondary)] hover:scale-105 z-10'
            }`}
          >
            {formatCurrency(hotel.totalPriceCOP, currency).replace('$', '')}{' '}
            {currency}
          </button>
        );
      })}

      {/* Zoom Controls */}
      <div className="absolute top-4 right-4 flex flex-col gap-1.5 z-20">
        <button
          type="button"
          onClick={() => setMapZoom((z) => Math.min(1.5, z + 0.15))}
          aria-label="Acercar mapa"
          className="w-9 h-9 rounded-full bg-white shadow-md flex items-center justify-center text-[var(--ds-secondary)] hover:bg-[var(--ds-surface)] cursor-pointer"
        >
          <Plus className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => setMapZoom((z) => Math.max(1, z - 0.15))}
          aria-label="Alejar mapa"
          className="w-9 h-9 rounded-full bg-white shadow-md flex items-center justify-center text-[var(--ds-secondary)] hover:bg-[var(--ds-surface)] cursor-pointer"
        >
          <Minus className="w-4 h-4" />
        </button>
      </div>

      {/* Bottom-right "¿Necesita ayuda?" Floating Button */}
      <button
        type="button"
        onClick={onHelpClick}
        className="absolute bottom-4 right-4 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white shadow-[0_2px_10px_rgba(0,0,0,0.15)] text-xs sm:text-sm font-medium text-[var(--ds-secondary)] hover:bg-[var(--ds-surface)] cursor-pointer z-20"
      >
        <Headphones
          className="w-4 h-4 text-[var(--ds-secondary)]"
          aria-hidden="true"
        />
        <span>¿Necesita ayuda?</span>
      </button>

      {/* Selected Hotel Map Card Preview */}
      {selectedHotel && (
        <div className="absolute bottom-16 left-4 right-4 bg-white rounded-[var(--ds-radius-12)] shadow-xl p-3 flex items-center gap-3 z-20">
          <img
            src={selectedHotel.images[0]}
            alt={selectedHotel.name}
            className="w-16 h-16 rounded-[var(--ds-radius-8)] object-cover shrink-0"
          />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-bold text-[var(--ds-secondary)] truncate">
              {selectedHotel.name}
            </p>
            <p className="text-sm font-bold text-[var(--ds-primary)]">
              {formatCurrency(selectedHotel.totalPriceCOP, currency)} {currency}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onSelectHotel(selectedHotel)}
            className="min-h-[38px] px-4 py-1.5 rounded-full bg-[var(--ds-action)] hover:bg-[var(--ds-action-hover)] text-white text-xs font-medium cursor-pointer shrink-0"
          >
            Ver habitaciones
          </button>
        </div>
      )}
    </div>
  );
};
