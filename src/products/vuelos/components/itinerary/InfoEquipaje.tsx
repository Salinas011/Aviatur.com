import React from 'react';
import { Backpack, Briefcase, Luggage } from 'lucide-react';
import type { BaggageItem } from '../../utils/itineraryUtils';

const BAGGAGE_ICONS = {
  personal: Backpack,
  cabin: Briefcase,
  checked: Luggage,
};

interface InfoEquipajeProps {
  item: BaggageItem;
}

/** Vuelos / Org / InfoEquipaje (Figma 928:88736). */
export const InfoEquipaje: React.FC<InfoEquipajeProps> = ({ item }) => {
  const Icon = BAGGAGE_ICONS[item.key];
  return (
    <div
      className={`border border-[var(--ds-gray-200)] rounded-2xl px-3 py-2 flex items-center gap-1.5 min-w-0 transition-colors duration-200 ${
        item.included
          ? 'bg-[var(--ds-white)] hover:border-[var(--ds-primary)]/40'
          : 'bg-[var(--ds-gray-50)]'
      }`}
    >
      <Icon
        className={`w-6 h-6 shrink-0 ${
          item.included ? 'text-[var(--ds-secondary)]' : 'text-[var(--ds-gray-600)]'
        }`}
        aria-hidden="true"
      />
      <div
        className={`min-w-0 flex flex-col font-semibold leading-normal text-sm tablet:text-base ${
          item.included ? 'text-[var(--ds-secondary)]' : 'text-[var(--ds-gray-600)]'
        }`}
      >
        <span className="truncate">{item.label}</span>
        <span>{item.detail}</span>
      </div>
    </div>
  );
};
