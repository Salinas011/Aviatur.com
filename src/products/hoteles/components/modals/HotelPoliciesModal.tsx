import React from 'react';
import { HotelModalShell } from './HotelModalShell';

interface HotelPoliciesModalProps {
  isOpen: boolean;
  onClose: () => void;
  roomName?: string;
}

export const HotelPoliciesModal: React.FC<HotelPoliciesModalProps> = ({
  isOpen,
  onClose,
  roomName = 'Habitación 1 - Habitación Suite doble cama Suite',
}) => {
  return (
    <HotelModalShell
      isOpen={isOpen}
      onClose={onClose}
      ariaLabel="Condiciones de alojamiento y penalidades"
      maxWidthClass="max-w-[560px]"
    >
      <div className="space-y-4 text-sm text-[var(--ds-secondary)] leading-relaxed">
        <h2 className="text-xl font-bold text-[var(--ds-primary)]">
          Condiciones de alojamiento
        </h2>

        <div className="space-y-3">
          <h3 className="text-base font-bold text-[var(--ds-secondary)]">
            Penalidades y políticas
          </h3>
          <p className="font-semibold text-[var(--ds-secondary)]">{roomName}:</p>

          <p className="text-[var(--ds-secondary)]">
            <strong>Las noches reservadas durante los rangos de fechas</strong> 18/09/2026 al
            23/09/2026 y 25/10/2026 al 02/11/2026{' '}
            <strong>no son reembolsables a partir del momento de la reserva.</strong>
          </p>

          <p className="text-[var(--ds-gray-800)]">
            <strong className="text-[var(--ds-secondary)]">Penalidad 1:</strong> Si cancela
            después del 03/03/2026, se aplicarán gastos por valor de 200 USD además de las noches
            que no sean reembolsables (si aplica).
          </p>

          <p className="text-[var(--ds-gray-800)]">
            <strong className="text-[var(--ds-secondary)]">Penalidad 2:</strong> Si cancela
            después del 09/03/2026, se aplicarán gastos por valor de 250 USD además de las noches
            que no sean reembolsables (si aplica).
          </p>

          <p className="text-[var(--ds-gray-800)]">
            <strong className="text-[var(--ds-secondary)]">Penalidad 3:</strong> Esta tarifa no es
            reembolsable. Se aplicarán gastos por valor de $3.500.000 COP.
          </p>

          <p className="text-xs text-[var(--ds-gray-800)] pt-1">
            *Si tiene dudas sobre las políticas de cancelación de su tarifa, contáctenos.
          </p>
        </div>

        <div className="space-y-2 pt-2 border-t border-[var(--ds-gray-200)]">
          <h3 className="text-base font-bold text-[var(--ds-secondary)]">Observaciones</h3>
          <p className="text-[var(--ds-gray-800)]">
            <strong className="text-[var(--ds-secondary)]">Habitación 1:</strong> Tenga presente
            que en caso de que la reserva tenga penalidad y la misma se haya realizado para
            pasajeros extranjeros, la penalidad deberá abonarse adicionando el IVA correspondiente
            (aun cuando normalmente estén exentos).
          </p>
        </div>
      </div>
    </HotelModalShell>
  );
};
