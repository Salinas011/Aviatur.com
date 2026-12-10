import React, { useMemo, useState } from 'react';
import { useApp } from '@aviatur/context/AppContext';
import { formatCurrency } from '@shared/utils/currency';
import type { CurrencyCode, DocType } from '@shared/types';
import {
  PaymentSection,
  type PaymentMethodType,
} from '@shared/components/PaymentSection';
import {
  ArrowLeft,
  ArrowRight,
  BedDouble,
  Check,
  ChevronDown,
  ChevronUp,
  Info,
  MapPin,
  Star,
  Users,
  X,
} from 'lucide-react';
import { HotelSteps } from './HotelSteps';
import { HotelPoliciesModal } from './modals/HotelPoliciesModal';

interface GuestFormData {
  id: string;
  isChild: boolean;
  label: string;
  firstName: string;
  lastName: string;
  docType: DocType;
  docNumber: string;
  birthDate: string;
  passportExpiry: string;
  gender: string;
  nationality: string;
}

const EXTRA_SERVICES = [
  {
    id: 'chubb',
    brand: 'CHUBB',
    priceCOP: 5925,
    description: 'Seguro de cancelación de viaje y envío de pérdida y demora en el equipaje.',
  },
  {
    id: 'pressreader',
    brand: 'PressReader',
    priceCOP: 9900,
    description: 'Más de 100 revistas para leer en móvil o en computador (Forbes, Cromos, etc).',
  },
  {
    id: 'co2cero',
    brand: 'CO2CERO',
    priceCOP: 1471,
    description: 'Compense su huella de carbono durante el viaje.',
  },
];

