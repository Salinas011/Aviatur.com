import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '@aviatur/context/AppContext';
import { Button } from '@shared/components/Button';
import { FundamentalsIcon } from '@shared/components/FundamentalsIcon';
import { InputField } from '@shared/components/InputField';
import { CountryFlag, type FlagCode } from '@shared/components/CountryFlag';
import { TravelDateRangePicker } from '@shared/components/TravelDateRangePicker';
import { SearchLayerShell } from '@shared/components/SearchLayerShell';
import { useScrollLock } from '@shared/utils/useScrollLock';
import { trackClarityEvent } from '@shared/utils/clarity';
import {
  ConciergeBell,
  Users,
  Baby,
  Info,
} from 'lucide-react';

interface HotelDestinationOption {
  id: string;
  label: string;
  subtitle: string;
  type: 'city' | 'hotel';
  city: string;
  countryCode: FlagCode;
}

const HOTEL_DESTINATIONS: HotelDestinationOption[] = [
  {
    id: 'ctg-bol',
    label: 'Cartagena de Indias',
    subtitle: 'Bolívar, Colombia',
    type: 'city',
    city: 'Cartagena',
    countryCode: 'CO',
  },
  {
    id: 'bog-col',
    label: 'Bogotá',
    subtitle: 'Cundinamarca, Colombia',
    type: 'city',
    city: 'Bogotá',
    countryCode: 'CO',
  },
  {
    id: 'mde-col',
    label: 'Medellín',
    subtitle: 'Antioquia, Colombia',
    type: 'city',
    city: 'Medellín',
    countryCode: 'CO',
  },
  {
    id: 'adz-col',
    label: 'San Andrés Isla',
    subtitle: 'Archipiélago, Colombia',
    type: 'city',
    city: 'San Andrés',
    countryCode: 'CO',
  },
  {
    id: 'cun-mex',
    label: 'Cancún y Riviera Maya',
    subtitle: 'Quintana Roo, México',
    type: 'city',
    city: 'Cancún',
    countryCode: 'MX',
  },
  {
    id: 'mia-usa',
    label: 'Miami Beach',
    subtitle: 'Florida, Estados Unidos',
    type: 'city',
    city: 'Miami',
    countryCode: 'US',
  },
  {
    id: 'mad-esp',
    label: 'Madrid',
    subtitle: 'Comunidad de Madrid, España',
    type: 'city',
    city: 'Madrid',
    countryCode: 'ES',
  },
  {
    id: 'par-fra',
    label: 'París',
    subtitle: 'Isla de Francia, Francia',
    type: 'city',
    city: 'París',
    countryCode: 'FR',
  },
  {
    id: 'decameron-baru',
    label: 'Royal Decameron Barú',
    subtitle: 'La Puntilla, Cartagena de Indias, Colombia',
    type: 'hotel',
    city: 'Barú',
    countryCode: 'CO',
  },
  {
    id: 'holiday-inn-ctg',
    label: 'Holiday Inn Cartagena Morros',
    subtitle: 'Zona Norte, Cartagena, Colombia',
    type: 'hotel',
    city: 'Cartagena',
    countryCode: 'CO',
  },
  {
    id: 'hotel-las-islas',
    label: 'Hotel Las Islas',
    subtitle: 'Isla Barú, Cartagena de Indias, Colombia',
    type: 'hotel',
    city: 'Barú',
    countryCode: 'CO',
  },
];

interface RoomConfig {
  id: string;
  adults: number;
  childrenAges: (number | null)[];
}

let hasInteractedHotelSearch = false;

export interface HotelSearchProps {
  embedded?: boolean;
  selectedDestination?: string;
  onDestinationApplied?: () => void;
  onSearchSubmit?: (params: {
    destination: string;
    checkIn: string;
    checkOut: string;
    guests: number;
    rooms: number;
  }) => void;
}

