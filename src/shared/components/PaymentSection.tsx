import React from 'react';
import type { CurrencyCode, DocType, PaymentCard } from '@shared/types';
import { formatCurrency, isCardExpired } from '@shared/utils/currency';
import { Gift, Lock, Info, ExternalLink } from 'lucide-react';

export type PaymentMethodType = 'card' | 'pse' | 'bancolombia' | 'cash';

interface PaymentSectionProps {
  currency: CurrencyCode;
  cards: PaymentCard[];
  selectedCardId: string;
  onSelectSavedCard: (card: PaymentCard) => void;
  paymentMethod: PaymentMethodType;
  onChangePaymentMethod: (method: PaymentMethodType) => void;

  // Gift card
  giftCardCode: string;
  onChangeGiftCardCode: (code: string) => void;
  giftCardApplied: boolean;
  onValidateGiftCard: () => void;

  // Card form fields
  cardNumber: string;
  onChangeCardNumber: (val: string) => void;
  cardExpiry: string;
  onChangeCardExpiry: (val: string) => void;
  cardCvv: string;
  onChangeCardCvv: (val: string) => void;
  cardInstallments: string;
  onChangeCardInstallments: (val: string) => void;

  // Cardholder fields
  holderDocType: DocType;
  onChangeHolderDocType: (val: DocType) => void;
  holderDocNumber: string;
  onChangeHolderDocNumber: (val: string) => void;
  holderFirstName: string;
  onChangeHolderFirstName: (val: string) => void;
  holderLastName: string;
  onChangeHolderLastName: (val: string) => void;
  holderPhonePrefix: string;
  onChangeHolderPhonePrefix: (val: string) => void;
  holderPhone: string;
  onChangeHolderPhone: (val: string) => void;
  holderEmail: string;
  onChangeHolderEmail: (val: string) => void;
  holderAddress: string;
  onChangeHolderAddress: (val: string) => void;

  // PSE
  pseBank: string;
  onChangePseBank: (val: string) => void;

  submitted: boolean;
}

const PSE_BANKS = [
  'Bancolombia',
  'Banco de Bogotá',
  'Davivienda',
  'BBVA Colombia',
  'Banco de Occidente',
  'Nequi',
  'Daviplata',
  'Scotiabank Colpatria',
];

