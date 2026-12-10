import type { CurrencyCode } from '@shared/types';

const RATES: Record<CurrencyCode, number> = {
  COP: 1,
  USD: 1 / 4200,
  EUR: 1 / 4550,
};

export function formatCurrency(amountCOP: number, currency: CurrencyCode, withDecimals = false): string {
  const converted = amountCOP * RATES[currency];
  const decimals = currency === 'COP' ? (withDecimals ? 2 : 0) : 2;
  const formatted = converted.toLocaleString('es-CO', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  return `$${formatted} ${currency}`;
}

export function isCardExpired(expiry: string): boolean {
  const match = expiry.match(/^(\d{2})\/(\d{2})$/);
  if (!match) return false;
  const month = Number(match[1]);
  const year = 2000 + Number(match[2]);
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;
  return year < currentYear || (year === currentYear && month < currentMonth);
}
