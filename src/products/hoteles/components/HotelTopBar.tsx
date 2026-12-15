import React from 'react';
import { ArrowLeft, BedDouble, Pencil, User } from 'lucide-react';
import { useApp } from '@aviatur/context/AppContext';
import type { CurrencyCode } from '@shared/types';

export interface HotelTopBarSearchSummary {
  destination: string;
  checkIn: string;
  checkOut: string;
  rooms: number;
  guests: number;
}

export interface HotelTopBarProps {
  searchSummary: HotelTopBarSearchSummary;
  onBack: () => void;
  onModifySearch?: () => void;
  backLabel?: string;
}

function formatShortDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  const months = [
    'Ene',
    'Feb',
    'Mar',
    'Abr',
    'May',
    'Jun',
    'Jul',
    'Ago',
    'Sep',
    'Oct',
    'Nov',
    'Dic',
  ];
  return `${d} ${months[(m - 1) % 12]} ${y}`;
}

export const HotelTopBar: React.FC<HotelTopBarProps> = ({
  searchSummary,
  onBack,
  onModifySearch,
  backLabel = 'Volver',
}) => {
  const { currency, setCurrency, navigateTo } = useApp();

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-2.5">
      {/* Mobile Header Top: Centered Logo */}
      <div className="flex desk:hidden justify-center pb-2">
        <button
          type="button"
          onClick={() => navigateTo('home')}
          aria-label="Aviatur.com - Ir al inicio"
          className="inline-flex items-center py-1 cursor-pointer"
        >
          <img
            src="/assets/logos/aviatur-logo-primary.svg"
            alt="Aviatur.com"
            className="h-5 w-auto object-contain shrink-0"
          />
        </button>
      </div>

      <div className="flex items-center justify-between gap-2 sm:gap-4">
        {/* Left: Logo (Desk) + Volver */}
        <div className="flex items-center gap-4 shrink-0">
          <button
            type="button"
            onClick={() => navigateTo('home')}
            aria-label="Aviatur.com - Ir al inicio"
            className="hidden desk:inline-flex items-center py-1 cursor-pointer"
          >
            <img
              src="/assets/logos/aviatur-logo-primary.svg"
              alt="Aviatur.com"
              className="h-6 w-auto object-contain shrink-0"
            />
          </button>
          <button
            type="button"
            onClick={onBack}
            aria-label={backLabel}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--ds-secondary)] hover:text-[var(--ds-primary)] min-h-[40px] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span className="hidden sm:inline">{backLabel}</span>
          </button>
        </div>

        {/* Right: Search Summary Pill + Currency */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1 justify-end">
          <div className="flex items-center justify-between gap-2 sm:gap-4 bg-[var(--ds-surface)] border border-[var(--ds-gray-200)] rounded-[var(--ds-radius-8)] px-3 py-1.5 text-xs sm:text-sm text-[var(--ds-secondary)] min-w-0">
            <div className="flex flex-col sm:flex-row sm:items-center gap-0.5 sm:gap-3 min-w-0">
              <span className="font-semibold truncate">
                {searchSummary.destination}
              </span>
              <div className="flex items-center gap-2 sm:gap-3 text-[var(--ds-gray-800)] text-[11px] sm:text-sm">
                <span className="truncate">
                  {formatShortDate(searchSummary.checkIn)} -{' '}
                  {formatShortDate(searchSummary.checkOut)}
                </span>
                <span className="inline-flex items-center gap-2 shrink-0">
                  <span className="inline-flex items-center gap-1">
                    <BedDouble className="w-3.5 h-3.5" aria-hidden="true" />
                    {searchSummary.rooms}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <User className="w-3.5 h-3.5" aria-hidden="true" />
                    {searchSummary.guests}
                  </span>
                </span>
              </div>
            </div>
            {onModifySearch && (
              <button
                type="button"
                onClick={onModifySearch}
                aria-label="Modificar búsqueda"
                className="inline-flex items-center gap-1 text-[var(--ds-primary)] font-medium hover:underline cursor-pointer shrink-0 p-1"
              >
                <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Modificar</span>
              </button>
            )}
          </div>

          <select
            aria-label="Seleccionar moneda"
            value={currency}
            onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
            className="min-h-[38px] px-2.5 sm:px-3 rounded-full border border-[#D9D9D9] bg-white text-xs sm:text-sm font-medium text-[var(--ds-secondary)] cursor-pointer shrink-0"
          >
            <option value="COP">🇨🇴 COP</option>
            <option value="USD">🇺🇸 USD</option>
            <option value="EUR">🇪🇺 EUR</option>
          </select>
        </div>
      </div>
    </div>
  );
};
