import React from 'react';

interface TooltipProps {
  label: string;
  align?: 'center' | 'end';
  children: React.ReactNode;
}

/**
 * Aviatur-branded floating tooltip (white pill, #005CB9 text, bottom caret)
 * shown smoothly on hover and keyboard focus-within.
 */
export const Tooltip: React.FC<TooltipProps> = ({
  label,
  align = 'center',
  children,
}) => {
  const positionClass =
    align === 'end'
      ? 'right-0'
      : 'left-1/2 -translate-x-1/2';

  const caretClass =
    align === 'end'
      ? 'right-3.5'
      : 'left-1/2 -translate-x-1/2';

  return (
    <span className="relative inline-flex group/tip">
      {children}
      <span
        role="tooltip"
        className={`pointer-events-none absolute bottom-full mb-2 ${positionClass} z-30 px-3 py-1.5 rounded-xl bg-white text-[#005CB9] text-xs font-medium whitespace-nowrap border border-gray-100 shadow-[0_4px_16px_rgba(4,42,68,0.14)] opacity-0 translate-y-1 group-hover/tip:opacity-100 group-hover/tip:translate-y-0 group-focus-within/tip:opacity-100 group-focus-within/tip:translate-y-0 transition-all duration-150`}
      >
        {label}
        <span
          aria-hidden="true"
          className={`absolute -bottom-1 ${caretClass} w-2.5 h-2.5 rotate-45 bg-white border-r border-b border-gray-100`}
        />
      </span>
    </span>
  );
};
