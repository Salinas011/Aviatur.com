import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useApp } from '@aviatur/context/AppContext';
import { Button } from '@shared/components/Button';
import { FundamentalsIcon } from '@shared/components/FundamentalsIcon';
import { InputField } from '@shared/components/InputField';
import { SearchLayerShell } from '@shared/components/SearchLayerShell';
import { ValidationTooltip } from '@shared/components/ValidationTooltip';
import { useScrollLock } from '@shared/utils/useScrollLock';
import { trackClarityEvent } from '@shared/utils/clarity';

interface PackageSuggestion {
  id: string;
  label: string;
  subtitle: string;
  destinationQuery: string;
}

const PACKAGE_SUGGESTIONS: readonly PackageSuggestion[] = [
  { id: 'pkg-adz', label: 'San Andrés · Todo incluido', subtitle: 'Playas, vuelos y resort frente al mar', destinationQuery: 'San Andrés (ADZ)' },
  { id: 'pkg-cun', label: 'Cancún y Riviera Maya', subtitle: 'Vuelo + 5 noches todo incluido', destinationQuery: 'Cancún (CUN)' },
  { id: 'pkg-ctg', label: 'Cartagena de Indias', subtitle: 'Ciudad amurallada, islas y playa', destinationQuery: 'Cartagena (CTG)' },
  { id: 'pkg-puj', label: 'Punta Cana · Caribe', subtitle: 'Resorts familiares todo incluido', destinationQuery: 'Punta Cana (PUJ)' },
  { id: 'pkg-smr', label: 'Santa Marta y Tayrona', subtitle: 'Naturaleza, mar y descanso', destinationQuery: 'Santa Marta (SMR)' },
  { id: 'pkg-pei', label: 'Eje Cafetero', subtitle: 'Haciendas cafeteras y parques temáticos', destinationQuery: 'Pereira (PEI)' },
];

