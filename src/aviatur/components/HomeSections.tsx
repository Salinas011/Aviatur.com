import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { formatCurrency } from '@shared/utils/currency';
import { MessageCircle } from 'lucide-react';
import { Button } from '@shared/components/Button';

export const HomeSections: React.FC = () => {
  const { showToast, currency, performSearch } = useApp();
  const [newsletterEmail, setNewsletterEmail] = useState('');

  const recommended = [
    {
      id: 'rec-1',
      title: 'Vuela a Nueva York: Escapate y vive luces infinitas',
      dest: 'Nueva York (JFK)',
      priceCOP: 1890000,
      alt: 'Rascacielos iluminados en Nueva York al atardecer',
      image:
        'https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?auto=format&fit=crop&w=900&q=80',
    },
    {
      id: 'rec-2',
      title: 'Paquete Cartagena: arena blanca y noches llenas de magia',
      dest: 'Cartagena (CTG)',
      priceCOP: 680000,
      alt: 'Calles coloniales coloridas y cúpula histórica en Cartagena de Indias',
      image:
        'https://images.unsplash.com/photo-1583531172005-827ed04c7989?auto=format&fit=crop&w=900&q=80',
    },
    {
      id: 'rec-3',
      title: 'Hotel las Islas: Un destino ideal para escaparse',
      dest: 'Cartagena (CTG)',
      priceCOP: 1250000,
      alt: 'Cabaña de descanso frente al mar cristalino en Hotel las Islas',
      image:
        'https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=900&q=80',
    },
  ];

  const secondaryOffers = [
    {
      id: 'sec-1',
      title: 'Descubre las playas del Caribe colombiano',
      subtitle: `Vuelos + Hotel desde ${formatCurrency(890000, currency)}`,
      alt: 'Aguas turquesas y playa en el Caribe colombiano',
      image:
        'https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=900&q=80',
    },
    {
      id: 'sec-2',
      title: 'Escapadas culturales en Europa',
      subtitle: 'Madrid, París y Roma con tarifas especiales',
      alt: 'Arquitectura clásica europea en Madrid',
      image:
        'https://images.unsplash.com/photo-1539037116277-4db20889f2d4?auto=format&fit=crop&w=900&q=80',
    },
    {
      id: 'sec-3',
      title: 'Todo incluido en Riviera Maya',
      subtitle: 'Reserva anticipada con hasta 35% DCTO',
      alt: 'Costa caribeña con palmeras en Riviera Maya',
      image:
        'https://images.unsplash.com/photo-1510097467424-192d713fd8b2?auto=format&fit=crop&w=900&q=80',
    },
  ];

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail) return;
    showToast('Suscripción confirmada', 'Recibirás nuestras ofertas exclusivas en tu correo.');
    setNewsletterEmail('');
  };

  return (
    <div className="bg-white py-12 space-y-12">
      {/* Recomendados Aviatur (Figma 670:99645) */}
      <section className="max-w-[1280px] mx-auto px-4 sm:px-8" aria-labelledby="rec-heading">
        <div className="mb-5">
          <h2
            id="rec-heading"
            className="text-[clamp(1.25rem,1.6vw,1.5rem)] font-bold text-[#005CB9]"
          >
            Recomendados Aviatur
          </h2>
          <p className="text-sm text-[#475569] mt-1 leading-relaxed max-w-[65ch]">
            Variedad de ofertas y destinos seleccionados para usted
          </p>
        </div>

        {/* 3-Column Image Overlay Grid with Price Badge */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {recommended.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() =>
                performSearch({
                  vertical: 'Vuelos',
                  tripType: 'roundTrip',
                  origin: 'Bogotá (BOG)',
                  destination: item.dest,
                  departureDate: '2026-12-10',
                  returnDate: '2026-12-15',
                  passengersCount: 2,
                  cabinClass: 'Económica',
                })
              }
              className="group relative h-52 sm:h-56 w-full text-left rounded-2xl overflow-hidden cursor-pointer shadow-sm hover:shadow-lg transition-all"
            >
              <img
                src={item.image}
                alt={item.alt}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
              <div className="absolute top-3 right-3 px-3 py-1 rounded-full bg-white/95 text-[#042A44] text-xs font-bold shadow-sm">
                Desde {formatCurrency(item.priceCOP, currency)}
              </div>
              <div className="absolute bottom-4 left-4 right-4">
                <h3 className="text-white text-sm sm:text-base font-bold leading-snug">
                  {item.title}
                </h3>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Secondary Banners Strip */}
      <section className="max-w-[1280px] mx-auto px-4 sm:px-8" aria-label="Ofertas destacadas">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {secondaryOffers.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => showToast('Promoción Aviatur', item.title)}
              className="group relative h-44 w-full text-left rounded-2xl overflow-hidden cursor-pointer shadow-sm hover:shadow-lg transition-all"
            >
              <img
                src={item.image}
                alt={item.alt}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#042A44]/90 via-[#042A44]/35 to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 text-white">
                <h3 className="text-sm sm:text-base font-bold leading-snug">{item.title}</h3>
                <p className="text-xs text-blue-100 mt-0.5 leading-relaxed">{item.subtitle}</p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Newsletter Section */}
      <section className="max-w-[1280px] mx-auto px-4 sm:px-8" aria-labelledby="newsletter-heading">
        <div className="bg-[#F5F7F9] rounded-2xl p-6 md:p-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 border border-[#E2E8F0]">
          <div className="max-w-[65ch]">
            <h2
              id="newsletter-heading"
              className="text-[clamp(1.125rem,1.4vw,1.25rem)] font-bold text-[#042A44] leading-snug"
            >
              Reciba en su correo ofertas exclusivas, recomendaciones de viaje y las últimas novedades del turismo.
            </h2>
            <p className="text-sm text-[#5A5A5A] mt-1.5 leading-relaxed">
              “Su mundo, nuestro destino.” Manténgase conectado y descubra destinos imperdibles.
            </p>
          </div>

          <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-2.5 w-full lg:w-auto">
            <label htmlFor="newsletter-email" className="sr-only">
              Correo electrónico para suscripción
            </label>
            <input
              id="newsletter-email"
              type="email"
              required
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              placeholder="Correo electrónico"
              className="px-4 py-2.5 min-h-[2.75rem] rounded-full border border-gray-300 bg-white text-base sm:text-sm text-[#042A44] placeholder-[#5A5A5A] focus:outline-hidden focus:border-[#005CB9] min-w-[260px]"
            />
            <Button type="submit" variant="primary" size="lg" className="bg-[#005CB9] hover:bg-[#004a94] shrink-0">
              Suscribirme
            </Button>
          </form>
        </div>
      </section>

      {/* Floating Help Button (Figma bottom right) */}
      <button
        type="button"
        onClick={() => showToast('Asistencia Aviatur', 'Un asesor de viajes está disponible para ayudarte.')}
        className="fixed bottom-6 right-6 z-30 flex items-center gap-2 bg-white border border-[#D9D9D9] shadow-lg rounded-full pl-2 pr-4 py-1.5 min-h-[2.75rem] text-sm font-semibold text-[#042A44] hover:shadow-xl transition-all cursor-pointer"
      >
        <span
          aria-hidden="true"
          className="w-8 h-8 rounded-full bg-[#005CB9] text-white flex items-center justify-center"
        >
          <MessageCircle className="w-4 h-4" />
        </span>
        <span>¿Necesita ayuda?</span>
      </button>
    </div>
  );
};
