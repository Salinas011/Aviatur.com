import React, { useState } from 'react';
import { Check, ChevronDown, SlidersHorizontal } from 'lucide-react';

export type HotelSortOption = 'recommended' | 'price_asc' | 'price_desc' | 'stars_desc';
export type HotelPriceRangeOption = 'all' | 'under_3m' | '3m_10m' | 'over_10m';

export interface HotelFilterState {
  sortBy: HotelSortOption;
  name: string;
  priceRange: HotelPriceRangeOption;
  stars: number | null;
  maxRadiusKm: number | null;
  freeCancellationOnly: boolean;
}

export const INITIAL_HOTEL_FILTERS: HotelFilterState = {
  sortBy: 'recommended',
  name: '',
  priceRange: 'all',
  stars: null,
  maxRadiusKm: null,
  freeCancellationOnly: false,
};

type FilterPopover = null | 'sort' | 'name' | 'price' | 'stars' | 'radius';

export interface HotelFiltersBarProps {
  filters: HotelFilterState;
  onChange: (next: HotelFilterState) => void;
  onOpenAllFiltersModal: () => void;
}

export const HotelFiltersBar: React.FC<HotelFiltersBarProps> = ({
  filters,
  onChange,
  onOpenAllFiltersModal,
}) => {
  const [openFilter, setOpenFilter] = useState<FilterPopover>(null);

  const hasActiveFilters =
    filters.sortBy !== 'recommended' ||
    filters.name.trim() !== '' ||
    filters.priceRange !== 'all' ||
    filters.stars !== null ||
    filters.maxRadiusKm !== null ||
    filters.freeCancellationOnly;

  return (
    <div className="flex items-center gap-2.5 overflow-x-auto pb-1.5 desk:overflow-visible desk:flex-wrap">
      <button
        type="button"
        onClick={() => {
          setOpenFilter(null);
          onOpenAllFiltersModal();
        }}
        className={`inline-flex items-center gap-1.5 min-h-[38px] px-4 py-1.5 rounded-full border text-xs sm:text-sm font-medium shrink-0 transition-colors cursor-pointer ${
          hasActiveFilters
            ? 'border-[var(--ds-primary)] bg-[var(--ds-primary-50)] text-[var(--ds-primary)]'
            : 'border-[var(--ds-secondary)] bg-white text-[var(--ds-secondary)] hover:bg-[var(--ds-surface)]'
        }`}
      >
        <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />
        <span>Todos</span>
      </button>

      {/* Ordenar por */}
      <div className="relative shrink-0">
        <button
          type="button"
          onClick={() => setOpenFilter(openFilter === 'sort' ? null : 'sort')}
          className={`inline-flex items-center gap-1.5 min-h-[38px] px-4 py-1.5 rounded-full border text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
            filters.sortBy !== 'recommended'
              ? 'border-[var(--ds-primary)] bg-[var(--ds-primary-50)] text-[var(--ds-primary)]'
              : 'border-[#D9D9D9] bg-white text-[var(--ds-secondary)] hover:bg-[var(--ds-surface)]'
          }`}
        >
          <span>Ordenar por</span>
          <ChevronDown className="w-4 h-4" aria-hidden="true" />
        </button>
        {openFilter === 'sort' && (
          <div className="absolute left-0 top-[calc(100%+6px)] w-52 bg-white rounded-[var(--ds-radius-12)] shadow-[var(--ds-shadow-lg)] border border-[var(--ds-gray-200)] p-2 z-40">
            {[
              { id: 'recommended', label: 'Recomendados' },
              { id: 'price_asc', label: 'Menor precio' },
              { id: 'price_desc', label: 'Mayor precio' },
              { id: 'stars_desc', label: 'Mayor categoría' },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  onChange({ ...filters, sortBy: opt.id as HotelSortOption });
                  setOpenFilter(null);
                }}
                className="w-full flex items-center justify-between px-3 py-2 rounded-[var(--ds-radius-8)] text-sm text-[var(--ds-secondary)] hover:bg-[var(--ds-surface)] cursor-pointer"
              >
                <span>{opt.label}</span>
                {filters.sortBy === opt.id && (
                  <Check className="w-4 h-4 text-[var(--ds-primary)]" />
                )}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Nombre */}
      <div className="relative shrink-0">
        <button
          type="button"
          onClick={() => setOpenFilter(openFilter === 'name' ? null : 'name')}
          className={`inline-flex items-center gap-1.5 min-h-[38px] px-4 py-1.5 rounded-full border text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
            filters.name.trim() !== ''
              ? 'border-[var(--ds-primary)] bg-[var(--ds-primary-50)] text-[var(--ds-primary)]'
              : 'border-[#D9D9D9] bg-white text-[var(--ds-secondary)] hover:bg-[var(--ds-surface)]'
          }`}
        >
          <span>Nombre</span>
          <ChevronDown className="w-4 h-4" aria-hidden="true" />
        </button>
        {openFilter === 'name' && (
          <div className="absolute left-0 top-[calc(100%+6px)] w-60 bg-white rounded-[var(--ds-radius-12)] shadow-[var(--ds-shadow-lg)] border border-[var(--ds-gray-200)] p-3 z-40 space-y-2">
            <input
              type="text"
              value={filters.name}
              onChange={(e) => onChange({ ...filters, name: e.target.value })}
              placeholder="Buscar por nombre..."
              className="w-full min-h-[38px] px-3 rounded-[var(--ds-radius-8)] border border-[#D9D9D9] text-sm text-[var(--ds-secondary)]"
            />
          </div>
        )}
      </div>

      {/* Rango de precio */}
      <div className="relative shrink-0">
        <button
          type="button"
          onClick={() => setOpenFilter(openFilter === 'price' ? null : 'price')}
          className={`inline-flex items-center gap-1.5 min-h-[38px] px-4 py-1.5 rounded-full border text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
            filters.priceRange !== 'all'
              ? 'border-[var(--ds-primary)] bg-[var(--ds-primary-50)] text-[var(--ds-primary)]'
              : 'border-[#D9D9D9] bg-white text-[var(--ds-secondary)] hover:bg-[var(--ds-surface)]'
          }`}
        >
          <span>Rango de precio</span>
          <ChevronDown className="w-4 h-4" aria-hidden="true" />
        </button>
        {openFilter === 'price' && (
          <div className="absolute left-0 top-[calc(100%+6px)] w-60 bg-white rounded-[var(--ds-radius-12)] shadow-[var(--ds-shadow-lg)] border border-[var(--ds-gray-200)] p-2 z-40">
            {[
              { id: 'all', label: 'Todos los precios' },
              { id: 'under_3m', label: 'Hasta $3.000.000 COP' },
              { id: '3m_10m', label: '$3.000.000 - $10.000.000 COP' },
              { id: 'over_10m', label: 'Más de $10.000.000 COP' },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  onChange({
                    ...filters,
                    priceRange: opt.id as HotelPriceRangeOption,
                  });
                  setOpenFilter(null);
                }}
                className="w-full flex items-center justify-between px-3 py-2 rounded-[var(--ds-radius-8)] text-sm text-[var(--ds-secondary)] hover:bg-[var(--ds-surface)] cursor-pointer"
              >
                <span>{opt.label}</span>
                {filters.priceRange === opt.id && (
                  <Check className="w-4 h-4 text-[var(--ds-primary)]" />
                )}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Estrellas */}
      <div className="relative shrink-0">
        <button
          type="button"
          onClick={() => setOpenFilter(openFilter === 'stars' ? null : 'stars')}
          className={`inline-flex items-center gap-1.5 min-h-[38px] px-4 py-1.5 rounded-full border text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
            filters.stars !== null
              ? 'border-[var(--ds-primary)] bg-[var(--ds-primary-50)] text-[var(--ds-primary)]'
              : 'border-[#D9D9D9] bg-white text-[var(--ds-secondary)] hover:bg-[var(--ds-surface)]'
          }`}
        >
          <span>Estrellas</span>
          <ChevronDown className="w-4 h-4" aria-hidden="true" />
        </button>
        {openFilter === 'stars' && (
          <div className="absolute left-0 top-[calc(100%+6px)] w-44 bg-white rounded-[var(--ds-radius-12)] shadow-[var(--ds-shadow-lg)] border border-[var(--ds-gray-200)] p-2 z-40">
            {[null, 5, 4, 3].map((st) => (
              <button
                key={st === null ? 'all' : st}
                type="button"
                onClick={() => {
                  onChange({ ...filters, stars: st });
                  setOpenFilter(null);
                }}
                className="w-full flex items-center justify-between px-3 py-2 rounded-[var(--ds-radius-8)] text-sm text-[var(--ds-secondary)] hover:bg-[var(--ds-surface)] cursor-pointer"
              >
                <span>{st === null ? 'Todas' : `${st} estrellas`}</span>
                {filters.stars === st && (
                  <Check className="w-4 h-4 text-[var(--ds-primary)]" />
                )}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Radio de búsqueda */}
      <div className="relative shrink-0">
        <button
          type="button"
          onClick={() => setOpenFilter(openFilter === 'radius' ? null : 'radius')}
          className={`inline-flex items-center gap-1.5 min-h-[38px] px-4 py-1.5 rounded-full border text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
            filters.maxRadiusKm !== null
              ? 'border-[var(--ds-primary)] bg-[var(--ds-primary-50)] text-[var(--ds-primary)]'
              : 'border-[#D9D9D9] bg-white text-[var(--ds-secondary)] hover:bg-[var(--ds-surface)]'
          }`}
        >
          <span>Radio de búsqueda</span>
          <ChevronDown className="w-4 h-4" aria-hidden="true" />
        </button>
        {openFilter === 'radius' && (
          <div className="absolute left-0 top-[calc(100%+6px)] w-48 bg-white rounded-[var(--ds-radius-12)] shadow-[var(--ds-shadow-lg)] border border-[var(--ds-gray-200)] p-2 z-40">
            {[
              { val: null, label: 'Cualquier distancia' },
              { val: 2, label: 'Hasta 2 km' },
              { val: 5, label: 'Hasta 5 km' },
              { val: 10, label: 'Hasta 10 km' },
            ].map((opt) => (
              <button
                key={String(opt.val)}
                type="button"
                onClick={() => {
                  onChange({ ...filters, maxRadiusKm: opt.val });
                  setOpenFilter(null);
                }}
                className="w-full flex items-center justify-between px-3 py-2 rounded-[var(--ds-radius-8)] text-sm text-[var(--ds-secondary)] hover:bg-[var(--ds-surface)] cursor-pointer"
              >
                <span>{opt.label}</span>
                {filters.maxRadiusKm === opt.val && (
                  <Check className="w-4 h-4 text-[var(--ds-primary)]" />
                )}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
