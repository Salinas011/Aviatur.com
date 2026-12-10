import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import type { FlightLeg, ItineraryInfo } from '@shared/types';
import { Button } from '@shared/components/Button';
import {
  DirectionBadge,
  ItineraryRouteRow,
  LayoverBanner,
  NextDayNotice,
} from '@shared/components/itinerary/ItineraryPrimitives';
import { ItineraryTrainFooter } from './ItineraryTrainFooter';

interface TrainItinerarySectionProps {
  itinerary: ItineraryInfo;
}

/** Organismo (Trenes · Figma 977:70338): Itinerario en tren sin bloques de políticas ni servicios. */
export const TrainItinerarySection: React.FC<TrainItinerarySectionProps> = ({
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
        label: `Trayecto ${idx + 1} de ${all.length}`,
        isReturn: false,
        leg,
      }))
      : [
        {
          key: 'outbound',
          label: itinerary.returnLeg ? 'Tren ida' : 'Tren',
          isReturn: false,
          leg: itinerary as FlightLeg,
        },
        ...(itinerary.returnLeg
          ? [
            {
              key: 'return',
              label: 'Tren de vuelta',
              isReturn: true,
              leg: itinerary.returnLeg,
            },
          ]
          : []),
      ];

  return (
    <section
      aria-label="Itinerario en tren"
      className="bg-[var(--ds-white)] rounded-2xl border border-[var(--ds-gray-200)] p-4 tablet:p-6 space-y-4 overflow-hidden"
    >
      <h2 className="text-lg tablet:text-xl font-bold leading-[1.4] text-[var(--ds-primary)]">
        Itinerario en tren
      </h2>

      <div className="space-y-4">
        {segments.map((segment, index) => {
          const isExpanded = expandedKey === segment.key;
          const subLegs = segment.leg.subLegs ?? [];
          const layovers = segment.leg.layovers ?? [];
          const hasStops = subLegs.length > 0 || layovers.length > 0;
          const hasNextDayArrival =
            Boolean(segment.leg.arrivalDate) &&
            Boolean(segment.leg.departureDate) &&
            segment.leg.arrivalDate !== segment.leg.departureDate;
          const durationText = hasStops
            ? `${segment.leg.duration} · ${segment.leg.stopsText}`
            : `${segment.leg.duration} · ${segment.leg.stopsText || 'Directo'}`;

          return (
            <React.Fragment key={segment.key}>
              {index > 0 && (
                <div className="h-[2px] w-full bg-[var(--ds-gray-200)]" aria-hidden="true" />
              )}

              <div className="space-y-4">
                <div className="rounded-2xl bg-[var(--ds-surface)] p-4 wide:p-6 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <DirectionBadge
                      label={segment.label}
                      isReturn={segment.isReturn}
                      transport="train"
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
                    durationText={durationText}
                    hasNextDayArrival={hasNextDayArrival}
                    primaryField="city"
                  />

                  {hasNextDayArrival && segment.leg.arrivalDate && (
                    <NextDayNotice arrivalDate={segment.leg.arrivalDate} />
                  )}

                  {!hasStops && (
                    <ItineraryTrainFooter
                      operator={segment.leg.airline}
                      trainNumber={segment.leg.flightNumber}
                      serviceCode={segment.leg.serviceCode}
                      cabinClass={segment.leg.cabinClass}
                    />
                  )}
                </div>

                {hasStops && (
                  <>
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

                    <div
                      aria-hidden={!isExpanded}
                      className={`grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${isExpanded
                          ? 'grid-rows-[1fr] opacity-100'
                          : 'grid-rows-[0fr] opacity-0 pointer-events-none'
                        }`}
                    >
                      <div className="overflow-hidden min-h-0">
                        <div className="py-2 pl-3.5 tablet:pl-4 border-l-2 border-[var(--ds-primary)] space-y-2.5">
                          <h3 className="text-xs tablet:text-sm font-bold text-[var(--ds-secondary)]">
                            Detalle de escalas ({layovers.length || Math.max(subLegs.length - 1, 1)})
                          </h3>

                          {subLegs.length > 0 ? (
                            <div className="space-y-2.5">
                              {subLegs.map((sub, subIdx) => (
                                <React.Fragment key={`${sub.flightNumber}-${subIdx}`}>
                                  <div className="rounded-2xl bg-[var(--ds-white)] border border-[var(--ds-gray-200)] p-4 tablet:p-6 space-y-3">
                                    <DirectionBadge
                                      label={sub.legLabel || `Tramo ${subIdx + 1}`}
                                      transport="train"
                                    />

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
                                      primaryField="city"
                                    />

                                    <ItineraryTrainFooter
                                      operator={sub.airline}
                                      trainNumber={`Número de tren: ${sub.flightNumber}`}
                                      cabinClass={sub.cabinClass}
                                    />
                                  </div>

                                  {layovers[subIdx] && (
                                    <LayoverBanner
                                      city={layovers[subIdx].city}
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
                                  key={`${stop.city}-${stop.duration}-train`}
                                  city={stop.city}
                                  duration={stop.duration}
                                />
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </React.Fragment>
          );
        })}
      </div>
    </section>
  );
};
