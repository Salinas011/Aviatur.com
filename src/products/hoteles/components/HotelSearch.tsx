import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '@aviatur/context/AppContext';
import {
  MapPin,
  Calendar,
  User,
  ChevronDown,
  ConciergeBell,
  Users,
  Baby,
  Plus,
  Minus,
  Info,
  AlertCircle,
  X,
} from 'lucide-react';

interface HotelDestinationOption {
  id: string;
  label: string;
  type: 'city' | 'hotel';
  city: string;
}

const HOTEL_DESTINATIONS: HotelDestinationOption[] = [
  {
    id: 'ctg-bol',
    label: 'Cartagena de Indias, Bolívar, Colombia (co)',
    type: 'city',
    city: 'Cartagena',
  },
  {
    id: 'ctg-diq',
    label: 'Cartagena de Indias, Dique, Colombia (co)',
    type: 'city',
    city: 'Cartagena',
  },
  {
    id: 'decameron-baru',
    label: 'Royal Decameron Barú, La Puntilla, Cartagena de Indias, BOL, Colombia (co)',
    type: 'hotel',
    city: 'Barú',
  },
  {
    id: 'holiday-inn-ctg',
    label: 'Holiday Inn Cartagena Morros (co)',
    type: 'hotel',
    city: 'Cartagena',
  },
  {
    id: 'hotel-las-islas',
    label: 'Hotel Las Islas, Isla Barú, Cartagena de Indias, Colombia (co)',
    type: 'hotel',
    city: 'Barú',
  },
  {
    id: 'bog-col',
    label: 'Bogotá, Cundinamarca, Colombia (co)',
    type: 'city',
    city: 'Bogotá',
  },
  {
    id: 'mde-col',
    label: 'Medellín, Antioquia, Colombia (co)',
    type: 'city',
    city: 'Medellín',
  },
  {
    id: 'mad-esp',
    label: 'Madrid, Comunidad de Madrid, España (es)',
    type: 'city',
    city: 'Madrid',
  },
  {
    id: 'par-fra',
    label: 'París, Isla de Francia, Francia (fr)',
    type: 'city',
    city: 'París',
  },
];

interface RoomConfig {
  id: string;
  adults: number;
  childrenAges: (number | null)[];
}

