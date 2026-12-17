import React, { useState, useEffect, useCallback } from 'react';
import { useApp } from '@aviatur/context/AppContext';
import { Button } from '@shared/components/Button';
import { FundamentalsIcon } from '@shared/components/FundamentalsIcon';
import { InputField } from '@shared/components/InputField';
import { TravelDateRangePicker } from '@shared/components/TravelDateRangePicker';
import { SearchLayerShell } from '@shared/components/SearchLayerShell';
import { StyledSelect } from '@shared/components/StyledSelect';
import { ValidationTooltip } from '@shared/components/ValidationTooltip';
import { useScrollLock } from '@shared/utils/useScrollLock';
import { trackClarityEvent } from '@shared/utils/clarity';
import { Ship, Anchor, CheckCircle2, Users, Baby, Info } from 'lucide-react';

const SelectionIndicator: React.FC<{ selected: boolean }> = ({ selected }) => (
  <span
    aria-hidden="true"
    className={`w-4 h-4 shrink-0 rounded-full flex items-center justify-center border transition-colors ${
      selected
        ? 'bg-[var(--ds-primary)] border-[var(--ds-primary)] text-[var(--ds-white)]'
        : 'bg-[var(--ds-white)] border-[var(--ds-gray-400)]'
    }`}
  >
    {selected && <FundamentalsIcon name="check" className="w-2.5 h-2.5" />}
  </span>
);

const CRUISE_REGIONS = [
  'Alaska',
  'Asia y Océano Índico',
  'Australasia',
  'Bahamas',
  'Bermudas',
  'Canal de Panamá',
  'Caribe',
  'Europa y Mediterráneo',
  'Sudamérica',
] as const;

const CRUISE_LINES = [
  'Todas las navieras',
  'Royal Caribbean',
  'Norwegian Cruise Line',
  'MSC Cruceros',
  'Celebrity Cruises',
  'Disney Cruise Line',
] as const;

const CRUISE_PORTS = [
  'Todos los puertos',
  'Cartagena (Colombia)',
  'Miami (EE. UU.)',
  'Fort Lauderdale (EE. UU.)',
  'Colón (Panamá)',
  'Barcelona (España)',
] as const;

let hasInteractedCruiseSearch = false;

const getLocalTodayISO = (): string => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
};

const formatDisplayDate = (iso: string): string => {
  if (!iso) return 'Seleccione fecha';
  const [y, m, d] = iso.split('-').map(Number);
  const months = ['Ene.', 'Feb.', 'Mar.', 'Abr.', 'May.', 'Jun.', 'Jul.', 'Ago.', 'Sep.', 'Oct.', 'Nov.', 'Dic.'];
  return `${String(d).padStart(2, '0')} ${months[(m - 1) % 12]} ${String(y).slice(2)}`;
};

