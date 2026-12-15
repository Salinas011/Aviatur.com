import React from 'react';
import type { ProductSlug } from '@products/registry';

interface Product3DIconProps {
  slug: ProductSlug;
  className?: string;
}

/**
 * Set de iconos vectoriales 3D ilustrados en la paleta oficial Fundamentals ✨ de Aviatur
 * (--ds-primary #005CB9, --ds-primary-200 #A3CEFC, --ds-secondary #042A44, --ds-white #FFFFFF).
 * Reserva el verde --ds-action exclusivamente para botones de acción (Buscar / Comprar).
 */
export const Product3DIcon: React.FC<Product3DIconProps> = ({ slug, className = 'w-8 h-8' }) => {
  switch (slug) {
    case 'vuelos':
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="p3d-plane-body" x1="8" y1="8" x2="32" y2="32" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="65%" stopColor="#E3F1FF" />
              <stop offset="100%" stopColor="#A3CEFC" />
            </linearGradient>
            <linearGradient id="p3d-plane-wing" x1="10" y1="14" x2="28" y2="34" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#4D95EB" />
              <stop offset="100%" stopColor="#005CB9" />
            </linearGradient>
            <linearGradient id="p3d-plane-tail" x1="25" y1="6" x2="34" y2="15" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#005CB9" />
              <stop offset="100%" stopColor="#042A44" />
            </linearGradient>
          </defs>
          <ellipse cx="20" cy="34.5" rx="11" ry="2.2" fill="#042A44" opacity="0.14" />
          {/* Ala trasera */}
          <path d="M18.5 14.5L9.5 7.5C8.6 6.8 7.3 7.3 7.2 8.4L14 17.5L18.5 14.5Z" fill="#7AB5F5" />
          {/* Cola */}
          <path d="M10.5 22.5L5.5 20.5L4.5 22.8L9.8 25.5L10.5 22.5Z" fill="#005CB9" />
          <path d="M12.5 25L9.5 30.5L11.8 31.2L15.2 26.2L12.5 25Z" fill="#042A44" />
          {/* Fuselaje 3D */}
          <path
            d="M34.2 8.2C32.5 6.5 27.6 8.3 22.2 13.7L10.2 24.8C9.2 25.8 9.2 27.3 10.1 28.2C11 29.1 12.6 29.1 13.5 28.1L25.8 16.5C31.2 11.1 35.9 9.9 34.2 8.2Z"
            fill="url(#p3d-plane-body)"
            stroke="#A3CEFC"
            strokeWidth="0.7"
          />
          {/* Ventana de cabina */}
          <path d="M31.6 9.5C30.8 9.4 29.5 10.1 28.7 11L30.2 12.2C31.2 11.4 32 10.1 31.6 9.5Z" fill="url(#p3d-plane-tail)" />
          {/* Ala principal en primer plano */}
          <path
            d="M21 17.8L19.5 31.5C19.4 32.7 20.8 33.4 21.7 32.5L26.5 21.2L21 17.8Z"
            fill="url(#p3d-plane-wing)"
          />
          <path d="M21 17.8L25.4 20.5L22.2 27.5L20.4 25.8L21 17.8Z" fill="#7AB5F5" opacity="0.55" />
        </svg>
      );

    case 'hoteles':
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="p3d-bed-head" x1="8" y1="7" x2="32" y2="21" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#09325F" />
              <stop offset="100%" stopColor="#042A44" />
            </linearGradient>
            <linearGradient id="p3d-bed-duvet" x1="7" y1="20" x2="33" y2="32" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#4D95EB" />
              <stop offset="100%" stopColor="#005CB9" />
            </linearGradient>
          </defs>
          <ellipse cx="20" cy="35" rx="13" ry="2.2" fill="#042A44" opacity="0.14" />
          {/* Patas */}
          <rect x="7" y="30" width="3" height="4" rx="1.2" fill="#042A44" />
          <rect x="30" y="30" width="3" height="4" rx="1.2" fill="#042A44" />
          {/* Cabecero 3D */}
          <rect x="8" y="8" width="24" height="14" rx="3.5" fill="url(#p3d-bed-head)" />
          <rect x="9" y="9" width="22" height="2" rx="1" fill="#4D95EB" opacity="0.35" />
          {/* Almohadas esponjosas */}
          <rect x="10.5" y="13.5" width="8.5" height="5.5" rx="2" fill="#FFFFFF" />
          <rect x="10.5" y="17.2" width="8.5" height="1.8" rx="0.9" fill="#C6E2FF" />
          <rect x="21" y="13.5" width="8.5" height="5.5" rx="2" fill="#FFFFFF" />
          <rect x="21" y="17.2" width="8.5" height="1.8" rx="0.9" fill="#C6E2FF" />
          {/* Sábana superior */}
          <path d="M7.5 19.5C7.5 18.4 8.4 17.5 9.5 17.5H30.5C31.6 17.5 32.5 18.4 32.5 19.5V22.5H7.5V19.5Z" fill="#E3F1FF" />
          {/* Edredón 3D */}
          <path d="M6 22C6 20.9 6.9 20 8 20H32C33.1 20 34 20.9 34 22V28.5C34 30.2 32.6 31.5 31 31.5H9C7.4 31.5 6 30.2 6 28.5V22Z" fill="url(#p3d-bed-duvet)" />
          {/* Brillo frontal edredón */}
          <rect x="8" y="21.5" width="24" height="2" rx="1" fill="#A3CEFC" opacity="0.5" />
        </svg>
      );

    case 'paquetes':
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="p3d-case-front" x1="10" y1="12" x2="30" y2="33" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#4D95EB" />
              <stop offset="55%" stopColor="#005CB9" />
              <stop offset="100%" stopColor="#003D78" />
            </linearGradient>
            <linearGradient id="p3d-case-side" x1="27" y1="12" x2="32" y2="32" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#072E50" />
              <stop offset="100%" stopColor="#042A44" />
            </linearGradient>
          </defs>
          <ellipse cx="20" cy="35.5" rx="10.5" ry="2" fill="#042A44" opacity="0.14" />
          {/* Manija telescópica */}
          <path d="M15.5 12V7.5C15.5 6.7 16.2 6 17 6H23C23.8 6 24.5 6.7 24.5 7.5V12" stroke="#042A44" strokeWidth="2.2" strokeLinecap="round" />
          {/* Ruedas */}
          <circle cx="13.5" cy="33.5" r="2.1" fill="#042A44" />
          <circle cx="26.5" cy="33.5" r="2.1" fill="#042A44" />
          {/* Volumen lateral */}
          <rect x="11" y="11.5" width="19.5" height="21" rx="4.2" fill="url(#p3d-case-side)" />
          {/* Cara principal */}
          <rect x="9.5" y="11.5" width="18" height="21" rx="4" fill="url(#p3d-case-front)" />
          {/* Costillas 3D */}
          <rect x="13.5" y="15" width="2" height="14" rx="1" fill="#A3CEFC" opacity="0.55" />
          <rect x="17.5" y="15" width="2" height="14" rx="1" fill="#A3CEFC" opacity="0.55" />
          <rect x="21.5" y="15" width="2" height="14" rx="1" fill="#A3CEFC" opacity="0.55" />
          {/* Etiqueta colgante */}
          <rect x="23" y="12.5" width="5" height="7" rx="1.3" fill="#FFFFFF" />
          <circle cx="25.5" cy="14.2" r="0.8" fill="#005CB9" />
          <path d="M24.2 17H26.8" stroke="#005CB9" strokeWidth="1" strokeLinecap="round" />
        </svg>
      );

    case 'autos':
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="p3d-car-top" x1="11" y1="10" x2="29" y2="21" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="100%" stopColor="#C6E2FF" />
            </linearGradient>
            <linearGradient id="p3d-car-body" x1="7" y1="19" x2="33" y2="30" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#E3F1FF" />
              <stop offset="60%" stopColor="#A3CEFC" />
              <stop offset="100%" stopColor="#4D95EB" />
            </linearGradient>
          </defs>
          <ellipse cx="20" cy="34.5" rx="13.5" ry="2.2" fill="#042A44" opacity="0.15" />
          {/* Llantas */}
          <rect x="7.5" y="26.5" width="5" height="6.5" rx="1.8" fill="#042A44" />
          <rect x="27.5" y="26.5" width="5" height="6.5" rx="1.8" fill="#042A44" />
          {/* Cabina */}
          <path d="M10.5 19L13.5 11.8C14 10.7 15 10 16.2 10H23.8C25 10 26 10.7 26.5 11.8L29.5 19H10.5Z" fill="url(#p3d-car-top)" />
          {/* Parabrisas */}
          <path d="M12.5 18.2L14.7 12.6C15 12 15.6 11.6 16.3 11.6H23.7C24.4 11.6 25 12 25.3 12.6L27.5 18.2H12.5Z" fill="#042A44" />
          <path d="M15 13L18 13L15.5 17.5H13.5L15 13Z" fill="#7AB5F5" opacity="0.35" />
          {/* Carrocería */}
          <rect x="6" y="18.2" width="28" height="10.8" rx="4" fill="url(#p3d-car-body)" />
          {/* Faros */}
          <rect x="7.8" y="20.5" width="4.5" height="2.6" rx="1.3" fill="#FFFFFF" />
          <rect x="27.7" y="20.5" width="4.5" height="2.6" rx="1.3" fill="#FFFFFF" />
          {/* Parrilla frontal Aviatur */}
          <rect x="14.5" y="22.5" width="11" height="4.2" rx="1.8" fill="#042A44" />
          <rect x="17" y="24" width="6" height="1.2" rx="0.6" fill="#4D95EB" />
        </svg>
      );

    case 'arme-su-plan':
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="p3d-plan-card" x1="6" y1="9" x2="34" y2="32" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="100%" stopColor="#C6E2FF" />
            </linearGradient>
            <linearGradient id="p3d-plan-pin" x1="16" y1="6" x2="25" y2="23" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#4D95EB" />
              <stop offset="100%" stopColor="#005CB9" />
            </linearGradient>
          </defs>
          <ellipse cx="20" cy="35" rx="12" ry="2" fill="#042A44" opacity="0.14" />
          <path d="M7 13L15.5 10L24.5 13L33 10V29L24.5 32L15.5 29L7 32V13Z" fill="url(#p3d-plan-card)" stroke="#A3CEFC" strokeWidth="0.8" />
          <path d="M15.5 10V29M24.5 13V32" stroke="#A3CEFC" strokeWidth="1" />
          <path d="M11 24C14 20 17 23 20 20C23 17 26 21 29 17" stroke="#005CB9" strokeWidth="1.8" strokeLinecap="round" strokeDasharray="2.5 2.5" />
          <path d="M20 7C16.8 7 14.2 9.6 14.2 12.8C14.2 17 20 22.5 20 22.5C20 22.5 25.8 17 25.8 12.8C25.8 9.6 23.2 7 20 7Z" fill="url(#p3d-plan-pin)" />
          <circle cx="20" cy="12.6" r="2.2" fill="#FFFFFF" />
        </svg>
      );

    case 'cruceros':
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="p3d-ship-hull" x1="7" y1="20" x2="33" y2="30" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#09325F" />
              <stop offset="100%" stopColor="#042A44" />
            </linearGradient>
          </defs>
          <ellipse cx="20" cy="35" rx="13" ry="2" fill="#042A44" opacity="0.14" />
          {/* Chimenea */}
          <rect x="17.5" y="7" width="5" height="5" rx="1.2" fill="#005CB9" />
          <rect x="17.5" y="7" width="5" height="1.8" rx="0.9" fill="#042A44" />
          {/* Cubierta */}
          <rect x="12" y="11.5" width="16" height="9" rx="2.5" fill="#FFFFFF" stroke="#C6E2FF" strokeWidth="0.8" />
          <rect x="14.5" y="14" width="11" height="2.2" rx="1.1" fill="#4D95EB" />
          {/* Casco */}
          <path d="M7.5 20H32.5L29.5 29H10.5L7.5 20Z" fill="url(#p3d-ship-hull)" />
          <path d="M20 20H32.5L29.5 29H20V20Z" fill="#005CB9" opacity="0.55" />
          {/* Ola 3D */}
          <path d="M6 31C9 29.2 12 32.2 15.5 30.5C19 28.8 21.5 32 25 30.5C28.5 29 31.5 31.8 34 30.5" stroke="#7AB5F5" strokeWidth="2.6" strokeLinecap="round" />
        </svg>
      );

    case 'actividades':
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="p3d-ticket-front" x1="12" y1="10" x2="31" y2="31" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#4D95EB" />
              <stop offset="100%" stopColor="#005CB9" />
            </linearGradient>
          </defs>
          <ellipse cx="20" cy="35" rx="11" ry="2" fill="#042A44" opacity="0.14" />
          {/* Teléfono / pase */}
          <rect x="11" y="7" width="16" height="26" rx="3.2" fill="#042A44" />
          <rect x="12.8" y="9.2" width="12.4" height="21.6" rx="2" fill="#E3F1FF" />
          {/* Ticket inclinado */}
          <g transform="rotate(14 23 20)">
            <rect x="15" y="13.5" width="14" height="14" rx="2.5" fill="url(#p3d-ticket-front)" />
            <circle cx="22" cy="18.5" r="2.2" fill="#FFFFFF" />
            <path d="M18.5 23.5H25.5" stroke="#C6E2FF" strokeWidth="1.6" strokeLinecap="round" />
          </g>
        </svg>
      );

    case 'parques':
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <ellipse cx="20" cy="35" rx="12" ry="2" fill="#042A44" opacity="0.14" />
          <path d="M13 33L20 19L27 33" stroke="#042A44" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="20" cy="18" r="10.5" stroke="#005CB9" strokeWidth="2.2" />
          <circle cx="20" cy="18" r="6" stroke="#A3CEFC" strokeWidth="1.2" />
          <circle cx="20" cy="7.5" r="2.3" fill="#4D95EB" />
          <circle cx="30.5" cy="18" r="2.3" fill="#005CB9" />
          <circle cx="9.5" cy="18" r="2.3" fill="#005CB9" />
          <circle cx="12.8" cy="10.8" r="2.1" fill="#7AB5F5" />
          <circle cx="27.2" cy="10.8" r="2.1" fill="#7AB5F5" />
          <circle cx="20" cy="18" r="2.6" fill="#042A44" />
        </svg>
      );

    case 'asistencia':
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="p3d-shield" x1="10" y1="7" x2="30" y2="33" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#4D95EB" />
              <stop offset="55%" stopColor="#005CB9" />
              <stop offset="100%" stopColor="#042A44" />
            </linearGradient>
          </defs>
          <ellipse cx="20" cy="35" rx="10" ry="2" fill="#042A44" opacity="0.14" />
          <path
            d="M20 6.5L31 11V19.5C31 26.2 26.3 31.6 20 33.5C13.7 31.6 9 26.2 9 19.5V11L20 6.5Z"
            fill="url(#p3d-shield)"
          />
          <path d="M20 6.5L31 11V19.5C31 26.2 26.3 31.6 20 33.5V6.5Z" fill="#042A44" opacity="0.22" />
          <rect x="18.2" y="14" width="3.6" height="11" rx="1.2" fill="#FFFFFF" />
          <rect x="14.5" y="17.7" width="11" height="3.6" rx="1.2" fill="#FFFFFF" />
        </svg>
      );

    case 'tarjeta-regalo':
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="p3d-gift-box" x1="9" y1="15" x2="31" y2="33" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#4D95EB" />
              <stop offset="100%" stopColor="#005CB9" />
            </linearGradient>
          </defs>
          <ellipse cx="20" cy="35" rx="11" ry="2" fill="#042A44" opacity="0.14" />
          <rect x="9.5" y="17" width="21" height="15.5" rx="3" fill="url(#p3d-gift-box)" />
          <rect x="8" y="13.5" width="24" height="5" rx="2" fill="#042A44" />
          <rect x="18.2" y="13.5" width="3.6" height="19" fill="#E3F1FF" />
          <path d="M20 13.5C17 13.5 13.5 11.8 13.5 9.8C13.5 8.3 15 7.5 16.5 8.2C18.3 9 20 13.5 20 13.5Z" fill="#A3CEFC" />
          <path d="M20 13.5C23 13.5 26.5 11.8 26.5 9.8C26.5 8.3 25 7.5 23.5 8.2C21.7 9 20 13.5 20 13.5Z" fill="#FFFFFF" />
        </svg>
      );

    case 'trenes':
    default:
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="p3d-train-body" x1="11" y1="8" x2="29" y2="31" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="100%" stopColor="#C6E2FF" />
            </linearGradient>
          </defs>
          <ellipse cx="20" cy="35" rx="11" ry="2" fill="#042A44" opacity="0.14" />
          <path d="M12.5 31L9.5 34.5M27.5 31L30.5 34.5" stroke="#042A44" strokeWidth="2.2" strokeLinecap="round" />
          <rect x="11" y="7.5" width="18" height="23" rx="5.5" fill="url(#p3d-train-body)" stroke="#A3CEFC" strokeWidth="0.8" />
          <rect x="13.5" y="11" width="13" height="8.5" rx="2.5" fill="#042A44" />
          <rect x="11" y="21.5" width="18" height="3" fill="#005CB9" />
          <circle cx="15" cy="27" r="1.5" fill="#042A44" />
          <circle cx="25" cy="27" r="1.5" fill="#042A44" />
        </svg>
      );
  }
};
