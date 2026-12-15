import React from 'react';
import { Button } from '@shared/components/Button';
import { FundamentalsIcon } from '@shared/components/FundamentalsIcon';
import { FLIGHT_CABIN_OPTIONS } from '../data/flightLocations';

export interface PassengersCabinSelectorProps {
  adults: number;
  childrenCount: number;
  infants: number;
  cabinClass: string;
  showCabin?: boolean;
  isMobileViewport?: boolean;
  onChangeAdults: (next: number) => void;
  onChangeChildren: (next: number) => void;
  onChangeInfants: (next: number) => void;
  onChangeCabin: (nextCabin: string) => void;
  onApply: () => void;
}

const MAX_PASSENGERS = 9;

export const PassengersCabinSelector: React.FC<PassengersCabinSelectorProps> = ({
  adults,
  childrenCount,
  infants,
  cabinClass,
  showCabin = true,
  isMobileViewport = false,
  onChangeAdults,
  onChangeChildren,
  onChangeInfants,
  onChangeCabin,
  onApply,
}) => {
  const totalPassengers = adults + childrenCount + infants;
  const remainingSlots = MAX_PASSENGERS - totalPassengers;

  const adjustAdults = (delta: number) => {
    const next = Math.max(1, Math.min(adults + delta, adults + remainingSlots));
    if (next === adults) return;
    onChangeAdults(next);
    if (infants > next) {
      onChangeInfants(next);
    }
  };

  const adjustChildren = (delta: number) => {
    const next = Math.max(0, Math.min(childrenCount + delta, childrenCount + remainingSlots));
    if (next !== childrenCount) onChangeChildren(next);
  };

  const adjustInfants = (delta: number) => {
    const maxInfants = Math.min(adults, infants + remainingSlots);
    const next = Math.max(0, Math.min(infants + delta, maxInfants));
    if (next !== infants) onChangeInfants(next);
  };

  const rows = [
    {
      id: 'adults',
      label: 'Adultos',
      hint: 'Desde 12 años',
      count: adults,
      canDecrease: adults > 1,
      canIncrease: remainingSlots > 0,
      onDecrease: () => adjustAdults(-1),
      onIncrease: () => adjustAdults(1),
    },
    {
      id: 'children',
      label: 'Niños',
      hint: 'De 2 a 11 años',
      count: childrenCount,
      canDecrease: childrenCount > 0,
      canIncrease: remainingSlots > 0,
      onDecrease: () => adjustChildren(-1),
      onIncrease: () => adjustChildren(1),
    },
    {
      id: 'infants',
      label: 'Bebés',
      hint: 'Menores de 2 años (máx. 1 por adulto)',
      count: infants,
      canDecrease: infants > 0,
      canIncrease: remainingSlots > 0 && infants < adults,
      onDecrease: () => adjustInfants(-1),
      onIncrease: () => adjustInfants(1),
    },
  ];

  return (
    <div className="flex-1 flex flex-col gap-3">
      {/* Lista limpia de viajeros sin caja anidada ni exceso de azul */}
      <div className="divide-y divide-[var(--ds-gray-200)]">
        {rows.map((row) => (
          <div key={row.id} className="flex items-center justify-between gap-3 py-2.5 first:pt-0.5 last:pb-0.5">
            <div className="min-w-0">
              <p className="text-sm font-semibold text-[var(--ds-secondary)]">{row.label}</p>
              <p className="text-xs leading-[1.4] text-[var(--ds-gray-700)]">{row.hint}</p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                disabled={!row.canDecrease}
                aria-label={`Disminuir ${row.label.toLowerCase()}`}
                onClick={row.onDecrease}
                className="w-11 h-11 tablet:w-9 tablet:h-9 rounded-full border border-[var(--color-avia-border)] bg-[var(--ds-white)] flex items-center justify-center text-[var(--ds-secondary)] hover:border-[var(--ds-secondary)] hover:bg-[var(--ds-surface)] disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer active:scale-95"
              >
                <FundamentalsIcon name="remove" className="w-4 h-4" />
              </button>
              <span
                aria-live="polite"
                className="w-6 text-center text-sm font-semibold text-[var(--ds-secondary)] avia-tabular"
              >
                {row.count}
              </span>
              <button
                type="button"
                disabled={!row.canIncrease}
                aria-label={`Aumentar ${row.label.toLowerCase()}`}
                onClick={row.onIncrease}
                className="w-11 h-11 tablet:w-9 tablet:h-9 rounded-full border border-[var(--color-avia-border)] bg-[var(--ds-white)] flex items-center justify-center text-[var(--ds-secondary)] hover:border-[var(--ds-secondary)] hover:bg-[var(--ds-surface)] disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer active:scale-95"
              >
                <FundamentalsIcon name="add" className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Cabin Class Selector (cuando se muestra explícitamente) */}
      {showCabin && (
        <div className="space-y-2 pt-3 border-t border-[var(--ds-gray-200)]">
          <p
            id="cabin-class-heading"
            className="text-xs font-semibold text-[var(--ds-gray-700)]"
          >
            Clase de cabina
          </p>

          <div
            role="radiogroup"
            aria-labelledby="cabin-class-heading"
            className="flex flex-wrap gap-2"
          >
            {FLIGHT_CABIN_OPTIONS.map((opt) => {
              const active = cabinClass === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => onChangeCabin(opt.id)}
                  className={`inline-flex items-center gap-1.5 px-3.5 min-h-[2.75rem] tablet:min-h-[2.25rem] rounded-full border text-xs transition-colors cursor-pointer ${
                    active
                      ? 'bg-[var(--ds-secondary)] border-[var(--ds-secondary)] text-[var(--ds-white)] font-semibold'
                      : 'bg-[var(--ds-white)] border-[var(--ds-gray-300)] text-[var(--ds-secondary)] font-medium hover:bg-[var(--ds-surface)]'
                  }`}
                >
                  <span>{opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Footer Minimalista */}
      <div className="sticky bottom-0 bg-[var(--ds-white)] pt-3 pb-4 -mx-5 px-5 tablet:static tablet:mx-0 tablet:px-0 tablet:pb-0 tablet:pt-2.5 border-t border-[var(--ds-gray-200)] flex items-center justify-between gap-3 mt-auto">
        {!isMobileViewport && (
          <span className="text-xs text-[var(--ds-gray-700)] avia-tabular">
            Máx. {MAX_PASSENGERS} pasajeros
          </span>
        )}
        <Button
          type="button"
          variant="primary"
          size="sm"
          fullWidth={isMobileViewport}
          onClick={onApply}
          className="px-6 shrink-0"
        >
          Aplicar
        </Button>
      </div>
    </div>
  );
};
