import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useApp } from '../context/AppContext';
import { Button } from '@shared/components/Button';
import { FundamentalsIcon } from '@shared/components/FundamentalsIcon';
import { getBrandConfig } from '@shared/config/brand';
import { useScrollLock } from '@shared/utils/useScrollLock';
import { validateEmail, validateName } from '@shared/utils/validators';
import { trackClarityEvent } from '@shared/utils/clarity';

type FooterSectionKey = 'about' | 'service' | 'other' | 'legal';

interface FooterColumnConfig {
  key: FooterSectionKey;
  title: string;
  items: Array<{ label: string; onClick: () => void }>;
}

const SOCIAL_LINKS = [
  { id: 'facebook', label: 'Facebook de Aviatur', icon: '/assets/footer/social_facebook.svg' },
  { id: 'instagram', label: 'Instagram de Aviatur', icon: '/assets/footer/social_instagram.svg' },
  { id: 'tiktok', label: 'TikTok de Aviatur', icon: '/assets/footer/social_tiktok.svg' },
  { id: 'twitter', label: 'X (Twitter) de Aviatur', icon: '/assets/footer/social_twitter.svg' },
  { id: 'linkedin', label: 'LinkedIn de Aviatur', icon: '/assets/footer/social_linkedin.svg' },
  { id: 'youtube', label: 'YouTube de Aviatur', icon: '/assets/footer/social_youtube.svg' },
] as const;

const CURRENT_YEAR = new Date().getFullYear();

const PARTNER_SEALS = [
  { id: 'sic', alt: 'Superintendencia de Industria y Comercio', src: '/assets/footer/logo_sic.png', widthClass: 'w-[84px]' },
  { id: 'ccc', alt: 'Cámara Colombiana de Comercio Electrónico', src: '/assets/footer/logo_ccc.png', widthClass: 'w-[84px]' },
  { id: 'anato', alt: 'ANATO Asociación Colombiana de Agencias de Viajes', src: '/assets/footer/logo_anato.png', widthClass: 'w-[74px]' },
  { id: 'placetopay', alt: 'PlacetoPay pagos en línea', src: '/assets/footer/logo_placetopay.png', widthClass: 'w-[84px]' },
  { id: 'iata', alt: 'IATA Asociación Internacional de Transporte Aéreo', src: '/assets/footer/logo_iata.png', widthClass: 'w-[34px]' },
] as const;

