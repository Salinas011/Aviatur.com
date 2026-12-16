import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { Button } from '@shared/components/Button';
import { FundamentalsIcon } from '@shared/components/FundamentalsIcon';
import { InputField } from '@shared/components/InputField';
import { trackClarityEvent } from '@shared/utils/clarity';
import {
  DEFAULT_AIRLINE_FILTER,
  FLIGHT_HOURS_24,
  FLIGHT_TIME_SLOTS,
  filterAirlinesByQuery,
  formatAirlinesSummary,
  formatFlightTimeSummary,
  parseSelectedAirlines,
  toggleAirlineSelection,
} from '../data/flightMoreOptions';

export interface FlightMoreOptionsModalProps {
  tripType: 'roundTrip' | 'oneWay' | 'multiCity';
  departureTimePref: string;
  returnTimePref: string;
  airlineFilter: string;
  isMobileViewport?: boolean;
  onChangeDepartureTime: (next: string) => void;
  onChangeReturnTime: (next: string) => void;
  onChangeAirline: (next: string) => void;
  onClearAll: () => void;
  onApply: () => void;
}

type MoreOptionsSection = 'departure' | 'return' | 'airlines' | null;

export const FlightMoreOptionsModal: React.FC<FlightMoreOptionsModalProps> = ({
  tripType,
  departureTimePref,
  returnTimePref,
  airlineFilter,
  isMobileViewport = false,
  onChangeDepartureTime,
  onChangeReturnTime,
  onChangeAirline,
  onClearAll,
  onApply,
}) => {
  const [openSection, setOpenSection] = useState<MoreOptionsSection>(null);
  const [airlineQuery, setAirlineQuery] = useState('');
  const departureRef = useRef<HTMLDivElement>(null);
  const returnRef = useRef<HTMLDivElement>(null);
  const airlinesRef = useRef<HTMLDivElement>(null);

  const isReturnDisabled = tripType === 'oneWay';
  const isMultiCity = tripType === 'multiCity';

  useEffect(() => {
    if (!openSection) return;
    const handleOutsideClick = (e: MouseEvent) => {
      const target = e.target as Node;
      const activeRef =
        openSection === 'departure'
          ? departureRef.current
          : openSection === 'return'
            ? returnRef.current
            : airlinesRef.current;
      if (activeRef && !activeRef.contains(target)) {
        setOpenSection(null);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setOpenSection(null);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [openSection]);

  const selectedAirlines = useMemo(() => parseSelectedAirlines(airlineFilter), [airlineFilter]);

  const filteredAirlines = useMemo(() => {
    const base = filterAirlinesByQuery(airlineQuery);
    if (airlineQuery.trim() || selectedAirlines.length === 0) return base;
    const selectedSet = new Set(selectedAirlines);
    return [...base.filter((a) => selectedSet.has(a)), ...base.filter((a) => !selectedSet.has(a))];
  }, [airlineQuery, selectedAirlines]);

  const toggleAirline = (airline: string) => {
    onChangeAirline(toggleAirlineSelection(selectedAirlines, airline));
    trackClarityEvent('home_flight_airline_pref_change');
  };

  const toggleSection = (section: Exclude<MoreOptionsSection, null>) => {
    setOpenSection((prev) => (prev === section ? null : section));
  };

  const airlinesSummary = formatAirlinesSummary(selectedAirlines);

  const hasAnyActiveFilter =
    (!isMultiCity &&
      (departureTimePref !== 'Sin preferencia' ||
        (!isReturnDisabled && returnTimePref !== 'Sin preferencia'))) ||
    selectedAirlines.length > 0;

  const renderInputTrigger = ({
    section,
    label,
    value,
    icon,
    isActiveValue = false,
    disabled = false,
  }: {
    section: Exclude<MoreOptionsSection, null>;
    label: string;
    value: string;
    icon: React.ComponentProps<typeof FundamentalsIcon>['name'];
    isActiveValue?: boolean;
    disabled?: boolean;
  }) => {
    const isExpanded = !disabled && openSection === section;
    return (
      <button
        type="button"
        disabled={disabled}
        aria-expanded={isExpanded}
        onClick={() => toggleSection(section)}
        className={`relative w-full border rounded-lg px-3.5 pt-6 pb-2 h-[3.75rem] min-h-[3.75rem] flex items-center text-left transition-colors ${
          disabled
            ? 'border-[var(--ds-gray-300)] bg-[var(--ds-white)] opacity-55 cursor-not-allowed'
            : isExpanded
              ? 'border-[var(--ds-secondary)] bg-[var(--ds-white)] ring-2 ring-[var(--ds-secondary)]/15 cursor-pointer'
              : isActiveValue
                ? 'border-[var(--ds-secondary)] bg-[var(--ds-white)] hover:bg-[var(--ds-surface)]/40 cursor-pointer'
                : 'border-[var(--ds-gray-300)] bg-[var(--ds-white)] hover:border-[var(--ds-gray-400)] cursor-pointer'
        }`}
      >
        <span
          className={`absolute top-1.5 left-3.5 right-3.5 text-xs font-medium leading-none truncate whitespace-nowrap pointer-events-none ${
            disabled
              ? 'text-[var(--ds-gray-500)]'
              : isExpanded || isActiveValue
                ? 'text-[var(--ds-secondary)]'
                : 'text-[var(--ds-gray-800)]'
          }`}
        >
          {label}
        </span>
        <div className="flex items-center gap-2 w-full min-w-0">
          <FundamentalsIcon
            name={icon}
            className={`w-4 h-4 shrink-0 ${
              disabled
                ? 'text-[var(--ds-gray-500)]'
                : 'text-[var(--ds-secondary)]'
            }`}
          />
          <span
            className={`flex-1 min-w-0 text-base truncate avia-tabular ${
              disabled
                ? 'text-[var(--ds-gray-500)] font-normal'
                : isActiveValue
                  ? 'text-[var(--ds-secondary)] font-semibold'
                  : 'text-[var(--ds-secondary)] font-normal'
            }`}
          >
            {value}
          </span>
          <ChevronDown
            aria-hidden="true"
            className={`w-4 h-4 shrink-0 ${
              disabled ? 'text-[var(--ds-gray-500)]' : 'text-[var(--ds-secondary)]'
            } transition-transform duration-150 ${
              isExpanded ? 'rotate-180' : ''
            }`}
          />
        </div>
      </button>
    );
  };

  const renderTimeDropdown = (
    currentPref: string,
    onUpdate: (nextPref: string) => void
  ) => (
    <div
      role="listbox"
      aria-label="Seleccionar horario"
      className="absolute left-0 right-0 top-full mt-1.5 z-30 max-h-56 overflow-y-auto rounded-xl border border-[var(--ds-gray-200)] bg-[var(--ds-white)] shadow-[var(--ds-shadow-lg)] p-1.5 space-y-0.5 animate-dropdown-in"
    >
      {FLIGHT_TIME_SLOTS.map((slot) => {
        const active = currentPref === slot.id;
        return (
          <button
            key={slot.id}
            type="button"
            role="option"
            aria-selected={active}
            onClick={() => {
              onUpdate(slot.id);
              trackClarityEvent('home_flight_time_pref_change');
              setOpenSection(null);
            }}
            className={`w-full flex items-center justify-between gap-3 px-3 min-h-[2.5rem] rounded-lg text-sm text-left transition-colors cursor-pointer ${
              active
                ? 'bg-[var(--ds-primary-25)] text-[var(--ds-primary)] font-semibold'
                : 'text-[var(--ds-secondary)] font-normal hover:bg-[var(--ds-surface)]'
            }`}
          >
            <span className="truncate">
              {slot.label}
              <span className="ml-1.5 text-xs text-[var(--ds-gray-700)] font-normal">
                ({slot.detail})
              </span>
            </span>
            <span
              aria-hidden="true"
              className={`w-4 h-4 shrink-0 rounded-full border flex items-center justify-center transition-colors ${
                active
                  ? 'border-[var(--ds-primary)] bg-[var(--ds-primary)]'
                  : 'border-[var(--ds-gray-400)] bg-[var(--ds-white)]'
              }`}
            >
              {active && <span className="w-1.5 h-1.5 rounded-full bg-[var(--ds-white)]" />}
            </span>
          </button>
        );
      })}

      <div className="my-1 border-t border-[var(--ds-gray-200)]" aria-hidden="true" />
      <p className="px-3 py-1 text-xs font-semibold text-[var(--ds-gray-700)]">
        Hora específica (24 horas)
      </p>

      {FLIGHT_HOURS_24.map((hour) => {
        const active = currentPref === hour;
        return (
          <button
            key={hour}
            type="button"
            role="option"
            aria-selected={active}
            onClick={() => {
              onUpdate(hour);
              trackClarityEvent('home_flight_time_pref_change');
              setOpenSection(null);
            }}
            className={`w-full flex items-center justify-between gap-3 px-3 min-h-[2.375rem] rounded-lg text-sm text-left avia-tabular transition-colors cursor-pointer ${
              active
                ? 'bg-[var(--ds-primary-25)] text-[var(--ds-primary)] font-semibold'
                : 'text-[var(--ds-secondary)] font-normal hover:bg-[var(--ds-surface)]'
            }`}
          >
            <span>{hour}</span>
            <span
              aria-hidden="true"
              className={`w-4 h-4 shrink-0 rounded-full border flex items-center justify-center transition-colors ${
                active
                  ? 'border-[var(--ds-primary)] bg-[var(--ds-primary)]'
                  : 'border-[var(--ds-gray-400)] bg-[var(--ds-white)]'
              }`}
            >
              {active && <span className="w-1.5 h-1.5 rounded-full bg-[var(--ds-white)]" />}
            </span>
          </button>
        );
      })}
    </div>
  );

  return (
    <div className="flex-1 flex flex-col gap-3">
      {!isMultiCity && (
        <>
          {/* 1. Horario de salida */}
          <div ref={departureRef} className="relative">
            {renderInputTrigger({
              section: 'departure',
              label: 'Horario de salida',
              value: formatFlightTimeSummary(departureTimePref),
              icon: 'schedule',
              isActiveValue: departureTimePref !== 'Sin preferencia',
            })}
            {openSection === 'departure' && renderTimeDropdown(departureTimePref, onChangeDepartureTime)}
          </div>

          {/* 2. Horario de regreso */}
          <div ref={returnRef} className="relative">
            {renderInputTrigger({
              section: 'return',
              label: 'Horario de regreso',
              value: isReturnDisabled ? 'No aplica en solo ida' : formatFlightTimeSummary(returnTimePref),
              icon: 'schedule',
              isActiveValue: !isReturnDisabled && returnTimePref !== 'Sin preferencia',
              disabled: isReturnDisabled,
            })}
            {!isReturnDisabled && openSection === 'return' && renderTimeDropdown(returnTimePref, onChangeReturnTime)}
          </div>
        </>
      )}

      {/* 3. Aerolíneas preferidas (buscador directo tipo combobox) */}
      <div ref={airlinesRef} className="relative">
        <InputField
          type="text"
          label="Aerolíneas preferidas"
          autoComplete="off"
          role="combobox"
          aria-autocomplete="list"
          placeholder={selectedAirlines.length > 0 ? airlinesSummary : 'Cualquiera o escriba para buscar...'}
          value={openSection === 'airlines' ? airlineQuery : airlinesSummary}
          isActive={openSection === 'airlines'}
          state={selectedAirlines.length > 0 ? 'complete' : 'default'}
          leftIcon={<FundamentalsIcon name="flight" className="w-4 h-4 text-[var(--ds-secondary)]" />}
          wrapperClassName={`h-[3.75rem] ${openSection === 'airlines' ? 'ring-2 ring-[var(--ds-secondary)]/15' : ''}`}
          clearable={airlineQuery.length > 0 || selectedAirlines.length > 0}
          clearButtonClassName="w-6 h-6 rounded-full flex items-center justify-center text-[var(--ds-gray-700)] hover:bg-[var(--ds-surface)] hover:text-[var(--ds-secondary)] transition-colors cursor-pointer shrink-0"
          onFocus={() => setOpenSection('airlines')}
          onClick={() => setOpenSection('airlines')}
          onChange={(e) => {
            if (openSection !== 'airlines') setOpenSection('airlines');
            setAirlineQuery(e.target.value);
          }}
          onClear={() => {
            if (airlineQuery) {
              setAirlineQuery('');
            } else {
              onChangeAirline(DEFAULT_AIRLINE_FILTER);
              trackClarityEvent('home_flight_airline_pref_change');
            }
          }}
          aria-expanded={openSection === 'airlines'}
          aria-haspopup="listbox"
        />

        {openSection === 'airlines' && (
          <div
            role="listbox"
            aria-label="Seleccionar una o varias aerolíneas"
            aria-multiselectable="true"
            className="absolute left-0 right-0 top-full mt-1.5 z-30 max-h-44 overflow-y-auto rounded-xl border border-[var(--ds-gray-200)] bg-[var(--ds-white)] shadow-[var(--ds-shadow-lg)] p-1.5 space-y-0.5 animate-dropdown-in"
          >
            {!airlineQuery.trim() && (
              <button
                type="button"
                role="option"
                aria-selected={selectedAirlines.length === 0}
                onClick={() => {
                  onChangeAirline(DEFAULT_AIRLINE_FILTER);
                  setAirlineQuery('');
                  trackClarityEvent('home_flight_airline_pref_change');
                }}
                className={`w-full flex items-center justify-between gap-3 px-3 min-h-[2.5rem] rounded-lg text-sm text-left transition-colors cursor-pointer ${
                  selectedAirlines.length === 0
                    ? 'bg-[var(--ds-primary-25)] text-[var(--ds-primary)] font-semibold'
                    : 'text-[var(--ds-secondary)] font-normal hover:bg-[var(--ds-surface)]'
                }`}
              >
                <span>Cualquiera</span>
                <span
                  aria-hidden="true"
                  className={`w-4 h-4 shrink-0 flex items-center justify-center border rounded-[4px] transition-colors ${
                    selectedAirlines.length === 0
                      ? 'bg-[var(--ds-primary)] border-[var(--ds-primary)] text-[var(--ds-white)]'
                      : 'bg-[var(--ds-white)] border-[var(--ds-gray-400)]'
                  }`}
                >
                  {selectedAirlines.length === 0 && <FundamentalsIcon name="check" className="w-2.5 h-2.5" />}
                </span>
              </button>
            )}

            {filteredAirlines.length > 0 ? (
              filteredAirlines.map((name) => {
                const active = selectedAirlines.includes(name);
                return (
                  <button
                    key={name}
                    type="button"
                    role="option"
                    aria-selected={active}
                    onClick={() => toggleAirline(name)}
                    className={`w-full flex items-center justify-between gap-3 px-3 min-h-[2.5rem] rounded-lg text-sm text-left transition-colors cursor-pointer ${
                      active
                        ? 'bg-[var(--ds-primary-25)] text-[var(--ds-primary)] font-semibold'
                        : 'text-[var(--ds-secondary)] font-normal hover:bg-[var(--ds-surface)]'
                    }`}
                  >
                    <span className="truncate">{name}</span>
                    <span
                      aria-hidden="true"
                      className={`w-4 h-4 shrink-0 flex items-center justify-center border rounded-[4px] transition-colors ${
                        active
                          ? 'bg-[var(--ds-primary)] border-[var(--ds-primary)] text-[var(--ds-white)]'
                          : 'bg-[var(--ds-white)] border-[var(--ds-gray-400)]'
                      }`}
                    >
                      {active && <FundamentalsIcon name="check" className="w-2.5 h-2.5" />}
                    </span>
                  </button>
                );
              })
            ) : (
              <p className="px-3 py-4 text-xs text-center text-[var(--ds-gray-700)]">
                No encontramos aerolíneas con ese nombre.
              </p>
            )}
          </div>
        )}
      </div>

      {/* Pie fijo en móvil, compacto en tablet/desktop */}
      <div className="sticky bottom-0 z-20 bg-[var(--ds-white)] pt-3 pb-4 -mx-5 px-5 tablet:static tablet:mx-0 tablet:px-0 tablet:pb-0 tablet:pt-2.5 border-t border-[var(--ds-gray-200)] grid grid-cols-2 gap-2.5 tablet:flex tablet:items-center tablet:justify-end mt-auto">
        <Button
          type="button"
          variant="secondary"
          size="sm"
          disabled={!hasAnyActiveFilter}
          onClick={() => {
            setAirlineQuery('');
            trackClarityEvent('home_flight_more_options_clear');
            onClearAll();
          }}
          className="w-full tablet:w-auto px-5"
        >
          Limpiar
        </Button>
        <Button
          type="button"
          variant="primary"
          size="sm"
          fullWidth={isMobileViewport}
          onClick={() => {
            trackClarityEvent('home_flight_more_options_apply');
            onApply();
          }}
          className="w-full tablet:w-auto px-6"
        >
          Aplicar
        </Button>
      </div>
    </div>
  );
};
