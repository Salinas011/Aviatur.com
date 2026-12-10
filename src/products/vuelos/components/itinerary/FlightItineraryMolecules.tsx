import React from 'react';
import { Plane, PlaneTakeoff } from 'lucide-react';
import { ItineraryRouteRow } from '@shared/components/itinerary/ItineraryPrimitives';
import type { FlightSubLeg } from '../../types';
import { parseBaggageItems } from '../../utils/itineraryUtils';
import { AirlineBadge } from './AirlineBadge';
import { InfoEquipaje } from './InfoEquipaje';

/** Molécula (Vuelos / Mol / TarifaNoDisponible · Figma 932:91141). */
export const TarifaNoDisponible: React.FC = () => (
  <div className="bg-[var(--ds-white)] border border-[var(--ds-gray-200)] rounded-2xl px-3 py-4 text-center space-y-2">
    <p className="text-base font-bold text-[var(--ds-secondary)]">
      Información no disponible
    </p>
    <p className="text-sm text-[var(--ds-gray-800)]">
      En estos momentos no es posible mostrar la información de la tarifa. Por favor, intente de nuevo más tarde.
    </p>
  </div>
);

interface ItineraryFlightFooterProps {
  airline: string;
  flightNumber: string;
  cabinClass?: string;
  aircraft?: string;
}

/** Molécula (Vuelos / Pie de vuelo): Divisor centrado de aerolínea + metadata centrada. */
export const ItineraryFlightFooter: React.FC<ItineraryFlightFooterProps> = ({
  airline,
  flightNumber,
  cabinClass,
  aircraft,
}) => (
  <div className="space-y-3 pt-1">
    <div className="flex items-center gap-2">
      <div className="flex-1 h-px bg-[var(--ds-gray-200)]" aria-hidden="true" />
      <div className="inline-flex items-center gap-1.5 min-w-0 max-w-full">
        <AirlineBadge airline={airline} />
        <span className="text-xs tablet:text-sm font-medium text-[var(--ds-gray-800)] truncate">
          · Operado por {airline}
        </span>
      </div>
      <div className="flex-1 h-px bg-[var(--ds-gray-200)]" aria-hidden="true" />
    </div>

    <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs tablet:text-sm font-medium text-[var(--ds-gray-800)]">
      {aircraft && (
        <span className="inline-flex items-center gap-1">
          <Plane className="w-3.5 h-3.5 text-[var(--ds-secondary)] shrink-0" aria-hidden="true" />
          <span>Tipo de avión: {aircraft}</span>
        </span>
      )}
      <span className="inline-flex items-center gap-1">
        <PlaneTakeoff className="w-3.5 h-3.5 text-[var(--ds-secondary)] shrink-0" aria-hidden="true" />
        <span>
          Número Vuelo: <span className="tabular-nums">{flightNumber}</span>
        </span>
      </span>
      {cabinClass && <span>{cabinClass}</span>}
    </div>
  </div>
);

/** Molécula (Vuelos / Equipaje): Compone 3 instancias de InfoEquipaje. */
export const BaggageGroup: React.FC<{ baggage?: string }> = ({ baggage }) => {
  const items = parseBaggageItems(baggage);
  return (
    <div className="space-y-2">
      <h3 className="text-xs tablet:text-sm font-bold text-[#042A44]">
        Equipaje incluido
      </h3>
      <div className="grid grid-cols-1 tablet:grid-cols-3 gap-2">
        {items.map((item) => (
          <InfoEquipaje key={item.key} item={item} />
        ))}
      </div>
    </div>
  );
};

interface LayoverSegmentCardProps {
  sub: FlightSubLeg;
  segmentTitle: string;
  fallbackBaggage?: string;
}

/** Molécula (Vuelos / Org / ResumenTrayecto · Resumen Escalas): Tramo individual dentro de escala. */
export const LayoverSegmentCard: React.FC<LayoverSegmentCardProps> = ({
  sub,
  segmentTitle,
  fallbackBaggage,
}) => (
  <div className="rounded-2xl bg-[var(--ds-white)] border border-[var(--ds-gray-200)] p-4 tablet:p-6 space-y-3">
    <div className="flex items-center gap-2 text-sm tablet:text-base font-semibold text-[var(--ds-secondary)]">
      <PlaneTakeoff className="w-[18px] h-[18px] text-[var(--ds-secondary)] shrink-0" aria-hidden="true" />
      <span>{segmentTitle}</span>
    </div>

    <ItineraryRouteRow
      departureTime={sub.departureTime}
      originCode={sub.originCode}
      originCity={sub.originCity}
      originAirport={sub.originAirport}
      arrivalTime={sub.arrivalTime}
      destCode={sub.destCode}
      destCity={sub.destCity}
      destAirport={sub.destAirport}
      durationText={sub.duration}
    />

    <div className="flex items-center gap-2 pt-1">
      <div className="flex-1 h-px bg-[var(--ds-gray-200)]" aria-hidden="true" />
      <div className="inline-flex items-center gap-1.5 min-w-0 max-w-full">
        <AirlineBadge airline={sub.airline} />
        <span className="text-xs tablet:text-sm font-medium text-[var(--ds-gray-800)] truncate">
          · Operado por {sub.airline}
        </span>
      </div>
      <div className="flex-1 h-px bg-[var(--ds-gray-200)]" aria-hidden="true" />
    </div>

    <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs tablet:text-sm font-medium text-[var(--ds-gray-800)]">
      {sub.aircraft && (
        <span className="inline-flex items-center gap-1">
          <Plane className="w-3.5 h-3.5 text-[var(--ds-secondary)] shrink-0" aria-hidden="true" />
          <span>Tipo de avión: {sub.aircraft}</span>
        </span>
      )}
      <span className="inline-flex items-center gap-1">
        <PlaneTakeoff className="w-3.5 h-3.5 text-[var(--ds-secondary)] shrink-0" aria-hidden="true" />
        <span>
          Número Vuelo: <span className="tabular-nums">{sub.flightNumber}</span>
        </span>
      </span>
      {sub.cabinClass && <span>{sub.cabinClass}</span>}
    </div>

    <BaggageGroup baggage={sub.baggage ?? fallbackBaggage} />
  </div>
);
