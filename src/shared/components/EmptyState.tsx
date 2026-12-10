import React from 'react';
import { Button } from './Button';

export type EmptyStateVariant = 'reservas' | 'tarjetas' | 'pasajeros' | 'facturacion';

interface EmptyStateProps {
  variant: EmptyStateVariant;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  actionVariant?: 'primary' | 'secondary';
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  variant,
  title,
  description,
  actionLabel,
  onAction,
  actionVariant = 'primary',
}) => {
  return (
    <div className="bg-white rounded-2xl border border-[#EBEBEB] px-6 py-10 tablet:py-12 text-center flex flex-col items-center justify-center">
      {/* Figma 688:92133 Travel Illustration adapted per module */}
      <div className="mb-5 select-none" aria-hidden="true">
        <svg
          width="220"
          height="104"
          viewBox="0 0 220 104"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="mx-auto"
        >
          {/* Dashed flight curve */}
          <path
            d="M22 62C42 48 64 52 72 68C79 81 61 88 57 75C53 60 76 44 106 44C142 44 156 84 184 78C199 75 204 62 200 48"
            stroke="#94A3B8"
            strokeWidth="1.5"
            strokeDasharray="4 4"
            strokeLinecap="round"
          />

          {/* Left Location Pin */}
          <path
            d="M20 42C16.134 42 13 45.134 13 49C13 54.25 20 61 20 61C20 61 27 54.25 27 49C27 45.134 23.866 42 20 42ZM20 51.5C18.619 51.5 17.5 50.381 17.5 49C17.5 47.619 18.619 46.5 20 46.5C21.381 46.5 22.5 47.619 22.5 49C22.5 50.381 21.381 51.5 20 51.5Z"
            fill="#042A44"
          />

          {/* Right Airplane */}
          <path
            d="M201 34L198.5 41.5L193 40L192 42L196.5 45L195 50L197.5 50.5L200.5 46L205.5 47.5L206.5 45.5L201.5 42.5L203 34.5L201 34Z"
            fill="#042A44"
          />

          {/* Center Module Graphic */}
          {variant === 'reservas' && (
            <g>
              {/* Large Suitcase */}
              <path d="M98 18H112V24H98V18Z" stroke="#042A44" strokeWidth="2.5" strokeLinejoin="round" />
              <rect x="88" y="24" width="32" height="52" rx="5" fill="#005CB9" stroke="#042A44" strokeWidth="1.5" />
              <line x1="96" y1="32" x2="96" y2="68" stroke="#042A44" strokeWidth="1.5" strokeLinecap="round" />
              <line x1="104" y1="32" x2="104" y2="68" stroke="#042A44" strokeWidth="1.5" strokeLinecap="round" />
              <line x1="112" y1="32" x2="112" y2="68" stroke="#042A44" strokeWidth="1.5" strokeLinecap="round" />
              <circle cx="94" cy="79" r="2.5" fill="#042A44" />
              <circle cx="114" cy="79" r="2.5" fill="#042A44" />
              {/* Small Carry-on */}
              <path d="M123 36H132V42H123V36Z" stroke="#042A44" strokeWidth="2" strokeLinejoin="round" />
              <rect x="115" y="42" width="24" height="36" rx="4" fill="#1D75D0" stroke="#042A44" strokeWidth="1.5" />
              <line x1="122" y1="48" x2="122" y2="72" stroke="#042A44" strokeWidth="1.3" strokeLinecap="round" />
              <line x1="132" y1="48" x2="132" y2="72" stroke="#042A44" strokeWidth="1.3" strokeLinecap="round" />
              <circle cx="120" cy="80.5" r="2" fill="#042A44" />
              <circle cx="134" cy="80.5" r="2" fill="#042A44" />
            </g>
          )}

          {variant === 'tarjetas' && (
            <g>
              {/* Back Card */}
              <rect x="82" y="28" width="58" height="38" rx="6" fill="#EBF4FD" stroke="#042A44" strokeWidth="1.5" />
              {/* Front Card */}
              <rect x="90" y="36" width="60" height="40" rx="6" fill="#005CB9" stroke="#042A44" strokeWidth="1.5" />
              <rect x="97" y="45" width="12" height="9" rx="2" fill="#93C5FD" />
              <line x1="97" y1="64" x2="125" y2="64" stroke="#EBF4FD" strokeWidth="2.5" strokeLinecap="round" />
              <line x1="131" y1="64" x2="142" y2="64" stroke="#EBF4FD" strokeWidth="2.5" strokeLinecap="round" />
            </g>
          )}

          {variant === 'pasajeros' && (
            <g>
              {/* Passport Book */}
              <rect x="92" y="24" width="38" height="52" rx="5" fill="#005CB9" stroke="#042A44" strokeWidth="1.5" />
              <circle cx="111" cy="44" r="9" stroke="#EBF4FD" strokeWidth="1.6" />
              <ellipse cx="111" cy="44" rx="4" ry="9" stroke="#EBF4FD" strokeWidth="1.2" />
              <line x1="102" y1="44" x2="120" y2="44" stroke="#EBF4FD" strokeWidth="1.2" />
              <line x1="102" y1="62" x2="120" y2="62" stroke="#EBF4FD" strokeWidth="2" strokeLinecap="round" />
              {/* Boarding Pass */}
              <rect x="118" y="34" width="22" height="38" rx="4" fill="#EBF4FD" stroke="#042A44" strokeWidth="1.5" />
              <line x1="123" y1="44" x2="135" y2="44" stroke="#042A44" strokeWidth="1.8" strokeLinecap="round" />
              <line x1="123" y1="51" x2="132" y2="51" stroke="#005CB9" strokeWidth="1.5" strokeLinecap="round" />
            </g>
          )}

          {variant === 'facturacion' && (
            <g>
              {/* Invoice Sheet */}
              <rect x="90" y="22" width="44" height="56" rx="5" fill="#005CB9" stroke="#042A44" strokeWidth="1.5" />
              <rect x="97" y="30" width="16" height="6" rx="2" fill="#EBF4FD" />
              <line x1="97" y1="44" x2="127" y2="44" stroke="#EBF4FD" strokeWidth="2" strokeLinecap="round" />
              <line x1="97" y1="52" x2="122" y2="52" stroke="#93C5FD" strokeWidth="2" strokeLinecap="round" />
              <line x1="97" y1="60" x2="117" y2="60" stroke="#93C5FD" strokeWidth="2" strokeLinecap="round" />
              <circle cx="130" cy="66" r="9" fill="#EBF4FD" stroke="#042A44" strokeWidth="1.5" />
              <path d="M126 66L129 69L134.5 63.5" stroke="#008767" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </g>
          )}
        </svg>
      </div>

      <h2 className="text-base font-bold text-[#042A44]">{title}</h2>
      <p className="text-xs tablet:text-sm text-[#5A5A5A] mt-1.5 max-w-md leading-relaxed">
        {description}
      </p>

      {actionLabel && onAction && (
        <div className="mt-5">
          <Button variant={actionVariant} size="sm" onClick={onAction}>
            {actionLabel}
          </Button>
        </div>
      )}
    </div>
  );
};
