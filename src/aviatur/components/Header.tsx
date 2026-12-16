import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useApp } from '../context/AppContext';
import type { CurrencyCode } from '@shared/types';
import { FundamentalsIcon, type FundamentalsIconName } from '@shared/components/FundamentalsIcon';
import { CountryFlag } from '@shared/components/CountryFlag';
import { SearchLayerShell } from '@shared/components/SearchLayerShell';
import { Button } from '@shared/components/Button';
import { InputField } from '@shared/components/InputField';
import { getBrandConfig } from '@shared/config/brand';
import {
  HEADER_PRODUCT_LINKS,
  type HeaderProductLink,
  type ProductSlug,
} from '@products/registry';
import { setClarityTag, trackClarityEvent } from '@shared/utils/clarity';
import { ChevronRight, Headphones, LogOut, Users } from 'lucide-react';
import {
  SupportChannelModal,
  SupportChannelsList,
  triggerSupportChannel,
  type SupportChannelItem,
} from './SupportChannelsWidget';

const PRIORITY_SLUGS: readonly ProductSlug[] = ['vuelos', 'hoteles', 'paquetes', 'autos'];
const MIN_DESKTOP_PRODUCTS = 4;

const PRODUCT_NAV_ICONS: Record<ProductSlug, FundamentalsIconName> = {
  vuelos: 'flight',
  hoteles: 'bed',
  paquetes: 'luggage',
  autos: 'directions_car',
  'arme-su-plan': 'tour',
  cruceros: 'directions_boat',
  actividades: 'local_activity',
  parques: 'attractions',
  asistencia: 'medical_services',
  'tarjeta-regalo': 'redeem',
  trenes: 'train',
  'vuelo-hotel': 'flights_and_hotels',
};

