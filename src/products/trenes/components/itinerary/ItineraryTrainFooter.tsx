import React from 'react';

interface ItineraryTrainFooterProps {
  operator: string;
  trainNumber: string;
  serviceCode?: string;
  cabinClass?: string;
}

/** Molécula (Trenes · Figma 977:68789): Divisor centrado de operador + tren + badge de clase. */
export const ItineraryTrainFooter: React.FC<ItineraryTrainFooterProps> = ({
  operator,
  trainNumber,
  serviceCode,
  cabinClass,
}) => (
  <div className="space-y-2.5 pt-1">
    <div className="flex items-center gap-2">
      <div className="flex-1 h-px bg-[var(--ds-gray-200)]" aria-hidden="true" />
      <span className="text-xs tablet:text-sm font-medium text-[var(--ds-gray-800)] truncate">
        · Operado por {operator}
      </span>
      <div className="flex-1 h-px bg-[var(--ds-gray-200)]" aria-hidden="true" />
    </div>

    <div className="flex flex-col items-center justify-center gap-1.5 text-center">
      <div className="flex flex-wrap items-center justify-center gap-1.5 text-xs tablet:text-sm">
        <span className="font-medium text-[var(--ds-secondary)]">{trainNumber}</span>
        {serviceCode && (
          <span className="text-[var(--ds-gray-800)] tabular-nums">{serviceCode}</span>
        )}
      </div>
      {cabinClass && (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-[24px] bg-[var(--ds-primary-50)] text-xs tablet:text-sm font-medium text-[var(--ds-primary)]">
          {cabinClass}
        </span>
      )}
    </div>
  </div>
);
