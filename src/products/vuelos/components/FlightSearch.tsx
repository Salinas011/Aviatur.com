import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '@aviatur/context/AppContext';
import { Button } from '@shared/components/Button';
import { useScrollLock } from '@shared/utils/useScrollLock';
import { trackClarityEvent } from '@shared/utils/clarity';
import { FundamentalsIcon } from '@shared/components/FundamentalsIcon';
import { InputField } from '@shared/components/InputField';
import { TravelDateRangePicker } from '@shared/components/TravelDateRangePicker';
import { SearchLayerShell } from '@shared/components/SearchLayerShell';
import { ValidationTooltip } from '@shared/components/ValidationTooltip';
import { FlightLocationAutocomplete } from './FlightLocationAutocomplete';
import { PassengersCabinSelector } from './PassengersCabinSelector';
import {
  MultiCitySegments,
  MAX_MULTI_CITY_LEGS,
  type MultiCityLeg,
} from './MultiCitySegments';
import { FlightMoreOptionsModal } from './FlightMoreOptionsModal';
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
import {
  searchFlightLocations,
  isSameFlightCity,
} from '../data/flightLocations';

type PopoverKey = string | null;

const TRIP_TYPE_OPTIONS = [
  { value: 'roundTrip', label: 'Ida y vuelta' },
  { value: 'oneWay', label: 'Solo ida' },
  { value: 'multiCity', label: 'Multidestino' },
] as const;

const SelectionIndicator: React.FC<{ selected: boolean; multiple?: boolean }> = ({
  selected,
  multiple = false,
}) => (
  <span
    aria-hidden="true"
    className={`w-4 h-4 shrink-0 flex items-center justify-center border transition-colors ${multiple ? 'rounded-[4px]' : 'rounded-full'
      } ${selected
        ? 'bg-[var(--ds-primary)] border-[var(--ds-primary)] text-[var(--ds-white)]'
        : 'bg-[var(--ds-white)] border-[var(--ds-gray-400)]'
      }`}
  >
    {selected && <FundamentalsIcon name="check" className="w-2.5 h-2.5" />}
  </span>
);

const getLocalTodayISO = (): string => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const addDaysISO = (baseIso: string, days: number): string => {
  const parts = baseIso.split('-').map(Number);
  const dt =
    parts.length === 3
      ? new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]))
      : new Date();
  dt.setUTCDate(dt.getUTCDate() + days);
  return dt.toISOString().slice(0, 10);
};

let hasInteractedFlightSearch = false;

interface FlightSearchProps {
  embedded?: boolean;
}

