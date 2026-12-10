import React from 'react';
import type { AirlineCode } from '../../types';

interface AirlineLogoProps {
  code: AirlineCode;
  compact?: boolean;
}

export const AirlineLogo: React.FC<AirlineLogoProps> = ({ code, compact = false }) => {
  switch (code) {
    case 'SATENA':
      return (
        <div className="inline-flex items-center gap-1.5 select-none">
          <svg className={compact ? 'w-5 h-3.5' : 'w-6 h-4'} viewBox="0 0 28 18" fill="none" aria-hidden="true">
            <path d="M2 14C6 6 14 2 26 4C18 6 12 10 9 15L2 14Z" fill="#FDB913" />
            <path d="M5 14C9 9 16 6 26 7C19 9 14 12 12 15L5 14Z" fill="#CE1126" />
          </svg>
          <span className={`font-extrabold italic tracking-tight text-[#003A70] ${compact ? 'text-[11px]' : 'text-xs'}`}>
            SATENA
          </span>
        </div>
      );
    case 'AVIANCA':
      return (
        <div className="inline-flex items-center gap-1 select-none">
          <span className={`font-bold tracking-tight text-[#DA291C] ${compact ? 'text-xs' : 'text-sm'}`}>
            avianca
          </span>
          <svg className="w-3.5 h-3.5" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path d="M2 12L10 3L14 5L6 13L2 12Z" fill="#DA291C" />
          </svg>
        </div>
      );
    case 'WINGO':
      return (
        <div className="inline-flex items-center gap-1 select-none">
          <span className={`font-extrabold tracking-tight text-[#5F259F] ${compact ? 'text-xs' : 'text-sm'}`}>
            wingo
          </span>
        </div>
      );
    case 'LATAM':
      return (
        <div className="inline-flex items-center gap-1.5 select-none">
          <svg className="w-4 h-4" viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <path d="M3 15L10 3L17 7L8 16L3 15Z" fill="#1B0088" />
            <path d="M8 16L17 7L14 15L8 16Z" fill="#ED1650" />
          </svg>
          <span className={`font-extrabold tracking-wider text-[#1B0088] ${compact ? 'text-[11px]' : 'text-xs'}`}>
            LATAM
          </span>
        </div>
      );
    case 'JETSMART':
      return (
        <div className="inline-flex items-center gap-1 select-none">
          <span className={`font-extrabold tracking-tight text-[#003366] ${compact ? 'text-[11px]' : 'text-xs'}`}>
            Jet<span className="text-[#E30613]">SMART</span>
          </span>
        </div>
      );
    case 'COPA':
      return (
        <div className="inline-flex items-center gap-1.5 select-none">
          <svg className="w-4 h-4" viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <circle cx="10" cy="10" r="8" fill="#00529B" />
            <path d="M5 10H15M10 5C12.5 7 12.5 13 10 15" stroke="#FFFFFF" strokeWidth="1.5" />
          </svg>
          <span className={`font-bold tracking-tight text-[#00529B] ${compact ? 'text-[11px]' : 'text-xs'}`}>
            CopaAirlines
          </span>
        </div>
      );
  }
};
