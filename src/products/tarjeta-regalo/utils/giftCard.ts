import type { Reservation } from '@shared/types';
import { addOneCalendarYear, normalizeToIsoDate } from '@shared/utils/date';
import type { ReservationCategoryMeta, ReservationDetailField } from '@products/types';

export function getGiftCardDates(res: Reservation): {
  issueDate: string;
  validUntil: string;
} {
  const issueDate = normalizeToIsoDate(res.issueDate ?? res.purchaseDate);
  return {
    issueDate,
    validUntil: addOneCalendarYear(issueDate),
  };
}

/** Una Tarjeta Regalo aprobada siempre se clasifica en Historial / Finalizadas. */
export function isGiftCardEffectiveUpcoming(res: Reservation): boolean {
  if (res.status === 'Aprobada') {
    return false;
  }
  return res.isUpcoming && res.status !== 'Cancelada';
}

export function buildGiftCardDetailFields(
  res: Reservation,
  meta: ReservationCategoryMeta
): ReservationDetailField[] {
  const fields: ReservationDetailField[] = [];
  const d = res.tripDetails;

  if (d) {
    const { issueDate, validUntil } = getGiftCardDates(res);
    fields.push({ label: 'Fecha de emisión', value: issueDate, tabular: true });
    fields.push({ label: 'Válida hasta', value: validUntil, tabular: true });
    if (d.buyerName) {
      fields.push({ label: 'Comprado por', value: d.buyerName });
    }
    if (d.locationSummary) {
      fields.push({ label: meta.locationFieldLabel, value: d.locationSummary });
    }
    fields.push({ label: meta.providerFieldLabel, value: d.providerSummary });
    if (d.redemptionInfo) {
      fields.push({ label: 'Dónde redimir', value: d.redemptionInfo });
    }
  }

  if (res.status !== 'Aprobada') {
    fields.push({ label: 'Observación', value: res.reason });
  }

  return fields;
}
