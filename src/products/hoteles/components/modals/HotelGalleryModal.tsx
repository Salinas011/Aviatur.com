import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, MapPin, Star } from 'lucide-react';
import { HotelModalShell } from './HotelModalShell';

interface HotelGalleryModalProps {
  isOpen: boolean;
  onClose: () => void;
  hotelName: string;
  location: string;
  stars: number;
  images: string[];
}

export const HotelGalleryModal: React.FC<HotelGalleryModalProps> = ({
  isOpen,
  onClose,
  hotelName,
  location,
  stars,
  images,
}) => {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  const handleClose = () => {
    setSelectedIndex(null);
    onClose();
  };

  return (
    <HotelModalShell
      isOpen={isOpen}
      onClose={handleClose}
      ariaLabel={`Galería de fotos de ${hotelName}`}
      maxWidthClass="max-w-[1120px]"
    >
      <div className="space-y-4">
        <div>
          <h2 className="text-xl font-bold text-[var(--ds-primary)]">{hotelName}</h2>
          <p className="text-xs tablet:text-sm text-[var(--ds-gray-800)] flex items-center gap-1.5 mt-1">
            <MapPin className="w-4 h-4 text-[var(--ds-gray-700)] shrink-0" />
            <span>{location}</span>
          </p>
          <div className="flex items-center gap-1 mt-1.5" aria-label={`${stars} estrellas`}>
            {Array.from({ length: stars }).map((_, i) => (
              <Star key={i} className="w-4 h-4 fill-[var(--ds-alert)] text-[var(--ds-alert)]" />
            ))}
          </div>
        </div>

        {selectedIndex !== null ? (
          <div className="space-y-3">
            <div className="relative rounded-xl overflow-hidden bg-[var(--ds-surface)] aspect-[16/9] max-h-[55dvh]">
              <img
                src={images[selectedIndex]}
                alt={`${hotelName} - imagen ${selectedIndex + 1}`}
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={() =>
                  setSelectedIndex((prev) =>
                    prev === null ? 0 : prev === 0 ? images.length - 1 : prev - 1
                  )
                }
                aria-label="Imagen anterior"
                className="absolute left-3 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/90 hover:bg-white text-[var(--ds-secondary)] flex items-center justify-center shadow cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() =>
                  setSelectedIndex((prev) =>
                    prev === null ? 0 : prev === images.length - 1 ? 0 : prev + 1
                  )
                }
                aria-label="Siguiente imagen"
                className="absolute right-3 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/90 hover:bg-white text-[var(--ds-secondary)] flex items-center justify-center shadow cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs text-[var(--ds-gray-800)]">
                Foto {selectedIndex + 1} de {images.length}
              </span>
              <button
                type="button"
                onClick={() => setSelectedIndex(null)}
                className="min-h-[36px] px-3 text-xs font-medium text-[var(--ds-primary)] hover:underline cursor-pointer"
              >
                Ver todas las fotos
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 tablet:grid-cols-2 desk:grid-cols-3 gap-3">
            {images.map((src, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setSelectedIndex(idx)}
                className="group relative rounded-xl overflow-hidden bg-[var(--ds-surface)] aspect-[4/3] focus-visible:ring-2 focus-visible:ring-[var(--ds-primary)] cursor-pointer"
              >
                <img
                  src={src}
                  alt={`${hotelName} galería ${idx + 1}`}
                  className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-200"
                />
              </button>
            ))}
          </div>
        )}
      </div>
    </HotelModalShell>
  );
};
