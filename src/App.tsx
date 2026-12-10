import React, { useEffect, useState } from 'react';
import {
  AppProvider,
  useApp,
  Header,
  Footer,
  HomeSections,
  LoginModal,
  ToastContainer,
} from '@aviatur/index';
import { ErrorBoundary } from '@shared/components/ErrorBoundary';
import {
  DashboardLayout,
  MiCuentaView,
  MisReservasView,
  FacturacionView,
  MisTarjetasView,
  MisPasajerosView,
} from '@mi-cuenta/index';
import {
  FlightSearch,
  SearchResultsView,
  CheckoutView,
} from '@products/vuelos';
import {
  HotelRoomListView,
  HotelAvailabilityView,
  HotelCheckoutView,
  HotelSearch,
  HotelHomeSections,
} from '@products/hoteles';

const MainContent: React.FC = () => {
  const { currentRoute, activeVertical, navigateTo } = useApp();
  const [selectedHotelDest, setSelectedHotelDest] = useState<string | undefined>(undefined);

  if (currentRoute === 'dashboard/mi-cuenta') {
    return (
      <DashboardLayout>
        <MiCuentaView />
      </DashboardLayout>
    );
  }

  if (currentRoute === 'dashboard/mis-reservas') {
    return (
      <DashboardLayout>
        <MisReservasView />
      </DashboardLayout>
    );
  }

  if (currentRoute === 'dashboard/facturacion') {
    return (
      <DashboardLayout>
        <FacturacionView />
      </DashboardLayout>
    );
  }

  if (currentRoute === 'dashboard/mis-tarjetas') {
    return (
      <DashboardLayout>
        <MisTarjetasView />
      </DashboardLayout>
    );
  }

  if (currentRoute === 'dashboard/mis-pasajeros') {
    return (
      <DashboardLayout>
        <MisPasajerosView />
      </DashboardLayout>
    );
  }

  if (currentRoute === 'resultados') {
    return (
      <div className="flex-1 flex flex-col">
        <SearchResultsView />
        <Footer />
      </div>
    );
  }

  if (currentRoute === 'checkout') {
    return (
      <div className="flex-1 flex flex-col">
        <CheckoutView />
        <Footer />
      </div>
    );
  }

  if (currentRoute === 'hoteles/disponibilidad') {
    return (
      <div className="flex-1 flex flex-col">
        <HotelAvailabilityView />
        <Footer />
      </div>
    );
  }

  if (currentRoute === 'hoteles/checkout') {
    return (
      <div className="flex-1 flex flex-col">
        <HotelCheckoutView />
      </div>
    );
  }

  if (currentRoute === 'hoteles/room-list') {
    return (
      <div className="flex-1 flex flex-col">
        <HotelRoomListView />
        <Footer />
      </div>
    );
  }

  if (activeVertical === 'Hoteles') {
    return (
      <div className="flex-1 flex flex-col">
        {/* Hero Banner Hoteles (Figma 9:96719) */}
        <section className="relative bg-[#1B2A38] py-10 sm:py-14 desk:py-[60px]">
          <div
            className="absolute inset-0 bg-cover bg-center pointer-events-none"
            style={{
              backgroundImage: `url('/assets/hoteles-home/hero-bg.png')`,
            }}
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-black/50 pointer-events-none"
          />

          <div className="relative z-10 max-w-[1280px] mx-auto px-4 sm:px-8 mb-6 sm:mb-8 flex flex-wrap items-center justify-between gap-3">
            <h1 className="text-2xl sm:text-[32px] font-bold text-white leading-[1.4] tracking-tight">
              Hoteles
            </h1>
            <button
              type="button"
              onClick={() => navigateTo('hoteles/room-list')}
              className="min-h-[40px] px-4 py-2 rounded-full bg-[var(--ds-action)] hover:bg-[var(--ds-action-hover)] text-white text-xs sm:text-sm font-medium transition-colors cursor-pointer shadow"
            >
              Ver Room List: Hotel Las Islas
            </button>
          </div>

          <HotelSearch selectedDestination={selectedHotelDest} />
        </section>

        <HotelHomeSections
          onSelectDestination={(dest) => setSelectedHotelDest(dest)}
        />

        <Footer />
      </div>
    );
  }

  // Home View (Figma 670:99645)
  return (
    <div className="flex-1 flex flex-col">
      {/* Hero Banner with dark slate sky/flight background + Left Vertical Title + Search Engine */}
      <section className="relative bg-[#434F5B] pt-10 pb-12 sm:pt-12 sm:pb-16 overflow-hidden">
        {/* Background Photo Overlay */}
        <div
          className="absolute inset-0 opacity-35 bg-cover bg-center pointer-events-none"
          style={{
            backgroundImage: `url('https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=1920&q=80')`,
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#3A4550]/60 to-[#2C3640]/70 pointer-events-none" />

        <div className="relative z-10 max-w-[1280px] mx-auto px-4 sm:px-8 mb-5 flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-[clamp(1.625rem,3vw,2.125rem)] font-bold text-white tracking-tight">
            {activeVertical}
          </h1>
        </div>

        <FlightSearch />
      </section>

      {/* Home Content Sections */}
      <HomeSections />

      <Footer />
    </div>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <AppShell />
      </AppProvider>
    </ErrorBoundary>
  );
}

const AppShell: React.FC = () => {
  const { currentRoute } = useApp();
  const isDashboardRoute = currentRoute.startsWith('dashboard/');

  useEffect(() => {
    const bg = isDashboardRoute ? '#F4F6F8' : '#FFFFFF';
    document.documentElement.style.backgroundColor = bg;
    document.body.style.backgroundColor = bg;
  }, [isDashboardRoute]);

  return (
    <div
      className={`min-h-dvh flex flex-col text-[#042A44] ${isDashboardRoute ? 'bg-[#F4F6F8]' : 'bg-white'
        }`}
    >
      {currentRoute !== 'resultados' &&
        currentRoute !== 'checkout' &&
        currentRoute !== 'hoteles/disponibilidad' &&
        currentRoute !== 'hoteles/room-list' &&
        currentRoute !== 'hoteles/checkout' && <Header />}
      <main className="flex-1 flex flex-col">
        <MainContent />
      </main>
      <ToastContainer />
      <LoginModal />
    </div>
  );
};
