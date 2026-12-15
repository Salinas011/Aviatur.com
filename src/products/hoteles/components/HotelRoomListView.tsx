import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  BedDouble,
  Calendar,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Image as ImageIcon,
  Info,
  LogIn,
  LogOut,
  MapPin,
  Maximize2,
  MessageCircle,
  Minus,
  Pencil,
  Plus,
  Share2,
  SlidersHorizontal,
  Star,
  Users,
} from 'lucide-react';
import { useApp } from '@aviatur/context/AppContext';
import type { CurrencyCode } from '@shared/types';
import { formatCurrency } from '@shared/utils/currency';
import { DEFAULT_HOTEL_SEARCH, MOCK_HOTEL_DETAIL } from '../data/mockRoomList';
import type {
  HotelEntryMode,
  HotelMarketScope,
  HotelPaymentMode,
  HotelProviderType,
  HotelRoomOption,
  HotelSearchParams,
} from '../types';
import { RoomSummaryBar } from './RoomSummaryBar';
import { HotelReviewsSection } from './HotelReviewsSection';
import { HotelGalleryModal } from './modals/HotelGalleryModal';
import { HotelMapModal } from './modals/HotelMapModal';
import { HotelPoliciesModal } from './modals/HotelPoliciesModal';
import { HotelTaxesModal } from './modals/HotelTaxesModal';
import { HotelCurrencyModal } from './modals/HotelCurrencyModal';
import { HotelModifySearchModal } from './modals/HotelModifySearchModal';

type SectionTab = 'resumen' | 'informacion' | 'habitaciones' | 'resenas' | 'condiciones';
type PolicyFilter = 'all' | 'free_cancellation' | 'breakfast';
type ActiveModal = 'gallery' | 'map' | 'policies' | 'taxes' | 'currency' | 'modify' | null;

const CURRENCY_FLAGS: Record<CurrencyCode, string> = {
  COP: '🇨🇴',
  USD: '🇺🇸',
  EUR: '🇪🇺',
};

