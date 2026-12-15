import { useEffect } from 'react';

let activeLockCount = 0;
let savedHtmlOverflow = '';

/**
 * Bloquea el scroll del documento (`html`) con conteo de referencias mientras uno o más
 * modales estén abiertos, evitando condiciones de carrera y preservando `position: sticky`.
 */
export function useScrollLock(locked: boolean): void {
  useEffect(() => {
    if (!locked || typeof document === 'undefined') return;
    const root = document.documentElement;

    if (activeLockCount === 0) {
      savedHtmlOverflow = root.style.overflow;
      root.style.overflow = 'hidden';
    }
    activeLockCount += 1;

    return () => {
      activeLockCount = Math.max(0, activeLockCount - 1);
      if (activeLockCount === 0) {
        root.style.overflow = savedHtmlOverflow;
      }
    };
  }, [locked]);
}
