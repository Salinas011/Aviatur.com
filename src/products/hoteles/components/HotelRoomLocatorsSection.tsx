import React from 'react';
import { Check, Copy } from 'lucide-react';
import { Tooltip } from '@shared/components/Tooltip';
import type { HotelRoomDetail } from '../types';

interface HotelRoomLocatorsSectionProps {
  rooms: HotelRoomDetail[];
  copiedId: string | null;
  onCopyLocator: (id: string, code: string, label?: string) => void;
}

/** Sección de producto Hoteles / Vuelo + Hotel: Localizadores individuales por habitación. */
export const HotelRoomLocatorsSection: React.FC<HotelRoomLocatorsSectionProps> = ({
  rooms,
  copiedId,
  onCopyLocator,
}) => {
  if (rooms.length === 0) return null;

  return (
    <section
      aria-label="Localizadores por habitación"
      className="bg-[var(--ds-white)] rounded-2xl border border-[var(--ds-gray-200)] p-4 tablet:p-6 space-y-4"
    >
      <h2 className="text-base tablet:text-lg font-bold text-[var(--ds-secondary)]">
        Localizadores por habitación ({rooms.length})
      </h2>

      <ul className="@container divide-y divide-[var(--ds-gray-200)]">
        {rooms.map((room, idx) => {
          const itemId = `room-${idx}`;
          const childrenCount = room.children ?? 0;
          const totalGuests = room.adults + childrenCount;
          return (
            <li
              key={`${room.locator}-${idx}`}
              className="py-3 first:pt-0 last:pb-0 flex flex-col @[440px]:flex-row @[440px]:items-center justify-between gap-2"
            >
              <div className="min-w-0 space-y-0.5">
                <p className="text-sm desk:text-base font-semibold text-[var(--ds-secondary)]">
                  Habitación {idx + 1} · {room.roomName}
                </p>
                <p className="text-xs desk:text-sm text-[var(--ds-gray-700)] tabular-nums">
                  {totalGuests} {totalGuests === 1 ? 'huésped' : 'huéspedes'} ·{' '}
                  {room.adults} {room.adults === 1 ? 'adulto' : 'adultos'} ·{' '}
                  {childrenCount} {childrenCount === 1 ? 'niño' : 'niños'}
                </p>
              </div>

              <div className="inline-flex items-center gap-2 min-w-0">
                <span className="font-mono text-sm desk:text-base font-semibold text-[var(--ds-secondary)] tabular-nums truncate">
                  {room.locator}
                </span>
                <Tooltip
                  label={copiedId === itemId ? '¡Copiado!' : 'Copiar localizador'}
                  align="end"
                >
                  <button
                    type="button"
                    onClick={() => onCopyLocator(itemId, room.locator, 'Localizador copiado')}
                    aria-label={`Copiar localizador de Habitación ${idx + 1}: ${room.locator}`}
                    className="inline-flex items-center justify-center w-8 h-8 rounded-md text-[var(--ds-primary)] hover:bg-[var(--ds-primary-50)] transition-colors shrink-0 cursor-pointer"
                  >
                    {copiedId === itemId ? (
                      <Check
                        className="w-4 h-4 text-[var(--ds-success-600)]"
                        aria-hidden="true"
                      />
                    ) : (
                      <Copy className="w-4 h-4" aria-hidden="true" />
                    )}
                  </button>
                </Tooltip>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
};