export const PackageSearch: React.FC<{ embedded?: boolean }> = ({ embedded = false }) => {
  const { performSearch, showToast } = useApp();

  const [query, setQuery] = useState('');
  const [openDropdown, setOpenDropdown] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isMobileViewport, setIsMobileViewport] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 950px)');
    const sync = () => setIsMobileViewport(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  useScrollLock(isMobileViewport && openDropdown);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      const target = e.target as Element | null;
      if (target?.closest('[data-search-portal="true"]')) return;
      if (openDropdown && !target?.closest('[data-popover-owner="package-query"]')) {
        setOpenDropdown(false);
      }
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenDropdown(false);
    };
    document.addEventListener('mousedown', onOutside);
    window.addEventListener('keydown', onEsc);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      window.removeEventListener('keydown', onEsc);
    };
  }, [openDropdown]);

  const clearValidation = useCallback(() => setValidationError(null), []);

  const filtered = PACKAGE_SUGGESTIONS.filter((item) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      item.label.toLowerCase().includes(q) ||
      item.subtitle.toLowerCase().includes(q) ||
      item.destinationQuery.toLowerCase().includes(q)
    );
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    if (!query.trim()) {
      setValidationError('Por favor, ingrese una ciudad, interés o palabra clave.');
      setOpenDropdown(false);
      trackClarityEvent('home_package_search_validation_error');
      return;
    }

    const matched = filtered[0];
    setOpenDropdown(false);
    setIsSubmitting(true);
    trackClarityEvent('home_package_search_submit');

    const now = new Date();
    const dep = new Date(now);
    dep.setDate(dep.getDate() + 14);
    const ret = new Date(dep);
    ret.setDate(ret.getDate() + 4);
    const fmt = (d: Date) =>
      `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

    window.setTimeout(() => {
      setIsSubmitting(false);
      showToast('Buscando paquetes turísticos', `Resultados para "${query.trim()}"`);
      performSearch({
        vertical: 'Paquetes',
        tripType: 'roundTrip',
        origin: 'Bogotá (BOG)',
        destination: matched?.destinationQuery ?? query.trim(),
        departureDate: fmt(dep),
        returnDate: fmt(ret),
        passengersCount: 2,
        adults: 2,
        children: 0,
        infants: 0,
        cabinClass: 'Económica',
      });
    }, 180);
  };

  return (
    <div className={embedded ? 'relative z-20' : 'w-full max-w-[1280px] mx-auto px-4 tablet:px-8 relative z-20'}>
      <form
        onSubmit={handleSubmit}
        autoComplete="off"
        noValidate
        className={
          embedded
            ? 'p-4 desk:p-4 wide:px-5 wide:py-4'
            : 'bg-[var(--ds-white)] rounded-2xl border border-[var(--ds-gray-200)] shadow-[var(--ds-shadow-lg)] p-4 desk:p-4 wide:px-5 wide:py-4'
        }
      >
        <div className="flex flex-col desk:flex-row items-stretch desk:items-center gap-2.5">
          <div
            data-popover-owner="package-query"
            onClick={() => {
              setOpenDropdown(true);
              if (!isMobileViewport) inputRef.current?.focus();
            }}
            className={`relative flex-1 min-w-0 rounded-xl border px-3 py-1.5 min-h-[3.5rem] flex items-center gap-2 cursor-text transition-colors ${validationError
              ? 'z-30 bg-[var(--ds-destructive-50)]/40 border-[var(--ds-destructive)]'
              : openDropdown
                ? 'z-30 bg-[var(--ds-white)] border-[var(--ds-primary)] ring-2 ring-[var(--ds-primary)]/15'
                : 'bg-[var(--ds-surface)]/75 border-transparent hover:bg-[var(--ds-gray-100)]/90'
              }`}
          >
            <ValidationTooltip message={validationError} align="left" onDismiss={clearValidation} />
            <InputField
              variant="search"
              inputRef={inputRef}
              id="package-search-input"
              type="text"
              label="Busque su paquete"
              readOnly={isMobileViewport}
              state={validationError ? 'error' : 'default'}
              isActive={openDropdown}
              value={query}
              onFocus={() => {
                if (!isMobileViewport) setOpenDropdown(true);
              }}
              onChange={(e) => {
                setQuery(e.target.value);
                clearValidation();
                setOpenDropdown(true);
              }}
              onClear={() => {
                setQuery('');
                clearValidation();
                setOpenDropdown(true);
              }}
              placeholder="Ciudad, interés, palabra clave"
              aria-expanded={openDropdown}
              leftIcon={<FundamentalsIcon name="location_on" className="w-5 h-5 text-[var(--ds-secondary)] shrink-0" />}
            />

            <SearchLayerShell
              open={openDropdown}
              isMobileViewport={isMobileViewport}
              title="Busque su paquete"
              align="left"
              widthClass="tablet:w-full"
              maxHeightClass="tablet:max-h-[340px]"
              onClose={() => setOpenDropdown(false)}
            >
              <div className="desk:hidden mb-3">
                <InputField
                  type="text"
                  label="Destino o interés"
                  value={query}
                  onFocus={(e) => {
                    const el = e.currentTarget;
                    window.requestAnimationFrame(() => el.select());
                  }}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    clearValidation();
                  }}
                  onClear={() => {
                    setQuery('');
                    clearValidation();
                  }}
                  placeholder="Ciudad, interés, palabra clave"
                  autoFocus
                  leftIcon={<FundamentalsIcon name="search" className="w-4 h-4" />}
                />
              </div>

              {filtered.length > 0 ? (
                <ul role="listbox" aria-label="Sugerencias de paquetes" className="space-y-1">
                  {filtered.map((item) => (
                    <li key={item.id}>
                      <button
                        type="button"
                        role="option"
                        aria-selected={query === item.label}
                        onClick={() => {
                          setQuery(item.label);
                          clearValidation();
                          setOpenDropdown(false);
                        }}
                        className="w-full min-h-[2.75rem] flex items-center gap-3 px-3 py-2 rounded-xl text-left hover:bg-[var(--ds-surface)] transition-colors cursor-pointer"
                      >
                        <FundamentalsIcon name="luggage" className="w-4 h-4 text-[var(--ds-primary)] shrink-0" />
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[var(--ds-secondary)] truncate">{item.label}</p>
                          <p className="text-xs text-[var(--ds-gray-700)] truncate">{item.subtitle}</p>
                        </div>
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-[var(--ds-gray-700)] py-4 text-center">
                  Busque directamente &ldquo;{query}&rdquo; o elija un destino sugerido.
                </p>
              )}
            </SearchLayerShell>
          </div>

          <div className="shrink-0 tablet:flex tablet:justify-center desk:block">
            <Button
              type="submit"
              variant="primary"
              size="lg"
              fullWidth={isMobileViewport}
              disabled={isSubmitting}
              className="w-full tablet:w-auto tablet:min-w-[14rem] tablet:px-8 desk:min-w-0 desk:px-6 min-h-[3.5rem]"
            >
              <FundamentalsIcon name="search" className="w-4 h-4" />
              <span>{isSubmitting ? 'Buscando...' : 'Buscar'}</span>
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
};
