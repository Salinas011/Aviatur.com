import React, { useState } from 'react';
import { MapPin, Minus, Plus } from 'lucide-react';
import { HotelModalShell } from './HotelModalShell';

interface HotelMapModalProps {
  isOpen: boolean;
  onClose: () => void;
  hotelName: string;
  location: string;
  mapPreviewImage: string;
}

export const HotelMapModal: React.FC<HotelMapModalProps> = ({
  isOpen,
  onClose,
  hotelName,
  location,
  mapPreviewImage,
}) => {
  const [zoom, setZoom] = useState(1);

  return (
    <HotelModalShell
      isOpen={isOpen}
      onClose={onClose}
      ariaLabel={`Ubicación de ${hotelName}`}
      maxWidthClass="max-w-[1120px]"
    >
      <div className="space-y-4">
        <div className="flex flex-col tablet:flex-row tablet:items-center justify-between gap-2">
          <h2 className="text-xl font-bold text-[var(--ds-primary)]">
            Ubicación del alojamiento
          </h2>
          <p className="text-xs text-[var(--ds-gray-800)] flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-[var(--ds-gray-700)] shrink-0" />
            <span>{location}</span>
          </p>
        </div>

        <div className="relative rounded-2xl overflow-hidden border border-[var(--ds-gray-200)] h-[55dvh] min-h-[300px] bg-[var(--ds-surface)]">
          <img
            src={mapPreviewImage}
            alt={`Mapa ampliado de ${hotelName}`}
            className="w-full h-full object-cover transition-transform duration-200"
            style={{ transform: `scale(${zoom})` }}
          />

          <div className="absolute right-3 top-3 flex flex-col gap-1.5">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(1.8, Number((z + 0.2).toFixed(2))))}
              aria-label="Acercar mapa"
              className="w-10 h-10 rounded-lg bg-white shadow border border-[var(--ds-gray-200)] flex items-center justify-center text-[var(--ds-secondary)] hover:bg-[var(--ds-surface)] cursor-pointer"
            >
              <Plus className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(1, Number((z - 0.2).toFixed(2))))}
              aria-label="Alejar mapa"
              className="w-10 h-10 rounded-lg bg-white shadow border border-[var(--ds-gray-200)] flex items-center justify-center text-[var(--ds-secondary)] hover:bg-[var(--ds-surface)] cursor-pointer"
            >
              <Minus className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </HotelModalShell>
  );
};
