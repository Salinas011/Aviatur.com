import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useApp } from '@aviatur/context/AppContext';
import type { Reservation, ReservationCategory } from '@shared/types';
import { formatCurrency } from '@shared/utils/currency';
import { EmptyState } from '@shared/components/EmptyState';
import { Button } from '@shared/components/Button';
import { ReservationDetailView } from './ReservationDetailView';
import { Tooltip } from '@shared/components/Tooltip';
import { Search, Copy, Check, Calendar, ChevronRight, ChevronDown, SlidersHorizontal, X } from 'lucide-react';
import {
  RESERVATION_CATEGORIES,
  getGiftCardDates,
  getReservationCategoryMeta,
  getReservationReferenceDisplay,
  getUpcomingTripCardData,
  isEffectiveUpcoming,
} from '@products/registry';

type DisplayStatus = 'Confirmada' | 'Pendiente' | 'Rechazada' | 'Finalizada';

const DISPLAY_STATUS_OPTIONS: DisplayStatus[] = [
  'Confirmada',
  'Pendiente',
  'Rechazada',
  'Finalizada',
];

function getReservationDisplayStatus(res: Reservation): DisplayStatus {
  const isPastCompleted = !isEffectiveUpcoming(res) && res.status === 'Aprobada';
  if (isPastCompleted) return 'Finalizada';
  if (res.status === 'Aprobada') return 'Confirmada';
  if (res.status === 'Cancelada' && res.reason?.toUpperCase().includes('RECHAZADA')) {
    return 'Rechazada';
  }
  return res.status === 'Pendiente' ? 'Pendiente' : 'Rechazada';
}

