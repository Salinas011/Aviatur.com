import React, { useEffect, useState } from 'react';
import type { Reservation, ReservationPaymentInfo } from '@shared/types';
import { useApp } from '@aviatur/context/AppContext';
import { formatCurrency } from '@shared/utils/currency';
import {
  getReservationCategoryMeta,
  getReservationDetailFields,
  getReservationReferenceDisplay,
  isEffectiveUpcoming,
} from '@products/registry';
import { Button } from '@shared/components/Button';
import { CardBrandBadge } from '@shared/components/CardBrandBadge';
import { EmptyState } from '@shared/components/EmptyState';
import { Tooltip } from '@shared/components/Tooltip';
import { FlightItinerarySection } from '@products/vuelos/components/itinerary/FlightItinerarySection';
import { TrainItinerarySection } from '@products/trenes/components/itinerary/TrainItinerarySection';
import { HotelRoomLocatorsSection } from '@products/hoteles/components/HotelRoomLocatorsSection';
import { AssistanceVouchersList } from '@products/asistencia/components/AssistanceVouchersList';
import {
  AlertCircle,
  Banknote,
  ChevronLeft,
  Copy,
  Check,
  CreditCard,
  Download,
  FileText,
  Gift,
  Headset,
  Info,
  Printer,
  RefreshCw,
} from 'lucide-react';

function resolvePaymentInfo(res: Reservation): ReservationPaymentInfo {
  if (res.paymentInfo) {
    return res.paymentInfo.method === 'Cotización'
      ? { ...res.paymentInfo, status: 'Confirmada' }
      : res.paymentInfo;
  }
  if (res.status === 'Pendiente') {
    return {
      method: 'Cotización',
      status: 'Confirmada',
      notes: 'Cotización generada para validación comercial.',
    };
  }
  if (res.status === 'Cancelada') {
    return {
      method: 'Tarjeta',
      status: 'Rechazada',
      cardBrand: 'MASTERCARD',
      last4: '8910',
      notes: 'Transacción rechazada por la entidad emisora.',
    };
  }
  return {
    method: 'Tarjeta',
    status: 'Confirmada',
    cardBrand: 'VISA',
    last4: '4582',
    installments: 1,
  };
}

function getPaymentStatusTone(status: ReservationPaymentInfo['status']) {
  if (status === 'Confirmada') {
    return {
      dot: 'bg-[var(--ds-success-600)]',
      text: 'text-[var(--ds-success-800)]',
      bg: 'bg-[var(--ds-success-50)]',
    };
  }
  if (status === 'Pendiente') {
    return { dot: 'bg-amber-500', text: 'text-amber-900', bg: 'bg-amber-50' };
  }
  return { dot: 'bg-[#AC1D1D]', text: 'text-[#AC1D1D]', bg: 'bg-rose-50' };
}

function normalizeTransaction(tx: ReservationPaymentInfo, res: Reservation): ReservationPaymentInfo {
  const isQuote = tx.method === 'Cotización';
  const status = isQuote ? 'Confirmada' : tx.status;
  return {
    ...tx,
    method: tx.method ?? 'Tarjeta',
    status,
    transactionDate: tx.transactionDate ?? res.purchaseDate,
    reason: isQuote ? '00 - Aprobada' : (tx.reason ?? (res.reason || undefined)),
  };
}

function resolvePaymentTransactions(res: Reservation): ReservationPaymentInfo[] {
  if (res.paymentTransactions && res.paymentTransactions.length > 0) {
    return res.paymentTransactions.map((tx) => normalizeTransaction(tx, res));
  }
  return [normalizeTransaction(resolvePaymentInfo(res), res)];
}

interface ReservationDetailViewProps {
  reservation: Reservation;
  onBack: () => void;
  error?: string | null;
  onRetry?: () => void;
}