export const Header: React.FC = () => {
  const {
    currentRoute,
    navigateTo,
    activeVertical,
    setActiveVertical,
    currency,
    setCurrency,
    isAuthenticated,
    user,
    setIsLoginModalOpen,
    logout,
    showToast,
  } = useApp();

  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [currencyModalOpen, setCurrencyModalOpen] = useState(false);
  const [supportMenuOpen, setSupportMenuOpen] = useState(false);
  const [activeSupportChannel, setActiveSupportChannel] = useState<SupportChannelItem | null>(null);
  const [draftCurrency, setDraftCurrency] = useState<CurrencyCode>(currency);
  const [currencyQuery, setCurrencyQuery] = useState('');
  const [visibleProductCount, setVisibleProductCount] = useState<number>(MIN_DESKTOP_PRODUCTS);
  const [headerVisible, setHeaderVisible] = useState(true);
  const [hasScrolled, setHasScrolled] = useState(false);
  const [stripFade, setStripFade] = useState({ left: false, right: true });

  const menuRef = useRef<HTMLDivElement>(null);
  const moreMenuRef = useRef<HTMLDivElement>(null);
  const navContainerRef = useRef<HTMLDivElement>(null);
  const measureRowRef = useRef<HTMLDivElement>(null);
  const mobileStripRef = useRef<HTMLDivElement>(null);
  const lastScrollYRef = useRef(0);
  const headerVisibleRef = useRef(true);

  const coreLinks = HEADER_PRODUCT_LINKS.filter((link) => PRIORITY_SLUGS.includes(link.slug));
  const extraLinks = HEADER_PRODUCT_LINKS.filter((link) => !PRIORITY_SLUGS.includes(link.slug));
  const orderedLinks: readonly HeaderProductLink[] = [...coreLinks, ...extraLinks];

  const brand = getBrandConfig(currentRoute);
  const firstName = user.name?.trim().split(/\s+/)[0] ?? '';
  const firstLastName = user.lastName?.trim().split(/\s+/)[0] ?? '';
  const displayFullName = `${firstName} ${firstLastName}`.trim() || 'Mi cuenta';
  const userInitials = `${firstName.charAt(0)}${firstLastName.charAt(0)}`.toUpperCase() || 'U';

  useEffect(() => {
    let ticking = false;
    const handleScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        ticking = false;
        const currentY = window.scrollY;
        setHasScrolled(currentY > 12);

        if (currentY <= 32) {
          headerVisibleRef.current = true;
          setHeaderVisible(true);
          lastScrollYRef.current = currentY;
          return;
        }

        const delta = currentY - lastScrollYRef.current;
        if (delta > 28 && currentY > 140) {
          headerVisibleRef.current = false;
          setHeaderVisible(false);
          lastScrollYRef.current = currentY;
        } else if (delta < -28) {
          headerVisibleRef.current = true;
          setHeaderVisible(true);
          lastScrollYRef.current = currentY;
        } else if ((delta > 0 && !headerVisibleRef.current) || (delta < 0 && headerVisibleRef.current)) {
          lastScrollYRef.current = currentY;
        }
      });
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 951px)');
    const handleBreakpointChange = (e: MediaQueryListEvent | MediaQueryList) => {
      if (e.matches) {
        setMobileMenuOpen(false);
        setSupportMenuOpen(false);
        setCurrencyModalOpen(false);
      } else {
        setMoreMenuOpen(false);
      }
    };
    handleBreakpointChange(mq);
    mq.addEventListener('change', handleBreakpointChange);
    return () => mq.removeEventListener('change', handleBreakpointChange);
  }, []);

  useEffect(() => {
    const el = mobileStripRef.current;
    if (!el) return;
    const syncFade = () => {
      const left = el.scrollLeft > 4;
      const right = el.scrollLeft + el.clientWidth < el.scrollWidth - 4;
      setStripFade((prev) => (prev.left === left && prev.right === right ? prev : { left, right }));
    };
    const raf = window.requestAnimationFrame(syncFade);
    el.addEventListener('scroll', syncFade, { passive: true });
    window.addEventListener('resize', syncFade, { passive: true });
    return () => {
      window.cancelAnimationFrame(raf);
      el.removeEventListener('scroll', syncFade);
      window.removeEventListener('resize', syncFade);
    };
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (menuRef.current && !menuRef.current.contains(target)) {
        setUserMenuOpen(false);
      }
      if (moreMenuRef.current && !moreMenuRef.current.contains(target)) {
        setMoreMenuOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setUserMenuOpen(false);
        setMoreMenuOpen(false);
        setMobileMenuOpen(false);
        setCurrencyModalOpen((prev) => {
          if (prev) setMobileMenuOpen(true);
          return false;
        });
        setSupportMenuOpen((prev) => {
          if (prev) setMobileMenuOpen(true);
          return false;
        });
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const recomputeVisibleProducts = useCallback(() => {
    const navEl = navContainerRef.current;
    const measureEl = measureRowRef.current;
    if (!navEl || !measureEl) return;

    const availableWidth = navEl.clientWidth;
    if (availableWidth <= 0) return;

    const itemNodes = measureEl.querySelectorAll<HTMLElement>('[data-nav-measure-item]');
    const moreBtnNode = measureEl.querySelector<HTMLElement>('[data-nav-measure-more]');
    const gapPx = 4;
    const moreBtnWidth = moreBtnNode ? moreBtnNode.offsetWidth + gapPx : 128;

    let bestCount = MIN_DESKTOP_PRODUCTS;
    let runningWidth = 0;

    for (let i = 0; i < itemNodes.length; i++) {
      const itemWidth = itemNodes[i].offsetWidth;
      runningWidth += itemWidth + (i > 0 ? gapPx : 0);
      const count = i + 1;
      if (count < MIN_DESKTOP_PRODUCTS) continue;

      const needsMoreBtn = count < itemNodes.length;
      const totalRequired = runningWidth + (needsMoreBtn ? moreBtnWidth : 0);

      if (totalRequired <= availableWidth) {
        bestCount = count;
      } else {
        break;
      }
    }

    setVisibleProductCount(bestCount);
  }, []);

  useLayoutEffect(() => {
    recomputeVisibleProducts();
    const navEl = navContainerRef.current;
    if (!navEl || typeof ResizeObserver === 'undefined') return;

    const ro = new ResizeObserver(recomputeVisibleProducts);
    ro.observe(navEl);
    return () => ro.disconnect();
  }, [recomputeVisibleProducts]);

  const handleSelectProduct = (link: HeaderProductLink) => {
    trackClarityEvent('nav_product_select');
    setClarityTag('nav_vertical', link.slug);
    setMoreMenuOpen(false);
    setUserMenuOpen(false);

    if (link.searchVertical) {
      setActiveVertical(link.searchVertical);
      if (currentRoute !== 'home') {
        navigateTo('home');
      }
      return;
    }

    if (currentRoute !== 'home') {
      navigateTo('home');
    }
    showToast(
      link.label,
      `Explore nuestras opciones de ${link.label.toLowerCase()} o cotice su viaje en el buscador.`,
      'info'
    );
  };

  const isDashboardRoute = currentRoute.startsWith('dashboard/');
  const isHeaderVisible = headerVisible || userMenuOpen || moreMenuOpen;

  const visibleDesktopLinks = orderedLinks.slice(0, visibleProductCount);
  const overflowDesktopLinks = orderedLinks.slice(visibleProductCount);

  return (
    <>
      <header
        className={`sticky top-0 z-40 bg-white border-b border-[var(--color-avia-border)]/70 desk:transition-transform desk:duration-300 desk:ease-out ${isHeaderVisible ? 'translate-y-0' : 'translate-y-0 desk:-translate-y-full'
          } ${hasScrolled ? 'shadow-xs' : ''}`}
      >
        {/* Top Bar */}
        <div className="relative z-20 bg-white w-full px-4 tablet:px-6 h-14 tablet:h-16 grid grid-cols-[1fr_auto_1fr] items-center gap-2 tablet:gap-4 desk:flex desk:justify-between desk:gap-6 min-w-0">
          {/* Left (Phone/Tablet): Menú hamburguesa (<= 950px) */}
          <div className="desk:hidden justify-self-start">
            <button
              type="button"
              aria-label={mobileMenuOpen ? 'Cerrar menú' : 'Abrir menú de contacto y moneda'}
              aria-expanded={mobileMenuOpen}
              aria-haspopup="dialog"
              onClick={() => {
                setUserMenuOpen(false);
                setMobileMenuOpen((prev) => !prev);
              }}
              className={`flex items-center justify-center w-11 h-11 rounded-full transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--ds-primary)] focus-visible:outline-offset-2 ${mobileMenuOpen
                ? 'bg-[var(--ds-primary-25)] text-[var(--ds-primary)]'
                : 'text-[var(--ds-secondary)] hover:bg-[var(--ds-surface)]'
                }`}
            >
              <FundamentalsIcon name="menu" className="w-6 h-6" />
            </button>
          </div>

          {/* Center (Phone/Tablet) / Left (Desk+): AVIATUR Logo */}
          <div className="flex items-center gap-2 tablet:gap-3 shrink-0 justify-self-center desk:justify-self-auto">
            <button
              type="button"
              onClick={() => {
                setMoreMenuOpen(false);
                navigateTo(brand.homeRoute);
              }}
              aria-label={`${brand.brandName} - Ir al inicio`}
              className="flex items-center shrink-0 cursor-pointer py-1.5 rounded-lg focus-visible:outline-2 focus-visible:outline-[var(--ds-primary)] focus-visible:outline-offset-2"
            >
              {brand.isPartnerAgency ? (
                <span className="inline-flex items-center gap-2 shrink-0">
                  <svg
                    width="26"
                    height="26"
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
                  <span className="text-base tablet:text-lg font-extrabold tracking-tight text-[var(--ds-secondary)]">
                    TRAVESÍA<span className="text-[var(--ds-primary)]">.co</span>
                  </span>
                </span>
              ) : (
                <img
                  src="/assets/logos/aviatur-logo-primary.svg"
                  alt="Aviatur.com"
                  className="h-[1.25rem] tablet:h-[1.375rem] wide:h-[1.5rem] w-auto object-contain shrink-0"
                />
              )}
            </button>
          </div>

          {/* Center: Desktop Single-Line Adaptive Product Navbar (minimum 4 core products + Más servicios) */}
          <div ref={navContainerRef} className="hidden desk:flex relative flex-1 min-w-0 items-center justify-center">
            {/* Offscreen measurement row for flicker-free Priority-Plus overflow calculation */}
            <div
              ref={measureRowRef}
              aria-hidden="true"
              className="invisible pointer-events-none absolute left-0 top-0 h-0 overflow-hidden flex items-center gap-1 whitespace-nowrap"
            >
              {orderedLinks.map((productLink) => (
                <span
                  key={`m-${productLink.slug}`}
                  data-nav-measure-item
                  className="inline-flex items-center gap-1.5 px-2 wide:px-3 text-sm font-semibold whitespace-nowrap shrink-0"
                >
                  <span className="w-[18px] h-[18px] shrink-0" />
                  <span>{productLink.label}</span>
                </span>
              ))}
              <span
                data-nav-measure-more
                className="inline-flex items-center gap-1 px-2 wide:px-2.5 text-sm font-medium whitespace-nowrap shrink-0"
              >
                <span>Más servicios</span>
                <span className="w-4 h-4 shrink-0" />
              </span>
            </div>

            <nav
              aria-label="Productos y verticales de viaje"
              className="flex items-center gap-1 min-w-0"
            >
              {visibleDesktopLinks.map((productLink) => {
                const isActive =
                  !isDashboardRoute &&
                  Boolean(productLink.searchVertical) &&
                  activeVertical === productLink.searchVertical;

                return (
                  <button
                    key={productLink.slug}
                    type="button"
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => handleSelectProduct(productLink)}
                    className={`group shrink-0 inline-flex items-center gap-1.5 px-2 wide:px-3 min-h-[2.75rem] desk:min-h-[2.375rem] rounded-xl text-sm transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[var(--ds-primary)] focus-visible:outline-offset-2 ${isActive
                      ? 'bg-[var(--ds-primary-25)] text-[var(--ds-primary)] font-semibold'
                      : 'text-[var(--ds-secondary)] font-medium hover:bg-[var(--ds-surface)] hover:text-[var(--ds-primary)]'
                      }`}
                  >
                    <FundamentalsIcon
                      name={PRODUCT_NAV_ICONS[productLink.slug] ?? 'flight'}
                      className="w-[18px] h-[18px] shrink-0 transition-transform duration-200 group-hover:scale-105"
                    />
                    <span>{productLink.label}</span>
                  </button>
                );
              })}

              {overflowDesktopLinks.length > 0 && (
                <div className="relative shrink-0" ref={moreMenuRef}>
                  <button
                    type="button"
                    aria-expanded={moreMenuOpen}
                    aria-haspopup="menu"
                    onClick={() => setMoreMenuOpen((prev) => !prev)}
                    className={`inline-flex items-center gap-1 px-2 wide:px-2.5 min-h-[2.75rem] desk:min-h-[2.375rem] rounded-xl text-sm transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[var(--ds-primary)] focus-visible:outline-offset-2 ${moreMenuOpen
                      ? 'bg-[var(--ds-primary-25)] text-[var(--ds-primary)] font-semibold'
                      : 'text-[var(--ds-secondary)] font-medium hover:bg-[var(--ds-surface)] hover:text-[var(--ds-primary)]'
                      }`}
                  >
                    <span>Más servicios</span>
                    <FundamentalsIcon
                      name="keyboard_arrow_down"
                      className={`w-4 h-4 shrink-0 transition-transform duration-200 ${moreMenuOpen ? 'rotate-180' : ''
                        }`}
                    />
                  </button>

                  {moreMenuOpen && (
                    <div
                      role="menu"
                      aria-label="Más productos y servicios"
                      className="absolute right-0 mt-1.5 w-60 bg-white rounded-2xl shadow-[var(--ds-shadow-lg)] border border-[var(--ds-gray-200)] p-1.5 z-50 space-y-0.5 animate-scale-in"
                    >
                      {overflowDesktopLinks.map((productLink) => {
                        const isActive =
                          !isDashboardRoute &&
                          Boolean(productLink.searchVertical) &&
                          activeVertical === productLink.searchVertical;
                        return (
                          <button
                            key={productLink.slug}
                            role="menuitem"
                            type="button"
                            onClick={() => handleSelectProduct(productLink)}
                            className={`w-full flex items-center gap-2.5 px-3 min-h-[2.75rem] rounded-xl text-left text-sm transition-colors cursor-pointer ${isActive
                              ? 'bg-[var(--ds-primary-25)] text-[var(--ds-primary)] font-semibold'
                              : 'text-[var(--ds-secondary)] font-medium hover:bg-[var(--ds-surface)] hover:text-[var(--ds-primary)]'
                              }`}
                          >
                            <FundamentalsIcon
                              name={PRODUCT_NAV_ICONS[productLink.slug] ?? 'flight'}
                              className="w-4 h-4 shrink-0"
                            />
                            <span>{productLink.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </nav>
          </div>

          {/* Right: Moneda (Desk+) y Cuenta */}
          <div className="flex items-center gap-1.5 tablet:gap-2.5 min-w-0 shrink-0 justify-self-end">
            <label className="hidden desk:flex items-center gap-1.5 px-3 py-1.5 min-h-[2.75rem] desk:min-h-[2.375rem] rounded-full bg-[var(--ds-surface)] border border-[var(--ds-gray-200)] text-xs font-bold text-[var(--ds-secondary)] shrink-0 cursor-pointer hover:border-[var(--ds-primary)]/40 transition-colors focus-within:outline-2 focus-within:outline-[var(--ds-primary)] focus-within:outline-offset-2">
              {currency === 'COP' && <CountryFlag code="CO" size="sm" />}
              {currency === 'USD' && <CountryFlag code="US" size="sm" />}
              {currency === 'EUR' && <CountryFlag code="EU" size="sm" />}
              <select
                aria-label="Seleccionar moneda"
                value={currency}
                onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                className="appearance-none bg-transparent text-xs font-bold text-[var(--ds-secondary)] focus:outline-hidden cursor-pointer text-center"
              >
                <option value="COP">COP</option>
                <option value="USD">USD</option>
                <option value="EUR">EUR</option>
              </select>
            </label>

            {isAuthenticated ? (
              <div className="relative min-w-0" ref={menuRef}>
                <button
                  type="button"
                  aria-label={`Cuenta de ${displayFullName}`}
                  aria-expanded={userMenuOpen}
                  aria-haspopup="menu"
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="group flex items-center justify-center w-11 h-11 tablet:w-auto tablet:px-3.5 tablet:py-1.5 min-h-[2.75rem] desk:min-h-[2.375rem] rounded-full bg-[var(--ds-primary-25)] border border-[var(--ds-primary)]/25 text-[var(--ds-primary)] tablet:bg-[var(--ds-white)] tablet:border-[var(--ds-gray-200)] tablet:text-[var(--ds-secondary)] hover:bg-[var(--ds-primary-50)] tablet:hover:bg-[var(--ds-surface)] hover:border-[var(--ds-primary)]/40 transition-colors text-sm font-bold cursor-pointer shrink-0"
                >
                  <span aria-hidden="true" className="tablet:hidden leading-none tracking-tight uppercase">
                    {userInitials}
                  </span>
                  <span className="hidden tablet:inline-flex items-center gap-2 min-w-0">
                    <FundamentalsIcon
                      name="account_circle"
                      className={`w-4 h-4 shrink-0 transition-colors ${userMenuOpen
                        ? 'text-[var(--ds-primary)]'
                        : 'text-[var(--ds-secondary)] group-hover:text-[var(--ds-primary)]'
                        }`}
                    />
                    <span className="truncate">{displayFullName}</span>
                    <FundamentalsIcon
                      name="keyboard_arrow_down"
                      className={`w-4 h-4 shrink-0 transition-transform duration-200 ${userMenuOpen ? 'rotate-180 text-[var(--ds-primary)]' : 'text-[var(--ds-gray-700)]'
                        }`}
                    />
                  </span>
                </button>

                {userMenuOpen && (
                  <div
                    role="menu"
                    className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-[var(--ds-shadow-lg)] border border-[var(--ds-gray-200)] py-1.5 z-50 animate-scale-in"
                  >
                    <button
                      role="menuitem"
                      type="button"
                      onClick={() => {
                        navigateTo('dashboard/mi-cuenta');
                        setUserMenuOpen(false);
                      }}
                      className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm font-medium text-[var(--ds-secondary)] hover:bg-[var(--ds-surface)] cursor-pointer"
                    >
                      <FundamentalsIcon name="person" className="w-4 h-4 text-[var(--ds-primary)]" />
                      <span>Mi perfil</span>
                    </button>
                    <button
                      role="menuitem"
                      type="button"
                      onClick={() => {
                        navigateTo('dashboard/mis-reservas');
                        setUserMenuOpen(false);
                      }}
                      className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm font-medium text-[var(--ds-secondary)] hover:bg-[var(--ds-surface)] cursor-pointer"
                    >
                      <FundamentalsIcon
                        name="confirmation_number"
                        className="w-4 h-4 text-[var(--ds-primary)]"
                      />
                      <span>Mis reservas</span>
                    </button>
                    <button
                      role="menuitem"
                      type="button"
                      onClick={() => {
                        navigateTo('dashboard/facturacion');
                        setUserMenuOpen(false);
                      }}
                      className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm font-medium text-[var(--ds-secondary)] hover:bg-[var(--ds-surface)] cursor-pointer"
                    >
                      <FundamentalsIcon
                        name="confirmation_number"
                        className="w-4 h-4 text-[var(--ds-primary)]"
                      />
                      <span>Facturación electrónica</span>
                    </button>
                    <button
                      role="menuitem"
                      type="button"
                      onClick={() => {
                        navigateTo('dashboard/mis-tarjetas');
                        setUserMenuOpen(false);
                      }}
                      className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm font-medium text-[var(--ds-secondary)] hover:bg-[var(--ds-surface)] cursor-pointer"
                    >
                      <FundamentalsIcon
                        name="credit_card"
                        className="w-4 h-4 text-[var(--ds-primary)]"
                      />
                      <span>Mis tarjetas</span>
                    </button>
                    <button
                      role="menuitem"
                      type="button"
                      onClick={() => {
                        navigateTo('dashboard/mis-pasajeros');
                        setUserMenuOpen(false);
                      }}
                      className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm font-medium text-[var(--ds-secondary)] hover:bg-[var(--ds-surface)] cursor-pointer"
                    >
                      <Users className="w-4 h-4 text-[var(--ds-primary)]" aria-hidden="true" />
                      <span>Mis pasajeros</span>
                    </button>
                    <div className="border-t border-[var(--ds-gray-200)] my-1" />
                    <button
                      role="menuitem"
                      type="button"
                      onClick={() => {
                        logout();
                        setUserMenuOpen(false);
                      }}
                      className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm font-medium text-[var(--ds-destructive)] hover:bg-[var(--ds-destructive-50)] cursor-pointer"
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
                aria-label="Ingresar a su cuenta"
                onClick={() => setIsLoginModalOpen(true)}
                className="group flex items-center justify-center gap-1.5 w-11 h-11 tablet:w-auto tablet:px-3.5 py-1.5 min-h-[2.75rem] desk:min-h-[2.375rem] rounded-full bg-[var(--ds-white)] border border-[var(--ds-gray-200)] hover:bg-[var(--ds-surface)] hover:border-[var(--ds-primary)]/40 text-sm font-bold text-[var(--ds-secondary)] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <FundamentalsIcon
                  name="account_circle"
                  className="w-5 h-5 tablet:w-4 tablet:h-4 text-[var(--ds-secondary)] group-hover:text-[var(--ds-primary)] transition-colors shrink-0"
                />
                <span className="hidden tablet:inline">Ingresar</span>
              </button>
            )}
          </div>
        </div>

        {/* Modal Menú hamburguesa (Phone & Tablet <= 950px): Moneda + Información de contacto */}
        <div className="desk:hidden">
          <SearchLayerShell
            open={mobileMenuOpen}
            isMobileViewport={true}
            title="Menú"
            onClose={() => setMobileMenuOpen(false)}
          >
            <div className="space-y-5">
              {/* Cambio de moneda (disparador tipo dropdown pill como en Figma) */}
              <div className="space-y-2.5">
                <p className="text-sm font-bold text-[var(--ds-primary)]">
                  Cambio de moneda
                </p>
                <button
                  type="button"
                  aria-haspopup="dialog"
                  aria-expanded={currencyModalOpen}
                  onClick={() => {
                    setDraftCurrency(currency);
                    setCurrencyQuery('');
                    setMobileMenuOpen(false);
                    setCurrencyModalOpen(true);
                  }}
                  className="w-full flex items-center justify-between gap-2 px-4 min-h-[2.75rem] rounded-full border border-[var(--ds-gray-300)] bg-[var(--ds-white)] text-sm font-semibold text-[var(--ds-secondary)] hover:border-[var(--ds-primary)] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--ds-primary)] focus-visible:outline-offset-2"
                >
                  <span className="inline-flex items-center gap-2.5">
                    <CountryFlag
                      code={currency === 'COP' ? 'CO' : currency === 'USD' ? 'US' : 'EU'}
                      size="sm"
                    />
                    <span>{currency}</span>
                  </span>
                  <FundamentalsIcon
                    name="keyboard_arrow_down"
                    className="w-4 h-4 text-[var(--ds-secondary)] shrink-0"
                  />
                </button>
              </div>

              {/* Accesos del menú */}
              <div className="space-y-2.5 pt-4 border-t border-[var(--ds-gray-200)]">
                <p className="text-sm font-bold text-[var(--ds-primary)]">
                  Atención y reservas
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setSupportMenuOpen(true);
                  }}
                  className="w-full flex items-center justify-between gap-3 px-4 min-h-[3.25rem] rounded-xl border border-[var(--ds-gray-200)] bg-[var(--ds-white)] hover:bg-[var(--ds-surface)] hover:border-[var(--ds-primary)]/40 text-[var(--ds-secondary)] transition-colors cursor-pointer text-left"
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <span
                      aria-hidden="true"
                      className="w-8 h-8 rounded-full bg-[var(--ds-primary-25)] text-[var(--ds-primary)] flex items-center justify-center shrink-0"
                    >
                      <Headphones className="w-4 h-4" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-sm font-semibold leading-tight">
                        Canales de atención
                      </span>
                      <span className="block text-xs text-[var(--ds-gray-700)] leading-tight mt-0.5">
                        Llamada, WhatsApp, soporte y oficinas
                      </span>
                    </span>
                  </span>
                  <ChevronRight className="w-4 h-4 text-[var(--ds-gray-600)] shrink-0" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    navigateTo('dashboard/mis-reservas');
                  }}
                  className="w-full flex items-center justify-between gap-3 px-4 min-h-[3.25rem] rounded-xl border border-[var(--ds-gray-200)] bg-[var(--ds-white)] hover:bg-[var(--ds-surface)] hover:border-[var(--ds-primary)]/40 text-[var(--ds-secondary)] transition-colors cursor-pointer text-left"
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <span
                      aria-hidden="true"
                      className="w-8 h-8 rounded-full bg-[var(--ds-primary-25)] text-[var(--ds-primary)] flex items-center justify-center shrink-0"
                    >
                      <FundamentalsIcon name="confirmation_number" className="w-4 h-4" />
                    </span>
                    <span className="text-sm font-semibold">Mis reservas y facturación</span>
                  </span>
                  <ChevronRight className="w-4 h-4 text-[var(--ds-gray-600)] shrink-0" aria-hidden="true" />
                </button>
              </div>
            </div>
          </SearchLayerShell>

          <SearchLayerShell
            open={supportMenuOpen}
            isMobileViewport={true}
            title="Canales de atención"
            onClose={() => {
              setSupportMenuOpen(false);
              setMobileMenuOpen(true);
            }}
          >
            <SupportChannelsList
              onSelect={(channel) => {
                setSupportMenuOpen(false);
                triggerSupportChannel(channel, setActiveSupportChannel, showToast);
              }}
            />
          </SearchLayerShell>

          <SearchLayerShell
            open={currencyModalOpen}
            isMobileViewport={true}
            title="Cambio de moneda"
            onClose={() => {
              setCurrencyModalOpen(false);
              setMobileMenuOpen(true);
            }}
          >
            <div className="flex-1 flex flex-col justify-between gap-4">
              <div className="space-y-4">
                <p className="text-xs text-[var(--ds-gray-700)]">
                  Seleccione la moneda de su preferencia
                </p>

                <InputField
                  value={currencyQuery}
                  onChange={(e) => setCurrencyQuery(e.target.value)}
                  placeholder="Buscar por nombre, código o país"
                  aria-label="Buscar moneda por nombre, código o país"
                  clearable
                  onClear={() => setCurrencyQuery('')}
                  leftIcon={<FundamentalsIcon name="search" className="w-4 h-4" />}
                />

                <div className="space-y-2" role="radiogroup" aria-label="Opciones de moneda">
                  {(
                    [
                      { code: 'COP' as const, flag: 'CO' as const, keywords: 'peso colombiano colombia cop' },
                      { code: 'USD' as const, flag: 'US' as const, keywords: 'dolar estadounidense estados unidos usa usd' },
                      { code: 'EUR' as const, flag: 'EU' as const, keywords: 'euro europa eur' },
                    ] as const
                  )
                    .filter((item) => {
                      const q = currencyQuery.trim().toLowerCase();
                      return !q || item.code.toLowerCase().includes(q) || item.keywords.includes(q);
                    })
                    .map((item) => {
                      const active = draftCurrency === item.code;
                      return (
                        <button
                          key={item.code}
                          type="button"
                          role="radio"
                          aria-checked={active}
                          onClick={() => setDraftCurrency(item.code)}
                          className={`w-full flex items-center justify-between px-4 min-h-[3rem] rounded-xl border text-sm transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--ds-primary)] focus-visible:outline-offset-2 ${active
                            ? 'border-[var(--ds-primary)] bg-[var(--ds-white)] text-[var(--ds-primary)] font-bold'
                            : 'border-[var(--ds-gray-200)] bg-[var(--ds-white)] text-[var(--ds-secondary)] font-medium hover:bg-[var(--ds-surface)]'
                            }`}
                        >
                          <span className="inline-flex items-center gap-3">
                            <CountryFlag code={item.flag} size="sm" />
                            <span>{item.code}</span>
                          </span>
                          <span
                            aria-hidden="true"
                            className={`w-4 h-4 rounded-full border flex items-center justify-center transition-colors ${active
                              ? 'border-[var(--ds-primary)]'
                              : 'border-[var(--ds-gray-500)]'
                              }`}
                          >
                            {active && (
                              <span className="w-2 h-2 rounded-full bg-[var(--ds-primary)]" />
                            )}
                          </span>
                        </button>
                      );
                    })}
                </div>
              </div>

              <div className="sticky bottom-0 -mx-5 px-5 py-3.5 bg-[var(--ds-white)] border-t border-[var(--ds-gray-200)] grid grid-cols-2 gap-2.5 shrink-0">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    setCurrencyModalOpen(false);
                    setMobileMenuOpen(true);
                  }}
                  className="min-h-[2.75rem]"
                >
                  Cancelar
                </Button>
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  onClick={() => {
                    setCurrency(draftCurrency);
                    trackClarityEvent('header_currency_change');
                    setCurrencyModalOpen(false);
                  }}
                  className="min-h-[2.75rem]"
                >
                  Guardar cambios
                </Button>
              </div>
            </div>
          </SearchLayerShell>
        </div>

        {/* Mobile & Tablet Horizontal Product Strip inside Navbar (<= 950px):
          Posicionada fuera del flujo (top-full) para que al ocultarse (-translate-y-full detrás del Top Bar)
          no altere la altura del documento ni provoque saltos en window.scrollY */}
        <nav
          aria-label="Productos y verticales de viaje"
          aria-hidden={!isHeaderVisible}
          className={`desk:hidden absolute inset-x-0 top-full h-14 z-10 bg-white border-b border-[var(--color-avia-border)]/70 flex items-center transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${isHeaderVisible
            ? 'translate-y-0 shadow-xs'
            : '-translate-y-full pointer-events-none'
            }`}
        >
          <div
            ref={mobileStripRef}
            className="w-full flex items-center gap-1 overflow-x-auto no-scrollbar px-4 tablet:px-6 py-1"
          >
            {orderedLinks.map((productLink) => {
              const isActive =
                !isDashboardRoute &&
                Boolean(productLink.searchVertical) &&
                activeVertical === productLink.searchVertical;

              return (
                <button
                  key={`mob-${productLink.slug}`}
                  type="button"
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => handleSelectProduct(productLink)}
                  className={`shrink-0 inline-flex items-center gap-1.5 px-3 min-h-[2.75rem] rounded-xl text-sm transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[var(--ds-primary)] ${isActive
                    ? 'bg-[var(--ds-primary-25)] text-[var(--ds-primary)] font-semibold'
                    : 'text-[var(--ds-secondary)] font-medium hover:bg-[var(--ds-surface)] hover:text-[var(--ds-primary)]'
                    }`}
                >
                  <FundamentalsIcon
                    name={PRODUCT_NAV_ICONS[productLink.slug] ?? 'flight'}
                    className="w-[18px] h-[18px] shrink-0"
                  />
                  <span>{productLink.label}</span>
                </button>
              );
            })}
          </div>
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute left-0 top-0 bottom-0 w-14 bg-gradient-to-r from-[var(--ds-white)] via-[var(--ds-white)]/80 to-transparent transition-opacity duration-200 ${stripFade.left ? 'opacity-100' : 'opacity-0'
              }`}
          />
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute right-0 top-0 bottom-0 w-14 bg-gradient-to-l from-[var(--ds-white)] via-[var(--ds-white)]/80 to-transparent transition-opacity duration-200 ${stripFade.right ? 'opacity-100' : 'opacity-0'
              }`}
          />
        </nav>
      </header>
      <div className="h-14 shrink-0 desk:hidden" aria-hidden="true" />
      <SupportChannelModal
        channel={activeSupportChannel}
        onClose={() => setActiveSupportChannel(null)}
      />
    </>
  );
};
