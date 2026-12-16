import React, { useEffect } from 'react';

interface ValidationTooltipProps {
  message: string | null;
  align?: 'center' | 'left' | 'right';
  onDismiss?: () => void;
  autoHideMs?: number;
}

/**
 * Tooltip flotante de error de validación con punta superior (estilo Diseño Aviatur).
 * Se cierra automáticamente tras `autoHideMs` o al hacer clic en cualquier lugar.
 */
export const ValidationTooltip: React.FC<ValidationTooltipProps> = ({
  message,
  align = 'center',
  onDismiss,
  autoHideMs = 4500,
}) => {
  useEffect(() => {
    if (!message || !onDismiss) return;

    const timer = window.setTimeout(() => {
      onDismiss();
    }, autoHideMs);

    const handlePointerDown = () => {
      onDismiss();
    };

    document.addEventListener('mousedown', handlePointerDown);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('mousedown', handlePointerDown);
    };
  }, [message, onDismiss, autoHideMs]);

  if (!message) return null;

  const positionClass =
    align === 'left'
      ? 'left-0'
      : align === 'right'
        ? 'right-0'
        : 'left-1/2 -translate-x-1/2';

  const caretClass =
    align === 'left'
      ? 'left-6'
      : align === 'right'
        ? 'right-6'
        : 'left-1/2 -translate-x-1/2';

  return (
    <div
      role="alert"
      className={`pointer-events-none absolute ${positionClass} top-[calc(100%+0.5rem)] z-50 w-max max-w-[min(17.5rem,calc(100vw-2.5rem))] rounded-xl bg-[var(--ds-destructive-50)] px-3.5 py-2 text-center text-xs font-medium leading-[1.35] text-[var(--ds-destructive)] shadow-[var(--ds-shadow-md)] animate-dropdown-in`}
    >
      <span
        aria-hidden="true"
        className={`absolute -top-1.5 ${caretClass} h-3 w-3 rotate-45 bg-[var(--ds-destructive-50)]`}
      />
      <span className="relative z-10 block">{message}</span>
    </div>
  );
};