export const CruiseSearch: React.FC<{ embedded?: boolean }> = ({ embedded = false }) => {
  const { showToast } = useApp();

  const [region, setRegion] = useState('');
  const [departureDate, setDepartureDate] = useState('');
  const [adults, setAdults] = useState(1);
  const [adultAges, setAdultAges] = useState<(number | null)[]>([null]);
  const [childrenAges, setChildrenAges] = useState<(number | null)[]>([]);
  const [passengersError, setPassengersError] = useState<string | null>(null);
  const passengers = adults + childrenAges.length;
  const [requestQuote, setRequestQuote] = useState(false);
  const [cruiseLine, setCruiseLine] = useState<string>('Todas las navieras');
  const [departurePort, setDeparturePort] = useState<string>('Todos los puertos');
  const [cruiseLineQuery, setCruiseLineQuery] = useState('');
  const [portQuery, setPortQuery] = useState('');

  const [openPopover, setOpenPopover] = useState<
    null | 'region' | 'date' | 'passengers' | 'cruiseLine' | 'port'
  >(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [validationField, setValidationField] = useState<null | 'region' | 'date'>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isMobileViewport, setIsMobileViewport] = useState(false);
  const [isMobileExpanded, setIsMobileExpanded] = useState(() => hasInteractedCruiseSearch);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 950px)');
    const sync = () => setIsMobileViewport(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    if (openPopover === 'region' || isSubmitting) {
      hasInteractedCruiseSearch = true;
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

    if (!region) {
      setValidationField('region');
      setValidationError('Por favor, seleccione una región para su crucero.');
      setOpenPopover(null);
      trackClarityEvent('home_cruise_validation_error');
      return;
    }
    if (!departureDate) {
      setValidationField('date');
      setValidationError('Por favor, seleccione la fecha aproximada de salida.');
      setOpenPopover(null);
      trackClarityEvent('home_cruise_validation_error');
      return;
    }
    if (departureDate < todayIso) {
      setValidationField('date');
      setValidationError('La fecha de salida no puede ser anterior a hoy.');
      setOpenPopover(null);
      trackClarityEvent('home_cruise_validation_error');
      return;
    }

    setOpenPopover(null);
    setIsSubmitting(true);
    trackClarityEvent('home_cruise_search_submit');

    window.setTimeout(() => {
      setIsSubmitting(false);
      showToast(
        requestQuote ? 'Cotización de crucero' : 'Buscando cruceros',
        `${region} · ${formatDisplayDate(departureDate)} · ${passengers} ${passengers === 1 ? 'pasajero' : 'pasajeros'}`,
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
        {/* Aviso superior de beneficio */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--ds-primary-50)] px-3 py-1 text-xs font-semibold text-[var(--ds-primary)]">
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>¡Descuento especial para mayores de 55 años!</span>
          </span>
        </div>

        {/* Fila principal */}
        <div className="flex flex-col desk:flex-row items-stretch desk:items-center gap-2.5">
          {/* 1. Región */}
          <div data-popover-owner="region" className="relative flex-[1.4] min-w-0">
            <ValidationTooltip
              message={validationField === 'region' ? validationError : null}
              align="left"
              onDismiss={clearValidation}
            />
            <button
              type="button"
              onClick={() => setOpenPopover(openPopover === 'region' ? null : 'region')}
              aria-expanded={openPopover === 'region'}
              aria-haspopup="listbox"
              className={`w-full min-h-[3.5rem] rounded-xl border px-3 py-1.5 flex items-center justify-between gap-2 text-left cursor-pointer transition-colors ${validationField === 'region' && validationError
                ? 'border-[var(--ds-destructive)] bg-[var(--ds-destructive-50)]/40'
                : openPopover === 'region'
                  ? 'bg-[var(--ds-white)] border-[var(--ds-secondary)]'
                  : 'bg-[var(--ds-surface)]/75 border-transparent hover:bg-[var(--ds-gray-100)]/90'
                }`}
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <FundamentalsIcon name="location_on" className="w-5 h-5 text-[var(--ds-secondary)] shrink-0" />
                <span className="min-w-0">
                  <span className={`block text-[12px] font-medium leading-[1.3] transition-colors ${openPopover === 'region' ? 'text-[var(--ds-secondary)]' : 'text-[var(--ds-gray-800)]'}`}>
                    ¿A dónde quiere viajar?
                  </span>
                  <span className={`block text-sm truncate ${region ? 'text-[var(--ds-secondary)] font-semibold' : 'text-[var(--ds-gray-600)]'}`}>
                    {region || 'Seleccione una región'}
                  </span>
                </span>
              </span>
              <FundamentalsIcon
                name="keyboard_arrow_down"
                className={`w-4 h-4 shrink-0 text-[var(--ds-secondary)] transition-transform duration-200 ${openPopover === 'region' ? 'rotate-180' : ''}`}
              />
            </button>

            <SearchLayerShell
              open={openPopover === 'region'}
              isMobileViewport={isMobileViewport}
              title="Región del crucero"
              align="left"
              widthClass="tablet:w-[320px]"
              maxHeightClass="tablet:max-h-[340px]"
              onClose={() => setOpenPopover(null)}
            >
              <ul role="listbox" aria-label="Seleccionar región de crucero" className="space-y-1">
                {CRUISE_REGIONS.map((item) => {
                  const active = region === item;
                  return (
                    <li key={item}>
                      <button
                        type="button"
                        role="option"
                        aria-selected={active}
                        onClick={() => {
                          setRegion(item);
                          clearValidation();
                          setOpenPopover(null);
                        }}
                        className={`w-full min-h-[2.75rem] flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-left transition-colors cursor-pointer ${active
                          ? 'bg-[var(--ds-primary-25)] text-[var(--ds-primary)] font-semibold'
                          : 'text-[var(--ds-secondary)] hover:bg-[var(--ds-surface)]'
                          }`}
                      >
                        <FundamentalsIcon name="location_on" className="w-4 h-4 shrink-0" />
                        <span>{item}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </SearchLayerShell>
          </div>

          {/* 2 & 3. Fecha de salida + Pasajeros (divulgación móvil) */}
          <div className="avia-mobile-disclosure flex-1 min-w-0" data-open={isMobileExpanded}>
            <div className="avia-mobile-disclosure-inner flex flex-col tablet:flex-row items-stretch gap-2.5">
              <div data-popover-owner="date" className="relative flex-1 min-w-0">
                <ValidationTooltip
                  message={validationField === 'date' ? validationError : null}
                  onDismiss={clearValidation}
                />
                <button
                  type="button"
                  onClick={() => setOpenPopover(openPopover === 'date' ? null : 'date')}
                  aria-expanded={openPopover === 'date'}
                  aria-haspopup="dialog"
                  className={`w-full min-h-[3.5rem] rounded-xl border px-3 py-1.5 flex items-center justify-between gap-2 text-left cursor-pointer transition-colors ${validationField === 'date' && validationError
                    ? 'border-[var(--ds-destructive)] bg-[var(--ds-destructive-50)]/40'
                    : openPopover === 'date'
                      ? 'bg-[var(--ds-white)] border-[var(--ds-secondary)]'
                      : 'bg-[var(--ds-surface)]/75 border-transparent hover:bg-[var(--ds-gray-100)]/90'
                    }`}
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <FundamentalsIcon name="calendar_month" className="w-4 h-4 text-[var(--ds-secondary)] shrink-0" />
                    <span className="min-w-0">
                      <span className={`block text-[12px] font-medium leading-[1.3] transition-colors ${openPopover === 'date' ? 'text-[var(--ds-secondary)]' : 'text-[var(--ds-gray-800)]'}`}>
                        Fecha de salida
                      </span>
                      <span className={`block text-sm truncate avia-tabular ${departureDate ? 'text-[var(--ds-secondary)] font-semibold' : 'text-[var(--ds-gray-600)]'}`}>
                        {formatDisplayDate(departureDate)}
                      </span>
                    </span>
                  </span>
                  <FundamentalsIcon
                    name="keyboard_arrow_down"
                    className={`w-4 h-4 shrink-0 text-[var(--ds-secondary)] transition-transform duration-200 ${openPopover === 'date' ? 'rotate-180' : ''}`}
                  />
                </button>
                <SearchLayerShell
                  open={openPopover === 'date'}
                  isMobileViewport={isMobileViewport}
                  title="Fecha de salida"
                  align="left"
                  widthClass="tablet:w-[min(560px,calc(100vw-3rem))] desk:w-[580px]"
                  maxHeightClass="tablet:max-h-none tablet:overflow-visible"
                  onClose={() => setOpenPopover(null)}
                >
                  <TravelDateRangePicker
                    mode="single"
                    startDate={departureDate}
                    endDate=""
                    startLabel="Fecha de salida"
                    showFareTiers={false}
                    isMobileViewport={isMobileViewport}
                    routeSeed={region || 'cruise'}
                    onChange={(nextDate) => {
                      setDepartureDate(nextDate);
                      clearValidation();
                    }}
                    onApply={() => setOpenPopover(null)}
                  />
                </SearchLayerShell>
              </div>

              <div data-popover-owner="passengers" className="relative flex-1 min-w-0">
                <button
                  type="button"
                  onClick={() => setOpenPopover(openPopover === 'passengers' ? null : 'passengers')}
                  aria-expanded={openPopover === 'passengers'}
                  aria-haspopup="dialog"
                  className={`w-full min-h-[3.5rem] rounded-xl border px-3 py-1.5 flex items-center justify-between gap-2 text-left cursor-pointer transition-colors ${openPopover === 'passengers'
                    ? 'bg-[var(--ds-white)] border-[var(--ds-secondary)]'
                    : 'bg-[var(--ds-surface)]/75 border-transparent hover:bg-[var(--ds-gray-100)]/90'
                    }`}
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <FundamentalsIcon name="person" className="w-4 h-4 text-[var(--ds-secondary)] shrink-0" />
                    <span className="min-w-0">
                      <span className={`block text-[12px] font-medium leading-[1.3] transition-colors ${openPopover === 'passengers' ? 'text-[var(--ds-secondary)]' : 'text-[var(--ds-gray-800)]'}`}>
                        Pasajeros
                      </span>
                      <span className="block text-sm text-[var(--ds-secondary)] font-semibold avia-tabular truncate">
                        {passengers} {passengers === 1 ? 'pasajero' : 'pasajeros'}
                      </span>
                    </span>
                  </span>
                  <FundamentalsIcon
                    name="keyboard_arrow_down"
                    className={`w-4 h-4 shrink-0 text-[var(--ds-secondary)] transition-transform duration-200 ${openPopover === 'passengers' ? 'rotate-180' : ''}`}
                  />
                </button>
                <SearchLayerShell
                  open={openPopover === 'passengers'}
                  isMobileViewport={isMobileViewport}
                  title="Pasajeros del crucero"
                  align="right"
                  widthClass="tablet:w-[360px]"
                  maxHeightClass="tablet:max-h-none tablet:overflow-visible"
                  onClose={() => setOpenPopover(null)}
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[var(--ds-gray-200)]">
                      <span className="text-sm font-medium text-[var(--ds-secondary)]">
                        Cantidad de pasajeros
                      </span>
                      <span className="rounded-full bg-[var(--ds-surface)] px-2.5 py-0.5 text-xs font-semibold text-[var(--ds-gray-700)] avia-tabular">
                        {passengers} de 4
                      </span>
                    </div>

                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2 text-sm font-medium text-[var(--ds-secondary)]">
                            <Users className="w-4 h-4 shrink-0" aria-hidden="true" />
                            <span>Adultos</span>
                          </div>
                          <p className="text-xs text-[var(--ds-gray-700)]">18 años o más</p>
                        </div>
                        <div className="flex items-center gap-2.5">
                          <button
                            type="button"
                            onClick={() => {
                              setPassengersError(null);
                              setAdults((a) => Math.max(1, a - 1));
                              setAdultAges((prev) => (prev.length > 1 ? prev.slice(0, -1) : prev));
                            }}
                            disabled={adults <= 1}
                            aria-label="Disminuir adultos"
                            className="w-11 h-11 rounded-full bg-[var(--ds-white)] border border-[var(--color-avia-border)] flex items-center justify-center text-[var(--ds-secondary)] disabled:opacity-40 cursor-pointer"
                          >
                            <FundamentalsIcon name="remove" className="w-4 h-4" />
                          </button>
                          <span className="w-5 text-center text-base font-semibold avia-tabular">{adults}</span>
                          <button
                            type="button"
                            onClick={() => {
                              setPassengersError(null);
                              if (passengers < 4) {
                                setAdults((a) => a + 1);
                                setAdultAges((prev) => [...prev, null]);
                              }
                            }}
                            disabled={passengers >= 4}
                            aria-label="Aumentar adultos"
                            className="w-11 h-11 rounded-full bg-[var(--ds-white)] border border-[var(--color-avia-border)] flex items-center justify-center text-[var(--ds-secondary)] disabled:opacity-40 cursor-pointer"
                          >
                            <FundamentalsIcon name="add" className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2 text-sm font-medium text-[var(--ds-secondary)]">
                            <Baby className="w-4 h-4 shrink-0" aria-hidden="true" />
                            <span>Niños</span>
                          </div>
                          <p className="text-xs text-[var(--ds-gray-700)]">De 0 a 17 años</p>
                        </div>
                        <div className="flex items-center gap-2.5">
                          <button
                            type="button"
                            onClick={() => {
                              setPassengersError(null);
                              setChildrenAges((prev) => prev.slice(0, -1));
                            }}
                            disabled={childrenAges.length <= 0}
                            aria-label="Disminuir niños"
                            className="w-11 h-11 rounded-full bg-[var(--ds-white)] border border-[var(--color-avia-border)] flex items-center justify-center text-[var(--ds-secondary)] disabled:opacity-40 cursor-pointer"
                          >
                            <FundamentalsIcon name="remove" className="w-4 h-4" />
                          </button>
                          <span className="w-5 text-center text-base font-semibold avia-tabular">{childrenAges.length}</span>
                          <button
                            type="button"
                            onClick={() => {
                              setPassengersError(null);
                              if (passengers < 4) {
                                setChildrenAges((prev) => [...prev, null]);
                              }
                            }}
                            disabled={passengers >= 4}
                            aria-label="Aumentar niños"
                            className="w-11 h-11 rounded-full bg-[var(--ds-white)] border border-[var(--color-avia-border)] flex items-center justify-center text-[var(--ds-secondary)] disabled:opacity-40 cursor-pointer"
                          >
                            <FundamentalsIcon name="add" className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2 pt-2 border-t border-dashed border-[var(--ds-gray-200)]">
                      <p className="text-xs font-semibold text-[var(--ds-secondary)]">
                        Edad al momento del viaje
                      </p>
                      <div className="space-y-2">
                        {Array.from({ length: adults }, (_, aIdx) => (
                          <div key={`cruise-adult-${aIdx}`} className="flex items-center justify-between gap-3">
                            <label htmlFor={`cruise-adult-age-${aIdx}`} className="text-sm font-medium text-[var(--ds-secondary)]">
                              Adulto {aIdx + 1}
                            </label>
                            <StyledSelect
                              id={`cruise-adult-age-${aIdx}`}
                              value={adultAges[aIdx] === null || adultAges[aIdx] === undefined ? '' : String(adultAges[aIdx])}
                              placeholder="18 años o más"
                              ariaLabel={`Edad adulto ${aIdx + 1}`}
                              className="w-[152px]"
                              options={Array.from({ length: 82 }, (_, idx) => {
                                const ageVal = 18 + idx;
                                return { value: String(ageVal), label: `${ageVal} años` };
                              })}
                              onChange={(val) => {
                                if (val !== '') {
                                  setAdultAges((prev) => {
                                    const next = [...prev];
                                    next[aIdx] = Number(val);
                                    return next;
                                  });
                                }
                              }}
                            />
                          </div>
                        ))}
                        {childrenAges.map((age, cIdx) => (
                          <div key={`cruise-child-${cIdx}`} className="flex items-center justify-between gap-3">
                            <label htmlFor={`cruise-child-age-${cIdx}`} className="text-sm font-medium text-[var(--ds-secondary)]">
                              Niño {cIdx + 1}
                            </label>
                            <StyledSelect
                              id={`cruise-child-age-${cIdx}`}
                              value={age === null ? '' : String(age)}
                              placeholder="Seleccionar"
                              ariaLabel={`Edad niño ${cIdx + 1}`}
                              hasError={age === null && Boolean(passengersError)}
                              className="w-[152px]"
                              options={Array.from({ length: 18 }, (_, n) => ({
                                value: String(n),
                                label: `${n} ${n === 1 ? 'año' : 'años'}`,
                              }))}
                              onChange={(val) => {
                                if (val !== '') {
                                  setPassengersError(null);
                                  setChildrenAges((prev) => prev.map((a, i) => (i === cIdx ? Number(val) : a)));
                                }
                              }}
                            />
                          </div>
                        ))}
                      </div>
                    </div>

                    {passengersError && (
                      <div role="alert" className="flex items-center gap-1.5 text-xs font-medium text-[var(--ds-destructive)]">
                        <FundamentalsIcon name="error" className="w-4 h-4 shrink-0" />
                        <span>{passengersError}</span>
                      </div>
                    )}

                    <div className="flex items-start gap-2 p-2.5 rounded-[var(--ds-radius-8)] bg-[var(--ds-primary-50)] text-[var(--ds-primary)] text-xs leading-[1.45]">
                      <Info className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                      <span>
                        <strong>Importante:</strong> ingrese la edad que tendrá el pasajero al momento de viajar, no la edad que tiene actualmente.
                      </span>
                    </div>

                    <Button
                      type="button"
                      variant="primary"
                      size="sm"
                      fullWidth
                      onClick={() => {
                        if (childrenAges.some((a) => a === null)) {
                          setPassengersError('Por favor, seleccione la edad de cada niño.');
                          return;
                        }
                        setPassengersError(null);
                        setOpenPopover(null);
                      }}
                      className="min-h-[2.75rem]"
                    >
                      Aplicar
                    </Button>
                  </div>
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

        {/* Barra inferior de filtros */}
        <div className="avia-mobile-disclosure relative z-10" data-open={isMobileExpanded}>
          <div className="avia-mobile-disclosure-inner">
            <div className="flex flex-wrap items-center gap-2 pt-2.5 border-t border-[var(--ds-gray-200)]/80">
              <button
                type="button"
                role="switch"
                aria-checked={requestQuote}
                onClick={() => setRequestQuote((prev) => !prev)}
                className={`inline-flex items-center gap-2 px-2 min-h-[2.75rem] tablet:min-h-[2rem] rounded-md text-sm tablet:text-xs transition-colors cursor-pointer ${requestQuote
                  ? 'font-semibold text-[var(--ds-primary)] bg-[var(--ds-primary-50)]/60'
                  : 'font-medium text-[var(--ds-gray-700)] hover:text-[var(--ds-secondary)] hover:bg-[var(--ds-surface)]'
                  }`}
              >
                <span
                  aria-hidden="true"
                  className={`relative inline-flex w-8 h-[1.125rem] shrink-0 items-center rounded-full p-0.5 transition-colors duration-200 ${requestQuote ? 'bg-[var(--ds-primary)]' : 'bg-[var(--ds-gray-300)]'}`}
                >
                  <span className={`w-3.5 h-3.5 rounded-full bg-[var(--ds-white)] shadow-xs transition-transform duration-200 ${requestQuote ? 'translate-x-3.5' : 'translate-x-0'}`} />
                </span>
                <span>Solicitar cotización</span>
              </button>

              <span aria-hidden="true" className="hidden tablet:inline-block h-4 w-px bg-[var(--ds-gray-200)] mx-0.5" />

              <div data-popover-owner="cruiseLine" className="relative">
                <button
                  type="button"
                  aria-expanded={openPopover === 'cruiseLine'}
                  aria-haspopup="listbox"
                  onClick={() => {
                    setCruiseLineQuery('');
                    setOpenPopover(openPopover === 'cruiseLine' ? null : 'cruiseLine');
                  }}
                  className={`inline-flex items-center gap-1.5 px-2 min-h-[2.75rem] tablet:min-h-[2rem] rounded-md text-sm tablet:text-xs transition-colors cursor-pointer ${cruiseLine !== 'Todas las navieras'
                    ? 'font-semibold text-[var(--ds-primary)] bg-[var(--ds-primary-50)]/60'
                    : 'font-medium text-[var(--ds-gray-700)] hover:text-[var(--ds-secondary)] hover:bg-[var(--ds-surface)]'
                    }`}
                >
                  <Ship className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{cruiseLine === 'Todas las navieras' ? 'Naviera' : cruiseLine}</span>
                  <FundamentalsIcon name="keyboard_arrow_down" className={`w-3.5 h-3.5 transition-transform ${openPopover === 'cruiseLine' ? 'rotate-180' : ''}`} />
                </button>
                <SearchLayerShell
                  open={openPopover === 'cruiseLine'}
                  isMobileViewport={isMobileViewport}
                  title="Naviera"
                  align="left"
                  widthClass="tablet:w-[320px]"
                  maxHeightClass="tablet:max-h-[420px]"
                  onClose={() => setOpenPopover(null)}
                >
                  {(() => {
                    const normQ = cruiseLineQuery
                      .trim()
                      .normalize('NFD')
                      .replace(/[\u0300-\u036f]/g, '')
                      .toLowerCase();
                    const filteredLines = CRUISE_LINES.filter((line) =>
                      line
                        .normalize('NFD')
                        .replace(/[\u0300-\u036f]/g, '')
                        .toLowerCase()
                        .includes(normQ)
                    );
                    return (
                      <div className="space-y-3 pb-4 tablet:pb-0">
                        <InputField
                          type="text"
                          label="Naviera"
                          placeholder="Buscar naviera"
                          value={cruiseLineQuery}
                          isActive
                          autoFocus
                          onChange={(e) => setCruiseLineQuery(e.target.value)}
                          onClear={() => setCruiseLineQuery('')}
                          leftIcon={<FundamentalsIcon name="search" className="w-4 h-4 text-[var(--ds-secondary)]" />}
                        />
                        <div className="space-y-1">
                          <p className="text-xs font-semibold text-[var(--ds-gray-700)] px-1.5 pb-1 border-b border-[var(--ds-gray-200)]">
                            Sugerencias
                          </p>
                          {filteredLines.length > 0 ? (
                            <div role="listbox" aria-label="Seleccionar naviera" className="space-y-1 desk:max-h-[260px] desk:overflow-y-auto pr-0.5">
                              {filteredLines.map((line) => {
                                const active = cruiseLine === line;
                                return (
                                  <button
                                    key={line}
                                    type="button"
                                    role="option"
                                    aria-selected={active}
                                    onClick={() => {
                                      setCruiseLine(line);
                                      setCruiseLineQuery('');
                                      setOpenPopover(null);
                                    }}
                                    className={`w-full flex items-center justify-between gap-3 px-3 min-h-[2.75rem] rounded-lg text-sm text-left transition-colors cursor-pointer ${active
                                      ? 'bg-[var(--ds-primary-25)] text-[var(--ds-primary)] font-semibold'
                                      : 'text-[var(--ds-secondary)] font-normal hover:bg-[var(--ds-surface)]'
                                      }`}
                                  >
                                    <span>{line}</span>
                                    <SelectionIndicator selected={active} />
                                  </button>
                                );
                              })}
                            </div>
                          ) : (
                            <p className="py-5 text-center text-xs text-[var(--ds-gray-700)]">
                              No se encontraron navieras con "{cruiseLineQuery}".
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  })()}
                </SearchLayerShell>
              </div>

              <div data-popover-owner="port" className="relative">
                <button
                  type="button"
                  aria-expanded={openPopover === 'port'}
                  aria-haspopup="listbox"
                  onClick={() => {
                    setPortQuery('');
                    setOpenPopover(openPopover === 'port' ? null : 'port');
                  }}
                  className={`inline-flex items-center gap-1.5 px-2 min-h-[2.75rem] tablet:min-h-[2rem] rounded-md text-sm tablet:text-xs transition-colors cursor-pointer ${departurePort !== 'Todos los puertos'
                    ? 'font-semibold text-[var(--ds-primary)] bg-[var(--ds-primary-50)]/60'
                    : 'font-medium text-[var(--ds-gray-700)] hover:text-[var(--ds-secondary)] hover:bg-[var(--ds-surface)]'
                    }`}
                >
                  <Anchor className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{departurePort === 'Todos los puertos' ? 'Puerto de salida' : departurePort}</span>
                  <FundamentalsIcon name="keyboard_arrow_down" className={`w-3.5 h-3.5 transition-transform ${openPopover === 'port' ? 'rotate-180' : ''}`} />
                </button>
                <SearchLayerShell
                  open={openPopover === 'port'}
                  isMobileViewport={isMobileViewport}
                  title="Puerto de salida"
                  align="left"
                  widthClass="tablet:w-[320px]"
                  maxHeightClass="tablet:max-h-[420px]"
                  onClose={() => setOpenPopover(null)}
                >
                  {(() => {
                    const normQ = portQuery
                      .trim()
                      .normalize('NFD')
                      .replace(/[\u0300-\u036f]/g, '')
                      .toLowerCase();
                    const filteredPorts = CRUISE_PORTS.filter((port) =>
                      port
                        .normalize('NFD')
                        .replace(/[\u0300-\u036f]/g, '')
                        .toLowerCase()
                        .includes(normQ)
                    );
                    return (
                      <div className="space-y-3 pb-4 tablet:pb-0">
                        <InputField
                          type="text"
                          label="Puerto de salida"
                          placeholder="Buscar puerto de salida"
                          value={portQuery}
                          isActive
                          autoFocus
                          onChange={(e) => setPortQuery(e.target.value)}
                          onClear={() => setPortQuery('')}
                          leftIcon={<FundamentalsIcon name="search" className="w-4 h-4 text-[var(--ds-secondary)]" />}
                        />
                        <div className="space-y-1">
                          <p className="text-xs font-semibold text-[var(--ds-gray-700)] px-1.5 pb-1 border-b border-[var(--ds-gray-200)]">
                            Sugerencias
                          </p>
                          {filteredPorts.length > 0 ? (
                            <div role="listbox" aria-label="Seleccionar puerto de salida" className="space-y-1 desk:max-h-[260px] desk:overflow-y-auto pr-0.5">
                              {filteredPorts.map((port) => {
                                const active = departurePort === port;
                                return (
                                  <button
                                    key={port}
                                    type="button"
                                    role="option"
                                    aria-selected={active}
                                    onClick={() => {
                                      setDeparturePort(port);
                                      setPortQuery('');
                                      setOpenPopover(null);
                                    }}
                                    className={`w-full flex items-center justify-between gap-3 px-3 min-h-[2.75rem] rounded-lg text-sm text-left transition-colors cursor-pointer ${active
                                      ? 'bg-[var(--ds-primary-25)] text-[var(--ds-primary)] font-semibold'
                                      : 'text-[var(--ds-secondary)] font-normal hover:bg-[var(--ds-surface)]'
                                      }`}
                                  >
                                    <span>{port}</span>
                                    <SelectionIndicator selected={active} />
                                  </button>
                                );
                              })}
                            </div>
                          ) : (
                            <p className="py-5 text-center text-xs text-[var(--ds-gray-700)]">
                              No se encontraron puertos con "{portQuery}".
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  })()}
                </SearchLayerShell>
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};