export const Footer: React.FC = () => {
  const { showToast, navigateTo, currentRoute } = useApp();
  const brand = getBrandConfig(currentRoute);
  const [openGroups, setOpenGroups] = useState<Record<FooterSectionKey, boolean>>({
    about: false,
    service: false,
    other: false,
    legal: false,
  });
  const [newsletterOpen, setNewsletterOpen] = useState(false);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [wantsOffers, setWantsOffers] = useState(true);
  const [acceptedPrivacy, setAcceptedPrivacy] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useScrollLock(newsletterOpen);

  useEffect(() => {
    if (!newsletterOpen) return;
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setNewsletterOpen(false);
    };
    window.addEventListener('keydown', onEsc);
    return () => window.removeEventListener('keydown', onEsc);
  }, [newsletterOpen]);

  const handleOpenNewsletter = () => {
    setFormError(null);
    setNewsletterOpen(true);
    trackClarityEvent('home_newsletter_modal_open');
  };

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nameErr = validateName(fullName, 'su nombre completo');
    if (nameErr) {
      setFormError(nameErr);
      return;
    }
    const emailErr = validateEmail(email);
    if (emailErr) {
      setFormError(emailErr);
      return;
    }
    if (!acceptedPrivacy) {
      setFormError('Por favor, autorice el tratamiento de sus datos personales para continuar.');
      return;
    }
    setFormError(null);
    setNewsletterOpen(false);
    setFullName('');
    setEmail('');
    setAcceptedPrivacy(false);
    trackClarityEvent('home_newsletter_subscribe');
    showToast(
      '¡Suscripción confirmada!',
      `Pronto recibirá boletines y ofertas exclusivas de ${brand.domain} en su correo.`,
      'success'
    );
  };

  const handleInfoLink = (label: string, message: string) => {
    showToast(label, message, 'info');
  };

  const toggleGroup = (key: FooterSectionKey) => {
    setOpenGroups((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const linkColumns: FooterColumnConfig[] = [
    {
      key: 'about',
      title: 'Acerca de nosotros',
      items: [
        {
          label: 'Nuestra organización',
          onClick: () =>
            handleInfoLink('Nuestra organización', 'Más de 65 años liderando el turismo en Colombia y el mundo.'),
        },
        {
          label: 'Sucursales',
          onClick: () =>
            handleInfoLink('Sucursales', 'Atención presencial en nuestras oficinas principales en Colombia.'),
        },
        {
          label: 'Premios y certificaciones',
          onClick: () =>
            handleInfoLink('Premios y certificaciones', 'Respaldo de calidad ISO 9001, IATA y ANATO.'),
        },
        {
          label: 'Turismo sostenible',
          onClick: () =>
            handleInfoLink('Turismo sostenible', 'Comprometidos con el turismo responsable y la protección ambiental.'),
        },
        {
          label: 'Trabaje con nosotros',
          onClick: () =>
            handleInfoLink('Trabaje con nosotros', 'Envíe su hoja de vida a través de nuestro portal de talento humano.'),
        },
        {
          label: 'Revista Horizontes y contenidos',
          onClick: () =>
            handleInfoLink(`Contenidos ${brand.brandName}`, 'Guías de viaje, destinos imperdibles y novedades del turismo.'),
        },
      ],
    },
    {
      key: 'service',
      title: 'Servicio al cliente',
      items: [
        {
          label: 'Centro de ayuda',
          onClick: () =>
            handleInfoLink('Centro de ayuda', 'Atención 24/7 en Bogotá (601) 382 1616 o línea nacional 01 8000 911 555.'),
        },
        {
          label: 'Preguntas frecuentes',
          onClick: () => document.getElementById('ayuda-aviatur')?.scrollIntoView({ behavior: 'smooth' }),
        },
        {
          label: 'Radicar PQR',
          onClick: () =>
            handleInfoLink('Radicar PQR', `Escríbanos a ${brand.supportEmail} para gestionar su solicitud.`),
        },
        {
          label: 'Facturación electrónica',
          onClick: () => navigateTo('dashboard/facturacion'),
        },
        {
          label: 'Estado de vuelos y reservas',
          onClick: () => navigateTo('dashboard/mis-reservas'),
        },
      ],
    },
    {
      key: 'other',
      title: 'Otros productos y servicios',
      items: [
        {
          label: 'Viajes corporativos',
          onClick: () =>
            handleInfoLink('Viajes corporativos', 'Soluciones integrales de movilidad empresarial para su compañía.'),
        },
        {
          label: `Tarjeta regalo ${brand.brandName}`,
          onClick: () =>
            handleInfoLink(`Tarjeta regalo ${brand.brandName}`, 'Regale experiencias de viaje redimibles en tiquetes y hoteles.'),
        },
        {
          label: 'Seguros y asistencia médica',
          onClick: () =>
            handleInfoLink('Asistencia médica', 'Cobertura internacional en salud, equipaje y cancelaciones.'),
        },
        {
          label: 'Cruceros y circuitos',
          onClick: () =>
            handleInfoLink('Cruceros y circuitos', 'Itinerarios diseñados con navieras y operadores líderes.'),
        },
        {
          label: 'Alquiler de autos',
          onClick: () =>
            handleInfoLink('Alquiler de autos', 'Tarifas globales con kilómetros ilimitados y coberturas incluidas.'),
        },
      ],
    },
    {
      key: 'legal',
      title: 'Términos y condiciones',
      items: [
        {
          label: 'Términos y condiciones del sitio',
          onClick: () =>
            handleInfoLink('Términos del sitio', `Condiciones generales de uso y contratación en ${brand.domain}.`),
        },
        {
          label: 'Política de privacidad y tratamiento de datos',
          onClick: () =>
            handleInfoLink('Política de privacidad', 'Tratamiento de datos personales conforme a la Ley 1581 de 2012.'),
        },
        {
          label: 'Derechos del pasajero y deberes del transportador',
          onClick: () =>
            handleInfoLink('Derechos del pasajero', 'Información conforme a los Reglamentos Aeronáuticos de Colombia.'),
        },
        {
          label: 'SIC · Aerocivil · RUES',
          onClick: () =>
            handleInfoLink('Entidades de control', 'Superintendencia de Industria y Comercio y Aeronáutica Civil.'),
        },
        {
          label: 'Prevención ESCNNA · Ley 679',
          onClick: () =>
            handleInfoLink(
              'Prevención ESCNNA',
              `${brand.brandName} rechaza la explotación sexual comercial de niños, niñas y adolescentes.`
            ),
        },
      ],
    },
  ];

  return (
    <footer className="w-full overflow-x-clip bg-[var(--ds-secondary)] text-white pt-10 tablet:pt-12 pb-8 border-t border-white/10">
      <div className="max-w-[1280px] mx-auto px-4 tablet:px-8 space-y-7">
        {/* Top Row: Brand Promise ("Su mundo, nuestro destino.") + Official Social Icons */}
        <div className="flex flex-col desk:flex-row desk:items-end justify-between gap-6 pb-6 border-b border-white/15">
          <div className="space-y-3 max-w-[34rem]">
            <div className="flex items-center">
              {brand.isPartnerAgency ? (
                <span className="inline-flex items-center gap-2.5 shrink-0">
                  <svg
                    width="30"
                    height="30"
                    viewBox="0 0 28 28"
                    fill="none"
                    aria-hidden="true"
                    className="shrink-0"
                  >
                    <rect width="28" height="28" rx="8" fill="var(--ds-primary)" />
                    <path
                      d="M7.5 18.5L13.5 8.5L17 14.5L19.5 11L21.5 18.5H7.5Z"
                      fill="#FFFFFF"
                    />
                  </svg>
                  <span className="text-xl tablet:text-2xl font-extrabold tracking-tight text-white">
                    TRAVESÍA<span className="text-[var(--ds-primary-300)]">.co</span>
                  </span>
                </span>
              ) : (
                <img
                  src="/assets/logos/aviatur-logo-white.svg"
                  alt="Aviatur.com"
                  className="h-7 tablet:h-8 w-auto object-contain shrink-0"
                />
              )}
            </div>
            <p className="text-base tablet:text-lg font-bold text-white leading-snug">
              Reciba ofertas exclusivas, recomendaciones de viaje y las últimas novedades del turismo.
            </p>
            <p className="text-sm text-[#D1D1D1]">“Su mundo, nuestro destino.”</p>
            <div className="pt-1">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={handleOpenNewsletter}
                className="tablet:px-6"
              >
                Suscribirme
              </Button>
            </div>
          </div>

          <div className="flex flex-col desk:items-end gap-3 w-full desk:max-w-sm">
            <div className="flex flex-wrap items-center gap-1.5 tablet:gap-3 desk:gap-5">
              {SOCIAL_LINKS.map((social) => (
                <button
                  key={social.id}
                  type="button"
                  aria-label={social.label}
                  onClick={() =>
                    handleInfoLink(social.label, 'Síganos para conocer promociones y destinos destacados.')
                  }
                  className="min-w-[2.75rem] min-h-[2.75rem] desk:min-w-0 desk:min-h-0 flex items-center justify-center opacity-85 hover:opacity-100 hover:scale-110 transition-all cursor-pointer"
                >
                  <img src={social.icon} alt="" aria-hidden="true" className="w-5 h-5" />
                </button>
              ))}
            </div>
            <p className="text-xs tablet:text-sm text-[#D1D1D1] desk:text-right leading-relaxed">
              Manténgase conectado y descubra destinos imperdibles, tendencias de viaje y promociones que no querrá perderse.
            </p>
          </div>
        </div>

        {/* Middle Navigation Columns: Accordions on Phone/Tablet (< 951px), 4 Open Columns on Desktop */}
        <div className="grid grid-cols-1 desk:grid-cols-4 gap-0 desk:gap-6 pb-6 border-b border-white/15 divide-y divide-white/15 desk:divide-y-0">
          {linkColumns.map((col) => {
            const isOpen = openGroups[col.key];
            return (
              <div key={col.key} className="py-1 desk:py-0">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => toggleGroup(col.key)}
                  className="desk:hidden w-full flex items-center justify-between min-h-[3rem] py-2 text-left text-sm font-semibold text-white cursor-pointer"
                >
                  <span>{col.title}</span>
                  <FundamentalsIcon
                    name="keyboard_arrow_down"
                    className={`w-4 h-4 text-white transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                <h3 className="hidden desk:block text-sm font-semibold text-white mb-3">
                  {col.title}
                </h3>

                <div className="avia-accordion-content desk:block!" data-open={isOpen}>
                  <div className="avia-accordion-inner">
                    <ul className="space-y-1.5 desk:space-y-2 pb-3 desk:pb-0 text-sm text-white/75">
                      {col.items.map((item) => (
                        <li key={item.label}>
                          <button
                            type="button"
                            onClick={item.onClick}
                            className="min-h-[2.25rem] desk:min-h-0 py-1 desk:py-0.5 hover:text-white transition-colors cursor-pointer text-left w-full desk:w-auto font-medium"
                          >
                            {item.label}
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Contact Info (Left) + UNICEF & Official Legal Seals (Right) matching Fundamentals ✨ Footer */}
        <div className="grid grid-cols-1 desk:grid-cols-12 gap-6 items-start">
          {/* Contact Column */}
          <div className="desk:col-span-5 space-y-3 text-sm text-[#D1D1D1] avia-tabular">
            <button
              type="button"
              onClick={() =>
                handleInfoLink(brand.whatsappToastTitle, `Atención directa para todos los países: ${brand.supportInternationalText}.`)
              }
              className="flex items-center gap-2.5 min-h-[2.5rem] hover:text-white transition-colors text-left cursor-pointer"
            >
              <FundamentalsIcon name="whatsapp" className="w-4 h-4 text-[#D1D1D1] shrink-0" />
              <span>{brand.supportInternationalText}</span>
            </button>

            <a
              href={brand.supportPhoneHref}
              className="flex items-start gap-2.5 min-h-[2.5rem] hover:text-white transition-colors w-fit"
            >
              <img src="/assets/footer/call_icon.svg" alt="" aria-hidden="true" className="w-[18px] h-[18px] mt-0.5 shrink-0" />
              <span>
                {brand.supportPhoneLines}
                <br />
                {brand.supportNationalDisplay}
              </span>
            </a>

            <div className="flex items-center gap-2.5 min-h-[2rem]">
              <img src="/assets/footer/location_icon.svg" alt="" aria-hidden="true" className="w-[18px] h-[18px] shrink-0" />
              <span>{brand.address}</span>
            </div>

            <a
              href={`mailto:${brand.supportEmail}`}
              className="flex items-center gap-2.5 min-h-[2.5rem] hover:text-white transition-colors w-fit"
            >
              <img src="/assets/footer/mail_icon.svg" alt="" aria-hidden="true" className="w-[18px] h-[18px] shrink-0" />
              <span>{brand.supportEmail}</span>
            </a>
          </div>

          {/* Social Impact Box + NIT/RNT + Official Seals */}
          <div className="desk:col-span-7 space-y-5">
            <div className="bg-[var(--ds-secondary-900)] rounded-[var(--ds-radius-8)] p-4 text-center">
              <p className="text-xs tablet:text-sm text-[#D1D1D1] leading-relaxed">
                <strong className="font-semibold text-white">{brand.socialImpactLead}</strong>
                {brand.socialImpactBody}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs tablet:text-sm text-[#D1D1D1] avia-tabular">
              <span className="inline-flex items-center gap-1.5">
                <img src="/assets/footer/nit_icon.svg" alt="" aria-hidden="true" className="w-3.5 h-3.5 shrink-0" />
                <span>{brand.nit}</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <img src="/assets/footer/domain_icon.svg" alt="" aria-hidden="true" className="w-3.5 h-3.5 shrink-0" />
                <span>{brand.legalEntity}</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <img src="/assets/footer/registration_icon.svg" alt="" aria-hidden="true" className="w-3.5 h-3.5 shrink-0" />
                <span>{brand.rnt}</span>
              </span>
            </div>

            {/* Official Seals: SIC, CCC, ANATO, PlacetoPay, IATA */}
            <div className="flex flex-wrap items-center justify-start desk:justify-end gap-5 pt-1 opacity-85">
              {PARTNER_SEALS.map((seal) => (
                <div key={seal.id} className={`h-6 flex items-center justify-center ${seal.widthClass}`}>
                  <img
                    src={seal.src}
                    alt={seal.alt}
                    loading="lazy"
                    className="max-h-5 w-auto object-contain"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Copyright */}
        <div className="pt-4 border-t border-white/10 flex flex-col tablet:flex-row items-start tablet:items-center justify-between gap-2 text-xs tablet:text-sm text-[#D1D1D1]">
          <p>
            {CURRENT_YEAR} © {brand.copyrightText}
          </p>
          <p className="avia-tabular">
            {brand.corporateFooter}
          </p>
        </div>
      </div>

      {newsletterOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="newsletter-modal-title"
            onClick={() => setNewsletterOpen(false)}
            style={{ backgroundColor: 'var(--ds-scrim)' }}
            className="fixed inset-0 z-[9990] flex items-center justify-center p-4 animate-fade-in"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-[680px] flex flex-col items-end gap-3"
            >
              <button
                type="button"
                onClick={() => setNewsletterOpen(false)}
                aria-label="Cerrar suscripción a Newsletter"
                className="w-11 h-11 rounded-full bg-[var(--ds-white)] text-[var(--ds-secondary)] shadow-[var(--ds-shadow-lg)] flex items-center justify-center hover:bg-[var(--ds-surface)] transition-colors cursor-pointer"
              >
                <FundamentalsIcon name="close" className="w-4 h-4" />
              </button>

              <form
                onSubmit={handleNewsletterSubmit}
                noValidate
                className="w-full bg-[var(--ds-white)] rounded-2xl border border-[var(--ds-gray-200)] shadow-[var(--ds-shadow-lg)] p-6 tablet:p-8 space-y-6 animate-scale-in"
              >
                <div className="flex items-center justify-center gap-3 text-center">
                  <span
                    aria-hidden="true"
                    className="w-10 h-10 rounded-full bg-[var(--ds-primary-50)] text-[var(--ds-primary)] flex items-center justify-center shrink-0"
                  >
                    <FundamentalsIcon name="send" className="w-5 h-5" />
                  </span>
                  <h2
                    id="newsletter-modal-title"
                    className="text-lg tablet:text-xl font-bold text-[var(--ds-secondary)] tracking-tight"
                  >
                    Suscríbase a nuestro Newsletter
                  </h2>
                </div>

                <div className="grid grid-cols-1 tablet:grid-cols-2 gap-3.5">
                  <div className="rounded-[var(--ds-radius-8)] border border-[var(--color-avia-border)] bg-[var(--ds-white)] px-3.5 py-2 focus-within:border-[var(--ds-primary)] focus-within:ring-2 focus-within:ring-[var(--ds-primary)]/15 transition-colors">
                    <label
                      htmlFor="newsletter-fullname"
                      className="block text-xs font-medium text-[var(--ds-secondary)] leading-[1.3] mb-0.5"
                    >
                      Nombre Completo
                    </label>
                    <input
                      id="newsletter-fullname"
                      type="text"
                      value={fullName}
                      onChange={(e) => {
                        setFullName(e.target.value);
                        setFormError(null);
                      }}
                      placeholder="Ingrese su nombre"
                      className="w-full text-base tablet:text-sm text-[var(--ds-secondary)] placeholder-[var(--ds-gray-500)] bg-transparent focus:outline-hidden"
                    />
                  </div>

                  <div className="rounded-[var(--ds-radius-8)] border border-[var(--color-avia-border)] bg-[var(--ds-white)] px-3.5 py-2 focus-within:border-[var(--ds-primary)] focus-within:ring-2 focus-within:ring-[var(--ds-primary)]/15 transition-colors">
                    <label
                      htmlFor="newsletter-email"
                      className="block text-xs font-medium text-[var(--ds-secondary)] leading-[1.3] mb-0.5"
                    >
                      Correo electrónico
                    </label>
                    <input
                      id="newsletter-email"
                      type="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        setFormError(null);
                      }}
                      placeholder="nombre@correo.com"
                      className="w-full text-base tablet:text-sm text-[var(--ds-secondary)] placeholder-[var(--ds-gray-500)] bg-transparent focus:outline-hidden"
                    />
                  </div>
                </div>

                <div className="space-y-2.5 flex flex-col items-start tablet:items-center">
                  <label className="inline-flex items-start tablet:items-center gap-2.5 text-xs tablet:text-sm text-[var(--ds-secondary)] cursor-pointer min-h-[2.25rem]">
                    <input
                      type="checkbox"
                      checked={wantsOffers}
                      onChange={(e) => setWantsOffers(e.target.checked)}
                      className="mt-0.5 tablet:mt-0 w-4 h-4 rounded-xs accent-[var(--ds-primary)] cursor-pointer shrink-0"
                    />
                    <span>Me gustaría recibir boletines y ofertas especiales por correo electrónico.</span>
                  </label>

                  <label className="inline-flex items-start tablet:items-center gap-2.5 text-xs tablet:text-sm text-[var(--ds-secondary)] cursor-pointer min-h-[2.25rem]">
                    <input
                      type="checkbox"
                      checked={acceptedPrivacy}
                      onChange={(e) => {
                        setAcceptedPrivacy(e.target.checked);
                        setFormError(null);
                      }}
                      className="mt-0.5 tablet:mt-0 w-4 h-4 rounded-xs accent-[var(--ds-primary)] cursor-pointer shrink-0"
                    />
                    <span>
                      Autorizo el tratamiento de mis datos personales de conformidad con la{' '}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          handleInfoLink(
                            'Política de datos y privacidad',
                            'Tratamiento de datos personales conforme a la Ley 1581 de 2012.'
                          );
                        }}
                        className="underline font-medium text-[var(--ds-secondary)] hover:text-[var(--ds-primary)] cursor-pointer"
                      >
                        política de datos y privacidad.
                      </button>
                    </span>
                  </label>
                </div>

                {formError && (
                  <div
                    role="alert"
                    className="flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl bg-[var(--ds-destructive-50)] border border-[var(--ds-destructive)]/25 text-xs font-medium text-[var(--ds-destructive)]"
                  >
                    <FundamentalsIcon name="error" className="w-4 h-4 shrink-0" />
                    <span>{formError}</span>
                  </div>
                )}

                <div className="flex justify-center pt-1">
                  <Button type="submit" variant="primary" size="lg" className="tablet:px-10">
                    Suscribirme
                  </Button>
                </div>
              </form>
            </div>
          </div>,
          document.body
        )}
    </footer>
  );
};
