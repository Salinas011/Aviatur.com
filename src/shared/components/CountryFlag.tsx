import React from 'react';

export type FlagCode =
  | 'CO'
  | 'US'
  | 'ES'
  | 'MX'
  | 'PA'
  | 'DO'
  | 'AR'
  | 'BR'
  | 'PE'
  | 'CL'
  | 'EC'
  | 'FR'
  | 'GB'
  | 'CA'
  | 'DE'
  | 'IT'
  | 'EU';

export interface CountryFlagProps {
  code: FlagCode;
  size?: 'sm' | 'md';
  label?: string;
  className?: string;
}

const SIZE_CLASSES: Record<'sm' | 'md', string> = {
  sm: 'w-4 h-3',
  md: 'w-5 h-[15px]',
};

/**
 * Renders country flags sourced from Figma Fundamentals (node 11923:2480).
 */
export const CountryFlag: React.FC<CountryFlagProps> = ({
  code,
  size = 'md',
  label,
  className = '',
}) => {
  const src = `/assets/flags/${code.toLowerCase()}.svg`;

  return (
    <img
      src={src}
      alt={label ?? ''}
      aria-hidden={label ? undefined : true}
      width={size === 'sm' ? 16 : 20}
      height={size === 'sm' ? 12 : 15}
      loading="lazy"
      decoding="async"
      className={`${SIZE_CLASSES[size]} rounded-[2px] border border-[var(--ds-gray-200)] object-cover shrink-0 inline-block ${className}`}
    />
  );
};
