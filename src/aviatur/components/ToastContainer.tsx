import React from 'react';
import { useApp } from '../context/AppContext';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export const ToastContainer: React.FC = () => {
  const { toasts, removeToast, isLoginModalOpen, selectedReservation, currentRoute } = useApp();

  if (toasts.length === 0) return null;

  const hasModalOpen = isLoginModalOpen || Boolean(selectedReservation);
  const isDashboardMobile = currentRoute.startsWith('dashboard/') && !hasModalOpen;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed z-[100] flex flex-col gap-2 pointer-events-none left-4 right-4 tablet:bottom-auto tablet:left-auto tablet:right-6 tablet:w-96 ${
        isDashboardMobile ? 'bottom-20' : 'bottom-4'
      } ${hasModalOpen ? 'tablet:top-4' : 'tablet:top-[4.75rem]'}`}
    >
      {toasts.map((toast) => {
        const accentBorder =
          toast.type === 'success'
            ? 'border-l-[#008767]'
            : toast.type === 'error'
              ? 'border-l-[#AC1D1D]'
              : 'border-l-[#005CB9]';

        const iconColor =
          toast.type === 'success'
            ? 'text-[#008767]'
            : toast.type === 'error'
              ? 'text-[#AC1D1D]'
              : 'text-[#005CB9]';

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-center gap-3 px-3.5 py-2.5 rounded-xl border border-gray-200 border-l-4 ${accentBorder} shadow-lg bg-white animate-slide-in`}
          >
            <span className={`shrink-0 ${iconColor}`} aria-hidden="true">
              {toast.type === 'success' && <CheckCircle2 className="w-[18px] h-[18px]" />}
              {toast.type === 'error' && <AlertCircle className="w-[18px] h-[18px]" />}
              {toast.type === 'info' && <Info className="w-[18px] h-[18px]" />}
            </span>

            <div className="flex-1 min-w-0">
              <h4 className="text-xs font-bold text-[#042A44] leading-snug">{toast.title}</h4>
              <p className="text-xs text-[#5A5A5A] mt-0.5 leading-snug">{toast.message}</p>
            </div>

            <button
              type="button"
              onClick={() => removeToast(toast.id)}
              className="text-gray-400 hover:text-[#042A44] min-w-[2.75rem] min-h-[2.75rem] flex items-center justify-center -mr-2 rounded-lg transition-colors cursor-pointer shrink-0"
              aria-label="Cerrar notificación"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
