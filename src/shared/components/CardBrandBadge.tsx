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
      <div className="flex items-center gap-2 min-w-0">
        <span className="inline-flex items-center shrink-0" aria-hidden="true">
          <span className="w-4 h-4 rounded-full bg-[#EB001B]" />
          <span className="w-4 h-4 rounded-full bg-[#F79E1B] -ml-1.5 opacity-90" />
        </span>
        <span className="text-sm font-bold tracking-tight text-[#042A44] truncate">
          Mastercard
        </span>
      </div>
    );
  }

  if (brand === 'AMEX' || brand === 'AMERICAN EXPRESS') {
    return (
      <div className="flex items-center gap-2 min-w-0">
        <span
          className="w-6 h-4 rounded-[3px] bg-[#006FCF] text-white text-[8px] font-black tracking-tighter flex items-center justify-center shrink-0"
          aria-hidden="true"
        >
          AX
        </span>
        <span className={`text-sm font-extrabold tracking-tight truncate ${brandTextColor(brand)}`}>
          {brand}
        </span>
      </div>
    );
  }

  if (brand === 'DINERS CLUB') {
    return (
      <div className="flex items-center gap-2 min-w-0">
        <span
          className="w-4 h-4 rounded-full border-2 border-[#004A97] flex items-center justify-center shrink-0"
          aria-hidden="true"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-[#004A97]" />
        </span>
        <span className={`text-sm font-extrabold tracking-tight truncate ${brandTextColor(brand)}`}>
          {brand}
        </span>
      </div>
    );
  }

  return (
    <span className="text-base font-black italic tracking-tight text-[#1A1F71] truncate">
      {brand}
    </span>
  );
};