export const FlightSearch: React.FC<FlightSearchProps> = ({ embedded = false }) => {
  const { activeVertical, sessionFlightSearch, performSearch } = useApp();

  const [tripType, setTripType] = useState<'roundTrip' | 'oneWay' | 'multiCity'>(
    () => sessionFlightSearch?.tripType ?? 'roundTrip'
  );
  const [origin, setOrigin] = useState(() => sessionFlightSearch?.origin || 'Bogotá (BOG)');
  const [destination, setDestination] = useState(() => sessionFlightSearch?.destination ?? '');
  const [multiLegs, setMultiLegs] = useState<MultiCityLeg[]>(() => [
    {
      id: 'leg-1',
      origin: sessionFlightSearch?.origin || 'Bogotá (BOG)',
      destination:
        sessionFlightSearch?.tripType === 'multiCity'
          ? sessionFlightSearch.destination.split(' · ')[0] || ''
          : sessionFlightSearch?.destination ?? '',
      date: sessionFlightSearch?.departureDate || addDaysISO(getLocalTodayISO(), 3),
    },
    {
      id: 'leg-2',
      origin:
        sessionFlightSearch?.tripType === 'multiCity'
          ? sessionFlightSearch.destination.split(' · ')[0] || ''
          : '',
      destination:
        sessionFlightSearch?.tripType === 'multiCity'
          ? sessionFlightSearch.destination.split(' · ')[1] || 'Bogotá (BOG)'
          : 'Bogotá (BOG)',
      date: sessionFlightSearch?.returnDate || addDaysISO(getLocalTodayISO(), 7),
    },
  ]);
  const [departureDate, setDepartureDate] = useState(
    () => sessionFlightSearch?.departureDate || addDaysISO(getLocalTodayISO(), 3)
  );
  const [returnDate, setReturnDate] = useState(
    () => sessionFlightSearch?.returnDate || addDaysISO(getLocalTodayISO(), 6)
  );
  const [adults, setAdults] = useState(
    () => sessionFlightSearch?.adults ?? Math.max(1, sessionFlightSearch?.passengersCount ?? 1)
  );
  const [children, setChildren] = useState(() => sessionFlightSearch?.children ?? 0);
  const [infants, setInfants] = useState(() => sessionFlightSearch?.infants ?? 0);
  const [cabinClass, setCabinClass] = useState<string>(
    () => sessionFlightSearch?.cabinClass || 'Económica'
  );
  const [stopsFilter, setStopsFilter] = useState(
    () => sessionFlightSearch?.stopsFilter || 'Escalas'
  );
  const [baggageFilter, setBaggageFilter] = useState(
    () => sessionFlightSearch?.baggageFilter || 'Equipaje'
  );
  const [airlineFilter, setAirlineFilter] = useState(
    () => sessionFlightSearch?.airlineFilter || 'Preferencia aerolínea'
  );
  const [departureTimePref, setDepartureTimePref] = useState(
    () => sessionFlightSearch?.departureTimePref || 'Sin preferencia'
  );
  const [returnTimePref, setReturnTimePref] = useState(
    () => sessionFlightSearch?.returnTimePref || 'Sin preferencia'
  );
  const [negotiatedFares, setNegotiatedFares] = useState(
    () => sessionFlightSearch?.negotiatedFares ?? false
  );
  const [withoutTaxes, setWithoutTaxes] = useState(
    () => sessionFlightSearch?.withoutTaxes ?? false
  );
  const [swapRotated, setSwapRotated] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [validationField, setValidationField] = useState<
    null | 'origin' | 'destination' | 'dates' | 'passengers' | 'multiCity'
  >(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [openPopover, setOpenPopover] = useState<PopoverKey>(null);
  const [showMoreOptions, setShowMoreOptions] = useState(false);
  const [airlineQuery, setAirlineQuery] = useState('');
  const [locationQuery, setLocationQuery] = useState('');
  const [highlightedOptionIdx, setHighlightedOptionIdx] = useState(-1);
  const [isMobileViewport, setIsMobileViewport] = useState(false);
  const [isMobileExpanded, setIsMobileExpanded] = useState(() => hasInteractedFlightSearch);
  const initialSessionFlightRef = useRef(sessionFlightSearch);
  const containerRef = useRef<HTMLFormElement>(null);
  const originInputRef = useRef<HTMLInputElement>(null);
  const destInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 950px)');
    const syncViewport = () => setIsMobileViewport(mq.matches);
    syncViewport();
    mq.addEventListener('change', syncViewport);
    return () => mq.removeEventListener('change', syncViewport);
  }, []);

  const isSheetPopoverOpen =
    openPopover === 'origin' ||
    openPopover === 'destination' ||
    openPopover === 'dates' ||
    openPopover === 'passengers' ||
    openPopover === 'moreOptions' ||
    Boolean(openPopover?.startsWith('leg-'));

  useScrollLock(isMobileViewport && isSheetPopoverOpen);

  useEffect(() => {
    if (!openPopover) return;
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Element | null;
      if (target?.closest('[data-search-portal="true"]')) return;
      if (target?.closest(`[data-popover-owner="${openPopover}"]`)) return;
      setOpenPopover(null);
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenPopover(null);
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleEscape);
    };
  }, [openPopover]);

  const totalPassengers = adults + children + infants;

  const formatShortDate = (iso: string) => {
    if (!iso) return 'Seleccionar';
    const [y, m, d] = iso.split('-').map(Number);
    const months = [
      'Ene.',
      'Feb.',
      'Mar.',
      'Abr.',
      'May.',
      'Jun.',
      'Jul.',
      'Ago.',
      'Sep.',
      'Oct.',
      'Nov.',
      'Dic.',
    ];
    return `${d} ${months[(m - 1) % 12]} ${String(y).slice(2)}`;
  };

  const handleLocationKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement>,
    field: 'origin' | 'destination'
  ) => {
    const { destinations, airports } = searchFlightLocations(locationQuery);
    const items = [...destinations, ...airports];
    if (items.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setOpenPopover(field);
      setHighlightedOptionIdx((prev) => (prev < 0 ? 0 : (prev + 1) % items.length));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setOpenPopover(field);
      setHighlightedOptionIdx((prev) => (prev <= 0 ? items.length - 1 : prev - 1));
    } else if (e.key === 'Enter' && openPopover === field) {
      e.preventDefault();
      const chosen = items[highlightedOptionIdx >= 0 ? highlightedOptionIdx : 0];
      if (chosen) {
        if (field === 'origin') setOrigin(chosen.displayValue);
        else setDestination(chosen.displayValue);
        setLocationQuery('');
        setValidationError(null);
        setOpenPopover(null);
      }
    }
  };

  const handleSwap = (e: React.MouseEvent) => {
    e.stopPropagation();
    const temp = origin;
    setOrigin(destination);
    setDestination(temp);
    setSwapRotated((prev) => !prev);
    trackClarityEvent('home_flight_swap_route');
  };

  const clearValidation = React.useCallback(() => {
    setValidationError(null);
    setValidationField(null);
  }, []);

  const showFieldValidation = (
    field: 'origin' | 'destination' | 'dates' | 'passengers' | 'multiCity',
    message: string
  ) => {
    setValidationField(field);
    setValidationError(message);
    setOpenPopover(null);
    trackClarityEvent('home_flight_search_validation_error');
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setValidationError(null);
    setValidationField(null);

    const todayIso = getLocalTodayISO();

    if (tripType === 'multiCity' && activeVertical !== 'Autos') {
      for (let i = 0; i < multiLegs.length; i += 1) {
        const leg = multiLegs[i];
        if (!leg.origin.trim()) {
          showFieldValidation('multiCity', `Por favor, indique la ciudad de salida del vuelo ${i + 1}.`);
          return;
        }
        const legOriginMatches = searchFlightLocations(leg.origin);
        if (legOriginMatches.destinations.length === 0 && legOriginMatches.airports.length === 0) {
          showFieldValidation('multiCity', `Seleccione una ciudad o aeropuerto de salida válido para el vuelo ${i + 1}.`);
          return;
        }
        if (!leg.destination.trim()) {
          showFieldValidation('multiCity', `Por favor, indique el destino del vuelo ${i + 1}.`);
          return;
        }
        const legDestMatches = searchFlightLocations(leg.destination);
        if (legDestMatches.destinations.length === 0 && legDestMatches.airports.length === 0) {
          showFieldValidation('multiCity', `Seleccione un destino válido de la lista para el vuelo ${i + 1}.`);
          return;
        }
        if (isSameFlightCity(leg.origin, leg.destination)) {
          showFieldValidation('multiCity', `El origen y destino del vuelo ${i + 1} no pueden ser de la misma ciudad.`);
          return;
        }
        if (!leg.date) {
          showFieldValidation('multiCity', `Por favor, seleccione la fecha del vuelo ${i + 1}.`);
          return;
        }
        if (leg.date < todayIso) {
          showFieldValidation('multiCity', `La fecha del vuelo ${i + 1} no puede ser anterior a hoy.`);
          return;
        }
        if (i > 0 && multiLegs[i - 1].date && leg.date < multiLegs[i - 1].date) {
          showFieldValidation('multiCity', `La fecha del vuelo ${i + 1} no puede ser anterior al vuelo ${i}.`);
          return;
        }
      }

      if (infants > adults) {
        showFieldValidation('passengers', 'Debe viajar al menos un adulto por cada bebé en brazos.');
        return;
      }

      setOpenPopover(null);
      setIsSubmitting(true);
      trackClarityEvent('home_flight_search_submit');

      window.setTimeout(() => {
        setIsSubmitting(false);
        performSearch({
          vertical: activeVertical,
          tripType: 'multiCity',
          origin: multiLegs[0].origin.trim(),
          destination: multiLegs.map((l) => l.destination.trim()).join(' · '),
          departureDate: multiLegs[0].date,
          returnDate: multiLegs[multiLegs.length - 1].date,
          passengersCount: totalPassengers,
          adults,
          children,
          infants,
          cabinClass,
          stopsFilter: stopsFilter !== 'Escalas' ? stopsFilter : undefined,
          baggageFilter: baggageFilter !== 'Equipaje' ? baggageFilter : undefined,
          airlineFilter: airlineFilter !== 'Preferencia aerolínea' ? airlineFilter : undefined,
          departureTimePref:
            multiLegs[0]?.timePref && multiLegs[0].timePref !== 'Sin preferencia'
              ? multiLegs[0].timePref
              : undefined,
          returnTimePref: undefined,
          negotiatedFares: negotiatedFares || undefined,
          withoutTaxes: withoutTaxes || undefined,
        });
      }, 180);
      return;
    }

    if (!origin.trim()) {
      showFieldValidation('origin', 'Por favor, indique su ciudad o aeropuerto de salida.');
      return;
    }

    const originMatches = searchFlightLocations(origin);
    if (originMatches.destinations.length === 0 && originMatches.airports.length === 0) {
      showFieldValidation('origin', 'Seleccione una ciudad o aeropuerto de origen válido de la lista.');
      return;
    }

    if (!destination.trim()) {
      showFieldValidation('destination', 'Por favor, indique a dónde desea viajar antes de buscar.');
      return;
    }

    const destMatches = searchFlightLocations(destination);
    if (destMatches.destinations.length === 0 && destMatches.airports.length === 0) {
      showFieldValidation('destination', 'Seleccione una ciudad o aeropuerto de destino válido de la lista.');
      return;
    }

    if (isSameFlightCity(origin, destination)) {
      showFieldValidation('destination', 'Origen y destino no pueden ser de la misma ciudad.');
      return;
    }

    if (!departureDate) {
      showFieldValidation('dates', 'Por favor, seleccione su fecha de ida.');
      return;
    }

    if (departureDate < todayIso) {
      showFieldValidation('dates', 'La fecha de ida no puede ser anterior a hoy.');
      return;
    }

    if (tripType === 'roundTrip' && !returnDate) {
      showFieldValidation('dates', 'Por favor, seleccione su fecha de regreso.');
      return;
    }

    if (tripType === 'roundTrip' && returnDate && departureDate && returnDate < departureDate) {
      showFieldValidation('dates', 'La fecha de regreso no puede ser anterior a la fecha de ida.');
      return;
    }

    if (infants > adults) {
      showFieldValidation('passengers', 'Debe viajar al menos un adulto por cada bebé en brazos.');
      return;
    }

    setOpenPopover(null);
    setIsSubmitting(true);
    trackClarityEvent('home_flight_search_submit');

    window.setTimeout(() => {
      setIsSubmitting(false);
      performSearch({
        vertical: activeVertical,
        tripType,
        origin: origin.trim(),
        destination: destination.trim(),
        departureDate,
        returnDate: tripType === 'oneWay' ? '' : returnDate,
        passengersCount: totalPassengers,
        adults,
        children,
        infants,
        cabinClass,
        stopsFilter: stopsFilter !== 'Escalas' ? stopsFilter : undefined,
        baggageFilter: baggageFilter !== 'Equipaje' ? baggageFilter : undefined,
        airlineFilter: airlineFilter !== 'Preferencia aerolínea' ? airlineFilter : undefined,
        departureTimePref: departureTimePref !== 'Sin preferencia' ? departureTimePref : undefined,
        returnTimePref: returnTimePref !== 'Sin preferencia' ? returnTimePref : undefined,
        negotiatedFares: negotiatedFares || undefined,
        withoutTaxes: withoutTaxes || undefined,
      });
    }, 180);
  };

  const formatCompactDate = (iso: string) => formatShortDate(iso).replace(/\.\s*\d{2}$/, '');

  const ctaLabel =
    activeVertical === 'Paquetes'
      ? 'Buscar paquetes'
      : activeVertical === 'Autos'
        ? 'Buscar vehículos'
        : 'Buscar vuelos';

  const originOpen = openPopover === 'origin';
  const destOpen = openPopover === 'destination';
  const datesOpen = openPopover === 'dates';
  const paxOpen = openPopover === 'passengers';
  const originHasError = Boolean(validationField === 'origin' && validationError);
  const destHasError = Boolean(validationField === 'destination' && validationError);
  const datesHasError = Boolean(validationField === 'dates' && validationError);
  const paxHasError = Boolean(validationField === 'passengers' && validationError);
  // En Mobile (<= 720px), divulgación progresiva estilo Avianca:
  // inicia solo con Origen + Destino + CTA, y despliega Fechas/Pasajeros/Filtros al elegir destino o Multidestino.
  const handleUpdateMultiLeg = (idx: number, patch: Partial<MultiCityLeg>) => {
    setValidationError(null);
    setMultiLegs((prev) => {
      const next = prev.map((leg, i) => (i === idx ? { ...leg, ...patch } : leg));
      // Encadenar automáticamente el origen del Tramo 2 con el destino del Tramo 1 si aún está vacío
      if (idx === 0 && patch.destination !== undefined && next[1] && !next[1].origin.trim()) {
        next[1] = { ...next[1], origin: patch.destination };
      }
      return next;
    });
  };

  const handleSwapMultiLeg = (idx: number) => {
    setMultiLegs((prev) =>
      prev.map((leg, i) =>
        i === idx ? { ...leg, origin: leg.destination, destination: leg.origin } : leg
      )
    );
  };

  const handleAddMultiLeg = () => {
    setMultiLegs((prev) => {
      if (prev.length >= MAX_MULTI_CITY_LEGS) return prev;
      const last = prev[prev.length - 1];
      const nextDate = last?.date ? addDaysISO(last.date, 3) : addDaysISO(getLocalTodayISO(), 10);
      return [
        ...prev,
        {
          id: `leg-${prev.length + 1}-${Date.now()}`,
          origin: last?.destination || '',
          destination: '',
          date: nextDate,
        },
      ];
    });
  };

  const handleRemoveMultiLeg = (idx: number) => {
    setMultiLegs((prev) => (prev.length <= 2 ? prev : prev.filter((_, i) => i !== idx)));
    setOpenPopover(null);
  };

  useEffect(() => {
    if (
      openPopover === 'origin' ||
      openPopover === 'destination' ||
      openPopover?.startsWith('leg-') ||
      tripType === 'multiCity' ||
      isSubmitting ||
      sessionFlightSearch !== initialSessionFlightRef.current
    ) {
      hasInteractedFlightSearch = true;
      setIsMobileExpanded(true);
    }
  }, [openPopover, tripType, isSubmitting, sessionFlightSearch]);

  const showMobileFields = isMobileExpanded;

  const passengersPopoverContent = (
    <SearchLayerShell
      open={openPopover === 'passengers'}
      isMobileViewport={isMobileViewport}
      title="¿Quiénes viajan?"
      align={tripType === 'multiCity' ? 'left' : 'right'}
      widthClass="tablet:w-[360px]"
      maxHeightClass="tablet:max-h-[540px]"
      onClose={() => setOpenPopover(null)}
    >
      <PassengersCabinSelector
        adults={adults}
        childrenCount={children}
        infants={infants}
        cabinClass={cabinClass}
        showCabin
        isMobileViewport={isMobileViewport}
        onChangeAdults={setAdults}
        onChangeChildren={setChildren}
        onChangeInfants={setInfants}
        onChangeCabin={setCabinClass}
        onApply={() => {
          trackClarityEvent('home_flight_passengers_apply');
          setOpenPopover(null);
        }}
      />
    </SearchLayerShell>
  );

  const passengersField = (
    <div
      data-popover-owner="passengers"
      className={`group relative w-full min-w-0 min-h-[3.5rem] tablet:h-[3.5rem] rounded-xl border transition-colors flex items-center ${paxHasError
        ? 'z-30 bg-[var(--ds-destructive-50)]/40 border-[var(--ds-destructive)]'
        : paxOpen
          ? 'bg-[var(--ds-white)] border-[var(--ds-primary)] ring-2 ring-[var(--ds-primary)]/15'
          : 'bg-[var(--ds-surface)]/75 border-transparent hover:bg-[var(--ds-gray-100)]/90'
        }`}
    >
      <ValidationTooltip message={paxHasError ? validationError : null} align="right" onDismiss={clearValidation} />
      <button
        type="button"
        aria-expanded={paxOpen}
        aria-haspopup="dialog"
        aria-label={`Pasajeros y clase: ${totalPassengers} ${totalPassengers === 1 ? 'pasajero' : 'pasajeros'}, ${cabinClass}`}
        onClick={() => setOpenPopover(paxOpen ? null : 'passengers')}
        className="w-full h-full px-2.5 desk:px-2 wide:px-2.5 py-1.5 flex items-center gap-2 desk:gap-1.5 text-left cursor-pointer"
      >
        <FundamentalsIcon
          name="person"
          className="w-5 h-5 desk:w-4 desk:h-4 wide:w-5 wide:h-5 shrink-0 text-[var(--ds-secondary)] transition-colors"
        />
        <div className="flex-1 min-w-0 flex flex-col justify-center">
          <span
            className={`block text-[12px] font-medium leading-[1.3] truncate whitespace-nowrap transition-colors ${paxOpen ? 'text-[var(--ds-secondary)]' : 'text-[var(--ds-gray-800)]'}`}
          >
            Pasajeros y clase
          </span>
          <span className="block text-sm font-normal leading-[2rem] tablet:leading-[1.625rem] text-[var(--ds-secondary)] truncate avia-tabular">
            {totalPassengers} {totalPassengers === 1 ? 'pasajero' : 'pasajeros'} · {cabinClass}
          </span>
        </div>
        <FundamentalsIcon
          name="keyboard_arrow_down"
          className={`w-4 h-4 shrink-0 text-[var(--ds-secondary)] transition-transform duration-200 ${paxOpen ? 'rotate-180' : ''}`}
        />
      </button>

      {passengersPopoverContent}
    </div>
  );

  return (
    <div
      className={
        embedded
          ? 'relative z-20'
          : 'w-full max-w-[1280px] mx-auto px-4 tablet:px-8 relative z-20'
      }
    >
      <form
        ref={containerRef}
        onSubmit={handleSearch}
        autoComplete="off"
        noValidate
        className={
          embedded
            ? 'p-4 desk:p-4 wide:px-5 wide:py-4 space-y-3 tablet:space-y-2.5'
            : 'bg-[var(--ds-white)] rounded-2xl border border-[var(--ds-gray-200)] shadow-[var(--ds-shadow-lg)] p-4 desk:p-4 wide:px-5 wide:py-4 space-y-3 tablet:space-y-2.5'
        }
      >
        {/* Row 1: Compact Pill Dropdowns (>= 44px touch targets on Mobile) */}
        {activeVertical === 'Autos' ? (
          <div className="py-1 text-xs font-semibold text-[var(--ds-secondary)]">
            Alquile su vehículo en aeropuertos y ciudades principales con cobertura clara
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              {/* Trip Type Pill Dropdown */}
              <div data-popover-owner="tripType" className="relative">
                <button
                  type="button"
                  aria-expanded={openPopover === 'tripType'}
                  aria-haspopup="listbox"
                  aria-label={`Tipo de trayecto: ${TRIP_TYPE_OPTIONS.find((opt) => opt.value === tripType)?.label ?? 'Ida y vuelta'
                    }`}
                  onClick={() =>
                    setOpenPopover((prev) => (prev === 'tripType' ? null : 'tripType'))
                  }
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 min-h-[2.75rem] tablet:min-h-[2.25rem] text-sm font-medium border transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--ds-primary)] focus-visible:outline-offset-2 ${openPopover === 'tripType'
                    ? 'bg-[var(--ds-primary-25)] border-[var(--ds-primary)] text-[var(--ds-primary)]'
                    : 'bg-[var(--ds-surface)] border-transparent text-[var(--ds-secondary)] hover:bg-[var(--ds-gray-100)]'
                    }`}
                >
                  <FundamentalsIcon name="compare_arrows" className="w-4 h-4 shrink-0" />
                  <span>
                    {TRIP_TYPE_OPTIONS.find((opt) => opt.value === tripType)?.label ?? 'Ida y vuelta'}
                  </span>
                  <FundamentalsIcon
                    name="keyboard_arrow_down"
                    className={`w-4 h-4 shrink-0 transition-transform duration-200 ${openPopover === 'tripType' ? 'rotate-180' : ''
                      }`}
                  />
                </button>

                {openPopover === 'tripType' && (
                  <div
                    role="listbox"
                    aria-label="Seleccionar tipo de trayecto"
                    className="absolute left-0 top-[calc(100%+0.375rem)] z-50 min-w-[205px] rounded-xl border border-[var(--ds-gray-200)] bg-[var(--ds-white)] p-1.5 space-y-1 shadow-[var(--ds-shadow-lg)] animate-dropdown-in"
                  >
                    {TRIP_TYPE_OPTIONS.map((opt) => {
                      const active = tripType === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          role="option"
                          aria-selected={active}
                          onClick={() => {
                            setTripType(opt.value);
                            trackClarityEvent(`home_trip_type_${opt.value}`);
                            setOpenPopover(null);
                          }}
                          className={`w-full flex items-center justify-between gap-3 px-3 min-h-[2.75rem] tablet:min-h-[2.375rem] rounded-lg text-sm transition-colors cursor-pointer ${active
                            ? 'bg-[var(--ds-primary-25)] text-[var(--ds-primary)] font-semibold'
                            : 'text-[var(--ds-secondary)] font-normal hover:bg-[var(--ds-surface)]'
                            }`}
                        >
                          <span>{opt.label}</span>
                          <SelectionIndicator selected={active} />
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* En Multidestino, Pasajeros y clase va como pill junto a Multidestino para no saturar la fila de acciones */}
              {tripType === 'multiCity' && (
                <div data-popover-owner="passengers" className="relative">
                  <button
                    type="button"
                    aria-expanded={paxOpen}
                    aria-haspopup="dialog"
                    aria-label={`Pasajeros y clase: ${totalPassengers} ${totalPassengers === 1 ? 'pasajero' : 'pasajeros'}, ${cabinClass}`}
                    onClick={() => setOpenPopover(paxOpen ? null : 'passengers')}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3.5 min-h-[2.75rem] tablet:min-h-[2.25rem] text-sm font-medium border transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--ds-primary)] focus-visible:outline-offset-2 ${paxOpen
                      ? 'bg-[var(--ds-primary-25)] border-[var(--ds-primary)] text-[var(--ds-primary)]'
                      : 'bg-[var(--ds-surface)] border-transparent text-[var(--ds-secondary)] hover:bg-[var(--ds-gray-100)]'
                      }`}
                  >
                    <FundamentalsIcon name="person" className="w-4 h-4 shrink-0" />
                    <span className="avia-tabular">
                      {totalPassengers} {totalPassengers === 1 ? 'pasajero' : 'pasajeros'} · {cabinClass}
                    </span>
                    <FundamentalsIcon
                      name="keyboard_arrow_down"
                      className={`w-4 h-4 shrink-0 transition-transform duration-200 ${paxOpen ? 'rotate-180' : ''}`}
                    />
                  </button>

                  {passengersPopoverContent}
                  <ValidationTooltip message={paxHasError ? validationError : null} align="left" onDismiss={clearValidation} />
                </div>
              )}

            </div>

            {activeVertical === 'Paquetes' && (
              <span className="text-xs font-semibold text-[var(--ds-primary)] bg-[var(--ds-primary-50)] px-3 py-1.5 rounded-full">
                Vuelo + hotel con tarifa combinada
              </span>
            )}
          </div>
        )}

        {/* Row 2: En Multidestino renderiza tramos apilados; en Ida y vuelta / Solo ida mantiene la fila estándar */}
        {tripType === 'multiCity' && activeVertical !== 'Autos' ? (
          <div className="relative">
            <MultiCitySegments
              legs={multiLegs}
              openPopover={openPopover}
              setOpenPopover={setOpenPopover}
              locationQuery={locationQuery}
              setLocationQuery={setLocationQuery}
              highlightedOptionIdx={highlightedOptionIdx}
              setHighlightedOptionIdx={setHighlightedOptionIdx}
              isMobileViewport={isMobileViewport}
              isSubmitting={isSubmitting}
              ctaLabel={ctaLabel}
              minBaseDate={getLocalTodayISO()}
              formatShortDate={formatShortDate}
              onUpdateLeg={handleUpdateMultiLeg}
              onSwapLeg={handleSwapMultiLeg}
              onAddLeg={handleAddMultiLeg}
              onRemoveLeg={handleRemoveMultiLeg}
            />
            <ValidationTooltip
              message={validationField === 'multiCity' ? validationError : null}
              align="left"
              onDismiss={clearValidation}
            />
          </div>
        ) : (
          <div key="single-route-row" className="avia-flight-form-row relative z-20 animate-panel-switch">
            {/* Origin + Swap + Destination */}
            <div className="avia-flight-route-pair relative grid grid-cols-1 tablet:grid-cols-2 gap-2.5 tablet:gap-1.5">
              {/* Origin (Whole box clickable + Clear button visible en hover/foco en desktop) */}
              <div
                data-popover-owner="origin"
                onClick={() => {
                  if (openPopover !== 'origin') {
                    setLocationQuery(isMobileViewport ? origin : '');
                    setHighlightedOptionIdx(-1);
                  }
                  setOpenPopover('origin');
                  if (!isMobileViewport) {
                    originInputRef.current?.focus();
                  }
                }}
                className={`group relative rounded-xl border px-3 pr-14 tablet:pl-2.5 tablet:pr-5 desk:pl-2 desk:pr-4 wide:pl-2.5 wide:pr-5 py-2 tablet:py-1.5 transition-colors flex items-center gap-2.5 tablet:gap-2 desk:gap-1.5 min-h-[3.5rem] tablet:h-[3.5rem] cursor-text ${originHasError
                  ? 'z-30 bg-[var(--ds-destructive-50)]/40 border-[var(--ds-destructive)]'
                  : originOpen
                    ? 'z-30 bg-[var(--ds-white)] border-[var(--ds-primary)] ring-2 ring-[var(--ds-primary)]/15'
                    : 'bg-[var(--ds-surface)]/75 border-transparent hover:bg-[var(--ds-gray-100)]/90'
                  }`}
              >
                <ValidationTooltip message={originHasError ? validationError : null} align="left" onDismiss={clearValidation} />
                <InputField
                  variant="search"
                  inputRef={originInputRef}
                  id="flight-origin-input"
                  type="text"
                  label="Origen"
                  readOnly={isMobileViewport}
                  isActive={originOpen}
                  aria-label="Ciudad o aeropuerto de origen"
                  aria-expanded={openPopover === 'origin'}
                  value={origin}
                  onFocus={(e) => {
                    if (openPopover !== 'origin') {
                      setLocationQuery(isMobileViewport ? origin : '');
                      setHighlightedOptionIdx(-1);
                    }
                    setOpenPopover('origin');
                    e.currentTarget.select();
                  }}
                  onChange={(e) => {
                    const val = e.target.value;
                    setOrigin(val);
                    setLocationQuery(val);
                    setHighlightedOptionIdx(-1);
                    setValidationError(null);
                    setOpenPopover('origin');
                  }}
                  onKeyDown={(e) => handleLocationKeyDown(e, 'origin')}
                  onClear={() => {
                    setOrigin('');
                    setLocationQuery('');
                    setHighlightedOptionIdx(-1);
                    setOpenPopover('origin');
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
                  open={openPopover === 'origin'}
                  isMobileViewport={isMobileViewport}
                  title="Seleccionar origen"
                  align="left"
                  widthClass="tablet:w-[400px]"
                  maxHeightClass="tablet:max-h-[460px]"
                  onClose={() => setOpenPopover(null)}
                >
                  <FlightLocationAutocomplete
                    query={locationQuery}
                    selectedValue={origin}
                    excludeValue={destination}
                    placeholder="Busque ciudad o país..."
                    fieldRole="origin"
                    highlightedIndex={highlightedOptionIdx}
                    onHighlightIndex={setHighlightedOptionIdx}
                    onQueryChange={(val) => {
                      setOrigin(val);
                      setLocationQuery(val);
                      setHighlightedOptionIdx(-1);
                      setValidationError(null);
                    }}
                    onClear={() => {
                      setOrigin('');
                      setLocationQuery('');
                      setHighlightedOptionIdx(-1);
                    }}
                    onSelect={(opt) => {
                      setOrigin(opt.displayValue);
                      setLocationQuery('');
                      setValidationError(null);
                      setOpenPopover(null);
                      trackClarityEvent('home_flight_origin_select');
                    }}
                  />
                </SearchLayerShell>
              </div>

              {/* Swap Button (>= 44x44px sobre divisor derecho en móvil; centrado encima de ambas cajas en tablet+) */}
              <button
                type="button"
                onClick={handleSwap}
                aria-label="Intercambiar ciudad de origen y destino"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 tablet:right-auto tablet:left-1/2 tablet:-translate-x-1/2 w-11 h-11 tablet:w-8 tablet:h-8 desk:w-7 desk:h-7 rounded-full bg-[var(--ds-white)] border border-[var(--color-avia-border)] shadow-xs flex items-center justify-center text-[var(--ds-secondary)] hover:border-[var(--ds-primary)] hover:text-[var(--ds-primary)] active:scale-95 transition-all cursor-pointer z-40"
                title="Intercambiar origen y destino"
              >
                <FundamentalsIcon
                  name="compare_arrows"
                  className={`w-4 h-4 transition-transform duration-300 ${swapRotated ? 'rotate-[270deg] tablet:rotate-180' : 'rotate-90 tablet:rotate-0'
                    }`}
                />
              </button>

              {/* Destination (Whole box clickable + Clear button) */}
              <div
                data-popover-owner="destination"
                onClick={() => {
                  if (openPopover !== 'destination') {
                    setLocationQuery(isMobileViewport ? destination : '');
                    setHighlightedOptionIdx(-1);
                  }
                  setOpenPopover('destination');
                  destInputRef.current?.focus();
                }}
                className={`group relative rounded-xl border px-3 pr-14 tablet:px-2.5 desk:px-2 wide:px-2.5 tablet:pl-5 desk:pl-4 py-2 tablet:py-1.5 transition-colors flex items-center gap-2.5 tablet:gap-2 desk:gap-1.5 min-h-[3.5rem] tablet:h-[3.5rem] cursor-text ${destHasError
                  ? 'z-30 bg-[var(--ds-destructive-50)]/40 border-[var(--ds-destructive)]'
                  : destOpen
                    ? 'z-30 bg-[var(--ds-white)] border-[var(--ds-primary)] ring-2 ring-[var(--ds-primary)]/15'
                    : 'bg-[var(--ds-surface)]/75 border-transparent hover:bg-[var(--ds-gray-100)]/90'
                  }`}
              >
                <ValidationTooltip message={destHasError ? validationError : null} onDismiss={clearValidation} />
                <InputField
                  variant="search"
                  inputRef={destInputRef}
                  id="flight-dest-input"
                  type="text"
                  label="Destino"
                  readOnly={isMobileViewport}
                  state={destHasError ? 'error' : 'default'}
                  isActive={destOpen}
                  aria-label="Ciudad o aeropuerto de destino"
                  aria-expanded={openPopover === 'destination'}
                  value={destination}
                  onFocus={(e) => {
                    if (openPopover !== 'destination') {
                      setLocationQuery(isMobileViewport ? destination : '');
                      setHighlightedOptionIdx(-1);
                    }
                    setOpenPopover('destination');
                    if (!isMobileViewport) {
                      e.currentTarget.select();
                    }
                  }}
                  onChange={(e) => {
                    const val = e.target.value;
                    setDestination(val);
                    setLocationQuery(val);
                    setHighlightedOptionIdx(-1);
                    setValidationError(null);
                    setOpenPopover('destination');
                  }}
                  onKeyDown={(e) => handleLocationKeyDown(e, 'destination')}
                  onClear={() => {
                    setDestination('');
                    setLocationQuery('');
                    setHighlightedOptionIdx(-1);
                    setOpenPopover('destination');
                  }}
                  clearButtonClassName="hidden desk:flex desk:w-0 desk:h-6 desk:overflow-hidden desk:opacity-0 desk:group-hover:w-6 desk:group-hover:opacity-100 desk:group-focus-within:w-6 desk:group-focus-within:opacity-100 focus-visible:w-6 focus-visible:opacity-100 -mr-1 rounded-full items-center justify-center text-[var(--ds-gray-700)] hover:bg-[var(--ds-surface)] hover:text-[var(--ds-secondary)] transition-all cursor-pointer shrink-0"
                  placeholder="¿A dónde desea viajar?"
                  leftIcon={
                    <FundamentalsIcon
                      name="flight"
                      className={`w-5 h-5 desk:w-4 desk:h-4 wide:w-5 wide:h-5 shrink-0 transition-colors ${destHasError
                        ? 'text-[var(--ds-destructive)]'
                        : 'text-[var(--ds-secondary)]'
                        }`}
                    />
                  }
                />

                <SearchLayerShell
                  open={openPopover === 'destination'}
                  isMobileViewport={isMobileViewport}
                  title="Seleccionar destino"
                  align="right"
                  widthClass="tablet:w-[400px]"
                  maxHeightClass="tablet:max-h-[460px]"
                  onClose={() => setOpenPopover(null)}
                >
                  <FlightLocationAutocomplete
                    query={locationQuery}
                    selectedValue={destination}
                    excludeValue={origin}
                    placeholder="¿A dónde desea viajar? (ej. Madrid, Cancún)"
                    fieldRole="destination"
                    highlightedIndex={highlightedOptionIdx}
                    onHighlightIndex={setHighlightedOptionIdx}
                    onQueryChange={(val) => {
                      setDestination(val);
                      setLocationQuery(val);
                      setHighlightedOptionIdx(-1);
                      setValidationError(null);
                    }}
                    onClear={() => {
                      setDestination('');
                      setLocationQuery('');
                      setHighlightedOptionIdx(-1);
                    }}
                    onSelect={(opt) => {
                      setDestination(opt.displayValue);
                      setLocationQuery('');
                      setValidationError(null);
                      setOpenPopover(null);
                      trackClarityEvent('home_flight_dest_select');
                    }}
                  />
                </SearchLayerShell>
              </div>
            </div>

            {/* Divulgación progresiva animada en Mobile para Fechas y Pasajeros (transparente en Tablet/Desk vía display:contents) */}
            <div className="avia-mobile-disclosure relative z-10" data-open={showMobileFields}>
              <div className="avia-mobile-disclosure-inner grid grid-cols-1 gap-2.5">
                {/* Dates */}
                <div
                  data-popover-owner="dates"
                  className={`group relative w-full min-w-0 min-h-[3.5rem] tablet:h-[3.5rem] rounded-xl border px-2.5 desk:px-2 wide:px-2.5 py-1.5 flex flex-col justify-center transition-colors ${datesHasError
                    ? 'z-30 bg-[var(--ds-destructive-50)]/40 border-[var(--ds-destructive)]'
                    : datesOpen
                      ? 'bg-[var(--ds-white)] border-[var(--ds-primary)] ring-2 ring-[var(--ds-primary)]/15'
                      : 'bg-[var(--ds-surface)]/75 border-transparent hover:bg-[var(--ds-gray-100)]/90'
                    }`}
                >
                  <ValidationTooltip message={datesHasError ? validationError : null} onDismiss={clearValidation} />
                  <button
                    type="button"
                    onClick={() => setOpenPopover(datesOpen ? null : 'dates')}
                    aria-expanded={datesOpen}
                    aria-haspopup="dialog"
                    className={`w-full text-left text-[12px] font-medium leading-[1.3] truncate cursor-pointer transition-colors ${datesOpen ? 'text-[var(--ds-secondary)]' : 'text-[var(--ds-gray-800)]'}`}
                  >
                    Fechas de viaje
                  </button>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      aria-expanded={datesOpen}
                      aria-haspopup="dialog"
                      aria-label={`Fecha de ida: ${formatShortDate(departureDate)}`}
                      onClick={() => setOpenPopover(datesOpen ? null : 'dates')}
                      className="flex-1 min-w-0 flex items-center gap-1 min-h-[2rem] tablet:min-h-[1.625rem] text-sm font-semibold text-[var(--ds-secondary)] truncate cursor-pointer avia-tabular text-left"
                    >
                      <FundamentalsIcon
                        name="calendar_month"
                        className="w-4 h-4 desk:w-3.5 desk:h-3.5 wide:w-4 wide:h-4 shrink-0 text-[var(--ds-secondary)] transition-colors"
                      />
                      <span className="truncate">{formatCompactDate(departureDate)}</span>
                    </button>

                    <span aria-hidden="true" className="w-px h-4 bg-[var(--ds-gray-200)] shrink-0" />

                    <button
                      type="button"
                      aria-expanded={datesOpen}
                      aria-haspopup="dialog"
                      aria-label={
                        tripType === 'oneWay'
                          ? 'Agregar fecha de regreso y cambiar a ida y vuelta'
                          : `Fecha de regreso: ${formatShortDate(returnDate)}`
                      }
                      onClick={() => {
                        if (tripType === 'oneWay') {
                          setTripType('roundTrip');
                          if (departureDate && (!returnDate || returnDate < departureDate)) {
                            setReturnDate(addDaysISO(departureDate, 3));
                          }
                        }
                        setOpenPopover('dates');
                      }}
                      className={`flex-1 min-w-0 flex items-center gap-1 min-h-[2rem] tablet:min-h-[1.625rem] text-sm truncate avia-tabular text-left cursor-pointer transition-all duration-200 ${tripType === 'oneWay'
                        ? 'font-medium text-[var(--ds-gray-700)] opacity-80 hover:opacity-100'
                        : 'font-semibold text-[var(--ds-secondary)] opacity-100'
                        }`}
                    >
                      <FundamentalsIcon
                        name="calendar_month"
                        className="w-4 h-4 desk:w-3.5 desk:h-3.5 wide:w-4 wide:h-4 shrink-0 text-[var(--ds-secondary)] transition-colors"
                      />
                      <span
                        key={tripType === 'oneWay' ? 'oneway-return' : 'round-return'}
                        className="truncate animate-fade-in"
                      >
                        {tripType === 'oneWay' ? '+ Regreso' : formatCompactDate(returnDate)}
                      </span>
                    </button>
                  </div>

                  <SearchLayerShell
                    open={openPopover === 'dates'}
                    isMobileViewport={isMobileViewport}
                    title="¿Cuándo desea viajar?"
                    align="left"
                    widthClass="tablet:w-[min(560px,calc(100vw-3rem))] desk:w-[580px]"
                    maxHeightClass="tablet:max-h-none tablet:overflow-visible"
                    onClose={() => setOpenPopover(null)}
                  >
                    <TravelDateRangePicker
                      mode={tripType === 'oneWay' ? 'single' : 'range'}
                      startDate={departureDate}
                      endDate={returnDate}
                      showFareTiers
                      isMobileViewport={isMobileViewport}
                      routeSeed={`${origin}-${destination}`}
                      startLabel="Ida"
                      endLabel="Regreso"
                      onChange={(nextStart, nextEnd) => {
                        setDepartureDate(nextStart);
                        setReturnDate(nextEnd);
                        setValidationError(null);
                      }}
                      onSwitchToOneWay={
                        tripType !== 'multiCity'
                          ? () => {
                            setTripType('oneWay');
                            setValidationError(null);
                          }
                          : undefined
                      }
                      onSwitchToRoundTrip={
                        tripType !== 'multiCity'
                          ? () => {
                            setTripType('roundTrip');
                            if (!returnDate || returnDate < departureDate) {
                              setReturnDate(addDaysISO(departureDate, 3));
                            }
                            setValidationError(null);
                          }
                          : undefined
                      }
                      onApply={() => {
                        trackClarityEvent('home_flight_dates_apply');
                        setOpenPopover(null);
                      }}
                    />
                  </SearchLayerShell>
                </div>

                {/* Passengers (Whole container is a single <button>) */}
                {passengersField}
              </div>
            </div>

            {/* Primary Search Button Desktop (en 951px+ en línea; en Tablet va en fila inferior derecha) */}
            <div className="hidden desk:flex shrink-0">
              <Button
                type="submit"
                variant="primary"
                size="lg"
                disabled={isSubmitting}
                className="px-4 desk:px-3.5 wide:px-6 text-sm wide:text-base min-h-[3.5rem] whitespace-nowrap"
              >
                <FundamentalsIcon name="search" className="w-4 h-4" />
                <span>{isSubmitting ? 'Buscando...' : ctaLabel}</span>
              </Button>
            </div>
          </div>
        )}

        {/* Row 3: Filtros secundarios (divulgación progresiva animada en Mobile) + CTA en Tablet */}
        <div className="avia-mobile-disclosure relative z-10" data-open={showMobileFields}>
          <div className="avia-mobile-disclosure-inner flex flex-col gap-2.5">
            <div className="col-span-full flex flex-col tablet:flex-row tablet:flex-wrap tablet:items-center tablet:justify-center desk:justify-start gap-1.5 tablet:gap-2 pt-2.5 border-t border-[var(--ds-gray-200)]/80">
              <div className="grid grid-cols-2 tablet:flex tablet:items-center gap-1.5 tablet:gap-2 w-full tablet:w-auto">
                {[
                  {
                    key: 'negotiated',
                    label: 'Negociadas',
                    checked: negotiatedFares,
                    onToggle: () => {
                      setNegotiatedFares((prev) => !prev);
                      trackClarityEvent('home_flight_filter_negotiated');
                    },
                  },
                  {
                    key: 'withoutTaxes',
                    label: 'Sin impuestos',
                    checked: withoutTaxes,
                    onToggle: () => {
                      setWithoutTaxes((prev) => !prev);
                      trackClarityEvent('home_flight_filter_without_taxes');
                    },
                  },
                ].map((sw) => (
                  <button
                    key={sw.key}
                    type="button"
                    role="switch"
                    aria-checked={sw.checked}
                    onClick={sw.onToggle}
                    className={`inline-flex items-center gap-2 px-2 min-h-[2.75rem] tablet:min-h-[2rem] rounded-md text-sm tablet:text-xs transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--ds-primary)] focus-visible:outline-offset-2 ${sw.checked
                      ? 'font-semibold text-[var(--ds-primary)] bg-[var(--ds-primary-50)]/60'
                      : 'font-medium text-[var(--ds-gray-700)] hover:text-[var(--ds-secondary)] hover:bg-[var(--ds-surface)]'
                      }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`relative inline-flex w-8 h-[1.125rem] shrink-0 items-center rounded-full p-0.5 transition-colors duration-200 ${sw.checked ? 'bg-[var(--ds-primary)]' : 'bg-[var(--ds-gray-300)]'
                        }`}
                    >
                      <span
                        className={`w-3.5 h-3.5 rounded-full bg-[var(--ds-white)] shadow-xs transition-transform duration-200 ${sw.checked ? 'translate-x-3.5' : 'translate-x-0'
                          }`}
                      />
                    </span>
                    <span>{sw.label}</span>
                  </button>
                ))}

                <span
                  aria-hidden="true"
                  className="hidden tablet:inline-block h-4 w-px bg-[var(--ds-gray-200)] mx-0.5"
                />
              </div>

              <div className="grid grid-cols-2 tablet:flex tablet:flex-wrap tablet:items-center gap-1.5 tablet:gap-2 w-full tablet:w-auto">

                {[
                  {
                    key: 'baggage' as const,
                    ariaLabel: 'Filtrar por equipaje',
                    listboxLabel: 'Seleccionar tipos de equipaje',
                    icon: 'luggage' as const,
                    multiple: true,
                    value: baggageFilter,
                    onChange: setBaggageFilter,
                    defaultValue: 'Equipaje',
                    options: [
                      { value: 'Solo mano', label: 'Equipaje de mano' },
                      { value: 'Incluido', label: 'Mano + bodega' },
                    ],
                  },
                  {
                    key: 'stops' as const,
                    ariaLabel: 'Filtrar por escalas',
                    listboxLabel: 'Seleccionar filtro de escalas',
                    icon: 'airline_stops' as const,
                    multiple: false,
                    value: stopsFilter,
                    onChange: setStopsFilter,
                    defaultValue: 'Escalas',
                    options: [
                      { value: 'Escalas', label: 'Todas las escalas' },
                      { value: 'Directo', label: 'Solo vuelos directos' },
                      { value: '1 escala', label: 'Hasta 1 escala' },
                    ],
                  },
                ].map((filterCtrl) => {
                  const selectedList =
                    filterCtrl.multiple && filterCtrl.value !== filterCtrl.defaultValue
                      ? filterCtrl.value.split(',').map((s) => s.trim()).filter(Boolean)
                      : [];
                  const isFiltered = filterCtrl.multiple
                    ? selectedList.length > 0
                    : filterCtrl.value !== filterCtrl.defaultValue;
                  const isOpen = openPopover === filterCtrl.key;
                  const currentLabel = filterCtrl.multiple
                    ? selectedList.length === 0
                      ? 'Equipaje'
                      : selectedList.length === 1
                        ? filterCtrl.options.find((o) => o.value === selectedList[0])?.label ?? selectedList[0]
                        : `Equipaje (${selectedList.length})`
                    : filterCtrl.value === filterCtrl.defaultValue
                      ? filterCtrl.defaultValue
                      : filterCtrl.options.find((o) => o.value === filterCtrl.value)?.label ?? filterCtrl.value;
                  return (
                    <div key={filterCtrl.key} data-popover-owner={filterCtrl.key} className="relative">
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        aria-haspopup="listbox"
                        aria-label={filterCtrl.ariaLabel}
                        onClick={() => {
                          const willOpen = openPopover !== filterCtrl.key;
                          if (willOpen) {
                            trackClarityEvent(
                              filterCtrl.key === 'baggage'
                                ? 'home_flight_filter_baggage'
                                : 'home_flight_filter_stops'
                            );
                          }
                          setOpenPopover(willOpen ? filterCtrl.key : null);
                        }}
                        className={`w-full tablet:w-auto inline-flex items-center justify-start gap-1.5 px-2 min-h-[2.75rem] tablet:min-h-[2rem] rounded-md text-sm tablet:text-xs transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--ds-primary)] focus-visible:outline-offset-2 ${isOpen || isFiltered
                          ? 'font-semibold text-[var(--ds-primary)] bg-[var(--ds-primary-50)]/60'
                          : 'font-medium text-[var(--ds-gray-700)] hover:text-[var(--ds-secondary)] hover:bg-[var(--ds-surface)]'
                          }`}
                      >
                        <FundamentalsIcon name={filterCtrl.icon} className="w-3.5 h-3.5 shrink-0" />
                        <span>{currentLabel}</span>
                        <FundamentalsIcon
                          name="keyboard_arrow_down"
                          className={`w-3.5 h-3.5 shrink-0 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
                        />
                      </button>

                      {isOpen && (
                        <div
                          role="listbox"
                          aria-label={filterCtrl.listboxLabel}
                          aria-multiselectable={filterCtrl.multiple || undefined}
                          className={`absolute ${filterCtrl.key === 'stops' ? 'right-0 tablet:left-0 tablet:right-auto' : 'left-0'} top-[calc(100%+0.375rem)] z-50 w-56 max-w-[calc(100vw-2rem)] rounded-xl border border-[var(--ds-gray-200)] bg-[var(--ds-white)] p-1.5 space-y-1 shadow-[var(--ds-shadow-lg)] animate-dropdown-in`}
                        >
                          {filterCtrl.options.map((opt) => {
                            const active = filterCtrl.multiple
                              ? selectedList.includes(opt.value)
                              : filterCtrl.value === opt.value;
                            return (
                              <button
                                key={opt.value}
                                type="button"
                                role="option"
                                aria-selected={active}
                                onClick={() => {
                                  trackClarityEvent(
                                    filterCtrl.key === 'baggage'
                                      ? 'home_flight_filter_baggage'
                                      : 'home_flight_filter_stops'
                                  );
                                  if (!filterCtrl.multiple) {
                                    filterCtrl.onChange(opt.value);
                                    setOpenPopover(null);
                                    return;
                                  }
                                  const next = selectedList.includes(opt.value)
                                    ? selectedList.filter((item) => item !== opt.value)
                                    : [...selectedList, opt.value];
                                  filterCtrl.onChange(
                                    next.length > 0 ? next.join(', ') : filterCtrl.defaultValue
                                  );
                                }}
                                className={`w-full flex items-center justify-between gap-3 px-3 min-h-[2.75rem] tablet:min-h-[2.375rem] rounded-lg text-sm text-left transition-colors cursor-pointer ${active
                                  ? 'bg-[var(--ds-primary-25)] text-[var(--ds-primary)] font-semibold'
                                  : 'text-[var(--ds-secondary)] font-normal hover:bg-[var(--ds-surface)]'
                                  }`}
                              >
                                <span>{opt.label}</span>
                                <SelectionIndicator selected={active} multiple={filterCtrl.multiple} />
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}

                {(() => {
                  const moreOptionsOpen = isMobileViewport ? openPopover === 'moreOptions' : showMoreOptions;
                  const activeMoreCount =
                    (tripType !== 'multiCity' && departureTimePref !== 'Sin preferencia' ? 1 : 0) +
                    (tripType === 'roundTrip' && returnTimePref !== 'Sin preferencia' ? 1 : 0) +
                    (airlineFilter !== 'Preferencia aerolínea' ? 1 : 0);

                  return (
                    <div data-popover-owner="moreOptions" className="relative">
                      <button
                        type="button"
                        aria-expanded={moreOptionsOpen}
                        aria-haspopup={isMobileViewport ? 'dialog' : undefined}
                        onClick={() => {
                          if (isMobileViewport) {
                            const willOpen = openPopover !== 'moreOptions';
                            if (willOpen) trackClarityEvent('home_flight_more_options_open');
                            setOpenPopover(willOpen ? 'moreOptions' : null);
                          } else {
                            setShowMoreOptions((prev) => {
                              if (!prev) {
                                trackClarityEvent('home_flight_more_options_open');
                              } else if (
                                openPopover === 'departureTime' ||
                                openPopover === 'returnTime' ||
                                openPopover === 'airline'
                              ) {
                                setOpenPopover(null);
                              }
                              return !prev;
                            });
                          }
                        }}
                        className={`w-full tablet:w-auto inline-flex items-center justify-start gap-1.5 px-2 min-h-[2.75rem] tablet:min-h-[2rem] rounded-md text-sm tablet:text-xs transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--ds-primary)] focus-visible:outline-offset-2 ${moreOptionsOpen || activeMoreCount > 0
                          ? 'font-semibold text-[var(--ds-primary)] bg-[var(--ds-primary-50)]/60'
                          : 'font-medium text-[var(--ds-gray-700)] hover:text-[var(--ds-secondary)] hover:bg-[var(--ds-surface)]'
                          }`}
                      >
                        <FundamentalsIcon name="tune" className="w-3.5 h-3.5 shrink-0" />
                        <span>
                          {!isMobileViewport && showMoreOptions
                            ? 'Menos opciones'
                            : activeMoreCount > 0
                              ? `Más opciones (${activeMoreCount})`
                              : 'Más opciones'}
                        </span>
                        <FundamentalsIcon
                          name="keyboard_arrow_down"
                          className={`w-3.5 h-3.5 shrink-0 transition-transform duration-200 ${moreOptionsOpen ? 'rotate-180' : ''}`}
                        />
                      </button>

                      {isMobileViewport && (
                        <SearchLayerShell
                          open={openPopover === 'moreOptions'}
                          isMobileViewport={isMobileViewport}
                          title="Más opciones"
                          align="left"
                          widthClass="tablet:w-[440px] desk:w-[480px]"
                          maxHeightClass="tablet:max-h-none tablet:overflow-visible"
                          onClose={() => setOpenPopover(null)}
                        >
                          <FlightMoreOptionsModal
                            tripType={tripType}
                            departureTimePref={departureTimePref}
                            returnTimePref={returnTimePref}
                            airlineFilter={airlineFilter}
                            isMobileViewport={isMobileViewport}
                            onChangeDepartureTime={setDepartureTimePref}
                            onChangeReturnTime={setReturnTimePref}
                            onChangeAirline={setAirlineFilter}
                            onClearAll={() => {
                              setDepartureTimePref('Sin preferencia');
                              setReturnTimePref('Sin preferencia');
                              setAirlineFilter('Preferencia aerolínea');
                            }}
                            onApply={() => setOpenPopover(null)}
                          />
                        </SearchLayerShell>
                      )}
                    </div>
                  );
                })()}
              </div>

              {/* Acordeón inline en Tablet/Desktop (tal como al inicio) */}
              {!isMobileViewport && (
                <div
                  className="avia-accordion-content col-span-full"
                  data-open={showMoreOptions ? 'true' : 'false'}
                  data-popover-open={
                    showMoreOptions &&
                      (openPopover === 'departureTime' ||
                        openPopover === 'returnTime' ||
                        openPopover === 'airline')
                      ? 'true'
                      : 'false'
                  }
                  aria-hidden={!showMoreOptions}
                  inert={!showMoreOptions ? true : undefined}
                >
                  <div className="avia-accordion-inner">
                    <div
                      className={`grid grid-cols-1 gap-2.5 pt-2.5 ${tripType === 'multiCity' ? 'tablet:max-w-sm' : 'tablet:grid-cols-3'
                        }`}
                    >
                      {tripType !== 'multiCity' && [
                        {
                          key: 'departureTime' as const,
                          label: 'Horario de salida',
                          value: departureTimePref,
                          onChange: setDepartureTimePref,
                          disabled: false,
                        },
                        {
                          key: 'returnTime' as const,
                          label: 'Horario de regreso',
                          value: tripType === 'oneWay' ? 'No aplica en solo ida' : returnTimePref,
                          onChange: setReturnTimePref,
                          disabled: tripType === 'oneWay',
                        },
                      ].map((timeCtrl) => {
                        const isOpen = !timeCtrl.disabled && openPopover === timeCtrl.key;
                        const isFiltered = !timeCtrl.disabled && timeCtrl.value !== 'Sin preferencia';
                        const displayValue = timeCtrl.disabled
                          ? timeCtrl.value
                          : formatFlightTimeSummary(timeCtrl.value);

                        return (
                          <div
                            key={timeCtrl.key}
                            data-popover-owner={timeCtrl.key}
                            className="relative"
                          >
                            <button
                              type="button"
                              disabled={timeCtrl.disabled}
                              aria-expanded={isOpen}
                              onClick={() => setOpenPopover(isOpen ? null : timeCtrl.key)}
                              className={`relative w-full border rounded-lg px-3.5 pt-6 pb-2 h-[3.75rem] min-h-[3.75rem] flex items-center text-left transition-all duration-200 focus-visible:outline-2 focus-visible:outline-[var(--ds-primary)] focus-visible:outline-offset-2 ${timeCtrl.disabled
                                ? 'border-[var(--ds-gray-300)] bg-[var(--ds-white)] opacity-55 cursor-not-allowed'
                                : isOpen
                                  ? 'border-[var(--ds-secondary)] bg-[var(--ds-white)] ring-2 ring-[var(--ds-secondary)]/15 cursor-pointer'
                                  : isFiltered
                                    ? 'border-[var(--ds-secondary)] bg-[var(--ds-white)] cursor-pointer'
                                    : 'border-[var(--ds-gray-300)] bg-[var(--ds-white)] hover:border-[var(--ds-gray-400)] cursor-pointer'
                                }`}
                            >
                              <span
                                className={`absolute top-1.5 left-3.5 right-3.5 text-xs font-medium leading-none truncate whitespace-nowrap pointer-events-none ${timeCtrl.disabled
                                  ? 'text-[var(--ds-gray-500)]'
                                  : isOpen || isFiltered
                                    ? 'text-[var(--ds-secondary)]'
                                    : 'text-[var(--ds-gray-800)]'
                                  }`}
                              >
                                {timeCtrl.label}
                              </span>
                              <div className="flex items-center gap-2 w-full min-w-0">
                                <FundamentalsIcon
                                  name="schedule"
                                  className={`w-4 h-4 shrink-0 ${timeCtrl.disabled
                                    ? 'text-[var(--ds-gray-500)]'
                                    : 'text-[var(--ds-secondary)]'
                                    }`}
                                />
                                <span className="flex-1 min-w-0 text-base text-[var(--ds-secondary)] font-normal truncate avia-tabular">
                                  {displayValue}
                                </span>
                                <FundamentalsIcon
                                  name="keyboard_arrow_down"
                                  className={`w-4 h-4 shrink-0 ${timeCtrl.disabled
                                    ? 'text-[var(--ds-gray-500)]'
                                    : 'text-[var(--ds-secondary)]'
                                    } transition-transform duration-150 ${isOpen ? 'rotate-180' : ''}`}
                                />
                              </div>
                            </button>

                            {isOpen && (
                              <div
                                role="listbox"
                                aria-label={timeCtrl.label}
                                className="absolute left-0 right-0 top-[calc(100%+6px)] z-50 max-h-60 overflow-y-auto bg-[var(--ds-white)] rounded-xl border border-[var(--ds-gray-200)] shadow-[var(--ds-shadow-lg)] p-1.5 space-y-1 animate-dropdown-in"
                              >
                                {FLIGHT_TIME_SLOTS.map((slot) => {
                                  const active = timeCtrl.value === slot.id;
                                  return (
                                    <button
                                      key={slot.id}
                                      type="button"
                                      role="option"
                                      aria-selected={active}
                                      onClick={() => {
                                        timeCtrl.onChange(slot.id);
                                        trackClarityEvent('home_flight_time_pref_change');
                                        setOpenPopover(null);
                                      }}
                                      className={`w-full flex items-center justify-between gap-2 px-3 min-h-[2.375rem] rounded-lg text-sm text-left transition-colors cursor-pointer ${active
                                        ? 'bg-[var(--ds-primary-25)] text-[var(--ds-primary)] font-semibold'
                                        : 'text-[var(--ds-secondary)] font-normal hover:bg-[var(--ds-surface)]'
                                        }`}
                                    >
                                      <span className="truncate">
                                        {slot.label}
                                        <span className="ml-1 text-xs text-[var(--ds-gray-700)] font-normal">
                                          ({slot.detail})
                                        </span>
                                      </span>
                                      <SelectionIndicator selected={active} />
                                    </button>
                                  );
                                })}

                                <div className="my-1 border-t border-[var(--ds-gray-200)]" aria-hidden="true" />
                                <p className="px-3 py-1 text-xs font-semibold text-[var(--ds-gray-700)]">
                                  Hora específica (24 h)
                                </p>

                                {FLIGHT_HOURS_24.map((hour) => {
                                  const active = timeCtrl.value === hour;
                                  return (
                                    <button
                                      key={hour}
                                      type="button"
                                      role="option"
                                      aria-selected={active}
                                      onClick={() => {
                                        timeCtrl.onChange(hour);
                                        trackClarityEvent('home_flight_time_pref_change');
                                        setOpenPopover(null);
                                      }}
                                      className={`w-full flex items-center justify-between gap-2 px-3 min-h-[2.25rem] rounded-lg text-sm text-left avia-tabular transition-colors cursor-pointer ${active
                                        ? 'bg-[var(--ds-primary-25)] text-[var(--ds-primary)] font-semibold'
                                        : 'text-[var(--ds-secondary)] font-normal hover:bg-[var(--ds-surface)]'
                                        }`}
                                    >
                                      <span>{hour}</span>
                                      <SelectionIndicator selected={active} />
                                    </button>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        );
                      })}

                      {/* Aerolínea preferida (con mini buscador + checkboxes) */}
                      {(() => {
                        const isAirlineOpen = openPopover === 'airline';
                        const selectedAirlines = parseSelectedAirlines(airlineFilter);
                        const rawFilteredAirlines = filterAirlinesByQuery(airlineQuery);
                        const filteredAirlines =
                          !airlineQuery.trim() && selectedAirlines.length > 0
                            ? [
                              ...rawFilteredAirlines.filter((a) => selectedAirlines.includes(a)),
                              ...rawFilteredAirlines.filter((a) => !selectedAirlines.includes(a)),
                            ]
                            : rawFilteredAirlines;
                        const airlineLabel = formatAirlinesSummary(selectedAirlines, true);

                        return (
                          <div data-popover-owner="airline" className="relative">
                            <InputField
                              type="text"
                              label="Aerolínea"
                              autoComplete="off"
                              role="combobox"
                              aria-autocomplete="list"
                              placeholder={selectedAirlines.length > 0 ? airlineLabel : 'Cualquiera o escriba...'}
                              value={isAirlineOpen ? airlineQuery : airlineLabel}
                              isActive={isAirlineOpen}
                              state={selectedAirlines.length > 0 ? 'complete' : 'default'}
                              leftIcon={<FundamentalsIcon name="flight" className="w-4 h-4 text-[var(--ds-secondary)]" />}
                              wrapperClassName={`h-[3.75rem] ${isAirlineOpen ? 'ring-2 ring-[var(--ds-secondary)]/15' : ''}`}
                              clearable={airlineQuery.length > 0 || selectedAirlines.length > 0}
                              clearButtonClassName="w-6 h-6 rounded-full flex items-center justify-center text-[var(--ds-gray-700)] hover:bg-[var(--ds-surface)] hover:text-[var(--ds-secondary)] transition-colors cursor-pointer shrink-0"
                              onFocus={() => setOpenPopover('airline')}
                              onClick={() => setOpenPopover('airline')}
                              onChange={(e) => {
                                if (!isAirlineOpen) setOpenPopover('airline');
                                setAirlineQuery(e.target.value);
                              }}
                              onClear={() => {
                                if (airlineQuery) {
                                  setAirlineQuery('');
                                } else {
                                  setAirlineFilter(DEFAULT_AIRLINE_FILTER);
                                  trackClarityEvent('home_flight_airline_pref_change');
                                }
                              }}
                              aria-expanded={isAirlineOpen}
                              aria-haspopup="listbox"
                            />

                            {isAirlineOpen && (
                              <div
                                role="listbox"
                                aria-label="Aerolíneas preferidas"
                                aria-multiselectable="true"
                                className="absolute left-0 right-0 top-[calc(100%+6px)] z-50 max-h-56 overflow-y-auto bg-[var(--ds-white)] rounded-xl border border-[var(--ds-gray-200)] shadow-[var(--ds-shadow-lg)] p-1.5 space-y-1 animate-dropdown-in"
                              >
                                {!airlineQuery.trim() && (
                                  <button
                                    type="button"
                                    role="option"
                                    aria-selected={selectedAirlines.length === 0}
                                    onClick={() => {
                                      setAirlineFilter(DEFAULT_AIRLINE_FILTER);
                                      setAirlineQuery('');
                                      trackClarityEvent('home_flight_airline_pref_change');
                                    }}
                                    className={`w-full flex items-center justify-between gap-2 px-3 min-h-[2.375rem] rounded-lg text-sm text-left transition-colors cursor-pointer ${selectedAirlines.length === 0
                                      ? 'bg-[var(--ds-primary-25)] text-[var(--ds-primary)] font-semibold'
                                      : 'text-[var(--ds-secondary)] font-normal hover:bg-[var(--ds-surface)]'
                                      }`}
                                  >
                                    <span>Cualquiera</span>
                                    <SelectionIndicator selected={selectedAirlines.length === 0} multiple />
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
                                        onClick={() => {
                                          setAirlineFilter(
                                            toggleAirlineSelection(selectedAirlines, name)
                                          );
                                          trackClarityEvent('home_flight_airline_pref_change');
                                        }}
                                        className={`w-full flex items-center justify-between gap-2 px-3 min-h-[2.375rem] rounded-lg text-sm text-left transition-colors cursor-pointer ${active
                                          ? 'bg-[var(--ds-primary-25)] text-[var(--ds-primary)] font-semibold'
                                          : 'text-[var(--ds-secondary)] font-normal hover:bg-[var(--ds-surface)]'
                                          }`}
                                      >
                                        <span className="truncate">{name}</span>
                                        <SelectionIndicator selected={active} multiple />
                                      </button>
                                    );
                                  })
                                ) : (
                                  <p className="px-3 py-3 text-xs text-center text-[var(--ds-gray-700)]">
                                    No encontramos aerolíneas con ese nombre.
                                  </p>
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })()}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Mobile & Tablet CTA (<= 950px) */}
        <div className="desk:hidden pt-1.5 flex justify-center">
          <Button
            type="submit"
            variant="primary"
            size="lg"
            disabled={isSubmitting}
            className="w-full tablet:w-auto tablet:min-w-[14rem] tablet:px-8 min-h-[3rem] tablet:min-h-[2.75rem]"
          >
            <FundamentalsIcon name="search" className="w-4 h-4" />
            <span>{isSubmitting ? 'Buscando...' : ctaLabel}</span>
          </Button>
        </div>








      </form>
    </div>
  );
};
