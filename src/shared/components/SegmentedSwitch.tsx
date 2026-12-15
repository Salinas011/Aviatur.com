import { useCallback, useLayoutEffect, useRef } from 'react';
import { FundamentalsIcon, type FundamentalsIconName } from '@shared/components/FundamentalsIcon';

export interface SegmentedSwitchOption<T extends string> {
  value: T;
  label: string;
  icon?: FundamentalsIconName;
}

interface SegmentedSwitchProps<T extends string> {
  ariaLabel: string;
  options: readonly SegmentedSwitchOption<T>[];
  value: T;
  onChange: (value: T) => void;
  role?: 'radiogroup' | 'tablist';
  className?: string;
}

/**
 * Switch segmentado oficial (Figma Componentes-General-Vuelos 1965:8471 / ContenedorTabs)
 * con indicador pill deslizante fluido sobre `--ds-primary-25`.
 */
export function SegmentedSwitch<T extends string>({
  ariaLabel,
  options,
  value,
  onChange,
  role = 'radiogroup',
  className = '',
}: SegmentedSwitchProps<T>) {
  const trackRef = useRef<HTMLDivElement>(null);
  const indicatorRef = useRef<HTMLSpanElement>(null);
  const btnRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const isCompactMulti = options.length > 2;
  const itemRole = role === 'tablist' ? 'tab' : 'radio';

  const syncIndicator = useCallback(() => {
    const activeIdx = options.findIndex((o) => o.value === value);
    const activeBtn = activeIdx >= 0 ? btnRefs.current[activeIdx] : null;
    const indicatorEl = indicatorRef.current;
    if (!activeBtn || !indicatorEl) return;

    indicatorEl.style.width = `${activeBtn.offsetWidth}px`;
    indicatorEl.style.height = `${activeBtn.offsetHeight}px`;
    indicatorEl.style.transform = `translate3d(${activeBtn.offsetLeft - 4}px, 0, 0)`;
    indicatorEl.style.opacity = '1';
  }, [options, value]);

  useLayoutEffect(() => {
    syncIndicator();

    const trackEl = trackRef.current;
    if (!trackEl || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(syncIndicator);
    observer.observe(trackEl);
    for (const btn of btnRefs.current) {
      if (btn) observer.observe(btn);
    }
    return () => observer.disconnect();
  }, [syncIndicator]);

  return (
    <div
      ref={trackRef}
      role={role}
      aria-label={ariaLabel}
      className={`relative inline-flex items-center p-1 rounded-full bg-[var(--ds-primary-25)] max-w-full ${className}`}
    >
      <span
        ref={indicatorRef}
        aria-hidden="true"
        className="absolute left-1 top-1 rounded-full bg-[var(--ds-white)] border border-[var(--ds-gray-200)] shadow-xs pointer-events-none opacity-0 transition-[transform,width] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)]"
      />

      {options.map((opt, idx) => {
        const active = value === opt.value;
        const ariaSelection =
          itemRole === 'tab' ? { 'aria-selected': active } : { 'aria-checked': active };

        return (
          <button
            key={opt.value}
            ref={(el) => {
              btnRefs.current[idx] = el;
            }}
            type="button"
            role={itemRole}
            {...ariaSelection}
            onClick={() => onChange(opt.value)}
            className={`relative z-10 inline-flex items-center justify-center gap-1 whitespace-nowrap rounded-full border border-transparent leading-[1.5] transition-colors duration-200 cursor-pointer active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-[var(--ds-primary)] focus-visible:outline-offset-2 min-h-[2.75rem] tablet:min-h-[2.375rem] py-2 ${
              isCompactMulti
                ? 'px-2.5 tablet:px-3 text-xs tablet:text-sm'
                : 'px-3 text-sm'
            } ${
              active
                ? 'text-[var(--ds-secondary)] font-semibold'
                : 'text-[var(--ds-secondary)] font-normal hover:text-[var(--ds-primary)]'
            }`}
          >
            {opt.icon && (
              <FundamentalsIcon name={opt.icon} className="w-4 h-4 shrink-0" />
            )}
            <span>{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}
