import React, { createContext, useContext, useState, useEffect } from 'react';
import type {
  User,
  BillingInfo,
  Reservation,
  PaymentCard,
  Passenger,
  RoutePath,
  ToastNotification,
  DocType,
  CardBrand,
  CurrencyCode,
  SearchVertical,
  FlightSearchQuery,
  FlightOffer,
} from '@shared/types';
import type {
  HotelCheckoutDraft,
  HotelRoomDetail,
  HotelSearchSession,
  SelectedHotelSnapshot,
} from '@products/hoteles/types';
import {
  initialUser,
  initialBillingProfiles,
  initialCards,
  initialPassengers,
} from '../data/accountMockData';
import { initialReservations } from '@products/registry';

const STORAGE_KEY = 'aviatur_app_state_v4';
const PREVIOUS_STORAGE_KEYS = ['aviatur_app_state_v3', 'aviatur_app_state_v2', 'aviatur_app_state_v1'] as const;

interface PersistedState {
  isAuthenticated?: boolean;
  user?: User;
  billingInfo?: BillingInfo | null;
  billingProfiles?: BillingInfo[];
  reservations?: Reservation[];
  cards?: PaymentCard[];
  passengers?: Passenger[];
  currency?: CurrencyCode;
  recentSearches?: FlightSearchQuery[];
  lastHotelSearch?: HotelSearchSession | null;
  recentHotelSearches?: HotelSearchSession[];
  selectedHotelForRoomList?: SelectedHotelSnapshot | null;
  hotelCheckoutDraft?: HotelCheckoutDraft | null;
}

function loadPersisted(): PersistedState {
  try {
    const rawCurrent = localStorage.getItem(STORAGE_KEY);
    if (rawCurrent) return JSON.parse(rawCurrent);

    for (const prevKey of PREVIOUS_STORAGE_KEYS) {
      const rawPrev = localStorage.getItem(prevKey);
      if (rawPrev) {
        const prev = JSON.parse(rawPrev) as PersistedState;
        return {
          isAuthenticated: prev.isAuthenticated,
          user: prev.user,
          billingInfo: prev.billingInfo,
          billingProfiles: prev.billingProfiles,
          cards: prev.cards,
          passengers: prev.passengers,
          currency: prev.currency,
          recentSearches: prev.recentSearches,
        };
      }
    }

    return {};
  } catch {
    return {};
  }
}

interface AppContextType {
  currentRoute: RoutePath;
  navigateTo: (route: RoutePath, options?: { openAdd?: boolean }) => void;
  pendingAddRoute: RoutePath | null;
  clearPendingAddRoute: () => void;

  currency: CurrencyCode;
  setCurrency: (c: CurrencyCode) => void;

  activeVertical: SearchVertical;
  setActiveVertical: (v: SearchVertical) => void;

  lastSearch: FlightSearchQuery | null;
  sessionFlightSearch: FlightSearchQuery | null;
  recentSearches: FlightSearchQuery[];
  performSearch: (query: FlightSearchQuery) => void;
  removeRecentSearch: (idx: number) => void;
  clearRecentSearches: () => void;

  lastHotelSearch: HotelSearchSession | null;
  sessionHotelSearch: HotelSearchSession | null;
  recentHotelSearches: HotelSearchSession[];
  selectedHotelForRoomList: SelectedHotelSnapshot | null;
  hotelCheckoutDraft: HotelCheckoutDraft | null;
  performHotelSearch: (query: HotelSearchSession) => void;
  removeRecentHotelSearch: (idx: number) => void;
  selectHotelForRoomList: (hotel: SelectedHotelSnapshot) => void;
  startHotelCheckout: (draft: HotelCheckoutDraft) => void;
  completeHotelCheckout: (payload: {
    hotelName: string;
    hotelLocation: string;
    checkIn: string;
    checkOut: string;
    nights: number;
    rooms: HotelRoomDetail[];
    guestNames: string[];
    totalFare: number;
    paymentMethod?: 'Tarjeta' | 'Efectivo';
  }) => void;

  selectedOffer: FlightOffer | null;
  selectOfferForCheckout: (offer: FlightOffer) => void;
  completeCheckout: (
    passengerNames: string[],
    pricing?: {
      baseFare: number;
      taxes: number;
      ancillaries: number;
      giftCardDiscount: number;
      totalFare: number;
    }
  ) => void;