export const HotelSearch: React.FC<HotelSearchProps> = ({
  embedded = false,
  selectedDestination,
  onSearchSubmit,
}) => {
  const { currency, sessionHotelSearch, performHotelSearch, showToast } = useApp();

  const [paymentMode, setPaymentMode] = useState<'online' | 'destination'>(
    () => sessionHotelSearch?.paymentMode ?? 'online'
  );
  const [showCurrencyTooltip, setShowCurrencyTooltip] = useState(false);

  const [destination, setDestination] = useState(() => sessionHotelSearch?.destination ?? '');
  const [destinationError, setDestinationError] = useState<string | null>(null);

  const [checkIn, setCheckIn] = useState(() => {
    if (sessionHotelSearch?.checkIn) return sessionHotelSearch.checkIn;
    const d = new Date();
    d.setDate(d.getDate() + 3);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  });
  const [checkOut, setCheckOut] = useState(() => {
    if (sessionHotelSearch?.checkOut) return sessionHotelSearch.checkOut;
    const d = new Date();
    d.setDate(d.getDate() + 6);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  });

  const [rooms, setRooms] = useState<RoomConfig[]>(() => {
    if (!sessionHotelSearch) {
      return [{ id: 'room-1', adults: 2, childrenAges: [] }];
    }
    const roomCount = Math.max(1, sessionHotelSearch.rooms);
    const totalAdults = Math.max(roomCount, sessionHotelSearch.adults);
    const totalChildren = Math.max(0, sessionHotelSearch.children);
    const baseAdults = Math.floor(totalAdults / roomCount);
    const extraAdults = totalAdults % roomCount;
    return Array.from({ length: roomCount }, (_, idx) => ({
      id: `room-${idx + 1}`,
      adults: baseAdults + (idx < extraAdults ? 1 : 0),
      childrenAges: idx === 0 ? Array.from({ length: totalChildren }, () => 8) : [],
    }));
  });
  const [draftRooms, setDraftRooms] = useState<RoomConfig[]>(rooms);
  const [guestsError, setGuestsError] = useState<string | null>(null);

  const [openPopover, setOpenPopover] = useState<
    null | 'destination' | 'dates' | 'guests'
  >(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isMobileViewport, setIsMobileViewport] = useState(false);
  const [isMobileExpanded, setIsMobileExpanded] = useState(() => hasInteractedHotelSearch);
  const initialSessionHotelRef = useRef(sessionHotelSearch);

  const formRef = useRef<HTMLFormElement>(null);
  const destInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 950px)');
    const syncViewport = () => setIsMobileViewport(mq.matches);
    syncViewport();
    mq.addEventListener('change', syncViewport);
    return () => mq.removeEventListener('change', syncViewport);
  }, []);

  useEffect(() => {
    if (
      openPopover === 'destination' ||
      isSubmitting ||
      Boolean(selectedDestination) ||
      sessionHotelSearch !== initialSessionHotelRef.current
    ) {
      hasInteractedHotelSearch = true;
      setIsMobileExpanded(true);
    }
  }, [openPopover, isSubmitting, selectedDestination, sessionHotelSearch]);

  useScrollLock(isMobileViewport && openPopover !== null);

  useEffect(() => {
    if (selectedDestination) {
      setDestination(selectedDestination);
      setDestinationError(null);
    }
  }, [selectedDestination]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Element | null;
      if (target?.closest('[data-search-portal="true"]')) return;
      if (openPopover && !target?.closest(`[data-popover-owner="${openPopover}"]`)) {
        setOpenPopover(null);
      }
      if (formRef.current && !formRef.current.contains(target as Node)) {
        setShowCurrencyTooltip(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenPopover(null);
        setShowCurrencyTooltip(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleEscape);
    };
  }, [openPopover]);

  const totalGuests = rooms.reduce(
    (sum, r) => sum + r.adults + r.childrenAges.length,
    0
  );
  const draftTotalGuests = draftRooms.reduce(
    (sum, r) => sum + r.adults + r.childrenAges.length,
    0
  );

  const formatDisplayDate = (iso: string) => {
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
    return `${String(d).padStart(2, '0')} ${months[(m - 1) % 12]} ${y}`;
  };

  const filteredDestinations = HOTEL_DESTINATIONS.filter((item) => {
    const q = destination.trim().toLowerCase();
    if (!q) return true;
    return (
      item.label.toLowerCase().includes(q) ||
      item.subtitle.toLowerCase().includes(q) ||
      item.city.toLowerCase().includes(q)
    );
  });
  const filteredCities = filteredDestinations.filter((d) => d.type === 'city');
  const filteredHotels = filteredDestinations.filter((d) => d.type === 'hotel');

  const handleOpenGuests = () => {
    setDraftRooms(rooms.map((r) => ({ ...r, childrenAges: [...r.childrenAges] })));
    setGuestsError(null);
    setOpenPopover(openPopover === 'guests' ? null : 'guests');
  };

  const updateDraftAdults = (roomIdx: number, delta: number) => {
    setGuestsError(null);
    setDraftRooms((prev) => {
      const nextTotal = draftTotalGuests + delta;
      if (delta > 0 && nextTotal > 9) return prev;
      return prev.map((r, i) => {
        if (i !== roomIdx) return r;
        const nextAdults = Math.max(1, Math.min(9, r.adults + delta));
        return { ...r, adults: nextAdults };
      });
    });
  };

  const updateDraftChildren = (roomIdx: number, delta: number) => {
    setGuestsError(null);
    setDraftRooms((prev) => {
      const nextTotal = draftTotalGuests + delta;
      if (delta > 0 && nextTotal > 9) return prev;
      return prev.map((r, i) => {
        if (i !== roomIdx) return r;
        if (delta > 0) {
          return { ...r, childrenAges: [...r.childrenAges, null] };
        }
        return { ...r, childrenAges: r.childrenAges.slice(0, -1) };
      });
    });
  };

  const updateChildAge = (roomIdx: number, childIdx: number, age: number) => {
    setGuestsError(null);
    setDraftRooms((prev) =>
      prev.map((r, i) => {
        if (i !== roomIdx) return r;
        const nextAges = [...r.childrenAges];
        nextAges[childIdx] = age;
        return { ...r, childrenAges: nextAges };
      })
    );
  };

  const handleAddRoom = () => {
    if (draftRooms.length >= 4 || draftTotalGuests >= 9) return;
    setDraftRooms((prev) => [
      ...prev,
      { id: `room-${Date.now()}`, adults: 1, childrenAges: [] },
    ]);
  };

  const handleRemoveRoom = (roomIdx: number) => {
    setDraftRooms((prev) => prev.filter((_, i) => i !== roomIdx));
  };

  const handleApplyGuests = () => {
    for (let rIdx = 0; rIdx < draftRooms.length; rIdx++) {
      const room = draftRooms[rIdx];
      const missingIdx = room.childrenAges.findIndex((age) => age === null);
      if (missingIdx !== -1) {
        setGuestsError(`Falta por seleccionar la edad del niño ${missingIdx + 1}`);
        return;
      }
    }
    setRooms(draftRooms);
    setGuestsError(null);
    setOpenPopover(null);
    trackClarityEvent('home_hotel_guests_apply');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    if (!destination.trim()) {
      setDestinationError('Por favor, ingrese una ciudad, hotel o zona de interés.');
      setOpenPopover('destination');
      destInputRef.current?.focus();
      trackClarityEvent('home_hotel_search_validation_error');
      return;
    }
    if (!checkIn || !checkOut || checkOut < checkIn) {
      setOpenPopover('dates');
      showToast(
        'Complete sus fechas',
        'Por favor, seleccione su fecha de entrada y salida en el calendario.',
        'info'
      );
      trackClarityEvent('home_hotel_search_validation_error');
      return;
    }
    setDestinationError(null);
    setOpenPopover(null);
    setIsSubmitting(true);
    trackClarityEvent('home_hotel_search_submit');
    const totalAdults = rooms.reduce((sum, r) => sum + r.adults, 0);
    const totalChildren = rooms.reduce((sum, r) => sum + r.childrenAges.length, 0);

    window.setTimeout(() => {
      setIsSubmitting(false);
      if (onSearchSubmit) {
        onSearchSubmit({
          destination,
          checkIn,
          checkOut,
          guests: totalGuests,
          rooms: rooms.length,
        });
        return;
      }
      showToast(
        'Buscando alojamientos',
        `${destination} · ${formatDisplayDate(checkIn)} - ${formatDisplayDate(checkOut)}`
      );
      performHotelSearch({
        destination,
        checkIn,
        checkOut,
        guests: totalGuests,
        adults: totalAdults,
        children: totalChildren,
        rooms: rooms.length,
        paymentMode,
      });
    }, 180);
  };

  return (
    <div
      className={
        embedded
          ? 'relative z-20'
          : 'w-full max-w-[1280px] mx-auto px-4 tablet:px-8 relative z-20'
      }
    >
      <form
        ref={formRef}
        onSubmit={handleSubmit}
        autoComplete="off"
        noValidate
        className={
          embedded
            ? 'p-4 desk:px-5 desk:py-4 space-y-3'
            : 'bg-[var(--ds-white)] rounded-[var(--ds-radius-16)] shadow-[var(--ds-shadow-lg)] border border-[var(--ds-gray-200)] p-4 desk:px-5 desk:py-4 space-y-3'
        }
      >
        {/* Top Row: Payment Mode Radios + Currency Tooltip */}
        <div className="relative flex flex-wrap items-center justify-between gap-3">
          <div
            className="flex flex-wrap items-center gap-4"
            role="radiogroup"
            aria-label="Modalidad de pago"
          >
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                name="hotelPaymentMode"
                value="online"
                checked={paymentMode === 'online'}
                onChange={() => {
                  setPaymentMode('online');
                  setShowCurrencyTooltip(false);
                }}
                className="sr-only"
              />
              <span
                aria-hidden="true"
                className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${paymentMode === 'online'
                  ? 'border-[var(--ds-primary)]'
                  : 'border-[var(--ds-gray-600)]'
                  }`}
              >
                {paymentMode === 'online' && (
                  <span className="w-2.5 h-2.5 rounded-full bg-[var(--ds-primary)]" />
                )}
              </span>
              <span
                className={`text-sm text-[var(--ds-secondary)] ${paymentMode === 'online' ? 'font-semibold' : 'font-normal'
                  }`}
              >
                Pago en línea
              </span>
            </label>

            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                name="hotelPaymentMode"
                value="destination"
                checked={paymentMode === 'destination'}
                onChange={() => {
                  setPaymentMode('destination');
                  setShowCurrencyTooltip(true);
                }}
                className="sr-only"
              />
              <span
                aria-hidden="true"
                className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${paymentMode === 'destination'
                  ? 'border-[var(--ds-primary)]'
                  : 'border-[var(--ds-gray-600)]'
                  }`}
              >
                {paymentMode === 'destination' && (
                  <span className="w-2.5 h-2.5 rounded-full bg-[var(--ds-primary)]" />
                )}
              </span>
              <span
                className={`text-sm text-[var(--ds-secondary)] ${paymentMode === 'destination' ? 'font-semibold' : 'font-normal'
                  }`}
              >
                Pago en destino
              </span>
            </label>
          </div>

          {(paymentMode === 'destination' || showCurrencyTooltip || currency !== 'COP') && (
            <div
              role="status"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-[var(--ds-radius-8)] bg-[var(--ds-primary-50)] text-[var(--ds-primary)] text-xs font-medium shadow-xs"
            >
              <Info className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Para pago en destino disponible únicamente en COP.</span>
            </div>
          )}
        </div>

        {/* Main Search Row (Compacto y completamente clickeable >= 56px) */}
        <div className="avia-hotel-form-row flex flex-col desk:flex-row items-stretch desk:items-center gap-2.5">
          {/* 1. Destino */}
          <div data-popover-owner="destination" className="relative flex-1 min-w-0">
            <div
              onClick={() => {
                setOpenPopover('destination');
                destInputRef.current?.focus();
              }}
              className={`min-h-[3.5rem] rounded-[var(--ds-radius-8)] border px-3 py-1.5 flex items-center gap-2 cursor-text transition-colors ${destinationError
                ? 'border-[var(--ds-destructive)] bg-[var(--ds-destructive-50)]/40'
                : openPopover === 'destination'
                  ? 'border-[var(--ds-secondary)] ring-2 ring-[var(--ds-secondary)]/15'
                  : 'border-[var(--color-avia-border)] hover:border-[var(--ds-gray-700)]'
                }`}
            >
              <InputField
                variant="search"
                inputRef={destInputRef}
                id="hotel-destination-input"
                type="text"
                label="¿A dónde viaja?"
                autoComplete="off"
                role="combobox"
                aria-autocomplete="list"
                state={destinationError ? 'error' : 'default'}
                isActive={openPopover === 'destination'}
                value={destination}
                onFocus={(e) => {
                  setOpenPopover('destination');
                  e.currentTarget.select();
                }}
                onChange={(e) => {
                  setDestination(e.target.value);
                  setDestinationError(null);
                  setOpenPopover('destination');
                }}
                onClear={() => {
                  setDestination('');
                  setOpenPopover('destination');
                }}
                clearButtonClassName="hidden desk:flex desk:w-7 desk:h-7 -mr-1 rounded-full text-[var(--ds-gray-700)] hover:bg-[var(--ds-surface)] hover:text-[var(--ds-secondary)] items-center justify-center cursor-pointer shrink-0 transition-colors"
                placeholder="Ciudad, hotel o zona de interés"
                aria-expanded={openPopover === 'destination'}
                leftIcon={
                  <FundamentalsIcon
                    name="location_on"
                    className={`w-5 h-5 shrink-0 transition-colors ${destinationError
                      ? 'text-[var(--ds-destructive)]'
                      : 'text-[var(--ds-secondary)]'
                      }`}
                  />
                }
              />
            </div>

            {destinationError && (
              <div
                role="alert"
                className="mt-1.5 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[var(--ds-radius-8)] bg-[var(--ds-destructive-50)] text-[var(--ds-destructive)] text-xs font-medium"
              >
                <FundamentalsIcon name="error" className="w-4 h-4 shrink-0" />
                <span>{destinationError}</span>
              </div>
            )}

            {/* Autocomplete Dropdown / Mobile Sheet */}
            <SearchLayerShell
              open={openPopover === 'destination'}
              isMobileViewport={isMobileViewport}
              title="Seleccionar destino"
              align="left"
              widthClass="tablet:w-full"
              maxHeightClass="tablet:max-h-[340px]"
              onClose={() => setOpenPopover(null)}
            >
              <div className="tablet:hidden mb-3">
                <InputField
                  type="text"
                  label="Destino"
                  value={destination}
                  onChange={(e) => {
                    setDestination(e.target.value);
                    setDestinationError(null);
                  }}
                  onClear={() => setDestination('')}
                  placeholder="¿A dónde desea viajar?"
                  aria-label="Buscar destino o alojamiento"
                  autoFocus
                  leftIcon={<FundamentalsIcon name="search" className="w-4 h-4" />}
                />
              </div>

              {filteredDestinations.length > 0 ? (
                <div className="space-y-3 pb-5 tablet:pb-0">
                  {filteredCities.length > 0 && (
                    <section aria-label="Ciudades y destinos">
                      <p className="px-2 pb-1 text-xs font-bold text-[var(--ds-primary)] flex items-center gap-1.5">
                        <FundamentalsIcon name="location_on" className="w-3.5 h-3.5" />
                        <span>Ciudades y zonas</span>
                      </p>
                      <ul className="space-y-0.5">
                        {filteredCities.map((item) => (
                          <li key={item.id}>
                            <button
                              type="button"
                              onClick={() => {
                                setDestination(`${item.label}, ${item.subtitle}`);
                                setDestinationError(null);
                                setOpenPopover(null);
                              }}
                              className="w-full min-h-[2.75rem] flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-left hover:bg-[var(--ds-surface)] transition-colors cursor-pointer"
                            >
                              <CountryFlag code={item.countryCode} size="md" />
                              <div className="min-w-0">
                                <p className="text-sm font-semibold text-[var(--ds-secondary)] truncate">
                                  {item.label}
                                </p>
                                <p className="text-xs leading-[1.4] text-[var(--ds-gray-700)] truncate">
                                  {item.subtitle}
                                </p>
                              </div>
                            </button>
                          </li>
                        ))}
                      </ul>
                    </section>
                  )}

                  {filteredCities.length > 0 && filteredHotels.length > 0 && (
                    <div className="border-t border-[var(--ds-gray-200)]" aria-hidden="true" />
                  )}

                  {filteredHotels.length > 0 && (
                    <section aria-label="Hoteles destacados">
                      <p className="px-2 pb-1 text-xs font-bold text-[var(--ds-secondary)] flex items-center gap-1.5">
                        <ConciergeBell className="w-3.5 h-3.5 text-[var(--ds-primary)]" aria-hidden="true" />
                        <span>Hoteles</span>
                      </p>
                      <ul className="space-y-0.5">
                        {filteredHotels.map((item) => (
                          <li key={item.id}>
                            <button
                              type="button"
                              onClick={() => {
                                setDestination(`${item.label}, ${item.subtitle}`);
                                setDestinationError(null);
                                setOpenPopover(null);
                              }}
                              className="w-full min-h-[2.75rem] flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-left hover:bg-[var(--ds-surface)] transition-colors cursor-pointer"
                            >
                              <CountryFlag code={item.countryCode} size="md" />
                              <div className="min-w-0">
                                <p className="text-sm font-semibold text-[var(--ds-secondary)] truncate">
                                  {item.label}
                                </p>
                                <p className="text-xs leading-[1.4] text-[var(--ds-gray-700)] truncate">
                                  {item.subtitle}
                                </p>
                              </div>
                            </button>
                          </li>
                        ))}
                      </ul>
                    </section>
                  )}
                </div>
              ) : (
                <p className="text-sm text-[var(--ds-gray-700)] py-4 text-center">
                  No encontramos coincidencias para &ldquo;{destination}&rdquo;.
                </p>
              )}
            </SearchLayerShell>
          </div>

          {/* 2 & 3. Entrada y Salida + Huéspedes y habitaciones (divulgación progresiva animada en Mobile tras interactuar o sin recarga) */}
          <div className="avia-mobile-disclosure" data-open={isMobileExpanded}>
            <div className="avia-mobile-disclosure-inner flex flex-col tablet:flex-row items-stretch gap-2.5 desk:w-[500px] wide:w-[540px] shrink-0">
              {/* Entrada y Salida */}
              <div data-popover-owner="dates" className="relative flex-1 min-w-0">
                <button
                  type="button"
                  onClick={() =>
                    setOpenPopover(openPopover === 'dates' ? null : 'dates')
                  }
                  aria-expanded={openPopover === 'dates'}
                  aria-haspopup="dialog"
                  className={`w-full min-h-[3.5rem] rounded-[var(--ds-radius-8)] border px-3 py-1.5 flex flex-col justify-center items-start text-left cursor-pointer transition-colors ${openPopover === 'dates'
                    ? 'border-[var(--ds-secondary)] ring-2 ring-[var(--ds-secondary)]/15'
                    : 'border-[var(--color-avia-border)] hover:border-[var(--ds-gray-700)]'
                    }`}
                >
                  <span className={`text-[12px] font-medium leading-[1.3] transition-colors ${openPopover === 'dates' ? 'text-[var(--ds-secondary)]' : 'text-[var(--ds-gray-800)]'}`}>
                    Entrada y salida
                  </span>
                  <div className="w-full flex items-center justify-between gap-2 min-h-[1.625rem]">
                    <span className="inline-flex items-center gap-1.5 text-sm text-[var(--ds-secondary)] truncate avia-tabular">
                      <FundamentalsIcon
                        name="calendar_month"
                        className="w-4 h-4 shrink-0 text-[var(--ds-secondary)] transition-colors"
                      />
                      <span className="truncate">{formatDisplayDate(checkIn)}</span>
                    </span>
                    <span
                      aria-hidden="true"
                      className="h-4 w-px bg-[var(--ds-gray-200)] shrink-0"
                    />
                    <span className="inline-flex items-center gap-1.5 text-sm text-[var(--ds-secondary)] truncate avia-tabular">
                      <FundamentalsIcon
                        name="calendar_month"
                        className="w-4 h-4 shrink-0 text-[var(--ds-secondary)] transition-colors"
                      />
                      <span className="truncate">{formatDisplayDate(checkOut)}</span>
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
                    routeSeed={destination || 'hotel'}
                    onChange={(nextIn, nextOut) => {
                      setCheckIn(nextIn);
                      setCheckOut(nextOut);
                    }}
                    onApply={() => {
                      trackClarityEvent('home_hotel_dates_apply');
                      setOpenPopover(null);
                    }}
                  />
                </SearchLayerShell>
              </div>

              {/* Huéspedes y habitaciones */}
              <div data-popover-owner="guests" className="relative flex-1 min-w-0">
                <button
                  type="button"
                  onClick={handleOpenGuests}
                  aria-expanded={openPopover === 'guests'}
                  aria-haspopup="dialog"
                  className={`w-full min-h-[3.5rem] rounded-[var(--ds-radius-8)] border px-3 py-1.5 flex flex-col justify-center items-start text-left cursor-pointer transition-colors ${openPopover === 'guests'
                    ? 'border-[var(--ds-secondary)] ring-2 ring-[var(--ds-secondary)]/15'
                    : 'border-[var(--color-avia-border)] hover:border-[var(--ds-gray-700)]'
                    }`}
                >
                  <span
                    className={`text-[12px] font-medium leading-[1.3] truncate whitespace-nowrap transition-colors ${openPopover === 'guests' ? 'text-[var(--ds-secondary)]' : 'text-[var(--ds-gray-800)]'
                      }`}
                  >
                    Huéspedes y habitaciones
                  </span>
                  <div className="w-full flex items-center justify-between gap-2 min-h-[1.625rem]">
                    <span className="inline-flex items-center gap-1.5 text-sm text-[var(--ds-secondary)] truncate avia-tabular">
                      <FundamentalsIcon
                        name="person"
                        className="w-4 h-4 shrink-0 text-[var(--ds-secondary)] transition-colors"
                      />
                      <span className="truncate">
                        {totalGuests}{' '}
                        {totalGuests === 1 ? 'huésped' : 'huéspedes'},{' '}
                        {rooms.length}{' '}
                        {rooms.length === 1 ? 'hab.' : 'habs.'}
                      </span>
                    </span>
                    <FundamentalsIcon
                      name="keyboard_arrow_down"
                      className={`w-4 h-4 shrink-0 text-[var(--ds-secondary)] transition-transform duration-200 ${openPopover === 'guests'
                        ? 'rotate-180'
                        : ''
                        }`}
                    />
                  </div>
                </button>

                <SearchLayerShell
                  open={openPopover === 'guests'}
                  isMobileViewport={isMobileViewport}
                  title="Huéspedes y habitaciones"
                  align="right"
                  widthClass="tablet:w-[372px]"
                  maxHeightClass="tablet:max-h-[480px]"
                  onClose={() => setOpenPopover(null)}
                >
                  <div className="flex-1 flex flex-col gap-4">

                    {draftRooms.map((room, rIdx) => (
                      <div
                        key={room.id}
                        className="space-y-3.5 pb-3 border-b border-dashed border-[var(--ds-gray-200)] last:border-b-0 last:pb-0"
                      >
                        <div className="flex items-center justify-between">
                          <p className="text-sm font-bold text-[var(--ds-secondary)]">
                            Habitación {rIdx + 1}
                          </p>
                          {draftRooms.length > 1 && (
                            <button
                              type="button"
                              onClick={() => handleRemoveRoom(rIdx)}
                              className="min-h-[2.75rem] px-2 text-xs font-medium text-[var(--ds-destructive)] hover:underline cursor-pointer"
                            >
                              Eliminar
                            </button>
                          )}
                        </div>

                        {/* Adultos (>= 44px touch targets) */}
                        <div className="flex items-center justify-between gap-3">
                          <div>
                            <div className="flex items-center gap-2 text-sm font-medium text-[var(--ds-secondary)]">
                              <Users className="w-[18px] h-[18px]" aria-hidden="true" />
                              <span>Adultos</span>
                            </div>
                            <p className="text-xs text-[var(--ds-gray-700)]">
                              18 años o más
                            </p>
                          </div>
                          <div className="flex items-center gap-2.5">
                            <button
                              type="button"
                              onClick={() => updateDraftAdults(rIdx, -1)}
                              disabled={room.adults <= 1}
                              aria-label={`Disminuir adultos en habitación ${rIdx + 1}`}
                              className="w-11 h-11 rounded-full bg-[var(--ds-white)] border border-[var(--color-avia-border)] flex items-center justify-center text-[var(--ds-secondary)] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed hover:border-[var(--ds-primary)] transition-colors"
                            >
                              <FundamentalsIcon name="remove" className="w-4 h-4" />
                            </button>
                            <span className="w-5 text-center text-base font-semibold text-[var(--ds-gray-900)] avia-tabular">
                              {room.adults}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateDraftAdults(rIdx, 1)}
                              disabled={draftTotalGuests >= 9}
                              aria-label={`Aumentar adultos en habitación ${rIdx + 1}`}
                              className="w-11 h-11 rounded-full bg-[var(--ds-white)] border border-[var(--color-avia-border)] flex items-center justify-center text-[var(--ds-secondary)] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed hover:border-[var(--ds-primary)] transition-colors"
                            >
                              <FundamentalsIcon name="add" className="w-4 h-4" />
                            </button>
                          </div>
                        </div>

                        {/* Niños (>= 44px touch targets) */}
                        <div className="flex items-center justify-between gap-3">
                          <div>
                            <div className="flex items-center gap-2 text-sm font-medium text-[var(--ds-secondary)]">
                              <Baby className="w-[18px] h-[18px]" aria-hidden="true" />
                              <span>Niños</span>
                            </div>
                            <p className="text-xs text-[var(--ds-gray-700)]">
                              De 0 a 17 años
                            </p>
                          </div>
                          <div className="flex items-center gap-2.5">
                            <button
                              type="button"
                              onClick={() => updateDraftChildren(rIdx, -1)}
                              disabled={room.childrenAges.length <= 0}
                              aria-label={`Disminuir niños en habitación ${rIdx + 1}`}
                              className="w-11 h-11 rounded-full bg-[var(--ds-white)] border border-[var(--color-avia-border)] flex items-center justify-center text-[var(--ds-secondary)] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed hover:border-[var(--ds-primary)] transition-colors"
                            >
                              <FundamentalsIcon name="remove" className="w-4 h-4" />
                            </button>
                            <span className="w-5 text-center text-base font-semibold text-[var(--ds-gray-900)] avia-tabular">
                              {room.childrenAges.length}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateDraftChildren(rIdx, 1)}
                              disabled={draftTotalGuests >= 9}
                              aria-label={`Aumentar niños en habitación ${rIdx + 1}`}
                              className="w-11 h-11 rounded-full bg-[var(--ds-white)] border border-[var(--color-avia-border)] flex items-center justify-center text-[var(--ds-secondary)] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed hover:border-[var(--ds-primary)] transition-colors"
                            >
                              <FundamentalsIcon name="add" className="w-4 h-4" />
                            </button>
                          </div>
                        </div>

                        {/* Edades de niños */}
                        {room.childrenAges.map((age, cIdx) => (
                          <div
                            key={`${room.id}-child-${cIdx}`}
                            className="flex items-center justify-between gap-3"
                          >
                            <label
                              htmlFor={`${room.id}-child-age-${cIdx}`}
                              className="text-sm font-medium text-[var(--ds-secondary)]"
                            >
                              Edad niño {cIdx + 1}
                            </label>
                            <select
                              id={`${room.id}-child-age-${cIdx}`}
                              value={age === null ? '' : String(age)}
                              onChange={(e) => {
                                const val = e.target.value;
                                if (val !== '') {
                                  updateChildAge(rIdx, cIdx, Number(val));
                                }
                              }}
                              className={`min-h-[2.75rem] w-[140px] px-3 rounded-[var(--ds-radius-8)] border text-sm bg-[var(--ds-white)] ${age === null && guestsError
                                ? 'border-[var(--ds-destructive)] text-[var(--ds-destructive)]'
                                : 'border-[var(--color-avia-border)] text-[var(--ds-secondary)]'
                                }`}
                            >
                              <option value="">Seleccionar</option>
                              {Array.from({ length: 18 }, (_, n) => (
                                <option key={n} value={n}>
                                  {n} {n === 1 ? 'año' : 'años'}
                                </option>
                              ))}
                            </select>
                          </div>
                        ))}
                      </div>
                    ))}

                    {guestsError && (
                      <div
                        role="alert"
                        className="flex items-center gap-1.5 text-xs font-medium text-[var(--ds-destructive)]"
                      >
                        <FundamentalsIcon name="error" className="w-4 h-4 shrink-0" />
                        <span>{guestsError}</span>
                      </div>
                    )}

                    {/* Info Notices */}
                    <div className="space-y-2">
                      <div className="flex items-start gap-2 p-2.5 rounded-[var(--ds-radius-8)] bg-[var(--ds-primary-50)] text-[var(--ds-primary)] text-xs leading-[1.45]">
                        <Info className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                        <span>
                          <strong>Importante:</strong> ingrese la edad que tendrá el
                          pasajero al momento de viajar, no la edad que tiene
                          actualmente.
                        </span>
                      </div>
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[var(--ds-radius-8)] bg-[var(--ds-primary-50)] text-[var(--ds-primary)] text-xs font-medium">
                        <Info className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>Máximo 9 pasajeros</span>
                      </div>
                    </div>

                    {/* Footer Actions (Solo Buscar es verde) */}
                    <div className="sticky bottom-0 bg-[var(--ds-white)] pt-3 pb-4 -mx-5 px-5 tablet:static tablet:mx-0 tablet:px-0 tablet:pb-0 tablet:pt-2 mt-auto flex items-center justify-between gap-3 border-t border-dashed border-[var(--ds-gray-200)]">
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        onClick={handleAddRoom}
                        disabled={draftRooms.length >= 4 || draftTotalGuests >= 9}
                        className="min-h-[2.75rem] px-4"
                      >
                        Añadir habitación
                      </Button>
                      <Button
                        type="button"
                        variant="primary"
                        size="sm"
                        onClick={handleApplyGuests}
                        className="min-h-[2.75rem] px-6"
                      >
                        Aplicar
                      </Button>
                    </div>
                  </div>
                </SearchLayerShell>
              </div>
            </div>
          </div>

          {/* 4. Submit Button (Único botón verde --ds-action) */}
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
