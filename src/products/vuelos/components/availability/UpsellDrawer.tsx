import React, { useState, useEffect } from 'react';
import { X, Check, Info } from 'lucide-react';
import { formatCurrency } from '@shared/utils/currency';
import type { CurrencyCode } from '@shared/types';
import type { RichFlightOffer } from '../../types';
import { FARE_OPTIONS } from '../../data/mockOffers';

interface UpsellDrawerProps {
  offer: RichFlightOffer | null;
  currency: CurrencyCode;
  onClose: () => void;
  onOpenPriceBreakdown: (offer: RichFlightOffer) => void;
  onContinue: (offer: RichFlightOffer, selectedTier: 'Basic' | 'Classic' | 'Flex', finalPriceCOP: number) => void;
}

export const UpsellDrawer: React.FC<UpsellDrawerProps> = ({
  offer,
  currency,
  onClose,
  onOpenPriceBreakdown,
  onContinue,
}) => {
  const [activeLegIdx, setActiveLegIdx] = useState(0);
  const [selectedTiers, setSelectedTiers] = useState<Record<number, 'Basic' | 'Classic' | 'Flex'>>({
    0: 'Basic',
    1: 'Basic',
  });

  useEffect(() => {
    if (offer) {
      setActiveLegIdx(0);
      setSelectedTiers({ 0: 'Basic', 1: 'Basic', 2: 'Basic' });
    }
  }, [offer]);

  useEffect(() => {
    if (!offer) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [offer, onClose]);

  if (!offer) return null;

  const activeLeg = offer.legs[activeLegIdx] || offer.legs[0];
  const currentTier = selectedTiers[activeLegIdx] || 'Basic';

  // Compute average multiplier across legs
  const legCount = offer.legs.length;
  const totalMultiplier =
    offer.legs.reduce((acc, _, idx) => {
      const t = selectedTiers[idx] || 'Basic';
      const opt = FARE_OPTIONS.find((f) => f.id === t) || FARE_OPTIONS[0];
      return acc + opt.multiplier;
    }, 0) / legCount;

  const finalPriceCOP = Math.round(offer.totalPriceCOP * totalMultiplier);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-[2px] animate-fade-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="upsell-title"
    >
      {/* Right Drawer (Figma 5343:117368: 720px wide on desktop, 100dvh on mobile) */}
      <div
        className="w-full max-w-[720px] h-[100dvh] bg-[#F5F7F9] flex flex-col shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header (white, border-bottom #F0F0F0, padding 24px 32px) */}
        <div className="bg-white border-b border-[#F0F0F0] px-5 py-5 sm:px-8 sm:py-6 flex flex-col gap-4 shrink-0">
          <div className="flex items-center justify-between gap-4">
            <h2 id="upsell-title" className="text-lg sm:text-xl font-bold text-[#005CB9]">
              Seleccione su tarifa y mejore su vuelo
            </h2>
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar selección de tarifa"
              className="w-10 h-10 rounded-full border border-[#D9D9D9] bg-white flex items-center justify-center text-[#042A44] hover:bg-gray-50 transition-colors shrink-0 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Leg Switch Tabs (Ida / Vuelta) when multiple legs */}
          {offer.legs.length > 1 && (
            <div className="inline-flex items-center p-1 rounded-full bg-[#F5F7F9] self-start">
              {offer.legs.map((leg, idx) => {
                const isActive = idx === activeLegIdx;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveLegIdx(idx)}
                    className={`px-4 py-1.5 rounded-full text-xs sm:text-sm font-medium transition-all cursor-pointer ${
                      isActive
                        ? 'bg-white text-[#005CB9] font-semibold border border-[#EBEBEB] shadow-xs'
                        : 'text-[#5A5A5A] hover:text-[#042A44]'
                    }`}
                  >
                    {leg.label.replace(':', '')} ({leg.originCode} → {leg.destCode})
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-8 sm:py-6 space-y-4">
          <p className="text-base sm:text-xl font-bold text-[#042A44]">
            Vuelo operado por {activeLeg.airline}
          </p>

          {/* 2-column grid of CardUpsell (Figma 5343:117368) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {FARE_OPTIONS.map((fare) => {
              const isSelected = currentTier === fare.id;
              const farePriceCOP = Math.round(offer.totalPriceCOP * fare.multiplier);

              return (
                <div
                  key={fare.id}
                  onClick={() => setSelectedTiers({ ...selectedTiers, [activeLegIdx]: fare.id })}
                  className={`bg-white rounded-3xl p-6 flex flex-col justify-between gap-5 cursor-pointer transition-all border ${
                    isSelected
                      ? 'border-[#005CB9] shadow-[0px_0px_10px_3px_rgba(0,94,192,0.21)]'
                      : 'border-[#EBEBEB] hover:border-[#005CB9]/50'
                  }`}
                >
                  <div className="space-y-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-lg font-bold text-[#042A44]">{fare.name}</h3>
                        <p className="text-xs text-[#5A5A5A]">{fare.subtitle}</p>
                      </div>
                      {fare.recommended && (
                        <span className="px-2.5 py-0.5 rounded-full bg-[#EBF4FD] text-[#005CB9] text-[11px] font-bold">
                          Recomendada
                        </span>
                      )}
                    </div>

                    <ul className="space-y-2.5">
                      {fare.features.map((feat, fIdx) => (
                        <li key={fIdx} className="flex items-start gap-2 text-xs text-[#042A44]">
                          {feat.included ? (
                            <Check className="w-4 h-4 text-[#008767] shrink-0 mt-0.5" aria-hidden="true" />
                          ) : (
                            <X className="w-4 h-4 text-gray-300 shrink-0 mt-0.5" aria-hidden="true" />
                          )}
                          <div>
                            <span className={feat.included ? 'font-medium' : 'text-gray-400'}>
                              {feat.label}
                            </span>
                            {feat.detail && (
                              <span className="block text-[11px] text-[#5A5A5A]">{feat.detail}</span>
                            )}
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-4 border-t border-gray-100 flex items-center justify-between gap-2">
                    <span className="text-base font-bold text-[#005CB9]">
                      {formatCurrency(farePriceCOP, currency)}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedTiers({ ...selectedTiers, [activeLegIdx]: fare.id });
                      }}
                      className={`px-4 py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-[#005CB9] text-white'
                          : 'bg-[#F5F7F9] text-[#005CB9] hover:bg-[#EBF4FD]'
                      }`}
                    >
                      {isSelected ? 'Seleccionada' : 'Elegir'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Sticky Bottom Price Footer (Figma ContenedorPrecio) */}
        <div className="bg-white border-t border-[#EBEBEB] px-5 py-4 sm:px-8 flex items-center justify-between gap-4 shrink-0">
          <div className="flex flex-col gap-0.5">
            <button
              type="button"
              onClick={() => onOpenPriceBreakdown({ ...offer, totalPriceCOP: finalPriceCOP })}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#005CB9] hover:underline self-start cursor-pointer"
            >
              <span>Total tarifa</span>
              <Info className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <span className="text-xl sm:text-2xl font-bold text-[#005CB9]">
              {formatCurrency(finalPriceCOP, currency)}
            </span>
          </div>

          <button
            type="button"
            onClick={() => onContinue(offer, currentTier, finalPriceCOP)}
            className="px-8 py-3 rounded-full bg-[#008767] hover:bg-[#007055] text-white text-sm sm:text-base font-medium transition-colors cursor-pointer"
          >
            Continuar
          </button>
        </div>
      </div>
    </div>
  );
};
