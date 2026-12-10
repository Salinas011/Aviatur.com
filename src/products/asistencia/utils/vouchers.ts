import type { Reservation } from '@shared/types';
import type { ReferenceDisplay } from '@products/types';

/**
 * Resuelve los vouchers individuales de asistencia médica por asegurado
 * y el badge de conteo adicional (+N).
 */
export function resolveAssistanceReference(res: Reservation): Partial<ReferenceDisplay> {
  const vouchers = res.assistanceVouchers?.length ? res.assistanceVouchers : undefined;
  const extraVouchers = vouchers && vouchers.length > 1 ? vouchers.length - 1 : 0;

  return {
    badgeText:
      extraVouchers > 0
        ? `(+${extraVouchers} ${extraVouchers === 1 ? 'voucher' : 'vouchers'})`
        : undefined,
    vouchers,
  };
}
