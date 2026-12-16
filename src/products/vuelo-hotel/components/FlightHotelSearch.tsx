import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useApp } from '@aviatur/context/AppContext';
import { Button } from '@shared/components/Button';
import { FundamentalsIcon } from '@shared/components/FundamentalsIcon';
import { InputField } from '@shared/components/InputField';
import { TravelDateRangePicker } from '@shared/components/TravelDateRangePicker';
import { SearchLayerShell } from '@shared/components/SearchLayerShell';
import { ValidationTooltip } from '@shared/components/ValidationTooltip';
import { FlightLocationAutocomplete } from '@products/vuelos/components/FlightLocationAutocomplete';
import { searchFlightLocations, isSameFlightCity } from '@products/vuelos/data/flightLocations';
import { useScrollLock } from '@shared/utils/useScrollLock';
import { trackClarityEvent } from '@shared/utils/clarity';
import { Users, Baby, Info } from 'lucide-react';

interface RoomConfig {
  id: string;
  adults: number;
  childrenAges: (number | null)[];
}

let hasInteractedFlightHotel = false;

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

export const FlightHotelSearch: React.FC<{ embedded?: boolean }> = ({ embedded = false }) => {
  const { performSearch, showToast } = useApp();

  const [origin, setOrigin] = useState('Bogotá (BOG)');
  const [destination, setDestination] = useState('');
  const [checkIn, setCheckIn] = useState(() => addDaysISO(getLocalTodayISO(), 3));
  const [checkOut, setCheckOut] = useState(() => addDaysISO(getLocalTodayISO(), 8));
  const [rooms, setRooms] = useState<RoomConfig[]>([{ id: 'fh-room-1', adults: 2, childrenAges: [] }]);
  const [draftRooms, setDraftRooms] = useState<RoomConfig[]>(rooms);
  const [guestsError, setGuestsError] = useState<string | null>(null);

  const [openPopover, setOpenPopover] = useState<null | 'origin' | 'destination' | 'dates' | 'guests'>(null);
  const [locationQuery, setLocationQuery] = useState('');
  const [highlightedIdx, setHighlightedIdx] = useState(-1);
  const [swapRotated, setSwapRotated] = useState(false);

  const [validationError, setValidationError] = useState<string | null>(null);
  const [validationField, setValidationField] = useState<null | 'origin' | 'destination' | 'dates' | 'guests'>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isMobileViewport, setIsMobileViewport] = useState(false);
  const [isMobileExpanded, setIsMobileExpanded] = useState(() => hasInteractedFlightHotel);

  const originInputRef = useRef<HTMLInputElement>(null);
  const destInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 950px)');
    const sync = () => setIsMobileViewport(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    if (openPopover === 'origin' || openPopover === 'destination' || isSubmitting) {
      hasInteractedFlightHotel = true;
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

  const showFieldValidation = (
    field: 'origin' | 'destination' | 'dates' | 'guests',
    message: string
  ) => {
    setValidationField(field);
    setValidationError(message);
    setOpenPopover(null);
    trackClarityEvent('home_flight_hotel_validation_error');
  };

  const totalGuests = rooms.reduce((sum, r) => sum + r.adults + r.childrenAges.length, 0);
  const draftTotalGuests = draftRooms.reduce((sum, r) => sum + r.adults + r.childrenAges.length, 0);

  const handleOpenGuests = () => {
    setDraftRooms(rooms.map((r) => ({ ...r, childrenAges: [...r.childrenAges] })));
    setGuestsError(null);
    setOpenPopover(openPopover === 'guests' ? null : 'guests');
  };

  const updateDraftAdults = (roomIdx: number, delta: number) => {
    setGuestsError(null);
    setDraftRooms((prev) => {
      if (delta > 0 && draftTotalGuests + delta > 9) return prev;
      return prev.map((r, i) =>
        i === roomIdx ? { ...r, adults: Math.max(1, Math.min(9, r.adults + delta)) } : r
      );
    });
  };

  const updateDraftChildren = (roomIdx: number, delta: number) => {
    setGuestsError(null);
    setDraftRooms((prev) => {
      if (delta > 0 && draftTotalGuests + delta > 9) return prev;
      return prev.map((r, i) => {
        if (i !== roomIdx) return r;
        return delta > 0
          ? { ...r, childrenAges: [...r.childrenAges, null] }
          : { ...r, childrenAges: r.childrenAges.slice(0, -1) };
      });
    });
  };

  const handleApplyGuests = () => {
    for (let i = 0; i < draftRooms.length; i++) {
      const missingIdx = draftRooms[i].childrenAges.findIndex((a) => a === null);
      if (missingIdx !== -1) {
        setGuestsError(`Falta seleccionar la edad del niño ${missingIdx + 1}`);
        return;
      }
    }
    setRooms(draftRooms);
    setGuestsError(null);
    clearValidation();
    setOpenPopover(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    clearValidation();
    const todayIso = getLocalTodayISO();

    if (!origin.trim()) {
      showFieldValidation('origin', 'Por favor, indique su ciudad de salida.');
      return;
    }
    const originMatches = searchFlightLocations(origin);
    if (originMatches.destinations.length === 0 && originMatches.airports.length === 0) {
      showFieldValidation('origin', 'Seleccione una ciudad o aeropuerto de origen válido.');
      return;
    }
    if (!destination.trim()) {
      showFieldValidation('destination', 'Por favor, indique a dónde desea viajar.');
      return;
    }
    const destMatches = searchFlightLocations(destination);
    if (destMatches.destinations.length === 0 && destMatches.airports.length === 0) {
      showFieldValidation('destination', 'Seleccione un destino válido de la lista.');
      return;
    }
    if (isSameFlightCity(origin, destination)) {
      showFieldValidation('destination', 'Origen y destino no pueden ser de la misma ciudad.');
      return;
    }
    if (!checkIn || !checkOut) {
      showFieldValidation('dates', 'Por favor, seleccione sus fechas de entrada y salida.');
      return;
    }
    if (checkIn < todayIso) {
      showFieldValidation('dates', 'La fecha de entrada no puede ser anterior a hoy.');
      return;
    }
    if (checkOut <= checkIn) {
      showFieldValidation('dates', 'La estadía mínima es de 1 noche.');
      return;
    }
    if (rooms.some((r) => r.childrenAges.some((a) => a === null))) {
      showFieldValidation('guests', 'Complete la edad de todos los menores antes de buscar.');
      return;
    }

    setOpenPopover(null);
    setIsSubmitting(true);
    trackClarityEvent('home_flight_hotel_submit');

    const totalAdults = rooms.reduce((sum, r) => sum + r.adults, 0);
    const totalChildren = rooms.reduce((sum, r) => sum + r.childrenAges.length, 0);

    window.setTimeout(() => {
      setIsSubmitting(false);
      showToast(
        'Buscando vuelo + hotel',
        `${origin.split(' (')[0]} → ${destination.split(' (')[0]} · ${formatDisplayDate(checkIn)} - ${formatDisplayDate(checkOut)}`
      );
      performSearch({
        vertical: 'Paquetes',
        tripType: 'roundTrip',
        origin: origin.trim(),
        destination: destination.trim(),
        departureDate: checkIn,
        returnDate: checkOut,
        passengersCount: totalGuests,
        adults: totalAdults,
        children: totalChildren,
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
            ? 'p-4 desk:p-4 wide:px-5 wide:py-4 space-y-3 tablet:space-y-2.5'
            : 'bg-[var(--ds-white)] rounded-2xl border border-[var(--ds-gray-200)] shadow-[var(--ds-shadow-lg)] p-4 desk:p-4 wide:px-5 wide:py-4 space-y-3 tablet:space-y-2.5'
        }
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--ds-primary-50)] px-3 py-1 text-xs font-semibold text-[var(--ds-primary)]">
            <FundamentalsIcon name="flights_and_hotels" className="w-3.5 h-3.5" />
            <span>Vuelo + hotel en una sola reserva</span>
          </span>
        </div>

        <div className="relative z-20 flex flex-col desk:flex-row items-stretch desk:items-center gap-2.5">
          {/* Origen + Swap + Destino */}
          <div className="relative desk:flex-[1.5] min-w-0 grid grid-cols-1 tablet:grid-cols-2 gap-2.5 tablet:gap-1.5">
            <div
              data-popover-owner="origin"
              onClick={() => {
                setLocationQuery(isMobileViewport ? origin : '');
                setHighlightedIdx(-1);
                setOpenPopover('origin');
                if (!isMobileViewport) originInputRef.current?.focus();
              }}
              className={`group relative rounded-xl border px-3 pr-14 tablet:pr-5 tablet:pl-2.5 py-1.5 flex items-center gap-2 min-h-[3.5rem] cursor-text transition-colors ${validationField === 'origin' && validationError
                ? 'z-30 bg-[var(--ds-destructive-50)]/40 border-[var(--ds-destructive)]'
                : openPopover === 'origin'
                  ? 'z-30 bg-[var(--ds-white)] border-[var(--ds-primary)] ring-2 ring-[var(--ds-primary)]/15'
                  : 'bg-[var(--ds-surface)]/75 border-transparent hover:bg-[var(--ds-gray-100)]/90'
                }`}
            >
              <ValidationTooltip message={validationField === 'origin' ? validationError : null} align="left" onDismiss={clearValidation} />
              <InputField
                variant="search"
                inputRef={originInputRef}
                id="fh-origin-input"
                type="text"
                label="Origen"
                readOnly={isMobileViewport}
                state={validationField === 'origin' && validationError ? 'error' : 'default'}
                isActive={openPopover === 'origin'}
                value={origin}
                onFocus={(e) => {
                  if (isMobileViewport) return;
                  setOpenPopover('origin');
                  e.currentTarget.select();
                }}
                onChange={(e) => {
                  setOrigin(e.target.value);
                  setLocationQuery(e.target.value);
                  clearValidation();
                  setOpenPopover('origin');
                }}
                onClear={() => {
                  setOrigin('');
                  setLocationQuery('');
                  clearValidation();
                  setOpenPopover('origin');
                }}
                placeholder="Ciudad de origen"
                leftIcon={<FundamentalsIcon name="flight_takeoff" className="w-5 h-5 text-[var(--ds-secondary)] shrink-0" />}
              />
              <SearchLayerShell
                open={openPopover === 'origin'}
                isMobileViewport={isMobileViewport}
                title="Ciudad de origen"
                align="left"
                widthClass="tablet:w-[340px]"
                maxHeightClass="tablet:max-h-[360px]"
                onClose={() => setOpenPopover(null)}
              >
                <FlightLocationAutocomplete
                  query={locationQuery}
                  fieldRole="origin"
                  highlightedIndex={highlightedIdx}
                  selectedValue={origin}
                  placeholder="Buscar ciudad o aeropuerto"
                  onQueryChange={(v) => {
                    setLocationQuery(v);
                    setOrigin(v);
                  }}
                  onSelect={(opt) => {
                    setOrigin(opt.displayValue);
                    setLocationQuery('');
                    clearValidation();
                    setOpenPopover(null);
                  }}
                />
              </SearchLayerShell>
            </div>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                const tmp = origin;
                setOrigin(destination);
                setDestination(tmp);
                setSwapRotated((p) => !p);
              }}
              aria-label="Intercambiar origen y destino"
              className="absolute right-3 top-1/2 -translate-y-1/2 z-20 tablet:left-1/2 tablet:right-auto tablet:-translate-x-1/2 w-11 h-11 tablet:w-7 tablet:h-7 rounded-full bg-[var(--ds-white)] border border-[var(--color-avia-border)] shadow-sm flex items-center justify-center text-[var(--ds-secondary)] hover:border-[var(--ds-primary)] hover:text-[var(--ds-primary)] cursor-pointer transition-colors"
            >
              <FundamentalsIcon
                name="compare_arrows"
                className={`w-4 h-4 transition-transform duration-300 ${swapRotated ? 'rotate-180' : 'rotate-90 tablet:rotate-0'}`}
              />
            </button>

            <div
              data-popover-owner="destination"
              onClick={() => {
                setLocationQuery(isMobileViewport ? destination : '');
                setHighlightedIdx(-1);
                setOpenPopover('destination');
                if (!isMobileViewport) destInputRef.current?.focus();
              }}
              className={`group relative rounded-xl border px-3 pr-14 tablet:pl-5 tablet:pr-2.5 py-1.5 flex items-center gap-2 min-h-[3.5rem] cursor-text transition-colors ${validationField === 'destination' && validationError
                ? 'z-30 bg-[var(--ds-destructive-50)]/40 border-[var(--ds-destructive)]'
                : openPopover === 'destination'
                  ? 'z-30 bg-[var(--ds-white)] border-[var(--ds-primary)] ring-2 ring-[var(--ds-primary)]/15'
                  : 'bg-[var(--ds-surface)]/75 border-transparent hover:bg-[var(--ds-gray-100)]/90'
                }`}
            >
              <ValidationTooltip message={validationField === 'destination' ? validationError : null} onDismiss={clearValidation} />
              <InputField
                variant="search"
                inputRef={destInputRef}
                id="fh-dest-input"
                type="text"
                label="Destino"
                readOnly={isMobileViewport}
                state={validationField === 'destination' && validationError ? 'error' : 'default'}
                isActive={openPopover === 'destination'}
                value={destination}
                onFocus={(e) => {
                  if (isMobileViewport) return;
                  setOpenPopover('destination');
                  e.currentTarget.select();
                }}
                onChange={(e) => {
                  setDestination(e.target.value);
                  setLocationQuery(e.target.value);
                  clearValidation();
                  setOpenPopover('destination');
                }}
                onClear={() => {
                  setDestination('');
                  setLocationQuery('');
                  clearValidation();
                  setOpenPopover('destination');
                }}
                placeholder="¿A dónde desea viajar?"
                leftIcon={<FundamentalsIcon name="flight_land" className="w-5 h-5 text-[var(--ds-secondary)] shrink-0" />}
              />
              <SearchLayerShell
                open={openPopover === 'destination'}
                isMobileViewport={isMobileViewport}
                title="Ciudad de destino"
                align="left"
                widthClass="tablet:w-[340px]"
                maxHeightClass="tablet:max-h-[360px]"
                onClose={() => setOpenPopover(null)}
              >
                <FlightLocationAutocomplete
                  query={locationQuery}
                  fieldRole="destination"
                  highlightedIndex={highlightedIdx}
                  selectedValue={destination}
                  placeholder="Buscar ciudad o aeropuerto"
                  onQueryChange={(v) => {
                    setLocationQuery(v);
                    setDestination(v);
                  }}
                  onSelect={(opt) => {
                    setDestination(opt.displayValue);
                    setLocationQuery('');
                    clearValidation();
                    setOpenPopover(null);
                  }}
                />
              </SearchLayerShell>
            </div>
          </div>

          {/* Fechas + Viajeros (divulgación progresiva móvil) */}
          <div className="avia-mobile-disclosure relative z-10 min-w-0" data-open={isMobileExpanded}>
            <div className="avia-mobile-disclosure-inner grid grid-cols-1 gap-2.5">
              {/* Fechas */}
                <div
                  data-popover-owner="dates"
                  className={`relative desk:flex-[0.95] min-w-0 rounded-xl border px-2.5 py-1.5 min-h-[3.5rem] flex flex-col justify-center transition-colors ${validationField === 'dates' && validationError
                    ? 'z-30 bg-[var(--ds-destructive-50)]/40 border-[var(--ds-destructive)]'
                    : openPopover === 'dates'
                      ? 'bg-[var(--ds-white)] border-[var(--ds-primary)] ring-2 ring-[var(--ds-primary)]/15'
                      : 'bg-[var(--ds-surface)]/75 border-transparent hover:bg-[var(--ds-gray-100)]/90'
                    }`}
                >
                  <ValidationTooltip message={validationField === 'dates' ? validationError : null} onDismiss={clearValidation} />
                  <button
                    type="button"
                    onClick={() => setOpenPopover(openPopover === 'dates' ? null : 'dates')}
                    aria-expanded={openPopover === 'dates'}
                    aria-haspopup="dialog"
                    className="w-full text-left cursor-pointer"
                  >
                    <span className="block text-[12px] font-medium text-[var(--ds-gray-800)] leading-[1.3]">Fechas</span>
                    <div className="flex items-center justify-between gap-2 min-h-[1.625rem]">
                      <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--ds-secondary)] avia-tabular truncate">
                        <FundamentalsIcon name="calendar_month" className="w-4 h-4 shrink-0" />
                        <span>{formatDisplayDate(checkIn)}</span>
                      </span>
                      <span aria-hidden="true" className="h-4 w-px bg-[var(--ds-gray-200)]" />
                      <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--ds-secondary)] avia-tabular truncate">
                        <FundamentalsIcon name="calendar_month" className="w-4 h-4 shrink-0" />
                        <span>{formatDisplayDate(checkOut)}</span>
                      </span>
                    </div>
                  </button>
                  <SearchLayerShell
                    open={openPopover === 'dates'}
                    isMobileViewport={isMobileViewport}
                    title="Fechas de estadía"
                    align="left"
                    widthClass="tablet:w-[min(560px,calc(100vw-3rem))] desk:left-auto desk:right-0 desk:w-[580px]"
                    maxHeightClass="tablet:max-h-none tablet:overflow-visible"
                    onClose={() => setOpenPopover(null)}
                  >
                    <TravelDateRangePicker
                      mode="range"
                      startDate={checkIn}
                      endDate={checkOut}
                      startLabel="Entrada"
                      endLabel="Salida"
                      showFareTiers={false}
                      isMobileViewport={isMobileViewport}
                      routeSeed={`${origin}-${destination}`}
                      onChange={(nextIn, nextOut) => {
                        setCheckIn(nextIn);
                        setCheckOut(nextOut);
                        clearValidation();
                      }}
                      onApply={() => setOpenPopover(null)}
                    />
                  </SearchLayerShell>
                </div>

                {/* Viajeros */}
                <div
                  data-popover-owner="guests"
                  className={`relative desk:flex-[0.85] min-w-0 rounded-xl border px-2.5 py-1.5 min-h-[3.5rem] flex items-center transition-colors ${validationField === 'guests' && validationError
                    ? 'z-30 bg-[var(--ds-destructive-50)]/40 border-[var(--ds-destructive)]'
                    : openPopover === 'guests'
                      ? 'bg-[var(--ds-white)] border-[var(--ds-primary)] ring-2 ring-[var(--ds-primary)]/15'
                      : 'bg-[var(--ds-surface)]/75 border-transparent hover:bg-[var(--ds-gray-100)]/90'
                    }`}
                >
                  <ValidationTooltip message={validationField === 'guests' ? validationError : null} align="right" onDismiss={clearValidation} />
                  <button
                    type="button"
                    onClick={handleOpenGuests}
                    aria-expanded={openPopover === 'guests'}
                    aria-haspopup="dialog"
                    className="w-full flex items-center justify-between gap-2 text-left cursor-pointer"
                  >
                    <div className="min-w-0">
                      <span className="block text-[12px] font-medium text-[var(--ds-gray-800)] leading-[1.3]">Viajeros</span>
                      <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--ds-secondary)] avia-tabular truncate">
                        <FundamentalsIcon name="person" className="w-4 h-4 shrink-0" />
                        <span>
                          {totalGuests} {totalGuests === 1 ? 'persona' : 'personas'}, {rooms.length}{' '}
                          {rooms.length === 1 ? 'habitación' : 'habitaciones'}
                        </span>
                      </span>
                    </div>
                    <FundamentalsIcon
                      name="keyboard_arrow_down"
                      className={`w-4 h-4 shrink-0 text-[var(--ds-secondary)] transition-transform duration-200 ${openPopover === 'guests' ? 'rotate-180' : ''}`}
                    />
                  </button>
                  <SearchLayerShell
                    open={openPopover === 'guests'}
                    isMobileViewport={isMobileViewport}
                    title="Viajeros y habitaciones"
                    align="right"
                    widthClass="tablet:w-[372px]"
                    maxHeightClass="tablet:max-h-[480px]"
                    onClose={() => setOpenPopover(null)}
                  >
                    <div className="flex-1 flex flex-col gap-4">
                      {draftRooms.map((room, rIdx) => (
                        <div key={room.id} className="space-y-3 pb-3 border-b border-dashed border-[var(--ds-gray-200)] last:border-b-0 last:pb-0">
                          <div className="flex items-center justify-between">
                            <p className="text-sm font-bold text-[var(--ds-secondary)]">Habitación {rIdx + 1}</p>
                            {draftRooms.length > 1 && (
                              <button
                                type="button"
                                onClick={() => setDraftRooms((p) => p.filter((_, i) => i !== rIdx))}
                                className="min-h-[2.75rem] px-2 text-xs font-medium text-[var(--ds-destructive)] hover:underline cursor-pointer"
                              >
                                Eliminar
                              </button>
                            )}
                          </div>
                          <div className="flex items-center justify-between gap-3">
                            <div>
                              <div className="flex items-center gap-2 text-sm font-medium text-[var(--ds-secondary)]">
                                <Users className="w-4 h-4" aria-hidden="true" />
                                <span>Adultos</span>
                              </div>
                              <p className="text-xs text-[var(--ds-gray-700)]">18 años o más</p>
                            </div>
                            <div className="flex items-center gap-2.5">
                              <button
                                type="button"
                                onClick={() => updateDraftAdults(rIdx, -1)}
                                disabled={room.adults <= 1}
                                aria-label={`Disminuir adultos en habitación ${rIdx + 1}`}
                                className="w-11 h-11 rounded-full bg-[var(--ds-white)] border border-[var(--color-avia-border)] flex items-center justify-center text-[var(--ds-secondary)] disabled:opacity-40 cursor-pointer"
                              >
                                <FundamentalsIcon name="remove" className="w-4 h-4" />
                              </button>
                              <span className="w-5 text-center text-base font-semibold text-[var(--ds-gray-900)] avia-tabular">{room.adults}</span>
                              <button
                                type="button"
                                onClick={() => updateDraftAdults(rIdx, 1)}
                                disabled={draftTotalGuests >= 9}
                                aria-label={`Aumentar adultos en habitación ${rIdx + 1}`}
                                className="w-11 h-11 rounded-full bg-[var(--ds-white)] border border-[var(--color-avia-border)] flex items-center justify-center text-[var(--ds-secondary)] disabled:opacity-40 cursor-pointer"
                              >
                                <FundamentalsIcon name="add" className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                          <div className="flex items-center justify-between gap-3">
                            <div>
                              <div className="flex items-center gap-2 text-sm font-medium text-[var(--ds-secondary)]">
                                <Baby className="w-4 h-4" aria-hidden="true" />
                                <span>Niños</span>
                              </div>
                              <p className="text-xs text-[var(--ds-gray-700)]">De 0 a 17 años</p>
                            </div>
                            <div className="flex items-center gap-2.5">
                              <button
                                type="button"
                                onClick={() => updateDraftChildren(rIdx, -1)}
                                disabled={room.childrenAges.length <= 0}
                                aria-label={`Disminuir niños en habitación ${rIdx + 1}`}
                                className="w-11 h-11 rounded-full bg-[var(--ds-white)] border border-[var(--color-avia-border)] flex items-center justify-center text-[var(--ds-secondary)] disabled:opacity-40 cursor-pointer"
                              >
                                <FundamentalsIcon name="remove" className="w-4 h-4" />
                              </button>
                              <span className="w-5 text-center text-base font-semibold text-[var(--ds-gray-900)] avia-tabular">{room.childrenAges.length}</span>
                              <button
                                type="button"
                                onClick={() => updateDraftChildren(rIdx, 1)}
                                disabled={draftTotalGuests >= 9}
                                aria-label={`Aumentar niños en habitación ${rIdx + 1}`}
                                className="w-11 h-11 rounded-full bg-[var(--ds-white)] border border-[var(--color-avia-border)] flex items-center justify-center text-[var(--ds-secondary)] disabled:opacity-40 cursor-pointer"
                              >
                                <FundamentalsIcon name="add" className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                          {room.childrenAges.map((age, cIdx) => (
                            <div key={`${room.id}-c-${cIdx}`} className="flex items-center justify-between gap-3">
                              <label htmlFor={`${room.id}-age-${cIdx}`} className="text-sm font-medium text-[var(--ds-secondary)]">
                                Edad niño {cIdx + 1}
                              </label>
                              <select
                                id={`${room.id}-age-${cIdx}`}
                                value={age === null ? '' : String(age)}
                                onChange={(e) => {
                                  const v = e.target.value;
                                  if (v !== '') {
                                    setGuestsError(null);
                                    setDraftRooms((prev) =>
                                      prev.map((rm, idx) =>
                                        idx === rIdx
                                          ? { ...rm, childrenAges: rm.childrenAges.map((a, ci) => (ci === cIdx ? Number(v) : a)) }
                                          : rm
                                      )
                                    );
                                  }
                                }}
                                className="min-h-[2.75rem] w-[140px] px-3 rounded-[var(--ds-radius-8)] border border-[var(--color-avia-border)] text-sm bg-[var(--ds-white)] text-[var(--ds-secondary)]"
                              >
                                <option value="">Seleccionar</option>
                                {Array.from({ length: 18 }, (_, n) => (
                                  <option key={n} value={n}>{n} {n === 1 ? 'año' : 'años'}</option>
                                ))}
                              </select>
                            </div>
                          ))}
                        </div>
                      ))}

                      {guestsError && (
                        <div role="alert" className="flex items-center gap-1.5 text-xs font-medium text-[var(--ds-destructive)]">
                          <FundamentalsIcon name="error" className="w-4 h-4 shrink-0" />
                          <span>{guestsError}</span>
                        </div>
                      )}

                      <div className="space-y-2">
                        <div className="flex items-start gap-2 p-2.5 rounded-[var(--ds-radius-8)] bg-[var(--ds-primary-50)] text-[var(--ds-primary)] text-xs leading-[1.45]">
                          <Info className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                          <span><strong>Importante:</strong> ingrese la edad que tendrá el pasajero al momento de viajar.</span>
                        </div>
                        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[var(--ds-radius-8)] bg-[var(--ds-primary-50)] text-[var(--ds-primary)] text-xs font-medium">
                          <Info className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>Máximo 9 pasajeros</span>
                        </div>
                      </div>

                      <div className="sticky bottom-0 bg-[var(--ds-white)] pt-3 pb-4 -mx-5 px-5 tablet:static tablet:mx-0 tablet:px-0 tablet:pb-0 tablet:pt-2 mt-auto flex items-center justify-between gap-3 border-t border-dashed border-[var(--ds-gray-200)]">
                        <Button
                          type="button"
                          variant="secondary"
                          size="sm"
                          onClick={() => {
                            if (draftRooms.length < 4 && draftTotalGuests < 9) {
                              setDraftRooms((p) => [...p, { id: `fh-room-${Date.now()}`, adults: 1, childrenAges: [] }]);
                            }
                          }}
                          disabled={draftRooms.length >= 4 || draftTotalGuests >= 9}
                          className="min-h-[2.75rem] px-4"
                        >
                          Añadir habitación
                        </Button>
                        <Button type="button" variant="primary" size="sm" onClick={handleApplyGuests} className="min-h-[2.75rem] px-6">
                          Aplicar
                        </Button>
                      </div>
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