export const MisReservasView: React.FC = () => {
  const {
    reservations,
    selectedReservation,
    setSelectedReservation,
    navigateTo,
    currency,
    showToast,
  } = useApp();

  const [searchTerm, setSearchTerm] = useState('');
  const [timeTab, setTimeTab] = useState<'ALL' | 'UPCOMING' | 'PAST'>('ALL');
  const [selectedCategories, setSelectedCategories] = useState<ReservationCategory[]>([]);
  const [selectedStatuses, setSelectedStatuses] = useState<DisplayStatus[]>([]);
  const [isProductMenuOpen, setIsProductMenuOpen] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({});
  const productMenuRef = useRef<HTMLDivElement>(null);
  const mobileModalRef = useRef<HTMLDivElement>(null);

  const MAX_INITIAL_ITEMS = 5;

  useEffect(() => {
    if (!isProductMenuOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        (productMenuRef.current && productMenuRef.current.contains(target)) ||
        (mobileModalRef.current && mobileModalRef.current.contains(target))
      ) {
        return;
      }
      setIsProductMenuOpen(false);
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsProductMenuOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isProductMenuOpen]);

  const toggleCategory = (cat: ReservationCategory) => {
    setSelectedCategories((prev) =>
      prev.includes(cat) ? prev.filter((item) => item !== cat) : [...prev, cat]
    );
  };

  const toggleStatus = (status: DisplayStatus) => {
    setSelectedStatuses((prev) =>
      prev.includes(status) ? prev.filter((item) => item !== status) : [...prev, status]
    );
  };

  const activeFiltersCount = selectedCategories.length + selectedStatuses.length;

  const clearAllFilters = () => {
    setSelectedCategories([]);
    setSelectedStatuses([]);
  };

  const toggleGroupExpanded = (groupKey: string) => {
    setExpandedGroups((prev) => ({ ...prev, [groupKey]: !prev[groupKey] }));
  };

  const handleCopyRef = (id: string, refCode: string) => {
    navigator.clipboard?.writeText(refCode);
    setCopiedId(id);
    showToast('Código copiado', `Referencia ${refCode} copiada al portapapeles.`, 'info');
    setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800);
  };

  const baseFiltered = reservations.filter((res) => {
    if (selectedCategories.length > 0 && !selectedCategories.includes(res.category)) return false;
    if (
      selectedStatuses.length > 0 &&
      !selectedStatuses.includes(getReservationDisplayStatus(res))
    ) {
      return false;
    }
    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      const matchesVoucher = res.assistanceVouchers?.some((v) =>
        v.voucherNumber.toLowerCase().includes(q)
      );
      return (
        res.reference.toLowerCase().includes(q) ||
        res.description.toLowerCase().includes(q) ||
        res.routeTitle.toLowerCase().includes(q) ||
        Boolean(matchesVoucher)
      );
    }
    return true;
  });

  const upcomingCount = baseFiltered.filter(isEffectiveUpcoming).length;
  const pastCount = baseFiltered.length - upcomingCount;

  const filtered = baseFiltered.filter((res) => {
    if (timeTab === 'UPCOMING' && !isEffectiveUpcoming(res)) return false;
    if (timeTab === 'PAST' && isEffectiveUpcoming(res)) return false;
    return true;
  });

  const grouped = filtered.reduce<Record<string, Reservation[]>>((acc, res) => {
    const groupKey =
      !isEffectiveUpcoming(res) && res.monthGroup === 'Próximos viajes'
        ? 'Historial'
        : res.monthGroup;
    if (!acc[groupKey]) acc[groupKey] = [];
    acc[groupKey].push(res);
    return acc;
  }, {});

  const monthGroups = Object.keys(grouped);

  if (selectedReservation) {
    return (
      <ReservationDetailView
        reservation={selectedReservation}
        onBack={() => setSelectedReservation(null)}
      />
    );
  }

  const renderFilterSections = (isMobileModal: boolean) => (
    <div className={isMobileModal ? 'space-y-4' : 'space-y-3'}>
      {/* Sección Estado */}
      <div className={isMobileModal ? 'space-y-2.5' : 'px-3.5 space-y-2'}>
        <p className="text-xs font-semibold text-[#042A44]">Estado</p>
        <div className={`flex flex-wrap ${isMobileModal ? 'gap-2' : 'gap-1.5'}`}>
          {DISPLAY_STATUS_OPTIONS.map((st) => {
            const active = selectedStatuses.includes(st);
            return (
              <button
                key={st}
                type="button"
                aria-pressed={active}
                onClick={() => toggleStatus(st)}
                className={`rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                  isMobileModal ? 'min-h-11 px-3.5 py-2' : 'px-2.5 py-1.5'
                } ${
                  active
                    ? 'bg-[var(--ds-primary-50)] border-[#005CB9] text-[#005CB9] font-semibold'
                    : 'bg-white border-gray-200 text-[#042A44] hover:bg-[#F4F6F8]'
                }`}
              >
                {st}
              </button>
            );
          })}
        </div>
      </div>

      <div className="border-t border-gray-100" />

      {/* Sección Producto */}
      <div className="space-y-1">
        <p className={`text-xs font-semibold text-[#042A44] ${isMobileModal ? '' : 'px-3.5'}`}>
          Producto
        </p>
        <div className={`py-0.5 ${isMobileModal ? '' : 'max-h-56 overflow-y-auto'}`}>
          {RESERVATION_CATEGORIES.map((cat) => {
            const { Icon: CatIcon, filterLabel } = getReservationCategoryMeta(cat);
            const checked = selectedCategories.includes(cat);
            return (
              <button
                key={cat}
                type="button"
                aria-pressed={checked}
                onClick={() => toggleCategory(cat)}
                className={`w-full flex items-center text-left text-sm hover:bg-[#F4F6F8] transition-colors cursor-pointer ${
                  isMobileModal
                    ? 'min-h-11 px-2 py-2.5 gap-3 rounded-xl'
                    : 'px-3.5 py-2 gap-2.5'
                }`}
              >
                <span
                  className={`w-4 h-4 rounded flex items-center justify-center border shrink-0 transition-colors ${checked
                    ? 'bg-[#005CB9] border-[#005CB9] text-white'
                    : 'bg-white border-gray-300'
                    }`}
                >
                  {checked && <Check className="w-3 h-3" aria-hidden="true" />}
                </span>
                <CatIcon className="w-4 h-4 text-[#005CB9] shrink-0" aria-hidden="true" />
                <span className="text-[#042A44] truncate">{filterLabel}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header + Unified Horizontal Toolbar */}
      <div>
        <div className="mb-5">
          <h1 className="text-lg tablet:text-xl desk:text-2xl font-bold text-[#042A44]">
            Reservas realizadas
          </h1>
          <p className="text-sm desk:text-base text-[#5A5A5A] mt-1">
            Consulte sus viajes próximos y el historial de reservas.
          </p>
        </div>

        <div className="flex flex-col desk:flex-row desk:flex-wrap desk:items-center desk:justify-between gap-3">
          {/* Left: Quick Time Switch (Pill style) */}
          <div className="inline-flex items-center gap-1 p-1 rounded-full bg-white border border-[#EBEBEB] self-start shrink-0 max-w-full overflow-x-auto no-scrollbar">
            {[
              { id: 'ALL' as const, label: `Todas (${baseFiltered.length})` },
              { id: 'UPCOMING' as const, label: `Próximos viajes (${upcomingCount})` },
              { id: 'PAST' as const, label: `Historial (${pastCount})` },
            ].map((tab) => {
              const active = timeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setTimeTab(tab.id)}
                  className={`px-3.5 py-2 rounded-full text-xs whitespace-nowrap shrink-0 transition-colors cursor-pointer ${active
                    ? 'bg-[var(--ds-primary-50)] text-[var(--ds-primary)] font-semibold'
                    : 'text-[var(--ds-secondary)] hover:bg-[var(--ds-surface)] font-medium'
                    }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Right: Unified 44px Search + Product Select */}
          <div className="flex flex-col tablet:flex-row items-stretch tablet:items-center gap-2.5 w-full desk:w-auto min-w-0">
            <div className="relative flex-1 tablet:w-64">
              <Search
                className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                inputMode="search"
                aria-label="Buscar reserva por referencia o destino"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Buscar referencia o destino..."
                className="w-full h-11 pl-9 pr-3 bg-white border border-[#D1D5DB] rounded-xl text-sm text-[#042A44] placeholder:text-[#64748B] focus:border-[#005CB9] focus:outline-none transition-colors"
              />
            </div>

            <div ref={productMenuRef} className="relative tablet:w-auto">
              <button
                type="button"
                aria-haspopup="dialog"
                aria-expanded={isProductMenuOpen}
                aria-label="Filtrar reservas por estado o producto"
                onClick={() => setIsProductMenuOpen((prev) => !prev)}
                className={`w-full tablet:w-auto h-11 px-3.5 bg-white border rounded-xl text-sm text-[#042A44] flex items-center justify-between gap-2.5 transition-colors cursor-pointer ${
                  isProductMenuOpen || activeFiltersCount > 0
                    ? 'border-[#005CB9]'
                    : 'border-[#D1D5DB] hover:border-[#005CB9]/60'
                }`}
              >
                <span className="inline-flex items-center gap-2 font-medium">
                  <SlidersHorizontal className="w-4 h-4 text-[#005CB9] shrink-0" aria-hidden="true" />
                  <span>Filtros</span>
                  {activeFiltersCount > 0 && (
                    <span className="inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded-full bg-[#005CB9] text-white text-[11px] font-semibold tabular-nums">
                      {activeFiltersCount}
                    </span>
                  )}
                </span>
                <ChevronDown
                  className={`w-4 h-4 text-[#64748B] shrink-0 transition-transform ${isProductMenuOpen ? 'rotate-180' : ''}`}
                  aria-hidden="true"
                />
              </button>

              {isProductMenuOpen && (
                <>
                  {/* Popover en Desk (951px+) */}
                  <div
                    role="dialog"
                    aria-label="Filtros de reservas"
                    className="hidden desk:block absolute right-0 mt-1.5 w-72 max-h-[calc(100dvh-14rem)] overflow-y-auto bg-white rounded-2xl border border-gray-200/90 shadow-[0_10px_28px_rgba(4,42,68,0.12)] z-30 py-3 animate-scale-in origin-top-right space-y-3"
                  >
                    <div className="px-3.5 flex items-center justify-between gap-2">
                      <span className="text-xs font-bold uppercase tracking-wide text-[#5A5A5A]">
                        Filtrar por
                      </span>
                      {activeFiltersCount > 0 && (
                        <button
                          type="button"
                          onClick={clearAllFilters}
                          className="text-xs font-semibold text-[#005CB9] hover:underline cursor-pointer"
                        >
                          Limpiar ({activeFiltersCount})
                        </button>
                      )}
                    </div>
                    {renderFilterSections(false)}
                  </div>

                  {/* Modal en Phone (bottom sheet) y Tablet (centrado), portado sobre Header y barra inferior */}
                  {createPortal(
                    <div
                      onClick={() => setIsProductMenuOpen(false)}
                      role="dialog"
                      aria-modal="true"
                      aria-label="Filtros de reservas"
                      className="desk:hidden fixed inset-0 z-[60] flex items-end tablet:items-center justify-center overflow-y-auto pt-16 pb-0 tablet:pb-8 px-0 tablet:px-4 bg-black/50 backdrop-blur-[2px] animate-fade-in"
                    >
                      <div
                        ref={mobileModalRef}
                        onClick={(e) => e.stopPropagation()}
                        className="bg-white rounded-t-3xl rounded-b-none tablet:rounded-3xl w-full max-w-none tablet:max-w-[480px] p-7 shadow-2xl relative mt-auto tablet:my-auto animate-sheet-up tablet:animate-scale-in"
                      >
                        <button
                          type="button"
                          onClick={() => setIsProductMenuOpen(false)}
                          aria-label="Cerrar filtros"
                          className="absolute -top-14 tablet:-top-12 right-4 tablet:right-0 w-10 h-10 rounded-full bg-white shadow-lg flex items-center justify-center text-[#042A44] hover:bg-gray-50 transition-colors cursor-pointer"
                        >
                          <X className="w-5 h-5" aria-hidden="true" />
                        </button>

                        <h2 className="mb-5 text-2xl font-bold text-[#042A44] text-center">
                          Filtrar por
                        </h2>

                        <div className="max-h-[52dvh] overflow-y-auto pr-1 -mr-1">
                          {renderFilterSections(true)}
                        </div>

                        <div className="mt-6 flex items-center gap-3">
                          {activeFiltersCount > 0 && (
                            <Button
                              type="button"
                              variant="secondary"
                              size="lg"
                              onClick={clearAllFilters}
                              className="shrink-0"
                            >
                              Limpiar ({activeFiltersCount})
                            </Button>
                          )}
                          <Button
                            type="button"
                            variant="primary"
                            size="lg"
                            fullWidth
                            onClick={() => setIsProductMenuOpen(false)}
                          >
                            Ver resultados ({filtered.length})
                          </Button>
                        </div>
                      </div>
                    </div>,
                    document.body
                  )}
                </>
              )}
            </div>
          </div>
        </div>

        {/* Barra siempre visible de filtros activos + acción Limpiar */}
        {activeFiltersCount > 0 && (
          <div className="mt-3 flex flex-wrap items-center gap-2">
            {selectedStatuses.map((st) => (
              <button
                key={`chip-status-${st}`}
                type="button"
                onClick={() => toggleStatus(st)}
                aria-label={`Quitar filtro ${st}`}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[var(--ds-primary-50)] border border-[#005CB9]/30 text-[#005CB9] text-xs font-medium hover:bg-[#DCEBFA] transition-colors cursor-pointer"
              >
                <span>{st}</span>
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            ))}
            {selectedCategories.map((cat) => {
              const { filterLabel } = getReservationCategoryMeta(cat);
              return (
                <button
                  key={`chip-cat-${cat}`}
                  type="button"
                  onClick={() => toggleCategory(cat)}
                  aria-label={`Quitar filtro ${filterLabel}`}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[var(--ds-primary-50)] border border-[#005CB9]/30 text-[#005CB9] text-xs font-medium hover:bg-[#DCEBFA] transition-colors cursor-pointer"
                >
                  <span>{filterLabel}</span>
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              );
            })}
            <Button type="button" variant="ghost" size="xs" onClick={clearAllFilters}>
              Limpiar filtros
            </Button>
          </div>
        )}
      </div>

      {/* Empty State (Figma 688:92133) */}
      {filtered.length === 0 ? (
        reservations.length === 0 ? (
          <EmptyState
            variant="reservas"
            title="Sin viajes reservados todavía"
            description="Empiece a planear su próxima aventura reservando en Aviatur.com."
            actionLabel="Descubra su próximo destino"
            onAction={() => navigateTo('home')}
            actionVariant="primary"
          />
        ) : (
          <EmptyState
            variant="reservas"
            title="No se encontraron reservas"
            description="Intente cambiar el término de búsqueda o limpiar los filtros aplicados."
            actionLabel="Limpiar filtros"
            onAction={() => {
              setSearchTerm('');
              setTimeTab('ALL');
              setSelectedCategories([]);
              setSelectedStatuses([]);
            }}
            actionVariant="secondary"
          />
        )
      ) : (
        monthGroups.map((month) => {
          const groupItems = grouped[month];
          const hasOverflow = groupItems.length > MAX_INITIAL_ITEMS;
          const isGroupExpanded = Boolean(expandedGroups[month]);
          const visibleItems =
            hasOverflow && !isGroupExpanded
              ? groupItems.slice(0, MAX_INITIAL_ITEMS)
              : groupItems;
          const remainingCount = groupItems.length - MAX_INITIAL_ITEMS;

          return (
            <section key={month} className="space-y-4">
              {timeTab === 'ALL' && (
                <h2 className="text-sm font-bold text-[#042A44] pb-2 border-b border-gray-200/70">
                  {month}{' '}
                  <span className="text-[#475569] font-normal">({groupItems.length})</span>
                </h2>
              )}

              <div className="flex flex-col gap-3.5">
                {visibleItems.map((res) => {
                  const cardData = getUpcomingTripCardData(res);
                  const { Icon: CategoryIcon } = getReservationCategoryMeta(res.category);
                  const refDisplay = getReservationReferenceDisplay(res);
                  const giftCardDates =
                    res.category === 'Tarjeta regalo' ? getGiftCardDates(res) : null;
                  const isPastCompleted = !isEffectiveUpcoming(res) && res.status === 'Aprobada';
                  const isRejected =
                    res.status === 'Cancelada' && res.reason?.toUpperCase().includes('RECHAZADA');
                  const statusLabel = isPastCompleted
                    ? 'Finalizada'
                    : res.status === 'Aprobada'
                      ? 'Confirmada'
                      : isRejected
                        ? 'Rechazada'
                        : res.status;
                  const statusClassName = isPastCompleted
                    ? 'bg-[var(--ds-gray-100)] text-[var(--ds-gray-800)]'
                    : res.status === 'Aprobada'
                      ? 'bg-[var(--ds-success-50)] text-[var(--ds-success-800)]'
                      : res.status === 'Pendiente'
                        ? 'bg-amber-50 text-amber-900'
                        : 'bg-rose-50 text-[#AC1D1D]';
                  const isPendingAction = res.status === 'Pendiente';

                  return (
                    <div
                      key={res.id}
                      role="button"
                      tabIndex={0}
                      aria-label={`Ver detalles de ${cardData.headline}, referencia ${refDisplay.copyValue}`}
                      onClick={() => setSelectedReservation(res)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setSelectedReservation(res);
                        }
                      }}
                      className={`group bg-[var(--ds-white)] rounded-2xl border transition-all duration-200 p-4 flex flex-col tablet:flex-row tablet:items-center justify-between gap-3 tablet:gap-6 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ds-primary)] ${isPendingAction
                        ? 'border-amber-300/80 hover:border-amber-400'
                        : 'border-[var(--ds-gray-200)] hover:border-[var(--ds-primary)]/40'
                        }`}
                    >
                      {/* Left: Category Icon Badge + Main Info */}
                      <div className="flex flex-col tablet:flex-row tablet:items-center gap-2.5 tablet:gap-4 min-w-0 flex-1">
                        {/* Mobile top row: Icon + Category + Status; tablet+ unwraps via tablet:contents */}
                        <div className="flex items-center justify-between gap-2.5 tablet:contents">
                          <div className="flex items-center gap-2.5 tablet:block min-w-0">
                            <div className="w-9 h-9 tablet:w-12 tablet:h-12 rounded-xl bg-[var(--ds-primary-50)] text-[var(--ds-primary)] transition-colors flex items-center justify-center shrink-0">
                              <CategoryIcon className="w-[18px] h-[18px] tablet:w-6 tablet:h-6" aria-hidden="true" />
                            </div>
                            <span className="tablet:hidden text-xs font-semibold text-[var(--ds-primary)] truncate">
                              {cardData.categoryLabel}
                            </span>
                          </div>
                          <span
                            className={`tablet:hidden px-2.5 py-0.5 rounded-md text-xs font-semibold shrink-0 ${statusClassName}`}
                          >
                            {statusLabel}
                          </span>
                        </div>

                        <div className="min-w-0 flex-1 space-y-1">
                          <span className="hidden tablet:block text-xs font-semibold text-[var(--ds-primary)] truncate">
                            {cardData.categoryLabel}
                          </span>

                          <p
                            className="text-sm desk:text-base font-bold text-[var(--ds-secondary)] leading-snug line-clamp-2"
                            title={cardData.headline}
                          >
                            {cardData.headline}
                          </p>

                          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs tablet:text-sm text-[#475569]">
                            {giftCardDates ? (
                              <>
                                <span className="inline-flex items-center gap-1.5 tabular-nums">
                                  <Calendar className="w-3.5 h-3.5 text-[var(--ds-primary)] shrink-0" aria-hidden="true" />
                                  <span>Emitida: {giftCardDates.issueDate}</span>
                                </span>
                                <span className="text-gray-300" aria-hidden="true">·</span>
                                <span className="tabular-nums">Orden {refDisplay.primaryCode}</span>
                                <span className="text-gray-300" aria-hidden="true">·</span>
                                <span className="tabular-nums font-medium text-[var(--ds-secondary)]">
                                  Válida hasta: {giftCardDates.validUntil}
                                </span>
                              </>
                            ) : (
                              <>
                                <span className="inline-flex items-center gap-1.5 tabular-nums">
                                  <Calendar className="w-3.5 h-3.5 text-[var(--ds-primary)] shrink-0" aria-hidden="true" />
                                  <span>{cardData.dateRange}</span>
                                </span>
                                {res.assignedPassengers && res.assignedPassengers.length > 0 && (
                                  <>
                                    <span className="text-gray-300" aria-hidden="true">·</span>
                                    <span>
                                      {res.assignedPassengers.length}{' '}
                                      {res.assignedPassengers.length === 1 ? 'viajero' : 'viajeros'}
                                    </span>
                                  </>
                                )}
                              </>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Right / Mobile Footer: Reference + Status (tablet+) + Price & Chevron */}
                      <div className="flex flex-row tablet:flex-col items-center tablet:items-end justify-between gap-2.5 min-w-0 max-w-full shrink-0 pt-2.5 tablet:pt-0 border-t tablet:border-t-0 border-gray-100">
                        <div className="flex tablet:hidden items-center gap-1.5 min-w-0 max-w-full text-xs font-medium text-[#475569] tabular-nums">
                          <span className="truncate">{refDisplay.primaryCode}</span>
                          {refDisplay.badgeText && (
                            <span className="px-1.5 py-0.5 rounded bg-[var(--ds-primary-50)] text-[var(--ds-primary)] text-[11px] font-semibold shrink-0">
                              {refDisplay.badgeText}
                            </span>
                          )}
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleCopyRef(res.id, refDisplay.copyValue);
                            }}
                            title="Copiar código de referencia"
                            aria-label={`Copiar referencia ${refDisplay.copyValue}`}
                            className="inline-flex items-center justify-center w-7 h-7 rounded-md text-[var(--ds-primary)] hover:bg-[var(--ds-primary-50)] transition-colors shrink-0 cursor-pointer"
                          >
                            {copiedId === res.id ? (
                              <Check className="w-3.5 h-3.5 text-[var(--ds-success-600)]" aria-hidden="true" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                            )}
                          </button>
                        </div>

                        <div className="hidden tablet:flex flex-col items-end gap-1 min-w-0 max-w-full">
                          <span
                            className={`inline-block px-2.5 py-0.5 rounded-md text-xs font-semibold ${statusClassName}`}
                          >
                            {statusLabel}
                          </span>
                          <div className="inline-flex items-center gap-1.5 max-w-full text-xs font-medium text-[#475569] tabular-nums">
                            <span className="truncate">{refDisplay.primaryCode}</span>
                            {refDisplay.badgeText && (
                              <span className="px-1.5 py-0.5 rounded bg-[var(--ds-primary-50)] text-[var(--ds-primary)] text-[11px] font-semibold shrink-0">
                                {refDisplay.badgeText}
                              </span>
                            )}
                            <Tooltip label={copiedId === res.id ? '¡Copiado!' : 'Copiar referencia'} align="end">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleCopyRef(res.id, refDisplay.copyValue);
                                }}
                                aria-label={`Copiar referencia ${refDisplay.copyValue}`}
                                className="inline-flex items-center justify-center w-6 h-6 rounded-md text-[var(--ds-primary)] hover:bg-[var(--ds-primary-50)] transition-colors shrink-0 cursor-pointer"
                              >
                                {copiedId === res.id ? (
                                  <Check className="w-3.5 h-3.5 text-[var(--ds-success-600)]" aria-hidden="true" />
                                ) : (
                                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                                )}
                              </button>
                            </Tooltip>
                          </div>
                        </div>

                        <div className="flex items-center justify-end gap-1.5 shrink-0">
                          <span className="text-base tablet:text-sm desk:text-base font-bold text-[var(--ds-primary)] tablet:text-[var(--ds-secondary)] tabular-nums whitespace-nowrap">
                            {formatCurrency(res.totalFare, currency)}
                          </span>
                          <ChevronRight
                            className="w-4 h-4 text-[var(--ds-primary)] tablet:text-[#64748B] group-hover:text-[var(--ds-primary)] group-hover:translate-x-0.5 transition-all shrink-0"
                            aria-hidden="true"
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {hasOverflow && (
                <div className="flex justify-center pt-1">
                  <button
                    type="button"
                    aria-expanded={isGroupExpanded}
                    onClick={() => toggleGroupExpanded(month)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[var(--ds-white)] border border-[var(--ds-primary)]/30 hover:border-[var(--ds-primary)] hover:bg-[var(--ds-primary-50)] text-xs tablet:text-sm desk:text-base font-semibold text-[var(--ds-primary)] shadow-[0_1px_6px_rgba(4,42,68,0.05)] transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ds-primary)]"
                  >
                    <span>
                      {isGroupExpanded
                        ? 'Ver menos'
                        : month === 'Próximos viajes'
                          ? `Ver más próximos viajes (${remainingCount} más)`
                          : `Ver más (${remainingCount} más)`}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 shrink-0 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${isGroupExpanded ? 'rotate-180' : ''
                        }`}
                      aria-hidden="true"
                    />
                  </button>
                </div>
              )}
            </section>
          );
        })
      )}
    </div>
  );
};
