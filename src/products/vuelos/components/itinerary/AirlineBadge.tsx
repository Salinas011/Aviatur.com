import React from 'react';

const AIRLINE_LOGOS: Array<{ match: string; src: string }> = [
  { match: 'avianca', src: '/airlines/avianca.svg' },
  { match: 'latam', src: '/airlines/latam.svg' },
  { match: 'iberia', src: '/airlines/iberia.svg' },
  { match: 'copa', src: '/airlines/copa.svg' },
  { match: 'united', src: '/airlines/united.svg' },
  { match: 'air france', src: '/airlines/air-france.svg' },
  { match: 'american', src: '/airlines/american.svg' },
];

const getAirlineLogoSrc = (airline: string): string | null => {
  const lower = airline.toLowerCase();
  return AIRLINE_LOGOS.find((item) => lower.includes(item.match))?.src ?? null;
};

/** Átomo (Vuelos): Logo o nombre de aerolínea operadora. */
export const AirlineBadge: React.FC<{ airline: string }> = ({ airline }) => {
  const logoSrc = getAirlineLogoSrc(airline);
  if (!logoSrc) {
    return <strong className="font-semibold text-[#042A44]">{airline}</strong>;
  }
  return (
    <span className="inline-flex items-center gap-1.5 align-middle">
      <img
        src={logoSrc}
        alt={airline}
        className="h-7 tablet:h-9 w-auto max-w-[140px] object-contain shrink-0"
        loading="lazy"
      />
      <span className="sr-only">{airline}</span>
    </span>
  );
};
