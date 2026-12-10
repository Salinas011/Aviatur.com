import React from 'react';
import { Check, Copy } from 'lucide-react';
import { Tooltip } from '@shared/components/Tooltip';
import type { AssistanceVoucher } from '../types';

interface AssistanceVouchersListProps {
  vouchers: AssistanceVoucher[];
  copiedId: string | null;
  onCopyVoucher: (id: string, code: string, label?: string) => void;
}

/** Sección de producto Asistencia: Lista de asegurados con número de voucher copiable. */
export const AssistanceVouchersList: React.FC<AssistanceVouchersListProps> = ({
  vouchers,
  copiedId,
  onCopyVoucher,
}) => (
  <ul className="@container list-disc pl-5 space-y-2 text-sm desk:text-base text-[var(--ds-gray-800)]">
    {vouchers.map((voucher, idx) => {
      const itemId = `voucher-${idx}`;
      return (
        <li key={`${voucher.voucherNumber}-${idx}`}>
          <div className="flex flex-col @[440px]:flex-row @[440px]:items-center justify-between gap-1.5 @[440px]:gap-3">
            <div className="flex flex-wrap items-center gap-2 min-w-0">
              <span className="font-medium text-[var(--ds-secondary)]">
                {voucher.passengerName}
              </span>
              {voucher.isHolder && (
                <span className="px-2 py-0.5 rounded-full bg-[var(--ds-primary-50)] text-[var(--ds-primary)] text-[11px] font-semibold">
                  Titular
                </span>
              )}
            </div>

            <div className="inline-flex items-center gap-2 min-w-0">
              <span className="text-xs desk:text-sm text-[var(--ds-gray-700)]">Voucher:</span>
              <span className="font-mono text-sm desk:text-base font-semibold text-[var(--ds-secondary)] tabular-nums truncate">
                {voucher.voucherNumber}
              </span>
              <Tooltip label={copiedId === itemId ? '¡Copiado!' : 'Copiar voucher'} align="end">
                <button
                  type="button"
                  onClick={() => onCopyVoucher(itemId, voucher.voucherNumber, 'Voucher copiado')}
                  aria-label={`Copiar voucher de ${voucher.passengerName}: ${voucher.voucherNumber}`}
                  className="inline-flex items-center justify-center w-8 h-8 rounded-md text-[var(--ds-primary)] hover:bg-[var(--ds-primary-50)] transition-colors shrink-0 cursor-pointer"
                >
                  {copiedId === itemId ? (
                    <Check
                      className="w-4 h-4 text-[var(--ds-success-600)]"
                      aria-hidden="true"
                    />
                  ) : (
                    <Copy className="w-4 h-4" aria-hidden="true" />
                  )}
                </button>
              </Tooltip>
            </div>
          </div>
        </li>
      );
    })}
  </ul>
);
