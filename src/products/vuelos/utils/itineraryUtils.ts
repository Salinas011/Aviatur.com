export interface BaggageItem {
  key: 'personal' | 'cabin' | 'checked';
  label: string;
  detail: string;
  included: boolean;
}

export const parseBaggageItems = (baggage?: string): BaggageItem[] => {
  const normalized = (baggage ?? '').toLowerCase();
  const hasCarryOn = normalized.includes('mano') || normalized.includes('cabina');
  const checkedMatch = normalized.match(/(\d+)\s*bodega/);
  const checkedCount = checkedMatch
    ? Number(checkedMatch[1])
    : normalized.includes('bodega')
      ? 1
      : 0;

  return [
    {
      key: 'personal',
      label: 'Personal (x1)',
      detail: '5 KG',
      included: true,
    },
    {
      key: 'cabin',
      label: hasCarryOn ? 'Cabina (x1)' : 'Cabina (x0)',
      detail: '10 KG',
      included: hasCarryOn,
    },
    {
      key: 'checked',
      label: `Bodega (x${checkedCount})`,
      detail: '23 KG',
      included: checkedCount > 0,
    },
  ];
};

export const formatInlineBaggage = (baggage?: string): string => {
  const items = parseBaggageItems(baggage).filter((item) => item.included);
  if (items.length === 0) return 'Solo artículo personal';
  return items.map((item) => `${item.label} (${item.detail})`).join(' · ');
};
