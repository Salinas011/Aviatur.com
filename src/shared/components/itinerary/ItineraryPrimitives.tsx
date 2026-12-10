import React from 'react';
import { Clock, Info, PlaneLanding, PlaneTakeoff, TrainFront } from 'lucide-react';

interface DirectionBadgeProps {
  label: string;
  originCode?: string;
  destCode?: string;
  isReturn?: boolean;
  transport?: 'flight' | 'train';
}

/** Átomo compartido: Cabecera simple de dirección del trayecto (Vuelos / Trenes). */
export const DirectionBadge: React.FC<DirectionBadgeProps> = ({
  label,
  isReturn = false,
  transport = 'flight',
}) => {
  const Icon =
    transport === 'train' ? TrainFront : isReturn ? PlaneLanding : PlaneTakeoff;
  return (
    <span className="inline-flex items-center gap-2 text-sm tablet:text-base font-semibold text-[var(--ds-secondary)]">
      <Icon className="w-[18px] h-[18px] text-[var(--ds-secondary)] shrink-0" aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
};

interface DurationTagProps {
  text: string;
  compact?: boolean;
}

/** Átomo compartido (Tag): Tag de duración y escalas (#F0F0F0, rounded-lg). */
export const DurationTag: React.FC<DurationTagProps> = ({ text }) => (
  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[var(--ds-gray-100)] text-xs tablet:text-sm font-semibold text-[#2F2F2F] whitespace-nowrap">
    <Clock className="w-4 h-4 text-[#2F2F2F] shrink-0" aria-hidden="true" />
    <span>{text}</span>
  </span>
);

/** Átomo compartido: Aviso de llegada en fecha posterior. */
export const NextDayNotice: React.FC<{ arrivalDate: string }> = ({ arrivalDate }) => (
  <div className="pt-3 border-t border-[var(--ds-gray-200)] flex items-center justify-end gap-1.5 text-xs tablet:text-sm font-semibold text-[var(--ds-primary)] text-right">
    <Info className="w-4 h-4 shrink-0" aria-hidden="true" />
    <span>Llegada al día siguiente / {arrivalDate}</span>
  </div>
);

interface LayoverBannerProps {
  city: string;
  airportCode?: string;
  duration: string;
}

/** Átomo compartido: Banda de espera en escala (#F5F7F9, rounded-bl-[28px]). */
export const LayoverBanner: React.FC<LayoverBannerProps> = ({
  city,
  airportCode,
  duration,
}) => (
  <div className="flex items-center justify-center gap-2 px-4 py-2 bg-[var(--ds-surface)] rounded-tl-lg rounded-tr-lg rounded-br-lg rounded-bl-[28px] text-sm font-semibold text-[var(--ds-secondary)]">
    <span>
      Espera en {city}
      {airportCode ? ` (${airportCode})` : ''} · {duration}
    </span>
    <Clock className="w-4 h-4 text-[var(--ds-secondary)] shrink-0" aria-hidden="true" />
  </div>
);

interface ItineraryRouteRowProps {
  departureTime: string;
  originCode: string;
  originCity: string;
  originAirport?: string;
  arrivalTime: string;
  destCode: string;
  destCity: string;
  destAirport?: string;
  durationText: string;
  hasNextDayArrival?: boolean;
  compact?: boolean;
  primaryField?: 'code' | 'city';
}

/** Molécula compartida: Fila de ruta Origen – Duración – Destino adaptable al ancho del contenedor. */
export const ItineraryRouteRow: React.FC<ItineraryRouteRowProps> = ({
  departureTime,
  originCode,
  originCity,
  originAirport,
  arrivalTime,
  destCode,
  destCity,
  destAirport,
  durationText,
  hasNextDayArrival = false,
  compact = false,
  primaryField = 'code',
}) => {
  const isCityPrimary = primaryField === 'city';
  const originPrimary = isCityPrimary ? originCity : originCode;
  const destPrimary = isCityPrimary ? destCity : destCode;

  return (
    <div className="@container w-full">
      <div className="grid grid-cols-2 @[420px]:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-x-3 gap-y-2.5">
        <div className="col-start-1 row-start-1 min-w-0 space-y-0.5">
          <span className="text-sm @[420px]:text-base font-semibold text-[var(--ds-secondary)] tabular-nums block">
            {departureTime}
          </span>
          <span
            className={`font-bold tracking-tight text-[var(--ds-secondary)] block leading-[1.3] truncate ${isCityPrimary
              ? 'text-lg @[420px]:text-2xl'
              : compact
                ? 'text-lg @[420px]:text-2xl'
                : 'text-2xl @[420px]:text-[28px]'
              }`}
          >
            {originPrimary}
          </span>
          {!isCityPrimary && (
            <span
              className={`block truncate ${compact
                ? 'text-xs @[420px]:text-sm text-[var(--ds-gray-700)]'
                : 'text-sm @[420px]:text-base font-semibold text-[var(--ds-secondary)]'
                }`}
            >
              {originCity}
            </span>
          )}
          {!compact && originAirport && (
            <span className="text-xs @[420px]:text-sm text-[var(--ds-gray-800)] block truncate">
              {originAirport}
            </span>
          )}
        </div>

        <div className="col-span-2 row-start-2 @[420px]:col-span-1 @[420px]:col-start-2 @[420px]:row-start-1 flex justify-center px-1">
          <DurationTag text={durationText} compact={compact} />
        </div>

        <div className="col-start-2 row-start-1 @[420px]:col-start-3 text-right min-w-0 space-y-0.5">
          <span className="text-sm @[420px]:text-base font-semibold text-[var(--ds-secondary)] tabular-nums block">
            {arrivalTime}
            {hasNextDayArrival && (
              <sup className="ml-0.5 text-[11px] font-bold text-[var(--ds-primary)]">+1</sup>
            )}
          </span>
          <span
            className={`font-bold tracking-tight text-[var(--ds-secondary)] block leading-[1.3] truncate ${isCityPrimary
              ? 'text-lg @[420px]:text-2xl'
              : compact
                ? 'text-lg @[420px]:text-2xl'
                : 'text-2xl @[420px]:text-[28px]'
              }`}
          >
            {destPrimary}
          </span>
          {!isCityPrimary && (
            <span
              className={`block truncate ${compact
                ? 'text-xs @[420px]:text-sm text-[var(--ds-gray-700)]'
                : 'text-sm @[420px]:text-base font-semibold text-[var(--ds-secondary)]'
                }`}
            >
              {destCity}
            </span>
          )}
          {!compact && destAirport && (
            <span className="text-xs @[420px]:text-sm text-[var(--ds-gray-800)] block truncate">
              {destAirport}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
