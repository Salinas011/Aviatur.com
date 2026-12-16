import React, { useMemo, useRef, useState } from 'react';
import { useApp } from '@aviatur/context/AppContext';
import { Button } from '@shared/components/Button';
import { FundamentalsIcon } from '@shared/components/FundamentalsIcon';
import { formatCurrency } from '@shared/utils/currency';

export type FareTier = 'cheap' | 'mid' | 'expensive';

export interface TravelDateRangePickerProps {
  mode: 'range' | 'single';
  startDate: string;
  endDate: string;
  minDate?: string;
  routeSeed?: string;
  showFareTiers?: boolean;
  startLabel?: string;
  endLabel?: string;
  isMobileViewport?: boolean;
  onChange: (nextStart: string, nextEnd: string) => void;
  onApply: () => void;
  onSwitchToOneWay?: () => void;
  onSwitchToRoundTrip?: () => void;
}

const MONTH_NAMES_FULL = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre',
];

const MONTH_NAMES_SHORT = [
  'Ene',
  'Feb',
  'Mar',
  'Abr',
  'May',
  'Jun',
  'Jul',
  'Ago',
  'Sep',
  'Oct',
  'Nov',
  'Dic',
];

const WEEKDAYS_MIN = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];

interface MonthDescriptor {
  year: number;
  month: number;
  key: string;
  label: string;
}

const INTERNATIONAL_HINTS = [
  'madrid',
  'mad',
  'miami',
  'mia',
  'nueva york',
  'jfk',
  'ewr',
  'cancun',
  'cun',
  'mexico',
  'mex',
  'panama',
  'pty',
  'punta cana',
  'puj',
  'buenos aires',
  'eze',
  'lima',
  'lim',
  'santiago',
  'scl',
  'quito',
  'uio',
  'sao paulo',
  'gru',
  'paris',
  'cdg',
  'londres',
  'lhr',
  'toronto',
  'yyz',
  'roma',
  'fco',
  'francfort',
  'fra',
];