  isAuthenticated: boolean;
  login: (docNumber?: string, displayName?: string) => void;
  logout: () => void;
  isLoginModalOpen: boolean;
  setIsLoginModalOpen: (open: boolean) => void;

  user: User;
  updateUser: (updated: Partial<User>) => void;
  billingInfo: BillingInfo | null;
  updateBillingInfo: (updated: BillingInfo) => void;
  billingProfiles: BillingInfo[];
  addBillingProfile: (profile: Omit<BillingInfo, 'id'>) => void;
  updateBillingProfile: (id: string, profile: Partial<BillingInfo>) => void;
  deleteBillingProfile: (id: string) => void;
  setDefaultBillingProfile: (id: string) => void;

  reservations: Reservation[];
  selectedReservation: Reservation | null;
  setSelectedReservation: (res: Reservation | null) => void;
  cancelReservation: (id: string) => void;

  cards: PaymentCard[];
  addCard: (card: {
    docType: DocType;
    docNumber: string;
    firstName: string;
    lastName: string;
    rawNumber: string;
    expiry: string;
    brand: CardBrand;
    isDefault?: boolean;
  }) => void;
  deleteCard: (id: string) => void;
  setDefaultCard: (id: string) => void;

  passengers: Passenger[];
  addPassenger: (passenger: Omit<Passenger, 'id'>) => void;
  updatePassenger: (id: string, passenger: Partial<Passenger>) => void;
  deletePassenger: (id: string) => void;
  setOwnerPassenger: (id: string) => void;

  toasts: ToastNotification[];
  showToast: (title: string, message: string, type?: 'success' | 'error' | 'info') => void;
  removeToast: (id: string) => void;

  isDashboardFormOpen: boolean;
  setDashboardFormOpen: (open: boolean) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const saved = loadPersisted();

  const [currentRoute, setCurrentRoute] = useState<RoutePath>('home');
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(saved.isAuthenticated ?? false);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState<boolean>(false);

  const [currency, setCurrency] = useState<CurrencyCode>(saved.currency ?? 'COP');
  const [activeVertical, setActiveVertical] = useState<SearchVertical>('Vuelos');
  const [lastSearch, setLastSearch] = useState<FlightSearchQuery | null>(
    saved.recentSearches?.[0] ?? null
  );
  const [sessionFlightSearch, setSessionFlightSearch] = useState<FlightSearchQuery | null>(null);
  const [recentSearches, setRecentSearches] = useState<FlightSearchQuery[]>(
    saved.recentSearches ?? []
  );
  const [lastHotelSearch, setLastHotelSearch] = useState<HotelSearchSession | null>(
    saved.lastHotelSearch ?? saved.recentHotelSearches?.[0] ?? null
  );
  const [sessionHotelSearch, setSessionHotelSearch] = useState<HotelSearchSession | null>(null);
  const [recentHotelSearches, setRecentHotelSearches] = useState<HotelSearchSession[]>(
    saved.recentHotelSearches ?? []
  );
  const [selectedHotelForRoomList, setSelectedHotelForRoomList] =
    useState<SelectedHotelSnapshot | null>(saved.selectedHotelForRoomList ?? null);
  const [hotelCheckoutDraft, setHotelCheckoutDraft] =
    useState<HotelCheckoutDraft | null>(saved.hotelCheckoutDraft ?? null);
  const [selectedOffer, setSelectedOffer] = useState<FlightOffer | null>(null);

