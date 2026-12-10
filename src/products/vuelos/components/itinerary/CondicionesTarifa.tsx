import React from 'react';
import type { FlightFarePolicy } from '../../types';

interface CondicionesTarifaProps {
  policies: FlightFarePolicy[];
}

/** Vuelos / Org / CondicionesTarifa (Figma 928:89059). */
export const CondicionesTarifa: React.FC<CondicionesTarifaProps> = ({ policies }) => (
  <div className="bg-[var(--ds-white)] border border-[var(--ds-gray-200)] rounded-2xl p-4 desk:p-6 space-y-4">
    <h3 className="text-base font-bold text-[var(--ds-secondary)]">Políticas y Cancelaciones</h3>
    <div className="space-y-2 text-[var(--ds-gray-800)]">
      {policies.map((pol) => (
        <div key={pol.passengerType} className="space-y-1">
          <span className="block text-sm tablet:text-base font-bold text-[var(--ds-secondary)]">
            {pol.passengerType}
          </span>
          <ul className="list-disc pl-5 space-y-0.5 text-sm tablet:text-base">
            <li>
              <strong className="font-semibold text-[var(--ds-gray-800)]">Cambios:</strong> {pol.changes}
            </li>
            <li>
              <strong className="font-semibold text-[var(--ds-gray-800)]">Reembolsos:</strong> {pol.refunds}
            </li>
          </ul>
        </div>
      ))}
    </div>
  </div>
);
