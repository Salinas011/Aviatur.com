import React from 'react';
import { Trash2 } from 'lucide-react';
import { Button } from '@shared/components/Button';
import { FundamentalsIcon } from '@shared/components/FundamentalsIcon';
import { InputField } from '@shared/components/InputField';
import { SearchLayerShell } from '@shared/components/SearchLayerShell';
import { TravelDateRangePicker } from '@shared/components/TravelDateRangePicker';
import { trackClarityEvent } from '@shared/utils/clarity';
import {
  FLIGHT_HOURS_24,
  FLIGHT_TIME_SLOTS,
  formatFlightTimeSummary,
} from '../data/flightMoreOptions';
import { FlightLocationAutocomplete } from './FlightLocationAutocomplete';

export interface MultiCityLeg {
  id: string;
  origin: string;
  destination: string;
  date: string;
  timePref?: string;
}

export const MAX_MULTI_CITY_LEGS = 6;

interface MultiCitySegmentsProps {
  legs: MultiCityLeg[];
  openPopover: string | null;
  setOpenPopover: (next: string | null) => void;
  locationQuery: string;
  setLocationQuery: (query: string) => void;
  setHighlightedOptionIdx: (idx: number) => void;
  highlightedOptionIdx: number;
  isMobileViewport: boolean;
  isSubmitting: boolean;
  ctaLabel: string;
  minBaseDate: string;
  formatShortDate: (iso: string) => string;
  onUpdateLeg: (idx: number, patch: Partial<MultiCityLeg>) => void;
  onSwapLeg: (idx: number) => void;
  onAddLeg: () => void;
  onRemoveLeg: (idx: number) => void;
}

