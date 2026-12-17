import { useLayoutEffect, useState, type RefObject } from 'react';

interface PopoverPositionResult {
  shiftX: number;
  openAbove: boolean;
}

const VIEWPORT_PADDING = 16;

/**
 * Computes horizontal clamping (to stay within 16px of viewport edges)
 * and vertical flip (opening above the trigger when space below is tight).
 */
export const useViewportPopoverPosition = (
  isOpen: boolean,
  popoverRef: RefObject<HTMLElement | null>,
  enabled = true
): PopoverPositionResult => {
  const [position, setPosition] = useState<PopoverPositionResult>({
    shiftX: 0,
    openAbove: false,
  });

  useLayoutEffect(() => {
    if (!isOpen || !enabled) {
      setPosition({ shiftX: 0, openAbove: false });
      return;
    }

    const measure = () => {
      const el = popoverRef.current;
      if (!el) return;

      const rect = el.getBoundingClientRect();
      const vw = window.innerWidth;
      const vh = window.innerHeight;

      // Reset offset before computing delta from current base alignment
      let nextShiftX = 0;
      const currentTranslateX = Number(el.dataset.shiftX || '0');
      const baseLeft = rect.left - currentTranslateX;
      const baseRight = rect.right - currentTranslateX;

      if (baseRight > vw - VIEWPORT_PADDING) {
        nextShiftX = vw - VIEWPORT_PADDING - baseRight;
      }
      if (baseLeft + nextShiftX < VIEWPORT_PADDING) {
        nextShiftX += VIEWPORT_PADDING - (baseLeft + nextShiftX);
      }

      const parentRect = el.parentElement?.getBoundingClientRect();
      let nextOpenAbove = false;
      if (parentRect) {
        const spaceBelow = vh - parentRect.bottom - VIEWPORT_PADDING;
        const spaceAbove = parentRect.top - VIEWPORT_PADDING;
        if (rect.height > spaceBelow && spaceAbove > spaceBelow && rect.height <= spaceAbove) {
          nextOpenAbove = true;
        }
      }

      el.dataset.shiftX = String(Math.round(nextShiftX));
      setPosition((prev) =>
        prev.shiftX === Math.round(nextShiftX) && prev.openAbove === nextOpenAbove
          ? prev
          : { shiftX: Math.round(nextShiftX), openAbove: nextOpenAbove }
      );
    };

    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [isOpen, enabled, popoverRef]);

  return position;
};
