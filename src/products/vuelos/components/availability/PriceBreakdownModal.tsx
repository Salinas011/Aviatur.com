import React, { useEffect } from 'react';
import { X, Info } from 'lucide-react';
import { formatCurrency } from '@shared/utils/currency';
import type { CurrencyCode } from '@shared/types';
import type { RichFlightOffer } from '../../types';

interface PriceBreakdownModalProps {
  offer: RichFlightOffer | null;
  currency: CurrencyCode;
  passengersCount: number;
  onClose: () => void;
}

export const PriceBreakdownModal: React.FC<PriceBreakdownModalProps> = ({
  offer,
  currency,
  passengersCount,
  onClose,
}) => {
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
      aria-labelledby="price-breakdown-title"
    >
      <div
        className="w-full max-w-[550px] flex flex-col gap-2 animate-scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Floating circular close button (Figma 84:40693) */}
        <div className="flex justify-end px-3">
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar desglose de precio"
            className="w-8 h-8 rounded-full bg-white shadow-[0px_1px_14px_1px_rgba(0,0,0,0.1)] flex items-center justify-center text-[#042A44] hover:bg-gray-50 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* White modal container */}
        <div className="bg-white rounded-2xl border border-[#EBEBEB] px-6 py-6 sm:px-8 flex flex-col gap-6">
          <div>
            <h2 id="price-breakdown-title" className="text-xl font-bold text-[#042A44]">
              Desglose de precio
            </h2>
            <p className="text-xs text-[#5A5A5A] mt-0.5">
              Tarifa total para {passengersCount} {passengersCount === 1 ? 'pasajero' : 'pasajeros'}
            </p>
          </div>

          <div className="flex flex-col gap-2.5 text-sm sm:text-base">
            <div className="flex items-center justify-between text-[#042A44]">
              <span className="font-medium">Tarifa base:</span>
              <span className="font-semibold">{formatCurrency(offer.basePriceCOP, currency)}</span>
            </div>
            <div className="flex items-center justify-between text-[#042A44]">
              <span className="font-medium">Impuestos:</span>
              <span className="font-semibold">{formatCurrency(offer.taxesCOP, currency)}</span>
            </div>
            <div className="flex items-center justify-between text-[#042A44]">
              <span className="font-medium">QSE:</span>
              <span className="font-semibold">{formatCurrency(offer.qseCOP, currency)}</span>
            </div>
            <div className="flex items-center justify-between text-[#042A44]">
              <span className="inline-flex items-center gap-1.5 font-medium">
                Seguro
                <Info className="w-4 h-4 text-[#005CB9]" aria-hidden="true" />
              </span>
              <span className="font-semibold">{formatCurrency(offer.insuranceCOP, currency)}</span>
            </div>
          </div>

          <div className="pt-4 border-t border-dashed border-[#D9D9D9] flex items-center justify-between">
            <span className="text-sm font-medium text-[#042A44]">Total tarifa</span>
            <span className="text-lg font-bold text-[#005CB9]">
              {formatCurrency(offer.totalPriceCOP, currency)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