export const HotelRoomListView: React.FC = () => {
  const {
    currency,
    setCurrency,
    navigateTo,
    showToast,
    lastHotelSearch,
    selectedHotelForRoomList,
    startHotelCheckout,
  } = useApp();

  const [search, setSearch] = useState<HotelSearchParams>(() => {
    if (!lastHotelSearch) return DEFAULT_HOTEL_SEARCH;
    const diffMs =
      new Date(lastHotelSearch.checkOut).getTime() -
      new Date(lastHotelSearch.checkIn).getTime();
    const nights = Math.max(1, Math.round(diffMs / (1000 * 60 * 60 * 24)) || 5);
    return {
      destination: lastHotelSearch.destination,
      checkIn: lastHotelSearch.checkIn,
      checkOut: lastHotelSearch.checkOut,
      nights,
      adults: lastHotelSearch.adults || 1,
      children: lastHotelSearch.children || 0,
      rooms: lastHotelSearch.rooms || 1,
    };
  });

  const hotel = useMemo(() => {
    const baseNightly =
      selectedHotelForRoomList?.nightlyPriceCOP ??
      MOCK_HOTEL_DETAIL.roomOptions[0]?.pricePerNightCOP ??
      950000;
    const allRoomSlots = Array.from({ length: Math.max(1, search.rooms) }, (_, i) => i + 1);
    const multipliers = [1, 1.18, 1.35, 1.55, 1.8, 2.05];

    const dynamicRoomOptions = MOCK_HOTEL_DETAIL.roomOptions.map((room, idx) => {
      const mult = multipliers[idx] ?? 1 + idx * 0.2;
      const perNight =
        idx === 0
          ? baseNightly
          : Math.round((baseNightly * mult) / 1000) * 1000;
      return {
        ...room,
        applicableRooms: allRoomSlots,
        pricePerNightCOP: perNight,
        totalPriceCOP: perNight * search.nights,
      };
    });

    const firstRoom = dynamicRoomOptions[0];
    const adultsPerRoom = Math.max(1, Math.ceil(search.adults / Math.max(1, search.rooms)));
    const dynamicBundle = {
      ...MOCK_HOTEL_DETAIL.recommendedBundle,
      rooms: allRoomSlots.map((slot) => ({
        roomNumber: slot,
        roomName: firstRoom.name,
        bedType: firstRoom.bedType,
        guestsLabel: `${adultsPerRoom} ${adultsPerRoom === 1 ? 'adulto' : 'adultos'}`,
        freeCancellationUntil: firstRoom.freeCancellationUntil,
        isNonRefundable: firstRoom.isNonRefundable,
        roomId: firstRoom.id,
      })),
      pricePerNightCOP: firstRoom.pricePerNightCOP * search.rooms,
      totalPriceCOP: firstRoom.pricePerNightCOP * search.nights * search.rooms,
    };

    const rawImages = selectedHotelForRoomList
      ? [
        ...selectedHotelForRoomList.images,
        '/assets/hoteles-dispo/ai-beach-room.jpg',
        '/assets/hoteles-dispo/ai-ocean-terrace.jpg',
        '/assets/hoteles-dispo/ai-colonial-pool.jpg',
        '/assets/hoteles-dispo/ai-island-bungalow.jpg',
      ]
      : MOCK_HOTEL_DETAIL.galleryImages;
    const uniqueImages = Array.from(new Set(rawImages)).slice(0, 6);

    return {
      ...MOCK_HOTEL_DETAIL,
      id: selectedHotelForRoomList?.id ?? MOCK_HOTEL_DETAIL.id,
      name: selectedHotelForRoomList?.name ?? MOCK_HOTEL_DETAIL.name,
      location: selectedHotelForRoomList
        ? `${selectedHotelForRoomList.zone}, Bolívar, Colombia`
        : MOCK_HOTEL_DETAIL.location,
      stars: selectedHotelForRoomList?.stars ?? MOCK_HOTEL_DETAIL.stars,
      checkInDateLabel: search.checkIn,
      checkOutDateLabel: search.checkOut,
      galleryImages: uniqueImages,
      recommendedBundle: dynamicBundle,
      roomOptions: dynamicRoomOptions,
    };
  }, [selectedHotelForRoomList, search.adults, search.checkIn, search.checkOut, search.nights, search.rooms]);
  const [activeTab, setActiveTab] = useState<SectionTab>('resumen');
  const [carouselIndex, setCarouselIndex] = useState(0);
  const [showAllAmenities, setShowAllAmenities] = useState(false);
  const [showFullDescription, setShowFullDescription] = useState(false);
  const [activeRoomTab, setActiveRoomTab] = useState<'all' | number>('all');
  const [policyFilter, setPolicyFilter] = useState<PolicyFilter>('all');
  const [selectedRooms, setSelectedRooms] = useState<Record<number, HotelRoomOption>>({});
  const [mapZoom, setMapZoom] = useState(1);
  const [activeModal, setActiveModal] = useState<ActiveModal>(null);
  const [policyRoomName, setPolicyRoomName] = useState<string | undefined>(undefined);
  const [paymentMode, setPaymentMode] = useState<HotelPaymentMode>('online');
  const [provider, setProvider] = useState<HotelProviderType>('expedia');
  const [marketScope, setMarketScope] = useState<HotelMarketScope>('national');
  const [entryMode, setEntryMode] = useState<HotelEntryMode>('standard');
  const [showScenarioBar, setShowScenarioBar] = useState(false);

  const selectedCount = Object.keys(selectedRooms).length;
  const allRoomsSelected = selectedCount >= search.rooms;

  const filteredRooms = useMemo(() => {
    return hotel.roomOptions.filter((room) => {
      if (activeRoomTab !== 'all' && !room.applicableRooms.includes(activeRoomTab)) {
        return false;
      }
      if (policyFilter === 'free_cancellation' && room.isNonRefundable) {
        return false;
      }
      if (policyFilter === 'breakfast' && !room.includesBreakfast) {
        return false;
      }
      return true;
    });
  }, [hotel.roomOptions, activeRoomTab, policyFilter]);

  const scrollToSection = (tab: SectionTab) => {
    setActiveTab(tab);
    const el = document.getElementById(`hotel-section-${tab}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleToggleRoomSlot = (room: HotelRoomOption, slot: number) => {
    setSelectedRooms((prev) => {
      const current = prev[slot];
      if (current?.id === room.id) {
        const next = { ...prev };
        delete next[slot];
        return next;
      }
      return { ...prev, [slot]: room };
    });
  };

  const handleRemoveRoomSlot = (slot: number) => {
    setSelectedRooms((prev) => {
      const next = { ...prev };
      delete next[slot];
      return next;
    });
  };

  const handleSelectRecommended = () => {
    const bundleSelection: Record<number, HotelRoomOption> = {};
    hotel.recommendedBundle.rooms.forEach((bRoom) => {
      const matched =
        hotel.roomOptions.find((opt) => opt.id === bRoom.roomId) ?? hotel.roomOptions[0];
      if (matched) {
        bundleSelection[bRoom.roomNumber] = matched;
      }
    });
    setSelectedRooms(bundleSelection);
    showToast(
      'Opción recomendada seleccionada',
      `Se han preseleccionado las ${search.rooms} habitaciones más económicas para su estadía.`,
      'success'
    );
  };

  const handleContinueReservation = () => {
    const selectedItems = Object.entries(selectedRooms).map(([slotStr, room]) => ({
      slot: Number(slotStr),
      roomId: room.id,
      roomName: room.name,
      pricePerNightCOP: room.pricePerNightCOP,
      totalPriceCOP: room.pricePerNightCOP * search.nights,
      isNonRefundable: room.isNonRefundable,
      freeCancellationUntil: room.freeCancellationUntil,
      maxGuests: room.maxGuests,
    }));

    startHotelCheckout({
      hotelId: hotel.id,
      hotelName: hotel.name,
      hotelLocation: hotel.location,
      hotelStars: hotel.stars,
      hotelImage: hotel.galleryImages[0] ?? '/assets/hoteles-dispo/hotel-1.png',
      checkIn: search.checkIn,
      checkOut: search.checkOut,
      nights: search.nights,
      adults: search.adults,
      children: search.children,
      roomsCount: search.rooms,
      paymentMode,
      selectedRooms: selectedItems,
    });
  };

  const handleOpenPolicies = (roomLabel?: string) => {
    setPolicyRoomName(roomLabel);
    setActiveModal('policies');
  };

  const handleApplySearch = (nextSearch: HotelSearchParams) => {
    setSearch(nextSearch);
    setSelectedRooms({});
    setActiveRoomTab('all');
    showToast(
      'Búsqueda actualizada',
      `${nextSearch.checkIn} — ${nextSearch.checkOut} · ${nextSearch.rooms} habitación(es).`,
      'success'
    );
  };

  const handleSelectCurrency = (nextCurrency: CurrencyCode, displayCode: string) => {
    setCurrency(nextCurrency);
    showToast(
      'Moneda actualizada',
      displayCode === nextCurrency
        ? `Precios mostrados en ${nextCurrency}.`
        : `Moneda ${displayCode} equivalente mostrada en ${nextCurrency}.`,
      'info'
    );
  };

  const handleShareHotel = () => {
    const shareUrl = window.location.href;
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(shareUrl).catch(() => { });
    }
    showToast(
      'Enlace copiado',
      `Se ha copiado el enlace directo de ${hotel.name} para compartir.`,
      'success'
    );
  };

  const whatsappHelpUrl = `https://api.whatsapp.com/send?phone=+5713821616&text=${encodeURIComponent(
    `Hola, estoy intentando reservar en ${hotel.name} para las fechas del ${search.checkIn} al ${search.checkOut}. Tengo una duda al respecto, ¿me podría ayudar?`
  )}`;

  const handlePrevPhoto = () => {
    setCarouselIndex((prev) => (prev === 0 ? hotel.galleryImages.length - 1 : prev - 1));
  };

  const handleNextPhoto = () => {
    setCarouselIndex((prev) => (prev === hotel.galleryImages.length - 1 ? 0 : prev + 1));
  };

  return (
    <div className={`min-h-screen bg-white text-[var(--ds-secondary)] ${selectedCount > 0 ? 'pb-28' : 'pb-12'}`}>
      {/* Top Subheader: Back / Shared + Scenario Switcher + Currency */}
      <div className="border-b border-[var(--ds-gray-200)] bg-white">
        <div className="max-w-[1280px] mx-auto px-4 tablet:px-8 h-14 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            {entryMode === 'standard' ? (
              <button
                type="button"
                onClick={() => navigateTo('hoteles/disponibilidad')}
                className="min-h-[44px] inline-flex items-center gap-2 text-sm font-medium text-[var(--ds-secondary)] hover:text-[var(--ds-primary)] transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Volver</span>
              </button>
            ) : (
              <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-[var(--ds-primary-50)] text-[var(--ds-primary)] text-xs font-medium">
                Enlace directo compartido
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowScenarioBar((prev) => !prev)}
              aria-expanded={showScenarioBar}
              className="min-h-[36px] px-3 py-1.5 rounded-full border border-[var(--color-avia-border)] bg-[var(--ds-surface)] hover:bg-[var(--ds-gray-200)] text-xs font-medium text-[var(--ds-secondary)] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span className="hidden tablet:inline">Escenario</span>
            </button>

            <button
              type="button"
              onClick={handleShareHotel}
              aria-label="Compartir hotel"
              className="min-h-[36px] px-3 py-1.5 rounded-full border border-[var(--color-avia-border)] bg-white hover:bg-[var(--ds-surface)] text-xs font-medium text-[var(--ds-secondary)] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span className="hidden tablet:inline">Compartir</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveModal('currency')}
              aria-label="Cambiar moneda"
              className="min-h-[36px] px-3 py-1.5 rounded-full border border-[var(--color-avia-border)] bg-white hover:bg-[var(--ds-surface)] text-xs font-bold text-[var(--ds-secondary)] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <span aria-hidden="true">{CURRENCY_FLAGS[currency]}</span>
              <span>{currency}</span>
            </button>
          </div>
        </div>

        {/* Collapsible Variant / Scenario Bar (Fase 3) */}
        {showScenarioBar && (
          <div className="border-t border-[var(--ds-gray-200)] bg-[var(--ds-surface)]">
            <div className="max-w-[1280px] mx-auto px-4 tablet:px-8 py-2.5 flex flex-wrap items-center gap-3 text-xs">
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-[var(--ds-secondary)]">Pago:</span>
                {(['online', 'destination'] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setPaymentMode(mode)}
                    className={`px-2.5 py-1 rounded-full border cursor-pointer ${paymentMode === mode
                        ? 'bg-[var(--ds-primary)] text-white border-[var(--ds-primary)]'
                        : 'bg-white text-[var(--ds-secondary)] border-[var(--color-avia-border)]'
                      }`}
                  >
                    {mode === 'online' ? 'En línea' : 'En destino'}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1.5">
                <span className="font-bold text-[var(--ds-secondary)]">Proveedor:</span>
                {(['expedia', 'other'] as const).map((prov) => (
                  <button
                    key={prov}
                    type="button"
                    onClick={() => setProvider(prov)}
                    className={`px-2.5 py-1 rounded-full border cursor-pointer ${provider === prov
                        ? 'bg-[var(--ds-primary)] text-white border-[var(--ds-primary)]'
                        : 'bg-white text-[var(--ds-secondary)] border-[var(--color-avia-border)]'
                      }`}
                  >
                    {prov === 'expedia' ? 'Expedia' : 'Otros proveedores'}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1.5">
                <span className="font-bold text-[var(--ds-secondary)]">Alcance:</span>
                {(['national', 'international'] as const).map((scope) => (
                  <button
                    key={scope}
                    type="button"
                    onClick={() => setMarketScope(scope)}
                    className={`px-2.5 py-1 rounded-full border cursor-pointer ${marketScope === scope
                        ? 'bg-[var(--ds-primary)] text-white border-[var(--ds-primary)]'
                        : 'bg-white text-[var(--ds-secondary)] border-[var(--color-avia-border)]'
                      }`}
                  >
                    {scope === 'national' ? 'Nacional' : 'Internacional'}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1.5">
                <span className="font-bold text-[var(--ds-secondary)]">Acceso:</span>
                {(['standard', 'shared'] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setEntryMode(mode)}
                    className={`px-2.5 py-1 rounded-full border cursor-pointer ${entryMode === mode
                        ? 'bg-[var(--ds-primary)] text-white border-[var(--ds-primary)]'
                        : 'bg-white text-[var(--ds-secondary)] border-[var(--color-avia-border)]'
                      }`}
                  >
                    {mode === 'standard' ? 'Estándar' : 'Directo / compartido'}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Stepper Bar */}
      <div className="border-b border-[var(--ds-gray-200)] bg-[var(--ds-gray-50)]">
        <div className="max-w-[1280px] mx-auto px-4 tablet:px-8 py-3">
          <ol className="flex items-center justify-between gap-2 text-xs overflow-x-auto no-scrollbar">
            <li className="flex items-center gap-2 shrink-0 text-[var(--ds-gray-800)]">
              <span className="w-6 h-6 rounded-full bg-[var(--ds-secondary)] text-white inline-flex items-center justify-center font-bold">
                <Check className="w-3.5 h-3.5" />
              </span>
              <span className="hidden tablet:inline font-medium">Selección de hotel</span>
            </li>
            <li className="hidden tablet:block flex-1 h-px bg-[var(--color-avia-border)]" aria-hidden="true" />
            <li className="flex items-center gap-2 shrink-0 text-[var(--ds-primary)] font-bold">
              <span className="w-6 h-6 rounded-full border-2 border-[var(--ds-primary)] bg-white text-[var(--ds-primary)] inline-flex items-center justify-center">
                2
              </span>
              <span>Detalle hotel</span>
            </li>
            <li className="hidden tablet:block flex-1 h-px bg-[var(--color-avia-border)]" aria-hidden="true" />
            <li className="flex items-center gap-2 shrink-0 text-[var(--ds-gray-600)]">
              <span className="w-6 h-6 rounded-full border border-[var(--color-avia-border)] bg-white inline-flex items-center justify-center">
                3
              </span>
              <span className="hidden tablet:inline">Datos pasajeros</span>
            </li>
            <li className="hidden tablet:block flex-1 h-px bg-[var(--color-avia-border)]" aria-hidden="true" />
            <li className="flex items-center gap-2 shrink-0 text-[var(--ds-gray-600)]">
              <span className="w-6 h-6 rounded-full border border-[var(--color-avia-border)] bg-white inline-flex items-center justify-center">
                4
              </span>
              <span className="hidden tablet:inline">Confirmación reserva</span>
            </li>
          </ol>
        </div>
      </div>

      {/* Main Content Container */}
      <div className="max-w-[1280px] mx-auto px-4 tablet:px-8 pt-5 space-y-6">
        {/* Top Search Summary Bar (Desk & Wide) */}
        <div className="hidden desk:flex items-center gap-3 p-3 rounded-xl border border-[var(--ds-gray-200)] bg-white shadow-[0_1px_6px_rgba(0,0,0,0.04)]">
          <div className="flex-1 grid grid-cols-2 divide-x divide-[var(--ds-gray-200)] border border-[var(--color-avia-border)] rounded-lg px-3 py-2">
            <div className="flex items-center gap-2 pr-3">
              <Calendar className="w-4 h-4 text-[var(--ds-gray-700)] shrink-0" />
              <div>
                <p className="text-[11px] text-[var(--ds-gray-700)] leading-none">Fechas</p>
                <p className="text-sm font-medium text-[var(--ds-secondary)] mt-0.5">
                  {search.checkIn}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 pl-3">
              <Calendar className="w-4 h-4 text-[var(--ds-gray-700)] shrink-0" />
              <div>
                <p className="text-[11px] text-[var(--ds-gray-700)] leading-none">Salida</p>
                <p className="text-sm font-medium text-[var(--ds-secondary)] mt-0.5">
                  {search.checkOut}
                </p>
              </div>
            </div>
          </div>

          <div className="flex-1 flex items-center gap-2 border border-[var(--color-avia-border)] rounded-lg px-3 py-2">
            <Users className="w-4 h-4 text-[var(--ds-gray-700)] shrink-0" />
            <div>
              <p className="text-[11px] text-[var(--ds-gray-700)] leading-none">Huéspedes</p>
              <p className="text-sm font-medium text-[var(--ds-secondary)] mt-0.5">
                {search.adults + search.children} huéspedes, {search.rooms} habitaciones
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setActiveModal('modify')}
            className="min-h-[44px] px-5 rounded-full border border-[var(--color-avia-border)] bg-white hover:bg-[var(--ds-surface)] text-sm font-medium text-[var(--ds-secondary)] inline-flex items-center gap-2 transition-colors cursor-pointer"
          >
            <span>Modificar</span>
            <Pencil className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Hero Gallery: Mobile/Tablet Carousel & Desk/Wide 5-Photo Grid */}
        <section aria-label="Galería del hotel">
          {/* Phone & Tablet Carousel */}
          <div className="relative desk:hidden rounded-2xl overflow-hidden bg-[var(--ds-surface)] aspect-[16/10] tablet:aspect-[16/9]">
            <img
              src={hotel.galleryImages[carouselIndex]}
              alt={`${hotel.name} - fotografía ${carouselIndex + 1}`}
              className="w-full h-full object-cover"
            />
            <button
              type="button"
              onClick={handlePrevPhoto}
              aria-label="Foto anterior"
              className="absolute left-3 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/90 hover:bg-white text-[var(--ds-secondary)] flex items-center justify-center shadow-md cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={handleNextPhoto}
              aria-label="Siguiente foto"
              className="absolute right-3 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/90 hover:bg-white text-[var(--ds-secondary)] flex items-center justify-center shadow-md cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" />
            </button>

            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5">
              {hotel.galleryImages.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setCarouselIndex(idx)}
                  aria-label={`Ver foto ${idx + 1}`}
                  className={`h-2 rounded-full transition-all ${idx === carouselIndex ? 'w-4 bg-white' : 'w-2 bg-white/60'
                    }`}
                />
              ))}
            </div>

            <button
              type="button"
              onClick={() => setActiveModal('gallery')}
              className="absolute bottom-3 right-3 min-h-[36px] px-3 py-1.5 rounded-full bg-black/70 hover:bg-black/85 text-white text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
            >
              <ImageIcon className="w-3.5 h-3.5" />
              <span>{hotel.totalPhotosCount}</span>
            </button>
          </div>

          {/* Desk & Wide 5-Photo Mosaic */}
          <div className="hidden desk:grid grid-cols-4 grid-rows-2 gap-2.5 h-[360px] rounded-2xl overflow-hidden relative">
            <div className="col-span-2 row-span-2 overflow-hidden bg-[var(--ds-surface)]">
              <img
                src={hotel.galleryImages[0]}
                alt={`${hotel.name} vista principal`}
                className="w-full h-full object-cover hover:scale-[1.02] transition-transform duration-300"
              />
            </div>
            {hotel.galleryImages.slice(1, 5).map((imgSrc, idx) => (
              <div key={idx} className="overflow-hidden bg-[var(--ds-surface)] relative">
                <img
                  src={imgSrc}
                  alt={`${hotel.name} galería ${idx + 2}`}
                  className="w-full h-full object-cover hover:scale-[1.03] transition-transform duration-300"
                />
              </div>
            ))}
            <button
              type="button"
              onClick={() => setActiveModal('gallery')}
              className="absolute bottom-3 right-3 min-h-[38px] px-3.5 py-1.5 rounded-full bg-black/75 hover:bg-black/90 text-white text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer shadow"
            >
              <ImageIcon className="w-4 h-4" />
              <span>{hotel.totalPhotosCount}</span>
            </button>
          </div>
        </section>

        {/* Sticky Anchor Tabs */}
        <nav
          aria-label="Secciones del hotel"
          className="sticky top-0 z-20 bg-white border-b border-[var(--ds-gray-200)] -mx-4 px-4 tablet:mx-0 tablet:px-0"
        >
          <ul className="flex items-center gap-6 overflow-x-auto no-scrollbar">
            {(
              [
                { id: 'resumen', label: 'Resumen' },
                { id: 'informacion', label: 'Información' },
                { id: 'habitaciones', label: 'Habitaciones' },
                { id: 'resenas', label: 'Reseñas' },
                { id: 'condiciones', label: 'Condiciones' },
              ] as const
            ).map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <li key={tab.id} className="shrink-0">
                  <button
                    type="button"
                    onClick={() => scrollToSection(tab.id)}
                    className={`min-h-[44px] py-3 text-sm font-medium border-b-2 transition-colors cursor-pointer ${isActive
                        ? 'border-[var(--ds-primary)] text-[var(--ds-primary)] font-bold'
                        : 'border-transparent text-[var(--ds-gray-800)] hover:text-[var(--ds-secondary)]'
                      }`}
                  >
                    {tab.label}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Section 1: Resumen + Ubicación */}
        <section id="hotel-section-resumen" className="grid grid-cols-1 desk:grid-cols-12 gap-6 items-start">
          {/* Left Column (8 cols on Desk) */}
          <div className="desk:col-span-8 space-y-5">
            <div>
              <h1 className="text-2xl desk:text-[28px] font-bold text-[var(--ds-secondary)] tracking-tight">
                {hotel.name}
              </h1>
              <p>
                <MapPin className="w-4 h-4 text-[var(--ds-gray-700)] shrink-0" />
                <span>{hotel.location}</span>
              </p>
              <div className="flex flex-wrap items-center gap-3 mt-2">
                <div className="flex items-center gap-1" aria-label={`${hotel.stars} estrellas`}>
                  {Array.from({ length: hotel.stars }).map((_, i) => (
                    <Star
                      key={i}
                      className="w-4 h-4 fill-[var(--ds-alert)] text-[var(--ds-alert)]"
                    />
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => scrollToSection('resenas')}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[var(--ds-primary-50)] hover:bg-[var(--ds-primary)]/15 text-xs font-semibold text-[var(--ds-primary)] transition-colors cursor-pointer"
                >
                  <span className="px-1.5 py-0.5 rounded bg-[var(--ds-primary)] text-white font-bold">
                    {hotel.stars >= 5 ? '9.0' : hotel.stars === 4 ? '8.6' : '8.2'}
                  </span>
                  <span>
                    {hotel.stars >= 5 ? 'Magnífica' : 'Muy buena'} · 440 opiniones
                  </span>
                </button>
              </div>
            </div>

            {/* Recommended Cheapest Option Card */}
            <div className="relative rounded-2xl border-2 border-[var(--ds-primary)] bg-white p-4 tablet:p-5 pt-6 shadow-[var(--ds-shadow-lg)]">
              <span className="absolute -top-3 left-4 px-3 py-0.5 rounded-full bg-[var(--ds-primary)] text-white text-xs font-medium inline-flex items-center gap-1">
                <Info className="w-3.5 h-3.5" />
                <span>{hotel.recommendedBundle.label}</span>
              </span>

              <div className="flex flex-col tablet:flex-row tablet:items-end justify-between gap-5">
                <div className="space-y-3.5 flex-1">
                  {hotel.recommendedBundle.rooms.map((bRoom) => (
                    <div key={bRoom.roomNumber} className="space-y-1">
                      <p className="text-sm font-bold text-[var(--ds-secondary)]">
                        {bRoom.roomName}
                      </p>
                      <p className="text-xs text-[var(--ds-gray-800)] flex items-center gap-1.5">
                        <BedDouble className="w-3.5 h-3.5 text-[var(--ds-gray-700)] shrink-0" />
                        <span>{bRoom.bedType}</span>
                      </p>
                      <p className="text-xs text-[var(--ds-gray-800)] flex items-center gap-1.5">
                        <Users className="w-3.5 h-3.5 text-[var(--ds-gray-700)] shrink-0" />
                        <span>{bRoom.guestsLabel}</span>
                      </p>
                      {bRoom.isNonRefundable ? (
                        <p className="text-xs font-medium text-[var(--ds-warning)] flex items-center gap-1.5">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                          <span>Tarifa no reembolsable</span>
                        </p>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleOpenPolicies(`Habitación ${bRoom.roomNumber} - ${bRoom.roomName}`)}
                          className="text-xs font-medium text-[var(--ds-primary)] hover:underline inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <Info className="w-3.5 h-3.5 shrink-0" />
                          <span>Cancelación gratis hasta: {bRoom.freeCancellationUntil}</span>
                        </button>
                      )}
                    </div>
                  ))}
                </div>

                {/* Price + Actions */}
                <div className="tablet:w-[240px] shrink-0 flex flex-col tablet:items-end gap-2.5 pt-3 tablet:pt-0 border-t tablet:border-t-0 border-[var(--ds-gray-200)]">
                  <div className="tablet:text-right">
                    <p className="text-xl font-bold text-[var(--ds-secondary)]">
                      {formatCurrency(
                        hotel.recommendedBundle.pricePerNightCOP * search.nights,
                        currency
                      )}{' '}
                      <span className="text-xs font-normal">Total</span>
                    </p>
                    <p className="text-xs text-[var(--ds-gray-800)]">
                      {formatCurrency(hotel.recommendedBundle.pricePerNightCOP, currency)} noche
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleSelectRecommended}
                    className="w-full min-h-[44px] px-4 py-2.5 rounded-full bg-[var(--ds-action)] hover:bg-[var(--ds-action-hover)] text-white text-sm font-medium transition-colors cursor-pointer"
                  >
                    Continuar con esta opción
                  </button>

                  <button
                    type="button"
                    onClick={() => scrollToSection('habitaciones')}
                    className="w-full min-h-[44px] px-4 py-2 rounded-full border border-[var(--color-avia-border)] bg-white hover:bg-[var(--ds-surface)] text-[var(--ds-secondary)] text-sm font-medium transition-colors cursor-pointer"
                  >
                    Elegir otra habitación
                  </button>
                </div>
              </div>
            </div>

            {/* Pago en destino / Expedia / Internacional Info Banners (Fase 3) */}
            {paymentMode === 'destination' && (
              <div className="space-y-2.5">
                <div className="rounded-xl bg-[var(--ds-primary-50)] border border-[var(--ds-primary)]/20 px-4 py-3 flex items-start gap-2.5 text-xs text-[var(--ds-secondary)]">
                  <Info className="w-4 h-4 text-[var(--ds-primary)] shrink-0 mt-0.5" />
                  <p>
                    Las tarifas se muestran en {currency} porque es la moneda seleccionada, pero{' '}
                    {marketScope === 'international'
                      ? 'el pago se realizará en moneda local al momento del check-in en el hotel.'
                      : 'el pago se realizará directamente en el alojamiento al momento del check-in.'}
                    {provider === 'expedia' && ' (Tarifa gestionada vía Expedia).'}
                  </p>
                </div>

                <div className="rounded-xl bg-[var(--ds-primary-50)] border border-[var(--ds-primary)]/20 px-4 py-3 flex items-start justify-between gap-2.5 text-xs text-[var(--ds-secondary)]">
                  <div className="flex items-start gap-2.5">
                    <Info className="w-4 h-4 text-[var(--ds-primary)] shrink-0 mt-0.5" />
                    <p>
                      Impuestos locales: algunos destinos pueden aplicar impuestos turísticos o
                      cargos municipales que deben pagarse directamente en el hotel.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveModal('taxes')}
                    className="shrink-0 font-bold text-[var(--ds-primary)] hover:underline cursor-pointer"
                  >
                    Ver detalle
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Right Column on Desk/Wide: Ubicación */}
          <aside className="hidden desk:block desk:col-span-4 space-y-2.5">
            <h2 className="text-base font-bold text-[var(--ds-secondary)]">Ubicación</h2>
            <p className="text-xs text-[var(--ds-gray-800)] flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[var(--ds-gray-700)] shrink-0" />
              <span>{hotel.location}</span>
            </p>
            <div className="relative rounded-2xl overflow-hidden border border-[var(--ds-gray-200)] h-[220px] bg-[var(--ds-surface)]">
              <img
                src={hotel.mapPreviewImage}
                alt={`Mapa de ubicación de ${hotel.name}`}
                className="w-full h-full object-cover transition-transform duration-200"
                style={{ transform: `scale(${mapZoom})` }}
              />
              <div className="absolute right-2.5 top-2.5 flex flex-col gap-1.5">
                <button
                  type="button"
                  onClick={() => setActiveModal('map')}
                  aria-label="Ampliar mapa"
                  className="w-9 h-9 rounded-lg bg-white shadow border border-[var(--ds-gray-200)] flex items-center justify-center text-[var(--ds-secondary)] hover:bg-[var(--ds-surface)] cursor-pointer"
                >
                  <Maximize2 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setMapZoom((z) => Math.min(1.4, Number((z + 0.15).toFixed(2))))}
                  aria-label="Acercar mapa"
                  className="w-9 h-9 rounded-lg bg-white shadow border border-[var(--ds-gray-200)] flex items-center justify-center text-[var(--ds-secondary)] hover:bg-[var(--ds-surface)] cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setMapZoom((z) => Math.max(1, Number((z - 0.15).toFixed(2))))}
                  aria-label="Alejar mapa"
                  className="w-9 h-9 rounded-lg bg-white shadow border border-[var(--ds-gray-200)] flex items-center justify-center text-[var(--ds-secondary)] hover:bg-[var(--ds-surface)] cursor-pointer"
                >
                  <Minus className="w-4 h-4" />
                </button>
              </div>
            </div>
          </aside>
        </section>

        {/* Section 2: Información */}
        <section id="hotel-section-informacion" className="space-y-6 pt-2 border-t border-[var(--ds-gray-200)]">
          {/* Amenities */}
          <div className="space-y-3">
            <h2 className="text-base font-bold text-[var(--ds-secondary)]">
              Lo que este lugar ofrece
            </h2>
            <ul className="grid grid-cols-1 tablet:grid-cols-2 gap-y-2.5 gap-x-6 max-w-2xl">
              {hotel.amenities.map((item) => (
                <li
                  key={item.id}
                  className="flex items-center gap-2 text-sm text-[var(--ds-secondary)]"
                >
                  <Check className="w-4 h-4 text-[var(--ds-gray-700)] shrink-0" />
                  <span>{item.label}</span>
                </li>
              ))}
              {showAllAmenities &&
                hotel.extraAmenities.map((extra, i) => (
                  <li
                    key={i}
                    className="flex items-center gap-2 text-sm text-[var(--ds-secondary)]"
                  >
                    <Check className="w-4 h-4 text-[var(--ds-gray-700)] shrink-0" />
                    <span>{extra}</span>
                  </li>
                ))}
            </ul>
            <button
              type="button"
              onClick={() => setShowAllAmenities((prev) => !prev)}
              className="min-h-[36px] text-xs font-medium text-[var(--ds-primary)] underline hover:opacity-80 cursor-pointer"
            >
              {showAllAmenities ? 'Ver menos servicios' : 'Ver más servicios'}
            </button>
          </div>

          {/* Check-in / Check-out */}
          <div className="space-y-3 max-w-2xl">
            <h2 className="text-base font-bold text-[var(--ds-secondary)]">
              Información de Ingreso y Salida
            </h2>
            <div className="grid grid-cols-1 tablet:grid-cols-2 gap-3">
              <div className="flex items-center gap-2.5 p-3.5 rounded-xl border border-[var(--ds-gray-200)] bg-white">
                <LogIn className="w-4 h-4 text-[var(--ds-gray-700)] shrink-0" />
                <span className="text-sm text-[var(--ds-gray-800)]">
                  Check-in:{' '}
                  <strong className="text-[var(--ds-secondary)]">{search.checkIn}</strong>
                </span>
              </div>
              <div className="flex items-center gap-2.5 p-3.5 rounded-xl border border-[var(--ds-gray-200)] bg-white">
                <LogOut className="w-4 h-4 text-[var(--ds-gray-700)] shrink-0" />
                <span className="text-sm text-[var(--ds-gray-800)]">
                  Check-out:{' '}
                  <strong className="text-[var(--ds-secondary)]">{search.checkOut}</strong>
                </span>
              </div>
            </div>
          </div>

          {/* Description */}
          <div className="space-y-3 max-w-4xl">
            <h2 className="text-base font-bold text-[var(--ds-secondary)]">Descripción</h2>
            <p className="text-sm text-[var(--ds-gray-800)] leading-relaxed">
              {hotel.descriptionIntro}
            </p>
            <div className="text-sm text-[var(--ds-gray-800)] space-y-1">
              <p className="font-medium text-[var(--ds-secondary)]">
                Información importante del alojamiento:
              </p>
              <ul className="list-disc pl-5 space-y-1">
                {hotel.descriptionBullets.map((b, idx) => (
                  <li key={idx}>{b}</li>
                ))}
              </ul>
            </div>
            <p className="text-sm text-[var(--ds-gray-800)] leading-relaxed">
              {showFullDescription
                ? hotel.descriptionMore
                : `${hotel.descriptionMore.slice(0, 118)}...`}
            </p>
            <button
              type="button"
              onClick={() => setShowFullDescription((prev) => !prev)}
              className="min-h-[36px] text-xs font-medium text-[var(--ds-primary)] underline hover:opacity-80 cursor-pointer"
            >
              {showFullDescription ? 'Leer menos' : 'Leer más'}
            </button>
          </div>

          {/* Ubicación on Phone & Tablet */}
          <div className="desk:hidden space-y-2.5 pt-2">
            <h2 className="text-base font-bold text-[var(--ds-secondary)]">Ubicación</h2>
            <p className="text-xs text-[var(--ds-gray-800)] flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[var(--ds-gray-700)] shrink-0" />
              <span>{hotel.location}</span>
            </p>
            <div className="relative rounded-2xl overflow-hidden border border-[var(--ds-gray-200)] h-[200px] bg-[var(--ds-surface)]">
              <img
                src={hotel.mapPreviewImage}
                alt={`Mapa de ubicación de ${hotel.name}`}
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={() => setActiveModal('map')}
                aria-label="Ampliar mapa"
                className="absolute right-2.5 top-2.5 w-10 h-10 rounded-lg bg-white shadow border border-[var(--ds-gray-200)] flex items-center justify-center text-[var(--ds-secondary)] cursor-pointer"
              >
                <Maximize2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Personalice su búsqueda */}
          <div className="space-y-2.5 pt-2">
            <h2 className="text-base font-bold text-[var(--ds-secondary)]">
              Personalice su búsqueda
            </h2>
            <div className="flex flex-col tablet:flex-row items-stretch tablet:items-center gap-2.5 max-w-3xl">
              <div className="flex-1 flex items-center gap-2 border border-[var(--color-avia-border)] rounded-xl px-3.5 py-2.5 bg-white">
                <Calendar className="w-4 h-4 text-[var(--ds-gray-700)] shrink-0" />
                <div className="text-xs">
                  <p className="text-[var(--ds-gray-700)]">Personalizar fechas</p>
                  <p className="font-medium text-[var(--ds-secondary)]">
                    {search.checkIn} — {search.checkOut}
                  </p>
                </div>
              </div>
              <div className="flex-1 flex items-center gap-2 border border-[var(--color-avia-border)] rounded-xl px-3.5 py-2.5 bg-white">
                <Users className="w-4 h-4 text-[var(--ds-gray-700)] shrink-0" />
                <div className="text-xs">
                  <p className="text-[var(--ds-gray-700)]">¿Quiénes van?</p>
                  <p className="font-medium text-[var(--ds-secondary)]">
                    {search.adults + search.children} huéspedes, {search.rooms} habitaciones
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveModal('modify')}
                className="min-h-[44px] px-5 rounded-full border border-[var(--color-avia-border)] bg-white hover:bg-[var(--ds-surface)] text-sm font-medium text-[var(--ds-secondary)] inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Modificar</span>
                <Pencil className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </section>

        {/* Section 3: Habitaciones disponibles */}
        <section id="hotel-section-habitaciones" className="space-y-4 pt-4 border-t border-[var(--ds-gray-200)]">
          <div className="flex items-center gap-2">
            <BedDouble className="w-5 h-5 text-[var(--ds-secondary)]" />
            <h2 className="text-lg font-bold text-[var(--ds-secondary)]">
              Habitaciones disponibles en el alojamiento
            </h2>
          </div>

          {/* Selection Status Banner */}
          <div
            className={`rounded-xl px-4 py-3 flex items-center gap-2.5 text-xs tablet:text-sm ${allRoomsSelected
                ? 'bg-[var(--ds-success-50)] text-[var(--ds-success-800)] border border-[var(--ds-success-600)]/30'
                : 'bg-[var(--ds-warning-50)] text-[var(--ds-warning)] border border-[var(--ds-alert)]/40'
              }`}
          >
            {allRoomsSelected ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0" />
            )}
            <span className="font-medium">
              {allRoomsSelected
                ? 'Ha completado la selección de todas las habitaciones. Revise el resumen inferior para continuar.'
                : 'Complete la selección de todas las habitaciones para ver el costo total de su reserva'}
            </span>
          </div>

          {/* Room Tabs + Policy Filters */}
          <div className="flex flex-col tablet:flex-row tablet:items-center justify-between gap-3">
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
              <button
                type="button"
                onClick={() => setActiveRoomTab('all')}
                className={`min-h-[40px] px-4 rounded-full text-xs font-medium shrink-0 transition-colors cursor-pointer ${activeRoomTab === 'all'
                    ? 'bg-[var(--ds-primary-50)] text-[var(--ds-primary)] border border-[var(--ds-primary)] font-bold'
                    : 'bg-white text-[var(--ds-secondary)] border border-[var(--color-avia-border)] hover:bg-[var(--ds-surface)]'
                  }`}
              >
                Todas
              </button>
              {Array.from({ length: search.rooms }, (_, i) => i + 1).map((slot) => {
                const isSelectedSlot = Boolean(selectedRooms[slot]);
                const isActive = activeRoomTab === slot;
                return (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => setActiveRoomTab(slot)}
                    className={`min-h-[40px] px-4 rounded-full text-xs font-medium shrink-0 inline-flex items-center gap-1.5 transition-colors cursor-pointer ${isActive
                        ? 'bg-[var(--ds-primary-50)] text-[var(--ds-primary)] border border-[var(--ds-primary)] font-bold'
                        : 'bg-white text-[var(--ds-secondary)] border border-[var(--color-avia-border)] hover:bg-[var(--ds-surface)]'
                      }`}
                  >
                    {isSelectedSlot && <CheckCircle2 className="w-3.5 h-3.5 text-[var(--ds-action)]" />}
                    <span>Habitación {slot}</span>
                  </button>
                );
              })}
            </div>

            {/* Quick Policy Filters */}
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
              {(
                [
                  { id: 'all', label: 'Todas las tarifas' },
                  { id: 'free_cancellation', label: 'Cancelación gratis' },
                  { id: 'breakfast', label: 'Desayuno incluido' },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setPolicyFilter(f.id)}
                  className={`min-h-[36px] px-3 rounded-lg text-xs shrink-0 transition-colors cursor-pointer ${policyFilter === f.id
                      ? 'bg-[var(--ds-secondary)] text-white font-medium'
                      : 'bg-[var(--ds-surface)] text-[var(--ds-gray-800)] hover:bg-[var(--ds-gray-200)]'
                    }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {/* Room Cards Grid */}
          <div className="grid grid-cols-1 tablet:grid-cols-2 desk:grid-cols-3 gap-5">
            {filteredRooms.map((room) => (
              <article
                key={room.id}
                className="rounded-2xl border border-[var(--ds-gray-200)] bg-white p-4 flex flex-col justify-between gap-4 shadow-[0_1px_8px_rgba(0,0,0,0.05)] hover:border-[var(--ds-primary)]/50 transition-colors"
              >
                <div className="space-y-2.5">
                  {/* Applicable rooms badge */}
                  <p className="text-xs font-medium text-[var(--ds-success-600)] flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    <span>Aplica habitación {room.applicableRooms.join(' , ')}</span>
                  </p>

                  {/* Urgency */}
                  <p className="text-xs font-bold text-[var(--ds-primary)]">
                    ¡Quedan {room.remainingCount} habitaciones!
                  </p>

                  {/* Room Title + Meal Plan */}
                  <div>
                    <h3 className="text-base font-bold text-[var(--ds-secondary)] leading-snug">
                      {room.name}
                    </h3>
                    <p className="text-xs text-[var(--ds-gray-800)] mt-0.5">{room.mealPlan}</p>
                  </div>

                  {/* Bed & Capacity */}
                  <div className="space-y-1 pt-1">
                    <p className="text-xs text-[var(--ds-secondary)] flex items-center gap-1.5">
                      <BedDouble className="w-3.5 h-3.5 text-[var(--ds-gray-700)] shrink-0" />
                      <span>{room.bedType}</span>
                    </p>
                    <p className="text-xs text-[var(--ds-secondary)] flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5 text-[var(--ds-gray-700)] shrink-0" />
                      <span>{room.maxGuests} personas</span>
                    </p>
                  </div>

                  {/* Cancellation Policy */}
                  {room.isNonRefundable ? (
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[var(--ds-warning-50)] text-[var(--ds-warning)] text-xs font-medium">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>Tarifa no reembolsable</span>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleOpenPolicies(room.name)}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[var(--ds-primary-50)]/60 text-[var(--ds-primary)] text-xs font-medium hover:underline text-left cursor-pointer"
                    >
                      <Info className="w-3.5 h-3.5 shrink-0" />
                      <span>Cancelación gratis hasta: {room.freeCancellationUntil}</span>
                    </button>
                  )}

                  {/* Price */}
                  <div className="pt-2">
                    <p className="text-lg font-bold text-[var(--ds-secondary)]">
                      {formatCurrency(room.pricePerNightCOP * search.nights, currency)}{' '}
                      <span className="text-xs font-normal">total</span>
                    </p>
                    <p className="text-xs text-[var(--ds-gray-800)]">
                      {formatCurrency(room.pricePerNightCOP, currency)} noche
                    </p>
                  </div>
                </div>

                {/* Interactive Room Slot Selector Pills */}
                <div className="space-y-2 pt-2 border-t border-[var(--ds-gray-100)]">
                  {Array.from({ length: search.rooms }, (_, i) => i + 1).map((slot) => {
                    const isAssignedHere = selectedRooms[slot]?.id === room.id;
                    return (
                      <div
                        key={slot}
                        className={`flex items-center gap-2 p-1 rounded-full border transition-all ${isAssignedHere
                            ? 'border-[var(--ds-action)] bg-[var(--ds-success-50)]'
                            : 'border-[var(--ds-gray-200)] bg-white shadow-[0_1px_5px_rgba(0,0,0,0.06)]'
                          }`}
                      >
                        <button
                          type="button"
                          onClick={() => handleToggleRoomSlot(room, slot)}
                          className={`min-h-[36px] px-3.5 rounded-full text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer ${isAssignedHere
                              ? 'bg-[var(--ds-action)] text-white'
                              : 'bg-[var(--ds-gray-100)] hover:bg-[var(--ds-gray-200)] text-[var(--ds-secondary)]'
                            }`}
                        >
                          {isAssignedHere ? (
                            <>
                              <Check className="w-3.5 h-3.5" />
                              <span>Elegida</span>
                            </>
                          ) : (
                            <>
                              <Plus className="w-3.5 h-3.5" />
                              <span>Elegir</span>
                            </>
                          )}
                        </button>
                        <span className="text-xs font-medium text-[var(--ds-secondary)]">
                          Habitación {slot}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </article>
            ))}
          </div>

          <div className="text-xs text-[var(--ds-gray-800)] space-y-1.5 pt-2">
            <p>
              Las tarifas listadas corresponden a ocupaciones dobles por habitación, salvo que se
              especifique lo contrario; no incluyen tasas ni gastos de servicio.
            </p>
            <button
              type="button"
              onClick={() => setActiveModal('taxes')}
              className="text-[var(--ds-primary)] hover:underline inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Info className="w-3.5 h-3.5 shrink-0" />
              <span>
                Consulte nuestras Políticas de responsabilidad y Términos y condiciones en nuestro
                sitio web.
              </span>
            </button>
          </div>
        </section>

        {/* Section 3.5: Reseñas y puntuación */}
        <div id="hotel-section-resenas">
          <HotelReviewsSection
            hotelName={hotel.name}
            stars={hotel.stars}
            provider={provider}
          />
        </div>

        {/* Section 4: Condiciones de alojamiento & Información importante */}
        <section id="hotel-section-condiciones" className="space-y-8 pt-6 border-t border-[var(--ds-gray-200)]">
          {/* Condiciones de alojamiento */}
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-[var(--ds-secondary)]">
              Condiciones de alojamiento
            </h2>

            <div className="space-y-3 text-xs tablet:text-sm text-[var(--ds-gray-800)]">
              <div>
                <h3 className="font-bold text-[var(--ds-secondary)]">Check-in</h3>
                <p>{hotel.conditions.checkIn}</p>
              </div>
              <div>
                <h3 className="font-bold text-[var(--ds-secondary)]">Check-out</h3>
                <p>{hotel.conditions.checkOut}</p>
              </div>
              <div>
                <h3 className="font-bold text-[var(--ds-secondary)]">
                  Instrucciones especiales de check-in
                </h3>
                {hotel.conditions.specialInstructions.map((line, i) => (
                  <p key={i}>{line}</p>
                ))}
              </div>
              <div>
                <h3 className="font-bold text-[var(--ds-secondary)]">Mascotas</h3>
                {hotel.conditions.pets.map((line, i) => (
                  <p key={i}>{line}</p>
                ))}
              </div>
              <div>
                <h3 className="font-bold text-[var(--ds-secondary)]">Niños y camas adicionales</h3>
                {hotel.conditions.childrenAndBeds.map((line, i) => (
                  <p key={i}>{line}</p>
                ))}
              </div>
              <div>
                <h3 className="font-bold text-[var(--ds-secondary)] mb-1.5">
                  Medios de pago ({paymentMode === 'destination' ? 'Pago en destino' : 'Pago en línea'})
                </h3>
                <div className="flex items-center gap-2">
                  {hotel.conditions.paymentMethods.map((method) => (
                    <span
                      key={method}
                      className="px-2.5 py-1 rounded border border-[var(--color-avia-border)] bg-[var(--ds-surface)] text-[11px] font-bold text-[var(--ds-secondary)]"
                    >
                      {method}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Información importante */}
          <div className="space-y-4 pt-4 border-t border-[var(--ds-gray-200)]">
            <h2 className="text-lg font-bold text-[var(--ds-secondary)]">
              Información importante
            </h2>

            <div className="space-y-4 text-xs tablet:text-sm text-[var(--ds-gray-800)] leading-relaxed">
              <div>
                <h3 className="font-bold text-[var(--ds-secondary)] mb-1">Cargos</h3>
                <ul className="space-y-1">
                  {hotel.importantInfo.charges.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="font-bold text-[var(--ds-secondary)] mb-1">Opciones extra</h3>
                <ul className="list-disc pl-5 space-y-1">
                  {hotel.importantInfo.extraOptions.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="font-bold text-[var(--ds-secondary)] mb-1">
                  Políticas de la propiedad
                </h3>
                <ul className="space-y-1">
                  {hotel.importantInfo.propertyPolicies.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="font-bold text-[var(--ds-secondary)] mb-1">Avisos importantes</h3>
                <ul className="space-y-1">
                  {hotel.importantInfo.importantNotices.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="font-bold text-[var(--ds-secondary)] mb-1">
                  Términos y condiciones
                </h3>
                <button
                  type="button"
                  onClick={() => handleOpenPolicies()}
                  className="text-[var(--ds-primary)] hover:underline cursor-pointer"
                >
                  Consulte aquí todos los términos y condiciones
                </button>
              </div>

              <div>
                <h3 className="font-bold text-[var(--ds-secondary)] mb-1">Observaciones</h3>
                {hotel.importantInfo.observations.map((item, i) => (
                  <p key={i}>{item}</p>
                ))}
              </div>
            </div>
          </div>

          {/* Asistencia WhatsApp: ¿Tiene alguna duda? (Fase 3) */}
          <div className="rounded-2xl border border-[var(--ds-gray-200)] bg-[var(--ds-surface)] p-4 tablet:p-5 flex flex-col tablet:flex-row tablet:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-[var(--ds-success-50)] text-[var(--ds-action)] flex items-center justify-center shrink-0">
                <MessageCircle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[var(--ds-secondary)]">
                  ¿Tiene alguna duda sobre este alojamiento?
                </h3>
                <p className="text-xs text-[var(--ds-gray-800)] mt-0.5">
                  Nuestro equipo de asesores está disponible para ayudarle con su reserva en{' '}
                  {hotel.name}.
                </p>
              </div>
            </div>
            <a
              href={whatsappHelpUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] px-5 py-2.5 rounded-full bg-[var(--ds-action)] hover:bg-[var(--ds-action-hover)] text-white text-xs tablet:text-sm font-medium inline-flex items-center justify-center gap-2 shrink-0 transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Haga clic aquí</span>
            </a>
          </div>
        </section>
      </div>

      {/* Sticky Selection Summary Bar */}
      <RoomSummaryBar
        totalRoomsNeeded={search.rooms}
        selectedRooms={selectedRooms}
        currency={currency}
        nights={search.nights}
        onRemoveRoom={handleRemoveRoomSlot}
        onContinue={handleContinueReservation}
      />

      {/* Fase 2: Modales interactivos */}
      <HotelGalleryModal
        isOpen={activeModal === 'gallery'}
        onClose={() => setActiveModal(null)}
        hotelName={hotel.name}
        location={hotel.location}
        stars={hotel.stars}
        images={hotel.galleryImages}
      />
      <HotelMapModal
        isOpen={activeModal === 'map'}
        onClose={() => setActiveModal(null)}
        hotelName={hotel.name}
        location={hotel.location}
        mapPreviewImage={hotel.mapPreviewImage}
      />
      <HotelPoliciesModal
        isOpen={activeModal === 'policies'}
        onClose={() => setActiveModal(null)}
        roomName={policyRoomName}
      />
      <HotelTaxesModal
        isOpen={activeModal === 'taxes'}
        onClose={() => setActiveModal(null)}
      />
      <HotelCurrencyModal
        isOpen={activeModal === 'currency'}
        onClose={() => setActiveModal(null)}
        currentCurrency={currency}
        onSelectCurrency={handleSelectCurrency}
      />
      <HotelModifySearchModal
        isOpen={activeModal === 'modify'}
        onClose={() => setActiveModal(null)}
        searchParams={search}
        onApplySearch={handleApplySearch}
      />
    </div>
  );
};
