import React, { useEffect } from 'react';
import { X, Clock, Info, Plane, Briefcase, Luggage, ShoppingBag } from 'lucide-react';
import type { RichFlightOffer } from '../../types';
import { AirlineLogo } from './AirlineLogo';

interface FlightDetailModalProps {
  offer: RichFlightOffer | null;
  onClose: () => void;
}

export const FlightDetailModal: React.FC<FlightDetailModalProps> = ({ offer, onClose }) => {
  useEffect(() => {
    if (!offer) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [offer, onClose]);

  if (!offer) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-[2px] p-4 animate-fade-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="flight-detail-title"
    >
      <div
        className="w-full max-w-[595px] flex flex-col gap-2 max-h-[90vh] animate-scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Floating circular close button (Figma 438:160466) */}
        <div className="flex justify-end px-3">
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar detalle de vuelo"
            className="w-8 h-8 rounded-full bg-white shadow-[0px_1px_14px_1px_rgba(0,0,0,0.1)] flex items-center justify-center text-[#042A44] hover:bg-gray-50 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* White modal body */}
        <div className="bg-white rounded-2xl border border-[#EBEBEB] px-5 py-5 sm:px-8 sm:py-6 flex flex-col gap-4 overflow-y-auto">
          <div className="flex items-center justify-between border-b border-gray-100 pb-3">
            <h2 id="flight-detail-title" className="text-base font-semibold text-[#042A44]">
              Detalle de vuelo
            </h2>
            <span className="text-xs font-medium text-[#5A5A5A]">Cabina {offer.cabinClass}</span>
          </div>

          <div className="flex flex-col gap-4">
            {offer.legs.map((leg, legIdx) => (
              <div key={legIdx} className="flex flex-col gap-3">
                {/* Leg Header Summary Card */}
                <div className="bg-[#F5F7F9] rounded-2xl p-4 sm:p-5 flex flex-col gap-3">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-md bg-[#005CB9] text-white text-xs font-bold">
                        {leg.label.replace(':', '')}
                      </span>
                      <span className="text-sm font-bold text-[#042A44]">
                        {leg.originCity} ({leg.originCode}) → {leg.destCity} ({leg.destCode})
                      </span>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-[#5A5A5A]">
                      <Clock className="w-3.5 h-3.5 text-[#005CB9]" aria-hidden="true" />
                      Duración total: {leg.duration}
                    </span>
                  </div>

                  {/* Baggage summary */}
                  <div className="flex flex-wrap items-center gap-3 text-xs text-[#5A5A5A] pt-1 border-t border-gray-200/70">
                    <span className="inline-flex items-center gap-1 text-[#005CB9] font-medium">
                      <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
                      {leg.baggage.personalItemText}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 font-medium ${leg.baggage.carryOn ? 'text-[#005CB9]' : 'text-gray-400 line-through'
                        }`}
                    >
                      <Briefcase className="w-3.5 h-3.5" aria-hidden="true" />
                      {leg.baggage.carryOnText}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 font-medium ${leg.baggage.checkedBag ? 'text-[#005CB9]' : 'text-gray-400'
                        }`}
                    >
                      <Luggage className="w-3.5 h-3.5" aria-hidden="true" />
                      {leg.baggage.checkedBagText}
                    </span>
                  </div>
                </div>

                {/* Alert if combined or has layover */}
                {leg.stops > 0 && (
                  <div className="bg-[#F0F7FF] rounded-2xl px-5 py-3.5 flex items-center gap-2.5 text-xs text-[#042A44]">
                    <Info className="w-4 h-4 text-[#005CB9] shrink-0" aria-hidden="true" />
                    <span>
                      Este trayecto incluye {leg.stopsText.toLowerCase()}. Verifique los tiempos de conexión.
                    </span>
                  </div>
                )}

                {/* Segments & Layovers */}
                {leg.segments.map((seg, segIdx) => (
                  <React.Fragment key={segIdx}>
                    <div className="bg-white border border-[#D9D9D9] rounded-2xl p-4 sm:p-5 flex flex-col gap-3">
                      <div className="flex items-center justify-between flex-wrap gap-2">
                        <div className="flex items-center gap-2.5">
                          <AirlineLogo code={seg.airlineCode} compact />
                          <span className="text-xs font-semibold text-[#5A5A5A]">
                            Vuelo {seg.flightNumber} • {seg.aircraft}
                          </span>
                        </div>
                        <span className="text-xs font-medium text-[#5A5A5A]">{seg.duration}</span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                        <div className="flex items-start gap-2.5">
                          <Plane className="w-4 h-4 text-[#005CB9] mt-0.5 shrink-0" aria-hidden="true" />
                          <div>
                            <p className="text-sm font-bold text-[#042A44]">
                              {seg.departureTime} • {seg.originCode}
                            </p>
                            <p className="text-xs text-[#5A5A5A]">{seg.originCity}</p>
                            <p className="text-[11px] text-[#7A7A7A]">{seg.originAirport}</p>
                          </div>
                        </div>
                        <div className="flex items-start gap-2.5">
                          <Plane className="w-4 h-4 text-[#008767] rotate-90 mt-0.5 shrink-0" aria-hidden="true" />
                          <div>
                            <p className="text-sm font-bold text-[#042A44]">
                              {seg.arrivalTime} • {seg.destCode}
                            </p>
                            <p className="text-xs text-[#5A5A5A]">{seg.destCity}</p>
                            <p className="text-[11px] text-[#7A7A7A]">{seg.destAirport}</p>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Layover pill (Figma frontVuelosOrgItinerarioEscalas: borderRadius 8px 8px 8px 28px) */}
                    {seg.layoverAfter && (
                      <div className="bg-[#F5F7F9] rounded-tl-lg rounded-tr-lg rounded-br-lg rounded-bl-[28px] px-4 py-2.5 flex items-center justify-between gap-3 text-xs">
                        <span className="font-semibold text-[#042A44]">
                          Escala en {seg.layoverAfter.city} ({seg.layoverAfter.airportCode})
                        </span>
                        <span className="font-bold text-[#005CB9] inline-flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                          {seg.layoverAfter.duration}
                        </span>
                      </div>
                    )}
                  </React.Fragment>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
