import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { useScrollLock } from '@shared/utils/useScrollLock';

interface HotelModalShellProps {
  isOpen: boolean;
  onClose: () => void;
  ariaLabel: string;
  maxWidthClass?: string;
  children: React.ReactNode;
}

/**
 * Contenedor modal accesible con bloqueo de scroll, cierre con Escape
 * y botón flotante superior derecho según el diseño de Figma.
 */
export const HotelModalShell: React.FC<HotelModalShellProps> = ({
  isOpen,
  onClose,
  ariaLabel,
  maxWidthClass = 'max-w-[580px]',
  children,
}) => {
  useScrollLock(isOpen);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end tablet:items-center justify-center bg-black/50 backdrop-blur-[2px] p-0 tablet:p-6 animate-[fadeIn_0.15s_ease-out]"
      role="dialog"
      aria-modal="true"
      aria-label={ariaLabel}
      onClick={onClose}
    >
      <div
        className={`relative w-full ${maxWidthClass} max-h-[90dvh] flex flex-col`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-end mb-2.5 px-4 tablet:px-0">
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar ventana"
            className="w-11 h-11 rounded-full bg-white hover:bg-[var(--ds-surface)] text-[var(--ds-secondary)] shadow-md flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="bg-white rounded-t-2xl tablet:rounded-2xl shadow-[var(--ds-shadow-lg)] overflow-y-auto p-5 tablet:p-6">
          {children}
        </div>
      </div>
    </div>
  );
};
