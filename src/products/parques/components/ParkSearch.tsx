import React, { useState, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { useApp } from '@aviatur/context/AppContext';
import { Button } from '@shared/components/Button';
import { FundamentalsIcon } from '@shared/components/FundamentalsIcon';
import { TravelDateRangePicker } from '@shared/components/TravelDateRangePicker';
import { SearchLayerShell } from '@shared/components/SearchLayerShell';
import { ValidationTooltip } from '@shared/components/ValidationTooltip';
import { useScrollLock } from '@shared/utils/useScrollLock';
import { trackClarityEvent } from '@shared/utils/clarity';
import { Users, Baby } from 'lucide-react';

interface ParkOption {
  id: 'universal' | 'disney';
  name: string;
  label: string;
  venues: readonly string[];
}

const PARK_OPTIONS: readonly ParkOption[] = [
  {
    id: 'universal',
    name: 'Universal',
    label: 'Parques Universal',
    venues: ['Universal Orlando Resort', 'Universal Studios Hollywood'],
  },
  {
    id: 'disney',
    name: 'Disney',
    label: 'Walt Disney World',
    venues: ['Magic Kingdom', 'EPCOT', 'Disney’s Hollywood Studios', 'Disney’s Animal Kingdom'],
  },
];

let hasInteractedParkSearch = false;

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

export const ParkSearch: React.FC<{ embedded?: boolean }> = ({ embedded = false }) => {
  const { showToast } = useApp();

  const [selectedPark, setSelectedPark] = useState<ParkOption>(PARK_OPTIONS[0]);
  const [draftPark, setDraftPark] = useState<ParkOption>(PARK_OPTIONS[0]);
  const [selectedVenue, setSelectedVenue] = useState<string>(PARK_OPTIONS[0].venues[0]);
  const [draftVenue, setDraftVenue] = useState<string>(PARK_OPTIONS[0].venues[0]);
  const [startDate, setStartDate] = useState(() => addDaysISO(getLocalTodayISO(), 7));
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(1);

  const [activeModal, setActiveModal] = useState<null | 'park' | 'venue'>(null);
  const [openPopover, setOpenPopover] = useState<null | 'date' | 'tickets'>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [validationField, setValidationField] = useState<null | 'date' | 'tickets'>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isMobileViewport, setIsMobileViewport] = useState(false);
  const [isMobileExpanded, setIsMobileExpanded] = useState(() => hasInteractedParkSearch);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 950px)');
    const sync = () => setIsMobileViewport(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    if (activeModal !== null || openPopover !== null || isSubmitting) {
      hasInteractedParkSearch = true;
      setIsMobileExpanded(true);
    }
  }, [activeModal, openPopover, isSubmitting]);

  useScrollLock((isMobileViewport && openPopover !== null) || activeModal !== null);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      const target = e.target as Element | null;
      if (target?.closest('[data-search-portal="true"]')) return;
      if (openPopover && !target?.closest(`[data-popover-owner="${openPopover}"]`)) {
        setOpenPopover(null);
      }
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenPopover(null);
        setActiveModal(null);
      }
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

    if (!startDate || startDate < todayIso) {
      setValidationField('date');
      setValidationError('La fecha de inicio no puede ser anterior a hoy.');
      setOpenPopover(null);
      trackClarityEvent('home_park_validation_error');
      return;
    }
    if (adults + children < 1) {
      setValidationField('tickets');
      setValidationError('Seleccione al menos un ticket para continuar.');
      setOpenPopover(null);
      trackClarityEvent('home_park_validation_error');
      return;
    }

    setOpenPopover(null);
    setIsSubmitting(true);
    trackClarityEvent('home_park_search_submit');

    window.setTimeout(() => {
      setIsSubmitting(false);
      showToast(
        'Buscando entradas a parques',
        `${selectedVenue} · ${formatDisplayDate(startDate)} · ${adults} ${adults === 1 ? 'Adulto' : 'Adultos'}${children > 0 ? `, ${children} ${children === 1 ? 'Niño' : 'Niños'}` : ''}`,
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
          {/* 1. Parque */}
          <div className="relative desk:flex-[1.15] min-w-0">
            <button
              type="button"
              onClick={() => {
                setDraftPark(selectedPark);
                setActiveModal('park');
              }}
              aria-haspopup="dialog"
              aria-expanded={activeModal === 'park'}
              className="w-full min-h-[3.5rem] rounded-xl border border-transparent bg-[var(--ds-surface)]/75 hover:bg-[var(--ds-gray-100)]/90 px-3 py-1.5 flex items-center justify-between gap-2 text-left cursor-pointer transition-colors"
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <FundamentalsIcon name="attractions" className="w-5 h-5 text-[var(--ds-secondary)] shrink-0" />
                <span className="min-w-0">
                  <span className={`block text-[12px] font-medium leading-[1.3] truncate transition-colors ${activeModal === 'park' ? 'text-[var(--ds-secondary)]' : 'text-[var(--ds-gray-800)]'}`}>
                    ¿A qué parque le gustaría ir?
                  </span>
                  <span className="block text-sm font-semibold text-[var(--ds-secondary)] truncate">
                    {selectedPark.name}
                  </span>
                </span>
              </span>
              <FundamentalsIcon name="keyboard_arrow_down" className="w-4 h-4 text-[var(--ds-secondary)] shrink-0" />
            </button>
          </div>

          {/* 2, 3, 4. Sede + Fecha + Tickets */}
          <div className="avia-mobile-disclosure min-w-0" data-open={isMobileExpanded}>
            <div className="avia-mobile-disclosure-inner grid grid-cols-1 gap-2.5">
              {/* Sede */}
              <div className="relative desk:flex-[1.15] min-w-0">
                <button
                  type="button"
                  onClick={() => {
                    setDraftVenue(selectedVenue);
                    setActiveModal('venue');
                  }}
                  aria-expanded={activeModal === 'venue'}
                  aria-haspopup="dialog"
                  className="w-full min-h-[3.5rem] rounded-xl border border-transparent bg-[var(--ds-surface)]/75 hover:bg-[var(--ds-gray-100)]/90 px-3 py-1.5 flex items-center justify-between gap-2 text-left cursor-pointer transition-colors"
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <FundamentalsIcon name="location_on" className="w-4 h-4 text-[var(--ds-secondary)] shrink-0" />
                    <span className="min-w-0">
                      <span className={`block text-[12px] font-medium leading-[1.3] truncate transition-colors ${activeModal === 'venue' ? 'text-[var(--ds-secondary)]' : 'text-[var(--ds-gray-800)]'}`}>
                        ¿A qué sede le gustaría ir?
                      </span>
                      <span className="block text-sm font-semibold text-[var(--ds-secondary)] truncate">
                        {selectedVenue}
                      </span>
                    </span>
                  </span>
                  <FundamentalsIcon
                    name="keyboard_arrow_down"
                    className="w-4 h-4 shrink-0 text-[var(--ds-secondary)]"
                  />
                </button>
              </div>

              {/* Fecha de inicio */}
              <div data-popover-owner="date" className="relative desk:flex-[0.75] min-w-0">
                <ValidationTooltip message={validationField === 'date' ? validationError : null} onDismiss={clearValidation} />
                <button
                  type="button"
                  onClick={() => setOpenPopover(openPopover === 'date' ? null : 'date')}
                  aria-expanded={openPopover === 'date'}
                  aria-haspopup="dialog"
                  className={`w-full min-h-[3.5rem] rounded-xl border px-3 py-1.5 flex items-center gap-2 text-left cursor-pointer transition-colors ${validationField === 'date' && validationError
                    ? 'border-[var(--ds-destructive)] bg-[var(--ds-destructive-50)]/40'
                    : openPopover === 'date'
                      ? 'bg-[var(--ds-white)] border-[var(--ds-secondary)]'
                      : 'bg-[var(--ds-surface)]/75 border-transparent hover:bg-[var(--ds-gray-100)]/90'
                    }`}
                >
                  <FundamentalsIcon name="calendar_month" className="w-4 h-4 text-[var(--ds-secondary)] shrink-0" />
                  <span className="min-w-0">
                    <span className={`block text-[12px] font-medium leading-[1.3] transition-colors ${openPopover === 'date' ? 'text-[var(--ds-secondary)]' : 'text-[var(--ds-gray-800)]'}`}>
                      Fecha de inicio
                    </span>
                    <span className="block text-sm font-semibold text-[var(--ds-secondary)] avia-tabular truncate">
                      {formatDisplayDate(startDate)}
                    </span>
                  </span>
                </button>
                <SearchLayerShell
                  open={openPopover === 'date'}
                  isMobileViewport={isMobileViewport}
                  title="Fecha de inicio"
                  align="left"
                  widthClass="tablet:w-[min(560px,calc(100vw-3rem))] desk:w-[580px]"
                  maxHeightClass="tablet:max-h-none tablet:overflow-visible"
                  onClose={() => setOpenPopover(null)}
                >
                  <TravelDateRangePicker
                    mode="single"
                    startDate={startDate}
                    endDate=""
                    startLabel="Fecha de inicio"
                    showFareTiers={false}
                    isMobileViewport={isMobileViewport}
                    routeSeed={selectedVenue}
                    onChange={(nextDate) => {
                      setStartDate(nextDate);
                      clearValidation();
                    }}
                    onApply={() => setOpenPopover(null)}
                  />
                </SearchLayerShell>
              </div>

              {/* Tickets */}
              <div data-popover-owner="tickets" className="relative desk:flex-[0.9] min-w-0">
                <ValidationTooltip message={validationField === 'tickets' ? validationError : null} align="right" onDismiss={clearValidation} />
                <button
                  type="button"
                  onClick={() => setOpenPopover(openPopover === 'tickets' ? null : 'tickets')}
                  aria-expanded={openPopover === 'tickets'}
                  aria-haspopup="dialog"
                  className={`w-full min-h-[3.5rem] rounded-xl border px-3 py-1.5 flex items-center justify-between gap-2 text-left cursor-pointer transition-colors ${validationField === 'tickets' && validationError
                    ? 'border-[var(--ds-destructive)] bg-[var(--ds-destructive-50)]/40'
                    : openPopover === 'tickets'
                      ? 'bg-[var(--ds-white)] border-[var(--ds-secondary)]'
                      : 'bg-[var(--ds-surface)]/75 border-transparent hover:bg-[var(--ds-gray-100)]/90'
                    }`}
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <FundamentalsIcon name="person" className="w-4 h-4 text-[var(--ds-secondary)] shrink-0" />
                    <span className="min-w-0">
                      <span className={`block text-[12px] font-medium leading-[1.3] transition-colors ${openPopover === 'tickets' ? 'text-[var(--ds-secondary)]' : 'text-[var(--ds-gray-800)]'}`}>
                        Tickets
                      </span>
                      <span className="block text-sm font-semibold text-[var(--ds-secondary)] avia-tabular truncate">
                        {adults} {adults === 1 ? 'Adulto' : 'Adultos'}{children > 0 ? `, ${children} ${children === 1 ? 'Niño' : 'Niños'}` : ''}
                      </span>
                    </span>
                  </span>
                  <FundamentalsIcon
                    name="keyboard_arrow_down"
                    className={`w-4 h-4 shrink-0 text-[var(--ds-secondary)] transition-transform ${openPopover === 'tickets' ? 'rotate-180' : ''}`}
                  />
                </button>
                <SearchLayerShell
                  open={openPopover === 'tickets'}
                  isMobileViewport={isMobileViewport}
                  title="Cantidad de tickets"
                  align="right"
                  widthClass="tablet:w-[320px]"
                  maxHeightClass="tablet:max-h-none tablet:overflow-visible"
                  onClose={() => setOpenPopover(null)}
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2 text-sm font-medium text-[var(--ds-secondary)]">
                        <Users className="w-4 h-4" aria-hidden="true" />
                        <span>Adultos</span>
                      </div>
                      <div className="flex items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() => setAdults((a) => Math.max(1, a - 1))}
                          disabled={adults <= 1}
                          aria-label="Disminuir adultos"
                          className="w-11 h-11 rounded-full bg-[var(--ds-white)] border border-[var(--color-avia-border)] flex items-center justify-center text-[var(--ds-secondary)] disabled:opacity-40 cursor-pointer"
                        >
                          <FundamentalsIcon name="remove" className="w-4 h-4" />
                        </button>
                        <span className="w-5 text-center text-base font-semibold avia-tabular">{adults}</span>
                        <button
                          type="button"
                          onClick={() => setAdults((a) => Math.min(9, a + 1))}
                          disabled={adults + children >= 9}
                          aria-label="Aumentar adultos"
                          className="w-11 h-11 rounded-full bg-[var(--ds-white)] border border-[var(--color-avia-border)] flex items-center justify-center text-[var(--ds-secondary)] disabled:opacity-40 cursor-pointer"
                        >
                          <FundamentalsIcon name="add" className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2 text-sm font-medium text-[var(--ds-secondary)]">
                        <Baby className="w-4 h-4" aria-hidden="true" />
                        <span>Niños</span>
                      </div>
                      <div className="flex items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() => setChildren((c) => Math.max(0, c - 1))}
                          disabled={children <= 0}
                          aria-label="Disminuir niños"
                          className="w-11 h-11 rounded-full bg-[var(--ds-white)] border border-[var(--color-avia-border)] flex items-center justify-center text-[var(--ds-secondary)] disabled:opacity-40 cursor-pointer"
                        >
                          <FundamentalsIcon name="remove" className="w-4 h-4" />
                        </button>
                        <span className="w-5 text-center text-base font-semibold avia-tabular">{children}</span>
                        <button
                          type="button"
                          onClick={() => setChildren((c) => Math.min(8, c + 1))}
                          disabled={adults + children >= 9}
                          aria-label="Aumentar niños"
                          className="w-11 h-11 rounded-full bg-[var(--ds-white)] border border-[var(--color-avia-border)] flex items-center justify-center text-[var(--ds-secondary)] disabled:opacity-40 cursor-pointer"
                        >
                          <FundamentalsIcon name="add" className="w-4 h-4" />
                        </button>
                      </div>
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

      {/* Modal compartido para selección de Parque o Sede (mismo patrón de modales del sitio) */}
      {activeModal !== null && typeof document !== 'undefined' && createPortal(
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="park-modal-title"
          onClick={() => setActiveModal(null)}
          className="fixed inset-0 z-[9990] flex items-end tablet:items-center justify-center pt-16 tablet:p-4 bg-black/50 backdrop-blur-[2px] animate-fade-in"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full tablet:max-w-[540px] mt-auto tablet:mt-0 flex flex-col items-end gap-3"
          >
            <button
              type="button"
              aria-label={activeModal === 'park' ? 'Cerrar selección de parque' : 'Cerrar selección de sede'}
              onClick={() => setActiveModal(null)}
              className="flex mr-4 tablet:mr-0 w-11 h-11 rounded-full bg-[var(--ds-white)] text-[var(--ds-secondary)] shadow-[var(--ds-shadow-lg)] items-center justify-center hover:bg-[var(--ds-surface)] transition-colors cursor-pointer"
            >
              <FundamentalsIcon name="close" className="w-4 h-4" />
            </button>

            <div className="w-full bg-[var(--ds-white)] rounded-t-3xl tablet:rounded-2xl border border-[var(--ds-gray-200)] shadow-[var(--ds-shadow-lg)] p-6 space-y-5 animate-sheet-up tablet:animate-scale-in">
              <div className="space-y-1">
                <h2 id="park-modal-title" className="text-lg font-bold text-[var(--ds-secondary)]">
                  {activeModal === 'park'
                    ? 'Seleccione el parque de su preferencia'
                    : 'Seleccione la sede de su preferencia'}
                </h2>
                <p className="text-sm text-[var(--ds-gray-700)]">
                  {activeModal === 'park'
                    ? 'Elija el parque para el que desea comprar las entradas.'
                    : `Elija la sede de ${selectedPark.label} que desea visitar.`}
                </p>
              </div>

              {activeModal === 'park' ? (
                <div className="grid grid-cols-1 tablet:grid-cols-2 gap-3">
                  {PARK_OPTIONS.map((park) => {
                    const active = draftPark.id === park.id;
                    return (
                      <button
                        key={park.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setDraftPark(park)}
                        className={`p-5 rounded-xl border flex flex-col items-center justify-center gap-2 text-center transition-colors cursor-pointer ${active
                          ? 'border-[var(--ds-primary)] bg-[var(--ds-primary-25)]/40 text-[var(--ds-primary)] font-bold'
                          : 'border-[var(--ds-gray-200)] bg-[var(--ds-white)] text-[var(--ds-secondary)] font-medium hover:bg-[var(--ds-surface)]'
                          }`}
                      >
                        <FundamentalsIcon name="attractions" className="w-8 h-8" />
                        <span className="text-sm">{park.label}</span>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="grid grid-cols-1 tablet:grid-cols-2 gap-3">
                  {selectedPark.venues.map((venue) => {
                    const active = draftVenue === venue;
                    return (
                      <button
                        key={venue}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setDraftVenue(venue)}
                        className={`p-5 rounded-xl border flex flex-col items-center justify-center gap-2 text-center transition-colors cursor-pointer ${active
                          ? 'border-[var(--ds-primary)] bg-[var(--ds-primary-25)]/40 text-[var(--ds-primary)] font-bold'
                          : 'border-[var(--ds-gray-200)] bg-[var(--ds-white)] text-[var(--ds-secondary)] font-medium hover:bg-[var(--ds-surface)]'
                          }`}
                      >
                        <FundamentalsIcon name="location_on" className="w-7 h-7" />
                        <span className="text-sm">{venue}</span>
                      </button>
                    );
                  })}
                </div>
              )}

              <div className="pt-2 border-t border-[var(--ds-gray-200)] flex items-center justify-end gap-3">
                <Button type="button" variant="secondary" size="sm" onClick={() => setActiveModal(null)} className="min-h-[2.75rem] px-5">
                  Cancelar
                </Button>
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  onClick={() => {
                    if (activeModal === 'park') {
                      setSelectedPark(draftPark);
                      const firstVenue = draftPark.venues[0];
                      setSelectedVenue(firstVenue);
                      setDraftVenue(firstVenue);
                      setActiveModal('venue');
                    } else {
                      setSelectedVenue(draftVenue);
                      setActiveModal(null);
                    }
                  }}
                  className="min-h-[2.75rem] px-6"
                >
                  {activeModal === 'park' ? 'Siguiente' : 'Aplicar'}
                </Button>
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
};
