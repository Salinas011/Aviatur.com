import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import type { FlightLeg, ItineraryInfo } from '../../types';
import { Button } from '@shared/components/Button';
import { CondicionesTarifa } from './CondicionesTarifa';
import { DirectionBadge, ItineraryRouteRow, LayoverBanner, NextDayNotice } from '@shared/components/itinerary/ItineraryPrimitives';
import {
  BaggageGroup,
  ItineraryFlightFooter,
  LayoverSegmentCard,
  TarifaNoDisponible,
} from './FlightItineraryMolecules';
import { SeccionServicios } from './SeccionServicios';

interface FlightItinerarySectionProps {
  itinerary: ItineraryInfo;
}

/** Organismo (dashboardOrgDetalleItinerario · Figma 892:58607): Replica fiel y dinámica con datos reales de la reserva. */
export const FlightItinerarySection: React.FC<FlightItinerarySectionProps> = ({
  itinerary,
}) => {
  const [expandedKey, setExpandedKey] = useState<string | null>(null);

  const toggleSegmentDetails = (key: string) => {
    setExpandedKey((prev) => (prev === key ? null : key));
  };

  const segments =
    itinerary.legs && itinerary.legs.length > 0
      ? itinerary.legs.map((leg, idx, all) => ({
        key: `leg-${idx}`,
        badgeLabel: `Trayecto ${idx + 1} de ${all.length}`,
        shortLabel: `Trayecto ${idx + 1}`,
        isReturn: false,
        leg,
      }))
      : [
        {
          key: 'outbound',
          badgeLabel: itinerary.returnLeg ? 'Trayecto ida' : 'Vuelo',
          shortLabel: itinerary.returnLeg ? 'Ida' : 'Vuelo',
          isReturn: false,
          leg: itinerary as FlightLeg,
        },
        ...(itinerary.returnLeg
          ? [
            {
              key: 'return',
              badgeLabel: 'Trayecto de vuelta',
              shortLabel: 'Regreso',
              isReturn: true,
              leg: itinerary.returnLeg,
            },
          ]
          : []),
      ];

  return (
    <section
      aria-label="Itinerario aéreo"
      className="bg-[var(--ds-white)] rounded-2xl border border-[var(--ds-gray-200)] p-4 tablet:p-6 space-y-4 overflow-hidden"
    >
      <h2 className="text-lg tablet:text-xl font-bold leading-[1.4] text-[var(--ds-primary)]">
        Itinerario aéreo
      </h2>

      <div className="space-y-4">
        {segments.map((segment, index) => {
          const isExpanded = expandedKey === segment.key;
          const subLegs = segment.leg.subLegs ?? [];
          const layovers = segment.leg.layovers ?? [];
          const isDirect = subLegs.length === 0 && layovers.length === 0;
          const displayLabel =
            segment.key === 'outbound'
              ? itinerary.returnLeg
                ? isDirect
                  ? 'Vuelo ida'
                  : 'Trayecto ida'
                : isDirect
                  ? 'Vuelo'
                  : 'Trayecto'
              : segment.key === 'return'
                ? isDirect
                  ? 'Vuelo de vuelta'
                  : 'Trayecto de vuelta'
                : segment.badgeLabel;
          const policies = segment.leg.policies ?? [
            {
              passengerType: 'Adultos',
              changes: 'Sujeto a condiciones de la tarifa y disponibilidad de la aerolínea.',
              refunds: 'Consulte con un asesor indicando su referencia para validar penalidades.',
            },
          ];
          const hasNextDayArrival =
            Boolean(segment.leg.arrivalDate) &&
            Boolean(segment.leg.departureDate) &&
            segment.leg.arrivalDate !== segment.leg.departureDate;
          const hasFareInfo =
            Boolean(segment.leg.fareName) ||
            Boolean(segment.leg.fareBenefits && segment.leg.fareBenefits.length > 0);

          return (
            <React.Fragment key={segment.key}>
              {index > 0 && (
                <div className="h-[2px] w-full bg-[var(--ds-gray-200)]" aria-hidden="true" />
              )}

              <div className="space-y-4">
                {/* Vuelos / Org / ResumenTrayecto */}
                <div className="rounded-2xl bg-[var(--ds-surface)] p-4 wide:p-6 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <DirectionBadge
                      label={displayLabel}
                      originCode={segment.leg.originCode}
                      destCode={segment.leg.destCode}
                      isReturn={segment.isReturn}
                    />
                    {segment.leg.departureDate && (
                      <span className="text-sm tablet:text-base font-semibold text-[var(--ds-secondary)] tabular-nums">
                        {segment.leg.departureDate}
                      </span>
                    )}
                  </div>

                  <ItineraryRouteRow
                    departureTime={segment.leg.departureTime}
                    originCode={segment.leg.originCode}
                    originCity={segment.leg.originCity}
                    originAirport={segment.leg.originAirport}
                    arrivalTime={segment.leg.arrivalTime}
                    destCode={segment.leg.destCode}
                    destCity={segment.leg.destCity}
                    destAirport={segment.leg.destAirport}
                    durationText={
                      isDirect
                        ? segment.leg.duration
                        : `${segment.leg.duration} / ${segment.leg.stopsText}`
                    }
                    hasNextDayArrival={hasNextDayArrival}
                  />

                  {hasNextDayArrival && segment.leg.arrivalDate && (
                    <NextDayNotice arrivalDate={segment.leg.arrivalDate} />
                  )}

                  {isDirect && (
                    <ItineraryFlightFooter
                      airline={segment.leg.airline}
                      flightNumber={segment.leg.flightNumber}
                      cabinClass={segment.leg.cabinClass}
                      aircraft={segment.leg.aircraft}
                    />
                  )}
                </div>

                {/* General / Ato / Button -> ghost */}
                <div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="xs"
                    aria-expanded={isExpanded}
                    onClick={() => toggleSegmentDetails(segment.key)}
                    className="!px-1 !min-h-0 py-0.5 text-sm tablet:text-base font-medium text-[var(--ds-primary)] group"
                  >
                    <span className="underline underline-offset-4">
                      {isExpanded ? 'Ver menos detalles' : 'Ver más detalles'}
                    </span>
                    <ChevronDown
                      className={`w-5 h-5 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${isExpanded ? 'rotate-180' : ''
                        }`}
                      aria-hidden="true"
                    />
                  </Button>
                </div>

                {/* Carril lateral del detalle expandido (acordeón animado fluido) */}
                <div
                  aria-hidden={!isExpanded}
                  className={`grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${isExpanded
                      ? 'grid-rows-[1fr] opacity-100'
                      : 'grid-rows-[0fr] opacity-0 pointer-events-none'
                    }`}
                >
                  <div className="overflow-hidden min-h-0">
                    <div className="py-2 pl-3.5 tablet:pl-4 border-l-2 border-[var(--ds-primary)] space-y-4">
                      {subLegs.length === 0 && (
                        <BaggageGroup baggage={segment.leg.baggage} />
                      )}

                      {(subLegs.length > 0 || layovers.length > 0) && (
                        <div className="space-y-2.5">
                          <h3 className="text-xs tablet:text-sm font-bold text-[var(--ds-secondary)]">
                            Detalle de escalas ({layovers.length})
                          </h3>

                          {subLegs.length > 0 ? (
                            <div className="space-y-2.5">
                              {subLegs.map((sub, subIdx) => (
                                <React.Fragment key={`${sub.flightNumber}-${subIdx}`}>
                                  <LayoverSegmentCard
                                    sub={sub}
                                    segmentTitle={`${segment.shortLabel} · Tramo ${subIdx + 1} de ${subLegs.length}`}
                                    fallbackBaggage={segment.leg.baggage}
                                  />
                                  {layovers[subIdx] && (
                                    <LayoverBanner
                                      city={layovers[subIdx].city}
                                      airportCode={layovers[subIdx].airportCode}
                                      duration={layovers[subIdx].duration}
                                    />
                                  )}
                                </React.Fragment>
                              ))}
                            </div>
                          ) : (
                            <div className="flex flex-wrap gap-2">
                              {layovers.map((stop) => (
                                <LayoverBanner
                                  key={`${stop.airportCode}-${stop.duration}-exp`}
                                  city={stop.city}
                                  airportCode={stop.airportCode}
                                  duration={stop.duration}
                                />
                              ))}
                            </div>
                          )}
                        </div>
                      )}

                      {hasFareInfo ? (
                        <SeccionServicios
                          fareName={segment.leg.fareName}
                          fareBenefits={segment.leg.fareBenefits}
                          isReturn={segment.isReturn}
                        />
                      ) : (
                        <TarifaNoDisponible />
                      )}

                      <CondicionesTarifa policies={policies} />
                    </div>
                  </div>
                </div>
              </div>
            </React.Fragment>
          );
        })}
      </div>
    </section>
  );
};
