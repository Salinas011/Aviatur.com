import React, { useEffect } from 'react';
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
import { initClarity, setClarityTag } from '@shared/utils/clarity';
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
} from '@products/hoteles';
import { FlightHotelSearch } from '@products/vuelo-hotel/components/FlightHotelSearch';
import { PackageSearch } from '@products/paquetes/components/PackageSearch';
import { CruiseSearch } from '@products/cruceros/components/CruiseSearch';
import { CarSearch } from '@products/autos/components/CarSearch';
import { ParkSearch } from '@products/parques/components/ParkSearch';
import { AssistanceSearch } from '@products/asistencia/components/AssistanceSearch';

const MainContent: React.FC = () => {
  const { currentRoute, activeVertical } = useApp();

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

  // Home View (Transaccional Aviatur.com con buscador limpio en el Hero y productos en el Navbar)
  const isHoteles = activeVertical === 'Hoteles';
  const heroTitleByVertical: Record<string, string> = {
    Vuelos: 'Reserve su próximo vuelo',
    Hoteles: 'Hoteles y alojamientos',
    'Vuelo + hotel': 'Reserve vuelo y hotel en un solo lugar',
    Paquetes: 'Reserve sus paquetes turísticos en Colombia y el mundo',
    Cruceros: 'Su viaje ideal a bordo de un crucero',
    Autos: 'Encuentre el carro ideal para su viaje',
    Parques: 'Reserve las entradas a sus parques temáticos favoritos',
    Asistencia: 'Viaje seguro con su tarjeta de asistencia',
  };
  const heroTitle = heroTitleByVertical[activeVertical] ?? heroTitleByVertical.Vuelos;

  const renderActiveSearch = () => {
    switch (activeVertical) {
      case 'Hoteles':
        return <HotelSearch embedded />;
      case 'Vuelo + hotel':
        return <FlightHotelSearch embedded />;
      case 'Paquetes':
        return <PackageSearch embedded />;
      case 'Cruceros':
        return <CruiseSearch embedded />;
      case 'Autos':
        return <CarSearch embedded />;
      case 'Parques':
        return <ParkSearch embedded />;
      case 'Asistencia':
        return <AssistanceSearch embedded />;
      default:
        return <FlightSearch embedded />;
    }
  };

  return (
    <div className="flex-1 flex flex-col">
      {/* Hero Banner (Mobile limpio sin foto; Tablet/Desk con la foto cortando a mitad del buscador flotante) */}
      <section className="relative bg-[var(--ds-white)] pt-5 pb-4 tablet:pt-7 tablet:pb-4 desk:pt-8 desk:pb-5">
        <div
          aria-hidden="true"
          className={`hidden tablet:block absolute inset-x-0 top-0 tablet:h-[13.5rem] desk:h-[12.5rem] overflow-hidden pointer-events-none transition-colors duration-500 ${isHoteles ? 'bg-[var(--ds-hero-hotel-bg)]' : 'bg-[var(--ds-secondary)]'
            }`}
        >
          <div
            className={`absolute inset-0 bg-cover bg-center transition-opacity duration-500 ${isHoteles ? 'opacity-0' : 'opacity-100'
              }`}
            style={{
              backgroundImage: `url('/assets/home/hero-flights.jpg')`,
            }}
          />
          <div
            className={`absolute inset-0 bg-cover bg-center transition-opacity duration-500 ${isHoteles ? 'opacity-100' : 'opacity-0'
              }`}
            style={{
              backgroundImage: `url('/assets/hoteles-home/hero-bg.png')`,
            }}
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(to bottom, var(--ds-hero-scrim-top), var(--ds-hero-scrim-mid), var(--ds-hero-scrim-bottom))',
            }}
          />
        </div>

        <div className="relative z-10 max-w-[1280px] mx-auto px-4 tablet:px-6 desk:px-8 mb-3.5 tablet:mb-4">
          <h1
            key={heroTitle}
            className="text-2xl tablet:text-[28px] desk:text-[32px] font-bold text-[var(--ds-primary)] tablet:text-[var(--ds-white)] leading-tight tracking-tight animate-fade-in"
          >
            {heroTitle}
          </h1>
        </div>

        {/* Buscador Unificado (productos movidos al Navbar) */}
        <div className="w-full max-w-[1280px] mx-auto px-4 tablet:px-6 desk:px-8 relative z-20">
          <div
            key={activeVertical}
            className="bg-[var(--ds-white)] rounded-2xl border border-[var(--ds-gray-200)] shadow-[var(--ds-shadow-lg)] animate-fade-in"
          >
            {renderActiveSearch()}
          </div>
        </div>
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
  const { currentRoute, activeVertical } = useApp();
  const isDashboardRoute = currentRoute.startsWith('dashboard/');

  useEffect(() => {
    initClarity();
  }, []);

  useEffect(() => {
    setClarityTag('route', currentRoute);
    setClarityTag('vertical', activeVertical);
    if (currentRoute === 'agencia') {
      document.documentElement.dataset.brand = 'travesia';
    } else {
      delete document.documentElement.dataset.brand;
    }
  }, [currentRoute, activeVertical]);

  useEffect(() => {
    const bg = isDashboardRoute ? 'var(--ds-dashboard-bg)' : 'var(--ds-white)';
    document.documentElement.style.backgroundColor = bg;
    document.body.style.backgroundColor = bg;
  }, [isDashboardRoute]);

  return (
    <div
      className={`min-h-dvh flex flex-col text-[var(--ds-secondary)] ${isDashboardRoute ? 'bg-[var(--ds-dashboard-bg)]' : 'bg-[var(--ds-white)]'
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
