import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useApp } from '@aviatur/context/AppContext';
import { Button } from '@shared/components/Button';
import { FundamentalsIcon } from '@shared/components/FundamentalsIcon';
import { InputField } from '@shared/components/InputField';
import { TravelDateRangePicker } from '@shared/components/TravelDateRangePicker';
import { SearchLayerShell } from '@shared/components/SearchLayerShell';
import { ValidationTooltip } from '@shared/components/ValidationTooltip';
import { FlightLocationAutocomplete } from '@products/vuelos/components/FlightLocationAutocomplete';
import { searchFlightLocations } from '@products/vuelos/data/flightLocations';
import { useScrollLock } from '@shared/utils/useScrollLock';
import { trackClarityEvent } from '@shared/utils/clarity';

const CAR_HOURS = [
  '06:00 A.M.', '07:00 A.M.', '08:00 A.M.', '09:00 A.M.', '10:00 A.M.', '11:00 A.M.',
  '12:00 P.M.', '01:00 P.M.', '02:00 P.M.', '03:00 P.M.', '04:00 P.M.', '05:00 P.M.',
  '06:00 P.M.', '07:00 P.M.', '08:00 P.M.', '09:00 P.M.', '10:00 P.M.',
] as const;

let hasInteractedCarSearch = false;

const getLocalTodayISO = (): string => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
};

const addDaysISO = (baseIso: string, days: number): string => {
  const parts = baseIso.split('-').map(Number);
  const dt = parts.length === 3 ? new Date(Date.UTC(parts[0], parts[1] - 1, parts[2])) : new Date();
  dt.setUTCDate(dt.getUTCDate() + days);
  return dt.toISOString().slice(0, 10);
};

const formatDisplayDate = (iso: string): string => {
  if (!iso) return 'Seleccionar';
  const [y, m, d] = iso.split('-').map(Number);
  const months = ['Ene.', 'Feb.', 'Mar.', 'Abr.', 'May.', 'Jun.', 'Jul.', 'Ago.', 'Sep.', 'Oct.', 'Nov.', 'Dic.'];
  return `${String(d).padStart(2, '0')} ${months[(m - 1) % 12]} ${String(y).slice(2)}`;
};