export const MultiCitySegments: React.FC<MultiCitySegmentsProps> = ({
  legs,
  openPopover,
  setOpenPopover,
  locationQuery,
  setLocationQuery,
  highlightedOptionIdx,
  setHighlightedOptionIdx,
  isMobileViewport,
  isSubmitting,
  ctaLabel,
  minBaseDate,
  formatShortDate,
  onUpdateLeg,
  onSwapLeg,
  onAddLeg,
  onRemoveLeg,
}) => {
  return (
    <div className="relative z-20 space-y-3 animate-panel-switch">
      {legs.map((leg, idx) => {
        const originKey = `leg-${idx}-origin`;
        const destKey = `leg-${idx}-dest`;
        const dateKey = `leg-${idx}-date`;
        const timeKey = `leg-${idx}-time`;
        const originOpen = openPopover === originKey;
        const destOpen = openPopover === destKey;
        const dateOpen = openPopover === dateKey;
        const timeOpen = openPopover === timeKey;
        const currentLegTime = leg.timePref || 'Sin preferencia';
        const minLegDate = idx > 0 && legs[idx - 1].date ? legs[idx - 1].date : minBaseDate;

        return (
          <div key={leg.id} className="space-y-1.5 animate-panel-switch">
            {/* Encabezado por tramo (Vuelo 1, Vuelo 2, ... hasta 6) */}
            <div className="flex items-center justify-between px-0.5">
              <span className="text-xs font-semibold text-[var(--ds-secondary)]">
                Vuelo {idx + 1}
              </span>
              {idx >= 2 && (
                <button
                  type="button"
                  onClick={() => onRemoveLeg(idx)}
                  aria-label={`Eliminar vuelo ${idx + 1}`}
                  className="inline-flex items-center gap-1.5 px-3 min-h-[2.75rem] tablet:min-h-[2rem] rounded-full border border-[var(--ds-destructive)]/25 bg-[var(--ds-destructive-50)]/60 text-xs font-medium text-[var(--ds-destructive)] hover:bg-[var(--ds-destructive-50)] hover:border-[var(--ds-destructive)]/45 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Eliminar vuelo</span>
                </button>
              )}
            </div>

            {/* Tarjeta unificada en Phone y Tablet (<= 950px); 1 fila horizontal en Desktop (951px+) */}
            <div className="rounded-[var(--ds-radius-8)] desk:rounded-none border border-[var(--color-avia-border)] desk:border-0 bg-[var(--ds-white)] desk:bg-transparent grid grid-cols-1 desk:grid-cols-[1fr_1fr_0.8fr_0.8fr] desk:gap-1.5">
              {/* Origen + Swap + Destino */}
              <div className="relative grid grid-cols-1 desk:grid-cols-2 desk:col-span-2 gap-0 desk:gap-1.5">
                {/* Origen */}
                <div
                  data-popover-owner={originKey}
                  onClick={() => {
                    if (!originOpen) {
                      setLocationQuery(isMobileViewport ? leg.origin : '');
                      setHighlightedOptionIdx(-1);
                    }
                    setOpenPopover(originKey);
                  }}
                  className={`group relative rounded-t-[var(--ds-radius-8)] desk:rounded-xl border-0 border-b border-[var(--ds-gray-200)] desk:border bg-[var(--ds-white)] px-3 pr-14 desk:pl-2 desk:pr-4 wide:pl-2.5 wide:pr-5 py-2 desk:py-1.5 transition-colors flex items-center gap-2.5 desk:gap-1.5 min-h-[3.5rem] desk:h-[3.5rem] cursor-text ${
                    originOpen
                      ? 'z-30 ring-2 ring-[var(--ds-primary)]/15 desk:bg-[var(--ds-white)] desk:border-[var(--ds-primary)]'
                      : 'desk:bg-[var(--ds-surface)]/75 desk:border-transparent desk:hover:bg-[var(--ds-gray-100)]/90'
                  }`}
                >
                  <InputField
                    variant="search"
                    id={`flight-${originKey}-input`}
                    type="text"
                    label="Origen"
                    readOnly={isMobileViewport}
                    isActive={originOpen}
                    aria-label={`Origen vuelo ${idx + 1}`}
                    aria-expanded={originOpen}
                    value={leg.origin}
                    onFocus={(e) => {
                      if (!originOpen) {
                        setLocationQuery(isMobileViewport ? leg.origin : '');
                        setHighlightedOptionIdx(-1);
                      }
                      setOpenPopover(originKey);
                      if (!isMobileViewport) {
                        e.currentTarget.select();
                      }
                    }}
                    onChange={(e) => {
                      const val = e.target.value;
                      onUpdateLeg(idx, { origin: val });
                      setLocationQuery(val);
                      setHighlightedOptionIdx(-1);
                      setOpenPopover(originKey);
                    }}
                    onClear={() => {
                      onUpdateLeg(idx, { origin: '' });
                      setLocationQuery('');
                      setHighlightedOptionIdx(-1);
                      setOpenPopover(originKey);
                    }}
                    clearButtonClassName="hidden desk:flex desk:w-0 desk:h-6 desk:overflow-hidden desk:opacity-0 desk:group-hover:w-6 desk:group-hover:opacity-100 desk:group-focus-within:w-6 desk:group-focus-within:opacity-100 focus-visible:w-6 focus-visible:opacity-100 -mr-1 rounded-full items-center justify-center text-[var(--ds-gray-700)] hover:bg-[var(--ds-surface)] hover:text-[var(--ds-secondary)] transition-all cursor-pointer shrink-0"
                    placeholder="Ciudad de salida"
                    leftIcon={
                      <FundamentalsIcon
                        name="location_on"
                        className="w-5 h-5 desk:w-4 desk:h-4 wide:w-5 wide:h-5 shrink-0 text-[var(--ds-secondary)] transition-colors"
                      />
                    }
                  />

                  <SearchLayerShell
                    open={originOpen}
                    isMobileViewport={isMobileViewport}
                    title={`Origen · Vuelo ${idx + 1}`}
                    align="left"
                    widthClass="tablet:w-[340px]"
                    maxHeightClass="tablet:max-h-[380px]"
                    onClose={() => setOpenPopover(null)}
                  >
                    <FlightLocationAutocomplete
                      query={locationQuery}
                      selectedValue={leg.origin}
                      excludeValue={leg.destination}
                      placeholder="Busque ciudad o país..."
                      fieldRole="origin"
                      highlightedIndex={highlightedOptionIdx}
                      onQueryChange={(val) => {
                        onUpdateLeg(idx, { origin: val });
                        setLocationQuery(val);
                        setHighlightedOptionIdx(-1);
                      }}
                      onHighlightIndex={setHighlightedOptionIdx}
                      onClear={() => {
                        onUpdateLeg(idx, { origin: '' });
                        setLocationQuery('');
                        setHighlightedOptionIdx(-1);
                      }}
                      onSelect={(opt) => {
                        onUpdateLeg(idx, { origin: opt.displayValue });
                        setLocationQuery('');
                        setOpenPopover(null);
                      }}
                    />
                  </SearchLayerShell>
                </div>

                {/* Swap */}
                <button
                  type="button"
                  onClick={() => onSwapLeg(idx)}
                  aria-label={`Intercambiar origen y destino del vuelo ${idx + 1}`}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 desk:right-auto desk:left-1/2 desk:-translate-x-1/2 w-11 h-11 desk:w-7 desk:h-7 rounded-full bg-[var(--ds-white)] border border-[var(--color-avia-border)] shadow-xs flex items-center justify-center text-[var(--ds-secondary)] hover:border-[var(--ds-primary)] hover:text-[var(--ds-primary)] active:scale-95 transition-all cursor-pointer z-40"
                >
                  <FundamentalsIcon
                    name="compare_arrows"
                    className="w-4 h-4 rotate-90 desk:rotate-0"
                  />
                </button>

                {/* Destino */}
                <div
                  data-popover-owner={destKey}
                  onClick={() => {
                    if (!destOpen) {
                      setLocationQuery(isMobileViewport ? leg.destination : '');
                      setHighlightedOptionIdx(-1);
                    }
                    setOpenPopover(destKey);
                  }}
                  className={`group relative rounded-none desk:rounded-xl border-0 border-b border-[var(--ds-gray-200)] desk:border bg-[var(--ds-white)] px-3 pr-14 desk:px-2 wide:px-2.5 desk:pl-4 py-2 desk:py-1.5 transition-colors flex items-center gap-2.5 desk:gap-1.5 min-h-[3.5rem] desk:h-[3.5rem] cursor-text ${
                    destOpen
                      ? 'z-30 ring-2 ring-[var(--ds-primary)]/15 desk:bg-[var(--ds-white)] desk:border-[var(--ds-primary)]'
                      : 'desk:bg-[var(--ds-surface)]/75 desk:border-transparent desk:hover:bg-[var(--ds-gray-100)]/90'
                  }`}
                >
                  <InputField
                    variant="search"
                    id={`flight-${destKey}-input`}
                    type="text"
                    label="Destino"
                    readOnly={isMobileViewport}
                    isActive={destOpen}
                    aria-label={`Destino vuelo ${idx + 1}`}
                    aria-expanded={destOpen}
                    value={leg.destination}
                    onFocus={(e) => {
                      if (!destOpen) {
                        setLocationQuery(isMobileViewport ? leg.destination : '');
                        setHighlightedOptionIdx(-1);
                      }
                      setOpenPopover(destKey);
                      if (!isMobileViewport) {
                        e.currentTarget.select();
                      }
                    }}
                    onChange={(e) => {
                      const val = e.target.value;
                      onUpdateLeg(idx, { destination: val });
                      setLocationQuery(val);
                      setHighlightedOptionIdx(-1);
                      setOpenPopover(destKey);
                    }}
                    onClear={() => {
                      onUpdateLeg(idx, { destination: '' });
                      setLocationQuery('');
                      setHighlightedOptionIdx(-1);
                      setOpenPopover(destKey);
                    }}
                    clearButtonClassName="hidden desk:flex desk:w-0 desk:h-6 desk:overflow-hidden desk:opacity-0 desk:group-hover:w-6 desk:group-hover:opacity-100 desk:group-focus-within:w-6 desk:group-focus-within:opacity-100 focus-visible:w-6 focus-visible:opacity-100 -mr-1 rounded-full items-center justify-center text-[var(--ds-gray-700)] hover:bg-[var(--ds-surface)] hover:text-[var(--ds-secondary)] transition-all cursor-pointer shrink-0"
                    placeholder="¿A dónde desea viajar?"
                    leftIcon={
                      <FundamentalsIcon
                        name="flight"
                        className="w-5 h-5 desk:w-4 desk:h-4 wide:w-5 wide:h-5 shrink-0 text-[var(--ds-secondary)] transition-colors"
                      />
                    }
                  />

                  <SearchLayerShell
                    open={destOpen}
                    isMobileViewport={isMobileViewport}
                    title={`Destino · Vuelo ${idx + 1}`}
                    align="left"
                    widthClass="tablet:w-[340px]"
                    maxHeightClass="tablet:max-h-[380px]"
                    onClose={() => setOpenPopover(null)}
                  >
                    <FlightLocationAutocomplete
                      query={locationQuery}
                      selectedValue={leg.destination}
                      excludeValue={leg.origin}
                      placeholder="Busque ciudad o país..."
                      fieldRole="destination"
                      highlightedIndex={highlightedOptionIdx}
                      onQueryChange={(val) => {
                        onUpdateLeg(idx, { destination: val });
                        setLocationQuery(val);
                        setHighlightedOptionIdx(-1);
                      }}
                      onHighlightIndex={setHighlightedOptionIdx}
                      onClear={() => {
                        onUpdateLeg(idx, { destination: '' });
                        setLocationQuery('');
                        setHighlightedOptionIdx(-1);
                      }}
                      onSelect={(opt) => {
                        onUpdateLeg(idx, { destination: opt.displayValue });
                        setLocationQuery('');
                        setOpenPopover(null);
                      }}
                    />
                  </SearchLayerShell>
                </div>
              </div>

              {/* Fecha de salida del tramo */}
              <div
                data-popover-owner={dateKey}
                className={`group relative border-b border-[var(--ds-gray-200)] desk:rounded-xl desk:border bg-[var(--ds-white)] px-3 desk:px-2 wide:px-2.5 py-2 desk:py-1.5 min-h-[3.5rem] desk:h-[3.5rem] flex items-center transition-colors ${
                  dateOpen
                    ? 'z-30 ring-2 ring-[var(--ds-primary)]/15 desk:bg-[var(--ds-white)] desk:border-[var(--ds-primary)]'
                    : 'desk:bg-[var(--ds-surface)]/75 desk:border-transparent desk:hover:bg-[var(--ds-gray-100)]/90'
                }`}
              >
                <button
                  type="button"
                  aria-expanded={dateOpen}
                  aria-haspopup="dialog"
                  aria-label={`Fecha de salida vuelo ${idx + 1}: ${formatShortDate(leg.date)}`}
                  onClick={() => setOpenPopover(dateOpen ? null : dateKey)}
                  className="w-full flex items-center gap-2.5 desk:gap-1.5 text-left cursor-pointer"
                >
                  <FundamentalsIcon
                    name="calendar_month"
                    className="w-5 h-5 desk:w-4 desk:h-4 wide:w-5 wide:h-5 shrink-0 text-[var(--ds-secondary)] transition-colors"
                  />
                  <div className="min-w-0 flex-1">
                    <span
                      className={`block text-[12px] font-medium leading-[1.3] truncate transition-colors ${
                        dateOpen ? 'text-[var(--ds-secondary)]' : 'text-[var(--ds-gray-800)]'
                      }`}
                    >
                      Salida
                    </span>
                    <span className="block text-sm font-semibold text-[var(--ds-secondary)] truncate avia-tabular">
                      {leg.date ? formatShortDate(leg.date) : 'Seleccione la fecha'}
                    </span>
                  </div>
                </button>

                <SearchLayerShell
                  open={dateOpen}
                  isMobileViewport={isMobileViewport}
                  title={`Fecha · Vuelo ${idx + 1}`}
                  align="right"
                  widthClass="tablet:w-[min(560px,calc(100vw-3rem))] desk:w-[580px]"
                  maxHeightClass="tablet:max-h-none tablet:overflow-visible"
                  onClose={() => setOpenPopover(null)}
                >
                  <TravelDateRangePicker
                    mode="single"
                    startDate={leg.date}
                    endDate=""
                    minDate={minLegDate}
                    showFareTiers
                    isMobileViewport={isMobileViewport}
                    routeSeed={`${leg.origin}-${leg.destination}`}
                    startLabel={`Salida vuelo ${idx + 1}`}
                    onChange={(nextStart) => onUpdateLeg(idx, { date: nextStart })}
                    onApply={() => setOpenPopover(null)}
                  />
                </SearchLayerShell>
              </div>

              {/* Horario preferido del tramo */}
              <div
                data-popover-owner={timeKey}
                className={`group relative rounded-b-[var(--ds-radius-8)] desk:rounded-xl border-0 desk:border bg-[var(--ds-white)] px-3 desk:px-2 wide:px-2.5 py-2 desk:py-1.5 min-h-[3.5rem] desk:h-[3.5rem] flex items-center transition-colors ${
                  timeOpen
                    ? 'z-30 ring-2 ring-[var(--ds-primary)]/15 desk:bg-[var(--ds-white)] desk:border-[var(--ds-primary)]'
                    : 'desk:bg-[var(--ds-surface)]/75 desk:border-transparent desk:hover:bg-[var(--ds-gray-100)]/90'
                }`}
              >
                <button
                  type="button"
                  aria-expanded={timeOpen}
                  aria-haspopup="dialog"
                  aria-label={`Horario vuelo ${idx + 1}: ${formatFlightTimeSummary(currentLegTime)}`}
                  onClick={() => setOpenPopover(timeOpen ? null : timeKey)}
                  className="w-full flex items-center gap-2.5 desk:gap-1.5 text-left cursor-pointer"
                >
                  <FundamentalsIcon
                    name="schedule"
                    className="w-5 h-5 desk:w-4 desk:h-4 wide:w-5 wide:h-5 shrink-0 text-[var(--ds-secondary)] transition-colors"
                  />
                  <div className="min-w-0 flex-1">
                    <span
                      className={`block text-[12px] font-medium leading-[1.3] truncate transition-colors ${
                        timeOpen ? 'text-[var(--ds-secondary)]' : 'text-[var(--ds-gray-800)]'
                      }`}
                    >
                      Horario
                    </span>
                    <span className="block text-sm font-semibold text-[var(--ds-secondary)] truncate avia-tabular">
                      {formatFlightTimeSummary(currentLegTime)}
                    </span>
                  </div>
                </button>

                <SearchLayerShell
                  open={timeOpen}
                  isMobileViewport={isMobileViewport}
                  title={`Horario · Vuelo ${idx + 1}`}
                  align="right"
                  widthClass="tablet:w-[300px]"
                  maxHeightClass="tablet:max-h-[340px]"
                  onClose={() => setOpenPopover(null)}
                >
                  <div role="listbox" aria-label={`Seleccionar horario vuelo ${idx + 1}`} className="space-y-0.5">
                    {FLIGHT_TIME_SLOTS.map((slot) => {
                      const active = currentLegTime === slot.id;
                      return (
                        <button
                          key={slot.id}
                          type="button"
                          role="option"
                          aria-selected={active}
                          onClick={() => {
                            onUpdateLeg(idx, { timePref: slot.id });
                            trackClarityEvent('home_flight_time_pref_change');
                            setOpenPopover(null);
                          }}
                          className={`w-full flex items-center justify-between gap-3 px-3 min-h-[2.75rem] rounded-lg text-sm text-left transition-colors cursor-pointer ${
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
                      const active = currentLegTime === hour;
                      return (
                        <button
                          key={hour}
                          type="button"
                          role="option"
                          aria-selected={active}
                          onClick={() => {
                            onUpdateLeg(idx, { timePref: hour });
                            trackClarityEvent('home_flight_time_pref_change');
                            setOpenPopover(null);
                          }}
                          className={`w-full flex items-center justify-between gap-3 px-3 min-h-[2.5rem] rounded-lg text-sm text-left transition-colors cursor-pointer avia-tabular ${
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
                </SearchLayerShell>
              </div>
            </div>
          </div>
        );
      })}

      {/* Acciones de Multidestino:
          - Phone & Tablet (<= 950px): + Añadir otro vuelo arriba a todo el ancho (Buscar vuelos va al pie del formulario)
          - Desktop (951px+): + Añadir otro vuelo a la izquierda y Buscar vuelos a la derecha */}
      <div className="flex flex-col desk:flex-row desk:items-center desk:justify-between gap-2.5 pt-0.5">
        <div className="flex items-center">
          {legs.length < MAX_MULTI_CITY_LEGS && (
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={onAddLeg}
              className="w-full desk:w-auto min-h-[2.75rem] desk:min-h-[3rem] px-5 rounded-[var(--ds-radius-8)] whitespace-nowrap shrink-0"
            >
              <FundamentalsIcon name="add" className="w-4 h-4" />
              <span>Añadir otro vuelo</span>
            </Button>
          )}
        </div>

        <div className="hidden desk:flex shrink-0">
          <Button
            type="submit"
            variant="primary"
            size="lg"
            disabled={isSubmitting}
            className="px-6 min-h-[3.5rem] whitespace-nowrap"
          >
            <FundamentalsIcon name="search" className="w-4 h-4" />
            <span>{isSubmitting ? 'Buscando...' : ctaLabel}</span>
          </Button>
        </div>
      </div>
    </div>
  );
};
