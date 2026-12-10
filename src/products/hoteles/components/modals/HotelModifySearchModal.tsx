import React, { useEffect, useState } from 'react';
import { Calendar, ConciergeBell, Minus, Plus, Users } from 'lucide-react';
import type { HotelSearchParams } from '../../types';
import { HotelModalShell } from './HotelModalShell';

interface HotelModifySearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  searchParams: HotelSearchParams;
  onApplySearch: (next: HotelSearchParams) => void;
}

export const HotelModifySearchModal: React.FC<HotelModifySearchModalProps> = ({
  isOpen,
  onClose,
  searchParams,
  onApplySearch,
}) => {
  const [checkInInput, setCheckInInput] = useState('2026-03-13');
  const [checkOutInput, setCheckOutInput] = useState('2026-03-18');
  const [adults, setAdults] = useState(searchParams.adults);
  const [children, setChildren] = useState(searchParams.children);
  const [rooms, setRooms] = useState(searchParams.rooms);
  const [noAvailability, setNoAvailability] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setAdults(searchParams.adults);
      setChildren(searchParams.children);
      setRooms(searchParams.rooms);
      setNoAvailability(false);
    }
  }, [isOpen, searchParams]);

  const formatDateLabel = (isoDate: string): string => {
    const parsed = new Date(`${isoDate}T12:00:00`);
    if (Number.isNaN(parsed.getTime())) return isoDate;
    return parsed.toLocaleDateString('es-CO', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  const calculateNights = (startIso: string, endIso: string): number => {
    const start = new Date(`${startIso}T12:00:00`).getTime();
    const end = new Date(`${endIso}T12:00:00`).getTime();
    const diff = Math.round((end - start) / (1000 * 60 * 60 * 24));
    return Math.max(1, diff);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (rooms > 4 || checkInInput >= checkOutInput) {
      setNoAvailability(true);
      return;
    }

    const nights = calculateNights(checkInInput, checkOutInput);
    onApplySearch({
      ...searchParams,
      checkIn: formatDateLabel(checkInInput),
      checkOut: formatDateLabel(checkOutInput),
      nights,
      adults,
      children,
      rooms,
    });
    onClose();
  };

  return (
    <HotelModalShell
      isOpen={isOpen}
      onClose={onClose}
      ariaLabel={noAvailability ? 'Sin resultados disponibles' : 'Modificar búsqueda de hotel'}
      maxWidthClass="max-w-[580px]"
    >
      {noAvailability ? (
        <div className="space-y-4">
          <div className="w-10 h-10 rounded-full bg-[var(--ds-primary-50)] text-[var(--ds-primary)] flex items-center justify-center">
            <ConciergeBell className="w-5 h-5" />
          </div>
          <h2 className="text-xl font-bold text-[var(--ds-primary)]">
            Sin resultados disponibles
          </h2>
          <p className="text-sm text-[var(--ds-secondary)] leading-relaxed">
            No fue posible encontrar disponibilidad en este hotel con los criterios de su búsqueda.
          </p>
          <p className="text-sm text-[var(--ds-secondary)] leading-relaxed">
            Le invitamos a modificar las fechas o filtros para ver alternativas.
          </p>
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setNoAvailability(false)}
              className="min-h-[44px] px-5 py-2 rounded-full bg-[var(--ds-action)] hover:bg-[var(--ds-action-hover)] text-white text-sm font-medium cursor-pointer"
            >
              Cambiar fechas o habitaciones
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <h2 className="text-lg font-bold text-[var(--ds-secondary)]">Modificar búsqueda</h2>
            <p className="text-xs text-[var(--ds-gray-800)] mt-0.5">
              Actualice sus fechas de estadía, huéspedes o número de habitaciones.
            </p>
          </div>

          {/* Dates */}
          <div className="grid grid-cols-1 tablet:grid-cols-2 gap-3">
            <label className="block space-y-1">
              <span className="text-xs font-medium text-[var(--ds-secondary)] inline-flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-[var(--ds-gray-700)]" />
                Fecha de entrada
              </span>
              <input
                type="date"
                value={checkInInput}
                onChange={(e) => setCheckInInput(e.target.value)}
                className="w-full min-h-[44px] px-3 rounded-xl border border-[#D9D9D9] text-sm text-[var(--ds-secondary)] focus:border-[var(--ds-primary)] focus:outline-none"
                required
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-medium text-[var(--ds-secondary)] inline-flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-[var(--ds-gray-700)]" />
                Fecha de salida
              </span>
              <input
                type="date"
                value={checkOutInput}
                onChange={(e) => setCheckOutInput(e.target.value)}
                className="w-full min-h-[44px] px-3 rounded-xl border border-[#D9D9D9] text-sm text-[var(--ds-secondary)] focus:border-[var(--ds-primary)] focus:outline-none"
                required
              />
            </label>
          </div>

          {/* Guests & Rooms Steppers */}
          <div className="space-y-3 rounded-xl border border-[#EBEBEB] p-4 bg-[var(--ds-surface)]">
            <div className="flex items-center gap-2 text-xs font-bold text-[var(--ds-secondary)]">
              <Users className="w-4 h-4 text-[var(--ds-primary)]" />
              <span>Huéspedes y habitaciones</span>
            </div>

            {(
              [
                {
                  label: 'Adultos',
                  sub: 'Mayores de 18 años',
                  value: adults,
                  min: 1,
                  max: 12,
                  onChange: setAdults,
                },
                {
                  label: 'Niños',
                  sub: '0 a 17 años',
                  value: children,
                  min: 0,
                  max: 8,
                  onChange: setChildren,
                },
                {
                  label: 'Habitaciones',
                  sub: 'Máximo 4 en línea (5+ sin disponibilidad)',
                  value: rooms,
                  min: 1,
                  max: 6,
                  onChange: setRooms,
                },
              ] as const
            ).map((row) => (
              <div key={row.label} className="flex items-center justify-between py-1">
                <div>
                  <p className="text-sm font-medium text-[var(--ds-secondary)]">{row.label}</p>
                  <p className="text-[11px] text-[var(--ds-gray-700)]">{row.sub}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => row.onChange(Math.max(row.min, row.value - 1))}
                    aria-label={`Reducir ${row.label}`}
                    className="w-10 h-10 rounded-full border border-[#D9D9D9] bg-white hover:bg-[var(--ds-gray-100)] flex items-center justify-center text-[var(--ds-secondary)] cursor-pointer"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-6 text-center text-sm font-bold text-[var(--ds-secondary)]">
                    {row.value}
                  </span>
                  <button
                    type="button"
                    onClick={() => row.onChange(Math.min(row.max, row.value + 1))}
                    aria-label={`Aumentar ${row.label}`}
                    className="w-10 h-10 rounded-full border border-[#D9D9D9] bg-white hover:bg-[var(--ds-gray-100)] flex items-center justify-center text-[var(--ds-secondary)] cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-col-reverse tablet:flex-row justify-between items-center gap-3 pt-2">
            <p className="text-[11px] text-[var(--ds-gray-700)]">
              Disponible para reservas de hasta 4 habitaciones en línea.
            </p>

            <div className="flex w-full tablet:w-auto gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 tablet:flex-none min-h-[44px] px-5 py-2.5 rounded-full border border-[var(--color-avia-border)] bg-white hover:bg-[var(--ds-surface)] text-sm font-medium text-[var(--ds-secondary)] cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="flex-1 tablet:flex-none min-h-[44px] px-6 py-2.5 rounded-full bg-[var(--ds-action)] hover:bg-[var(--ds-action-hover)] text-white text-sm font-medium cursor-pointer"
              >
                Aplicar búsqueda
              </button>
            </div>
          </div>
        </form>
      )}
    </HotelModalShell>
  );
};
