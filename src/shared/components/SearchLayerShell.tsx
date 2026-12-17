import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { FundamentalsIcon } from '@shared/components/FundamentalsIcon';
import { useScrollLock } from '@shared/utils/useScrollLock';
import { useViewportPopoverPosition } from '@shared/utils/useViewportPopoverPosition';

export interface SearchLayerShellProps {
  open: boolean;
  isMobileViewport: boolean;
  title: string;
  align?: 'left' | 'right' | 'center';
  widthClass?: string;
  maxHeightClass?: string;
  onClose: () => void;
  children: React.ReactNode;
}

/**
 * Renders popover panels inline on Tablet/Desk and portals them to document.body
 * as a clean bottom-sheet modal (matching LoginModal) on Phone (<= 720px).
 */
export const SearchLayerShell: React.FC<SearchLayerShellProps> = ({
  open,
  isMobileViewport,
  title,
  align = 'left',
  widthClass = 'tablet:w-80',
  maxHeightClass = 'tablet:max-h-[460px]',
  onClose,
  children,
}) => {
  const [prevOpen, setPrevOpen] = useState(open);
  const [shouldRender, setShouldRender] = useState(open);
  const [isClosing, setIsClosing] = useState(false);
  const popoverRef = useRef<HTMLDivElement>(null);
  const { shiftX, openAbove } = useViewportPopoverPosition(
    shouldRender && !isClosing,
    popoverRef,
    !isMobileViewport
  );

  if (open !== prevOpen) {
    setPrevOpen(open);
    if (open) {
      setShouldRender(true);
      setIsClosing(false);
    } else if (shouldRender) {
      setIsClosing(true);
    }
  }

  useEffect(() => {
    if (!isClosing) return;
    const durationMs = isMobileViewport ? 200 : 160;
    const timer = window.setTimeout(() => {
      setShouldRender(false);
      setIsClosing(false);
    }, durationMs);
    return () => window.clearTimeout(timer);
  }, [isClosing, isMobileViewport]);

  useScrollLock(open && isMobileViewport);

  if (!shouldRender) return null;

  const alignClass =
    align === 'right'
      ? 'tablet:right-0 tablet:left-auto'
      : align === 'center'
        ? 'tablet:left-1/2 tablet:-translate-x-1/2'
        : align === 'left'
          ? 'tablet:left-0 tablet:right-auto'
          : '';

  if (isMobileViewport && typeof document !== 'undefined') {
    return createPortal(
      <div
        data-search-portal="true"
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => {
          e.stopPropagation();
          onClose();
        }}
        className={`fixed inset-0 z-[9990] flex items-end justify-center pt-16 bg-black/50 backdrop-blur-[2px] ${
          isClosing ? 'animate-fade-out pointer-events-none' : 'animate-fade-in'
        }`}
      >
        <div
          onClick={(e) => e.stopPropagation()}
          className={`relative w-full h-[80dvh] max-h-[85dvh] mt-auto rounded-t-3xl bg-[var(--ds-white)] shadow-2xl flex flex-col ${
            isClosing ? 'animate-sheet-down' : 'animate-sheet-up'
          }`}
        >
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onClose();
            }}
            aria-label={`Cerrar ${title.toLowerCase()}`}
            className="absolute -top-14 right-4 w-11 h-11 rounded-full bg-[var(--ds-white)] shadow-lg flex items-center justify-center text-[var(--ds-secondary)] hover:bg-[var(--ds-surface)] transition-colors cursor-pointer"
          >
            <FundamentalsIcon name="close" className="w-4 h-4" />
          </button>

          <header className="px-5 pt-5 pb-3 border-b border-[var(--ds-gray-200)] shrink-0">
            <h2 className="text-base font-bold text-[var(--ds-secondary)] text-center truncate">
              {title}
            </h2>
          </header>

          <div className="flex-1 min-h-0 overflow-y-auto px-5 pt-4 pb-0 flex flex-col">
            {children}
          </div>
        </div>
      </div>,
      document.body
    );
  }

  return (
    <div
      ref={popoverRef}
      role="dialog"
      aria-label={title}
      onClick={(e) => e.stopPropagation()}
      style={{
        translate: shiftX !== 0 ? `${shiftX}px 0` : undefined,
      }}
      className={`absolute ${
        openAbove ? 'bottom-[calc(100%+8px)] top-auto' : 'top-[calc(100%+8px)]'
      } z-50 bg-[var(--ds-white)] rounded-2xl border border-[var(--ds-gray-200)] shadow-[var(--ds-shadow-lg)] p-4 overflow-y-auto ${
        isClosing ? 'animate-scale-out pointer-events-none' : 'animate-scale-in'
      } ${alignClass} ${widthClass} ${maxHeightClass}`}
    >
      {children}
    </div>
  );
};
