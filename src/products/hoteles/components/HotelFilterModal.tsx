import React, { useState } from 'react';
import { Star, X } from 'lucide-react';
import {
  INITIAL_HOTEL_FILTERS,
  type HotelFilterState,
  type HotelPriceRangeOption,
  type HotelSortOption,
} from './HotelFiltersBar';

export interface HotelFilterModalProps {
  isOpen: boolean;
  filters: HotelFilterState;
  onClose: () => void;
  onApply: (next: HotelFilterState) => void;
}

export const HotelFilterModal: React.FC<HotelFilterModalProps> = ({
  isOpen,
  filters,
  onClose,
  onApply,
}) => {
  const [draft, setDraft] = useState<HotelFilterState>(filters);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Todos los filtros de hoteles"
      className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center p-0 sm:p-4"
    >
      <div className="w-full sm:max-w-[560px] bg-white rounded-t-[var(--ds-radius-16)] sm:rounded-[var(--ds-radius-16)] shadow-xl max-h-[88dvh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--ds-gray-200)]">
          <h2 className="text-lg font-bold text-[var(--ds-secondary)]">
            Filtros de búsqueda
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar filtros"
            className="w-9 h-9 rounded-full flex items-center justify-center text-[var(--ds-secondary)] hover:bg-[var(--ds-surface)] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="p-5 overflow-y-auto space-y-6 flex-1">
          {/* Ordenar por */}
          <div className="space-y-2">
            <p className="text-sm font-bold text-[var(--ds-secondary)]">
              Ordenar por
            </p>
            <div className="grid grid-cols-2 gap-2">
              {[
                { id: 'recommended', label: 'Recomendados' },
                { id: 'price_asc', label: 'Menor precio' },
                { id: 'price_desc', label: 'Mayor precio' },
                { id: 'stars_desc', label: 'Mayor categoría' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() =>
                    setDraft({ ...draft, sortBy: opt.id as HotelSortOption })
                  }
                  className={`min-h-[40px] px-3 py-2 rounded-[var(--ds-radius-8)] border text-xs sm:text-sm font-medium text-left cursor-pointer ${
                    draft.sortBy === opt.id
                      ? 'border-[var(--ds-primary)] bg-[var(--ds-primary-50)] text-[var(--ds-primary)]'
                      : 'border-[#D9D9D9] text-[var(--ds-secondary)]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Nombre del hotel */}
          <div className="space-y-2">
            <label
              htmlFor="modal-hotel-name"
              className="block text-sm font-bold text-[var(--ds-secondary)]"
            >
              Nombre del hotel
            </label>
            <input
              id="modal-hotel-name"
              type="text"
              value={draft.name}
              onChange={(e) => setDraft({ ...draft, name: e.target.value })}
              placeholder="Ej. Solarium, Las Islas..."
              className="w-full min-h-[44px] px-3 rounded-[var(--ds-radius-8)] border border-[#D9D9D9] text-sm text-[var(--ds-secondary)]"
            />
          </div>

          {/* Rango de precio */}
          <div className="space-y-2">
            <p className="text-sm font-bold text-[var(--ds-secondary)]">
              Rango de precio
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {[
                { id: 'all', label: 'Todos los precios' },
                { id: 'under_3m', label: 'Hasta $3.000.000 COP' },
                { id: '3m_10m', label: '$3.000.000 - $10.000.000 COP' },
                { id: 'over_10m', label: 'Más de $10.000.000 COP' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() =>
                    setDraft({
                      ...draft,
                      priceRange: opt.id as HotelPriceRangeOption,
                    })
                  }
                  className={`min-h-[40px] px-3 py-2 rounded-[var(--ds-radius-8)] border text-xs sm:text-sm font-medium text-left cursor-pointer ${
                    draft.priceRange === opt.id
                      ? 'border-[var(--ds-primary)] bg-[var(--ds-primary-50)] text-[var(--ds-primary)]'
                      : 'border-[#D9D9D9] text-[var(--ds-secondary)]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Estrellas */}
          <div className="space-y-2">
            <p className="text-sm font-bold text-[var(--ds-secondary)]">
              Categoría (Estrellas)
            </p>
            <div className="flex flex-wrap gap-2">
              {[null, 5, 4, 3].map((st) => (
                <button
                  key={st === null ? 'all' : st}
                  type="button"
                  onClick={() => setDraft({ ...draft, stars: st })}
                  className={`inline-flex items-center gap-1 min-h-[40px] px-4 py-2 rounded-full border text-xs sm:text-sm font-medium cursor-pointer ${
                    draft.stars === st
                      ? 'border-[var(--ds-primary)] bg-[var(--ds-primary-50)] text-[var(--ds-primary)]'
                      : 'border-[#D9D9D9] text-[var(--ds-secondary)]'
                  }`}
                >
                  {st === null ? (
                    <span>Todas</span>
                  ) : (
                    <>
                      <span>{st}</span>
                      <Star className="w-3.5 h-3.5 fill-[#F5B82E] text-[#F5B82E]" />
                    </>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Radio de búsqueda */}
          <div className="space-y-2">
            <p className="text-sm font-bold text-[var(--ds-secondary)]">
              Radio de búsqueda
            </p>
            <div className="flex flex-wrap gap-2">
              {[
                { val: null, label: 'Cualquier distancia' },
                { val: 2, label: 'Hasta 2 km' },
                { val: 5, label: 'Hasta 5 km' },
                { val: 10, label: 'Hasta 10 km' },
              ].map((opt) => (
                <button
                  key={String(opt.val)}
                  type="button"
                  onClick={() => setDraft({ ...draft, maxRadiusKm: opt.val })}
                  className={`min-h-[40px] px-4 py-2 rounded-full border text-xs sm:text-sm font-medium cursor-pointer ${
                    draft.maxRadiusKm === opt.val
                      ? 'border-[var(--ds-primary)] bg-[var(--ds-primary-50)] text-[var(--ds-primary)]'
                      : 'border-[#D9D9D9] text-[var(--ds-secondary)]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Cancelación gratuita */}
          <label className="flex items-center gap-2.5 text-sm font-medium text-[var(--ds-secondary)] cursor-pointer">
            <input
              type="checkbox"
              checked={draft.freeCancellationOnly}
              onChange={(e) =>
                setDraft({ ...draft, freeCancellationOnly: e.target.checked })
              }
              className="w-4 h-4 rounded border-[#D9D9D9] text-[var(--ds-primary)]"
            />
            <span>Solo hoteles con cancelación gratuita</span>
          </label>
        </div>

        {/* Footer */}
        <div className="px-5 py-4 border-t border-[var(--ds-gray-200)] flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setDraft(INITIAL_HOTEL_FILTERS)}
            className="min-h-[44px] px-5 py-2 rounded-full border border-[#D9D9D9] text-sm font-medium text-[var(--ds-secondary)] hover:bg-[var(--ds-surface)] cursor-pointer"
          >
            Limpiar filtros
          </button>
          <button
            type="button"
            onClick={() => {
              onApply(draft);
              onClose();
            }}
            className="min-h-[44px] px-6 py-2 rounded-full bg-[var(--ds-action)] hover:bg-[var(--ds-action-hover)] text-white text-sm font-medium cursor-pointer"
          >
            Aplicar filtros
          </button>
        </div>
      </div>
    </div>
  );
};
