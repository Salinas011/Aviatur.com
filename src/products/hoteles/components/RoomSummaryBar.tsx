import React, { useState } from 'react';
import { BedDouble, CheckCircle2, ChevronDown, ChevronUp, Trash2, Users } from 'lucide-react';
import type { CurrencyCode } from '@shared/types';
import { formatCurrency } from '@shared/utils/currency';
import type { HotelRoomOption } from '../types';

interface RoomSummaryBarProps {
  totalRoomsNeeded: number;
  selectedRooms: Record<number, HotelRoomOption>;
  currency: CurrencyCode;
  nights: number;
  onRemoveRoom: (roomSlot: number) => void;
  onContinue: () => void;
}

export const RoomSummaryBar: React.FC<RoomSummaryBarProps> = ({
  totalRoomsNeeded,
  selectedRooms,
  currency,
  nights,
  onRemoveRoom,
  onContinue,
}) => {
  const [expanded, setExpanded] = useState(false);

  const selectedEntries = Object.entries(selectedRooms)
    .map(([slot, room]) => ({ slot: Number(slot), room }))
    .sort((a, b) => a.slot - b.slot);

  if (selectedEntries.length === 0) {
    return null;
  }

  const allSelected = selectedEntries.length >= totalRoomsNeeded;
  const totalCOP = selectedEntries.reduce(
    (acc, item) => acc + item.room.pricePerNightCOP * Math.max(1, nights),
    0
  );
  const perNightCOP = selectedEntries.reduce((acc, item) => acc + item.room.pricePerNightCOP, 0);

  return (
    <div
      className="fixed bottom-0 inset-x-0 z-40 bg-white border-t border-[var(--ds-gray-200)] shadow-[0_-4px_20px_rgba(0,0,0,0.10)]"
      role="region"
      aria-label="Resumen de habitaciones seleccionadas"
    >
      {/* Expanded Drawer (Phone / Tablet / Desk) */}
      {expanded && (
        <div className="max-w-[1280px] mx-auto px-4 tablet:px-8 pt-4 pb-3 border-b border-[var(--ds-gray-200)] max-h-[55dvh] overflow-y-auto bg-white">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold text-[var(--ds-secondary)]">
              Habitaciones seleccionadas ({selectedEntries.length} de {totalRoomsNeeded})
            </h3>
            <button
              type="button"
              onClick={() => setExpanded(false)}
              className="min-h-[44px] px-2 text-xs font-medium text-[var(--ds-primary)] hover:underline inline-flex items-center gap-1"
            >
              Ocultar detalle
              <ChevronDown className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 tablet:grid-cols-2 desk:grid-cols-3 gap-3">
            {Array.from({ length: totalRoomsNeeded }, (_, idx) => idx + 1).map((slot) => {
              const room = selectedRooms[slot];
              return (
                <div
                  key={slot}
                  className={`rounded-xl border p-3 flex items-start justify-between gap-3 ${
                    room
                      ? 'border-[var(--ds-primary)] bg-[var(--ds-primary-50)]/30'
                      : 'border-dashed border-[var(--color-avia-border)] bg-[var(--ds-surface)]'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-[var(--ds-secondary)]">
                      {room ? (
                        <CheckCircle2 className="w-4 h-4 text-[var(--ds-action)] shrink-0" />
                      ) : (
                        <BedDouble className="w-4 h-4 text-[var(--ds-gray-700)] shrink-0" />
                      )}
                      <span>Habitación {slot}</span>
                    </div>
                    {room ? (
                      <>
                        <p className="text-sm font-medium text-[var(--ds-secondary)] mt-1 truncate">
                          {room.name}
                        </p>
                        <p className="text-xs text-[var(--ds-gray-800)] flex items-center gap-1 mt-0.5">
                          <Users className="w-3.5 h-3.5 shrink-0" />
                          <span>
                            {room.bedType} · {room.maxGuests} personas
                          </span>
                        </p>
                        <p className="text-xs font-bold text-[var(--ds-secondary)] mt-1.5">
                          {formatCurrency(room.pricePerNightCOP * Math.max(1, nights), currency)} total
                        </p>
                      </>
                    ) : (
                      <p className="text-xs text-[var(--ds-gray-700)] mt-1">
                        Pendiente por seleccionar
                      </p>
                    )}
                  </div>

                  {room && (
                    <button
                      type="button"
                      onClick={() => onRemoveRoom(slot)}
                      aria-label={`Quitar selección de habitación ${slot}`}
                      className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg text-[var(--ds-gray-700)] hover:text-[var(--ds-destructive)] hover:bg-[var(--ds-destructive-50)] transition-colors shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Main Sticky Bar */}
      <div className="max-w-[1280px] mx-auto px-4 tablet:px-8 py-3 flex flex-col tablet:flex-row tablet:items-center justify-between gap-3">
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            className="min-h-[44px] flex items-center gap-2 text-left rounded-lg px-2 -ml-2 hover:bg-[var(--ds-surface)] transition-colors"
            aria-expanded={expanded}
          >
            <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-[var(--ds-primary-50)] text-[var(--ds-primary)] text-xs font-bold shrink-0">
              {selectedEntries.length}/{totalRoomsNeeded}
            </span>
            <div>
              <p className="text-xs text-[var(--ds-gray-800)]">
                {allSelected
                  ? 'Todas las habitaciones seleccionadas'
                  : `Seleccione ${totalRoomsNeeded - selectedEntries.length} habitación(es) más`}
              </p>
              <p className="text-sm font-bold text-[var(--ds-secondary)] inline-flex items-center gap-1">
                <span>Ver resumen</span>
                {expanded ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
              </p>
            </div>
          </button>

          <div className="text-right tablet:hidden">
            <p className="text-base font-bold text-[var(--ds-secondary)]">
              {formatCurrency(totalCOP, currency)}
            </p>
            <p className="text-[11px] text-[var(--ds-gray-800)]">
              {formatCurrency(perNightCOP, currency)} / noche
            </p>
          </div>
        </div>

        <div className="flex items-center justify-end gap-4">
          <div className="hidden tablet:block text-right">
            <p className="text-lg font-bold text-[var(--ds-secondary)] leading-tight">
              {formatCurrency(totalCOP, currency)} <span className="text-xs font-normal">Total</span>
            </p>
            <p className="text-xs text-[var(--ds-gray-800)]">
              {formatCurrency(perNightCOP, currency)} noche
            </p>
          </div>

          <button
            type="button"
            onClick={onContinue}
            disabled={!allSelected}
            className={`w-full tablet:w-auto min-h-[44px] px-6 py-2.5 rounded-full text-sm font-medium transition-colors ${
              allSelected
                ? 'bg-[var(--ds-action)] hover:bg-[var(--ds-action-hover)] text-white cursor-pointer'
                : 'bg-[var(--ds-gray-200)] text-[var(--ds-gray-700)] cursor-not-allowed'
            }`}
          >
            {allSelected ? 'Continuar con la reserva' : 'Complete sus habitaciones'}
          </button>
        </div>
      </div>
    </div>
  );
};
