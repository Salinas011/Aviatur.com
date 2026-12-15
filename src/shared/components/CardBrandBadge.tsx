import React from 'react';
import type { CardBrand } from '@shared/types';

interface CardBrandBadgeProps {
  brand: CardBrand;
}

const brandTextColor = (brand: CardBrand) => {
  if (brand === 'MASTERCARD') return 'text-[#EB001B]';
  if (brand === 'AMEX' || brand === 'AMERICAN EXPRESS') return 'text-[#006FCF]';
  if (brand === 'DINERS CLUB') return 'text-[#004A97]';
  return 'text-[#1A1F71]';
};

/**
 * Emblema compacto de franquicia bancaria para cards de resumen y listado.
 */
export const CardBrandBadge: React.FC<CardBrandBadgeProps> = ({ brand }) => {
  if (brand === 'MASTERCARD') {
    return (
      <img
        src="/assets/payments/mastercard.svg"
        alt="Mastercard"
        className="h-5 w-auto max-w-[4.25rem] object-contain shrink-0"
      />
    );
  }

  if (brand === 'AMEX' || brand === 'AMERICAN EXPRESS') {
    return (
      <div className="flex items-center gap-1.5 min-w-0">
        <span
          className="w-5 h-3.5 rounded-[3px] bg-[#006FCF] text-white text-[8px] font-black tracking-tighter flex items-center justify-center shrink-0"
          aria-hidden="true"
        >
          AX
        </span>
        <span className={`text-xs font-extrabold tracking-tight whitespace-nowrap ${brandTextColor(brand)}`}>
          AMEX
        </span>
      </div>
    );
  }

  if (brand === 'DINERS CLUB') {
    return (
      <img
        src="/assets/payments/diners.svg"
        alt="Diners Club"
        className="h-5 w-auto max-w-[6rem] object-contain shrink-0"
      />
    );
  }

  return (
    <img
      src="/assets/payments/visa.svg"
      alt="Visa"
      className="h-3.5 w-auto max-w-[4rem] object-contain shrink-0"
    />
  );
};
