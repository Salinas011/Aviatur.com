import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import type { CurrencyCode } from '@shared/types';
import { HEADER_PRODUCT_LINKS, type HeaderProductLink } from '@products/registry';
import {
  UserCircle2,
  Menu,
  X,
  ChevronDown,
  LogOut,
  User as UserIcon,
  Ticket,
  FileText,
  CreditCard,
  Users,
  ArrowLeft,
} from 'lucide-react';

export const Header: React.FC = () => {
  const {
    currentRoute,
    navigateTo,
    currency,
    setCurrency,
    activeVertical,
    setActiveVertical,
    isAuthenticated,
    user,
    setIsLoginModalOpen,
    logout,
    showToast,
  } = useApp();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setUserMenuOpen(false);
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const handleSelectNav = (productLink: HeaderProductLink) => {
    if (productLink.searchVertical) {
      setActiveVertical(productLink.searchVertical);
    } else {
      showToast(
        productLink.label,
        `Explora nuestras opciones de ${productLink.label.toLowerCase()} o busca vuelos para tu viaje.`,
        'info'
      );
    }
    navigateTo('home');
  };

  const isDashboardRoute = currentRoute.startsWith('dashboard/');

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-gray-100 h-16 flex items-center">
      <div className="w-full mx-auto px-3 tablet:px-8 flex items-center justify-between gap-2 tablet:gap-4 min-w-0">
        {/* Left: AVIATUR Logo (+ Quick back to search inside dashboard) */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => navigateTo('home')}
            aria-label="Aviatur.com - Ir al inicio"
            className="text-lg tablet:text-2xl font-black tracking-wider text-[#005CB9] uppercase shrink-0 cursor-pointer py-1"
          >
            AVIATUR
          </button>

          {isDashboardRoute && (
            <button
              type="button"
              onClick={() => navigateTo('home')}
              className="hidden tablet:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold text-[#005CB9] bg-[#EBF4FD]/70 hover:bg-[#EBF4FD] transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Ir al buscador</span>
            </button>
          )}
        </div>

        {/* Center: Product Nav Links (Storefront only) */}
        {!isDashboardRoute && (
          <nav aria-label="Productos y servicios" className="hidden xl:flex items-center gap-4 overflow-x-auto no-scrollbar">
            {HEADER_PRODUCT_LINKS.map((productLink) => {
              const isActive =
                (currentRoute === 'home' || currentRoute === 'resultados') &&
                (productLink.searchVertical ? activeVertical === productLink.searchVertical : false);
              return (
                <button
                  key={productLink.slug}
                  type="button"
                  onClick={() => handleSelectNav(productLink)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`text-sm px-1.5 py-2 min-h-[2.25rem] whitespace-nowrap transition-colors cursor-pointer ${isActive
                    ? 'font-bold text-[#042A44] underline underline-offset-4 decoration-[#005CB9] decoration-2'
                    : 'font-normal text-[#475569] hover:text-[#005CB9]'
                    }`}
                >
                  {productLink.label}
                </button>
              );
            })}
          </nav>
        )}

        {/* Right: Currency & User Pill */}
        <div className="flex items-center gap-1.5 tablet:gap-2.5 min-w-0 shrink">
          {/* Currency Selector Pill */}
          <div className="flex items-center gap-1 tablet:gap-1.5 px-2 tablet:px-3 py-1.5 min-h-[2.25rem] rounded-full bg-white border border-gray-200 shadow-xs text-xs font-bold text-[#042A44] shrink-0">
            {currency === 'COP' && (
              <span aria-hidden="true" className="w-4 h-3 rounded-xs overflow-hidden inline-flex flex-col shrink-0 border border-gray-200">
                <span className="h-1/2 bg-[#FCD116]" />
                <span className="h-1/4 bg-[#003893]" />
                <span className="h-1/4 bg-[#CE1126]" />
              </span>
            )}
            {currency === 'USD' && (
              <span aria-hidden="true" className="w-4 h-3 rounded-xs overflow-hidden relative inline-flex flex-col shrink-0 border border-gray-200 bg-white">
                <span className="h-1/5 bg-[#B22234]" />
                <span className="h-1/5 bg-white" />
                <span className="h-1/5 bg-[#B22234]" />
                <span className="h-1/5 bg-white" />
                <span className="h-1/5 bg-[#B22234]" />
                <span className="absolute top-0 left-0 w-2 h-1.5 bg-[#3C3B6E]" />
              </span>
            )}
            {currency === 'EUR' && (
              <span aria-hidden="true" className="w-4 h-3 rounded-xs overflow-hidden inline-flex items-center justify-center shrink-0 border border-gray-200 bg-[#003399]">
                <span className="w-1.5 h-1.5 rounded-full border border-dashed border-[#FFCC00]" />
              </span>
            )}
            <select
              aria-label="Seleccionar moneda"
              value={currency}
              onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
              className="bg-transparent text-xs font-bold text-[#042A44] focus:outline-hidden cursor-pointer"
            >
              <option value="COP">COP</option>
              <option value="USD">USD</option>
              <option value="EUR">EUR</option>
            </select>
          </div>

          {isAuthenticated ? (
            <div className="relative min-w-0" ref={menuRef}>
              <button
                type="button"
                aria-expanded={userMenuOpen}
                aria-haspopup="menu"
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                className="flex items-center gap-1.5 tablet:gap-2 px-2.5 tablet:px-3.5 py-1.5 min-h-[2.25rem] rounded-full bg-white border border-gray-200 shadow-xs hover:bg-gray-50 transition-colors text-xs tablet:text-sm font-bold text-[#042A44] cursor-pointer max-w-[125px] tablet:max-w-none"
              >
                <UserCircle2 className="w-4 h-4 text-[#005CB9] shrink-0" aria-hidden="true" />
                <span className="truncate">{user.name} {user.lastName}</span>
                <ChevronDown className="w-3.5 h-3.5 text-[#5A5A5A] shrink-0" aria-hidden="true" />
              </button>

              {userMenuOpen && (
                <div className="absolute right-0 mt-2 w-52 bg-white rounded-2xl shadow-[0px_1px_14px_1px_rgba(0,0,0,0.12)] border border-gray-100 py-1.5 z-50 animate-scale-in">
                  <button
                    onClick={() => {
                      navigateTo('dashboard/mi-cuenta');
                      setUserMenuOpen(false);
                    }}
                    className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-[#042A44] hover:bg-gray-50 cursor-pointer"
                  >
                    <UserIcon className="w-4 h-4 text-[#005CB9]" aria-hidden="true" />
                    <span>Mi perfil</span>
                  </button>
                  <button
                    onClick={() => {
                      navigateTo('dashboard/mis-reservas');
                      setUserMenuOpen(false);
                    }}
                    className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-[#042A44] hover:bg-gray-50 cursor-pointer"
                  >
                    <Ticket className="w-4 h-4 text-[#005CB9]" aria-hidden="true" />
                    <span>Mis reservas</span>
                  </button>
                  <button
                    onClick={() => {
                      navigateTo('dashboard/facturacion');
                      setUserMenuOpen(false);
                    }}
                    className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-[#042A44] hover:bg-gray-50 cursor-pointer"
                  >
                    <FileText className="w-4 h-4 text-[#005CB9]" aria-hidden="true" />
                    <span>Facturación</span>
                  </button>
                  <button
                    onClick={() => {
                      navigateTo('dashboard/mis-tarjetas');
                      setUserMenuOpen(false);
                    }}
                    className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-[#042A44] hover:bg-gray-50 cursor-pointer"
                  >
                    <CreditCard className="w-4 h-4 text-[#005CB9]" aria-hidden="true" />
                    <span>Mis tarjetas</span>
                  </button>
                  <button
                    onClick={() => {
                      navigateTo('dashboard/mis-pasajeros');
                      setUserMenuOpen(false);
                    }}
                    className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-[#042A44] hover:bg-gray-50 cursor-pointer"
                  >
                    <Users className="w-4 h-4 text-[#005CB9]" aria-hidden="true" />
                    <span>Mis pasajeros</span>
                  </button>
                  <div className="border-t border-gray-100 my-1" />
                  <button
                    onClick={() => {
                      logout();
                      setUserMenuOpen(false);
                    }}
                    className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-[#AC1D1D] hover:bg-rose-50 cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" aria-hidden="true" />
                    <span>Cerrar sesión</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setIsLoginModalOpen(true)}
              className="flex items-center gap-1.5 px-4 py-1.5 min-h-[2.25rem] rounded-full bg-white border border-gray-200 hover:bg-gray-50 text-xs sm:text-sm font-bold text-[#042A44] transition-colors cursor-pointer shadow-2xs"
            >
              <UserCircle2 className="w-4 h-4 text-[#042A44]" aria-hidden="true" />
              <span>Ingresar</span>
            </button>
          )}

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            aria-label={mobileMenuOpen ? 'Cerrar menú de navegación' : 'Abrir menú de navegación'}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="xl:hidden p-2 min-w-[2.75rem] min-h-[2.75rem] flex items-center justify-center text-[#042A44] hover:bg-gray-100 rounded-lg cursor-pointer"
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5" aria-hidden="true" />
            ) : (
              <Menu className="w-5 h-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="xl:hidden fixed inset-x-0 top-16 bg-white border-b border-gray-200 p-4 z-50 shadow-lg space-y-3">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {HEADER_PRODUCT_LINKS.map((productLink) => (
              <button
                key={productLink.slug}
                type="button"
                onClick={() => {
                  handleSelectNav(productLink);
                  setMobileMenuOpen(false);
                }}
                className="text-left px-3 py-2 rounded-lg text-xs font-medium text-[#042A44] hover:bg-gray-50"
              >
                {productLink.label}
              </button>
            ))}
          </div>
          {isAuthenticated && (
            <div className="pt-3 border-t border-gray-100 flex flex-wrap gap-2">
              <button
                onClick={() => {
                  navigateTo('dashboard/mi-cuenta');
                  setMobileMenuOpen(false);
                }}
                className="px-3 py-1.5 rounded-full bg-[#042A44] text-white text-xs font-semibold"
              >
                Mi perfil
              </button>
              <button
                onClick={() => {
                  navigateTo('dashboard/mis-reservas');
                  setMobileMenuOpen(false);
                }}
                className="px-3 py-1.5 rounded-full bg-gray-100 text-[#042A44] text-xs font-semibold"
              >
                Mis reservas
              </button>
              <button
                onClick={() => {
                  navigateTo('dashboard/facturacion');
                  setMobileMenuOpen(false);
                }}
                className="px-3 py-1.5 rounded-full bg-gray-100 text-[#042A44] text-xs font-semibold"
              >
                Facturación
              </button>
              <button
                onClick={() => {
                  navigateTo('dashboard/mis-tarjetas');
                  setMobileMenuOpen(false);
                }}
                className="px-3 py-1.5 rounded-full bg-gray-100 text-[#042A44] text-xs font-semibold"
              >
                Mis tarjetas
              </button>
              <button
                onClick={() => {
                  navigateTo('dashboard/mis-pasajeros');
                  setMobileMenuOpen(false);
                }}
                className="px-3 py-1.5 rounded-full bg-gray-100 text-[#042A44] text-xs font-semibold"
              >
                Mis pasajeros
              </button>
            </div>
          )}
        </div>
      )}
    </header>
  );
};