  const [user, setUser] = useState<User>(() => {
    if (!saved.user) return initialUser;
    const mergedUser: User = {
      ...initialUser,
      ...saved.user,
      name: saved.user.name || initialUser.name,
      lastName: saved.user.lastName || initialUser.lastName,
      email: saved.user.email || initialUser.email,
    };
    if (
      mergedUser.name === 'Juan' &&
      (mergedUser.lastName === 'Lopez' || mergedUser.lastName === 'Lopes')
    ) {
      return {
        ...mergedUser,
        name: initialUser.name,
        lastName: initialUser.lastName,
        email: initialUser.email,
      };
    }
    return mergedUser;
  });
  const [billingProfiles, setBillingProfiles] = useState<BillingInfo[]>(
    saved.billingProfiles ??
    (saved.billingInfo
      ? [{ ...saved.billingInfo, id: saved.billingInfo.id || 'bill-01', isDefault: true }]
      : initialBillingProfiles)
  );
  const billingInfo = billingProfiles.find((b) => b.isDefault) ?? billingProfiles[0] ?? null;
  const [reservations, setReservations] = useState<Reservation[]>(() => {
    if (!saved.reservations) return initialReservations;
    const savedIds = new Set(saved.reservations.map((r) => r.id));
    const normalizedSaved = saved.reservations.map((r) => {
      let updated = r.monthGroup === 'Viajes anteriores' ? { ...r, monthGroup: 'Historial' } : r;
      const freshById = initialReservations.find((init) => init.id === updated.id);
      if (freshById?.itinerary) {
        const missingReturn = Boolean(freshById.itinerary.returnLeg && !updated.itinerary?.returnLeg);
        const missingSubLegs = Boolean(
          (freshById.itinerary.subLegs && !updated.itinerary?.subLegs) ||
          (freshById.itinerary.returnLeg?.subLegs && !updated.itinerary?.returnLeg?.subLegs) ||
          (updated.category === 'Tren' && (updated.itinerary?.policies || updated.itinerary?.fareBenefits))
        );
        const missingRichMeta = Boolean(
          (freshById.itinerary.fareName && !updated.itinerary?.fareName) ||
          (freshById.itinerary.policies && !updated.itinerary?.policies) ||
          (freshById.itinerary.originAirport && !updated.itinerary?.originAirport) ||
          (freshById.itinerary.legs?.[0]?.fareName && !updated.itinerary?.legs?.[0]?.fareName)
        );
        if (
          !updated.itinerary?.baggage ||
          !updated.itinerary?.departureDate ||
          (freshById.itinerary.layovers && !updated.itinerary?.layovers) ||
          missingReturn ||
          missingSubLegs ||
          missingRichMeta ||
          (freshById.itinerary.legs && !updated.itinerary?.legs)
        ) {
          updated = { ...updated, itinerary: freshById.itinerary };
        }
      }
      if (
        freshById?.assignedPassengers &&
        updated.assignedPassengers?.some(
          (p) => (!p.includes('Adulto') && !p.includes('Niño')) || p.includes('Asiento')
        )
      ) {
        updated = { ...updated, assignedPassengers: freshById.assignedPassengers };
      }
      if (
        freshById?.tripDetails &&
        updated.tripDetails &&
        !updated.tripDetails.checkIn &&
        !updated.tripDetails.cabinSummary &&
        !updated.tripDetails.pickupDetails &&
        !updated.tripDetails.includedItems &&
        !updated.tripDetails.redemptionInfo &&
        !updated.tripDetails.importantNotes
      ) {
        if (
          freshById.tripDetails.checkIn ||
          freshById.tripDetails.cabinSummary ||
          freshById.tripDetails.pickupDetails ||
          freshById.tripDetails.includedItems ||
          freshById.tripDetails.redemptionInfo ||
          freshById.tripDetails.importantNotes
        ) {
          updated = { ...updated, tripDetails: freshById.tripDetails };
        }
      }
      if (
        freshById &&
        (!/^ON\d{4}-PN\d{4}$/.test(updated.reference) ||
          (freshById.roomLocators && !updated.roomLocators) ||
          (freshById.roomDetails && !updated.roomDetails))
      ) {
        updated = {
          ...updated,
          reference: freshById.reference,
          ...(freshById.roomLocators ? { roomLocators: freshById.roomLocators } : {}),
          ...(freshById.roomDetails
            ? {
              roomDetails: freshById.roomDetails,
              description: freshById.description,
              assignedPassengers: freshById.assignedPassengers,
            }
            : {}),
        };
      }
      if (freshById?.assistanceVouchers && !updated.assistanceVouchers) {
        updated = {
          ...updated,
          reference: freshById.reference,
          assistanceVouchers: freshById.assistanceVouchers,
          assignedPassengers: freshById.assignedPassengers,
        };
      }
      if (
        freshById?.paymentInfo &&
        (!updated.paymentInfo ||
          (!updated.paymentInfo.transactionDate && freshById.paymentInfo.transactionDate))
      ) {
        updated = {
          ...updated,
          paymentInfo: freshById.paymentInfo,
        };
      }
      if (
        freshById?.paymentTransactions &&
        (!updated.paymentTransactions ||
          (updated.id === 'res-18' &&
            (!updated.paymentTransactions[0]?.cardBrand ||
              !updated.paymentTransactions[1]?.reason ||
              updated.paymentTransactions[0]?.concept === 'Pago del servicio')))
      ) {
        updated = {
          ...updated,
          paymentTransactions: freshById.paymentTransactions,
          adminFeeBase: freshById.adminFeeBase,
          adminFeeTax: freshById.adminFeeTax,
        };
      }
      if ('passengerDocuments' in updated) {
        const clean = { ...updated } as Record<string, unknown>;
        delete clean.passengerDocuments;
        updated = clean as unknown as Reservation;
      }
      if (
        freshById?.tripDetails &&
        ((updated.category === 'Auto' &&
          (updated.tripDetails?.dateSummary === '4 al 9 Feb. 27' ||
            updated.tripDetails?.pickupDetails?.includes('Terminal MIA'))) ||
          (updated.category === 'Parque' && updated.tripDetails?.locationSummary === '3 días · Orlando, FL') ||
          (updated.category === 'Paquete' && !updated.tripDetails?.checkIn))
      ) {
        updated = {
          ...updated,
          tripDetails: freshById.tripDetails,
        };
      }
      if (updated.category === 'Tarjeta regalo' && updated.status === 'Aprobada') {
        updated = {
          ...updated,
          isUpcoming: false,
          monthGroup: 'Historial',
          ...(freshById && !updated.issueDate
            ? {
              purchaseDate: freshById.purchaseDate,
              issueDate: freshById.issueDate,
              reference: freshById.reference,
              description: freshById.description,
              routeTitle: freshById.routeTitle,
              tripDetails: freshById.tripDetails,
            }
            : {}),
        };
      }
      return updated;
    });
    return [
      ...normalizedSaved,
      ...initialReservations.filter((r) => !savedIds.has(r.id)),
    ];
  });
  const [selectedReservation, setSelectedReservation] = useState<Reservation | null>(null);
  const [cards, setCards] = useState<PaymentCard[]>(() => {
    if (!saved.cards) return initialCards;
    const savedIds = new Set(saved.cards.map((c) => c.id));
    const hasSavedDefault = saved.cards.some((c) => c.isDefault);
    const merged = [
      ...saved.cards,
      ...initialCards
        .filter((c) => !savedIds.has(c.id))
        .map((c) => (hasSavedDefault ? { ...c, isDefault: false } : c)),
    ];
    let seenDefault = false;
    return merged.map((c, idx) => {
      if (c.isDefault && !seenDefault) {
        seenDefault = true;
        return c;
      }
      if (!seenDefault && idx === merged.length - 1 && merged.length > 0) {
        return c;
      }
      return c.isDefault ? { ...c, isDefault: false } : c;
    });
  });
  const [passengers, setPassengers] = useState<Passenger[]>(saved.passengers ?? initialPassengers);
  const [toasts, setToasts] = useState<ToastNotification[]>([]);
  const [isDashboardFormOpen, setDashboardFormOpen] = useState<boolean>(false);
  const [pendingAddRoute, setPendingAddRoute] = useState<RoutePath | null>(null);