export const CarSearch: React.FC<{ embedded?: boolean }> = ({ embedded = false }) => {
  const { showToast } = useApp();

  const [pickupLocation, setPickupLocation] = useState('Bogotá (BOG)');
  const [dropoffLocation, setDropoffLocation] = useState('');
  const [differentDropoff, setDifferentDropoff] = useState(false);
  const [pickupDate, setPickupDate] = useState(() => addDaysISO(getLocalTodayISO(), 3));
  const [dropoffDate, setDropoffDate] = useState(() => addDaysISO(getLocalTodayISO(), 5));
  const [pickupTime, setPickupTime] = useState<string>('10:00 A.M.');
  const [dropoffTime, setDropoffTime] = useState<string>('10:00 A.M.');

  const [openPopover, setOpenPopover] = useState<null | 'pickup' | 'dropoff' | 'pickupDate' | 'dropoffDate'>(null);
  const [locationQuery, setLocationQuery] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);
  const [validationField, setValidationField] = useState<null | 'pickup' | 'dropoff' | 'pickupDate' | 'dropoffDate'>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isMobileViewport, setIsMobileViewport] = useState(false);
  const [isMobileExpanded, setIsMobileExpanded] = useState(() => hasInteractedCarSearch);

  const pickupRef = useRef<HTMLInputElement>(null);
  const dropoffRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 950px)');
    const sync = () => setIsMobileViewport(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    if (openPopover === 'pickup' || isSubmitting) {
      hasInteractedCarSearch = true;
      setIsMobileExpanded(true);
    }
  }, [openPopover, isSubmitting]);

  useScrollLock(isMobileViewport && openPopover !== null);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      const target = e.target as Element | null;
      if (target?.closest('[data-search-portal="true"]')) return;
      if (openPopover && !target?.closest(`[data-popover-owner="${openPopover}"]`)) {
        setOpenPopover(null);
      }
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenPopover(null);
    };
    document.addEventListener('mousedown', onOutside);
    window.addEventListener('keydown', onEsc);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      window.removeEventListener('keydown', onEsc);
    };
  }, [openPopover]);

  const clearValidation = useCallback(() => {
    setValidationError(null);
    setValidationField(null);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    clearValidation();
    const todayIso = getLocalTodayISO();

    if (!pickupLocation.trim()) {
      setValidationField('pickup');
      setValidationError('Por favor, indique el lugar de recogida.');
      setOpenPopover(null);
      trackClarityEvent('home_car_validation_error');
      return;
    }
    const pickupMatches = searchFlightLocations(pickupLocation);
    if (pickupMatches.destinations.length === 0 && pickupMatches.airports.length === 0) {
      setValidationField('pickup');
      setValidationError('Seleccione un lugar de recogida válido de la lista.');
      setOpenPopover(null);
      trackClarityEvent('home_car_validation_error');
      return;
    }
    if (differentDropoff) {
      if (!dropoffLocation.trim()) {
        setValidationField('dropoff');
        setValidationError('Por favor, indique el lugar de entrega.');
        setOpenPopover(null);
        trackClarityEvent('home_car_validation_error');
        return;
      }
      const dropoffMatches = searchFlightLocations(dropoffLocation);
      if (dropoffMatches.destinations.length === 0 && dropoffMatches.airports.length === 0) {
        setValidationField('dropoff');
        setValidationError('Seleccione un lugar de entrega válido de la lista.');
        setOpenPopover(null);
        trackClarityEvent('home_car_validation_error');
        return;
      }
    }
    if (!pickupDate || pickupDate < todayIso) {
      setValidationField('pickupDate');
      setValidationError('La fecha de recogida no puede ser anterior a hoy.');
      setOpenPopover(null);
      trackClarityEvent('home_car_validation_error');
      return;
    }
    if (!dropoffDate || dropoffDate < pickupDate) {
      setValidationField('dropoffDate');
      setValidationError('La fecha de entrega debe ser igual o posterior a la recogida.');
      setOpenPopover(null);
      trackClarityEvent('home_car_validation_error');
      return;
    }

    setOpenPopover(null);
    setIsSubmitting(true);
    trackClarityEvent('home_car_search_submit');

    window.setTimeout(() => {
      setIsSubmitting(false);
      showToast(
        'Buscando vehículos disponibles',
        `${pickupLocation.split(' (')[0]} · ${formatDisplayDate(pickupDate)} ${pickupTime} – ${formatDisplayDate(dropoffDate)} ${dropoffTime}`,
        'success'
      );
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
            ? 'p-4 desk:p-4 wide:px-5 wide:py-4 space-y-3 tablet:space-y-2.5'
            : 'bg-[var(--ds-white)] rounded-2xl border border-[var(--ds-gray-200)] shadow-[var(--ds-shadow-lg)] p-4 desk:p-4 wide:px-5 wide:py-4 space-y-3 tablet:space-y-2.5'
        }
      >
        <div className="flex flex-col desk:flex-row items-stretch desk:items-center gap-2.5">
          {/* 1. Lugar de recogida */}
          <div
            data-popover-owner="pickup"
            onClick={() => {
              setLocationQuery(isMobileViewport ? pickupLocation : '');
              setOpenPopover('pickup');
              if (!isMobileViewport) pickupRef.current?.focus();
            }}
            className={`relative flex-[1.2] min-w-0 rounded-xl border px-3 py-1.5 min-h-[3.5rem] flex items-center cursor-text transition-colors ${validationField === 'pickup' && validationError
              ? 'z-30 bg-[var(--ds-destructive-50)]/40 border-[var(--ds-destructive)]'
              : openPopover === 'pickup'
                ? 'z-30 bg-[var(--ds-white)] border-[var(--ds-primary)] ring-2 ring-[var(--ds-primary)]/15'
                : 'bg-[var(--ds-surface)]/75 border-transparent hover:bg-[var(--ds-gray-100)]/90'
              }`}
          >
            <ValidationTooltip message={validationField === 'pickup' ? validationError : null} align="left" onDismiss={clearValidation} />
            <InputField
              variant="search"
              inputRef={pickupRef}
              id="car-pickup-input"
              type="text"
              label="Lugar de recogida"
              readOnly={isMobileViewport}
              state={validationField === 'pickup' && validationError ? 'error' : 'default'}
              isActive={openPopover === 'pickup'}
              value={pickupLocation}
              onFocus={(e) => {
                if (isMobileViewport) return;
                setOpenPopover('pickup');
                e.currentTarget.select();
              }}
              onChange={(e) => {
                setPickupLocation(e.target.value);
                setLocationQuery(e.target.value);
                clearValidation();
                setOpenPopover('pickup');
              }}
              onClear={() => {
                setPickupLocation('');
                setLocationQuery('');
                clearValidation();
                setOpenPopover('pickup');
              }}
              placeholder="Ciudad o aeropuerto"
              leftIcon={<FundamentalsIcon name="location_on" className="w-5 h-5 text-[var(--ds-secondary)] shrink-0" />}
            />
            <SearchLayerShell
              open={openPopover === 'pickup'}
              isMobileViewport={isMobileViewport}
              title="Lugar de recogida"
              align="left"
              widthClass="tablet:w-[340px]"
              maxHeightClass="tablet:max-h-[360px]"
              onClose={() => setOpenPopover(null)}
            >
              <FlightLocationAutocomplete
                query={locationQuery}
                fieldRole="origin"
                highlightedIndex={-1}
                selectedValue={pickupLocation}
                placeholder="Buscar ciudad o aeropuerto"
                onQueryChange={(v) => {
                  setLocationQuery(v);
                  setPickupLocation(v);
                }}
                onSelect={(opt) => {
                  setPickupLocation(opt.displayValue);
                  setLocationQuery('');
                  clearValidation();
                  setOpenPopover(null);
                }}
              />
            </SearchLayerShell>
          </div>

          {/* 1b. Lugar de entrega (opcional) */}
          {differentDropoff && (
            <div
              data-popover-owner="dropoff"
              onClick={() => {
                setLocationQuery(isMobileViewport ? dropoffLocation : '');
                setOpenPopover('dropoff');
                if (!isMobileViewport) dropoffRef.current?.focus();
              }}
              className={`relative flex-1 min-w-0 rounded-[var(--ds-radius-8)] border bg-[var(--ds-white)] px-3 py-1.5 min-h-[3.5rem] flex items-center cursor-text transition-colors ${validationField === 'dropoff' && validationError
                ? 'z-30 bg-[var(--ds-destructive-50)]/40 border-[var(--ds-destructive)]'
                : openPopover === 'dropoff'
                  ? 'z-30 border-[var(--ds-secondary)] ring-2 ring-[var(--ds-secondary)]/15'
                  : 'border-[var(--color-avia-border)] hover:border-[var(--ds-gray-700)]'
                }`}
            >
              <ValidationTooltip message={validationField === 'dropoff' ? validationError : null} onDismiss={clearValidation} />
              <InputField
                variant="search"
                inputRef={dropoffRef}
                id="car-dropoff-input"
                type="text"
                label="Lugar de entrega"
                readOnly={isMobileViewport}
                state={validationField === 'dropoff' && validationError ? 'error' : 'default'}
                isActive={openPopover === 'dropoff'}
                value={dropoffLocation}
                onFocus={(e) => {
                  if (isMobileViewport) return;
                  setOpenPopover('dropoff');
                  e.currentTarget.select();
                }}
                onChange={(e) => {
                  setDropoffLocation(e.target.value);
                  setLocationQuery(e.target.value);
                  clearValidation();
                  setOpenPopover('dropoff');
                }}
                onClear={() => {
                  setDropoffLocation('');
                  setLocationQuery('');
                  clearValidation();
                  setOpenPopover('dropoff');
                }}
                placeholder="Ciudad o aeropuerto"
                leftIcon={<FundamentalsIcon name="location_on" className="w-5 h-5 text-[var(--ds-secondary)] shrink-0" />}
              />
              <SearchLayerShell
                open={openPopover === 'dropoff'}
                isMobileViewport={isMobileViewport}
                title="Lugar de entrega"
                align="left"
                widthClass="tablet:w-[340px]"
                maxHeightClass="tablet:max-h-[360px]"
                onClose={() => setOpenPopover(null)}
              >
                <FlightLocationAutocomplete
                  query={locationQuery}
                  fieldRole="destination"
                  highlightedIndex={-1}
                  selectedValue={dropoffLocation}
                  placeholder="Buscar ciudad o aeropuerto"
                  onQueryChange={(v) => {
                    setLocationQuery(v);
                    setDropoffLocation(v);
                  }}
                  onSelect={(opt) => {
                    setDropoffLocation(opt.displayValue);
                    setLocationQuery('');
                    clearValidation();
                    setOpenPopover(null);
                  }}
                />
              </SearchLayerShell>
            </div>
          )}

          {/* 2 & 3. Fechas y horas de recogida / entrega */}
          <div className="avia-mobile-disclosure min-w-0" data-open={isMobileExpanded}>
            <div className="avia-mobile-disclosure-inner grid grid-cols-1 gap-2.5">
              {/* Recogida */}
              <div
                data-popover-owner="pickupDate"
                className={`relative desk:flex-1 min-w-0 rounded-xl border px-3 py-1.5 min-h-[3.5rem] flex items-center justify-between gap-2 transition-colors ${validationField === 'pickupDate' && validationError
                  ? 'z-30 bg-[var(--ds-destructive-50)]/40 border-[var(--ds-destructive)]'
                  : openPopover === 'pickupDate'
                    ? 'bg-[var(--ds-white)] border-[var(--ds-primary)] ring-2 ring-[var(--ds-primary)]/15'
                    : 'bg-[var(--ds-surface)]/75 border-transparent hover:bg-[var(--ds-gray-100)]/90'
                  }`}
              >
                <ValidationTooltip message={validationField === 'pickupDate' ? validationError : null} onDismiss={clearValidation} />
                <button
                  type="button"
                  onClick={() => setOpenPopover(openPopover === 'pickupDate' ? null : 'pickupDate')}
                  aria-expanded={openPopover === 'pickupDate'}
                  aria-haspopup="dialog"
                  className="flex-1 min-w-0 text-left cursor-pointer"
                >
                  <span className="block text-[12px] font-medium text-[var(--ds-gray-800)] leading-[1.3] truncate">
                    Recogida
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--ds-secondary)] avia-tabular">
                    <FundamentalsIcon name="calendar_month" className="w-4 h-4 shrink-0" />
                    <span>{formatDisplayDate(pickupDate)}</span>
                  </span>
                </button>
                <span aria-hidden="true" className="h-5 w-px bg-[var(--ds-gray-200)] shrink-0" />
                <label className="inline-flex items-center gap-1 text-xs font-medium text-[var(--ds-secondary)] shrink-0">
                  <FundamentalsIcon name="schedule" className="w-3.5 h-3.5 text-[var(--ds-gray-700)]" />
                  <select
                    aria-label="Hora de recogida"
                    value={pickupTime}
                    onChange={(e) => setPickupTime(e.target.value)}
                    className="min-h-[2.75rem] tablet:min-h-0 bg-transparent text-xs font-semibold text-[var(--ds-secondary)] cursor-pointer focus:outline-hidden"
                  >
                    {CAR_HOURS.map((h) => (
                      <option key={h} value={h}>{h}</option>
                    ))}
                  </select>
                </label>

                <SearchLayerShell
                  open={openPopover === 'pickupDate'}
                  isMobileViewport={isMobileViewport}
                  title="Fecha de recogida"
                  align="left"
                  widthClass="tablet:w-[min(560px,calc(100vw-3rem))] desk:w-[580px]"
                  maxHeightClass="tablet:max-h-none tablet:overflow-visible"
                  onClose={() => setOpenPopover(null)}
                >
                  <TravelDateRangePicker
                    mode="single"
                    startDate={pickupDate}
                    endDate=""
                    startLabel="Recogida"
                    showFareTiers={false}
                    isMobileViewport={isMobileViewport}
                    routeSeed={pickupLocation || 'car'}
                    onChange={(nextDate) => {
                      setPickupDate(nextDate);
                      if (dropoffDate < nextDate) setDropoffDate(nextDate);
                      clearValidation();
                    }}
                    onApply={() => setOpenPopover(null)}
                  />
                </SearchLayerShell>
              </div>

              {/* Entrega */}
              <div
                data-popover-owner="dropoffDate"
                className={`relative desk:flex-1 min-w-0 rounded-xl border px-3 py-1.5 min-h-[3.5rem] flex items-center justify-between gap-2 transition-colors ${validationField === 'dropoffDate' && validationError
                  ? 'z-30 bg-[var(--ds-destructive-50)]/40 border-[var(--ds-destructive)]'
                  : openPopover === 'dropoffDate'
                    ? 'bg-[var(--ds-white)] border-[var(--ds-primary)] ring-2 ring-[var(--ds-primary)]/15'
                    : 'bg-[var(--ds-surface)]/75 border-transparent hover:bg-[var(--ds-gray-100)]/90'
                  }`}
              >
                <ValidationTooltip message={validationField === 'dropoffDate' ? validationError : null} align="right" onDismiss={clearValidation} />
                <button
                  type="button"
                  onClick={() => setOpenPopover(openPopover === 'dropoffDate' ? null : 'dropoffDate')}
                  aria-expanded={openPopover === 'dropoffDate'}
                  aria-haspopup="dialog"
                  className="flex-1 min-w-0 text-left cursor-pointer"
                >
                  <span className="block text-[12px] font-medium text-[var(--ds-gray-800)] leading-[1.3] truncate">
                    Entrega
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--ds-secondary)] avia-tabular">
                    <FundamentalsIcon name="calendar_month" className="w-4 h-4 shrink-0" />
                    <span>{formatDisplayDate(dropoffDate)}</span>
                  </span>
                </button>
                <span aria-hidden="true" className="h-5 w-px bg-[var(--ds-gray-200)] shrink-0" />
                <label className="inline-flex items-center gap-1 text-xs font-medium text-[var(--ds-secondary)] shrink-0">
                  <FundamentalsIcon name="schedule" className="w-3.5 h-3.5 text-[var(--ds-gray-700)]" />
                  <select
                    aria-label="Hora de entrega"
                    value={dropoffTime}
                    onChange={(e) => setDropoffTime(e.target.value)}
                    className="min-h-[2.75rem] tablet:min-h-0 bg-transparent text-xs font-semibold text-[var(--ds-secondary)] cursor-pointer focus:outline-hidden"
                  >
                    {CAR_HOURS.map((h) => (
                      <option key={h} value={h}>{h}</option>
                    ))}
                  </select>
                </label>

                <SearchLayerShell
                  open={openPopover === 'dropoffDate'}
                  isMobileViewport={isMobileViewport}
                  title="Fecha de entrega"
                  align="right"
                  widthClass="tablet:w-[min(560px,calc(100vw-3rem))] desk:w-[580px]"
                  maxHeightClass="tablet:max-h-none tablet:overflow-visible"
                  onClose={() => setOpenPopover(null)}
                >
                  <TravelDateRangePicker
                    mode="single"
                    startDate={dropoffDate}
                    endDate=""
                    startLabel="Entrega"
                    showFareTiers={false}
                    isMobileViewport={isMobileViewport}
                    routeSeed={pickupLocation || 'car'}
                    onChange={(nextDate) => {
                      setDropoffDate(nextDate);
                      clearValidation();
                    }}
                    onApply={() => setOpenPopover(null)}
                  />
                </SearchLayerShell>
              </div>
            </div>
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

        {/* Barra inferior: devolver en otro lugar */}
        <div className="avia-mobile-disclosure relative z-10" data-open={isMobileExpanded}>
          <div className="avia-mobile-disclosure-inner">
            <div className="pt-2.5 border-t border-[var(--ds-gray-200)]/80">
              <button
                type="button"
                role="switch"
                aria-checked={differentDropoff}
                onClick={() => setDifferentDropoff((prev) => !prev)}
                className={`inline-flex items-center gap-2 px-2 min-h-[2.75rem] tablet:min-h-[2rem] rounded-md text-sm tablet:text-xs transition-colors cursor-pointer ${differentDropoff
                  ? 'font-semibold text-[var(--ds-primary)] bg-[var(--ds-primary-50)]/60'
                  : 'font-medium text-[var(--ds-gray-700)] hover:text-[var(--ds-secondary)] hover:bg-[var(--ds-surface)]'
                  }`}
              >
                <span
                  aria-hidden="true"
                  className={`relative inline-flex w-8 h-[1.125rem] shrink-0 items-center rounded-full p-0.5 transition-colors duration-200 ${differentDropoff ? 'bg-[var(--ds-primary)]' : 'bg-[var(--ds-gray-300)]'}`}
                >
                  <span className={`w-3.5 h-3.5 rounded-full bg-[var(--ds-white)] shadow-xs transition-transform duration-200 ${differentDropoff ? 'translate-x-3.5' : 'translate-x-0'}`} />
                </span>
                <span>Devolver el vehículo en otro lugar</span>
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};