export interface HotelSearchProps {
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
  selectedDestination,
  onSearchSubmit,
}) => {
  const { currency, performHotelSearch, showToast } = useApp();

  const [paymentMode, setPaymentMode] = useState<'online' | 'destination'>('online');
  const [showCurrencyTooltip, setShowCurrencyTooltip] = useState(false);

  const [destination, setDestination] = useState('');
  const [destinationError, setDestinationError] = useState<string | null>(null);

  const [checkIn, setCheckIn] = useState('2026-03-13');
  const [checkOut, setCheckOut] = useState('2026-03-18');

  const [rooms, setRooms] = useState<RoomConfig[]>([
    { id: 'room-1', adults: 2, childrenAges: [] },
  ]);
  const [draftRooms, setDraftRooms] = useState<RoomConfig[]>(rooms);
  const [guestsError, setGuestsError] = useState<string | null>(null);

  const [openPopover, setOpenPopover] = useState<
    null | 'destination' | 'dates' | 'guests'
  >(null);

  const formRef = useRef<HTMLFormElement>(null);
  const destInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (selectedDestination) {
      setDestination(selectedDestination);
      setDestinationError(null);
    }
  }, [selectedDestination]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (formRef.current && !formRef.current.contains(e.target as Node)) {
        setOpenPopover(null);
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
  }, []);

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
      item.city.toLowerCase().includes(q)
    );
  });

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
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!destination.trim()) {
      setDestinationError('Por favor, ingrese una ciudad, hotel o zona de interés.');
      setOpenPopover('destination');
      destInputRef.current?.focus();
      return;
    }
    setDestinationError(null);
    setOpenPopover(null);
    const totalAdults = rooms.reduce((sum, r) => sum + r.adults, 0);
    const totalChildren = rooms.reduce((sum, r) => sum + r.childrenAges.length, 0);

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
  };

  return (
    <div className="w-full max-w-[1280px] mx-auto px-4 sm:px-8 relative z-20">
      <form
        ref={formRef}
        onSubmit={handleSubmit}
        noValidate
        className="bg-[var(--ds-white)] rounded-[var(--ds-radius-16)] shadow-[0_1px_7px_rgba(0,0,0,0.1)] p-4 sm:p-5 space-y-4"
      >
        {/* Top Row: Payment Mode Radios + Currency Tooltip */}
        <div className="relative flex flex-wrap items-center justify-between gap-3 py-1">
          <div
            className="flex flex-wrap items-center gap-5"
            role="radiogroup"
            aria-label="Modalidad de pago"
          >
            <label className="inline-flex items-center gap-2 cursor-pointer min-h-[36px]">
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
                className={`text-sm sm:text-base text-[var(--ds-secondary)] ${paymentMode === 'online' ? 'font-semibold' : 'font-normal'
                  }`}
              >
                Pago en línea
              </span>
            </label>

            <label className="inline-flex items-center gap-2 cursor-pointer min-h-[36px]">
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
                className={`text-sm sm:text-base text-[var(--ds-secondary)] ${paymentMode === 'destination' ? 'font-semibold' : 'font-normal'
                  }`}
              >
                Pago en destino
              </span>
            </label>
          </div>

          {(paymentMode === 'destination' || showCurrencyTooltip || currency !== 'COP') && (
            <div
              role="status"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-[var(--ds-radius-8)] bg-[var(--ds-primary-50)] text-[var(--ds-primary)] text-xs sm:text-sm font-medium shadow-sm"
            >
              <Info className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Para pago en destino disponible únicamente en COP.</span>
            </div>
          )}
        </div>

        {/* Main Search Row */}
        <div className="flex flex-col desk:flex-row items-stretch desk:items-center gap-3.5">
          {/* 1. Destino */}
          <div className="relative flex-1 min-w-0">
            <div
              onClick={() => {
                setOpenPopover('destination');
                destInputRef.current?.focus();
              }}
              className={`h-auto min-h-[88px] desk:h-[121px] rounded-[var(--ds-radius-8)] border px-4 py-4 flex items-center gap-2.5 cursor-text transition-colors ${destinationError
                  ? 'border-[var(--ds-destructive)] bg-[var(--ds-destructive-50)]/30'
                  : openPopover === 'destination'
                    ? 'border-[var(--ds-primary)]'
                    : 'border-[var(--ds-gray-200)] hover:border-[var(--ds-gray-600)]'
                }`}
            >
              <MapPin
                className="w-6 h-6 text-[var(--ds-gray-800)] shrink-0"
                aria-hidden="true"
              />
              <div className="flex-1 min-w-0 flex flex-col gap-1">
                <label
                  htmlFor="hotel-destination-input"
                  className="text-xs font-medium text-[var(--ds-gray-800)] leading-[1.5]"
                >
                  ¿A dónde va?
                </label>
                <input
                  ref={destInputRef}
                  id="hotel-destination-input"
                  type="text"
                  value={destination}
                  onFocus={() => setOpenPopover('destination')}
                  onChange={(e) => {
                    setDestination(e.target.value);
                    setDestinationError(null);
                    setOpenPopover('destination');
                  }}
                  placeholder="Ciudad, hoteles, zonas de interés"
                  autoComplete="off"
                  aria-expanded={openPopover === 'destination'}
                  aria-invalid={Boolean(destinationError)}
                  className="w-full bg-transparent border-0 p-0 text-xl sm:text-2xl desk:text-[30px] font-bold text-[var(--ds-secondary)] placeholder:text-[#D1D1D1] focus:outline-none leading-[1.3] truncate"
                />
              </div>
              {destination && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setDestination('');
                    destInputRef.current?.focus();
                  }}
                  aria-label="Limpiar destino"
                  className="p-1.5 rounded-full text-[var(--ds-gray-700)] hover:bg-[var(--ds-gray-100)] cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {destinationError && (
              <div
                role="alert"
                className="mt-1.5 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[var(--ds-radius-8)] bg-[var(--ds-destructive-50)] text-[var(--ds-destructive)] text-xs font-medium shadow-sm"
              >
                <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{destinationError}</span>
              </div>
            )}

            {/* Autocomplete Dropdown */}
            {openPopover === 'destination' && (
              <div
                role="listbox"
                aria-label="Sugerencias de destino"
                className="absolute left-0 right-0 top-[calc(100%+8px)] bg-[var(--ds-white)] rounded-[var(--ds-radius-16)] shadow-[0_1px_14px_1px_rgba(0,0,0,0.12)] border border-[var(--ds-gray-200)] p-4 z-40 max-h-[280px] overflow-y-auto animate-fade-in"
              >
                {filteredDestinations.length > 0 ? (
                  <ul className="space-y-1">
                    {filteredDestinations.map((item) => (
                      <li key={item.id}>
                        <button
                          type="button"
                          onClick={() => {
                            setDestination(item.label);
                            setDestinationError(null);
                            setOpenPopover(null);
                          }}
                          className="w-full flex items-center gap-2.5 px-2 py-2.5 rounded-[var(--ds-radius-8)] text-left text-sm sm:text-base text-[var(--ds-secondary)] hover:bg-[var(--ds-surface)] transition-colors cursor-pointer"
                        >
                          {item.type === 'city' ? (
                            <MapPin
                              className="w-5 h-5 text-[var(--ds-gray-800)] shrink-0"
                              aria-hidden="true"
                            />
                          ) : (
                            <ConciergeBell
                              className="w-5 h-5 text-[var(--ds-gray-800)] shrink-0"
                              aria-hidden="true"
                            />
                          )}
                          <span className="truncate">{item.label}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-[var(--ds-gray-700)] py-2">
                    No se encontraron coincidencias para "{destination}".
                  </p>
                )}
              </div>
            )}
          </div>

          {/* 2 & 3. Entrada y Salida + Huéspedes y habitaciones */}
          <div className="flex flex-col tablet:flex-row items-stretch gap-3 desk:w-[580px] wide:w-[636px] shrink-0">
            {/* Entrada y Salida */}
            <div className="relative flex-1 min-w-0">
              <button
                type="button"
                onClick={() =>
                  setOpenPopover(openPopover === 'dates' ? null : 'dates')
                }
                aria-expanded={openPopover === 'dates'}
                className={`w-full h-auto min-h-[82px] desk:h-[121px] rounded-[var(--ds-radius-8)] border px-4 py-3 flex flex-col justify-center items-start gap-1 text-left cursor-pointer transition-colors ${openPopover === 'dates'
                    ? 'border-[var(--ds-primary)]'
                    : 'border-[var(--ds-gray-200)] hover:border-[var(--ds-gray-600)]'
                  }`}
              >
                <span className="text-xs font-medium text-[var(--ds-gray-800)] leading-[1.5]">
                  Entrada y Salida
                </span>
                <div className="w-full flex items-center justify-between gap-2 min-h-[40px] px-1">
                  <span className="inline-flex items-center gap-2 text-sm sm:text-base text-[var(--ds-secondary)] truncate">
                    <Calendar
                      className="w-[18px] h-[18px] text-[var(--ds-gray-800)] shrink-0"
                      aria-hidden="true"
                    />
                    <span className="truncate">{formatDisplayDate(checkIn)}</span>
                  </span>
                  <span
                    aria-hidden="true"
                    className="h-5 w-px bg-[var(--ds-gray-200)] shrink-0"
                  />
                  <span className="inline-flex items-center gap-2 text-sm sm:text-base text-[var(--ds-secondary)] truncate">
                    <Calendar
                      className="w-[18px] h-[18px] text-[var(--ds-gray-800)] shrink-0"
                      aria-hidden="true"
                    />
                    <span className="truncate">{formatDisplayDate(checkOut)}</span>
                  </span>
                </div>
              </button>

              {openPopover === 'dates' && (
                <div className="absolute left-0 sm:left-auto sm:right-0 top-[calc(100%+8px)] w-full sm:w-[340px] bg-[var(--ds-white)] rounded-[var(--ds-radius-16)] shadow-[0_1px_14px_1px_rgba(0,0,0,0.12)] border border-[var(--ds-gray-200)] p-4 z-40 space-y-4 animate-fade-in">
                  <p className="text-sm font-bold text-[var(--ds-secondary)]">
                    Seleccione las fechas de su estadía
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="hotel-checkin"
                        className="block text-xs font-medium text-[var(--ds-gray-800)] mb-1"
                      >
                        Entrada
                      </label>
                      <input
                        id="hotel-checkin"
                        type="date"
                        value={checkIn}
                        onChange={(e) => {
                          const val = e.target.value;
                          setCheckIn(val);
                          if (checkOut && val > checkOut) {
                            setCheckOut(val);
                          }
                        }}
                        className="w-full min-h-[44px] px-3 rounded-[var(--ds-radius-8)] border border-[var(--ds-gray-200)] text-sm text-[var(--ds-secondary)]"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="hotel-checkout"
                        className="block text-xs font-medium text-[var(--ds-gray-800)] mb-1"
                      >
                        Salida
                      </label>
                      <input
                        id="hotel-checkout"
                        type="date"
                        min={checkIn}
                        value={checkOut}
                        onChange={(e) => setCheckOut(e.target.value)}
                        className="w-full min-h-[44px] px-3 rounded-[var(--ds-radius-8)] border border-[var(--ds-gray-200)] text-sm text-[var(--ds-secondary)]"
                      />
                    </div>
                  </div>
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => setOpenPopover(null)}
                      className="min-h-[40px] px-5 py-2 rounded-full bg-[var(--ds-action)] hover:bg-[var(--ds-action-hover)] text-white text-sm font-medium cursor-pointer transition-colors"
                    >
                      Aplicar
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Huéspedes y habitaciones */}
            <div className="relative flex-1 min-w-0">
              <button
                type="button"
                onClick={handleOpenGuests}
                aria-expanded={openPopover === 'guests'}
                className={`w-full h-auto min-h-[82px] desk:h-[121px] rounded-[var(--ds-radius-8)] border px-4 py-3 flex flex-col justify-center items-start gap-1 text-left cursor-pointer transition-colors ${openPopover === 'guests'
                    ? 'border-[var(--ds-primary)]'
                    : 'border-[var(--ds-gray-200)] hover:border-[var(--ds-gray-600)]'
                  }`}
              >
                <span className="text-xs font-medium text-[var(--ds-gray-800)] leading-[1.5]">
                  Huéspedes y habitaciones
                </span>
                <div className="w-full flex items-center justify-between gap-2 min-h-[40px] px-1">
                  <span className="inline-flex items-center gap-2 text-sm sm:text-base text-[var(--ds-secondary)] truncate">
                    <User
                      className="w-5 h-5 text-[var(--ds-gray-800)] shrink-0"
                      aria-hidden="true"
                    />
                    <span className="truncate">
                      {totalGuests}{' '}
                      {totalGuests === 1 ? 'huésped' : 'huéspedes'},{' '}
                      {rooms.length}{' '}
                      {rooms.length === 1 ? 'habitación' : 'habitaciones'}
                    </span>
                  </span>
                  <ChevronDown
                    className={`w-5 h-5 text-[var(--ds-gray-800)] shrink-0 transition-transform ${openPopover === 'guests' ? 'rotate-180' : ''
                      }`}
                    aria-hidden="true"
                  />
                </div>
              </button>

              {openPopover === 'guests' && (
                <div
                  role="dialog"
                  aria-label="Configurar huéspedes y habitaciones"
                  className="fixed inset-x-4 bottom-4 sm:inset-auto sm:absolute sm:right-0 sm:top-[calc(100%+8px)] sm:w-[372px] bg-[var(--ds-white)] rounded-[var(--ds-radius-16)] shadow-[0_1px_14px_1px_rgba(0,0,0,0.16)] border border-[var(--ds-gray-200)] p-5 z-50 space-y-4 max-h-[80dvh] overflow-y-auto animate-fade-in"
                >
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
                            className="text-xs font-medium text-[var(--ds-destructive)] hover:underline cursor-pointer"
                          >
                            Eliminar
                          </button>
                        )}
                      </div>

                      {/* Adultos */}
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2 text-base font-medium text-[var(--ds-secondary)]">
                            <Users className="w-[18px] h-[18px]" aria-hidden="true" />
                            <span>Adultos</span>
                          </div>
                          <p className="text-sm text-[var(--ds-gray-700)]">
                            18 años o más
                          </p>
                        </div>
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => updateDraftAdults(rIdx, -1)}
                            disabled={room.adults <= 1}
                            aria-label={`Disminuir adultos en habitación ${rIdx + 1}`}
                            className="w-10 h-10 rounded-full bg-white shadow-[0_1px_14px_1px_rgba(0,0,0,0.1)] flex items-center justify-center text-[var(--ds-secondary)] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                          >
                            <Minus className="w-4 h-4" />
                          </button>
                          <span className="w-5 text-center text-base font-semibold text-[#2F2F2F]">
                            {room.adults}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateDraftAdults(rIdx, 1)}
                            disabled={draftTotalGuests >= 9}
                            aria-label={`Aumentar adultos en habitación ${rIdx + 1}`}
                            className="w-10 h-10 rounded-full bg-white shadow-[0_1px_14px_1px_rgba(0,0,0,0.1)] flex items-center justify-center text-[var(--ds-secondary)] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      {/* Niños */}
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2 text-base font-medium text-[var(--ds-secondary)]">
                            <Baby className="w-[18px] h-[18px]" aria-hidden="true" />
                            <span>Niños</span>
                          </div>
                          <p className="text-sm text-[var(--ds-gray-700)]">
                            De 0 a 17 años
                          </p>
                        </div>
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => updateDraftChildren(rIdx, -1)}
                            disabled={room.childrenAges.length <= 0}
                            aria-label={`Disminuir niños en habitación ${rIdx + 1}`}
                            className="w-10 h-10 rounded-full bg-white shadow-[0_1px_14px_1px_rgba(0,0,0,0.1)] flex items-center justify-center text-[var(--ds-secondary)] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                          >
                            <Minus className="w-4 h-4" />
                          </button>
                          <span className="w-5 text-center text-base font-semibold text-[#2F2F2F]">
                            {room.childrenAges.length}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateDraftChildren(rIdx, 1)}
                            disabled={draftTotalGuests >= 9}
                            aria-label={`Aumentar niños en habitación ${rIdx + 1}`}
                            className="w-10 h-10 rounded-full bg-white shadow-[0_1px_14px_1px_rgba(0,0,0,0.1)] flex items-center justify-center text-[var(--ds-secondary)] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                          >
                            <Plus className="w-4 h-4" />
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
                            className={`min-h-[42px] w-[140px] px-3 rounded-[var(--ds-radius-8)] border text-sm bg-white ${age === null && guestsError
                                ? 'border-[var(--ds-destructive)] text-[var(--ds-destructive)]'
                                : 'border-[var(--ds-gray-200)] text-[var(--ds-secondary)]'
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
                      <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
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

                  {/* Footer Actions */}
                  <div className="flex items-center justify-between gap-3 pt-2 border-t border-dashed border-[var(--ds-gray-200)]">
                    <button
                      type="button"
                      onClick={handleAddRoom}
                      disabled={draftRooms.length >= 4 || draftTotalGuests >= 9}
                      className="min-h-[44px] px-4 py-2 rounded-full bg-white shadow-[0_1px_14px_1px_rgba(0,0,0,0.1)] text-sm font-medium text-[var(--ds-secondary)] hover:bg-[var(--ds-surface)] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed transition-colors"
                    >
                      Añadir habitación
                    </button>
                    <button
                      type="button"
                      onClick={handleApplyGuests}
                      className="min-h-[44px] px-6 py-2 rounded-full bg-[var(--ds-action)] hover:bg-[var(--ds-action-hover)] text-white text-sm font-medium cursor-pointer transition-colors"
                    >
                      Aplicar
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* 4. Submit Button */}
          <div className="shrink-0">
            <button
              type="submit"
              className="w-full desk:w-auto min-h-[52px] px-6 py-3.5 rounded-full bg-[var(--ds-action)] hover:bg-[var(--ds-action-hover)] text-white text-base sm:text-lg font-medium transition-colors cursor-pointer"
            >
              Buscar
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
