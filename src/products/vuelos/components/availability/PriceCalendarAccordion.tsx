import React, { useMemo, useState } from 'react';
import { Calendar, ChevronDown, ChevronUp } from 'lucide-react';
import { formatCurrency } from '@shared/utils/currency';
import type { CurrencyCode } from '@shared/types';

interface PriceCalendarAccordionProps {
  currency: CurrencyCode;
  basePriceCOP: number;
  selectedDate: string;
  onSelectDate?: (date: string) => void;
}

const OFFSET_MULTIPLIERS = [
  { offset: -2, multiplier: 1.08 },
  { offset: -1, multiplier: 1.03 },
  { offset: 0, multiplier: 1.0 },
  { offset: 1, multiplier: 1.12 },
  { offset: 2, multiplier: 0.95 },
  { offset: 3, multiplier: 1.05 },
  { offset: 4, multiplier: 1.15 },
];

const SHORT_MONTHS = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];

function buildDateCells(selectedIso: string) {
  const base = selectedIso ? new Date(`${selectedIso}T12:00:00`) : new Date('2026-12-10T12:00:00');
  const safeBase = Number.isNaN(base.getTime()) ? new Date('2026-12-10T12:00:00') : base;

  return OFFSET_MULTIPLIERS.map(({ offset, multiplier }) => {
    const d = new Date(safeBase);
    d.setDate(safeBase.getDate() + offset);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return {
      offset,
      isoDate: `${yyyy}-${mm}-${dd}`,
      label: `${d.getDate()} ${SHORT_MONTHS[d.getMonth()]}`,
      multiplier,
    };
  });
}

export const PriceCalendarAccordion: React.FC<PriceCalendarAccordionProps> = ({
  currency,
  basePriceCOP,
  selectedDate,
  onSelectDate,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const dateCells = useMemo(() => buildDateCells(selectedDate), [selectedDate]);

  return (
    <div className="bg-white rounded-2xl border border-[#EBEBEB] overflow-hidden">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        className="w-full px-5 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[#F5F7F9]/60 transition-colors cursor-pointer"
      >
        <span className="inline-flex items-center gap-2.5 text-sm font-bold text-[#042A44]">
          <Calendar className="w-4 h-4 text-[#042A44]" aria-hidden="true" />
          <span>Compara precios y fechas</span>
        </span>
        {isOpen ? (
          <ChevronUp className="w-4 h-4 text-[#042A44]" aria-hidden="true" />
        ) : (
          <ChevronDown className="w-4 h-4 text-[#042A44]" aria-hidden="true" />
        )}
      </button>

      {isOpen && (
        <div className="px-5 pb-4 pt-2 border-t border-[#F0F0F0] animate-fade-in">
          <div className="grid grid-cols-3 sm:grid-cols-7 gap-2">
            {dateCells.map((item) => {
              const price = Math.round(basePriceCOP * item.multiplier);
              const isSelected = item.isoDate === selectedDate || item.offset === 0;
              const isCheapest = item.multiplier === 0.95;
              return (
                <button
                  key={item.isoDate}
                  type="button"
                  onClick={() => onSelectDate?.(item.isoDate)}
                  className={`rounded-xl p-2.5 text-center border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[#EBF4FD] border-[#005CB9] text-[#005CB9]'
                      : 'bg-white border-[#EBEBEB] hover:border-[#005CB9]/40 text-[#042A44]'
                  }`}
                >
                  <span className="block text-[11px] font-medium text-[#5A5A5A]">{item.label}</span>
                  <span className={`block text-xs font-bold mt-0.5 ${isCheapest ? 'text-[#008767]' : ''}`}>
                    {formatCurrency(price, currency)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