  // Persist changes to localStorage
  useEffect(() => {
    try {
      const payload: PersistedState = {
        isAuthenticated,
        user,
        billingInfo,
        billingProfiles,
        reservations,
        cards,
        passengers,
        currency,
        recentSearches,
        lastHotelSearch,
        recentHotelSearches,
        selectedHotelForRoomList,
        hotelCheckoutDraft,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // ignore quota errors
    }
  }, [isAuthenticated, user, billingInfo, billingProfiles, reservations, cards, passengers, currency, recentSearches, lastHotelSearch, recentHotelSearches, selectedHotelForRoomList, hotelCheckoutDraft]);

  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.replace('#/', '').replace('#', '');
      const validRoutes: RoutePath[] = [
        'home',
        'agencia',
        'resultados',
        'checkout',
        'hoteles/disponibilidad',
        'hoteles/room-list',
        'hoteles/checkout',
        'dashboard/mi-cuenta',
        'dashboard/mis-reservas',
        'dashboard/facturacion',
        'dashboard/mis-tarjetas',
        'dashboard/mis-pasajeros',
      ];
      if (validRoutes.includes(hash as RoutePath)) {
        if (hash.startsWith('dashboard/')) {
          setIsAuthenticated(true);
        }
        setCurrentRoute(hash as RoutePath);
      }
    };

