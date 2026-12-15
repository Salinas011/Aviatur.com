import React from 'react';

interface SearchFormSkeletonProps {
  variant?: 'flight' | 'hotel';
}

/**
 * Skeleton del buscador durante el cambio entre verticales de viaje.
 */
export const SearchFormSkeleton: React.FC<SearchFormSkeletonProps> = ({
  variant = 'flight',
}) => (
  <div
    role="status"
    aria-busy="true"
    aria-label="Cargando buscador"
    className="p-3 tablet:p-4 desk:p-4 wide:px-5 wide:py-4 space-y-3"
  >
    <span className="sr-only">Cargando formulario de búsqueda...</span>
    {/* Pill selector / payment radio placeholder */}
    <div className="h-9 w-60 max-w-full rounded-full avia-skeleton" />

    {variant === 'hotel' ? (
      <div className="flex flex-col desk:flex-row items-stretch desk:items-center gap-2.5">
        <div className="h-14 flex-1 rounded-[var(--ds-radius-8)] avia-skeleton" />
        <div className="hidden tablet:flex gap-2.5 desk:w-[500px] wide:w-[540px] shrink-0">
          <div className="h-14 flex-1 rounded-[var(--ds-radius-8)] avia-skeleton" />
          <div className="h-14 flex-1 rounded-[var(--ds-radius-8)] avia-skeleton" />
        </div>
        <div className="h-14 w-full desk:w-32 rounded-full avia-skeleton shrink-0" />
      </div>
    ) : (
      <>
        <div className="avia-flight-form-row">
          <div className="avia-flight-route-pair grid grid-cols-1 tablet:grid-cols-2 gap-0 tablet:gap-2.5 desk:gap-1.5">
            <div className="h-14 rounded-t-[var(--ds-radius-8)] tablet:rounded-[var(--ds-radius-8)] avia-skeleton" />
            <div className="h-14 rounded-b-[var(--ds-radius-8)] tablet:rounded-[var(--ds-radius-8)] avia-skeleton" />
          </div>
          <div className="hidden tablet:block h-14 rounded-[var(--ds-radius-8)] avia-skeleton" />
          <div className="hidden tablet:block h-14 rounded-[var(--ds-radius-8)] avia-skeleton" />
          <div className="hidden desk:block h-14 w-36 rounded-full avia-skeleton" />
        </div>
        <div className="tablet:hidden h-12 w-full rounded-full avia-skeleton" />
      </>
    )}
  </div>
);

/**
 * Skeleton del cuerpo inferior del Home al alternar entre verticales (ej. Vuelos <-> Hoteles).
 */
export const HomeVerticalContentSkeleton: React.FC = () => (
  <div
    role="status"
    aria-busy="true"
    aria-label="Cargando ofertas destacadas"
    className="bg-[var(--ds-white)] py-6 tablet:py-8 space-y-8 tablet:space-y-12"
  >
    <span className="sr-only">Cargando contenido recomendado...</span>

    {/* Banner skeleton */}
    <section className="max-w-[1280px] mx-auto px-4 tablet:px-8">
      <div className="h-[210px] tablet:h-[235px] w-full rounded-2xl avia-skeleton" />
    </section>

    {/* Carousel cards skeleton */}
    <section className="max-w-[1280px] mx-auto px-4 tablet:px-8 space-y-4">
      <div className="space-y-2">
        <div className="h-6 w-48 rounded-lg avia-skeleton" />
        <div className="h-4 w-72 max-w-full rounded-md avia-skeleton" />
      </div>

      <div className="flex gap-4 overflow-hidden">
        {[0, 1, 2, 3].map((idx) => (
          <div
            key={idx}
            className="w-[74vw] tablet:w-[calc((100%-1rem)/2)] desk:w-[calc((100%-3rem)/4)] shrink-0 rounded-2xl border border-[var(--ds-gray-200)] overflow-hidden bg-[var(--ds-white)]"
          >
            <div className="h-36 w-full avia-skeleton" />
            <div className="p-4 space-y-3">
              <div className="h-4 w-3/5 rounded avia-skeleton" />
              <div className="h-3.5 w-4/5 rounded avia-skeleton" />
              <div className="pt-3 border-t border-[var(--ds-gray-200)]">
                <div className="space-y-1.5">
                  <div className="h-3 w-20 rounded avia-skeleton" />
                  <div className="h-5 w-28 rounded avia-skeleton" />
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  </div>
);

/**
 * Skeleton de tarjetas para la vista de disponibilidad de hoteles.
 */
export const HotelAvailabilitySkeleton: React.FC = () => (
  <div
    role="status"
    aria-busy="true"
    aria-label="Buscando alojamientos disponibles"
    className="space-y-4"
  >
    <span className="sr-only">Buscando alojamientos disponibles...</span>
    {[0, 1, 2].map((idx) => (
      <div
        key={idx}
        className="rounded-[var(--ds-radius-16)] border border-[var(--ds-gray-200)] bg-[var(--ds-white)] p-3.5 tablet:p-4 flex flex-col tablet:flex-row gap-4"
      >
        <div className="w-full tablet:w-56 h-44 tablet:h-40 rounded-xl avia-skeleton shrink-0" />
        <div className="flex-1 flex flex-col justify-between gap-3 py-1">
          <div className="space-y-2.5">
            <div className="flex items-center gap-1">
              <div className="h-3.5 w-24 rounded avia-skeleton" />
            </div>
            <div className="h-5 w-3/4 rounded-md avia-skeleton" />
            <div className="h-3.5 w-1/2 rounded avia-skeleton" />
            <div className="h-6 w-40 rounded-full avia-skeleton" />
          </div>
          <div className="pt-3 border-t border-[var(--ds-gray-200)] flex items-end justify-between gap-3">
            <div className="space-y-1.5">
              <div className="h-3 w-24 rounded avia-skeleton" />
              <div className="h-6 w-32 rounded avia-skeleton" />
            </div>
            <div className="h-10 w-36 rounded-full avia-skeleton shrink-0" />
          </div>
        </div>
      </div>
    ))}
  </div>
);
