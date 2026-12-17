import React, { useEffect, useId, useRef, useState } from 'react';
import { FundamentalsIcon } from '@shared/components/FundamentalsIcon';
import { useViewportPopoverPosition } from '@shared/utils/useViewportPopoverPosition';

const SelectionIndicator: React.FC<{ selected: boolean }> = ({ selected }) => (
  <span
    aria-hidden="true"
    className={`w-4 h-4 shrink-0 rounded-full flex items-center justify-center border transition-colors ${
      selected
        ? 'bg-[var(--ds-primary)] border-[var(--ds-primary)] text-[var(--ds-white)]'
        : 'bg-[var(--ds-white)] border-[var(--ds-gray-400)]'
    }`}
  >
    {selected && <FundamentalsIcon name="check" className="w-2.5 h-2.5" />}
  </span>
);

export interface StyledSelectOption {
  value: string;
  label: string;
}

interface StyledSelectProps {
  id?: string;
  value: string;
  options: StyledSelectOption[];
  placeholder?: string;
  ariaLabel?: string;
  hasError?: boolean;
  disabled?: boolean;
  align?: 'left' | 'right';
  size?: 'md' | 'compact';
  variant?: 'bordered' | 'inline';
  className?: string;
  onChange: (value: string) => void;
}

export const StyledSelect: React.FC<StyledSelectProps> = ({
  id,
  value,
  options,
  placeholder = 'Seleccionar',
  ariaLabel,
  hasError = false,
  disabled = false,
  align = 'right',
  size = 'md',
  variant = 'bordered',
  className = '',
  onChange,
}) => {
  const generatedId = useId();
  const controlId = id || generatedId;
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const listboxRef = useRef<HTMLDivElement>(null);
  const { shiftX, openAbove } = useViewportPopoverPosition(open, listboxRef);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (event: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  const selectedOption = options.find((opt) => opt.value === value);
  const displayLabel = selectedOption ? selectedOption.label : placeholder;

  const triggerSizeClass =
    size === 'compact'
      ? 'min-h-[2.75rem] tablet:min-h-[2rem] px-2.5 text-xs rounded-lg'
      : 'min-h-[2.75rem] px-3 text-sm rounded-[var(--ds-radius-8)]';

  return (
    <div ref={rootRef} className={`relative ${className}`}>
      <button
        id={controlId}
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel}
        onClick={(e) => {
          e.stopPropagation();
          if (!disabled) setOpen((prev) => !prev);
        }}
        className={`w-full flex items-center justify-between gap-2 border transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--ds-primary)] focus-visible:outline-offset-2 ${triggerSizeClass} ${
          disabled
            ? 'bg-[var(--ds-surface)] border-[var(--ds-gray-200)] text-[var(--ds-gray-600)] cursor-not-allowed'
            : hasError
              ? 'bg-[var(--ds-white)] border-[var(--ds-destructive)] text-[var(--ds-destructive)]'
              : open
                ? 'bg-[var(--ds-white)] border-[var(--ds-secondary)] text-[var(--ds-secondary)]'
                : variant === 'inline'
                  ? 'bg-transparent border-transparent text-[var(--ds-secondary)] hover:bg-[var(--ds-white)]/80'
                  : 'bg-[var(--ds-white)] border-[var(--color-avia-border)] text-[var(--ds-secondary)] hover:border-[var(--ds-gray-500)]'
        }`}
      >
        <span className={`truncate font-medium ${!selectedOption ? 'text-[var(--ds-gray-700)]' : ''}`}>
          {displayLabel}
        </span>
        <FundamentalsIcon
          name="keyboard_arrow_down"
          className={`w-4 h-4 shrink-0 text-[var(--ds-gray-700)] transition-transform duration-200 ${
            open ? 'rotate-180 text-[var(--ds-primary)]' : ''
          }`}
        />
      </button>

      {open && (
        <div
          ref={listboxRef}
          role="listbox"
          aria-label={ariaLabel || placeholder}
          onClick={(e) => e.stopPropagation()}
          style={{
            translate: shiftX !== 0 ? `${shiftX}px 0` : undefined,
          }}
          className={`absolute ${
            align === 'right' ? 'right-0' : 'left-0'
          } ${
            openAbove ? 'bottom-[calc(100%+0.375rem)] top-auto' : 'top-[calc(100%+0.375rem)]'
          } z-[60] min-w-full w-max max-w-[220px] max-h-52 overflow-y-auto rounded-xl border border-[var(--ds-gray-200)] bg-[var(--ds-white)] p-1.5 space-y-1 shadow-[var(--ds-shadow-lg)] animate-dropdown-in`}
        >
          {options.map((opt) => {
            const active = opt.value === value;
            return (
              <button
                key={opt.value}
                type="button"
                role="option"
                aria-selected={active}
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
                className={`w-full flex items-center justify-between gap-3 px-2.5 min-h-[2.5rem] rounded-lg text-sm transition-colors cursor-pointer ${
                  active
                    ? 'bg-[var(--ds-primary-25)] text-[var(--ds-primary)] font-semibold'
                    : 'text-[var(--ds-secondary)] font-normal hover:bg-[var(--ds-surface)]'
                }`}
              >
                <span className="truncate">{opt.label}</span>
                <SelectionIndicator selected={active} />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
