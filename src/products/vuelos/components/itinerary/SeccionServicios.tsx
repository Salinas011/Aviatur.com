import React from 'react';
import { CheckCircle2 } from 'lucide-react';

interface SeccionServiciosProps {
  fareName?: string;
  fareBenefits?: string[];
  isReturn?: boolean;
  label?: string;
}

/** Vuelos / Org / SeccionServicios (Figma 928:88803). */
export const SeccionServicios: React.FC<SeccionServiciosProps> = ({
  fareName,
  fareBenefits,
  isReturn = false,
  label = 'Tarifa vuelo:',
}) => {
  if (!fareName && (!fareBenefits || fareBenefits.length === 0)) return null;

  return (
    <div className="bg-[var(--ds-white)] border border-[var(--ds-gray-200)] rounded-2xl p-4 desk:p-6 space-y-4">
      <div className="flex flex-col tablet:flex-row tablet:items-center gap-1.5 tablet:gap-2">
        <span className="text-base font-bold text-[var(--ds-secondary)]">{label}</span>
        {fareName && (
          <span
            className={`inline-flex items-center px-2.5 py-0.5 rounded-[44px] text-base tablet:text-lg font-bold self-start tablet:self-auto ${isReturn
                ? 'bg-[var(--ds-success-50)] text-[var(--ds-success-800)]'
                : 'bg-[var(--ds-primary-50)] text-[var(--ds-primary)]'
              }`}
          >
            {fareName}
          </span>
        )}
      </div>

      {fareBenefits && fareBenefits.length > 0 && (
        <ul className="grid grid-cols-1 tablet:grid-cols-2 gap-x-4 gap-y-3 text-sm tablet:text-base text-[var(--ds-gray-800)]">
          {fareBenefits.map((benefit) => (
            <li key={benefit} className="flex items-start gap-1.5">
              <CheckCircle2
                className="w-5 h-5 text-[var(--ds-primary)] shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <span>{benefit}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
