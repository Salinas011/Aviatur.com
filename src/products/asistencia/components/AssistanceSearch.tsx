import React, { useState, useEffect, useCallback } from 'react';
import { useApp } from '@aviatur/context/AppContext';
import { Button } from '@shared/components/Button';
import { FundamentalsIcon } from '@shared/components/FundamentalsIcon';
import { TravelDateRangePicker } from '@shared/components/TravelDateRangePicker';
import { SearchLayerShell } from '@shared/components/SearchLayerShell';
import { ValidationTooltip } from '@shared/components/ValidationTooltip';
import { useScrollLock } from '@shared/utils/useScrollLock';
import { trackClarityEvent } from '@shared/utils/clarity';
import { Users, Info } from 'lucide-react';

const ASSISTANCE_REGIONS = [
  'Norteamérica',
  'Europa - Medio Oriente',
  'Centroamérica y Caribe',
  'Suramérica (sin cobertura en Colombia)',
  'África',
  'Asia',
  'Oceanía',
  'Colombia (sin cobertura para extranjeros)',
] as const;

let hasInteractedAssistance = false;

const getLocalTodayISO = (): string => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
};

const formatDisplayDate = (iso: string): string => {
  if (!iso) return 'Seleccionar fechas';
  const [y, m, d] = iso.split('-').map(Number);
  const months = ['Ene.', 'Feb.', 'Mar.', 'Abr.', 'May.', 'Jun.', 'Jul.', 'Ago.', 'Sep.', 'Oct.', 'Nov.', 'Dic.'];
  return `${String(d).padStart(2, '0')} ${months[(m - 1) % 12]} ${String(y).slice(2)}`;
};

const isValidBirthDate = (value: string): boolean => {
  return /^\d{2}\/\d{2}\/\d{4}$/.test(value.trim());
};

