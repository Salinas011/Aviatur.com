import React, { useState } from 'react';
import { useApp } from '@aviatur/context/AppContext';
import type { CurrencyCode } from '@shared/types';
import { formatCurrency, isCardExpired } from '@shared/utils/currency';
import { validateEmail, validateRequiredText, getFieldProps } from '@shared/utils/validators';
import { InputField } from '@shared/components/InputField';
import { PaymentSection, type PaymentMethodType } from '@shared/components/PaymentSection';
import {
  ArrowLeft,
  ArrowRight,
  ArrowLeftRight,
  Plane,
  Users,
  Ticket,
  Check,
  Info,
  ShieldCheck,
  Luggage,
  Armchair,
  Leaf,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

const CURRENCY_FLAGS: Record<CurrencyCode, string> = {
  COP: '🇨🇴',
  USD: '🇺🇸',
  EUR: '🇪🇺',
};

export const CheckoutView: React.FC = () => {
  const {
    selectedOffer,
    lastSearch,
    currency,
    setCurrency,
    passengers,
    cards,
    user,
    billingInfo,
    billingProfiles,
    completeCheckout,
    navigateTo,
    showToast,
  } = useApp();

  const [currencyOpen, setCurrencyOpen] = useState(false);

  // Passenger state
  const [selectedPassengerId, setSelectedPassengerId] = useState(
    passengers.find((p) => p.isOwner)?.id || passengers[0]?.id || ''
  );
  const chosenPassenger = passengers.find((p) => p.id === selectedPassengerId);
  const [passFirstName, setPassFirstName] = useState(chosenPassenger?.firstName || user.name);
  const [passLastName, setPassLastName] = useState(chosenPassenger?.lastName || user.lastName);
  const [passDocType, setPassDocType] = useState(chosenPassenger?.docType || user.docType);
  const [passDocNumber, setPassDocNumber] = useState(chosenPassenger?.docNumber || user.docNumber);

  // Contact & Billing state
  const [billingEmail, setBillingEmail] = useState(billingInfo?.email || user.email);
  const [billingDoc, setBillingDoc] = useState(billingInfo?.docNumber || user.docNumber);
  const [contactPhone, setContactPhone] = useState(billingInfo?.phone || user.phone || '310 555 0199');
  const [selectedBillingId, setSelectedBillingId] = useState(billingInfo?.id || '');

  // Additional services (Ancillaries)
  const [addSeat, setAddSeat] = useState(false);
  const [addExtraBag, setAddExtraBag] = useState(false);
  const [addAssistance, setAddAssistance] = useState(false);
  const [addCarbonOffset, setAddCarbonOffset] = useState(false);

  // Gift card & Payment method
  const [giftCardCode, setGiftCardCode] = useState('');
  const [giftCardApplied, setGiftCardApplied] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodType>('card');
  const defaultCard =
    cards.find((c) => c.isDefault && !isCardExpired(c.expiry)) ||
    cards.find((c) => !isCardExpired(c.expiry)) ||
    cards[0];
  const [selectedCardId, setSelectedCardId] = useState(defaultCard?.id || '');
  const [cardNumber, setCardNumber] = useState(
    defaultCard ? `4111 1111 1111 ${defaultCard.last4}` : '4111 1111 1111 1111'
  );
  const [cardExpiry, setCardExpiry] = useState(defaultCard?.expiry || '01/32');
  const [cardCvv, setCardCvv] = useState('123');
  const [cardInstallments, setCardInstallments] = useState('1');
  const [holderDocType, setHolderDocType] = useState(defaultCard?.docType || user.docType);
  const [holderDocNumber, setHolderDocNumber] = useState(defaultCard?.docNumber || user.docNumber);
  const [holderFirstName, setHolderFirstName] = useState(defaultCard?.firstName || user.name);
  const [holderLastName, setHolderLastName] = useState(defaultCard?.lastName || user.lastName);
  const [holderPhonePrefix, setHolderPhonePrefix] = useState('+57');
  const [holderPhone, setHolderPhone] = useState(user.phone || '325 648 9564');
  const [holderEmail, setHolderEmail] = useState(user.email);
  const [holderAddress, setHolderAddress] = useState(user.address || 'Calle 20');
  const [pseBank, setPseBank] = useState('Bancolombia');

  // Policies & Checkboxes
  const [acceptPrivacy, setAcceptPrivacy] = useState(true);
  const [acceptAssistanceOffered, setAcceptAssistanceOffered] = useState(true);
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [acceptNewsletter, setAcceptNewsletter] = useState(false);

  // UI states
  const [priceDetailOpen, setPriceDetailOpen] = useState(true);
  const [mobileSummaryOpen, setMobileSummaryOpen] = useState(false);
  const [policiesModalOpen, setPoliciesModalOpen] = useState(false);
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [submitted, setSubmitted] = useState(false);

  const passengersCount = Math.max(1, lastSearch?.passengersCount || 1);
  const [extraPassengers, setExtraPassengers] = useState<
    Array<{ firstName: string; lastName: string; docType: typeof passDocType; docNumber: string }>
  >(() =>
    Array.from({ length: Math.max(0, (lastSearch?.passengersCount || 1) - 1) }, (_, idx) => {
      const saved = passengers.filter((p) => !p.isOwner)[idx];
      return {
        firstName: saved?.firstName || '',
        lastName: saved?.lastName || '',
        docType: saved?.docType || 'C.C',
        docNumber: saved?.docNumber || '',
      };
    })
  );

  if (!selectedOffer) {
    return (
      <div className="bg-[#F5F7F9] min-h-screen py-12 px-4 flex items-center justify-center">
        <div className="bg-white rounded-2xl border border-[#EBEBEB] p-8 text-center space-y-4 max-w-md w-full">
          <h1 className="text-lg font-bold text-[#042A44]">No hay un vuelo seleccionado</h1>
          <button
            type="button"
            onClick={() => navigateTo('home')}
            className="px-6 py-2.5 rounded-full bg-[#005CB9] text-white text-sm font-semibold hover:bg-[#00448C] transition-colors cursor-pointer"
          >
            Volver al buscador
          </button>
        </div>
      </div>
    );
  }

  const selectedCardExpired = paymentMethod === 'card' ? isCardExpired(cardExpiry) : false;

  const baseFareCOP = Math.round(selectedOffer.basePriceCOP * 0.78);
  const taxesCOP = Math.round(selectedOffer.basePriceCOP * 0.22);
  const ancillariesCOP =
    (addSeat ? 35000 : 0) +
    (addExtraBag ? 85000 : 0) +
    (addAssistance ? 42000 : 0) +
    (addCarbonOffset ? 12000 : 0);
  const giftCardDiscountCOP = giftCardApplied ? 50000 : 0;
  const totalCOP = Math.max(0, baseFareCOP + taxesCOP + ancillariesCOP - giftCardDiscountCOP);

  const docError = validateRequiredText(billingDoc, 'el documento o NIT', 5);
  const emailError = validateEmail(billingEmail);
  const passNameError = validateRequiredText(passFirstName, 'el nombre del pasajero', 2);
  const passLastError = validateRequiredText(passLastName, 'el apellido del pasajero', 2);

  const handleSelectSavedPassenger = (id: string) => {
    setSelectedPassengerId(id);
    const p = passengers.find((item) => item.id === id);
    if (p) {
      setPassFirstName(p.firstName);
      setPassLastName(p.lastName);
      setPassDocType(p.docType);
      setPassDocNumber(p.docNumber);
    }
  };

  const handleConfirm = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setSubmitted(true);

    if (
      docError ||
      emailError ||
      passNameError ||
      passLastError ||
      (paymentMethod === 'card' && (!cardNumber.trim() || !cardExpiry.trim() || !cardCvv.trim() || selectedCardExpired))
    ) {
      showToast(
        'Revise los datos de compra',
        selectedCardExpired
          ? 'La tarjeta seleccionada está vencida. Elija otra tarjeta vigente.'
          : 'Complete correctamente los datos del pasajero, facturación y pago.',
        'error'
      );
      return;
    }

    if (!acceptPrivacy || !acceptTerms) {
      showToast(
        'Acepte las condiciones',
        'Debe autorizar el tratamiento de datos y aceptar los términos y condiciones para continuar.',
        'error'
      );
      return;
    }

    const passengerList = [
      `${passFirstName} ${passLastName} (Adulto)`,
      ...extraPassengers.slice(0, passengersCount - 1).map((ep, idx) => {
        const fullName = `${ep.firstName} ${ep.lastName}`.trim() || `Pasajero ${idx + 2}`;
        return `${fullName} (Adulto)`;
      }),
    ];
    completeCheckout(passengerList, {
      baseFare: baseFareCOP,
      taxes: taxesCOP,
      ancillaries: ancillariesCOP,
      giftCardDiscount: giftCardDiscountCOP,
      totalFare: totalCOP,
    });
  };

  return (
    <div className="bg-[#F5F7F9] min-h-screen flex flex-col">
      {/* TopBar (Figma 5295:398475) */}
      <header className="sticky top-0 z-40 bg-white border-b border-[#EBEBEB] px-4 sm:px-6 py-2.5">
        <div className="max-w-[1440px] mx-auto flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => navigateTo('resultados')}
            className="inline-flex items-center gap-2 text-base font-medium text-[#042A44] hover:text-[#005CB9] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" aria-hidden="true" />
            <span>Volver</span>
          </button>

          <div className="relative">
            <button
              type="button"
              onClick={() => setCurrencyOpen(!currencyOpen)}
              className="h-9 px-3.5 rounded-full border border-[#D9D9D9] bg-white hover:bg-gray-50 flex items-center gap-1.5 text-sm font-medium text-[#042A44] cursor-pointer"
            >
              <span>{CURRENCY_FLAGS[currency]}</span>
              <span>{currency}</span>
            </button>
            {currencyOpen && (
              <div className="absolute right-0 mt-1.5 w-28 bg-white rounded-xl border border-[#EBEBEB] shadow-lg py-1 z-50">
                {(['COP', 'USD', 'EUR'] as CurrencyCode[]).map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => {
                      setCurrency(c);
                      setCurrencyOpen(false);
                    }}
                    className={`w-full px-3 py-1.5 text-left text-xs font-semibold flex items-center gap-2 hover:bg-[#F5F7F9] cursor-pointer ${currency === c ? 'text-[#005CB9]' : 'text-[#042A44]'
                      }`}
                  >
                    <span>{CURRENCY_FLAGS[c]}</span>
                    <span>{c}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Stepper (Figma containerStepsVuelos: Step 2 Datos pasajeros active) */}
      <div className="bg-transparent px-4 sm:px-10 py-3">
        <div className="max-w-[1200px] mx-auto flex items-center justify-between gap-2 sm:gap-4 text-xs">
          {/* Step 1: Completed */}
          <div className="flex items-center gap-2 text-[#042A44] font-semibold">
            <span className="w-6 h-6 rounded-full bg-[#042A44] text-white shadow-[0px_1px_14px_1px_rgba(0,0,0,0.1)] flex items-center justify-center shrink-0">
              <Check className="w-3.5 h-3.5" aria-hidden="true" />
            </span>
            <span className="hidden sm:inline">Selección vuelos</span>
            <Plane className="w-4 h-4 hidden md:inline text-[#042A44]" aria-hidden="true" />
          </div>

          <div className="flex-1 border-t border-dashed border-[#D9D9D9]" />

          {/* Step 2: Active */}
          <div className="flex items-center gap-2 text-[#005CB9] font-semibold">
            <span className="w-6 h-6 rounded-full bg-white text-[#005CB9] shadow-[0px_1px_14px_1px_rgba(0,0,0,0.1)] flex items-center justify-center font-bold shrink-0">
              2
            </span>
            <span>Datos pasajeros</span>
            <Users className="w-4 h-4 hidden md:inline text-[#005CB9]" aria-hidden="true" />
          </div>

          <div className="flex-1 border-t border-dashed border-[#D9D9D9]" />

          {/* Step 3: Inactive */}
          <div className="flex items-center gap-2 text-[#5A5A5A] font-semibold">
            <span className="w-6 h-6 rounded-full bg-[#EBEBEB] text-[#5A5A5A] flex items-center justify-center font-bold shrink-0">
              3
            </span>
            <span className="hidden sm:inline">Confirmación reserva</span>
            <Ticket className="w-4 h-4 hidden md:inline text-[#5A5A5A]" aria-hidden="true" />
          </div>
        </div>
      </div>

      {/* Main Content (Figma Wrapper Content: Left 7fr + Right 4fr) */}
      <form
        noValidate
        onSubmit={handleConfirm}
        className="max-w-[1360px] w-full mx-auto px-4 sm:px-10 pt-4 pb-36 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
      >
        {/* LEFT COLUMN */}
        <div className="lg:col-span-8 space-y-5">
          {/* CheckoutAlertas (#E3F1FF) */}
          <div className="space-y-2">
            <div className="bg-[#E3F1FF] rounded-lg px-4 py-2 flex items-center gap-2.5 text-xs text-[#042A44]">
              <Info className="w-4 h-4 text-[#005CB9] shrink-0" aria-hidden="true" />
              <span>
                Verifique que los datos de los pasajeros coincidan exactamente con su documento de identidad o pasaporte vigente.
              </span>
            </div>
            <div className="bg-[#E3F1FF] rounded-lg px-4 py-2 flex items-center gap-2.5 text-xs text-[#042A44]">
              <Info className="w-4 h-4 text-[#005CB9] shrink-0" aria-hidden="true" />
              <span>
                Preséntese en el aeropuerto con al menos 2 horas de anticipación para vuelos nacionales y 3 horas para internacionales.
              </span>
            </div>
          </div>

          {/* 1. Passenger Card (General / Org / CheckoutForm) */}
          <section className="space-y-3">
            <h2 className="text-lg font-bold text-[#005CB9]">Datos de los pasajeros</h2>
            <div className="bg-white rounded-2xl border border-[#EBEBEB] p-5 sm:p-6 space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <span className="text-sm font-bold text-[#042A44]">Pasajero 1 (Adulto)</span>
                {passengers.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {passengers.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => handleSelectSavedPassenger(p.id)}
                        className={`px-3 py-1 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${selectedPassengerId === p.id
                          ? 'bg-[#E3F1FF] border-[#005CB9] text-[#005CB9]'
                          : 'bg-white border-[#D9D9D9] text-[#5A5A5A] hover:bg-gray-50'
                          }`}
                      >
                        {p.firstName} {p.lastName}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <InputField
                  label="Nombres"
                  type="text"
                  required
                  value={passFirstName}
                  onChange={(e) => setPassFirstName(e.target.value)}
                  onBlur={() => setTouched((prev) => ({ ...prev, passFirstName: true }))}
                  {...getFieldProps(submitted || Boolean(touched.passFirstName), passNameError)}
                />
                <InputField
                  label="Apellidos"
                  type="text"
                  required
                  value={passLastName}
                  onChange={(e) => setPassLastName(e.target.value)}
                  onBlur={() => setTouched((prev) => ({ ...prev, passLastName: true }))}
                  {...getFieldProps(submitted || Boolean(touched.passLastName), passLastError)}
                />
                <InputField
                  as="select"
                  label="Tipo de documento"
                  value={passDocType}
                  onChange={(e) => setPassDocType(e.target.value as typeof passDocType)}
                >
                  <option value="C.C">Cédula de ciudadanía</option>
                  <option value="C.E">Cédula de extranjería</option>
                  <option value="PASAPORTE">Pasaporte</option>
                  <option value="T.I">Tarjeta de identidad</option>
                </InputField>
                <InputField
                  label="Número de documento"
                  type="text"
                  inputMode="numeric"
                  required
                  value={passDocNumber}
                  onChange={(e) => setPassDocNumber(e.target.value)}
                />
              </div>
            </div>

            {extraPassengers.slice(0, passengersCount - 1).map((ep, idx) => (
              <div
                key={idx}
                className="bg-white rounded-2xl border border-[#EBEBEB] p-5 sm:p-6 space-y-4"
              >
                <span className="block text-sm font-bold text-[#042A44]">
                  Pasajero {idx + 2} (Adulto)
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <InputField
                    label="Nombres"
                    type="text"
                    value={ep.firstName}
                    onChange={(e) =>
                      setExtraPassengers((prev) =>
                        prev.map((item, i) => (i === idx ? { ...item, firstName: e.target.value } : item))
                      )
                    }
                  />
                  <InputField
                    label="Apellidos"
                    type="text"
                    value={ep.lastName}
                    onChange={(e) =>
                      setExtraPassengers((prev) =>
                        prev.map((item, i) => (i === idx ? { ...item, lastName: e.target.value } : item))
                      )
                    }
                  />
                  <InputField
                    as="select"
                    label="Tipo de documento"
                    value={ep.docType}
                    onChange={(e) =>
                      setExtraPassengers((prev) =>
                        prev.map((item, i) =>
                          i === idx ? { ...item, docType: e.target.value as typeof passDocType } : item
                        )
                      )
                    }
                  >
                    <option value="C.C">Cédula de ciudadanía</option>
                    <option value="C.E">Cédula de extranjería</option>
                    <option value="PASAPORTE">Pasaporte</option>
                    <option value="T.I">Tarjeta de identidad</option>
                  </InputField>
                  <InputField
                    label="Número de documento"
                    type="text"
                    inputMode="numeric"
                    value={ep.docNumber}
                    onChange={(e) =>
                      setExtraPassengers((prev) =>
                        prev.map((item, i) => (i === idx ? { ...item, docNumber: e.target.value } : item))
                      )
                    }
                  />
                </div>
              </div>
            ))}
          </section>

          {/* 2. Contact & Billing Card */}
          <section className="space-y-3">
            <h2 className="text-lg font-bold text-[#005CB9]">Datos de contacto y facturación</h2>
            <div className="bg-white rounded-2xl border border-[#EBEBEB] p-5 sm:p-6 space-y-4">
              {billingProfiles.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {billingProfiles.map((b) => {
                    const label =
                      b.docType === 'NIT'
                        ? b.businessName || `NIT ${b.docNumber}`
                        : `${b.firstName} ${b.lastName}`;
                    const active = selectedBillingId === b.id;
                    return (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() => {
                          setSelectedBillingId(b.id);
                          setBillingDoc(b.docNumber);
                          setBillingEmail(b.email);
                          setContactPhone(b.phone);
                        }}
                        className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${active
                          ? 'bg-[#E3F1FF] text-[#005CB9] border-[#005CB9]'
                          : 'bg-white text-[#042A44] border-[#D9D9D9] hover:bg-gray-50'
                          }`}
                      >
                        {label} ({b.docType})
                      </button>
                    );
                  })}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <InputField
                  label="Documento / NIT"
                  type="text"
                  inputMode="numeric"
                  required
                  value={billingDoc}
                  onChange={(e) => setBillingDoc(e.target.value)}
                  onBlur={() => setTouched((prev) => ({ ...prev, billingDoc: true }))}
                  {...getFieldProps(submitted || Boolean(touched.billingDoc), docError)}
                />
                <InputField
                  label="Correo electrónico"
                  type="email"
                  inputMode="email"
                  required
                  value={billingEmail}
                  onChange={(e) => setBillingEmail(e.target.value)}
                  onBlur={() => setTouched((prev) => ({ ...prev, billingEmail: true }))}
                  {...getFieldProps(submitted || Boolean(touched.billingEmail), emailError)}
                />
                <InputField
                  label="Teléfono celular"
                  type="tel"
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                />
              </div>
            </div>
          </section>

          {/* 3. Servicios Adicionales (Figma 5371:585419) */}
          <section className="space-y-4 pt-2">
            <h2 className="text-lg font-bold text-[#005CB9]">Servicios adicionales</h2>

            {/* Ancillary 1: Asientos */}
            <div className="bg-white rounded-2xl border border-[#EBEBEB] p-5 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-14 h-16 rounded-xl bg-[#E3F1FF] text-[#005CB9] flex items-center justify-center shrink-0">
                  <Armchair className="w-7 h-7" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="text-sm sm:text-base font-bold text-[#042A44]">Selección de asientos</h3>
                  <p className="text-xs text-[#5A5A5A]">
                    Elija su asiento favorito en ventana o pasillo desde {formatCurrency(35000, currency)}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setAddSeat(!addSeat)}
                className={`px-5 py-2 rounded-full text-xs font-semibold border transition-colors shrink-0 cursor-pointer ${addSeat
                  ? 'bg-[#008767] border-[#008767] text-white'
                  : 'bg-white border-[#005CB9] text-[#005CB9] hover:bg-[#E3F1FF]'
                  }`}
              >
                {addSeat ? 'Agregado ✓' : 'Agregar'}
              </button>
            </div>

            {/* Ancillary 2: Equipaje */}
            <div className="bg-white rounded-2xl border border-[#EBEBEB] p-5 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-14 h-16 rounded-xl bg-[#E3F1FF] text-[#005CB9] flex items-center justify-center shrink-0">
                  <Luggage className="w-7 h-7" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="text-sm sm:text-base font-bold text-[#042A44]">Equipaje adicional</h3>
                  <p className="text-xs text-[#5A5A5A]">
                    Agregue 1 maleta en bodega de hasta 23 kg por {formatCurrency(85000, currency)}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setAddExtraBag(!addExtraBag)}
                className={`px-5 py-2 rounded-full text-xs font-semibold border transition-colors shrink-0 cursor-pointer ${addExtraBag
                  ? 'bg-[#008767] border-[#008767] text-white'
                  : 'bg-white border-[#005CB9] text-[#005CB9] hover:bg-[#E3F1FF]'
                  }`}
              >
                {addExtraBag ? 'Agregado ✓' : 'Agregar'}
              </button>
            </div>

            {/* Otros servicios (Chubb / CO2) */}
            <div className="bg-white rounded-2xl border border-[#EBEBEB] p-5 sm:px-6 space-y-4">
              <h3 className="text-sm font-bold text-[#042A44]">Complemente su viaje</h3>

              <label className="flex items-center justify-between gap-3 cursor-pointer">
                <div className="flex items-start gap-3">
                  <input
                    type="checkbox"
                    checked={addAssistance}
                    onChange={(e) => setAddAssistance(e.target.checked)}
                    className="w-4 h-4 mt-0.5 accent-[#005CB9]"
                  />
                  <div>
                    <span className="text-xs sm:text-sm font-bold text-[#042A44] inline-flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 text-[#008767]" aria-hidden="true" />
                      Asistencia médica de viaje Chubb
                    </span>
                    <p className="text-xs text-[#5A5A5A]">
                      Cobertura médica, pérdida de equipaje y cancelación de viaje.
                    </p>
                  </div>
                </div>
                <span className="text-xs sm:text-sm font-bold text-[#005CB9] shrink-0">
                  +{formatCurrency(42000, currency)}
                </span>
              </label>

              <div className="border-t border-[#EBEBEB]" />

              <label className="flex items-center justify-between gap-3 cursor-pointer">
                <div className="flex items-start gap-3">
                  <input
                    type="checkbox"
                    checked={addCarbonOffset}
                    onChange={(e) => setAddCarbonOffset(e.target.checked)}
                    className="w-4 h-4 mt-0.5 accent-[#005CB9]"
                  />
                  <div>
                    <span className="text-xs sm:text-sm font-bold text-[#042A44] inline-flex items-center gap-1.5">
                      <Leaf className="w-4 h-4 text-[#008767]" aria-hidden="true" />
                      Compense su huella de carbono (CO₂)
                    </span>
                    <p className="text-xs text-[#5A5A5A]">
                      Apoye proyectos ambientales certificados en Colombia.
                    </p>
                  </div>
                </div>
                <span className="text-xs sm:text-sm font-bold text-[#005CB9] shrink-0">
                  +{formatCurrency(12000, currency)}
                </span>
              </label>
            </div>
          </section>

          {/* 4. Tarjeta Regalo + Medios de Pago (Figma 340:194466) */}
          <PaymentSection
            currency={currency}
            cards={cards}
            selectedCardId={selectedCardId}
            onSelectSavedCard={(c) => {
              setSelectedCardId(c.id);
              setCardNumber(`4111 1111 1111 ${c.last4}`);
              setCardExpiry(c.expiry);
              setHolderDocType(c.docType);
              setHolderDocNumber(c.docNumber);
              setHolderFirstName(c.firstName);
              setHolderLastName(c.lastName);
            }}
            paymentMethod={paymentMethod}
            onChangePaymentMethod={(method) => {
              setPaymentMethod(method);
              if (method === 'bancolombia') {
                showToast(
                  'Redireccionando a Bancolombia',
                  'Le estamos dirigiendo al portal seguro de Bancolombia para autorizar el pago.',
                  'info'
                );
                window.open('https://www.bancolombia.com/personas', '_blank', 'noopener,noreferrer');
              }
            }}
            giftCardCode={giftCardCode}
            onChangeGiftCardCode={(code) => {
              setGiftCardCode(code);
              if (!code.trim()) setGiftCardApplied(false);
            }}
            giftCardApplied={giftCardApplied}
            onValidateGiftCard={() => {
              if (giftCardCode.trim().length >= 4) {
                setGiftCardApplied(true);
                showToast('Tarjeta Regalo aplicada', 'Se descontaron $50.000 COP de su compra.', 'success');
              } else {
                showToast('Código inválido', 'Ingrese un código de al menos 4 caracteres.', 'error');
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

          {/* 5. Políticas de cancelación y Checkboxes (Figma 101:161518) */}
          <section className="space-y-4 pt-2">
            <div className="space-y-2">
              <h3 className="text-base font-semibold text-[#005CB9]">
                Condiciones y políticas de cancelación de la tarifa
              </h3>
              <p className="text-xs sm:text-sm text-[#2F2F2F] leading-relaxed">
                Las condiciones que aparecen suministradas por las aerolíneas pueden variar, o generar penalidades si se realizan cambios posteriores en la reserva de acuerdo con el servicio y la categoría adquirida. Para mayor información comuníquese con nuestra Central de Reservas 24 Horas (571) 587 9640 o (571) 382 1616.{' '}
                <button
                  type="button"
                  onClick={() => setPoliciesModalOpen(true)}
                  className="text-[#005CB9] underline hover:text-[#042A44] cursor-pointer font-medium"
                >
                  Ver políticas de cancelación
                </button>
              </p>
            </div>

            <div className="border-t border-dashed border-[#D9D9D9]" />

            <div className="space-y-3 text-xs sm:text-sm text-[#2F2F2F]">
              <label className="flex items-start gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={acceptPrivacy}
                  onChange={(e) => setAcceptPrivacy(e.target.checked)}
                  className="w-4 h-4 mt-0.5 accent-[#005CB9] shrink-0"
                />
                <span>
                  Autorizo el tratamiento de mis datos personales de conformidad con la política de privacidad. *
                </span>
              </label>

              <label className="flex items-start gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={acceptAssistanceOffered}
                  onChange={(e) => setAcceptAssistanceOffered(e.target.checked)}
                  className="w-4 h-4 mt-0.5 accent-[#005CB9] shrink-0"
                />
                <span>Se ofreció la tarjeta de asistencia para complementar el viaje</span>
              </label>

              <label className="flex items-start gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={acceptTerms}
                  onChange={(e) => setAcceptTerms(e.target.checked)}
                  className="w-4 h-4 mt-0.5 accent-[#005CB9] shrink-0"
                />
                <span>
                  Conozco y acepto los términos y condiciones de la compra y los requisitos de documentación y migración para viajar con el itinerario seleccionado tanto del lugar de destino y si fuere el caso, del país en el cual se realice una escala. *
                </span>
              </label>

              <label className="flex items-start gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={acceptNewsletter}
                  onChange={(e) => setAcceptNewsletter(e.target.checked)}
                  className="w-4 h-4 mt-0.5 accent-[#005CB9] shrink-0"
                />
                <span>Acepto el uso de mis datos personales para recibir boletines y ofertas</span>
              </label>
            </div>
          </section>
        </div>

        {/* RIGHT COLUMN: Resumen de vuelo (Figma 101:161590) */}
        <aside className="lg:col-span-4 space-y-3 lg:sticky lg:top-20">
          {/* Card 1: Desglose Precio (frontVuelosOrgDesglosePrecio) */}
          <div className="bg-white rounded-2xl border border-[#EBEBEB] p-5 sm:p-6 space-y-3">
            <button
              type="button"
              onClick={() => setPriceDetailOpen(!priceDetailOpen)}
              className="w-full flex items-center justify-between text-sm font-bold text-[#042A44] cursor-pointer"
            >
              <span>Desglose de precio</span>
              {priceDetailOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>

            {priceDetailOpen && (
              <div className="pt-2 border-t border-[#D9D9D9] space-y-2 text-xs sm:text-sm text-[#5A5A5A]">
                <div className="flex justify-between">
                  <span>Tarifa base</span>
                  <span className="font-medium text-[#042A44]">{formatCurrency(baseFareCOP, currency)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Impuestos, tasas y cargos</span>
                  <span className="font-medium text-[#042A44]">{formatCurrency(taxesCOP, currency)}</span>
                </div>
                {ancillariesCOP > 0 && (
                  <div className="flex justify-between">
                    <span>Servicios adicionales</span>
                    <span className="font-medium text-[#042A44]">{formatCurrency(ancillariesCOP, currency)}</span>
                  </div>
                )}
                {giftCardDiscountCOP > 0 && (
                  <div className="flex justify-between text-[#008767]">
                    <span>Tarjeta regalo</span>
                    <span className="font-bold">-{formatCurrency(giftCardDiscountCOP, currency)}</span>
                  </div>
                )}
              </div>
            )}

            <div className="border-t border-dashed border-[#D9D9D9] pt-3 flex items-center justify-between">
              <span className="text-base font-bold text-[#005CB9]">Total a pagar</span>
              <span className="text-xl font-bold text-[#005CB9]">{formatCurrency(totalCOP, currency)}</span>
            </div>
          </div>

          {/* Card 2: Resumen Itinerario (frontVuelosOrgResumenItinerario) */}
          <div className="bg-white rounded-2xl border border-[#EBEBEB] p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between">
              <span className="px-2.5 py-0.5 rounded-md bg-[#00448C] text-white text-xs font-bold">
                Ida
              </span>
              <span className="text-xs font-medium text-[#5A5A5A]">
                {selectedOffer.departureDate || lastSearch?.departureDate || '13 Mar. 2026'}
              </span>
            </div>

            <div className="flex items-center justify-between text-center">
              <div>
                <p className="text-lg font-bold text-[#042A44]">{selectedOffer.departureTime}</p>
                <p className="text-xs font-semibold text-[#5A5A5A]">{selectedOffer.originCode}</p>
              </div>
              <div className="flex flex-col items-center px-2 flex-1">
                <span className="text-[11px] text-[#5A5A5A]">{selectedOffer.duration}</span>
                <div className="w-full h-px bg-[#D9D9D9] my-1" />
                <span className="text-[11px] font-medium text-[#005CB9]">{selectedOffer.stopsText}</span>
              </div>
              <div>
                <p className="text-lg font-bold text-[#042A44]">{selectedOffer.arrivalTime}</p>
                <p className="text-xs font-semibold text-[#5A5A5A]">{selectedOffer.destCode}</p>
              </div>
            </div>

            <div className="border-t border-dashed border-[#D9D9D9] pt-3 flex items-center justify-between text-xs text-[#5A5A5A]">
              <span>
                {selectedOffer.airline} • {selectedOffer.flightNumber}
              </span>
              <span className="font-bold text-[#005CB9]">Tarifa {selectedOffer.fareTier}</span>
            </div>
          </div>
        </aside>
      </form>

      {/* Bottom Sticky Navy Bar (Figma boxResumenTrayectosButton #09325F) */}
      <div className="fixed bottom-0 inset-x-0 z-40 shadow-[0px_1px_14px_1px_rgba(0,0,0,0.2)]">
        {/* Expandable Summary Sheet in Mobile when "Ver detalle" is clicked */}
        {mobileSummaryOpen && (
          <div className="bg-white border-t border-[#EBEBEB] p-4 space-y-3 lg:hidden max-h-[55dvh] overflow-y-auto animate-fade-in">
            <div className="flex items-center justify-between border-b border-[#EBEBEB] pb-2">
              <span className="text-sm font-bold text-[#042A44]">Resumen de su compra</span>
              <button
                type="button"
                onClick={() => setMobileSummaryOpen(false)}
                className="text-xs font-semibold text-[#005CB9] cursor-pointer"
              >
                Cerrar
              </button>
            </div>
            <div className="text-xs space-y-1.5 text-[#5A5A5A]">
              <div className="flex justify-between">
                <span>Vuelo ({selectedOffer.airline} {selectedOffer.flightNumber})</span>
                <span className="font-bold text-[#042A44]">{selectedOffer.departureTime} - {selectedOffer.arrivalTime}</span>
              </div>
              <div className="flex justify-between">
                <span>Tarifa base ({selectedOffer.fareTier})</span>
                <span className="font-medium text-[#042A44]">{formatCurrency(baseFareCOP, currency)}</span>
              </div>
              <div className="flex justify-between">
                <span>Impuestos, tasas y cargos</span>
                <span className="font-medium text-[#042A44]">{formatCurrency(taxesCOP, currency)}</span>
              </div>
              {ancillariesCOP > 0 && (
                <div className="flex justify-between">
                  <span>Servicios adicionales</span>
                  <span className="font-medium text-[#042A44]">{formatCurrency(ancillariesCOP, currency)}</span>
                </div>
              )}
              {giftCardDiscountCOP > 0 && (
                <div className="flex justify-between text-[#008767]">
                  <span>Tarjeta regalo</span>
                  <span className="font-bold">-{formatCurrency(giftCardDiscountCOP, currency)}</span>
                </div>
              )}
            </div>
          </div>
        )}

        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 flex justify-start">
          <button
            type="button"
            onClick={() => setMobileSummaryOpen((prev) => !prev)}
            className="bg-[#09325F] text-white px-4 sm:px-5 py-2 rounded-t-2xl border-b border-dashed border-white/40 inline-flex items-center gap-2 sm:gap-3 text-xs font-medium cursor-pointer"
          >
            <span className="truncate max-w-[160px] sm:max-w-none">
              {selectedOffer.originCity} → {selectedOffer.destCity}
            </span>
            <span className="text-white/70">•</span>
            <span>Ver detalle</span>
            {mobileSummaryOpen ? (
              <ChevronDown className="w-4 h-4" aria-hidden="true" />
            ) : (
              <ChevronUp className="w-4 h-4" aria-hidden="true" />
            )}
          </button>
        </div>

        <div className="bg-[#09325F] text-white px-4 sm:px-8 py-2.5 sm:py-3 pb-[max(0.625rem,env(safe-area-inset-bottom))]">
          <div className="max-w-[1440px] mx-auto flex items-center justify-between gap-2 sm:gap-4">
            <div className="space-y-0.5 min-w-0">
              <span className="block text-[10px] sm:text-[11px] text-white/80 truncate">
                {lastSearch?.tripType === 'oneWay' ? 'Solo ida' : 'Ida y vuelta'} •{' '}
                {lastSearch?.passengersCount || 2} pas.
              </span>
              <div className="flex items-center gap-1.5 sm:gap-2 text-xs sm:text-base font-bold">
                <span>{selectedOffer.originCode}</span>
                <ArrowLeftRight className="w-3.5 h-3.5 text-white/80 shrink-0" aria-hidden="true" />
                <span>{selectedOffer.destCode}</span>
              </div>
            </div>

            <div className="flex items-center gap-3 sm:gap-6 shrink-0">
              <div className="text-right">
                <span className="block text-[10px] sm:text-[11px] text-white/80">Total a pagar</span>
                <span className="text-sm sm:text-xl font-bold">{formatCurrency(totalCOP, currency)}</span>
              </div>
              <button
                type="button"
                onClick={() => handleConfirm()}
                className="inline-flex items-center gap-1.5 px-4 sm:px-6 py-2.5 sm:py-3 rounded-full bg-white hover:bg-gray-100 text-[#042A44] text-xs sm:text-sm font-bold transition-colors min-h-[40px] cursor-pointer"
              >
                <span>Pagar</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {policiesModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-[2px] p-4 animate-fade-in"
          onClick={() => setPoliciesModalOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Políticas de cancelación y cambios"
        >
          <div
            className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4 animate-scale-in"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-bold text-[#042A44]">
              Políticas de cancelación ({selectedOffer.fareTier})
            </h3>
            <div className="space-y-2 text-xs sm:text-sm text-[#475569] leading-relaxed">
              <p>
                <strong className="text-[#042A44]">Cambios de itinerario:</strong>{' '}
                {selectedOffer.fareTier === 'Flex'
                  ? 'Permitidos sin penalidad antes del vuelo (aplica diferencia tarifaria si existe).'
                  : 'Sujetos a penalidad de la aerolínea más diferencia tarifaria.'}
              </p>
              <p>
                <strong className="text-[#042A44]">Reembolsos y retracto:</strong>{' '}
                {selectedOffer.fareTier === 'Flex'
                  ? 'Reembolsable antes de la salida del vuelo.'
                  : 'Tarifa no reembolsable después de emitida, salvo derecho de retracto según normativa vigente.'}
              </p>
            </div>
            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setPoliciesModalOpen(false)}
                className="px-5 py-2 rounded-full bg-[#005CB9] text-white text-xs font-semibold hover:bg-[#00448C] cursor-pointer"
              >
                Entendido
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
