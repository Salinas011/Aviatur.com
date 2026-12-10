import React from 'react';
import { HotelModalShell } from './HotelModalShell';

interface HotelTaxesModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const HotelTaxesModal: React.FC<HotelTaxesModalProps> = ({ isOpen, onClose }) => {
  return (
    <HotelModalShell
      isOpen={isOpen}
      onClose={onClose}
      ariaLabel="Detalle de cargos e impuestos aplicados"
      maxWidthClass="max-w-[560px]"
    >
      <div className="space-y-3">
        <h2 className="text-xl font-bold text-[var(--ds-primary)]">
          Detalle de cargos e impuestos aplicados
        </h2>
        <p className="text-sm text-[var(--ds-gray-800)] leading-relaxed">
          Los impuestos son tasas de recuperación de impuestos que se pagan a los proveedores (por
          ejemplo, hoteles). Para obtener más información, consulte nuestras condiciones de uso.
          Las tasas de servicio se retienen como compensación por la gestión de su reserva y pueden
          incluir las tasas cobradas por los proveedores.
        </p>
      </div>
    </HotelModalShell>
  );
};
