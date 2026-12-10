import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { Button } from './Button';
import { useScrollLock } from '@shared/utils/useScrollLock';

interface ConfirmModalProps {
  isOpen: boolean;
  title: string;
  description: React.ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: 'danger' | 'warning' | 'primary';
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmModal: React.FC<ConfirmModalProps> = ({
  isOpen,
  title,
  description,
  confirmLabel = 'Eliminar de todas formas',
  cancelLabel = 'Cancelar',
  variant = 'danger',
  onConfirm,
  onCancel,
}) => {
  useScrollLock(isOpen);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onCancel]);

  if (!isOpen) return null;

  const confirmToneClass =
    variant === 'danger'
      ? 'text-[#AC1D1D] hover:text-[#8A1414] hover:bg-rose-50'
      : variant === 'warning'
        ? 'text-amber-800 hover:text-amber-950 hover:bg-amber-50'
        : 'text-[#005CB9] hover:text-[#042A44] hover:bg-[#EBF4FD]';

  return createPortal(
    <div
      onClick={onCancel}
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-50 flex items-end tablet:items-center justify-center overflow-y-auto pt-16 pb-0 tablet:pb-8 px-0 tablet:px-4 bg-black/50 backdrop-blur-[2px] animate-fade-in"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-t-3xl tablet:rounded-3xl max-w-none tablet:max-w-[460px] w-full px-7 py-8 shadow-2xl relative mt-auto tablet:my-auto text-center animate-sheet-up tablet:animate-scale-in"
      >
        {/* Floating X close button outside top-right (44x44px touch target) */}
        <button
          type="button"
          onClick={onCancel}
          className="absolute -top-14 tablet:-top-12 right-4 tablet:right-0 w-11 h-11 rounded-full bg-white shadow-lg flex items-center justify-center text-[#042A44] hover:bg-gray-50 transition-colors cursor-pointer"
          aria-label="Cerrar"
        >
          <X className="w-4 h-4" />
        </button>

        <h3 className="text-lg font-bold text-[#042A44]">{title}</h3>

        <div className="text-xs sm:text-sm text-[#5A5A5A] mt-3 mb-7 leading-relaxed">
          {description}
        </div>

        <div className="flex flex-col-reverse tablet:flex-row items-center justify-center gap-3 tablet:gap-6">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={onCancel}
            className="w-full tablet:w-auto px-7"
          >
            {cancelLabel}
          </Button>
          <button
            type="button"
            onClick={onConfirm}
            className={`w-full tablet:w-auto min-h-[44px] text-xs tablet:text-sm font-bold rounded-full transition-colors cursor-pointer px-4 py-2 whitespace-nowrap ${confirmToneClass}`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};
