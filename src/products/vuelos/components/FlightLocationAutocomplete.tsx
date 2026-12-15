import React, { useEffect, useMemo, useRef } from 'react';
import { useApp } from '@aviatur/context/AppContext';
import { FundamentalsIcon } from '@shared/components/FundamentalsIcon';
import { InputField } from '@shared/components/InputField';
import { CountryFlag } from '@shared/components/CountryFlag';
import {
  FLIGHT_AIRPORTS,
  FLIGHT_CITIES,
  MIN_AUTOCOMPLETE_CHARS,
  searchFlightLocations,
  normalizeSearchText,
  type FlightLocationOption,
} from '../data/flightLocations';

export interface FlightLocationAutocompleteProps {
  query: string;
  selectedValue: string;
  excludeValue?: string;
  placeholder: string;
  fieldRole: 'origin' | 'destination';
  highlightedIndex: number;
  onQueryChange?: (value: string) => void;
  onHighlightIndex?: (index: number) => void;
  onSelect: (option: FlightLocationOption) => void;
  onClear?: () => void;
}

const renderHighlightedText = (text: string, query: string) => {
  const cleanQuery = query.trim();
  if (cleanQuery.length < MIN_AUTOCOMPLETE_CHARS) return text;

  const normText = normalizeSearchText(text);
  const normQuery = normalizeSearchText(cleanQuery.replace(/[()]/g, ' ').split(/\s+/)[0] || '');
  if (!normQuery) return text;

  const idx = normText.indexOf(normQuery);
  if (idx === -1) return text;

  const end = idx + normQuery.length;
  return (
    <>
      {text.slice(0, idx)}
      <mark className="bg-[var(--ds-gray-100)] text-[var(--ds-secondary)] rounded-[3px] px-0.5 font-semibold">
        {text.slice(idx, end)}
      </mark>
      {text.slice(end)}
    </>
  );
};

