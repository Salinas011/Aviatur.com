import type { RoutePath } from '@shared/types';

export interface BrandConfig {
  id: 'aviatur' | 'travesia';
  isPartnerAgency: boolean;
  homeRoute: RoutePath;
  brandName: string;
  domain: string;
  assistantShortName: string;
  assistantTitle: string;
  assistantWelcome: string;
  assistantTagline: string;
  assistantDisclaimer: string;
  whatsappLabel: string;
  whatsappToastTitle: string;
  supportPhoneDisplay: string;
  supportPhoneHref: string;
  supportPhoneLines: string;
  supportNationalDisplay: string;
  supportNationalHref: string;
  supportInternationalText: string;
  supportEmail: string;
  address: string;
  socialImpactLead: string;
  socialImpactBody: string;
  nit: string;
  legalEntity: string;
  rnt: string;
  copyrightText: string;
  corporateFooter: string;
  newsletterLabel: string;
}

const AVIATUR_BRAND: BrandConfig = {
  id: 'aviatur',
  isPartnerAgency: false,
  homeRoute: 'home',
  brandName: 'Aviatur',
  domain: 'Aviatur.com',
  assistantShortName: 'Avi',
  assistantTitle: 'Asistente de viajes Avi',
  assistantWelcome:
    '¡Bienvenido! 👋 Soy Avi, tu asistente de viajes con IA. Selecciona una opción o inicia una conversación para ayudarte con tu próximo viaje.',
  assistantTagline: 'En línea · IA Aviatur',
  assistantDisclaimer: 'Avi puede cometer errores. Verifica la información importante.',
  whatsappLabel: 'Escribir por WhatsApp',
  whatsappToastTitle: 'WhatsApp Aviatur',
  supportPhoneDisplay: 'Bogotá: (601) 382 1616',
  supportPhoneHref: 'tel:6013821616',
  supportPhoneLines: 'Bogotá: 3 821 616 - 5 879 640',
  supportNationalDisplay: 'Línea nacional: 01 8000 911 555',
  supportNationalHref: 'tel:018000911555',
  supportInternationalText: 'Todos los países: +57 1 382 1616',
  supportEmail: 'cliente.com@aviatur.com.co',
  address: 'Avenida 19 No. 4 - 62, Bogotá, Colombia',
  socialImpactLead: 'AVIATUR apoya el trabajo de UNICEF ',
  socialImpactBody:
    'comprometiéndose con la protección de los derechos de las niñas, niños y adolescentes en Colombia y el mundo. Necesitamos también su compromiso. Invierta en el poder de los niños, el valor más rentable de Colombia.',
  nit: 'NIT: 860.000.018-2',
  legalEntity: 'Agencia de viajes Aviatur S.A.S.',
  rnt: 'Registro Nacional de Turismo No. 438',
  copyrightText: 'Aviatur · Todos los derechos reservados.',
  corporateFooter: 'Aviatur INC. · 6316 NW 99th Avenue, FL 33178 · 01 8000 911 555',
  newsletterLabel: 'Aviatur.com',
};

const TRAVESIA_BRAND: BrandConfig = {
  id: 'travesia',
  isPartnerAgency: true,
  homeRoute: 'agencia',
  brandName: 'Travesía Viajes',
  domain: 'TravesiaViajes.co',
  assistantShortName: 'Nora',
  assistantTitle: 'Asistente de viajes Nora',
  assistantWelcome:
    '¡Bienvenido! 👋 Soy Nora, tu asistente de viajes con IA de Travesía Viajes. Selecciona una opción o inicia una conversación para planear tu próximo destino.',
  assistantTagline: 'En línea · IA Travesía',
  assistantDisclaimer: 'Nora puede cometer errores. Verifica la información importante.',
  whatsappLabel: 'Escribir por WhatsApp',
  whatsappToastTitle: 'WhatsApp Travesía Viajes',
  supportPhoneDisplay: 'Bogotá: (601) 489 2400',
  supportPhoneHref: 'tel:6014892400',
  supportPhoneLines: 'Bogotá: 4 892 400 - 4 892 410',
  supportNationalDisplay: 'Línea nacional: 01 8000 412 800',
  supportNationalHref: 'tel:018000412800',
  supportInternationalText: 'Todos los países: +57 1 489 2400',
  supportEmail: 'hola@travesiaviajes.co',
  address: 'Calle 93 No. 14 - 20, Bogotá, Colombia',
  socialImpactLead: 'Travesía Viajes impulsa el turismo sostenible ',
  socialImpactBody:
    'promoviendo experiencias responsables con las comunidades locales, la conservación ambiental y el bienestar de quienes viajan por Colombia y el mundo.',
  nit: 'NIT: 901.345.678-4',
  legalEntity: 'Travesía Viajes y Turismo S.A.S.',
  rnt: 'Registro Nacional de Turismo No. 58412',
  copyrightText: 'Travesía Viajes · Todos los derechos reservados.',
  corporateFooter: 'Travesía Viajes S.A.S. · Calle 93 No. 14 - 20, Bogotá · 01 8000 412 800',
  newsletterLabel: 'Travesía Viajes',
};

export const getBrandConfig = (route: RoutePath): BrandConfig =>
  route === 'agencia' ? TRAVESIA_BRAND : AVIATUR_BRAND;
