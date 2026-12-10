import React, { useEffect, useRef, useState } from 'react';
import { useApp } from '@aviatur/context/AppContext';
import type { RoutePath } from '@shared/types';
import { ConfirmModal } from '@shared/components/ConfirmModal';
import { ModuleSkeleton } from './ModuleSkeleton';
import {
  UserCircle2,
  Ticket,
  FileText,
  CreditCard,
  Users,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';

interface DashboardLayoutProps {
  children: React.ReactNode;
}

const isPassportExpiringSoon = (expiryDate: string): boolean => {
  if (!expiryDate) return false;
  const expiry = new Date(expiryDate);
  const sixMonthsAhead = new Date();
  sixMonthsAhead.setMonth(sixMonthsAhead.getMonth() + 6);
  return expiry <= sixMonthsAhead;
};

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({ children }) => {
  const {
    currentRoute,
    navigateTo,
    logout,
    billingProfiles,
    passengers,
    isDashboardFormOpen,
    pendingAddRoute,
  } = useApp();
  const [confirmLogoutOpen, setConfirmLogoutOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [loadingRoute, setLoadingRoute] = useState<RoutePath | null>(null);
  const prevRouteRef = useRef<RoutePath>(currentRoute);
  const isDirectFormOpen = pendingAddRoute === currentRoute;
  const isModuleLoading =
    !isDirectFormOpen && (prevRouteRef.current !== currentRoute || loadingRoute === currentRoute);

  useEffect(() => {
    if (prevRouteRef.current !== currentRoute) {
      prevRouteRef.current = currentRoute;
      if (pendingAddRoute === currentRoute) {
        setLoadingRoute(null);
        return;
      }
      setLoadingRoute(currentRoute);
      const timer = setTimeout(() => {
        setLoadingRoute(null);
      }, 420);
      return () => clearTimeout(timer);
    }
  }, [currentRoute, pendingAddRoute]);

  const hasExpiringPassport = passengers.some((p) => isPassportExpiringSoon(p.passportExpiry));

  const menuItems = [
    {
      id: 'dashboard/mi-cuenta' as RoutePath,
      label: 'Mi perfil',
      shortLabel: 'Perfil',
      icon: UserCircle2,
      hasAlert: false,
    },
    {
      id: 'dashboard/mis-reservas' as RoutePath,
      label: 'Mis reservas',
      shortLabel: 'Reservas',
      icon: Ticket,
      hasAlert: false,
    },
    {
      id: 'dashboard/mis-tarjetas' as RoutePath,
      label: 'Mis tarjetas',
      shortLabel: 'Tarjetas',
      icon: CreditCard,
      hasAlert: false,
    },
    {
      id: 'dashboard/facturacion' as RoutePath,
      label: 'Datos de facturación',
      shortLabel: 'Facturación',
      icon: FileText,
      hasAlert: billingProfiles.length === 0,
    },
    {
      id: 'dashboard/mis-pasajeros' as RoutePath,
      label: 'Mis pasajeros',
      shortLabel: 'Pasajeros',
      icon: Users,
      hasAlert: hasExpiringPassport,
    },
  ];

  return (
    <div className="flex-1 flex flex-col desk:flex-row min-h-[calc(100dvh-4rem)] bg-[#F4F6F8]">
      {/* Desktop Sticky Navy Sidebar (>= 951px) — Colapsable para ganar espacio en 951px+ */}
      <aside
        className={`no-print hidden desk:flex desk:sticky desk:top-16 desk:h-[calc(100dvh-4rem)] shrink-0 bg-[#042A44] text-white flex-col justify-between py-4 px-3 overflow-y-auto transition-all duration-300 ease-[cubic-bezier(0.25,1,0.35,1)] ${isSidebarCollapsed ? 'desk:w-[76px]' : 'desk:w-60'
          }`}
      >
        <div className="space-y-3">
          <div className={`flex ${isSidebarCollapsed ? 'justify-center' : 'justify-end'}`}>
            <button
              type="button"
              onClick={() => setIsSidebarCollapsed((prev) => !prev)}
              aria-label={isSidebarCollapsed ? 'Expandir menú lateral' : 'Colapsar menú lateral'}
              title={isSidebarCollapsed ? 'Expandir menú' : 'Colapsar menú'}
              className="p-2 rounded-lg text-gray-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            >
              {isSidebarCollapsed ? (
                <PanelLeftOpen className="w-4 h-4" aria-hidden="true" />
              ) : (
                <PanelLeftClose className="w-4 h-4" aria-hidden="true" />
              )}
            </button>
          </div>

          <nav aria-label="Menú del panel de usuario" className="flex flex-col gap-1.5">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentRoute === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigateTo(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  title={isSidebarCollapsed ? item.label : undefined}
                  className={`relative flex items-center ${isSidebarCollapsed ? 'justify-center px-2.5' : 'justify-between px-3.5'
                    } gap-2 py-3 rounded-xl text-base whitespace-nowrap transition-all duration-300 ease-[cubic-bezier(0.25,1,0.35,1)] cursor-pointer ${isActive
                      ? 'bg-white text-[#042A44] font-semibold shadow-sm'
                      : 'bg-transparent text-gray-200 hover:text-white hover:bg-white/10 font-normal'
                    }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                    {!isSidebarCollapsed && <span>{item.label}</span>}
                  </span>
                  {item.hasAlert && (
                    <span
                      title="Requiere atención"
                      className={`w-2 h-2 rounded-full bg-amber-400 shrink-0 ${isSidebarCollapsed ? 'absolute top-2 right-2' : ''
                        }`}
                      aria-label="Requiere atención"
                    />
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom link on Desktop */}
        <div className="flex flex-col gap-1 mt-auto pt-4 border-t border-white/10">
          <button
            type="button"
            onClick={() => setConfirmLogoutOpen(true)}
            title={isSidebarCollapsed ? 'Cerrar sesión' : undefined}
            className={`flex items-center ${isSidebarCollapsed ? 'justify-center px-2.5' : 'gap-3 px-4'
              } py-3 rounded-xl text-base font-medium text-gray-200 hover:text-white hover:bg-white/5 transition-colors cursor-pointer`}
          >
            <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
            {!isSidebarCollapsed && <span>Cerrar sesión</span>}
          </button>
        </div>
      </aside>

      {/* Main Content Area (extra bottom padding below 951px for floating bottom dock when visible) */}
      <section
        key={isModuleLoading ? `loading-${currentRoute}` : currentRoute}
        className={`flex-1 min-w-0 p-4 tablet:p-7 desk:p-10 ${isDashboardFormOpen ? 'pb-8' : 'pb-28'} desk:pb-10 max-w-full wide:max-w-full w-full animate-fade-in`}
      >
        {isModuleLoading ? <ModuleSkeleton route={currentRoute} /> : children}
      </section>

      {/* Phone & Tablet Floating Expanding-Pill Dock — Slides out on focused form sub-views (< 951px) */}
      <nav
        aria-label="Navegación rápida del panel"
        aria-hidden={isDashboardFormOpen}
        className={`no-print desk:hidden fixed bottom-3 left-1/2 -translate-x-1/2 w-[min(350px,calc(100%-1.5rem))] tablet:w-[min(390px,calc(100%-3rem))] z-30 bg-[#042A44]/95 backdrop-blur-md text-white border border-white/15 rounded-2xl p-1.5 shadow-[0_10px_28px_rgba(4,42,68,0.28)] transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.25,1,0.35,1)] ${isDashboardFormOpen
          ? 'translate-y-20 opacity-0 scale-95 pointer-events-none'
          : 'translate-y-0 opacity-100 scale-100 pointer-events-auto'
          }`}
      >
        <div className="flex items-center justify-between gap-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentRoute === item.id;
            return (
              <button
                key={item.id}
                type="button"
                title={item.label}
                aria-label={item.label}
                tabIndex={isDashboardFormOpen ? -1 : undefined}
                onClick={() => navigateTo(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative flex items-center justify-center h-11 basis-11 rounded-xl overflow-hidden transition-[flex-grow,background-color,color,padding,box-shadow,transform] duration-500 ease-[cubic-bezier(0.25,1,0.35,1)] active:scale-95 cursor-pointer ${isActive
                  ? 'grow shrink min-w-0 px-2.5 tablet:px-4 bg-white text-[#042A44] font-semibold shadow-sm'
                  : 'grow-0 shrink-0 px-0 bg-transparent text-gray-200 hover:text-white hover:bg-white/10 font-normal'
                  }`}
              >
                <div className="relative shrink-0">
                  <Icon
                    className={`w-[18px] h-[18px] transition-transform duration-500 ease-[cubic-bezier(0.25,1,0.35,1)] ${isActive ? 'scale-105' : 'scale-100'
                      }`}
                    aria-hidden="true"
                  />
                  {item.hasAlert && (
                    <span
                      className={`absolute -top-0.5 -right-1 w-2 h-2 rounded-full bg-amber-400 ring-2 transition-colors duration-300 ${isActive ? 'ring-white' : 'ring-[#042A44]'
                        }`}
                    />
                  )}
                </div>
                <span
                  className={`text-xs tablet:text-sm whitespace-nowrap overflow-hidden transition-[max-width,opacity,margin,transform] duration-500 ease-[cubic-bezier(0.25,1,0.35,1)] ${isActive
                    ? 'max-w-[120px] opacity-100 translate-x-0 ml-1 tablet:ml-1.5'
                    : 'max-w-0 opacity-0 -translate-x-1.5 ml-0 pointer-events-none'
                    }`}
                >
                  {item.shortLabel}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      <ConfirmModal
        isOpen={confirmLogoutOpen}
        title="Cerrar sesión"
        description="¿Está seguro de que desea cerrar su sesión actual en Aviatur.com?"
        confirmLabel="Cerrar sesión"
        cancelLabel="Cancelar"
        variant="primary"
        onConfirm={() => {
          setConfirmLogoutOpen(false);
          logout();
        }}
        onCancel={() => setConfirmLogoutOpen(false)}
      />
    </div>
  );
};