export const ReservationDetailView: React.FC<ReservationDetailViewProps> = ({
  reservation,
  onBack,
  error = null,
  onRetry,
}) => {
  const { showToast, currency } = useApp();
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showAllPassengers, setShowAllPassengers] = useState(false);

  useEffect(() => {
    setCopiedId(null);
    setShowAllPassengers(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [reservation.id]);

  const {
    detailSectionLabel,
    participantsLabel,
    taxLabel,
  } = getReservationCategoryMeta(reservation.category);

  const detailFields = getReservationDetailFields(reservation);
  const refDisplay = getReservationReferenceDisplay(reservation);
  const passengers = reservation.assignedPassengers ?? [];
  const hasVouchers = Boolean(refDisplay.vouchers && refDisplay.vouchers.length > 0);
  const hasParticipants = passengers.length > 0 || hasVouchers;
  const isPastCompleted = !isEffectiveUpcoming(reservation) && reservation.status === 'Aprobada';
  const isRejected =
    reservation.status === 'Cancelada' &&
    reservation.reason?.toUpperCase().includes('RECHAZADA');
  const displayStatus = isPastCompleted
    ? 'Finalizada'
    : reservation.status === 'Aprobada'
      ? 'Confirmada'
      : isRejected
        ? 'Rechazada'
        : reservation.status;

  const formatAmount = (amount: number) => formatCurrency(amount, currency, true);
  const adminFee = Math.max(0, reservation.totalFare - reservation.totalWithoutAdminFee);
  const hasAdminBreakdown =
    reservation.adminFeeBase !== undefined || reservation.adminFeeTax !== undefined;
  const paymentTransactions = resolvePaymentTransactions(reservation);
  const primaryPayment = paymentTransactions[0];
  const primaryStatusTone = getPaymentStatusTone(primaryPayment.status);

  const handleCopyCode = (id: string, code: string, label = 'Referencia copiada') => {
    navigator.clipboard?.writeText(code).catch(() => { });
    setCopiedId(id);
    showToast(label, `Código ${code} copiado al portapapeles.`, 'info');
    setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 2000);
  };

  const statusTone =
    isPastCompleted
      ? { dot: 'bg-[var(--ds-gray-600)]', text: 'text-[var(--ds-gray-800)]', bg: 'bg-[var(--ds-gray-100)]' }
      : reservation.status === 'Aprobada'
        ? { dot: 'bg-[var(--ds-success-600)]', text: 'text-[var(--ds-success-800)]', bg: 'bg-[var(--ds-success-50)]' }
        : reservation.status === 'Pendiente'
          ? { dot: 'bg-amber-500', text: 'text-amber-800', bg: 'bg-amber-50' }
          : { dot: 'bg-[#AC1D1D]', text: 'text-[#AC1D1D]', bg: 'bg-rose-50' };

  if (error) {
    return (
      <div className="space-y-6 animate-fade-in">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1 text-xs desk:text-sm font-semibold text-[var(--ds-primary)] hover:underline cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" aria-hidden="true" />
          <span>Volver a Mis reservas</span>
        </button>

        <div className="bg-[var(--ds-white)] rounded-2xl border border-[var(--ds-gray-200)] p-6">
          <div className="flex items-center gap-2 text-[#AC1D1D] text-sm font-semibold mb-2">
            <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>No pudimos cargar el detalle de su reserva</span>
          </div>
          <EmptyState
            variant="reservas"
            title="Ocurrió un inconveniente al consultar la reserva"
            description={error}
            actionLabel={onRetry ? 'Reintentar' : 'Volver a Mis reservas'}
            onAction={onRetry ?? onBack}
            actionVariant="primary"
          />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-7 animate-fade-in">
      {/* 1. Navegación superior */}
      <div className="no-print flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1 text-xs desk:text-sm font-semibold text-[var(--ds-primary)] hover:underline cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" aria-hidden="true" />
          <span>Volver a Mis reservas</span>
        </button>
        <span className="text-xs text-[#5A5A5A]">
          Mis reservas /{' '}
          <strong className="font-semibold text-[var(--ds-secondary)]">
            {refDisplay.primaryCode}
          </strong>
        </span>
      </div>

      {/* 2. Encabezado general */}
      <div className="bg-[var(--ds-white)] rounded-2xl border border-[var(--ds-gray-200)] p-6 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-lg tablet:text-xl desk:text-2xl font-bold text-[var(--ds-secondary)] leading-snug">
            {reservation.description}
          </h1>
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold shrink-0 ${statusTone.bg} ${statusTone.text}`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${statusTone.dot}`} aria-hidden="true" />
            {displayStatus}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs desk:text-sm text-[#5A5A5A] pt-0.5">
          <span className="inline-flex flex-wrap items-center gap-1.5">
            Ref:{' '}
            <strong className="font-mono font-semibold text-[var(--ds-secondary)] tabular-nums">
              {refDisplay.primaryCode}
            </strong>
            <Tooltip label={copiedId === 'header-ref' ? '¡Copiado!' : 'Copiar referencia'}>
              <button
                type="button"
                onClick={() => handleCopyCode('header-ref', refDisplay.copyValue)}
                aria-label={`Copiar referencia ${refDisplay.copyValue}`}
                className="p-1 text-[var(--ds-primary)] hover:bg-[var(--ds-primary-50)] rounded-md transition-colors cursor-pointer"
              >
                {copiedId === 'header-ref' ? (
                  <Check className="w-3.5 h-3.5 text-[var(--ds-success-600)]" aria-hidden="true" />
                ) : (
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                )}
              </button>
            </Tooltip>
          </span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">Compra: {reservation.purchaseDate}</span>
        </div>
      </div>

      {/* 3. Layout general de 2 columnas */}
      <div className="grid grid-cols-1 desk:grid-cols-[minmax(0,1fr)_310px] wide:grid-cols-[minmax(0,1fr)_400px] gap-5 desk:gap-6 items-start">
        {/* Columna principal */}
        <div className="space-y-6 min-w-0">
          {/* Bloque A (opcional): Itinerario aéreo (Vuelos) o de tren (Trenes) */}
          {reservation.itinerary &&
            (reservation.category === 'Tren' ? (
              <TrainItinerarySection
                key={reservation.id}
                itinerary={reservation.itinerary}
              />
            ) : (
              <FlightItinerarySection
                key={reservation.id}
                itinerary={reservation.itinerary}
              />
            ))}

          {/* Bloque B (general): Tarjeta uniforme de información del servicio */}
          {detailFields.length > 0 && (() => {
            const detailRows: (typeof detailFields)[] = [];
            let pairBuffer: typeof detailFields = [];

            for (const field of detailFields) {
              const isFullSpan =
                field.muted ||
                field.value.length > 52 ||
                field.label === 'Itinerario del crucero' ||
                field.label === 'Incluido en el precio' ||
                field.label === 'Dónde redimir';

              if (isFullSpan) {
                if (pairBuffer.length > 0) {
                  detailRows.push(pairBuffer);
                  pairBuffer = [];
                }
                detailRows.push([field]);
              } else {
                pairBuffer.push(field);
                if (pairBuffer.length === 2) {
                  detailRows.push(pairBuffer);
                  pairBuffer = [];
                }
              }
            }
            if (pairBuffer.length > 0) {
              detailRows.push(pairBuffer);
            }

            return (
              <section
                aria-label={detailSectionLabel}
                className="bg-[var(--ds-white)] rounded-2xl border border-[var(--ds-gray-200)] p-4 tablet:p-6 space-y-4"
              >
                <h2 className="text-base tablet:text-lg font-bold text-[var(--ds-secondary)]">
                  {detailSectionLabel}
                </h2>

                <dl className="flex flex-col gap-3 text-sm desk:text-base">
                  {detailRows.map((row, rowIdx) => (
                    <React.Fragment key={row.map((f) => f.label).join('|')}>
                      {rowIdx > 0 && (
                        <div className="border-t border-[var(--ds-gray-200)]" aria-hidden="true" />
                      )}
                      {row.length === 2 ? (
                        <div className="grid grid-cols-1 tablet:grid-cols-2 gap-3 tablet:gap-6">
                          {row.map((field, colIdx) => (
                            <React.Fragment key={field.label}>
                              {colIdx > 0 && (
                                <div
                                  className="tablet:hidden border-t border-[var(--ds-gray-200)]"
                                  aria-hidden="true"
                                />
                              )}
                              <div className="space-y-1">
                                <dt className="text-xs desk:text-sm text-[#5A5A5A]">{field.label}</dt>
                                <dd
                                  className={`leading-relaxed font-medium text-[var(--ds-secondary)] ${
                                    field.tabular ? 'tabular-nums' : ''
                                  }`}
                                >
                                  {field.value}
                                </dd>
                              </div>
                            </React.Fragment>
                          ))}
                        </div>
                      ) : (
                        <div className="space-y-1">
                          <dt className="text-xs desk:text-sm text-[#5A5A5A]">{row[0].label}</dt>
                          <dd
                            className={`leading-relaxed ${
                              row[0].muted
                                ? 'text-xs desk:text-sm text-[#5A5A5A]'
                                : 'font-medium text-[var(--ds-secondary)]'
                            } ${row[0].tabular ? 'tabular-nums' : ''}`}
                          >
                            {row[0].value}
                          </dd>
                        </div>
                      )}
                    </React.Fragment>
                  ))}
                </dl>
              </section>
            );
          })()}

          {/* Bloque B2 (Hoteles / Vuelo + Hotel): Localizadores individuales por habitación */}
          {refDisplay.roomDetails && refDisplay.roomDetails.length > 0 && (
            <div id="section-room-locators" className="scroll-mt-24">
              <HotelRoomLocatorsSection
                rooms={refDisplay.roomDetails}
                copiedId={copiedId}
                onCopyLocator={handleCopyCode}
              />
            </div>
          )}

          {/* Bloque C (independiente): Pasajeros / Participantes / Vouchers de Asistencia */}
          {hasParticipants && (
            <section
              id="section-participants"
              aria-label={participantsLabel}
              className="scroll-mt-24 bg-[var(--ds-white)] rounded-2xl border border-[var(--ds-gray-200)] p-4 tablet:p-6 space-y-4"
            >
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-base tablet:text-lg font-bold text-[var(--ds-secondary)]">
                  {participantsLabel}
                  {(hasVouchers ? refDisplay.vouchers!.length : passengers.length) > 2
                    ? ` (${hasVouchers ? refDisplay.vouchers!.length : passengers.length})`
                    : ''}
                </h2>
                {!hasVouchers && passengers.length > 4 && (
                  <button
                    type="button"
                    onClick={() => setShowAllPassengers((prev) => !prev)}
                    className="text-xs font-semibold text-[var(--ds-primary)] hover:underline cursor-pointer"
                  >
                    {showAllPassengers ? 'Ver menos' : 'Ver todos'}
                  </button>
                )}
              </div>

              {hasVouchers ? (
                <AssistanceVouchersList
                  vouchers={refDisplay.vouchers!}
                  copiedId={copiedId}
                  onCopyVoucher={handleCopyCode}
                />
              ) : (
                <>
                  <ul className="list-disc pl-5 space-y-1.5 text-sm desk:text-base text-[var(--ds-gray-800)]">
                    {(showAllPassengers || passengers.length <= 4
                      ? passengers
                      : passengers.slice(0, 4)
                    ).map((person) => (
                      <li key={person}>{person}</li>
                    ))}
                  </ul>

                  {!showAllPassengers && passengers.length > 4 && (
                    <button
                      type="button"
                      onClick={() => setShowAllPassengers(true)}
                      className="text-xs font-semibold text-[var(--ds-primary)] hover:underline cursor-pointer"
                    >
                      +{passengers.length - 4} más
                    </button>
                  )}
                </>
              )}
            </section>
          )}

          {/* Bloque D (general): Forma de pago */}
          <section
            id="section-payment-method"
            aria-label="Forma de pago"
            className="scroll-mt-24 bg-[var(--ds-white)] rounded-2xl border border-[var(--ds-gray-200)] p-4 tablet:p-6 space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base tablet:text-lg font-bold text-[var(--ds-secondary)]">
                Forma de pago
              </h2>
              {paymentTransactions.length === 1 && (
                <span
                  className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold shrink-0 ${primaryStatusTone.bg} ${primaryStatusTone.text}`}
                >
                  <span className={`w-1.5 h-1.5 rounded-full ${primaryStatusTone.dot}`} aria-hidden="true" />
                  {primaryPayment.status}
                </span>
              )}
            </div>

            <div className="flex flex-col gap-4">
              {paymentTransactions.map((tx, txIdx) => {
                const txTone = getPaymentStatusTone(tx.status);
                const displayMethod = tx.method ?? 'Tarjeta';
                const hasAuthCode = Boolean(tx.authorizationCode?.trim());
                const showTopGridSecondCol =
                  Boolean(tx.installments && tx.installments > 0) ||
                  Boolean(tx.transactionDate) ||
                  paymentTransactions.length === 1;

                return (
                  <React.Fragment key={`${tx.concept ?? displayMethod}-${txIdx}`}>
                    {txIdx > 0 && (
                      <div className="border-t border-[var(--ds-gray-200)]" aria-hidden="true" />
                    )}

                    <div className="space-y-3">
                      {(paymentTransactions.length > 1 || tx.concept) && (
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs desk:text-sm font-semibold text-[var(--ds-secondary)]">
                            {tx.concept ?? `Transacción ${txIdx + 1}`}
                          </span>
                          <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold shrink-0 ${txTone.bg} ${txTone.text}`}
                          >
                            <span className={`w-1.5 h-1.5 rounded-full ${txTone.dot}`} aria-hidden="true" />
                            {tx.status}
                          </span>
                        </div>
                      )}

                      <dl className="flex flex-col gap-3 text-sm desk:text-base">
                        <div className="grid grid-cols-1 tablet:grid-cols-2 gap-3 tablet:gap-6">
                          <div className="space-y-1.5">
                            <dt className="text-xs desk:text-sm text-[#5A5A5A]">Método de pago</dt>
                            <dd className="flex flex-wrap items-center gap-2.5 font-medium text-[var(--ds-secondary)]">
                              {displayMethod === 'Tarjeta' && tx.cardBrand ? (
                                <CardBrandBadge brand={tx.cardBrand} />
                              ) : (
                                <span className="inline-flex items-center gap-2">
                                  {displayMethod === 'Efectivo' ? (
                                    <Banknote className="w-4 h-4 text-[var(--ds-primary)] shrink-0" aria-hidden="true" />
                                  ) : displayMethod === 'Tarjeta regalo' ? (
                                    <Gift className="w-4 h-4 text-[var(--ds-primary)] shrink-0" aria-hidden="true" />
                                  ) : displayMethod === 'Cotización' ? (
                                    <FileText className="w-4 h-4 text-[var(--ds-primary)] shrink-0" aria-hidden="true" />
                                  ) : (
                                    <CreditCard className="w-4 h-4 text-[var(--ds-primary)] shrink-0" aria-hidden="true" />
                                  )}
                                  <span>{displayMethod}</span>
                                </span>
                              )}
                              {tx.last4 && (
                                <span className="font-mono text-xs desk:text-sm font-semibold text-[var(--ds-secondary)] tabular-nums">
                                  •••• {tx.last4}
                                </span>
                              )}
                            </dd>
                          </div>

                          {showTopGridSecondCol && (
                            <>
                              <div className="tablet:hidden border-t border-[var(--ds-gray-200)]" aria-hidden="true" />
                              <div className="space-y-1.5">
                                <dt className="text-xs desk:text-sm text-[#5A5A5A]">
                                  {tx.installments && tx.installments > 0
                                    ? 'Cuotas'
                                    : tx.transactionDate
                                      ? 'Fecha de la transacción'
                                      : 'Estado de la transacción'}
                                </dt>
                                <dd className="font-medium text-[var(--ds-secondary)] tabular-nums">
                                  {tx.installments && tx.installments > 0
                                    ? `${tx.installments} ${tx.installments === 1 ? 'cuota' : 'cuotas'}`
                                    : tx.transactionDate ?? tx.status}
                                </dd>
                              </div>
                            </>
                          )}
                        </div>

                        {(tx.installments && tx.installments > 0 && tx.transactionDate) || hasAuthCode ? (
                          <>
                            <div className="border-t border-[var(--ds-gray-200)]" aria-hidden="true" />
                            <div className="grid grid-cols-1 tablet:grid-cols-2 gap-3 tablet:gap-6">
                              {tx.installments && tx.installments > 0 && tx.transactionDate && (
                                <div className="space-y-1">
                                  <dt className="text-xs desk:text-sm text-[#5A5A5A]">Fecha de la transacción</dt>
                                  <dd className="font-medium text-[var(--ds-secondary)] tabular-nums">
                                    {tx.transactionDate}
                                  </dd>
                                </div>
                              )}
                              {hasAuthCode && (
                                <div className="space-y-1">
                                  <dt className="text-xs desk:text-sm text-[#5A5A5A]">Autorización / CUS</dt>
                                  <dd className="font-mono text-xs desk:text-sm font-medium text-[var(--ds-secondary)] tabular-nums">
                                    {tx.authorizationCode}
                                  </dd>
                                </div>
                              )}
                            </div>
                          </>
                        ) : null}

                        {tx.reason && (
                          <>
                            <div className="border-t border-[var(--ds-gray-200)]" aria-hidden="true" />
                            <div className="space-y-1">
                              <dt className="text-xs desk:text-sm text-[#5A5A5A]">Motivo</dt>
                              <dd className="font-medium text-[var(--ds-secondary)] leading-relaxed">
                                {tx.reason}
                              </dd>
                            </div>
                          </>
                        )}

                        {tx.notes && (
                          <>
                            <div className="border-t border-[var(--ds-gray-200)]" aria-hidden="true" />
                            <div className="space-y-1">
                              <dt className="text-xs desk:text-sm text-[#5A5A5A]">Detalle</dt>
                              <dd className="text-xs desk:text-sm text-[#5A5A5A] leading-relaxed">
                                {tx.notes}
                              </dd>
                            </div>
                          </>
                        )}
                      </dl>

                      {tx.method === 'Cotización' && (
                        <div
                          role="note"
                          className="flex items-start gap-2.5 rounded-xl bg-[var(--ds-primary-50)] border border-[var(--ds-primary)]/15 px-4 py-3 text-xs desk:text-sm text-[var(--ds-secondary)] leading-relaxed"
                        >
                          <Info className="w-4 h-4 text-[var(--ds-primary)] shrink-0 mt-0.5" aria-hidden="true" />
                          <p>
                            Los precios, tarifas y condiciones de esta cotización están sujetos a disponibilidad al momento de confirmar la compra o emitir los servicios.
                          </p>
                        </div>
                      )}
                    </div>
                  </React.Fragment>
                );
              })}
            </div>
          </section>
        </div>

        {/* Columna lateral sticky (general para los 12 productos) */}
        <aside className="desk:sticky desk:top-24 space-y-5">
          <section
            aria-label="Resumen de pago"
            className="bg-[var(--ds-white)] rounded-2xl border border-[var(--ds-gray-200)] p-5 wide:p-6 space-y-5"
          >
            <h2 className="text-sm desk:text-base font-bold text-[#042A44]">
              Resumen de pago
            </h2>

            <div className="space-y-2.5 text-xs desk:text-sm">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#5A5A5A] min-w-0">Tarifa base</span>
                <span className="text-[#042A44] tabular-nums whitespace-nowrap shrink-0">{formatAmount(reservation.baseFare)}</span>
              </div>
              {reservation.airportTax > 0 && (
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#5A5A5A] min-w-0">{taxLabel}</span>
                  <span className="text-[#042A44] tabular-nums whitespace-nowrap shrink-0">{formatAmount(reservation.airportTax)}</span>
                </div>
              )}
              {reservation.otherTaxes > 0 && (
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#5A5A5A] min-w-0">
                    {reservation.airportTax > 0 ? 'Otros impuestos (IVA)' : 'Impuestos (IVA)'}
                  </span>
                  <span className="text-[#042A44] tabular-nums whitespace-nowrap shrink-0">{formatAmount(reservation.otherTaxes)}</span>
                </div>
              )}

              {adminFee > 0 && hasAdminBreakdown ? (
                <>
                  <div className="border-t border-gray-100 pt-2.5 flex items-center justify-between gap-2">
                    <span className="text-[#5A5A5A] min-w-0">Tarifa total (sin TA)</span>
                    <span className="font-medium text-[#042A44] tabular-nums whitespace-nowrap shrink-0">
                      {formatAmount(reservation.totalWithoutAdminFee)}
                    </span>
                  </div>
                  {reservation.adminFeeBase !== undefined && reservation.adminFeeBase > 0 && (
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[#5A5A5A] min-w-0">Tarifa administrativa</span>
                      <span className="text-[#042A44] tabular-nums whitespace-nowrap shrink-0">
                        {formatAmount(reservation.adminFeeBase)}
                      </span>
                    </div>
                  )}
                  {reservation.adminFeeTax !== undefined && reservation.adminFeeTax > 0 && (
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[#5A5A5A] min-w-0">IVA tarifa administrativa</span>
                      <span className="text-[#042A44] tabular-nums whitespace-nowrap shrink-0">
                        {formatAmount(reservation.adminFeeTax)}
                      </span>
                    </div>
                  )}
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#5A5A5A] min-w-0">Tarifa administrativa total</span>
                    <span className="font-medium text-[#042A44] tabular-nums whitespace-nowrap shrink-0">
                      {formatAmount(adminFee)}
                    </span>
                  </div>
                </>
              ) : (
                adminFee > 0 && (
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#5A5A5A] min-w-0">Tarifa administrativa</span>
                    <span className="text-[#042A44] tabular-nums whitespace-nowrap shrink-0">{formatAmount(adminFee)}</span>
                  </div>
                )
              )}

              <div className="border-t border-gray-200 pt-3.5 flex items-baseline justify-between gap-2 text-sm desk:text-base">
                <span className="font-semibold text-[#042A44] whitespace-nowrap">
                  {reservation.status === 'Cancelada' ? 'Total de la reserva' : 'Total pagado'}
                </span>
                <span className="text-base wide:text-lg font-bold text-[#005CB9] tabular-nums whitespace-nowrap shrink-0">
                  {formatAmount(reservation.totalFare)}
                </span>
              </div>
            </div>
          </section>

          <section
            aria-label="Soporte con un asesor"
            className="bg-[var(--ds-white)] rounded-2xl border border-[var(--ds-gray-200)] p-5 wide:p-6 space-y-3.5"
          >
            <div className="flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-xl bg-[var(--ds-primary-50)] text-[var(--ds-primary)] flex items-center justify-center shrink-0">
                <Headset className="w-4 h-4" aria-hidden="true" />
              </span>
              <h2 className="text-sm desk:text-base font-bold text-[#042A44]">
                ¿Necesita ayuda con su reserva?
              </h2>
            </div>
            <p className="text-sm desk:text-base text-[var(--ds-gray-800)] leading-relaxed">
              Para cambios, solicitudes de cancelación o requerimientos especiales, comuníquese con un asesor indicando su referencia{' '}
              <span className="font-medium text-[var(--ds-secondary)] text-sm desk:text-base tabular-nums">
                {refDisplay.primaryCode}
              </span>
              .
            </p>
            <div className="flex flex-col gap-2.5 no-print">
              {(displayStatus === 'Rechazada' || displayStatus === 'Pendiente') && (
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  className="w-full min-h-11 justify-center"
                  onClick={() =>
                    showToast(
                      displayStatus === 'Rechazada' ? 'Reintento de pago' : 'Completar pago',
                      `Estamos preparando la pasarela de pago para la reserva ${refDisplay.primaryCode}.`,
                      'info'
                    )
                  }
                >
                  {displayStatus === 'Rechazada' ? (
                    <RefreshCw className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <CreditCard className="w-4 h-4" aria-hidden="true" />
                  )}
                  <span>
                    {displayStatus === 'Rechazada' ? 'Reintentar pago' : 'Completar pago'}
                  </span>
                </Button>
              )}

              {(displayStatus === 'Confirmada' || displayStatus === 'Finalizada') && (
                <Button
                  type="button"
                  variant="stroke"
                  size="sm"
                  className="w-full min-h-11 justify-center"
                  onClick={() => {
                    showToast(
                      'Comprobante listo',
                      `Se abrió la vista de descarga/impresión para la reserva ${refDisplay.primaryCode}.`,
                      'info'
                    );
                    window.print();
                  }}
                >
                  <Download className="w-4 h-4" aria-hidden="true" />
                  <span>Descargar comprobante</span>
                </Button>
              )}

              <Button
                type="button"
                variant="secondary"
                size="sm"
                className="w-full min-h-11 justify-center"
                onClick={() =>
                  showToast(
                    'Atención al cliente Aviatur',
                    `Un asesor atenderá su solicitud para la reserva ${refDisplay.primaryCode}.`,
                    'info'
                  )
                }
              >
                <Headset className="w-4 h-4" aria-hidden="true" />
                <span>Contactar a un asesor</span>
              </Button>
              <Button
                type="button"
                variant="stroke"
                size="sm"
                className="w-full min-h-11 justify-center"
                onClick={() => window.print()}
              >
                <Printer className="w-4 h-4" aria-hidden="true" />
                <span>Imprimir resumen</span>
              </Button>
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
};
