import React, { useMemo, useState } from 'react';
import {
  Camera,
  CheckCircle2,
  ChevronRight,
  Flag,
  MessageSquareReply,
} from 'lucide-react';
import { useApp } from '@aviatur/context/AppContext';
import type {
  HotelProviderType,
  HotelReviewCapabilities,
  HotelReviewItem,
} from '../types';
import { HotelModalShell } from './modals/HotelModalShell';

type ScoreFilter = 'all' | 'excellent' | 'good';
type GuestTypeFilter = 'all' | 'Viaje de negocios' | 'Viaje familiar' | 'Parejas';
type SortOption = 'relevant' | 'highest' | 'newest';

const REVIEWS_DATA: HotelReviewItem[] = [
  {
    id: 'rev-camilo',
    score: 8,
    scoreLabel: 'Buena',
    author: 'Camilo',
    travelerType: 'Viaje de negocios',
    date: '4 oct. 2026',
    timestamp: 20261004,
    stayInfo: 'Se hospedó 2 noches en septiembre de 2026',
    liked: 'limpieza',
    comment: 'Todo muy bien, limpieza de habitaciones muy buena y personal atento.',
    hasPhotos: false,
    language: 'es',
  },
  {
    id: 'rev-gabriel',
    score: 10,
    scoreLabel: 'Excelente',
    author: 'Gabriel',
    travelerType: 'Viaje familiar',
    date: '19 sep. 2026',
    timestamp: 20260919,
    stayInfo: 'Se hospedó 3 noches en septiembre de 2026',
    liked: 'servicio y personal, servicio, servicios',
    comment:
      'La experiencia fue fantástica, el hotel cuenta con instalaciones cómodas y el servicio del restaurante excelente.',
    hasPhotos: true,
    language: 'es',
  },
  {
    id: 'rev-sebastian',
    score: 8,
    scoreLabel: 'Buena',
    author: 'Sebastián',
    travelerType: 'Parejas',
    date: '30 ago. 2026',
    timestamp: 20260830,
    stayInfo: 'Se hospedó 2 noches en agosto de 2026',
    liked: 'limpieza y comodidad',
    comment:
      'El servicio es muy bueno, la ubicación es muy buena, la habitación es acogedora.',
    hasPhotos: false,
    language: 'es',
  },
  {
    id: 'rev-sara',
    score: 10,
    scoreLabel: 'Excelente',
    author: 'Sara',
    travelerType: 'Viaje familiar',
    date: '27 ago. 2026',
    timestamp: 20260827,
    stayInfo: 'Se hospedó 4 noches en agosto de 2026',
    liked: 'limpieza, servicio y personal, servicios',
    comment: 'Excelente servicio y atención, súper cómodo y confortable.',
    hasPhotos: true,
    language: 'es',
  },
  {
    id: 'rev-mario',
    score: 10,
    scoreLabel: 'Excelente',
    author: 'Mario',
    travelerType: 'Viaje de negocios',
    date: '26 nov. 2026',
    timestamp: 20261126,
    stayInfo: 'Se hospedó 3 noches en noviembre de 2026',
    liked: 'ubicación',
    comment:
      'Muy buena atención del personal; las paredes del cuarto y el baño están algo antiguas, pero la estadía fue cómoda.',
    hasPhotos: false,
    language: 'es',
    response: {
      from: 'Respuesta del alojamiento',
      date: '26 nov. 2026',
      message:
        '¡Muchas gracias por habernos escogido y por compartir su experiencia! Tomamos muy en cuenta sus observaciones para ofrecer espacios más cómodos y agradables.',
    },
  },
  {
    id: 'rev-alicia',
    score: 8,
    scoreLabel: 'Buena',
    author: 'Alicia',
    travelerType: 'Parejas',
    date: '23 ago. 2026',
    timestamp: 20260823,
    stayInfo: 'Se hospedó 2 noches en agosto de 2026',
    liked: 'limpieza y ubicación',
    comment: 'Excelente lugar para descansar.',
    hasPhotos: false,
    language: 'es',
  },
];

