import React from 'react';
import type { AirlineCode } from '../../types';

export type PartnerAirlineCode =
  | AirlineCode
  | 'IBERIA'
  | 'AIR_EUROPA'
  | 'AMERICAN'
  | 'UNITED'
  | 'AIR_FRANCE'
  | 'KLM'
  | 'DELTA'
  | 'AEROMEXICO';

interface AirlineAssetConfig {
  src: string;
  alt: string;
}

const AIRLINE_ASSETS: Record<PartnerAirlineCode, AirlineAssetConfig> = {
  AVIANCA: { src: '/airlines/avianca.svg', alt: 'Avianca' },
  LATAM: { src: '/airlines/latam.svg', alt: 'LATAM Airlines' },
  COPA: { src: '/airlines/copa.svg', alt: 'Copa Airlines' },
  SATENA: { src: '/airlines/satena.svg', alt: 'SATENA' },
  WINGO: { src: '/airlines/wingo.png', alt: 'Wingo' },
  JETSMART: { src: '/airlines/jetsmart.png', alt: 'JetSMART' },
  IBERIA: { src: '/airlines/iberia.svg', alt: 'Iberia' },
  AIR_EUROPA: { src: '/airlines/air_europa.png', alt: 'Air Europa' },
  AMERICAN: { src: '/airlines/american.svg', alt: 'American Airlines' },
  UNITED: { src: '/airlines/united.svg', alt: 'United Airlines' },
  AIR_FRANCE: { src: '/airlines/air-france.svg', alt: 'Air France' },
  KLM: { src: '/airlines/klm.png', alt: 'KLM' },
  DELTA: { src: '/airlines/delta.png', alt: 'Delta Air Lines' },
  AEROMEXICO: { src: '/airlines/aeromexico.png', alt: 'Aeroméxico' },
};

interface AirlineLogoProps {
  code: AirlineCode;
  compact?: boolean;
}

export const PartnerAirlineLogo: React.FC<{
  code: PartnerAirlineCode;
  compact?: boolean;
  className?: string;
}> = ({ code, compact = false, className = '' }) => {
  const asset = AIRLINE_ASSETS[code];

  return (
    <span className={`inline-flex items-center select-none shrink-0 ${className}`}>
      <img
        src={asset.src}
        alt={asset.alt}
        loading="lazy"
        style={{ height: compact ? '1.125rem' : '1.5rem', width: 'auto' }}
      />
    </span>
  );
};

export const AirlineLogo: React.FC<AirlineLogoProps> = ({ code, compact = false }) => {
  return <PartnerAirlineLogo code={code} compact={compact} />;
};