    if (window.location.hash) {
      handleHashChange();
    }
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const navigateTo = (route: RoutePath, options?: { openAdd?: boolean }) => {
    if (route.startsWith('dashboard/') && !isAuthenticated) {
      setIsLoginModalOpen(true);
      return;
    }
    setPendingAddRoute(options?.openAdd ? route : null);
    setCurrentRoute(route);
    setDashboardFormOpen(false);
    window.location.hash = `#/${route}`;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const clearPendingAddRoute = () => setPendingAddRoute(null);

  const showToast = (title: string, message: string, type: 'success' | 'error' | 'info' = 'success') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    setToasts((prev) => [...prev, { id, title, message, type }]);
    setTimeout(() => removeToast(id), 4000);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const performSearch = (query: FlightSearchQuery) => {
    setLastSearch(query);
    setSessionFlightSearch(query);
    setRecentSearches((prev) => {
      const filtered = prev.filter(
        (q) => !(q.origin === query.origin && q.destination === query.destination && q.vertical === query.vertical)
      );
      return [query, ...filtered].slice(0, 3);
    });
    if (query.vertical === 'Hoteles') {
      navigateTo('hoteles/disponibilidad');
      return;
    }
    navigateTo('resultados');
  };

  const performHotelSearch = (query: HotelSearchSession) => {
    setLastHotelSearch(query);
    setSessionHotelSearch(query);
    setRecentHotelSearches((prev) => {
      const filtered = prev.filter(
        (q) =>
          !(
            q.destination === query.destination &&
            q.checkIn === query.checkIn &&
            q.checkOut === query.checkOut
          )
      );
      return [query, ...filtered].slice(0, 4);
    });
    navigateTo('hoteles/disponibilidad');
  };

  const selectHotelForRoomList = (hotel: SelectedHotelSnapshot) => {
    setSelectedHotelForRoomList(hotel);
    navigateTo('hoteles/room-list');
  };

  const startHotelCheckout = (draft: HotelCheckoutDraft) => {
    setHotelCheckoutDraft(draft);
    navigateTo('hoteles/checkout');
  };

  const completeHotelCheckout = (payload: {
    hotelName: string;
    hotelLocation: string;
    checkIn: string;
    checkOut: string;
    nights: number;
    rooms: HotelRoomDetail[];
    guestNames: string[];
    totalFare: number;
    paymentMethod?: 'Tarjeta' | 'Efectivo';
  }) => {
    const baseFare = Math.round(payload.totalFare * 0.81);
    const otherTaxes = payload.totalFare - baseFare;
    const refCode = `ON${Math.floor(1000 + Math.random() * 9000)}-PN${Math.floor(
      1000 + Math.random() * 9000
    )}`;
    const locators = payload.rooms.map((r) => r.locator).join(' · ');

    const newReservation: Reservation = {
      id: `res-hotel-${Date.now()}`,
      monthGroup: 'Próximos viajes',
      isUpcoming: true,
      category: 'Hotel',
      typeLabel: `Hotel · ${payload.nights} ${payload.nights === 1 ? 'noche' : 'noches'}`,
      status: 'Aprobada',
      purchaseDate: 'Hoy',
      reference: refCode,
      roomLocators: locators,
      roomDetails: payload.rooms,
      description: `${payload.hotelName} · ${payload.rooms.length} ${payload.rooms.length === 1 ? 'habitación' : 'habitaciones'
        } (${payload.checkIn} - ${payload.checkOut})`,
      routeTitle: `${payload.hotelName} · ${payload.hotelLocation}`,
      receiptNumber: String(Math.floor(10000 + Math.random() * 89999)),
      reason: '00 - Aprobada',
      baseFare,
      airportTax: 0,
      otherTaxes,
      totalWithoutAdminFee: payload.totalFare,
      totalFare: payload.totalFare,
      currency: 'COP',
      tripDetails: {
        dateSummary: `${payload.checkIn} al ${payload.checkOut}`,
        providerSummary: payload.hotelName,
        locationSummary: payload.hotelLocation,
        checkIn: payload.checkIn,
        checkOut: payload.checkOut,
        roomSummary: `${payload.rooms.length} ${payload.rooms.length === 1 ? 'habitación' : 'habitaciones'
          }`,
      },
      assignedPassengers: payload.guestNames,
      paymentInfo: {
        concept: 'Reserva de alojamiento',
        method: payload.paymentMethod ?? 'Tarjeta',
        status: 'Confirmada',
        cardBrand: 'VISA',
        last4: '4242',
        installments: 1,
        transactionDate: 'Hoy',
      },
    };

    setReservations((prev) => [newReservation, ...prev]);
    setIsAuthenticated(true);
    setSelectedReservation(newReservation);
    setCurrentRoute('dashboard/mis-reservas');
    window.location.hash = '#/dashboard/mis-reservas';
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showToast(
      '¡Reserva de hotel confirmada!',
      `Localizador ${refCode} agregado a Mis reservas.`
    );
  };

  const selectOfferForCheckout = (offer: FlightOffer) => {
    setSelectedOffer(offer);
    navigateTo('checkout');
  };

  const completeCheckout = (
    passengerNames: string[],
    pricing?: {
      baseFare: number;
      taxes: number;
      ancillaries: number;
      giftCardDiscount: number;
      totalFare: number;
    }
  ) => {
    if (!selectedOffer) return;
    const baseFare = pricing ? pricing.baseFare : Math.round(selectedOffer.basePriceCOP * 0.78);
    const taxesTotal = pricing ? pricing.taxes : selectedOffer.basePriceCOP - baseFare;
    const airportTax = Math.round(taxesTotal * 0.65);
    const otherTaxes = taxesTotal - airportTax + (pricing?.ancillaries ?? 0);
    const totalFare = pricing ? pricing.totalFare : selectedOffer.basePriceCOP;
    const totalWithoutAdminFee = totalFare;
    const refCode = `AV${Math.floor(1000 + Math.random() * 9000)}-PN${Math.floor(1000 + Math.random() * 9000)}`;
    const dateSummary = lastSearch?.departureDate
      ? lastSearch.tripType !== 'oneWay' && lastSearch.returnDate
        ? `${lastSearch.departureDate} al ${lastSearch.returnDate}`
        : lastSearch.departureDate
      : 'Próximamente';

    const newReservation: Reservation = {
      id: `res-${Date.now()}`,
      monthGroup: 'Próximos viajes',
      isUpcoming: true,
      category: 'Vuelo',
      typeLabel: `Vuelo ${selectedOffer.fareTier}`,
      status: 'Aprobada',
      purchaseDate: 'Hoy',
      reference: refCode,
      description: `${selectedOffer.originCity} (${selectedOffer.originCode}) a ${selectedOffer.destCity} (${selectedOffer.destCode}), ${selectedOffer.stopsText}`,
      routeTitle: `${selectedOffer.originCode} a ${selectedOffer.destCode} - ${selectedOffer.flightNumber}`,
      receiptNumber: String(Math.floor(10000 + Math.random() * 89999)),
      reason: '00 - Aprobada',
      baseFare,
      airportTax,
      otherTaxes,
      totalWithoutAdminFee,
      totalFare,
      currency: 'COP',
      tripDetails: {
        dateSummary,
        providerSummary: `${selectedOffer.airline} (${selectedOffer.flightNumber}), ${selectedOffer.stopsText}`,
        locationSummary: `${selectedOffer.originCity} a ${selectedOffer.destCity}`,
      },
      itinerary: {
        originCode: selectedOffer.originCode,
        originCity: selectedOffer.originCity,
        destCode: selectedOffer.destCode,
        destCity: selectedOffer.destCity,
        departureTime: selectedOffer.departureTime,
        arrivalTime: selectedOffer.arrivalTime,
        duration: selectedOffer.duration,
        airline: selectedOffer.airline,
        flightNumber: selectedOffer.flightNumber,
        stopsText: selectedOffer.stopsText,
      },
      assignedPassengers: passengerNames,
    };

    setReservations((prev) => [newReservation, ...prev]);
    setSelectedOffer(null);
    setIsAuthenticated(true);
    setCurrentRoute('dashboard/mis-reservas');
    window.location.hash = '#/dashboard/mis-reservas';
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showToast('¡Reserva confirmada!', `Código de reserva ${refCode} agregado a Mis reservas.`);
  };

  const login = (docNumber?: string, displayName?: string) => {
    setIsAuthenticated(true);
    setIsLoginModalOpen(false);
    if (docNumber) {
      setUser((prev) => ({ ...prev, docNumber }));
    }
    const greetingName = displayName?.trim() || `${user.name} ${user.lastName}`;
    setCurrentRoute('dashboard/mi-cuenta');
    window.location.hash = '#/dashboard/mi-cuenta';
    showToast('Sesión iniciada', `Bienvenido de nuevo, ${greetingName}.`, 'success');
  };

  const logout = () => {
    setIsAuthenticated(false);
    setCurrentRoute('home');
    window.location.hash = '#/home';
    showToast('Sesión cerrada', 'Ha cerrado su sesión correctamente.', 'info');
  };

  const updateUser = (updated: Partial<User>) => {
    setUser((prev) => ({ ...prev, ...updated }));
    showToast('Datos actualizados', 'Su información personal ha sido guardada.');
  };

  const updateBillingInfo = (updated: BillingInfo) => {
    setBillingProfiles((prev) => {
      const exists = prev.some((b) => b.id === updated.id);
      if (exists) {
        return prev.map((b) => (b.id === updated.id ? updated : b));
      }
      return [{ ...updated, id: updated.id || `bill-${Date.now()}`, isDefault: true }, ...prev];
    });
    showToast('Datos de facturación guardados', 'Información fiscal actualizada correctamente.');
  };

  const addBillingProfile = (profile: Omit<BillingInfo, 'id'>) => {
    const newProfile: BillingInfo = {
      ...profile,
      id: `bill-${Date.now()}`,
      isDefault: profile.isDefault || billingProfiles.length === 0,
    };
    setBillingProfiles((prev) => {
      const next = newProfile.isDefault ? prev.map((b) => ({ ...b, isDefault: false })) : prev;
      return [newProfile, ...next];
    });
    showToast('Facturador agregado', 'Sus datos de facturación han sido guardados.');
  };

  const updateBillingProfile = (id: string, updated: Partial<BillingInfo>) => {
    setBillingProfiles((prev) =>
      prev.map((b) => {
        if (b.id === id) return { ...b, ...updated };
        if (updated.isDefault) return { ...b, isDefault: false };
        return b;
      })
    );
    showToast('Facturador actualizado', 'Los datos de facturación fueron actualizados.');
  };

  const deleteBillingProfile = (id: string) => {
    setBillingProfiles((prev) => {
      const remaining = prev.filter((b) => b.id !== id);
      if (remaining.length > 0 && !remaining.some((b) => b.isDefault)) {
        remaining[0] = { ...remaining[0], isDefault: true };
      }
      return remaining;
    });
    showToast('Facturador eliminado', 'El perfil de facturación fue eliminado.', 'info');
  };

  const setDefaultBillingProfile = (id: string) => {
    setBillingProfiles((prev) => prev.map((b) => ({ ...b, isDefault: b.id === id })));
    showToast('Facturador principal', 'Se estableció como perfil de facturación principal.');
  };

  const cancelReservation = (id: string) => {
    setReservations((prev) =>
      prev.map((r) =>
        r.id === id
          ? {
            ...r,
            status: 'Cancelada',
            isUpcoming: false,
            monthGroup: 'Historial',
            reason: '99 - Cancelada por usuario',
          }
          : r
      )
    );
    setSelectedReservation((prev) =>
      prev?.id === id
        ? {
          ...prev,
          status: 'Cancelada',
          isUpcoming: false,
          monthGroup: 'Historial',
          reason: '99 - Cancelada por usuario',
        }
        : prev
    );
    showToast('Reserva cancelada', 'La solicitud de cancelación ha sido registrada.', 'info');
  };

  const addCard = (cardData: {
    docType: DocType;
    docNumber: string;
    firstName: string;
    lastName: string;
    rawNumber: string;
    expiry: string;
    brand: CardBrand;
    isDefault?: boolean;
  }) => {
    const cleanNum = cardData.rawNumber.replace(/\s+/g, '');
    const last4 = cleanNum.slice(-4) || '1212';
    const makeDefault = Boolean(cardData.isDefault) || cards.length === 0;

    const newCard: PaymentCard = {
      id: `card-${Date.now()}`,
      docType: cardData.docType,
      docNumber: cardData.docNumber,
      firstName: cardData.firstName,
      lastName: cardData.lastName,
      last4,
      expiry: cardData.expiry || '12/28',
      brand: cardData.brand,
      isDefault: makeDefault,
    };

    setCards((prev) => {
      const base = makeDefault ? prev.map((c) => ({ ...c, isDefault: false })) : prev;
      return [...base, newCard];
    });
    showToast('Tarjeta agregada', `Tarjeta terminada en ${last4} guardada exitosamente.`);
  };

  const deleteCard = (id: string) => {
    setCards((prev) => {
      const remaining = prev.filter((c) => c.id !== id);
      if (remaining.length > 0 && !remaining.some((c) => c.isDefault)) {
        remaining[0] = { ...remaining[0], isDefault: true };
      }
      return remaining;
    });
    showToast('Tarjeta eliminada', 'La tarjeta ha sido removida de su cuenta.');
  };

  const setDefaultCard = (id: string) => {
    setCards((prev) => prev.map((c) => ({ ...c, isDefault: c.id === id })));
    showToast('Tarjeta principal', 'Se ha establecido como su método de pago predeterminado.');
  };

  const addPassenger = (passengerData: Omit<Passenger, 'id'>) => {
    const newPassenger: Passenger = {
      ...passengerData,
      id: `pass-${Date.now()}`,
    };
    setPassengers((prev) => [...prev, newPassenger]);
    showToast('Pasajero agregado', `${passengerData.firstName} ${passengerData.lastName} fue agregado.`);
  };

  const updatePassenger = (id: string, updated: Partial<Passenger>) => {
    setPassengers((prev) =>
      prev.map((p) => (p.id === id ? { ...p, ...updated } : p))
    );
    showToast('Pasajero actualizado', 'Los datos del pasajero han sido actualizados.');
  };

  const deletePassenger = (id: string) => {
    setPassengers((prev) => prev.filter((p) => p.id !== id));
    showToast('Pasajero eliminado', 'El pasajero fue eliminado de su lista.');
  };

  const setOwnerPassenger = (id: string) => {
    setPassengers((prev) => prev.map((p) => ({ ...p, isOwner: p.id === id })));
    showToast('Titular actualizado', 'Se ha marcado como el pasajero titular de la cuenta.');
  };

  return (
    <AppContext.Provider
      value={{
        currentRoute,
        navigateTo,
        currency,
        setCurrency,
        activeVertical,
        setActiveVertical,
        lastSearch,
        sessionFlightSearch,
        recentSearches,
        performSearch,
        removeRecentSearch: (idx: number) => {
          setRecentSearches((prev) => prev.filter((_, i) => i !== idx));
        },
        clearRecentSearches: () => {
          setRecentSearches([]);
        },
        lastHotelSearch,
        sessionHotelSearch,
        recentHotelSearches,
        selectedHotelForRoomList,
        hotelCheckoutDraft,
        performHotelSearch,
        removeRecentHotelSearch: (idx: number) => {
          setRecentHotelSearches((prev) => prev.filter((_, i) => i !== idx));
        },
        selectHotelForRoomList,
        startHotelCheckout,
        completeHotelCheckout,
        selectedOffer,
        selectOfferForCheckout,
        completeCheckout,
        isAuthenticated,
        login,
        logout,
        isLoginModalOpen,
        setIsLoginModalOpen,
        user,
        updateUser,
        billingInfo,
        updateBillingInfo,
        billingProfiles,
        addBillingProfile,
        updateBillingProfile,
        deleteBillingProfile,
        setDefaultBillingProfile,
        reservations,
        selectedReservation,
        setSelectedReservation,
        cancelReservation,
        cards,
        addCard,
        deleteCard,
        setDefaultCard,
        passengers,
        addPassenger,
        updatePassenger,
        deletePassenger,
        setOwnerPassenger,
        toasts,
        showToast,
        removeToast,
        isDashboardFormOpen,
        setDashboardFormOpen,
        pendingAddRoute,
        clearPendingAddRoute,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