function getProviderCapabilities(provider: HotelProviderType): HotelReviewCapabilities {
  if (provider === 'expedia') {
    return {
      supportsCategoryBreakdown: false,
      supportsScoreFilter: true,
      supportsTravelerTypeFilter: false,
      supportsPhotosFilter: false,
      supportsReport: false,
      requiresAttribution: true,
    };
  }
  return {
    supportsCategoryBreakdown: true,
    supportsScoreFilter: true,
    supportsTravelerTypeFilter: true,
    supportsPhotosFilter: true,
    supportsReport: true,
    requiresAttribution: false,
  };
}

export interface HotelReviewsSectionProps {
  hotelName: string;
  stars: number;
  provider?: HotelProviderType;
  reviews?: HotelReviewItem[];
}

export const HotelReviewsSection: React.FC<HotelReviewsSectionProps> = ({
  hotelName,
  stars,
  provider = 'other',
  reviews = REVIEWS_DATA,
}) => {
  const { showToast } = useApp();
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [scoreFilter, setScoreFilter] = useState<ScoreFilter>('all');
  const [guestTypeFilter, setGuestTypeFilter] = useState<GuestTypeFilter>('all');
  const [onlyWithPhotos, setOnlyWithPhotos] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>('relevant');

  const capabilities = useMemo(() => getProviderCapabilities(provider), [provider]);

  const globalScore = stars >= 5 ? 9.0 : stars === 4 ? 8.6 : 8.2;
  const ratingLabel = globalScore >= 9.0 ? 'Magnífica' : 'Muy buena';
  const totalReviewsCount = reviews.length;

  const summaryCategories = [
    { label: 'Limpieza', score: 9.4 },
    { label: 'Servicios', score: 8.6 },
    { label: 'Servicio', score: 9.2 },
  ];

  const modalCategories = [
    { label: 'Limpieza', score: 9.4 },
    { label: 'Servicio y personal', score: 9.2 },
    { label: 'Servicios', score: 8.6 },
    { label: 'Condiciones de la propiedad', score: 9.0 },
  ];

  const hasActiveFilters =
    scoreFilter !== 'all' ||
    (capabilities.supportsTravelerTypeFilter && guestTypeFilter !== 'all') ||
    (capabilities.supportsPhotosFilter && onlyWithPhotos);

  const filteredModalReviews = useMemo(() => {
    const list = reviews.filter((r) => {
      if (scoreFilter === 'excellent' && r.score < 9) return false;
      if (scoreFilter === 'good' && (r.score < 7 || r.score >= 9)) return false;
      if (
        capabilities.supportsTravelerTypeFilter &&
        guestTypeFilter !== 'all' &&
        r.travelerType !== guestTypeFilter
      ) {
        return false;
      }
      if (capabilities.supportsPhotosFilter && onlyWithPhotos && !r.hasPhotos) {
        return false;
      }
      return true;
    });

    if (sortBy === 'highest') {
      return [...list].sort((a, b) => b.score - a.score);
    }
    if (sortBy === 'newest') {
      return [...list].sort((a, b) => b.timestamp - a.timestamp);
    }
    return list;
  }, [reviews, scoreFilter, guestTypeFilter, onlyWithPhotos, sortBy, capabilities]);

  const resetModalFilters = () => {
    setScoreFilter('all');
    setGuestTypeFilter('all');
    setOnlyWithPhotos(false);
    setSortBy('relevant');
  };

  return (
    <section
      aria-labelledby="reviews-heading"
      className="pt-6 border-t border-[var(--ds-gray-200)]"
    >
      <div className="grid grid-cols-1 desk:grid-cols-12 gap-5 items-center">
        {/* Columna izquierda: Puntuación global + categorías + CTA */}
        <div className="desk:col-span-5 space-y-3">
          <h2
            id="reviews-heading"
            className="text-lg font-bold text-[var(--ds-secondary)]"
          >
            Opiniones
          </h2>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-[var(--ds-secondary)] leading-none">
              {globalScore.toFixed(1)}
            </span>
            <span className="text-sm font-semibold text-[var(--ds-gray-800)]">
              /10
            </span>
            <span className="text-base font-bold text-[var(--ds-secondary)]">
              {ratingLabel}
            </span>
          </div>
          <p className="text-xs tablet:text-sm text-[var(--ds-gray-800)] flex items-center gap-1.5 mt-1">
            <CheckCircle2
              className="w-4 h-4 text-[var(--ds-success-800)] shrink-0"
              aria-hidden="true"
            />
            <span>{totalReviewsCount} opiniones verificadas</span>
          </p>

          {capabilities.supportsCategoryBreakdown && (
            <div className="flex flex-wrap gap-2 pt-1">
              {summaryCategories.map((cat) => (
                <span
                  key={cat.label}
                  className="px-2.5 py-1 rounded-[var(--ds-radius-8)] bg-[var(--ds-surface)] border border-[var(--ds-gray-200)] text-xs text-[var(--ds-secondary)]"
                >
                  {cat.label} <strong className="font-bold">{cat.score.toFixed(1)}</strong>
                </span>
              ))}
            </div>
          )}

          <div className="pt-1">
            <button
              type="button"
              onClick={() => setIsModalOpen(true)}
              className="min-h-[44px] px-4 py-2 rounded-full border border-[var(--ds-primary)] text-[var(--ds-primary)] hover:bg-[var(--ds-primary-50)] text-xs tablet:text-sm font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <span>Ver las {totalReviewsCount} opiniones</span>
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Columna derecha: 2 reseñas destacadas accesibles por teclado */}
        <div className="desk:col-span-7 grid grid-cols-1 tablet:grid-cols-2 gap-3.5">
          {reviews.slice(0, 2).map((rev) => (
            <button
              key={rev.id}
              type="button"
              onClick={() => setIsModalOpen(true)}
              aria-label={`Leer opinión de ${rev.author}: ${rev.score} de 10 ${rev.scoreLabel}`}
              className="text-left rounded-[var(--ds-radius-16)] border border-[var(--ds-gray-200)] bg-[var(--ds-surface)] hover:border-[var(--ds-primary)] p-4 flex flex-col justify-between gap-2.5 cursor-pointer transition-colors"
            >
              <div className="space-y-1.5">
                <span className="inline-block text-xs font-bold text-[var(--ds-primary)] bg-[var(--ds-white)] px-2 py-0.5 rounded-[var(--ds-radius-4)] border border-[var(--ds-gray-200)]">
                  {rev.score}/10 {rev.scoreLabel}
                </span>
                <p className="text-xs tablet:text-sm text-[var(--ds-secondary)] leading-relaxed line-clamp-2">
                  “{rev.comment}”
                </p>
              </div>
              <p className="text-xs text-[var(--ds-gray-800)]">
                <strong className="font-semibold text-[var(--ds-secondary)]">
                  {rev.author}
                </strong>{' '}
                · {rev.date}
              </p>
            </button>
          ))}
        </div>
      </div>

      {/* Modal unificado sobre HotelModalShell (Escape, backdrop, ScrollLock, 44x44px close) */}
      <HotelModalShell
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        ariaLabel={`Opiniones de huéspedes de ${hotelName}`}
        maxWidthClass="max-w-[820px]"
      >
        <div className="space-y-5">
          {/* Header unificado */}
          <header className="pb-4 border-b border-[var(--ds-gray-200)] flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="text-base tablet:text-lg font-bold text-[var(--ds-secondary)]">
                Opiniones de huéspedes
              </h3>
              <p className="text-xs text-[var(--ds-gray-800)]">{hotelName}</p>
            </div>

            {capabilities.requiresAttribution && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[var(--ds-radius-8)] bg-[var(--ds-surface)] border border-[var(--ds-gray-200)] text-xs font-bold text-[var(--ds-secondary)]">
                <span
                  className="inline-block w-2.5 h-2.5 rounded-[var(--ds-radius-4)] bg-[var(--ds-alert)]"
                  aria-hidden="true"
                />
                Opiniones verificadas · Expedia
              </span>
            )}
          </header>

          {/* Puntuación general + categorías (cuando el proveedor las soporta) */}
          <div className="grid grid-cols-1 tablet:grid-cols-12 gap-5 items-center pb-5 border-b border-[var(--ds-gray-200)]">
            <div
              className={`${
                capabilities.supportsCategoryBreakdown
                  ? 'tablet:col-span-5'
                  : 'tablet:col-span-12'
              } space-y-1.5`}
            >
              <p className="text-xs font-medium text-[var(--ds-gray-800)]">
                Puntuación general de las opiniones de los huéspedes
              </p>
              <div className="flex items-baseline gap-2">
                <span className="text-4xl font-extrabold text-[var(--ds-secondary)]">
                  {globalScore.toFixed(1)}
                </span>
                <span className="text-sm font-semibold text-[var(--ds-gray-800)]">
                  /10
                </span>
                <span className="text-lg font-bold text-[var(--ds-secondary)]">
                  {ratingLabel}
                </span>
              </div>
              <p className="text-xs text-[var(--ds-gray-800)]">
                {totalReviewsCount} opiniones verificadas
              </p>
            </div>

            {capabilities.supportsCategoryBreakdown && (
              <div className="tablet:col-span-7 space-y-2.5">
                <p className="text-xs font-bold text-[var(--ds-secondary)]">
                  Categorías de puntuación
                </p>
                <div className="grid grid-cols-1 tablet:grid-cols-2 gap-x-5 gap-y-2.5">
                  {modalCategories.map((cat) => (
                    <div key={cat.label} className="space-y-1">
                      <div className="flex items-center justify-between text-xs text-[var(--ds-secondary)]">
                        <span>{cat.label}</span>
                        <span className="font-bold">{cat.score.toFixed(1)}</span>
                      </div>
                      <div className="h-2 rounded-full bg-[var(--ds-gray-100)] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[var(--ds-primary)]"
                          style={{ width: `${(cat.score / 10) * 100}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Barra de filtros y ordenamiento (ergonomía táctil >= 44px) */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={resetModalFilters}
                aria-pressed={!hasActiveFilters}
                className={`min-h-[44px] px-3.5 py-2 rounded-full border text-xs font-medium cursor-pointer transition-colors ${
                  !hasActiveFilters
                    ? 'border-[var(--ds-primary)] bg-[var(--ds-primary-50)] text-[var(--ds-primary)] font-semibold'
                    : 'border-[var(--color-avia-border)] text-[var(--ds-secondary)] hover:bg-[var(--ds-surface)]'
                }`}
              >
                Todas las opiniones
              </button>

              {capabilities.supportsScoreFilter && (
                <select
                  aria-label="Filtrar por puntuación de los huéspedes"
                  value={scoreFilter}
                  onChange={(e) => setScoreFilter(e.target.value as ScoreFilter)}
                  className="min-h-[44px] px-3 rounded-full border border-[var(--color-avia-border)] bg-[var(--ds-white)] text-xs font-medium text-[var(--ds-secondary)] cursor-pointer"
                >
                  <option value="all">Puntuación de los huéspedes</option>
                  <option value="excellent">Excelente (9 - 10)</option>
                  <option value="good">Buena (7 - 8)</option>
                </select>
              )}

              {capabilities.supportsTravelerTypeFilter && (
                <select
                  aria-label="Filtrar por tipo de huésped"
                  value={guestTypeFilter}
                  onChange={(e) =>
                    setGuestTypeFilter(e.target.value as GuestTypeFilter)
                  }
                  className="min-h-[44px] px-3 rounded-full border border-[var(--color-avia-border)] bg-[var(--ds-white)] text-xs font-medium text-[var(--ds-secondary)] cursor-pointer"
                >
                  <option value="all">Tipo de huésped</option>
                  <option value="Viaje de negocios">Viaje de negocios</option>
                  <option value="Viaje familiar">Viaje familiar</option>
                  <option value="Parejas">Parejas</option>
                </select>
              )}

              {capabilities.supportsPhotosFilter && (
                <button
                  type="button"
                  onClick={() => setOnlyWithPhotos((v) => !v)}
                  aria-pressed={onlyWithPhotos}
                  className={`min-h-[44px] px-3.5 py-2 rounded-full border text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                    onlyWithPhotos
                      ? 'border-[var(--ds-primary)] bg-[var(--ds-primary-50)] text-[var(--ds-primary)] font-semibold'
                      : 'border-[var(--color-avia-border)] text-[var(--ds-secondary)] hover:bg-[var(--ds-surface)]'
                  }`}
                >
                  <Camera className="w-4 h-4" aria-hidden="true" />
                  <span>Opiniones con fotos</span>
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--ds-gray-800)]">
              <span>
                Se muestran {filteredModalReviews.length} de {totalReviewsCount}{' '}
                opiniones
              </span>
              <div className="flex items-center gap-2">
                <label htmlFor="hotel-reviews-sort" className="font-medium">
                  Ordenar por
                </label>
                <select
                  id="hotel-reviews-sort"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  className="min-h-[44px] px-3 rounded-[var(--ds-radius-8)] border border-[var(--color-avia-border)] bg-[var(--ds-white)] text-xs font-medium text-[var(--ds-secondary)] cursor-pointer"
                >
                  <option value="relevant">Más relevantes</option>
                  <option value="highest">Mayor puntuación</option>
                  <option value="newest">Más recientes</option>
                </select>
              </div>
            </div>
          </div>

          {/* Feed de reseñas con diseño limpio unificado y Empty State */}
          {filteredModalReviews.length === 0 ? (
            <div className="py-10 px-4 text-center rounded-[var(--ds-radius-16)] border border-[var(--ds-gray-200)] bg-[var(--ds-surface)] space-y-3">
              <p className="text-sm font-semibold text-[var(--ds-secondary)]">
                No se encontraron opiniones con los filtros seleccionados.
              </p>
              <button
                type="button"
                onClick={resetModalFilters}
                className="min-h-[44px] px-4 py-2 rounded-full border border-[var(--ds-primary)] text-[var(--ds-primary)] hover:bg-[var(--ds-primary-50)] text-xs font-semibold cursor-pointer transition-colors"
              >
                Limpiar filtros
              </button>
            </div>
          ) : (
            <div className="divide-y divide-[var(--ds-gray-200)]">
              {filteredModalReviews.map((rev) => {
                const initial = rev.author.trim().charAt(0).toUpperCase() || 'H';
                return (
                  <article
                    key={rev.id}
                    lang={rev.language}
                    className="py-5 first:pt-2 space-y-3"
                  >
                    <h4 className="text-base tablet:text-lg font-bold text-[var(--ds-secondary)]">
                      {rev.score}/10 {rev.scoreLabel}
                    </h4>

                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <div
                          aria-hidden="true"
                          className="w-9 h-9 rounded-full bg-[var(--ds-gray-100)] text-[var(--ds-secondary)] text-sm font-semibold flex items-center justify-center shrink-0"
                        >
                          {initial}
                        </div>
                        <div className="text-xs leading-snug space-y-0.5">
                          <p className="font-bold text-[var(--ds-secondary)]">
                            {rev.author}
                            {rev.travelerType ? (
                              <span className="font-normal text-[var(--ds-gray-800)]">
                                {' '}
                                · {rev.travelerType}
                              </span>
                            ) : null}
                          </p>
                          <p className="text-[var(--ds-gray-800)]">{rev.stayInfo}</p>
                        </div>
                      </div>
                      <span className="text-xs text-[var(--ds-gray-800)] shrink-0">
                        {rev.date}
                      </span>
                    </div>

                    {rev.liked && (
                      <p className="text-xs text-[var(--ds-gray-800)]">
                        <strong className="font-semibold text-[var(--ds-secondary)]">
                          Le gustó:
                        </strong>{' '}
                        {rev.liked}
                      </p>
                    )}

                    <p className="text-sm text-[var(--ds-secondary)] leading-relaxed">
                      {rev.comment}
                    </p>

                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs pt-0.5">
                      <span className="inline-flex items-center gap-1.5 font-medium text-[var(--ds-success-800)]">
                        <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>{rev.sourceLabel ?? 'Opinión verificada'}</span>
                      </span>

                      {capabilities.supportsReport && (
                        <button
                          type="button"
                          onClick={() =>
                            showToast(
                              'Reporte enviado',
                              'Gracias, revisaremos esta opinión.',
                              'info'
                            )
                          }
                          className="min-h-[44px] px-2 inline-flex items-center gap-1 text-[var(--ds-primary)] hover:underline cursor-pointer"
                        >
                          <Flag className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Reportar opinión</span>
                        </button>
                      )}
                    </div>

                    {rev.response && (
                      <div className="border-l-2 border-[var(--ds-primary)]/40 pl-3.5 py-0.5 space-y-1">
                        <p className="text-xs font-bold text-[var(--ds-secondary)] flex items-center gap-1.5">
                          <MessageSquareReply
                            className="w-3.5 h-3.5 text-[var(--ds-primary)] shrink-0"
                            aria-hidden="true"
                          />
                          <span>
                            {rev.response.from} · {rev.response.date}
                          </span>
                        </p>
                        <p className="text-xs text-[var(--ds-gray-800)] leading-relaxed">
                          {rev.response.message}
                        </p>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </HotelModalShell>
    </section>
  );
};