export const AssistanceSearch: React.FC<{ embedded?: boolean }> = ({ embedded = false }) => {
  const { showToast } = useApp();

  const [region, setRegion] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [birthDates, setBirthDates] = useState<string[]>(['']);

  const [openPopover, setOpenPopover] = useState<null | 'region' | 'dates' | 'travelers'>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [validationField, setValidationField] = useState<null | 'region' | 'dates' | 'travelers'>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isMobileViewport, setIsMobileViewport] = useState(false);
  const [isMobileExpanded, setIsMobileExpanded] = useState(() => hasInteractedAssistance);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 950px)');
    const sync = () => setIsMobileViewport(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    if (openPopover === 'region' || isSubmitting) {
      hasInteractedAssistance = true;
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

  const updateTravelerCount = (delta: number) => {
    clearValidation();
    setBirthDates((prev) => {
      const nextCount = Math.max(1, Math.min(9, prev.length + delta));
      if (nextCount > prev.length) return [...prev, ''];
      if (nextCount < prev.length) return prev.slice(0, nextCount);
      return prev;
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    clearValidation();
    const todayIso = getLocalTodayISO();

    if (!region) {
      setValidationField('region');
      setValidationError('Por favor, seleccione su región de destino.');
      setOpenPopover(null);
      trackClarityEvent('home_assistance_validation_error');
      return;
    }
    if (!startDate || !endDate) {
      setValidationField('dates');
      setValidationError('Por favor, seleccione las fechas de cobertura.');
      setOpenPopover(null);
      trackClarityEvent('home_assistance_validation_error');
      return;
    }
    if (startDate < todayIso || endDate < startDate) {
      setValidationField('dates');
      setValidationError('Verifique que las fechas de viaje sean vigentes.');
      setOpenPopover(null);
      trackClarityEvent('home_assistance_validation_error');
      return;
    }
    if (birthDates.some((bd) => !isValidBirthDate(bd))) {
      setValidationField('travelers');
      setValidationError('Digite la fecha de nacimiento (DD/MM/AAAA) de cada viajero.');
      setOpenPopover(null);
      trackClarityEvent('home_assistance_validation_error');
      return;
    }

    setOpenPopover(null);
    setIsSubmitting(true);
    trackClarityEvent('home_assistance_search_submit');

    window.setTimeout(() => {
      setIsSubmitting(false);
      showToast(
        'Cotizando tarjeta de asistencia',
        `${region} · ${formatDisplayDate(startDate)} – ${formatDisplayDate(endDate)} · ${birthDates.length} ${birthDates.length === 1 ? 'viajero' : 'viajeros'}`,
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
            ? 'p-4 desk:p-4 wide:px-5 wide:py-4'
            : 'bg-[var(--ds-white)] rounded-2xl border border-[var(--ds-gray-200)] shadow-[var(--ds-shadow-lg)] p-4 desk:p-4 wide:px-5 wide:py-4'
        }
      >
        <div className="flex flex-col desk:flex-row items-stretch desk:items-center gap-2.5">
          {/* 1. ¿A dónde va? */}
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
                    ¿A dónde va?
                  </span>
                  <span className={`block text-sm truncate ${region ? 'text-[var(--ds-secondary)] font-semibold' : 'text-[var(--ds-gray-600)]'}`}>
                    {region || 'Seleccione el destino'}
                  </span>
                </span>
              </span>
              <FundamentalsIcon
                name="keyboard_arrow_down"
                className={`w-4 h-4 shrink-0 text-[var(--ds-secondary)] transition-transform ${openPopover === 'region' ? 'rotate-180' : ''}`}
              />
            </button>

            <SearchLayerShell
              open={openPopover === 'region'}
              isMobileViewport={isMobileViewport}
              title="Destino de cobertura"
              align="left"
              widthClass="tablet:w-[340px]"
              maxHeightClass="tablet:max-h-[360px]"
              onClose={() => setOpenPopover(null)}
            >
              <ul role="listbox" aria-label="Seleccionar región de asistencia" className="space-y-1">
                {ASSISTANCE_REGIONS.map((item) => {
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

          {/* 2 & 3. Rango de fechas + Viajeros */}
          <div className="avia-mobile-disclosure min-w-0" data-open={isMobileExpanded}>
            <div className="avia-mobile-disclosure-inner grid grid-cols-1 gap-2.5">
              <div data-popover-owner="dates" className="relative desk:flex-[1] min-w-0">
                <ValidationTooltip
                  message={validationField === 'dates' ? validationError : null}
                  onDismiss={clearValidation}
                />
                <button
                  type="button"
                  onClick={() => setOpenPopover(openPopover === 'dates' ? null : 'dates')}
                  aria-expanded={openPopover === 'dates'}
                  aria-haspopup="dialog"
                  className={`w-full min-h-[3.5rem] rounded-xl border px-3 py-1.5 flex items-center gap-2 text-left cursor-pointer transition-colors ${validationField === 'dates' && validationError
                    ? 'border-[var(--ds-destructive)] bg-[var(--ds-destructive-50)]/40'
                    : openPopover === 'dates'
                      ? 'bg-[var(--ds-white)] border-[var(--ds-secondary)]'
                      : 'bg-[var(--ds-surface)]/75 border-transparent hover:bg-[var(--ds-gray-100)]/90'
                    }`}
                >
                  <FundamentalsIcon name="calendar_month" className="w-4 h-4 text-[var(--ds-secondary)] shrink-0" />
                  <span className="min-w-0">
                    <span className={`block text-[12px] font-medium leading-[1.3] truncate transition-colors ${openPopover === 'dates' ? 'text-[var(--ds-secondary)]' : 'text-[var(--ds-gray-800)]'}`}>
                      Seleccione un rango de fechas
                    </span>
                    <span className={`block text-sm avia-tabular truncate ${startDate && endDate ? 'text-[var(--ds-secondary)] font-semibold' : 'text-[var(--ds-gray-600)]'}`}>
                      {startDate && endDate
                        ? `${formatDisplayDate(startDate)} – ${formatDisplayDate(endDate)}`
                        : 'Seleccionar fechas'}
                    </span>
                  </span>
                </button>

                <SearchLayerShell
                  open={openPopover === 'dates'}
                  isMobileViewport={isMobileViewport}
                  title="Fechas de viaje"
                  align="left"
                  widthClass="tablet:w-[min(560px,calc(100vw-3rem))] desk:left-auto desk:right-0 desk:w-[580px]"
                  maxHeightClass="tablet:max-h-none tablet:overflow-visible"
                  onClose={() => setOpenPopover(null)}
                >
                  <TravelDateRangePicker
                    mode="range"
                    startDate={startDate}
                    endDate={endDate}
                    startLabel="Inicio"
                    endLabel="Regreso"
                    showFareTiers={false}
                    isMobileViewport={isMobileViewport}
                    routeSeed={region || 'assistance'}
                    onChange={(nextStart, nextEnd) => {
                      setStartDate(nextStart);
                      setEndDate(nextEnd);
                      clearValidation();
                    }}
                    onApply={() => setOpenPopover(null)}
                  />
                </SearchLayerShell>
              </div>

              <div data-popover-owner="travelers" className="relative desk:flex-[0.8] min-w-0">
                <ValidationTooltip
                  message={validationField === 'travelers' ? validationError : null}
                  align="right"
                  onDismiss={clearValidation}
                />
                <button
                  type="button"
                  onClick={() => setOpenPopover(openPopover === 'travelers' ? null : 'travelers')}
                  aria-expanded={openPopover === 'travelers'}
                  aria-haspopup="dialog"
                  className={`w-full min-h-[3.5rem] rounded-xl border px-3 py-1.5 flex items-center justify-between gap-2 text-left cursor-pointer transition-colors ${validationField === 'travelers' && validationError
                    ? 'border-[var(--ds-destructive)] bg-[var(--ds-destructive-50)]/40'
                    : openPopover === 'travelers'
                      ? 'bg-[var(--ds-white)] border-[var(--ds-secondary)]'
                      : 'bg-[var(--ds-surface)]/75 border-transparent hover:bg-[var(--ds-gray-100)]/90'
                    }`}
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <FundamentalsIcon name="person" className="w-4 h-4 text-[var(--ds-secondary)] shrink-0" />
                    <span className="min-w-0">
                      <span className={`block text-[12px] font-medium leading-[1.3] transition-colors ${openPopover === 'travelers' ? 'text-[var(--ds-secondary)]' : 'text-[var(--ds-gray-800)]'}`}>
                        Viajeros
                      </span>
                      <span className="block text-sm text-[var(--ds-secondary)] font-semibold avia-tabular truncate">
                        {birthDates.length} {birthDates.length === 1 ? 'Viajero' : 'Viajeros'}
                      </span>
                    </span>
                  </span>
                  <FundamentalsIcon
                    name="keyboard_arrow_down"
                    className={`w-4 h-4 shrink-0 text-[var(--ds-secondary)] transition-transform ${openPopover === 'travelers' ? 'rotate-180' : ''}`}
                  />
                </button>

                <SearchLayerShell
                  open={openPopover === 'travelers'}
                  isMobileViewport={isMobileViewport}
                  title="Cantidad de viajeros"
                  align="right"
                  widthClass="tablet:w-[340px]"
                  maxHeightClass="tablet:max-h-none tablet:overflow-visible"
                  onClose={() => setOpenPopover(null)}
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-bold text-[var(--ds-secondary)]">Cantidad de viajeros</p>
                      <span className="rounded-full bg-[var(--ds-surface)] px-2.5 py-0.5 text-xs font-semibold text-[var(--ds-gray-700)] avia-tabular">
                        {birthDates.length} de 9
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2 text-sm font-medium text-[var(--ds-secondary)]">
                        <Users className="w-4 h-4" aria-hidden="true" />
                        <span>Viajeros</span>
                      </div>
                      <div className="flex items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() => updateTravelerCount(-1)}
                          disabled={birthDates.length <= 1}
                          aria-label="Disminuir viajeros"
                          className="w-11 h-11 rounded-full bg-[var(--ds-white)] border border-[var(--color-avia-border)] flex items-center justify-center text-[var(--ds-secondary)] disabled:opacity-40 cursor-pointer"
                        >
                          <FundamentalsIcon name="remove" className="w-4 h-4" />
                        </button>
                        <span className="w-5 text-center text-base font-semibold avia-tabular">{birthDates.length}</span>
                        <button
                          type="button"
                          onClick={() => updateTravelerCount(1)}
                          disabled={birthDates.length >= 9}
                          aria-label="Aumentar viajeros"
                          className="w-11 h-11 rounded-full bg-[var(--ds-white)] border border-[var(--color-avia-border)] flex items-center justify-center text-[var(--ds-secondary)] disabled:opacity-40 cursor-pointer"
                        >
                          <FundamentalsIcon name="add" className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[var(--ds-radius-8)] bg-[var(--ds-primary-50)] text-[var(--ds-primary)] text-xs font-medium">
                      <Info className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>Máximo 9 viajeros</span>
                    </div>

                    <div className="space-y-2.5 pt-2 border-t border-[var(--ds-gray-200)]">
                      <p className="text-sm font-bold text-[var(--ds-secondary)]">Fecha de nacimiento</p>
                      <div className="space-y-2">
                        {birthDates.map((bd, idx) => (
                          <div key={`traveler-${idx}`}>
                            <label
                              htmlFor={`assist-dob-${idx}`}
                              className="block text-xs font-medium text-[var(--ds-gray-800)] mb-1"
                            >
                              Viajero {idx + 1}
                            </label>
                            <input
                              id={`assist-dob-${idx}`}
                              type="text"
                              inputMode="numeric"
                              maxLength={10}
                              placeholder="DD/MM/AAAA"
                              value={bd}
                              onChange={(e) => {
                                const raw = e.target.value.replace(/[^\d/]/g, '');
                                clearValidation();
                                setBirthDates((prev) =>
                                  prev.map((item, i) => (i === idx ? raw : item))
                                );
                              }}
                              className="w-full min-h-[2.75rem] px-3 rounded-[var(--ds-radius-8)] border border-[var(--color-avia-border)] text-sm text-[var(--ds-secondary)] bg-[var(--ds-white)] focus:border-[var(--ds-secondary)] focus:outline-hidden"
                            />
                          </div>
                        ))}
                      </div>
                      <p className="rounded-[var(--ds-radius-8)] bg-[var(--ds-primary-50)] px-2.5 py-1.5 text-xs text-[var(--ds-primary)] font-medium">
                        Digite la fecha de nacimiento de los viajeros
                      </p>
                    </div>

                    <Button type="button" variant="primary" size="sm" fullWidth onClick={() => setOpenPopover(null)} className="min-h-[2.75rem]">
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
      </form>
    </div>
  );
};
