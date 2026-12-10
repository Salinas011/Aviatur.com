import { useEffect } from 'react';

/**
 * Bloquea el scroll del documento (`html`) mientras un modal está abierto
 * sin convertir `body` en contenedor de scroll (preservando `position: sticky`).
 */
export function useScrollLock(locked: boolean): void {
  useEffect(() => {
    if (!locked) return;
    const root = document.documentElement;
    const prevOverflow = root.style.overflow;
    root.style.overflow = 'hidden';
    return () => {
      root.style.overflow = prevOverflow;
    };
  }, [locked]);
}
