import React from 'react';
import { Check, CheckCircle2, ConciergeBell, Users } from 'lucide-react';

export interface HotelStepsProps {
  currentStep: 1 | 2 | 3;
}

export const HotelSteps: React.FC<HotelStepsProps> = ({ currentStep }) => {
  const steps = [
    {
      num: 1 as const,
      label: 'Selección hotel',
      Icon: ConciergeBell,
    },
    {
      num: 2 as const,
      label: 'Datos Huéspedes',
      Icon: Users,
    },
    {
      num: 3 as const,
      label: 'Confirmación reserva',
      Icon: CheckCircle2,
    },
  ];

  return (
    <div className="border-t border-[var(--ds-gray-200)] bg-[var(--ds-white)]">
      <nav
        aria-label="Progreso de reserva"
        className="max-w-[1440px] mx-auto px-4 sm:px-8 py-2.5 flex items-center justify-between gap-2 sm:gap-4 text-xs sm:text-sm"
      >
        {steps.map((step, idx) => {
          const isActive = step.num === currentStep;
          const isCompleted = step.num < currentStep;
          const StepIcon = step.Icon;

          return (
            <React.Fragment key={step.num}>
              <div
                className={`flex items-center gap-2 shrink-0 ${
                  isActive
                    ? 'text-[var(--ds-primary)] font-semibold'
                    : isCompleted
                      ? 'text-[var(--ds-success-600)] font-medium'
                      : 'text-[var(--ds-gray-700)]'
                }`}
              >
                <span
                  className={`w-6 h-6 rounded-full flex items-center justify-center text-xs ${
                    isActive
                      ? 'bg-[var(--ds-primary-50)] border border-[var(--ds-primary)] font-bold'
                      : isCompleted
                        ? 'bg-[var(--ds-success-50)] border border-[var(--ds-success-600)] font-bold'
                        : 'bg-[var(--ds-surface)] border border-[#D9D9D9] font-medium'
                  }`}
                >
                  {isCompleted ? (
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  ) : (
                    step.num
                  )}
                </span>
                <span className={isActive ? 'inline' : 'hidden sm:inline'}>
                  {step.label}
                </span>
                <StepIcon
                  className={`w-4 h-4 ${isActive ? 'inline' : 'hidden sm:inline'}`}
                  aria-hidden="true"
                />
              </div>

              {idx < steps.length - 1 && (
                <div className="flex-1 min-w-[24px] border-t border-dashed border-[#D9D9D9]" />
              )}
            </React.Fragment>
          );
        })}
      </nav>
    </div>
  );
};
