/**
 * Helper seguro para Microsoft Clarity (analítica de UX sin datos personales).
 * Solo se inicializa si existe `VITE_CLARITY_PROJECT_ID` en las variables de entorno.
 */

type ClarityMethod = 'event' | 'set' | 'consent' | 'upgrade';

type ClarityFn = ((method: ClarityMethod, ...args: unknown[]) => void) & {
  q?: unknown[];
};

declare global {
  interface Window {
    clarity?: ClarityFn;
  }
}

let isInitialized = false;

function isBrowser(): boolean {
  return typeof window !== 'undefined' && typeof document !== 'undefined';
}

/**
 * Inicializa el script de Microsoft Clarity solo si se configuró `VITE_CLARITY_PROJECT_ID`.
 * No se quema ningún ID de producción en el código fuente.
 */
export function initClarity(): void {
  if (!isBrowser() || isInitialized) return;

  const projectId = import.meta.env.VITE_CLARITY_PROJECT_ID?.trim();
  if (!projectId) return;

  isInitialized = true;

  if (!window.clarity) {
    const clarityStub: ClarityFn = (...args: unknown[]) => {
      clarityStub.q = clarityStub.q || [];
      clarityStub.q.push(args);
    };
    window.clarity = clarityStub;
  }

  const scriptId = 'ms-clarity-script';
  if (document.getElementById(scriptId)) return;

  const script = document.createElement('script');
  script.id = scriptId;
  script.async = true;
  script.src = `https://www.clarity.ms/tag/${encodeURIComponent(projectId)}`;

  const firstScript = document.getElementsByTagName('script')[0];
  if (firstScript?.parentNode) {
    firstScript.parentNode.insertBefore(script, firstScript);
  } else {
    document.head.appendChild(script);
  }
}

/**
 * Registra un evento anónimo de interacción en Clarity (sin PII).
 */
export function trackClarityEvent(eventName: string): void {
  if (!isBrowser() || typeof window.clarity !== 'function') return;
  window.clarity('event', eventName);
}

/**
 * Asigna un tag de contexto no sensible (ej. ruta o vertical activa).
 */
export function setClarityTag(key: string, value: string): void {
  if (!isBrowser() || typeof window.clarity !== 'function') return;
  window.clarity('set', key, value);
}

/**
 * Notifica a Clarity el estado de consentimiento de cookies.
 */
export function setClarityConsent(granted = true): void {
  if (!isBrowser() || typeof window.clarity !== 'function') return;
  window.clarity('consent', granted);
}
