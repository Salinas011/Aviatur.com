import React from 'react';
import type { RoutePath } from '@shared/types';

interface ModuleSkeletonProps {
  route: RoutePath;
}

/**
 * Skeleton loader shown briefly when switching between dashboard modules
 * to simulate async data fetching and keep transitions smooth.
 */
export const ModuleSkeleton: React.FC<ModuleSkeletonProps> = ({ route }) => {
  const isProfile = route === 'dashboard/mi-cuenta';
  const isListModule =
    route === 'dashboard/mis-reservas' ||
    route === 'dashboard/facturacion' ||
    route === 'dashboard/mis-tarjetas' ||
    route === 'dashboard/mis-pasajeros';

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Cargando módulo"
      className="space-y-6 animate-fade-in"
    >
      <span className="sr-only">Cargando información del módulo...</span>

      {/* Top subtle loading bar + status pill */}
      <div className="flex items-center justify-between gap-4">
        <div className="space-y-2.5 flex-1 max-w-md">
          <div className="h-7 w-48 tablet:w-64 rounded-lg bg-slate-200/90 animate-pulse" />
          <div className="h-4 w-72 tablet:w-96 max-w-full rounded-md bg-slate-200/70 animate-pulse" />
        </div>
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#EBF4FD] border border-[#005CB9]/15 text-[#005CB9] text-xs font-medium shrink-0">
          <span
            aria-hidden="true"
            className="w-3.5 h-3.5 rounded-full border-2 border-[#005CB9]/30 border-t-[#005CB9] animate-spin"
          />
          <span className="hidden tablet:inline">Cargando...</span>
        </div>
      </div>

      {isProfile ? (
        /* Profile overview skeleton */
        <div className="space-y-5">
          <div className="bg-white rounded-2xl border border-[#EBEBEB] p-5 tablet:p-6 animate-pulse">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-full bg-slate-200 shrink-0" />
              <div className="space-y-2 flex-1">
                <div className="h-5 w-44 rounded bg-slate-200" />
                <div className="h-3.5 w-56 max-w-full rounded bg-slate-100" />
              </div>
              <div className="hidden tablet:block h-9 w-28 rounded-full bg-slate-200" />
            </div>
          </div>

          <div className="grid grid-cols-1 tablet:grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-5">
            {[0, 1, 2].map((item) => (
              <div
                key={item}
                className={`bg-white rounded-2xl border border-[#EBEBEB] p-5 space-y-4 animate-pulse ${item === 2 ? 'tablet:col-span-2 desk:col-span-1' : ''}`}
              >
                <div className="flex items-center justify-between">
                  <div className="h-5 w-36 rounded bg-slate-200" />
                  <div className="h-6 w-20 rounded-full bg-slate-100" />
                </div>
                <div className="space-y-2.5">
                  <div className="h-3.5 w-full rounded bg-slate-100" />
                  <div className="h-3.5 w-4/5 rounded bg-slate-100" />
                  <div className="h-3.5 w-3/5 rounded bg-slate-100" />
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        /* List / cards module skeleton */
        <div className="space-y-4">
          {isListModule && (
            <div className="flex flex-col tablet:flex-row tablet:items-center justify-between gap-3">
              <div className="h-11 w-full tablet:max-w-xs rounded-xl bg-white border border-gray-200/80 animate-pulse" />
              <div className="h-11 w-full tablet:w-44 rounded-full bg-slate-200/80 animate-pulse" />
            </div>
          )}

          <div className="grid grid-cols-1 tablet:grid-cols-[repeat(auto-fill,minmax(300px,1fr))] gap-5">
            {[0, 1, 2, 3].map((card) => (
              <div
                key={card}
                className={`bg-white rounded-2xl border border-[#EBEBEB] p-5 space-y-4 animate-pulse ${card === 3 ? 'desk:hidden wide:block' : ''}`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-slate-200 shrink-0" />
                    <div className="space-y-2">
                      <div className="h-4 w-36 rounded bg-slate-200" />
                      <div className="h-3 w-24 rounded bg-slate-100" />
                    </div>
                  </div>
                  <div className="h-6 w-16 rounded-full bg-slate-100" />
                </div>
                <div className="pt-2 border-t border-gray-100 space-y-2">
                  <div className="h-3.5 w-full rounded bg-slate-100" />
                  <div className="h-3.5 w-2/3 rounded bg-slate-100" />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