export const FlightLocationAutocomplete: React.FC<FlightLocationAutocompleteProps> = ({
  query,
  selectedValue,
  excludeValue = '',
  placeholder,
  fieldRole,
  highlightedIndex,
  onQueryChange,
  onHighlightIndex,
  onSelect,
  onClear,
}) => {
  const { recentSearches } = useApp();
  const modalInputRef = useRef<HTMLInputElement>(null);
  const hasModalInput = Boolean(onQueryChange);

  useEffect(() => {
    if (!hasModalInput) return;
    const focusInput = () => {
      modalInputRef.current?.focus({ preventScroll: true });
    };
    focusInput();
    const timer = window.setTimeout(focusInput, 80);
    return () => window.clearTimeout(timer);
  }, [hasModalInput, fieldRole]);

  const { destinations, airports, isDefaultSuggestions, requiresMoreChars, trimmedLength } = useMemo(
    () => searchFlightLocations(query),
    [query]
  );

  const recentLocations = useMemo<FlightLocationOption[]>(() => {
    if (!isDefaultSuggestions || recentSearches.length === 0) return [];
    const catalog = [...FLIGHT_CITIES, ...FLIGHT_AIRPORTS];
    const seen = new Set<string>();
    const results: FlightLocationOption[] = [];

    for (const search of recentSearches) {
      if (search.vertical && search.vertical !== 'Vuelos') continue;
      const rawValues =
        fieldRole === 'origin'
          ? [search.origin]
          : search.tripType === 'multiCity'
            ? search.destination.split(' · ')
            : [search.destination];

      for (const raw of rawValues) {
        const clean = raw?.trim();
        if (!clean) continue;
        const norm = normalizeSearchText(clean);
        if (!norm || seen.has(norm)) continue;
        seen.add(norm);

        const matched = catalog.find(
          (loc) =>
            normalizeSearchText(loc.displayValue) === norm ||
            normalizeSearchText(loc.city) === norm ||
            (loc.code && normalizeSearchText(loc.code) === norm)
        );

        results.push(
          matched ?? {
            id: `recent-${fieldRole}-${norm}`,
            kind: 'city',
            name: clean,
            code: '',
            city: clean,
            country: 'Búsqueda reciente',
            subtitle: 'Búsqueda reciente',
            countryCode: 'CO',
            displayValue: clean,
          }
        );

        if (results.length >= 3) return results;
      }
    }

    return results;
  }, [isDefaultSuggestions, recentSearches, fieldRole]);

  const showRecentOnly = isDefaultSuggestions && recentLocations.length > 0;
  const popularDestinations = showRecentOnly ? [] : destinations;

  const remainingChars = Math.max(0, MIN_AUTOCOMPLETE_CHARS - trimmedLength);

  return (
    <div className="space-y-3 pb-5 tablet:pb-0">
      {/* Input estándar de Fundamentals dentro de la hoja inferior */}
      {onQueryChange && (
        <div className="tablet:hidden">
          <InputField
            inputRef={modalInputRef}
            type="text"
            label={fieldRole === 'origin' ? 'Origen' : 'Destino'}
            autoComplete="off"
            role="combobox"
            aria-autocomplete="list"
            value={query}
            isActive
            onChange={(e) => onQueryChange(e.target.value)}
            onClear={onClear}
            clearable={Boolean(onClear)}
            placeholder={placeholder}
            aria-label={
              fieldRole === 'origin'
                ? 'Buscar destino de origen'
                : 'Buscar destino de viaje'
            }
            autoFocus
            leftIcon={<FundamentalsIcon name="search" className="w-4 h-4 text-[var(--ds-secondary)]" />}
          />
        </div>
      )}

      {/* Encabezado neutro minimalista (solo cuando hay sugerencias o resultados activos) */}
      {!requiresMoreChars && (popularDestinations.length > 0 || recentLocations.length > 0) && !(isDefaultSuggestions && recentLocations.length > 0) && (
        <div className="flex items-center justify-between px-1.5 pb-1.5 border-b border-[var(--ds-gray-200)]">
          <p
            id={`${fieldRole}-destinations-heading`}
            className="text-xs font-semibold text-[var(--ds-gray-700)]"
          >
            {isDefaultSuggestions ? 'Destinos populares' : 'Destinos coincidentes'}
          </p>
          {!isDefaultSuggestions && (
            <span className="text-xs font-medium text-[var(--ds-gray-700)] avia-tabular">
              {destinations.length + airports.length}{' '}
              {destinations.length + airports.length === 1 ? 'resultado' : 'resultados'}
            </span>
          )}
        </div>
      )}

      {/* Estado de conteo mínimo (< 3 caracteres): sin resultados todavía */}
      {requiresMoreChars ? (
        <div className="py-7 px-3 text-center space-y-1.5">
          <FundamentalsIcon
            name="search"
            className="w-5 h-5 text-[var(--ds-gray-600)] mx-auto"
          />
          <p className="text-sm font-semibold text-[var(--ds-secondary)]">
            Escriba al menos {MIN_AUTOCOMPLETE_CHARS} caracteres
          </p>
          <p className="text-xs text-[var(--ds-gray-700)]">
            {remainingChars === 1
              ? 'Le falta 1 carácter para ver resultados (ej. Madrid, Cancún).'
              : `Le faltan ${remainingChars} caracteres para ver resultados (ej. Madrid, Cancún).`}
          </p>
        </div>
      ) : popularDestinations.length > 0 || airports.length > 0 || recentLocations.length > 0 ? (
        <div className="space-y-2.5 flex-1 tablet:max-h-[300px] tablet:overflow-y-auto pr-0.5">
          {isDefaultSuggestions && recentLocations.length > 0 && (
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 px-1.5 pb-1 border-b border-[var(--ds-gray-200)]">
                <FundamentalsIcon name="schedule" className="w-3.5 h-3.5 text-[var(--ds-gray-700)]" />
                <p
                  id={`${fieldRole}-recent-heading`}
                  className="text-xs font-semibold text-[var(--ds-gray-700)]"
                >
                  Búsquedas recientes
                </p>
              </div>
              <ul
                role="listbox"
                aria-labelledby={`${fieldRole}-recent-heading`}
                className="space-y-0.5"
              >
                {recentLocations.map((item, idx) => {
                  const isSelected =
                    normalizeSearchText(selectedValue) === normalizeSearchText(item.displayValue);
                  const isHighlighted = highlightedIndex >= 0 && highlightedIndex === idx;
                  const isSameAsOpposite =
                    Boolean(excludeValue.trim()) &&
                    normalizeSearchText(excludeValue) === normalizeSearchText(item.displayValue);

                  return (
                    <li key={`recent-${item.id}`} role="none">
                      <button
                        id={`${fieldRole}-recent-opt-${item.id}`}
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        onMouseEnter={() => onHighlightIndex?.(idx)}
                        onClick={() => onSelect(item)}
                        className={`w-full text-left px-2.5 py-2 min-h-[2.75rem] rounded-xl flex items-center justify-between gap-2.5 transition-colors cursor-pointer ${
                          isSelected || isHighlighted
                            ? 'bg-[var(--ds-surface)] text-[var(--ds-secondary)]'
                            : 'hover:bg-[var(--ds-surface)] text-[var(--ds-secondary)]'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <CountryFlag code={item.countryCode} size="md" />
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 min-w-0">
                              <span
                                className={`text-sm truncate ${
                                  isSelected
                                    ? 'font-bold text-[var(--ds-secondary)]'
                                    : 'font-semibold text-[var(--ds-secondary)]'
                                }`}
                              >
                                {item.city}
                              </span>
                              {isSameAsOpposite && (
                                <span className="text-xs font-normal text-[var(--ds-gray-700)] shrink-0">
                                  ({fieldRole === 'origin' ? 'Destino actual' : 'Origen actual'})
                                </span>
                              )}
                            </div>
                            <p className="text-xs leading-[1.4] text-[var(--ds-gray-700)] truncate">
                              {item.country}
                            </p>
                          </div>
                        </div>

                        {isSelected ? (
                          <FundamentalsIcon
                            name="check"
                            className="w-4 h-4 text-[var(--ds-secondary)] shrink-0"
                          />
                        ) : (
                          <span className="text-xs font-medium text-[var(--ds-primary)] shrink-0">
                            Reciente
                          </span>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          {popularDestinations.length > 0 && (
            <div className="space-y-1">
              {(!isDefaultSuggestions || recentLocations.length > 0) && (
                <div className="flex items-center gap-1.5 px-1.5 pb-1 border-b border-[var(--ds-gray-200)]">
                  <FundamentalsIcon
                    name={isDefaultSuggestions ? 'search' : 'location_on'}
                    className="w-3.5 h-3.5 text-[var(--ds-gray-700)] shrink-0"
                  />
                  <p
                    id={`${fieldRole}-destinations-heading`}
                    className="text-xs font-semibold text-[var(--ds-gray-700)]"
                  >
                    {isDefaultSuggestions ? 'Destinos populares' : 'Ciudades'}
                  </p>
                </div>
              )}
              <ul
                role="listbox"
                aria-labelledby={`${fieldRole}-destinations-heading`}
                className="space-y-0.5"
              >
                {popularDestinations.map((item, rawIdx) => {
                  const idx = recentLocations.length + rawIdx;
                  const isSelected =
                    normalizeSearchText(selectedValue) === normalizeSearchText(item.displayValue);
                  const isHighlighted = highlightedIndex >= 0 && highlightedIndex === idx;
                  const isSameAsOpposite =
                    Boolean(excludeValue.trim()) &&
                    normalizeSearchText(excludeValue) === normalizeSearchText(item.displayValue);

                  return (
                    <li key={item.id} role="none">
                      <button
                        id={`${fieldRole}-opt-${item.id}`}
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        onMouseEnter={() => onHighlightIndex?.(idx)}
                        onClick={() => onSelect(item)}
                        className={`w-full text-left px-2.5 py-2 min-h-[2.75rem] rounded-xl flex items-center justify-between gap-2.5 transition-colors cursor-pointer ${
                          isSelected || isHighlighted
                            ? 'bg-[var(--ds-surface)] text-[var(--ds-secondary)]'
                            : 'hover:bg-[var(--ds-surface)] text-[var(--ds-secondary)]'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <CountryFlag code={item.countryCode} size="md" />
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 min-w-0">
                              <span
                                className={`text-sm truncate ${
                                  isSelected
                                    ? 'font-bold text-[var(--ds-secondary)]'
                                    : 'font-semibold text-[var(--ds-secondary)]'
                                }`}
                              >
                                {renderHighlightedText(item.city, query)}
                              </span>
                              {isSameAsOpposite && (
                                <span className="text-xs font-normal text-[var(--ds-gray-700)] shrink-0">
                                  ({fieldRole === 'origin' ? 'Destino actual' : 'Origen actual'})
                                </span>
                              )}
                            </div>
                            <p className="text-xs leading-[1.4] text-[var(--ds-gray-700)] truncate">
                              {renderHighlightedText(item.country, query)}
                            </p>
                          </div>
                        </div>

                        {isSelected && (
                          <FundamentalsIcon
                            name="check"
                            className="w-4 h-4 text-[var(--ds-secondary)] shrink-0"
                          />
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          {airports.length > 0 && (
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 px-1.5 pb-1 border-b border-[var(--ds-gray-200)]">
                <FundamentalsIcon
                  name="flight"
                  className="w-3.5 h-3.5 text-[var(--ds-gray-700)] shrink-0"
                />
                <p
                  id={`${fieldRole}-airports-heading`}
                  className="text-xs font-semibold text-[var(--ds-gray-700)]"
                >
                  Aeropuertos
                </p>
              </div>
              <ul
                role="listbox"
                aria-labelledby={`${fieldRole}-airports-heading`}
                className="space-y-0.5"
              >
                {airports.map((item, rawIdx) => {
                  const idx = recentLocations.length + popularDestinations.length + rawIdx;
                  const isSelected =
                    normalizeSearchText(selectedValue) === normalizeSearchText(item.displayValue);
                  const isHighlighted = highlightedIndex >= 0 && highlightedIndex === idx;
                  const isSameAsOpposite =
                    Boolean(excludeValue.trim()) &&
                    normalizeSearchText(excludeValue) === normalizeSearchText(item.displayValue);

                  return (
                    <li key={item.id} role="none">
                      <button
                        id={`${fieldRole}-opt-${item.id}`}
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        onMouseEnter={() => onHighlightIndex?.(idx)}
                        onClick={() => onSelect(item)}
                        className={`w-full text-left px-2.5 py-2 min-h-[2.75rem] rounded-xl flex items-center justify-between gap-2.5 transition-colors cursor-pointer ${
                          isSelected || isHighlighted
                            ? 'bg-[var(--ds-surface)] text-[var(--ds-secondary)]'
                            : 'hover:bg-[var(--ds-surface)] text-[var(--ds-secondary)]'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <CountryFlag code={item.countryCode} size="md" />
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 min-w-0">
                              <span
                                className={`text-sm truncate ${
                                  isSelected
                                    ? 'font-bold text-[var(--ds-secondary)]'
                                    : 'font-semibold text-[var(--ds-secondary)]'
                                }`}
                              >
                                {renderHighlightedText(`${item.name} (${item.code})`, query)}
                              </span>
                              {isSameAsOpposite && (
                                <span className="text-xs font-normal text-[var(--ds-gray-700)] shrink-0">
                                  ({fieldRole === 'origin' ? 'Destino actual' : 'Origen actual'})
                                </span>
                              )}
                            </div>
                            <p className="text-xs leading-[1.4] text-[var(--ds-gray-700)] truncate">
                              {renderHighlightedText(item.subtitle, query)}
                            </p>
                          </div>
                        </div>

                        {isSelected && (
                          <FundamentalsIcon
                            name="check"
                            className="w-4 h-4 text-[var(--ds-secondary)] shrink-0"
                          />
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </div>
      ) : (
        <div className="py-7 px-3 text-center space-y-1.5">
          <FundamentalsIcon
            name="search"
            className="w-5 h-5 text-[var(--ds-gray-600)] mx-auto"
          />
          <p className="text-sm font-semibold text-[var(--ds-secondary)]">
            No encontramos destinos para &ldquo;{query.trim()}&rdquo;
          </p>
          <p className="text-xs text-[var(--ds-gray-700)]">
            Pruebe con el nombre de la ciudad o país (ej. Bogotá, Madrid, Cancún).
          </p>
        </div>
      )}
    </div>
  );
};