export const PaymentSection: React.FC<PaymentSectionProps> = ({
  currency,
  cards,
  selectedCardId,
  onSelectSavedCard,
  paymentMethod,
  onChangePaymentMethod,
  giftCardCode,
  onChangeGiftCardCode,
  giftCardApplied,
  onValidateGiftCard,
  cardNumber,
  onChangeCardNumber,
  cardExpiry,
  onChangeCardExpiry,
  cardCvv,
  onChangeCardCvv,
  cardInstallments,
  onChangeCardInstallments,
  holderDocType,
  onChangeHolderDocType,
  holderDocNumber,
  onChangeHolderDocNumber,
  holderFirstName,
  onChangeHolderFirstName,
  holderLastName,
  onChangeHolderLastName,
  holderPhonePrefix,
  onChangeHolderPhonePrefix,
  holderPhone,
  onChangeHolderPhone,
  holderEmail,
  onChangeHolderEmail,
  holderAddress,
  onChangeHolderAddress,
  pseBank,
  onChangePseBank,
  submitted,
}) => {
  const activeSavedCard = cards.find((c) => c.id === selectedCardId);
  const savedCardExpired =
    paymentMethod === 'card' && activeSavedCard && selectedCardId !== 'new'
      ? isCardExpired(cardExpiry)
      : false;

  const boxInputClass =
    'w-full rounded-lg border border-[#042A44]/60 bg-white px-3 pt-1.5 pb-2 focus-within:border-[#005CB9] focus-within:ring-1 focus-within:ring-[#005CB9] transition-colors';

  return (
    <section className="space-y-7 pt-2">
      {/* 1. Tarjeta Regalo (Figma GiftCardSectionPrincipal) */}
      <div className="space-y-4">
        <div className="flex items-center gap-1.5 text-[#005CB9]">
          <Gift className="w-5 h-5" aria-hidden="true" />
          <h2 className="text-lg sm:text-xl font-bold">¿Tiene una Tarjeta Regalo?</h2>
        </div>

        <div className="bg-white rounded-2xl border border-[#EBEBEB] px-5 py-5 sm:px-6 space-y-2.5">
          <p className="text-sm sm:text-base font-medium text-[#042A44]">
            Ingrese el código de su Tarjeta Regalo para usar su saldo.
          </p>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4">
            <div className="flex-1">
              <label htmlFor="gift-card-input" className="sr-only">
                Código Gift Card
              </label>
              <input
                id="gift-card-input"
                type="text"
                placeholder="Ej: 8X9PEC"
                value={giftCardCode}
                onChange={(e) => onChangeGiftCardCode(e.target.value)}
                className="w-full h-11 rounded-lg border border-[#D9D9D9] px-3.5 text-sm text-[#042A44] placeholder:text-[#9E9E9E] focus:border-[#005CB9] focus:outline-none"
              />
            </div>
            <button
              type="button"
              disabled={!giftCardCode.trim()}
              onClick={onValidateGiftCard}
              className={`h-11 px-8 rounded-full text-sm font-semibold text-white transition-opacity shrink-0 cursor-pointer disabled:cursor-not-allowed ${giftCardCode.trim()
                ? 'bg-[#0ABF96] hover:bg-[#08a682] opacity-100'
                : 'bg-[#0ABF96] opacity-60'
                }`}
            >
              {giftCardApplied ? 'Aplicado ✓' : 'Validar'}
            </button>
          </div>

          {giftCardApplied && (
            <p className="text-xs font-semibold text-[#008767]">
              Saldo aplicado: -{formatCurrency(50000, currency)} a su compra.
            </p>
          )}
        </div>
      </div>

      {/* 2. Medios de pago (Figma modalPagoSeguro) */}
      <div className="space-y-4">
        <h2 className="text-lg sm:text-xl font-bold text-[#005CB9]">Medios de pago</h2>

        {/* SSL Security Banner */}
        <div className="bg-[#E3F1FF] rounded-lg px-3 py-2.5 flex items-center gap-2.5">
          <Lock className="w-6 h-6 text-[#005CB9] shrink-0" aria-hidden="true" />
          <p className="text-xs sm:text-sm font-medium text-[#005CB9]">
            Los pagos se procesan con encriptación SSL para garantizar la seguridad de los datos de su tarjeta de crédito y del pago.
          </p>
        </div>

        {/* Efectivo contacto directo banner card */}
        <div className="bg-white rounded-2xl border border-[#EBEBEB] px-5 py-5 sm:px-6 space-y-1">
          <p className="text-sm sm:text-base font-bold text-[#042A44]">
            ¿Prefiere realizar su pago en efectivo?
          </p>
          <p className="text-xs sm:text-sm text-[#5A5A5A]">
            Contáctenos a{' '}
            <a
              href="mailto:cliente.com@aviatur.com.co"
              className="text-[#005CB9] font-semibold underline hover:text-[#00448C]"
            >
              cliente.com@aviatur.com.co
            </a>{' '}
            y le ayudaremos a continuar con su reserva.
          </p>
        </div>

        {/* Métodos de pago */}
        <div className="space-y-4">
          {/* Opción 1: Tarjeta débito / crédito */}
          <div className="bg-white rounded-2xl border border-[#EBEBEB] px-5 py-5 sm:px-6 space-y-4">
            <label className="flex items-center justify-between gap-3 cursor-pointer">
              <div className="flex items-center gap-3">
                <input
                  type="radio"
                  name="paymentMethodRadio"
                  checked={paymentMethod === 'card'}
                  onChange={() => onChangePaymentMethod('card')}
                  className="w-4 h-4 accent-[#042A44]"
                />
                <span className="text-sm sm:text-base font-bold text-[#042A44]">
                  Tarjeta débito / crédito
                </span>
              </div>

              {/* Brand badges */}
              <div className="flex items-center gap-1.5 shrink-0">
                <span className="text-[11px] font-black italic text-[#1A1F71] px-1">VISA</span>
                <span className="text-[9px] font-bold text-[#0079BE] border border-[#0079BE]/30 rounded px-1 py-0.5 hidden sm:inline">
                  Diners Club
                </span>
                <span className="inline-flex items-center -space-x-1" aria-label="Mastercard">
                  <span className="w-3.5 h-3.5 rounded-full bg-[#EB001B] inline-block" />
                  <span className="w-3.5 h-3.5 rounded-full bg-[#F79E1B]/90 inline-block" />
                </span>
                <span className="bg-[#006FCF] text-white text-[9px] font-bold px-1.5 py-0.5 rounded">
                  AMEX
                </span>
              </div>
            </label>

            {paymentMethod === 'card' && (
              <div className="border border-[#EBEBEB] rounded-2xl p-4 sm:p-5 space-y-5 animate-fade-in">
                {/* Saved cards quick selector */}
                {cards.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-semibold text-[#5A5A5A] mr-1">Mis tarjetas:</span>
                    {cards.map((c) => {
                      const active = selectedCardId === c.id;
                      const expired = isCardExpired(c.expiry);
                      return (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => onSelectSavedCard(c)}
                          className={`px-3 py-1 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${active
                            ? 'bg-[#E3F1FF] border-[#005CB9] text-[#005CB9]'
                            : 'bg-white border-[#D9D9D9] text-[#042A44] hover:bg-gray-50'
                            }`}
                        >
                          {c.brand} •••• {c.last4} {expired ? '(Vencida)' : ''}
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* Información de la tarjeta */}
                <div className="space-y-3">
                  <h3 className="text-sm sm:text-base font-semibold text-[#005CB9]">
                    Información de la tarjeta
                  </h3>

                  <div className={boxInputClass}>
                    <label htmlFor="card-number" className="block text-[11px] font-medium text-[#5A5A5A]">
                      N° de tarjeta
                    </label>
                    <input
                      id="card-number"
                      type="text"
                      inputMode="numeric"
                      value={cardNumber}
                      onChange={(e) => onChangeCardNumber(e.target.value)}
                      placeholder="4111 1111 1111 1111"
                      className="w-full text-sm font-medium text-[#042A44] focus:outline-none bg-transparent"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className={boxInputClass}>
                      <label htmlFor="card-expiry" className="block text-[11px] font-medium text-[#5A5A5A]">
                        Fecha de vencimiento
                      </label>
                      <input
                        id="card-expiry"
                        type="text"
                        value={cardExpiry}
                        onChange={(e) => onChangeCardExpiry(e.target.value)}
                        placeholder="MM/AA"
                        className="w-full text-sm font-medium text-[#042A44] focus:outline-none bg-transparent"
                      />
                    </div>

                    <div className={boxInputClass}>
                      <label htmlFor="card-cvv" className="block text-[11px] font-medium text-[#5A5A5A]">
                        CVV
                      </label>
                      <input
                        id="card-cvv"
                        type="password"
                        inputMode="numeric"
                        maxLength={4}
                        value={cardCvv}
                        onChange={(e) => onChangeCardCvv(e.target.value)}
                        placeholder="***"
                        className="w-full text-sm font-medium text-[#042A44] focus:outline-none bg-transparent"
                      />
                    </div>

                    <div className={boxInputClass}>
                      <label htmlFor="card-installments" className="block text-[11px] font-medium text-[#5A5A5A]">
                        # Cuotas
                      </label>
                      <select
                        id="card-installments"
                        value={cardInstallments}
                        onChange={(e) => onChangeCardInstallments(e.target.value)}
                        className="w-full text-sm font-medium text-[#042A44] focus:outline-none bg-transparent"
                      >
                        {[1, 2, 3, 6, 12, 24, 36].map((n) => (
                          <option key={n} value={String(n)}>
                            {n} {n === 1 ? 'cuota' : 'cuotas'}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                {/* Datos del titular */}
                <div className="space-y-3">
                  <h3 className="text-sm sm:text-base font-semibold text-[#005CB9]">
                    Datos del titular
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className={boxInputClass}>
                      <label htmlFor="holder-doc-type" className="block text-[11px] font-medium text-[#5A5A5A]">
                        Tipo de documento
                      </label>
                      <select
                        id="holder-doc-type"
                        value={holderDocType}
                        onChange={(e) => onChangeHolderDocType(e.target.value as DocType)}
                        className="w-full text-sm font-medium text-[#042A44] focus:outline-none bg-transparent"
                      >
                        <option value="C.C">C.C</option>
                        <option value="C.E">C.E</option>
                        <option value="PASAPORTE">PASAPORTE</option>
                        <option value="T.I">T.I</option>
                        <option value="NIT">NIT</option>
                      </select>
                    </div>

                    <div className={boxInputClass}>
                      <label htmlFor="holder-doc-num" className="block text-[11px] font-medium text-[#5A5A5A]">
                        N° Documento
                      </label>
                      <input
                        id="holder-doc-num"
                        type="text"
                        inputMode="numeric"
                        value={holderDocNumber}
                        onChange={(e) => onChangeHolderDocNumber(e.target.value)}
                        className="w-full text-sm font-medium text-[#042A44] focus:outline-none bg-transparent"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className={boxInputClass}>
                      <label htmlFor="holder-first-name" className="block text-[11px] font-medium text-[#5A5A5A]">
                        Nombres Completos
                      </label>
                      <input
                        id="holder-first-name"
                        type="text"
                        value={holderFirstName}
                        onChange={(e) => onChangeHolderFirstName(e.target.value)}
                        className="w-full text-sm font-medium text-[#042A44] focus:outline-none bg-transparent"
                      />
                    </div>

                    <div className={boxInputClass}>
                      <label htmlFor="holder-last-name" className="block text-[11px] font-medium text-[#5A5A5A]">
                        Apellidos completos
                      </label>
                      <input
                        id="holder-last-name"
                        type="text"
                        value={holderLastName}
                        onChange={(e) => onChangeHolderLastName(e.target.value)}
                        className="w-full text-sm font-medium text-[#042A44] focus:outline-none bg-transparent"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="flex gap-2 min-w-0">
                      <div className="w-24 shrink-0 rounded-lg border border-[#042A44]/60 bg-white px-2 flex items-center">
                        <select
                          aria-label="Indicativo país"
                          value={holderPhonePrefix}
                          onChange={(e) => onChangeHolderPhonePrefix(e.target.value)}
                          className="w-full text-sm font-medium text-[#042A44] focus:outline-none bg-transparent"
                        >
                          <option value="+57">🇨🇴 +57</option>
                          <option value="+1">🇺🇸 +1</option>
                          <option value="+34">🇪🇸 +34</option>
                        </select>
                      </div>
                      <div className={`${boxInputClass} flex-1 min-w-0 flex items-center`}>
                        <input
                          aria-label="Teléfono titular"
                          type="tel"
                          inputMode="tel"
                          value={holderPhone}
                          onChange={(e) => onChangeHolderPhone(e.target.value)}
                          placeholder="325 648 9564"
                          className="w-full min-w-0 text-base sm:text-sm font-medium text-[#042A44] focus:outline-none bg-transparent"
                        />
                      </div>
                    </div>

                    <div className={boxInputClass}>
                      <label htmlFor="holder-email" className="block text-[11px] font-medium text-[#5A5A5A]">
                        Correo electrónico
                      </label>
                      <input
                        id="holder-email"
                        type="email"
                        value={holderEmail}
                        onChange={(e) => onChangeHolderEmail(e.target.value)}
                        className="w-full text-sm font-medium text-[#042A44] focus:outline-none bg-transparent"
                      />
                    </div>
                  </div>

                  <div className={boxInputClass}>
                    <label htmlFor="holder-address" className="block text-[11px] font-medium text-[#5A5A5A]">
                      Dirección
                    </label>
                    <input
                      id="holder-address"
                      type="text"
                      value={holderAddress}
                      onChange={(e) => onChangeHolderAddress(e.target.value)}
                      placeholder="Calle 20"
                      className="w-full text-sm font-medium text-[#042A44] focus:outline-none bg-transparent"
                    />
                  </div>
                </div>

                {(savedCardExpired || (submitted && (!cardNumber.trim() || !cardExpiry.trim() || !cardCvv.trim()))) && (
                  <p role="alert" className="flex items-center gap-1.5 text-xs font-medium text-[#AC1D1D]">
                    <Info className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>
                      {savedCardExpired
                        ? 'La tarjeta seleccionada está vencida. Seleccione otra tarjeta o actualice la fecha de vencimiento.'
                        : 'Complete número de tarjeta, vencimiento y CVV para continuar.'}
                    </span>
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Opción 2: Pagos PSE */}
          <div className="bg-white rounded-2xl border border-[#EBEBEB] px-5 py-5 sm:px-6 space-y-4">
            <label className="flex items-center justify-between gap-3 cursor-pointer">
              <div className="flex items-center gap-3">
                <input
                  type="radio"
                  name="paymentMethodRadio"
                  checked={paymentMethod === 'pse'}
                  onChange={() => onChangePaymentMethod('pse')}
                  className="w-4 h-4 accent-[#042A44]"
                />
                <span className="text-sm sm:text-base font-bold text-[#042A44]">Pagos PSE</span>
              </div>
              <span className="w-8 h-8 rounded-full bg-[#042A44] text-white text-[10px] font-extrabold flex items-center justify-center">
                pse
              </span>
            </label>

            {paymentMethod === 'pse' && (
              <div className="border border-[#EBEBEB] rounded-2xl p-4 space-y-3 animate-fade-in">
                <div className={boxInputClass}>
                  <label htmlFor="pse-bank" className="block text-[11px] font-medium text-[#5A5A5A]">
                    Seleccione su banco
                  </label>
                  <select
                    id="pse-bank"
                    value={pseBank}
                    onChange={(e) => onChangePseBank(e.target.value)}
                    className="w-full text-sm font-medium text-[#042A44] focus:outline-none bg-transparent"
                  >
                    {PSE_BANKS.map((bank) => (
                      <option key={bank} value={bank}>
                        {bank}
                      </option>
                    ))}
                  </select>
                </div>
                <p className="text-xs text-[#5A5A5A]">
                  Será redirigido a la sucursal virtual de {pseBank} para autorizar el pago.
                </p>
              </div>
            )}
          </div>

          {/* Opción 3: Botón Bancolombia */}
          <div className="bg-white rounded-2xl border border-[#EBEBEB] px-5 py-5 sm:px-6 space-y-2.5">
            <label className="block cursor-pointer space-y-1.5">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <input
                    type="radio"
                    name="paymentMethodRadio"
                    checked={paymentMethod === 'bancolombia'}
                    onChange={() => onChangePaymentMethod('bancolombia')}
                    className="w-4 h-4 accent-[#042A44] shrink-0"
                  />
                  <span className="text-sm sm:text-base font-bold text-[#042A44]">
                    Botón Bancolombia
                  </span>
                </div>

                {/* Bancolombia visual badge */}
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#2C2A29] text-white shrink-0">
                  <span className="flex flex-col gap-0.5" aria-hidden="true">
                    <span className="w-3 h-0.5 bg-[#FDDA24] rounded-full block" />
                    <span className="w-3 h-0.5 bg-[#0033A0] rounded-full block" />
                    <span className="w-3 h-0.5 bg-[#ED1C24] rounded-full block" />
                  </span>
                  <span className="text-[11px] font-bold tracking-tight">Bancolombia</span>
                </div>
              </div>

              <p className="text-xs text-[#5A5A5A] pl-7">
                Al seleccionarlo, será redireccionado a Bancolombia.
              </p>
            </label>

            {paymentMethod === 'bancolombia' && (
              <div className="border border-[#005CB9]/30 bg-[#E3F1FF]/50 rounded-2xl p-4 flex items-center justify-between gap-3 text-xs text-[#042A44] animate-fade-in">
                <span>
                  Redireccionando a la pasarela segura de <strong>Bancolombia</strong>...
                </span>
                <a
                  href="https://www.bancolombia.com/personas"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-bold text-[#005CB9] hover:underline shrink-0"
                >
                  <span>Ir ahora</span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </div>
            )}
          </div>

          {/* Opción 4: Efectivo */}
          <div className="bg-white rounded-2xl border border-[#EBEBEB] px-5 py-5 sm:px-6 space-y-3">
            <label className="flex items-center justify-between gap-3 cursor-pointer flex-wrap">
              <div className="flex items-center gap-3">
                <input
                  type="radio"
                  name="paymentMethodRadio"
                  checked={paymentMethod === 'cash'}
                  onChange={() => onChangePaymentMethod('cash')}
                  className="w-4 h-4 accent-[#042A44]"
                />
                <span className="text-sm sm:text-base font-bold text-[#042A44]">Efectivo</span>
              </div>

              <div className="flex items-center gap-2.5 text-[11px] font-extrabold text-[#5A5A5A]">
                <span className="text-[#042A44]">efecty</span>
                <span className="bg-amber-300 text-[#042A44] px-1.5 py-0.5 rounded text-[9px]">SuRed</span>
                <span className="text-[#042A44]">puntored</span>
                <span className="text-[#005CB9] hidden sm:inline">SuperGIROS</span>
              </div>
            </label>

            {paymentMethod === 'cash' && (
              <div className="border border-[#EBEBEB] rounded-2xl p-4 text-xs text-[#5A5A5A] animate-fade-in">
                Al confirmar generaremos un código PIN para que pague en Efecty, Puntored, SuRed o SuperGIROS antes de 2 horas.
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
