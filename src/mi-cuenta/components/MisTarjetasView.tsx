import React, { useEffect, useMemo, useState } from 'react';
import { useApp } from '@aviatur/context/AppContext';
import type { DocType, CardBrand, PaymentCard } from '@shared/types';
import {
  validateDocumentNumber,
  validateName,
  validateCardNumber,
  validateCardExpiry,
  validateCvv,
  getFieldProps,
} from '@shared/utils/validators';
import { InputField } from '@shared/components/InputField';
import { Button } from '@shared/components/Button';
import { EmptyState } from '@shared/components/EmptyState';
import { ConfirmModal } from '@shared/components/ConfirmModal';
import { Tooltip } from '@shared/components/Tooltip';
import { CardBrandBadge } from '@shared/components/CardBrandBadge';
import { Trash2, ChevronLeft, Star, ShieldCheck, UserCheck, Info } from 'lucide-react';

export const MisTarjetasView: React.FC = () => {
  const {
    user,
    cards,
    addCard,
    deleteCard,
    setDefaultCard,
    showToast,
    setDashboardFormOpen,
    pendingAddRoute,
    clearPendingAddRoute,
    navigateTo,
  } = useApp();

  const [isAdding, setIsAdding] = useState(false);
  const [openedFromProfile, setOpenedFromProfile] = useState(false);
  // Ordena la tarjeta principal primero solo al entrar al módulo, para no mover las cards bajo el cursor al hacer clic
  const [orderedIds] = useState<string[]>(() =>
    [...cards]
      .sort((a, b) => Number(b.isDefault) - Number(a.isDefault))
      .map((c) => c.id)
  );

  const orderedCards = useMemo(() => {
    const cardMap = new Map(cards.map((c) => [c.id, c]));
    const existing = orderedIds
      .map((id) => cardMap.get(id))
      .filter((c): c is PaymentCard => Boolean(c));
    const added = cards.filter((c) => !orderedIds.includes(c.id));
    return [...existing, ...added];
  }, [cards, orderedIds]);

  useEffect(() => {
    setDashboardFormOpen(isAdding);
    return () => setDashboardFormOpen(false);
  }, [isAdding, setDashboardFormOpen]);

  useEffect(() => {
    if (pendingAddRoute === 'dashboard/mis-tarjetas') {
      setOpenedFromProfile(true);
      setIsAdding(true);
      clearPendingAddRoute();
    }
  }, [pendingAddRoute, clearPendingAddRoute]);
  const [cardToDelete, setCardToDelete] = useState<{ id: string; last4: string } | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  const [form, setForm] = useState({
    docType: 'C.C' as DocType,
    docNumber: '',
    firstName: '',
    lastName: '',
    rawNumber: '',
    expiry: '',
    cvv: '',
    brand: 'VISA' as CardBrand,
    isDefault: false,
  });

  const markTouched = (field: string) =>
    setTouched((prev) => ({ ...prev, [field]: true }));

  const isAmexBrand = (brand: CardBrand | null) =>
    brand === 'AMEX' || brand === 'AMERICAN EXPRESS';

  const detectCardBrand = (digits: string): CardBrand | null => {
    if (!digits) return null;
    if (digits.startsWith('34') || digits.startsWith('37')) return 'AMERICAN EXPRESS';
    if (/^(30[0-5]|36|38|39)/.test(digits)) return 'DINERS CLUB';
    if (digits.startsWith('3')) return 'AMEX';
    if (
      /^(5[1-5]|222[1-9]|22[3-9]\d|2[3-6]\d{2}|27[01]\d|2720)/.test(digits) ||
      digits.startsWith('5')
    ) {
      return 'MASTERCARD';
    }
    return 'VISA';
  };

  const formatCardNumber = (digits: string, brand: CardBrand | null): string => {
    if (isAmexBrand(brand)) {
      const p1 = digits.slice(0, 4);
      const p2 = digits.slice(4, 10);
      const p3 = digits.slice(10, 15);
      return [p1, p2, p3].filter(Boolean).join(' ');
    }
    return digits.replace(/(\d{4})/g, '$1 ').trim();
  };

  const handleCardNumberChange = (val: string) => {
    const rawDigits = val.replace(/\D/g, '');
    const detected = detectCardBrand(rawDigits);
    const maxDigits = isAmexBrand(detected) ? 15 : 16;
    const clean = rawDigits.slice(0, maxDigits);
    const brand: CardBrand = detected ?? 'VISA';
    setForm({ ...form, rawNumber: clean, brand });
  };

  const handleExpiryChange = (val: string) => {
    const digits = val.replace(/\D/g, '').slice(0, 4);
    const formatted = digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
    setForm({ ...form, expiry: formatted });
  };

  const detectedBrand = detectCardBrand(form.rawNumber);
  const formattedInputCard = formatCardNumber(form.rawNumber, detectedBrand);

  const expiryFeedback = validateCardExpiry(form.expiry);
  const cardErrors = {
    docNumber: validateDocumentNumber(form.docNumber, form.docType),
    firstName: validateName(form.firstName, 'el nombre como aparece en la tarjeta'),
    lastName: validateName(form.lastName, 'el apellido como aparece en la tarjeta'),
    rawNumber: validateCardNumber(form.rawNumber),
    expiry: expiryFeedback.error,
    cvv: validateCvv(form.cvv, form.brand),
  };

  const hasCardErrors = Object.values(cardErrors).some(Boolean);

  const duplicateCard = useMemo(() => {
    if (form.rawNumber.length < 13 || form.expiry.length !== 5) return undefined;
    const last4 = form.rawNumber.slice(-4);
    return cards.find(
      (c) => c.last4 === last4 && c.brand === form.brand && c.expiry === form.expiry
    );
  }, [cards, form.rawNumber, form.brand, form.expiry]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    if (hasCardErrors) {
      showToast(
        'Revise los datos de la tarjeta',
        'Corrija los campos señalados en rojo antes de guardar.',
        'error'
      );
      return;
    }
    if (duplicateCard) {
      return;
    }
    addCard(form);
    setForm({
      docType: 'C.C',
      docNumber: '',
      firstName: '',
      lastName: '',
      rawNumber: '',
      expiry: '',
      cvv: '',
      brand: 'VISA',
      isDefault: false,
    });
    setSubmitted(false);
    setTouched({});
    setOpenedFromProfile(false);
    setIsAdding(false);
  };

  const handleCancelForm = () => {
    setIsAdding(false);
    setSubmitted(false);
    setTouched({});
    if (openedFromProfile) {
      setOpenedFromProfile(false);
      navigateTo('dashboard/mi-cuenta');
    }
  };

  const cardPreviewTheme = (brand: CardBrand | null) => {
    if (brand === 'VISA') {
      return {
        surface: 'bg-gradient-to-br from-[#042A44] via-[#0B3D6B] to-[#005CB9] text-white shadow-[0_10px_24px_rgba(4,42,68,0.28)]',
        chip: 'bg-amber-200/80 border-amber-100/60',
        muted: 'text-blue-100/80',
      };
    }
    if (brand === 'MASTERCARD') {
      return {
        surface: 'bg-gradient-to-br from-[#1E293B] via-[#0F172A] to-[#27272A] text-white shadow-[0_10px_24px_rgba(15,23,42,0.3)]',
        chip: 'bg-amber-200/80 border-amber-100/60',
        muted: 'text-slate-300',
      };
    }
    if (isAmexBrand(brand)) {
      return {
        surface: 'bg-gradient-to-br from-[#006FCF] via-[#0057A8] to-[#008767] text-white shadow-[0_10px_24px_rgba(0,111,207,0.28)]',
        chip: 'bg-slate-200/85 border-white/60',
        muted: 'text-cyan-100/85',
      };
    }
    if (brand === 'DINERS CLUB') {
      return {
        surface: 'bg-gradient-to-br from-[#0F2C59] via-[#1B4985] to-[#005CB9] text-white shadow-[0_10px_24px_rgba(15,44,89,0.28)]',
        chip: 'bg-slate-200/85 border-white/60',
        muted: 'text-blue-100/80',
      };
    }
    return {
      surface: 'bg-gradient-to-br from-[#D8DEE6] to-[#B8C4D0] text-[#334155] shadow-xs',
      chip: 'bg-[#CBD5E1] border-[#94A3B8]/60',
      muted: 'text-[#475569]',
    };
  };

  const handleFillUserData = () => {
    const allowedDocType: DocType =
      user.docType === 'C.C' || user.docType === 'C.E' || user.docType === 'PASAPORTE'
        ? user.docType
        : 'C.C';
    setForm((prev) => ({
      ...prev,
      docType: allowedDocType,
      docNumber: user.docNumber,
      firstName: user.name,
      lastName: user.lastName,
    }));
    setTouched((prev) => ({
      ...prev,
      docNumber: true,
      firstName: true,
      lastName: true,
    }));
  };

  const securityNotice = (
    <div className="flex items-start sm:items-center gap-2.5 rounded-xl bg-[#F4F6F8] border border-gray-200/80 px-4 py-3 text-xs text-[#475569]">
      <ShieldCheck className="w-4 h-4 text-[#008767] shrink-0 mt-0.5 sm:mt-0" aria-hidden="true" />
      <p>
        Sus tarjetas se guardan tokenizadas y cifradas bajo estándares <strong className="font-semibold text-[#042A44]">PCI-DSS</strong>. Aviatur nunca almacena su código CVV.
      </p>
    </div>
  );

  if (isAdding) {
    const emptyMask = isAmexBrand(detectedBrand) ? '•••• •••••• •••••' : '•••• •••• •••• ••••';
    const previewCard = formattedInputCard || emptyMask;
    const displayName =
      form.firstName || form.lastName
        ? `${form.firstName} ${form.lastName}`.trim()
        : 'Nombre Apellido';
    const previewTheme = cardPreviewTheme(detectedBrand);

    return (
      <form noValidate onSubmit={handleSubmit} className="space-y-6 animate-fade-in">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={handleCancelForm}
            className="flex items-center gap-1 text-xs font-semibold text-[#005CB9] hover:underline cursor-pointer"
          >
            <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Volver</span>
          </button>
          <span className="text-xs text-[#5A5A5A]">
            Mis tarjetas / <strong className="font-semibold text-[#042A44]">Agregar tarjeta</strong>
          </span>
        </div>

        <h1 className="text-lg tablet:text-xl desk:text-2xl font-bold text-[#042A44]">
          Agregar tarjeta
        </h1>

        <div className="grid grid-cols-1 desk:grid-cols-[minmax(0,1fr)_360px] wide:grid-cols-[minmax(0,1fr)_400px] gap-6 items-start">
          {/* Live Card Preview (Top on mobile/tablet, Sticky Right on desktop >= 951px) */}
          <div className="desk:order-2 desk:sticky desk:top-24 flex justify-center desk:justify-end">
            <div
              className={`w-full max-w-[360px] wide:max-w-[400px] aspect-[1.586/1] rounded-2xl p-6 flex flex-col justify-between transition-all duration-500 ease-[cubic-bezier(0.25,1,0.35,1)] ${previewTheme.surface}`}
            >
              <div className="flex items-center justify-between">
                <span className={`text-[10px] uppercase tracking-widest font-semibold ${previewTheme.muted}`}>
                  {detectedBrand ? 'Tarjeta detectada' : 'Vista previa'}
                </span>
                {detectedBrand === 'MASTERCARD' ? (
                  <div className="flex items-center gap-1.5" aria-label="Mastercard">
                    <span className="inline-flex items-center">
                      <span className="w-4 h-4 rounded-full bg-[#EB001B]" />
                      <span className="w-4 h-4 rounded-full bg-[#F79E1B] -ml-1.5 opacity-90" />
                    </span>
                    <span className="text-[11px] font-bold tracking-tight">Mastercard</span>
                  </div>
                ) : isAmexBrand(detectedBrand) ? (
                  <span className="text-[11px] font-black tracking-wider px-2 py-0.5 rounded bg-white/20">
                    {detectedBrand}
                  </span>
                ) : detectedBrand === 'DINERS CLUB' ? (
                  <span className="text-[11px] font-black tracking-wider px-2 py-0.5 rounded bg-white/20">
                    DINERS CLUB
                  </span>
                ) : detectedBrand === 'VISA' ? (
                  <span className="text-sm font-black italic tracking-tight">VISA</span>
                ) : (
                  <span className="text-[11px] font-semibold uppercase tracking-wider opacity-75">
                    Franquicia
                  </span>
                )}
              </div>

              <div className={`w-11 h-7 rounded-md border transition-colors duration-300 ${previewTheme.chip}`} />

              <div className="text-base tablet:text-lg font-mono tracking-widest tabular-nums">
                {previewCard}
              </div>

              <div className="flex items-end justify-between text-xs">
                <span className="font-medium truncate max-w-[210px] uppercase">{displayName}</span>
                <div className="text-right">
                  <span className={`block text-[9px] uppercase tracking-wider ${previewTheme.muted}`}>
                    Válida hasta
                  </span>
                  <span className="text-xs tabular-nums font-medium">
                    {form.expiry || 'MM/AA'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Form Fields (Left on desktop >= 951px) */}
          <div className="desk:order-1 bg-white rounded-2xl border border-[#EBEBEB] p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-1">
              <span className="text-xs font-semibold uppercase tracking-wide text-[#5A5A5A]">
                Datos del titular y tarjeta
              </span>
              <button
                type="button"
                onClick={handleFillUserData}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#005CB9] hover:text-[#042A44] hover:bg-[#EBF4FD] px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer"
              >
                <UserCheck className="w-3.5 h-3.5" aria-hidden="true" />
                Usar mis datos
              </button>
            </div>

            <div className="grid grid-cols-1 tablet:grid-cols-2 gap-4">
              <InputField
                as="select"
                label="Tipo de documento"
                value={form.docType}
                onChange={(e) => setForm({ ...form, docType: e.target.value as DocType })}
              >
                <option value="C.C">Cédula de ciudadanía</option>
                <option value="C.E">Cédula de extranjería</option>
                <option value="PASAPORTE">Pasaporte</option>
              </InputField>

              <InputField
                label="Número de documento"
                type="text"
                inputMode={form.docType === 'PASAPORTE' ? 'text' : 'numeric'}
                required
                value={form.docNumber}
                onChange={(e) => setForm({ ...form, docNumber: e.target.value })}
                onBlur={() => markTouched('docNumber')}
                placeholder="1034777658"
                {...getFieldProps(
                  submitted || Boolean(touched.docNumber),
                  cardErrors.docNumber
                )}
              />

              <InputField
                label="Nombre (como en la tarjeta)"
                type="text"
                required
                value={form.firstName}
                onChange={(e) => setForm({ ...form, firstName: e.target.value })}
                onBlur={() => markTouched('firstName')}
                placeholder="Ej. Daniel"
                {...getFieldProps(
                  submitted || Boolean(touched.firstName),
                  cardErrors.firstName
                )}
              />

              <InputField
                label="Apellido (como en la tarjeta)"
                type="text"
                required
                value={form.lastName}
                onChange={(e) => setForm({ ...form, lastName: e.target.value })}
                onBlur={() => markTouched('lastName')}
                placeholder="Ej. Galvis"
                {...getFieldProps(
                  submitted || Boolean(touched.lastName),
                  cardErrors.lastName
                )}
              />

              <InputField
                label="Número de la tarjeta"
                type="text"
                inputMode="numeric"
                autoComplete="cc-number"
                required
                value={formattedInputCard}
                onChange={(e) => handleCardNumberChange(e.target.value)}
                onBlur={() => markTouched('rawNumber')}
                placeholder="4111 1111 1111 1111"
                containerClassName="tablet:col-span-2"
                {...getFieldProps(
                  submitted || Boolean(touched.rawNumber) || form.rawNumber.length > 0,
                  cardErrors.rawNumber
                )}
              />

              <InputField
                label="Vencimiento (MM/AA)"
                type="text"
                inputMode="numeric"
                autoComplete="cc-exp"
                required
                maxLength={5}
                value={form.expiry}
                onChange={(e) => handleExpiryChange(e.target.value)}
                onBlur={() => markTouched('expiry')}
                placeholder="02/28"
                {...getFieldProps(
                  submitted || Boolean(touched.expiry) || form.expiry.length === 5,
                  expiryFeedback
                )}
              />

              <InputField
                label="CVV"
                type="password"
                inputMode="numeric"
                autoComplete="cc-csc"
                required
                maxLength={isAmexBrand(detectedBrand) ? 4 : 3}
                value={form.cvv}
                onChange={(e) =>
                  setForm({
                    ...form,
                    cvv: e.target.value.replace(/\D/g, '').slice(0, isAmexBrand(detectedBrand) ? 4 : 3),
                  })
                }
                onBlur={() => markTouched('cvv')}
                placeholder={isAmexBrand(detectedBrand) ? '1234' : '123'}
                {...getFieldProps(
                  submitted || Boolean(touched.cvv) || form.cvv.length > 0,
                  cardErrors.cvv
                )}
              />
            </div>

            <label className="flex items-center gap-2.5 cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={form.isDefault}
                onChange={(e) => setForm({ ...form, isDefault: e.target.checked })}
                className="w-4 h-4 rounded border-gray-300 accent-[#008767]"
              />
              <span className="text-sm text-[#042A44]">
                Establecer como tarjeta principal para futuras compras
              </span>
            </label>

            {duplicateCard && (
              <div
                role="alert"
                className="flex items-start gap-3 rounded-xl bg-[#EBF4FD] border border-[#005CB9]/30 px-4 py-3 text-sm text-[#042A44]"
              >
                <Info className="w-5 h-5 text-[#005CB9] shrink-0 mt-0.5" aria-hidden="true" />
                <div className="space-y-1 min-w-0">
                  <p className="font-bold text-[#042A44]">
                    Esta tarjeta ya está guardada en su cuenta
                  </p>
                  <p className="text-xs leading-relaxed text-[#334155]">
                    Ya existe una tarjeta <strong>{duplicateCard.brand}</strong> terminada en{' '}
                    <strong>{duplicateCard.last4}</strong> con vencimiento{' '}
                    <strong>{duplicateCard.expiry}</strong>. Ingrese otra tarjeta o{' '}
                    <button
                      type="button"
                      onClick={handleCancelForm}
                      className="font-semibold text-[#005CB9] underline hover:text-[#042A44] cursor-pointer"
                    >
                      vuelva al listado para administrarla
                    </button>
                    .
                  </p>
                </div>
              </div>
            )}

            {securityNotice}
          </div>
        </div>

        <div className="flex flex-col tablet:flex-row tablet:items-center gap-3 pt-2">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={handleCancelForm}
            className="w-full tablet:w-auto"
          >
            Cancelar
          </Button>
          <Button type="submit" variant="primary" size="sm" className="w-full tablet:w-auto">
            Agregar tarjeta
          </Button>
        </div>
      </form>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-lg tablet:text-xl desk:text-2xl font-bold text-[#042A44]">
            Tarjetas guardadas
          </h1>
          <p className="text-sm desk:text-base text-[#5A5A5A] mt-1">
            Aquí podrá visualizar todas las tarjetas que ha guardado.
          </p>
        </div>

        {cards.length > 0 && (
          <Button variant="primary" size="sm" onClick={() => setIsAdding(true)} className="shrink-0 self-start sm:self-auto">
            Agregar tarjeta
          </Button>
        )}
      </div>

      {cards.length === 0 ? (
        <EmptyState
          variant="tarjetas"
          title="Sin tarjetas guardadas todavía"
          description="Guarde una tarjeta de forma segura para agilizar el pago de sus próximos viajes en Aviatur.com."
          actionLabel="Agregar tarjeta"
          onAction={() => setIsAdding(true)}
          actionVariant="primary"
        />
      ) : (
        <div className="grid grid-cols-1 tablet:grid-cols-2 desk:grid-cols-3 wide:grid-cols-4 gap-4 desk:gap-5">
          {orderedCards.map((card) => (
            <div
              key={card.id}
              className={`rounded-xl border p-4 tablet:p-5 flex flex-col justify-between gap-4 transition-all ${card.isDefault
                ? 'bg-white border-[#005CB9] ring-1 ring-[#005CB9]/15 shadow-[0_2px_10px_rgba(0,92,185,0.08)]'
                : 'bg-white border-gray-200 hover:border-gray-300'
                }`}
            >
              <div className="flex items-center justify-between gap-3 min-h-[2.5rem]">
                <div className="min-w-0">
                  <CardBrandBadge brand={card.brand} />
                </div>

                <div className="flex items-center gap-0.5 shrink-0">
                  {card.isDefault ? (
                    <Tooltip label="Tarjeta principal">
                      <span
                        aria-label={`Tarjeta principal terminada en ${card.last4}`}
                        tabIndex={0}
                        className="min-w-[2.5rem] min-h-[2.5rem] flex items-center justify-center text-[#005CB9] rounded-lg"
                      >
                        <Star className="w-4 h-4 fill-current" aria-hidden="true" />
                      </span>
                    </Tooltip>
                  ) : (
                    <Tooltip label="Establecer como principal">
                      <button
                        type="button"
                        onClick={() => setDefaultCard(card.id)}
                        aria-label={`Establecer tarjeta terminada en ${card.last4} como principal`}
                        className="min-w-[2.5rem] min-h-[2.5rem] flex items-center justify-center text-[#64748B] hover:text-[#005CB9] hover:bg-[#EBF4FD] rounded-lg transition-colors cursor-pointer"
                      >
                        <Star className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </Tooltip>
                  )}

                  <Tooltip label="Eliminar tarjeta" align="end">
                    <button
                      type="button"
                      onClick={() => setCardToDelete({ id: card.id, last4: card.last4 })}
                      className="min-w-[2.5rem] min-h-[2.5rem] flex items-center justify-center text-[#042A44] hover:text-[#AC1D1D] hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                      aria-label={`Eliminar tarjeta terminada en ${card.last4}`}
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </Tooltip>
                </div>
              </div>

              <div className="flex items-baseline justify-between gap-3 pt-1">
                <div className="text-base desk:text-lg font-mono tracking-widest tabular-nums text-[#042A44]">
                  <span className="text-[#94A3B8]">••••</span>{' '}
                  <strong className="font-bold">{card.last4}</strong>
                </div>
                <span className="text-xs desk:text-sm text-[#64748B] tabular-nums shrink-0">
                  Vence {card.expiry}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {cards.length > 0 && securityNotice}

      <ConfirmModal
        isOpen={Boolean(cardToDelete)}
        title="Eliminar Tarjeta"
        description={
          <>
            ¿Está seguro de que desea eliminar la tarjeta terminada en:{' '}
            <strong className="text-[#042A44]">{cardToDelete?.last4}</strong>?
          </>
        }
        confirmLabel="Eliminar de todas formas"
        cancelLabel="Cancelar"
        onConfirm={() => {
          if (cardToDelete) {
            deleteCard(cardToDelete.id);
            setCardToDelete(null);
          }
        }}
        onCancel={() => setCardToDelete(null)}
      />
    </div>
  );
};