function toIsoDate(year: number, monthZero: number, day: number): string {
  return `${year}-${String(monthZero + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

function getTodayIso(): string {
  const now = new Date();
  return toIsoDate(now.getFullYear(), now.getMonth(), now.getDate());
}

function parseIsoParts(iso: string): { year: number; month: number; day: number } | null {
  const m = iso.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return null;
  return { year: Number(m[1]), month: Number(m[2]) - 1, day: Number(m[3]) };
}

function addDaysToIso(iso: string, delta: number): string {
  const parts = parseIsoParts(iso);
  if (!parts) return iso;
  const d = new Date(parts.year, parts.month, parts.day + delta);
  return toIsoDate(d.getFullYear(), d.getMonth(), d.getDate());
}

function formatCompactChip(iso: string): string {
  const parts = parseIsoParts(iso);
  if (!parts) return 'Seleccionar';
  return `${parts.day} ${MONTH_NAMES_SHORT[parts.month]}. ${String(parts.year).slice(2)}`;
}

function formatAriaDate(iso: string): string {
  const parts = parseIsoParts(iso);
  if (!parts) return iso;
  return `${parts.day} de ${MONTH_NAMES_FULL[parts.month].toLowerCase()} de ${parts.year}`;
}

function getDayFareEstimate(
  iso: string,
  routeSeed: string
): { tier: FareTier; amountCOP: number; tierLabel: string } {
  const parts = parseIsoParts(iso);
  if (!parts) return { tier: 'mid', amountCOP: 389900, tierLabel: 'Tarifa media' };

  const d = new Date(parts.year, parts.month, parts.day);
  const dow = d.getDay();
  const normSeed = routeSeed.toLowerCase();
  const isInternational = INTERNATIONAL_HINTS.some((hint) => normSeed.includes(hint));

  let hash = 0;
  const combined = `${normSeed}|${iso}`;
  for (let i = 0; i < combined.length; i += 1) {
    hash = (hash * 31 + combined.charCodeAt(i)) % 997;
  }

  const m = parts.month + 1;
  const day = parts.day;
  const isPeakSeason =
    (m === 6 && day >= 14) ||
    (m === 7 && day <= 16) ||
    (m === 12 && day >= 12) ||
    (m === 1 && day <= 12) ||
    (m === 10 && day >= 5 && day <= 13);

  let score = 0;
  if (dow === 2 || dow === 3) score -= 2;
  else if (dow === 1 || dow === 6) score -= 1;
  else if (dow === 5 || dow === 0) score += 2;

  if (isPeakSeason) score += 2;
  if (hash % 5 === 0) score -= 1;
  if (hash % 7 === 0) score += 1;

  const tier: FareTier = score <= -1 ? 'cheap' : score >= 2 ? 'expensive' : 'mid';
  const base = isInternational ? 2150000 : 289900;
  const multiplier = tier === 'cheap' ? 0.86 : tier === 'mid' ? 1.15 : 1.54;
  const jitter = ((hash % 9) - 4) * (isInternational ? 35000 : 8500);
  const raw = Math.round((base * multiplier + jitter) / 100) * 100;

  return {
    tier,
    amountCOP: Math.max(isInternational ? 1450000 : 189900, raw),
    tierLabel:
      tier === 'cheap'
        ? 'Más barato'
        : tier === 'mid'
          ? 'Tarifa media'
          : 'Más caro',
  };
}

function buildYearHorizon(startYear: number, startMonthZero: number, count = 12): MonthDescriptor[] {
  const list: MonthDescriptor[] = [];
  for (let i = 0; i < count; i += 1) {
    const d = new Date(startYear, startMonthZero + i, 1);
    const year = d.getFullYear();
    const month = d.getMonth();
    list.push({
      year,
      month,
      key: `${year}-${String(month + 1).padStart(2, '0')}`,
      label: `${MONTH_NAMES_FULL[month]} ${year}`,
    });
  }
  return list;
}

export const TravelDateRangePicker: React.FC<TravelDateRangePickerProps> = ({
  mode,
  startDate,
  endDate,
  minDate,
  routeSeed = 'bog-ctg',
  showFareTiers = false,
  startLabel = 'Ida',
  endLabel = 'Regreso',
  isMobileViewport = false,
  onChange,
  onApply,
}) => {
  const { currency } = useApp();
  const gridContainerRef = useRef<HTMLDivElement>(null);

  const todayIso = useMemo(() => getTodayIso(), []);
  const effectiveMinDate = minDate || todayIso;

  const monthsHorizon = useMemo(() => {
    const baseParts = parseIsoParts(effectiveMinDate) ?? parseIsoParts(todayIso)!;
    return buildYearHorizon(baseParts.year, baseParts.month, 12);
  }, [effectiveMinDate, todayIso]);

  const maxBaseMonthIdx = isMobileViewport
    ? Math.max(0, monthsHorizon.length - 1)
    : Math.max(0, monthsHorizon.length - 2);

  const initialMonthIndex = useMemo(() => {
    const anchorIso = startDate || todayIso;
    const anchorParts = parseIsoParts(anchorIso);
    if (!anchorParts) return 0;
    const foundIdx = monthsHorizon.findIndex(
      (m) => m.year === anchorParts.year && m.month === anchorParts.month
    );
    return foundIdx >= 0 ? Math.min(foundIdx, maxBaseMonthIdx) : 0;
  }, [monthsHorizon, startDate, todayIso, maxBaseMonthIdx]);

  const [baseMonthIdx, setBaseMonthIdx] = useState(initialMonthIndex);
  const [selectingTarget, setSelectingTarget] = useState<'start' | 'end'>(
    startDate && !endDate && mode === 'range' ? 'end' : 'start'
  );
  const [hoveredIso, setHoveredIso] = useState<string | null>(null);

  const clampedBaseIdx = Math.min(baseMonthIdx, maxBaseMonthIdx);
  const canGoPrev = clampedBaseIdx > 0;
  const canGoNext = clampedBaseIdx < maxBaseMonthIdx;

  const visibleMonths = useMemo(() => {
    const first = monthsHorizon[clampedBaseIdx];
    if (isMobileViewport) return [first];
    const second = monthsHorizon[Math.min(clampedBaseIdx + 1, monthsHorizon.length - 1)];
    return first.key === second.key ? [first] : [first, second];
  }, [isMobileViewport, monthsHorizon, clampedBaseIdx]);

  const handleSelectDay = (iso: string) => {
    if (iso < effectiveMinDate) return;

    if (mode === 'single') {
      onChange(iso, '');
      setHoveredIso(null);
      return;
    }

    if (selectingTarget === 'start' || !startDate || iso < startDate) {
      onChange(iso, '');
      setSelectingTarget('end');
      return;
    }

    onChange(startDate, iso);
    setSelectingTarget('start');
    setHoveredIso(null);
  };

  const handleGridKeyDown = (e: React.KeyboardEvent, currentIso: string) => {
    let delta = 0;
    if (e.key === 'ArrowRight') delta = 1;
    else if (e.key === 'ArrowLeft') delta = -1;
    else if (e.key === 'ArrowDown') delta = 7;
    else if (e.key === 'ArrowUp') delta = -7;
    else return;

    e.preventDefault();
    const targetIso = addDaysToIso(currentIso, delta);
    if (targetIso < effectiveMinDate) return;

    const targetParts = parseIsoParts(targetIso);
    if (targetParts && !isMobileViewport) {
      const targetMonthIdx = monthsHorizon.findIndex(
        (m) => m.year === targetParts.year && m.month === targetParts.month
      );
      if (targetMonthIdx !== -1) {
        if (targetMonthIdx < baseMonthIdx) {
          setBaseMonthIdx(targetMonthIdx);
        } else if (targetMonthIdx > baseMonthIdx + 1) {
          setBaseMonthIdx(Math.min(targetMonthIdx - 1, monthsHorizon.length - 2));
        }
      }
    }

    window.requestAnimationFrame(() => {
      const btn = gridContainerRef.current?.querySelector<HTMLButtonElement>(
        `button[data-iso="${targetIso}"]`
      );
      btn?.focus();
    });
  };

  const previewEnd =
    mode === 'range' && selectingTarget === 'end' && startDate && hoveredIso && hoveredIso >= startDate
      ? hoveredIso
      : endDate;

  const renderMonth = (desc: MonthDescriptor) => {
    const firstDayOfMonth = new Date(desc.year, desc.month, 1);
    const daysInMonth = new Date(desc.year, desc.month + 1, 0).getDate();
    const leadingEmpty = (firstDayOfMonth.getDay() + 6) % 7;

    const cells: (number | null)[] = [
      ...Array.from({ length: leadingEmpty }, () => null),
      ...Array.from({ length: daysInMonth }, (_, idx) => idx + 1),
    ];

    return (
      <div key={desc.key} data-month-key={desc.key} className="space-y-2 scroll-mt-3">
        <div className="flex items-center justify-center h-11 tablet:h-9 px-11 tablet:px-9">
          <h3 className="text-sm font-bold text-[var(--ds-secondary)] tracking-tight py-0.5">
            {desc.label}
          </h3>
        </div>

        <div className="grid grid-cols-7 text-center" aria-hidden="true">
          {WEEKDAYS_MIN.map((dayName, idx) => (
            <span
              key={`${desc.key}-${dayName}-${idx}`}
              className="text-xs font-medium text-[var(--ds-gray-600)] py-1"
            >
              {dayName}
            </span>
          ))}
        </div>

        <div role="grid" aria-label={desc.label} className="grid grid-cols-7 gap-y-0.5">
          {cells.map((dayNum, idx) => {
            if (dayNum === null) {
              return <div key={`empty-${desc.key}-${idx}`} className="min-h-[2.75rem]" aria-hidden="true" />;
            }

            const iso = toIsoDate(desc.year, desc.month, dayNum);
            const isToday = iso === todayIso;
            const isDisabled = iso < effectiveMinDate;
            const isStart = Boolean(startDate) && iso === startDate;
            const isEnd = mode === 'range' && Boolean(endDate) && iso === endDate;
            const isSelected = isStart || isEnd;
            const isInRange =
              mode === 'range' &&
              Boolean(startDate && previewEnd) &&
              iso > startDate &&
              iso < previewEnd;

            const fare = showFareTiers && !isDisabled ? getDayFareEstimate(iso, routeSeed) : null;

            const dotClass = isSelected
              ? 'bg-white/90'
              : fare?.tier === 'cheap'
                ? 'bg-[var(--ds-success-600)]'
                : fare?.tier === 'expensive'
                  ? 'bg-[var(--ds-warning)]'
                  : 'bg-[var(--ds-gray-300)]';

            const ariaParts = [formatAriaDate(iso)];
            if (isToday) ariaParts.push('Hoy');
            if (isStart) ariaParts.push(mode === 'range' ? `${startLabel} seleccionada` : 'Fecha seleccionada');
            if (isEnd) ariaParts.push(`${endLabel} seleccionada`);
            if (fare) {
              ariaParts.push(`${fare.tierLabel}, desde ${formatCurrency(fare.amountCOP, currency)}`);
            }

            return (
              <div
                key={iso}
                className={`relative flex items-center justify-center ${
                  isInRange ? 'bg-[var(--ds-primary-50)]' : ''
                } ${
                  isStart && previewEnd && previewEnd > startDate
                    ? 'bg-gradient-to-r from-transparent via-[var(--ds-primary-50)] to-[var(--ds-primary-50)] rounded-l-full'
                    : ''
                } ${
                  isEnd && startDate && endDate > startDate
                    ? 'bg-gradient-to-l from-transparent via-[var(--ds-primary-50)] to-[var(--ds-primary-50)] rounded-r-full'
                    : ''
                }`}
              >
                <button
                  type="button"
                  data-iso={iso}
                  disabled={isDisabled}
                  aria-disabled={isDisabled}
                  aria-current={isToday ? 'date' : undefined}
                  aria-pressed={isSelected}
                  aria-label={ariaParts.join(', ')}
                  title={isToday ? 'Hoy' : undefined}
                  onMouseEnter={() => {
                    if (!isDisabled) setHoveredIso(iso);
                  }}
                  onMouseLeave={() => setHoveredIso(null)}
                  onFocus={() => {
                    if (!isDisabled) setHoveredIso(iso);
                  }}
                  onKeyDown={(e) => handleGridKeyDown(e, iso)}
                  onClick={() => handleSelectDay(iso)}
                  className={`relative w-11 h-11 tablet:w-9 tablet:h-9 aspect-square shrink-0 rounded-full flex flex-col items-center justify-center gap-0.5 transition-all duration-150 focus-visible:outline-2 focus-visible:outline-[var(--ds-primary)] focus-visible:outline-offset-1 ${
                    isDisabled
                      ? 'text-[var(--ds-gray-400)] cursor-not-allowed'
                      : isSelected
                        ? 'bg-[var(--ds-primary)] text-white font-bold shadow-xs cursor-pointer'
                        : isToday
                          ? 'border-[1.5px] border-[var(--ds-primary)] text-[var(--ds-primary)] font-bold hover:bg-[var(--ds-primary-25)] cursor-pointer'
                          : isInRange
                            ? 'text-[var(--ds-primary)] font-semibold hover:bg-[var(--ds-primary-100)]/60 cursor-pointer'
                            : 'text-[var(--ds-secondary)] font-medium hover:bg-[var(--ds-surface)] cursor-pointer'
                  }`}
                >
                  <span className="text-sm leading-none avia-tabular">{dayNum}</span>
                  {!isDisabled && showFareTiers ? (
                    <span aria-hidden="true" className={`w-1.5 h-1.5 rounded-full ${dotClass}`} />
                  ) : (
                    isToday &&
                    !isSelected && (
                      <span
                        aria-hidden="true"
                        className="w-2.5 h-[2px] rounded-full bg-[var(--ds-primary)]"
                      />
                    )
                  )}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="flex-1 flex flex-col gap-3">
      {/* Mobile Header Controls: Ida / Regreso Summary Cards */}
      {isMobileViewport && (
        <div className="pb-3 border-b border-[var(--ds-gray-200)] shrink-0">
          <div className={`grid gap-2 ${mode === 'range' ? 'grid-cols-2' : 'grid-cols-1'}`}>
            <button
              type="button"
              onClick={() => setSelectingTarget('start')}
              className={`px-3 py-2 min-h-[3.25rem] rounded-[var(--ds-radius-8)] border bg-[var(--ds-white)] flex items-center gap-2 text-left transition-colors cursor-pointer ${
                selectingTarget === 'start'
                  ? 'border-[var(--ds-primary)] ring-1 ring-[var(--ds-primary)]/20'
                  : 'border-[var(--color-avia-border)]'
              }`}
            >
              <FundamentalsIcon
                name="calendar_month"
                className={`w-4 h-4 shrink-0 ${
                  selectingTarget === 'start' ? 'text-[var(--ds-primary)]' : 'text-[var(--ds-gray-700)]'
                }`}
              />
              <div className="min-w-0">
                <span className="block text-xs text-[var(--ds-gray-700)] leading-[1.3]">
                  {startLabel}
                </span>
                <span className="block text-sm font-semibold text-[var(--ds-secondary)] avia-tabular truncate">
                  {formatCompactChip(startDate)}
                </span>
              </div>
            </button>

            {mode === 'range' && (
              <button
                type="button"
                onClick={() => setSelectingTarget('end')}
                className={`px-3 py-2 min-h-[3.25rem] rounded-[var(--ds-radius-8)] border bg-[var(--ds-white)] flex items-center gap-2 text-left transition-colors cursor-pointer ${
                  selectingTarget === 'end'
                    ? 'border-[var(--ds-primary)] ring-1 ring-[var(--ds-primary)]/20'
                    : 'border-[var(--color-avia-border)]'
                }`}
              >
                <FundamentalsIcon
                  name="calendar_month"
                  className={`w-4 h-4 shrink-0 ${
                    selectingTarget === 'end' ? 'text-[var(--ds-primary)]' : 'text-[var(--ds-gray-700)]'
                  }`}
                />
                <div className="min-w-0">
                  <span className="block text-xs text-[var(--ds-gray-700)] leading-[1.3]">
                    {endLabel}
                  </span>
                  <span className="block text-sm font-semibold text-[var(--ds-secondary)] avia-tabular truncate">
                    {endDate ? formatCompactChip(endDate) : 'Elija fecha'}
                  </span>
                </div>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Calendar Body: Paginated with chevrons on all viewports (1 month on Mobile, 2 months on Tablet+) */}
      <div className="relative flex-1">
        <button
          type="button"
          onClick={() => canGoPrev && setBaseMonthIdx((prev) => Math.max(0, prev - 1))}
          disabled={!canGoPrev}
          aria-label="Mes anterior"
          className="absolute left-0 top-0 z-10 w-11 h-11 tablet:w-9 tablet:h-9 rounded-full flex items-center justify-center text-[var(--ds-secondary)] hover:bg-[var(--ds-surface)] hover:text-[var(--ds-primary)] disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
        >
          <FundamentalsIcon name="chevron_left" className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={() =>
            canGoNext && setBaseMonthIdx((prev) => Math.min(maxBaseMonthIdx, prev + 1))
          }
          disabled={!canGoNext}
          aria-label="Mes siguiente"
          className="absolute right-0 top-0 z-10 w-11 h-11 tablet:w-9 tablet:h-9 rounded-full flex items-center justify-center text-[var(--ds-secondary)] hover:bg-[var(--ds-surface)] hover:text-[var(--ds-primary)] disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
        >
          <FundamentalsIcon name="chevron_right" className="w-4 h-4" />
        </button>

        <div
          key={baseMonthIdx}
          ref={gridContainerRef}
          className="grid grid-cols-1 tablet:grid-cols-2 gap-6 pb-2 tablet:pb-0 animate-fade-in"
        >
          {visibleMonths.map((desc) => renderMonth(desc))}
        </div>
      </div>

      {/* Minimalist Footer: Sticky bottom on Mobile, clean compact footer on Tablet/Desk */}
      <div className="sticky bottom-0 bg-[var(--ds-white)] pt-3 pb-4 -mx-5 px-5 tablet:static tablet:mx-0 tablet:px-0 tablet:pb-0 tablet:pt-2.5 border-t border-[var(--ds-gray-200)] flex flex-col tablet:flex-row tablet:items-center justify-between gap-2.5 mt-auto">
        {showFareTiers && (
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[var(--ds-gray-800)] min-w-0">
            <span className="font-medium text-[var(--ds-secondary)]">Tarifa estimada:</span>
            <span className="inline-flex items-center gap-1.5">
              <span aria-hidden="true" className="w-2 h-2 rounded-full bg-[var(--ds-success-600)]" />
              <span>Económica</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span aria-hidden="true" className="w-2 h-2 rounded-full bg-[var(--ds-gray-400)]" />
              <span>Media</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span aria-hidden="true" className="w-2 h-2 rounded-full bg-[var(--ds-warning)]" />
              <span>Alta</span>
            </span>
          </div>
        )}

        {mode === 'range' && startDate && endDate && (() => {
          const [sy, sm, sd] = startDate.split('-').map(Number);
          const [ey, em, ed] = endDate.split('-').map(Number);
          const nights = Math.max(
            0,
            Math.round((Date.UTC(ey, em - 1, ed) - Date.UTC(sy, sm - 1, sd)) / 86400000)
          );
          if (nights <= 0) return null;
          const days = nights + 1;
          return (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[var(--ds-primary-25)] text-[var(--ds-primary)] text-xs font-semibold avia-tabular w-fit">
              <FundamentalsIcon name="calendar_month" className="w-3.5 h-3.5 shrink-0" />
              <span>
                {days} {days === 1 ? 'día' : 'días'} · {nights} {nights === 1 ? 'noche' : 'noches'}
              </span>
            </span>
          );
        })()}

        <div className="grid grid-cols-2 gap-2.5 w-full tablet:w-auto tablet:flex tablet:items-center tablet:justify-end shrink-0 ml-auto">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            disabled={!startDate && !endDate}
            onClick={() => {
              onChange('', '');
              setSelectingTarget('start');
              setHoveredIso(null);
            }}
            className="w-full tablet:w-auto px-5"
          >
            Limpiar
          </Button>
          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={() => {
              if (mode === 'range' && startDate && !endDate) {
                onChange(startDate, addDaysToIso(startDate, 3));
              }
              onApply();
            }}
            className="w-full tablet:w-auto px-6"
          >
            Aplicar
          </Button>
        </div>
      </div>
    </div>
  );
};
