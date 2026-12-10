import React, { useEffect, useState } from 'react';
import type { CurrencyCode } from '@shared/types';
import { HotelModalShell } from './HotelModalShell';

interface CurrencyOption {
  code: string;
  flag: string;
  supportedCode?: CurrencyCode;
}

const CURRENCY_OPTIONS: CurrencyOption[] = [
  { code: 'COP', flag: '🇨🇴', supportedCode: 'COP' },
  { code: 'USD', flag: '🇺🇸', supportedCode: 'USD' },
  { code: 'EUR', flag: '🇪🇺', supportedCode: 'EUR' },
  { code: 'MXN', flag: '🇲🇽' },
  { code: 'CAD', flag: '🇨🇦' },
  { code: 'ARS', flag: '🇦🇷' },
  { code: 'JPY', flag: '🇯🇵' },
  { code: 'GBP', flag: '🇬🇧' },
  { code: 'CHF', flag: '🇨🇭' },
  { code: 'AUD', flag: '🇦🇺' },
  { code: 'NZD', flag: '🇳🇿' },
  { code: 'INR', flag: '🇮🇳' },
  { code: 'IDR', flag: '🇮🇩' },
  { code: 'BRL', flag: '🇧🇷' },
  { code: 'SEK', flag: '🇸🇪' },
  { code: 'DKK', flag: '🇩🇰' },
  { code: 'CVE', flag: '🇨🇻' },
  { code: 'KWD', flag: '🇰🇼' },
  { code: 'SAR', flag: '🇸🇦' },
  { code: 'AED', flag: '🇦🇪' },
];

interface HotelCurrencyModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentCurrency: CurrencyCode;
  onSelectCurrency: (currency: CurrencyCode, displayCode: string) => void;
}

export const HotelCurrencyModal: React.FC<HotelCurrencyModalProps> = ({
  isOpen,
  onClose,
  currentCurrency,
  onSelectCurrency,
}) => {
  const [selectedCode, setSelectedCode] = useState<string>(currentCurrency);

  useEffect(() => {
    if (isOpen) {
      setSelectedCode(currentCurrency);
    }
  }, [isOpen, currentCurrency]);

  const handleSave = () => {
    const matched = CURRENCY_OPTIONS.find((opt) => opt.code === selectedCode);
    const resolvedCurrency: CurrencyCode = matched?.supportedCode ?? 'USD';
    onSelectCurrency(resolvedCurrency, selectedCode);
    onClose();
  };

  return (
    <HotelModalShell
      isOpen={isOpen}
      onClose={onClose}
      ariaLabel="Cambio de moneda"
      maxWidthClass="max-w-[1120px]"
    >
      <div className="space-y-5">
        <div>
          <h2 className="text-lg font-bold text-[var(--ds-secondary)]">Cambio de moneda</h2>
          <p className="text-sm text-[var(--ds-gray-800)] mt-0.5">
            Seleccione la moneda de su preferencia
          </p>
        </div>

        <div className="grid grid-cols-2 tablet:grid-cols-4 gap-3">
          {CURRENCY_OPTIONS.map((opt) => {
            const isSelected = selectedCode === opt.code;
            return (
              <button
                key={opt.code}
                type="button"
                onClick={() => setSelectedCode(opt.code)}
                role="radio"
                aria-checked={isSelected}
                className={`min-h-[48px] px-3.5 py-2.5 rounded-xl border flex items-center justify-between transition-colors cursor-pointer ${
                  isSelected
                    ? 'border-[var(--ds-primary)] bg-[var(--ds-primary-50)]/30 text-[var(--ds-primary)] font-bold'
                    : 'border-[var(--ds-gray-200)] bg-white hover:bg-[var(--ds-surface)] text-[var(--ds-secondary)]'
                }`}
              >
                <span className="inline-flex items-center gap-2 text-sm">
                  <span aria-hidden="true">{opt.flag}</span>
                  <span>{opt.code}</span>
                </span>
                <span
                  className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                    isSelected ? 'border-[var(--ds-primary)]' : 'border-[var(--ds-gray-600)]'
                  }`}
                >
                  {isSelected && (
                    <span className="w-2 h-2 rounded-full bg-[var(--ds-primary)]" />
                  )}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-col-reverse tablet:flex-row justify-end gap-3 pt-4 border-t border-[var(--ds-gray-200)]">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-6 py-2.5 rounded-full border border-[var(--color-avia-border)] bg-white hover:bg-[var(--ds-surface)] text-sm font-medium text-[var(--ds-secondary)] cursor-pointer"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="min-h-[44px] px-7 py-2.5 rounded-full bg-[var(--ds-action)] hover:bg-[var(--ds-action-hover)] text-white text-sm font-medium cursor-pointer"
          >
            Guardar cambios
          </button>
        </div>
      </div>
    </HotelModalShell>
  );
};