export const HotelCheckoutView: React.FC = () => {
  const {
    currency,
    setCurrency,
    navigateTo,
    showToast,
    user,
    billingInfo,
    cards,
    passengers,
    hotelCheckoutDraft,
    completeHotelCheckout,
  } = useApp();

  const draft = hotelCheckoutDraft ?? {
    hotelId: 'hotel-las-islas',
    hotelName: 'Hotel Las Islas',
    hotelLocation: 'Isla Barú, Bolívar, Colombia',
    hotelStars: 5,
    hotelImage: '/assets/hoteles-dispo/hotel-1.png',
    checkIn: '2026-12-08',
    checkOut: '2026-12-15',
    nights: 7,
    adults: 2,
    children: 0,
    roomsCount: 1,
    paymentMode: 'online' as const,
    selectedRooms: [
      {
        slot: 1,
        roomId: 'room-1',
        roomName: 'Suite Deluxe con Vista al Mar',
        pricePerNightCOP: 950000,
        totalPriceCOP: 6650000,
        isNonRefundable: false,
        freeCancellationUntil: '05/12/2026',
        maxGuests: 2,
      },
    ],
  };

  // Facturador state
  const [billingDocType, setBillingDocType] = useState<DocType>(
    billingInfo?.docType ?? 'C.C'
  );
  const [billingDocNumber, setBillingDocNumber] = useState(
    billingInfo?.docNumber ?? user.docNumber ?? ''
  );
  const [billingFirstName, setBillingFirstName] = useState(
    billingInfo?.firstName ?? user.name ?? ''
  );
  const [billingLastName, setBillingLastName] = useState(
    billingInfo?.lastName ?? user.lastName ?? ''
  );
  const [sameAsFirstAdult, setSameAsFirstAdult] = useState(false);

  // Guests state (Adults + Children)
  const [guests, setGuests] = useState<GuestFormData[]>(() => {
    const list: GuestFormData[] = [];
    for (let i = 0; i < Math.max(1, draft.adults); i++) {
      const savedPax = passengers[i];
      list.push({
        id: `adult-${i + 1}`,
        isChild: false,
        label: `Adulto ${i + 1}`,
        firstName: i === 0 ? savedPax?.firstName ?? user.name ?? '' : savedPax?.firstName ?? '',
        lastName: i === 0 ? savedPax?.lastName ?? user.lastName ?? '' : savedPax?.lastName ?? '',
        docType: savedPax?.docType ?? 'C.C',
        docNumber: i === 0 ? savedPax?.docNumber ?? user.docNumber ?? '' : savedPax?.docNumber ?? '',
        birthDate: savedPax?.birthDate ?? '',
        passportExpiry: savedPax?.passportExpiry ?? '',
        gender: savedPax?.gender ?? 'Masculino',
        nationality: savedPax?.nationality ?? 'Colombia',
      });
    }
    for (let j = 0; j < draft.children; j++) {
      list.push({
        id: `child-${j + 1}`,
        isChild: true,
        label: `Niño ${j + 1} (menor de 12 años)`,
        firstName: '',
        lastName: '',
        docType: 'T.I',
        docNumber: '',
        birthDate: '',
        passportExpiry: '',
        gender: 'Masculino',
        nationality: 'Colombia',
      });
    }
    return list;
  });

  // Extra services
  const [selectedExtras, setSelectedExtras] = useState<string[]>([]);

  // PaymentSection state
  const defaultCard = cards.find((c) => c.isDefault) ?? cards[0];
  const [selectedCardId, setSelectedCardId] = useState<string>(
    defaultCard?.id ?? 'new'
  );
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodType>('card');
  const [giftCardCode, setGiftCardCode] = useState('');
  const [giftCardApplied, setGiftCardApplied] = useState(false);
  const [cardNumber, setCardNumber] = useState(
    defaultCard ? `4111 1111 1111 ${defaultCard.last4}` : ''
  );
  const [cardExpiry, setCardExpiry] = useState(defaultCard?.expiry ?? '');
  const [cardCvv, setCardCvv] = useState('');
  const [cardInstallments, setCardInstallments] = useState('1');
  const [holderDocType, setHolderDocType] = useState<DocType>(
    defaultCard?.docType ?? 'C.C'
  );
  const [holderDocNumber, setHolderDocNumber] = useState(
    defaultCard?.docNumber ?? user.docNumber ?? ''
  );
  const [holderFirstName, setHolderFirstName] = useState(
    defaultCard?.firstName ?? user.name ?? ''
  );
  const [holderLastName, setHolderLastName] = useState(
    defaultCard?.lastName ?? user.lastName ?? ''
  );
  const [holderPhonePrefix, setHolderPhonePrefix] = useState('+57');
  const [holderPhone, setHolderPhone] = useState(user.phone ?? '3001234567');
  const [holderEmail, setHolderEmail] = useState(user.email ?? '');
  const [holderAddress, setHolderAddress] = useState(user.address ?? 'Calle 20');
  const [pseBank, setPseBank] = useState('Bancolombia');

  // Terms & UI state
  const [acceptPrivacy, setAcceptPrivacy] = useState(false);
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [acceptMarketing, setAcceptMarketing] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [isSummaryExpanded, setIsSummaryExpanded] = useState(true);
  const [isMobileDetailOpen, setIsMobileDetailOpen] = useState(false);
  const [isPoliciesOpen, setIsPoliciesOpen] = useState(false);

  // Totals
  const roomsTotalCOP = useMemo(
    () => draft.selectedRooms.reduce((sum, r) => sum + r.totalPriceCOP, 0),
    [draft.selectedRooms]
  );
  const baseFareCOP = Math.round(roomsTotalCOP * 0.81);
  const taxesCOP = roomsTotalCOP - baseFareCOP;
  const extrasTotalCOP = EXTRA_SERVICES.filter((e) =>
    selectedExtras.includes(e.id)
  ).reduce((sum, e) => sum + e.priceCOP, 0);
  const giftDiscountCOP = giftCardApplied ? Math.min(200000, roomsTotalCOP) : 0;
  const totalPayableCOP = Math.max(0, roomsTotalCOP + extrasTotalCOP - giftDiscountCOP);

  const handleToggleSameAsAdult = (checked: boolean) => {
    setSameAsFirstAdult(checked);
    if (checked && guests[0]) {
      setBillingFirstName(guests[0].firstName);
      setBillingLastName(guests[0].lastName);
      setBillingDocType(guests[0].docType);
      setBillingDocNumber(guests[0].docNumber);
    }
  };

  const updateGuest = (idx: number, patch: Partial<GuestFormData>) => {
    setGuests((prev) =>
      prev.map((g, i) => (i === idx ? { ...g, ...patch } : g))
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);

    const missingGuest = guests.some(
      (g) => !g.firstName.trim() || !g.lastName.trim() || !g.docNumber.trim()
    );
    if (missingGuest || !billingFirstName.trim() || !billingDocNumber.trim()) {
      showToast(
        'Campos requeridos',
        'Por favor complete los datos del facturador y de todos los huéspedes.',
        'error'
      );
      return;
    }

    if (!acceptPrivacy || !acceptTerms) {
      showToast(
        'Políticas requeridas',
        'Debe autorizar el tratamiento de datos y aceptar los términos y condiciones.',
        'error'
      );
      return;
    }

    const roomDetails = draft.selectedRooms.map((r) => ({
      roomName: `${r.roomName} (Hab. ${r.slot})`,
      adults: Math.max(1, Math.ceil(draft.adults / Math.max(1, draft.roomsCount))),
      children:
        draft.children > 0
          ? Math.ceil(draft.children / Math.max(1, draft.roomsCount))
          : 0,
      locator: `HTL-${Math.floor(100000 + Math.random() * 899999)}`,
    }));

    const guestNames = guests.map((g) => `${g.firstName.trim()} ${g.lastName.trim()}`);

    completeHotelCheckout({
      hotelName: draft.hotelName,
      hotelLocation: draft.hotelLocation,
      checkIn: draft.checkIn,
      checkOut: draft.checkOut,
      nights: draft.nights,
      rooms: roomDetails,
      guestNames,
      totalFare: totalPayableCOP,
      paymentMethod: paymentMethod === 'cash' ? 'Efectivo' : 'Tarjeta',
    });
  };

  const renderSummarySidebar = () => (
    <div className="space-y-4">
      {/* Tariff Breakdown Card */}
      <div className="bg-white rounded-[var(--ds-radius-16)] border border-[var(--ds-gray-200)] shadow-[0_1px_7px_rgba(0,0,0,0.08)] overflow-hidden">
        <button
          type="button"
          onClick={() => setIsSummaryExpanded((v) => !v)}
          className="w-full px-4 py-3.5 flex items-center justify-between text-left border-b border-[var(--ds-gray-200)] cursor-pointer"
        >
          <span className="inline-flex items-center gap-2 text-sm font-bold text-[var(--ds-secondary)]">
            <BedDouble className="w-4 h-4 text-[var(--ds-primary)]" aria-hidden="true" />
            <span>Hotel</span>
          </span>
          {isSummaryExpanded ? (
            <ChevronUp className="w-4 h-4 text-[var(--ds-gray-700)]" />
          ) : (
            <ChevronDown className="w-4 h-4 text-[var(--ds-gray-700)]" />
          )}
        </button>

        {isSummaryExpanded && (
          <div className="p-4 space-y-2.5 text-sm">
            <div className="flex justify-between text-[var(--ds-gray-800)]">
              <span>Tarifa base</span>
              <span>
                {formatCurrency(baseFareCOP, currency)} {currency}
              </span>
            </div>
            <div className="flex justify-between text-[var(--ds-gray-800)]">
              <span className="inline-flex items-center gap-1">
                <span>Impuestos</span>
                <Info className="w-3.5 h-3.5 text-[var(--ds-gray-600)]" />
              </span>
              <span>
                {formatCurrency(taxesCOP, currency)} {currency}
              </span>
            </div>
            {extrasTotalCOP > 0 && (
              <div className="flex justify-between text-[var(--ds-gray-800)]">
                <span>Servicios adicionales</span>
                <span>
                  {formatCurrency(extrasTotalCOP, currency)} {currency}
                </span>
              </div>
            )}
            {giftDiscountCOP > 0 && (
              <div className="flex justify-between text-[var(--ds-success-600)] font-medium">
                <span>Tarjeta regalo</span>
                <span>
                  -{formatCurrency(giftDiscountCOP, currency)} {currency}
                </span>
              </div>
            )}
            <div className="pt-2.5 border-t border-[var(--ds-gray-200)] flex items-baseline justify-between">
              <span className="text-xs font-bold text-[var(--ds-primary)]">
                Total tarifa
              </span>
              <span className="text-lg font-bold text-[var(--ds-primary)]">
                {formatCurrency(totalPayableCOP, currency)} {currency}
              </span>
            </div>

            <div className="rounded-[var(--ds-radius-8)] bg-[var(--ds-success-50)] px-3 py-2 text-right">
              <p className="text-sm font-bold text-[var(--ds-success-800)]">
                {formatCurrency(Math.round(totalPayableCOP * 0.98), currency)}{' '}
                {currency}
              </p>
              <p className="text-[11px] text-[var(--ds-success-800)]">
                Al pagar con tarjeta Mastercard
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Hotel & Rooms Card */}
      <div className="bg-white rounded-[var(--ds-radius-16)] border border-[var(--ds-gray-200)] shadow-[0_1px_7px_rgba(0,0,0,0.08)] p-4 space-y-4">
        <div className="flex items-start gap-3">
          <img
            src={draft.hotelImage}
            alt={draft.hotelName}
            className="w-20 h-20 rounded-[var(--ds-radius-8)] object-cover shrink-0"
          />
          <div className="min-w-0 space-y-1">
            <h3 className="text-base font-bold text-[var(--ds-secondary)] leading-tight">
              {draft.hotelName}
            </h3>
            <div className="flex items-center gap-0.5">
              {Array.from({ length: draft.hotelStars }).map((_, idx) => (
                <Star
                  key={idx}
                  className="w-3.5 h-3.5 fill-[#F5B82E] text-[#F5B82E]"
                  aria-hidden="true"
                />
              ))}
            </div>
            <p className="text-xs text-[var(--ds-gray-800)] flex items-start gap-1">
              <MapPin className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{draft.hotelLocation}</span>
            </p>
          </div>
        </div>

        {/* Dates */}
        <div className="grid grid-cols-3 items-center text-center py-2.5 border-y border-[var(--ds-gray-200)] text-xs">
          <div className="text-left">
            <p className="text-[var(--ds-gray-700)]">Check-in</p>
            <p className="font-bold text-[var(--ds-secondary)]">{draft.checkIn}</p>
          </div>
          <div className="text-[var(--ds-gray-800)] font-medium">
            {draft.nights} {draft.nights === 1 ? 'noche' : 'noches'}
          </div>
          <div className="text-right">
            <p className="text-[var(--ds-gray-700)]">Check-out</p>
            <p className="font-bold text-[var(--ds-secondary)]">{draft.checkOut}</p>
          </div>
        </div>

        {/* Rooms Summary */}
        <div className="flex items-center justify-between text-xs font-medium text-[var(--ds-secondary)]">
          <span>
            {draft.roomsCount}{' '}
            {draft.roomsCount === 1 ? 'habitación' : 'habitaciones'}
          </span>
          <span className="inline-flex items-center gap-1">
            <Users className="w-3.5 h-3.5" aria-hidden="true" />
            <span>
              {draft.adults} {draft.adults === 1 ? 'Adulto' : 'Adultos'}
              {draft.children > 0
                ? `, ${draft.children} ${draft.children === 1 ? 'Niño' : 'Niños'}`
                : ''}
            </span>
          </span>
        </div>

        <div className="space-y-2">
          {draft.selectedRooms.map((room) => (
            <div
              key={room.slot}
              className="rounded-[var(--ds-radius-8)] border border-[var(--ds-gray-200)] p-2.5 text-xs space-y-1"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-[var(--ds-secondary)]">
                  {room.slot}. {room.roomName}
                </span>
                <span className="inline-flex items-center gap-1 text-[var(--ds-gray-700)] shrink-0">
                  <Users className="w-3 h-3" />
                  {room.maxGuests}
                </span>
              </div>
              <p
                className={`inline-flex items-center gap-1 font-medium ${
                  room.isNonRefundable
                    ? 'text-[var(--ds-warning)]'
                    : 'text-[var(--ds-primary)]'
                }`}
              >
                {room.isNonRefundable ? (
                  <span>No reembolsable</span>
                ) : (
                  <>
                    <Check className="w-3 h-3" />
                    <span>Reembolsable</span>
                  </>
                )}
              </p>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setIsPoliciesOpen(true)}
          className="text-xs font-semibold text-[var(--ds-primary)] hover:underline inline-flex items-center gap-1 cursor-pointer"
        >
          <span>Más detalles</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex-1 bg-[var(--ds-surface)] pb-28">
      {/* Dedicated Header + Stepper */}
      <header className="sticky top-0 z-30 bg-[var(--ds-white)] border-b border-[var(--ds-gray-200)]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 h-14 flex items-center justify-between gap-3">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => navigateTo('hoteles/room-list')}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--ds-secondary)] hover:text-[var(--ds-primary)] min-h-[40px] cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Volver</span>
            </button>
          </div>

          <select
            aria-label="Seleccionar moneda"
            value={currency}
            onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
            className="min-h-[38px] px-3 rounded-full border border-[#D9D9D9] bg-white text-xs sm:text-sm font-medium text-[var(--ds-secondary)] cursor-pointer"
          >
            <option value="COP">🇨🇴 COP</option>
            <option value="USD">🇺🇸 USD</option>
            <option value="EUR">🇪🇺 EUR</option>
          </select>
        </div>

        <HotelSteps currentStep={2} />
      </header>

      <form
        id="hotel-checkout-form"
        onSubmit={handleSubmit}
        noValidate
        className="max-w-[1280px] mx-auto px-4 sm:px-8 pt-6"
      >
        <div className="grid grid-cols-1 desk:grid-cols-[1fr_360px] gap-6 items-start">
          {/* Left Column: Forms */}
          <div className="space-y-5 min-w-0">
            {/* Pago en destino / garantía banner */}
            {draft.paymentMode === 'destination' && (
              <div className="rounded-[var(--ds-radius-8)] bg-[var(--ds-primary-50)] px-4 py-3 flex items-start gap-2.5 text-xs sm:text-sm text-[var(--ds-primary)]">
                <Info className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="font-bold">
                    No se realizará ningún cobro en este momento.
                  </p>
                  <p>
                    El valor a pagar ahora es de $0 COP. La información de la
                    tarjeta se solicita únicamente como garantía de la reserva
                    del hotel.
                  </p>
                </div>
              </div>
            )}

            {/* Datos Facturador */}
            <section className="bg-white rounded-[var(--ds-radius-16)] border border-[var(--ds-gray-200)] shadow-[0_1px_7px_rgba(0,0,0,0.06)] p-4 sm:p-6 space-y-4">
              <div>
                <h2 className="text-base sm:text-lg font-bold text-[var(--ds-primary)]">
                  Datos Facturador
                </h2>
                <p className="text-xs sm:text-sm text-[var(--ds-gray-800)] mt-0.5">
                  Guardamos sus datos de facturación para compras futuras.{' '}
                  <strong>¡Compre fácil y rápido!</strong>
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[var(--ds-gray-800)] mb-1">
                    Tipo de documento
                  </label>
                  <select
                    value={billingDocType}
                    onChange={(e) => setBillingDocType(e.target.value as DocType)}
                    className="w-full min-h-[44px] px-3 rounded-[var(--ds-radius-8)] border border-[#D9D9D9] text-sm bg-white"
                  >
                    <option value="C.C">C.C</option>
                    <option value="C.E">C.E</option>
                    <option value="PASAPORTE">Pasaporte</option>
                    <option value="NIT">NIT</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[var(--ds-gray-800)] mb-1">
                    N° Documento *
                  </label>
                  <input
                    type="text"
                    value={billingDocNumber}
                    onChange={(e) => setBillingDocNumber(e.target.value)}
                    placeholder="N° Documento"
                    className={`w-full min-h-[44px] px-3 rounded-[var(--ds-radius-8)] border text-sm ${
                      submitted && !billingDocNumber.trim()
                        ? 'border-[var(--ds-destructive)]'
                        : 'border-[#D9D9D9]'
                    }`}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[var(--ds-gray-800)] mb-1">
                    Nombres *
                  </label>
                  <input
                    type="text"
                    value={billingFirstName}
                    onChange={(e) => setBillingFirstName(e.target.value)}
                    placeholder="Nombres"
                    className={`w-full min-h-[44px] px-3 rounded-[var(--ds-radius-8)] border text-sm ${
                      submitted && !billingFirstName.trim()
                        ? 'border-[var(--ds-destructive)]'
                        : 'border-[#D9D9D9]'
                    }`}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[var(--ds-gray-800)] mb-1">
                    Apellidos *
                  </label>
                  <input
                    type="text"
                    value={billingLastName}
                    onChange={(e) => setBillingLastName(e.target.value)}
                    placeholder="Apellidos"
                    className="w-full min-h-[44px] px-3 rounded-[var(--ds-radius-8)] border border-[#D9D9D9] text-sm"
                  />
                </div>
              </div>

              <label className="inline-flex items-center gap-2 text-xs sm:text-sm text-[var(--ds-secondary)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={sameAsFirstAdult}
                  onChange={(e) => handleToggleSameAsAdult(e.target.checked)}
                  className="w-4 h-4 rounded border-[#D9D9D9] text-[var(--ds-primary)]"
                />
                <span>
                  Los datos de facturación son los mismos que los del{' '}
                  <strong>primer adulto</strong>.
                </span>
              </label>
            </section>

            {/* Huéspedes (Adultos y Niños) */}
            {guests.map((guest, idx) => (
              <section
                key={guest.id}
                className="bg-white rounded-[var(--ds-radius-16)] border border-[var(--ds-gray-200)] shadow-[0_1px_7px_rgba(0,0,0,0.06)] p-4 sm:p-6 space-y-4"
              >
                <h2 className="text-base sm:text-lg font-bold text-[var(--ds-primary)]">
                  {guest.label}
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-[var(--ds-gray-800)] mb-1">
                      Nombres *
                    </label>
                    <input
                      type="text"
                      value={guest.firstName}
                      onChange={(e) =>
                        updateGuest(idx, { firstName: e.target.value })
                      }
                      placeholder="Nombres"
                      className={`w-full min-h-[44px] px-3 rounded-[var(--ds-radius-8)] border text-sm ${
                        submitted && !guest.firstName.trim()
                          ? 'border-[var(--ds-destructive)]'
                          : 'border-[#D9D9D9]'
                      }`}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[var(--ds-gray-800)] mb-1">
                      Apellidos *
                    </label>
                    <input
                      type="text"
                      value={guest.lastName}
                      onChange={(e) =>
                        updateGuest(idx, { lastName: e.target.value })
                      }
                      placeholder="Apellidos"
                      className={`w-full min-h-[44px] px-3 rounded-[var(--ds-radius-8)] border text-sm ${
                        submitted && !guest.lastName.trim()
                          ? 'border-[var(--ds-destructive)]'
                          : 'border-[#D9D9D9]'
                      }`}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[var(--ds-gray-800)] mb-1">
                      Tipo de documento
                    </label>
                    <select
                      value={guest.docType}
                      onChange={(e) =>
                        updateGuest(idx, { docType: e.target.value as DocType })
                      }
                      className="w-full min-h-[44px] px-3 rounded-[var(--ds-radius-8)] border border-[#D9D9D9] text-sm bg-white"
                    >
                      <option value="C.C">C.C</option>
                      <option value="C.E">C.E</option>
                      <option value="PASAPORTE">Pasaporte</option>
                      <option value="T.I">T.I</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[var(--ds-gray-800)] mb-1">
                      N° Documento *
                    </label>
                    <input
                      type="text"
                      value={guest.docNumber}
                      onChange={(e) =>
                        updateGuest(idx, { docNumber: e.target.value })
                      }
                      placeholder="N° Documento"
                      className={`w-full min-h-[44px] px-3 rounded-[var(--ds-radius-8)] border text-sm ${
                        submitted && !guest.docNumber.trim()
                          ? 'border-[var(--ds-destructive)]'
                          : 'border-[#D9D9D9]'
                      }`}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[var(--ds-gray-800)] mb-1">
                      Fecha de nacimiento
                    </label>
                    <input
                      type="date"
                      value={guest.birthDate}
                      onChange={(e) =>
                        updateGuest(idx, { birthDate: e.target.value })
                      }
                      className="w-full min-h-[44px] px-3 rounded-[var(--ds-radius-8)] border border-[#D9D9D9] text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[var(--ds-gray-800)] mb-1">
                      Expiración pasaporte
                    </label>
                    <input
                      type="date"
                      value={guest.passportExpiry}
                      onChange={(e) =>
                        updateGuest(idx, { passportExpiry: e.target.value })
                      }
                      className="w-full min-h-[44px] px-3 rounded-[var(--ds-radius-8)] border border-[#D9D9D9] text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[var(--ds-gray-800)] mb-1">
                      Género
                    </label>
                    <select
                      value={guest.gender}
                      onChange={(e) =>
                        updateGuest(idx, { gender: e.target.value })
                      }
                      className="w-full min-h-[44px] px-3 rounded-[var(--ds-radius-8)] border border-[#D9D9D9] text-sm bg-white"
                    >
                      <option value="Masculino">Masculino</option>
                      <option value="Femenino">Femenino</option>
                      <option value="Otro">Otro</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[var(--ds-gray-800)] mb-1">
                      Nacionalidad
                    </label>
                    <input
                      type="text"
                      value={guest.nationality}
                      onChange={(e) =>
                        updateGuest(idx, { nationality: e.target.value })
                      }
                      placeholder="Nacionalidad"
                      className="w-full min-h-[44px] px-3 rounded-[var(--ds-radius-8)] border border-[#D9D9D9] text-sm"
                    />
                  </div>
                </div>
              </section>
            ))}

            {/* Otros (Servicios adicionales) */}
            <section className="bg-white rounded-[var(--ds-radius-16)] border border-[var(--ds-gray-200)] shadow-[0_1px_7px_rgba(0,0,0,0.06)] p-4 sm:p-6 space-y-4">
              <h2 className="text-base sm:text-lg font-bold text-[var(--ds-secondary)]">
                Otros
              </h2>
              <div className="divide-y divide-[var(--ds-gray-200)]">
                {EXTRA_SERVICES.map((svc) => {
                  const isChecked = selectedExtras.includes(svc.id);
                  return (
                    <div key={svc.id} className="py-3 first:pt-0 last:pb-0 space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-extrabold tracking-wide text-[var(--ds-secondary)]">
                          {svc.brand}
                        </span>
                        <span className="text-xs sm:text-sm font-bold text-[var(--ds-primary)]">
                          Por {formatCurrency(svc.priceCOP, currency)} {currency}
                        </span>
                      </div>
                      <label className="flex items-start gap-2.5 text-xs sm:text-sm text-[var(--ds-secondary)] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() =>
                            setSelectedExtras((prev) =>
                              prev.includes(svc.id)
                                ? prev.filter((x) => x !== svc.id)
                                : [...prev, svc.id]
                            )
                          }
                          className="w-4 h-4 mt-0.5 rounded border-[#D9D9D9] text-[var(--ds-primary)]"
                        />
                        <span>{svc.description}</span>
                      </label>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Medios de pago (Reutiliza PaymentSection compartido) */}
            <PaymentSection
              currency={currency}
              cards={cards}
              selectedCardId={selectedCardId}
              onSelectSavedCard={(card) => {
                setSelectedCardId(card.id);
                setCardNumber(`4111 1111 1111 ${card.last4}`);
                setCardExpiry(card.expiry);
                setHolderDocType(card.docType);
                setHolderDocNumber(card.docNumber);
                setHolderFirstName(card.firstName);
                setHolderLastName(card.lastName);
              }}
              paymentMethod={paymentMethod}
              onChangePaymentMethod={setPaymentMethod}
              giftCardCode={giftCardCode}
              onChangeGiftCardCode={setGiftCardCode}
              giftCardApplied={giftCardApplied}
              onValidateGiftCard={() => {
                if (giftCardCode.trim()) {
                  setGiftCardApplied(true);
                  showToast(
                    'Tarjeta regalo aplicada',
                    'Se aplicó un descuento de $200.000 COP.'
                  );
                }
              }}
              cardNumber={cardNumber}
              onChangeCardNumber={setCardNumber}
              cardExpiry={cardExpiry}
              onChangeCardExpiry={setCardExpiry}
              cardCvv={cardCvv}
              onChangeCardCvv={setCardCvv}
              cardInstallments={cardInstallments}
              onChangeCardInstallments={setCardInstallments}
              holderDocType={holderDocType}
              onChangeHolderDocType={setHolderDocType}
              holderDocNumber={holderDocNumber}
              onChangeHolderDocNumber={setHolderDocNumber}
              holderFirstName={holderFirstName}
              onChangeHolderFirstName={setHolderFirstName}
              holderLastName={holderLastName}
              onChangeHolderLastName={setHolderLastName}
              holderPhonePrefix={holderPhonePrefix}
              onChangeHolderPhonePrefix={setHolderPhonePrefix}
              holderPhone={holderPhone}
              onChangeHolderPhone={setHolderPhone}
              holderEmail={holderEmail}
              onChangeHolderEmail={setHolderEmail}
              holderAddress={holderAddress}
              onChangeHolderAddress={setHolderAddress}
              pseBank={pseBank}
              onChangePseBank={setPseBank}
              submitted={submitted}
            />

            {/* Condiciones y políticas de cancelación */}
            <section className="bg-white rounded-[var(--ds-radius-16)] border border-[var(--ds-gray-200)] shadow-[0_1px_7px_rgba(0,0,0,0.06)] p-4 sm:p-6 space-y-3">
              <h2 className="text-base sm:text-lg font-bold text-[var(--ds-secondary)]">
                Condiciones y políticas de cancelación
              </h2>
              <button
                type="button"
                onClick={() => setIsPoliciesOpen(true)}
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[var(--ds-primary)] hover:underline cursor-pointer"
              >
                <span>Ver políticas del alojamiento</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </section>

            {/* Currency disclaimer */}
            <div className="rounded-[var(--ds-radius-8)] bg-[var(--ds-primary-50)] px-4 py-3 flex items-start gap-2.5 text-xs text-[var(--ds-primary)]">
              <Info className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <p>
                Las tarifas que se muestran en COP se basan en los tipos de cambio
                actuales, que pueden ser distintos al momento de viajar. Es
                posible que la institución emisora de su tarjeta cobre un cargo
                por transacción en moneda extranjera.
              </p>
            </div>

            {/* Legal checkboxes */}
            <div className="space-y-2.5 text-xs sm:text-sm text-[var(--ds-secondary)]">
              <label className="flex items-start gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={acceptPrivacy}
                  onChange={(e) => setAcceptPrivacy(e.target.checked)}
                  className="w-4 h-4 mt-0.5 rounded border-[#D9D9D9] text-[var(--ds-primary)]"
                />
                <span>
                  Autorizo el tratamiento de mis datos personales de conformidad
                  con la{' '}
                  <strong className="text-[var(--ds-primary)]">
                    política de privacidad
                  </strong>
                  . *
                </span>
              </label>

              <label className="flex items-start gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={acceptTerms}
                  onChange={(e) => setAcceptTerms(e.target.checked)}
                  className="w-4 h-4 mt-0.5 rounded border-[#D9D9D9] text-[var(--ds-primary)]"
                />
                <span>
                  Conozco y acepto los{' '}
                  <strong className="text-[var(--ds-primary)]">
                    términos y condiciones de la compra
                  </strong>{' '}
                  y los requisitos de documentación y migración para viajar. *
                </span>
              </label>

              <label className="flex items-start gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={acceptMarketing}
                  onChange={(e) => setAcceptMarketing(e.target.checked)}
                  className="w-4 h-4 mt-0.5 rounded border-[#D9D9D9] text-[var(--ds-primary)]"
                />
                <span>
                  Acepto el uso de mis datos personales para recibir boletines y
                  ofertas.
                </span>
              </label>
            </div>
          </div>

          {/* Right Column (Desktop Sticky Summary Sidebar) */}
          <aside className="hidden desk:block sticky top-[124px]">
            {renderSummarySidebar()}
          </aside>
        </div>
      </form>

      {/* Sticky Bottom Payment Bar */}
      <div className="fixed bottom-0 inset-x-0 z-40 bg-[var(--ds-secondary)] text-white shadow-[0_-4px_20px_rgba(0,0,0,0.18)]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <span className="text-sm sm:text-base font-bold truncate">
              {draft.hotelName}
            </span>
            <button
              type="button"
              onClick={() => setIsMobileDetailOpen(true)}
              className="desk:hidden inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white/15 text-xs font-medium cursor-pointer shrink-0"
            >
              <span>Ver detalle</span>
            </button>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <div className="text-right">
              <p className="text-[11px] text-white/80">
                Total tarifa {draft.adults + draft.children}{' '}
                {draft.adults + draft.children === 1 ? 'huésped' : 'huéspedes'}
              </p>
              <p className="text-base sm:text-lg font-bold">
                {formatCurrency(totalPayableCOP, currency)} {currency}
              </p>
            </div>
            <button
              type="submit"
              form="hotel-checkout-form"
              className="min-h-[44px] px-6 py-2.5 rounded-full bg-[var(--ds-action)] hover:bg-[var(--ds-action-hover)] text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer transition-colors"
            >
              <span>Pagar</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Detail Drawer */}
      {isMobileDetailOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Detalle de reserva"
          className="fixed inset-0 z-50 bg-black/50 flex items-end justify-center desk:hidden"
        >
          <div className="w-full max-h-[85dvh] bg-[var(--ds-surface)] rounded-t-[var(--ds-radius-16)] p-4 overflow-y-auto space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[var(--ds-secondary)]">
                Resumen de su estadía
              </h2>
              <button
                type="button"
                onClick={() => setIsMobileDetailOpen(false)}
                aria-label="Cerrar resumen"
                className="w-8 h-8 rounded-full bg-white flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {renderSummarySidebar()}
          </div>
        </div>
      )}

      <HotelPoliciesModal
        isOpen={isPoliciesOpen}
        onClose={() => setIsPoliciesOpen(false)}
        roomName={draft.selectedRooms[0]?.roomName}
      />
    </div>
  );
};
