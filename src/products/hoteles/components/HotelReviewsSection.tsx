import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChevronRight,
  Flag,
  MessageSquareReply,
  Search,
  X,
} from 'lucide-react';
import { useApp } from '@aviatur/context/AppContext';
import { InputField } from '@shared/components/InputField';
import type {
  HotelProviderType,
  HotelReviewCapabilities,
  HotelReviewItem,
} from '../types';
import { HotelModalShell } from './modals/HotelModalShell';

type GuestTypeFilter =
  | 'all'
  | 'Viaje familiar'
  | 'En pareja'
  | 'Con amigos'
  | 'Por trabajo';
type SortOption = 'newest' | 'highest' | 'relevant';

interface ReviewCategoryMeta {
  id: string;
  label: string;
  score: number;
}

const REVIEW_CATEGORIES: ReviewCategoryMeta[] = [
  { id: 'Limpieza', label: 'Limpieza', score: 9.4 },
  { id: 'Personal', label: 'Personal', score: 9.2 },
  { id: 'Servicios', label: 'Servicios', score: 8.6 },
  { id: 'Instalaciones', label: 'Instalaciones', score: 8.8 },
  { id: 'Ubicación', label: 'Ubicación', score: 9.3 },
  { id: 'Comodidad', label: 'Comodidad', score: 9.0 },
];

const REVIEWS_DATA: HotelReviewItem[] = [
  {
    id: 'rev-mario',
    score: 10,
    scoreLabel: 'Excepcional',
    author: 'Mario',
    travelerType: 'Viaje de negocios',
    date: '26 nov. 2026',
    timestamp: 20261126,
    stayInfo: 'Se hospedó 3 noches en noviembre de 2026',
    liked: 'ubicación',
    comment:
      'Muy buena atención del personal en recepción y check-in ágil. El wifi funcionó sin cortes para trabajar; las paredes del cuarto y el baño están algo antiguas, pero la cama y la estadía fueron muy cómodas.',
    categories: ['Personal', 'Servicios', 'Ubicación', 'Instalaciones', 'Comodidad'],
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
    id: 'rev-camilo',
    score: 8,
    scoreLabel: 'Buena',
    author: 'Camilo',
    travelerType: 'Viaje de negocios',
    date: '4 oct. 2026',
    timestamp: 20261004,
    stayInfo: 'Se hospedó 2 noches en septiembre de 2026',
    liked: 'limpieza',
    comment:
      'Todo muy bien, limpieza de habitaciones muy buena y personal atento. El desayuno estuvo variado y el ruido exterior fue mínimo durante la noche.',
    categories: ['Limpieza', 'Personal', 'Servicios', 'Comodidad'],
    hasPhotos: false,
    language: 'es',
  },
  {
    id: 'rev-gabriel',
    score: 10,
    scoreLabel: 'Excepcional',
    author: 'Gabriel',
    travelerType: 'Viaje familiar',
    date: '19 sep. 2026',
    timestamp: 20260919,
    stayInfo: 'Se hospedó 3 noches en septiembre de 2026',
    liked: 'servicio y personal, piscina, desayuno',
    comment:
      'La experiencia fue fantástica, el hotel cuenta con instalaciones cómodas, piscina muy limpia y el servicio del restaurante excelente para ir en familia.',
    categories: ['Personal', 'Servicios', 'Instalaciones', 'Limpieza'],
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
      'El servicio es muy bueno, la ubicación es muy conveniente cerca al transporte y la habitación es acogedora.',
    categories: ['Limpieza', 'Personal', 'Ubicación', 'Comodidad'],
    hasPhotos: false,
    language: 'es',
  },
  {
    id: 'rev-sara',
    score: 10,
    scoreLabel: 'Excepcional',
    author: 'Sara',
    travelerType: 'Viaje familiar',
    date: '27 ago. 2026',
    timestamp: 20260827,
    stayInfo: 'Se hospedó 4 noches en agosto de 2026',
    liked: 'limpieza, servicio y personal, servicios',
    comment:
      'Excelente servicio y atención, súper cómodo y confortable. Muy buena zona para caminar con niños.',
    categories: ['Limpieza', 'Personal', 'Servicios', 'Ubicación', 'Comodidad'],
    hasPhotos: true,
    language: 'es',
  },
  {
    id: 'rev-alicia',
    score: 6,
    scoreLabel: 'Aceptable',
    author: 'Alicia',
    travelerType: 'Parejas',
    date: '23 ago. 2026',
    timestamp: 20260823,
    stayInfo: 'Se hospedó 2 noches en agosto de 2026',
    liked: 'ubicación',
    comment:
      'Buena ubicación, aunque el mantenimiento del baño podría mejorar y el wifi en la habitación fue intermitente.',
    categories: ['Ubicación', 'Instalaciones', 'Servicios'],
    hasPhotos: false,
    language: 'es',
  },
  {
    id: 'rev-andres-m',
    score: 10,
    scoreLabel: 'Excepcional',
    author: 'Andrés',
    travelerType: 'Con amigos',
    date: '20 nov. 2026',
    timestamp: 20261120,
    stayInfo: 'Se hospedó 3 noches en noviembre de 2026',
    liked: 'piscina y ubicación',
    comment: 'Excelente ambiente para ir con amigos, la piscina estuvo impecable y muy cerca de restaurantes y transporte.',
    categories: ['Servicios', 'Ubicación', 'Instalaciones'],
    hasPhotos: true,
    language: 'es',
  },
  {
    id: 'rev-valeria',
    score: 9,
    scoreLabel: 'Magnífica',
    author: 'Valeria',
    travelerType: 'En pareja',
    date: '18 nov. 2026',
    timestamp: 20261118,
    stayInfo: 'Se hospedó 2 noches en noviembre de 2026',
    liked: 'cama y silencio',
    comment: 'Habitaciones amplias, cama muy cómoda y cero ruido en la noche. El desayuno buffet tiene opciones frescas y variadas.',
    categories: ['Comodidad', 'Servicios', 'Limpieza'],
    hasPhotos: false,
    language: 'es',
  },
  {
    id: 'rev-felipe',
    score: 8,
    scoreLabel: 'Buena',
    author: 'Felipe',
    travelerType: 'Por trabajo',
    date: '15 nov. 2026',
    timestamp: 20261115,
    stayInfo: 'Se hospedó 4 noches en noviembre de 2026',
    liked: 'wifi y escritorio',
    comment: 'Buen wifi en las áreas comunes y en la habitación. El proceso de check-in fue rápido y el personal siempre cordial.',
    categories: ['Servicios', 'Personal'],
    hasPhotos: false,
    language: 'es',
  },
  {
    id: 'rev-paula',
    score: 10,
    scoreLabel: 'Excepcional',
    author: 'Paula',
    travelerType: 'Viaje familiar',
    date: '12 nov. 2026',
    timestamp: 20261112,
    stayInfo: 'Se hospedó 5 noches en noviembre de 2026',
    liked: 'atención y limpieza',
    comment: 'Viajamos con dos niños y todo estuvo perfecto desde el primer día. El aseo diario fue detallado, las toallas siempre limpias y el equipo de recepción nos ayudó con traslados y recomendaciones de recorridos.',
    categories: ['Limpieza', 'Personal', 'Ubicación'],
    hasPhotos: true,
    language: 'es',
    response: {
      from: 'Respuesta del alojamiento',
      date: '13 nov. 2026',
      message: 'Nos alegra muchísimo saber que usted y su familia disfrutaron su estadía. Será un gusto recibirlos nuevamente.',
    },
  },
  {
    id: 'rev-diego',
    score: 7,
    scoreLabel: 'Buena',
    author: 'Diego',
    travelerType: 'Con amigos',
    date: '9 nov. 2026',
    timestamp: 20261109,
    stayInfo: 'Se hospedó 2 noches en noviembre de 2026',
    liked: 'ubicación',
    comment: 'Muy bien ubicado para caminar por el centro. La presión de la ducha podría ser mejor, pero en general cumplió bien.',
    categories: ['Ubicación', 'Instalaciones'],
    hasPhotos: false,
    language: 'es',
  },
  {
    id: 'rev-natalia',
    score: 10,
    scoreLabel: 'Excepcional',
    author: 'Natalia',
    travelerType: 'En pareja',
    date: '5 nov. 2026',
    timestamp: 20261105,
    stayInfo: 'Se hospedó 3 noches en noviembre de 2026',
    liked: 'desayuno y trato',
    comment: 'El desayuno estuvo delicioso y el trato del personal en el restaurante fue sobresaliente. Volveríamos sin dudarlo.',
    categories: ['Servicios', 'Personal'],
    hasPhotos: true,
    language: 'es',
  },
  {
    id: 'rev-ricardo',
    score: 6,
    scoreLabel: 'Aceptable',
    author: 'Ricardo',
    travelerType: 'Por trabajo',
    date: '1 nov. 2026',
    timestamp: 20261101,
    stayInfo: 'Se hospedó 2 noches en octubre de 2026',
    liked: 'cercanía al aeropuerto',
    comment: 'Práctico para viajes cortos de trabajo, aunque se escuchaba algo de ruido del pasillo temprano en la mañana.',
    categories: ['Ubicación', 'Comodidad'],
    hasPhotos: false,
    language: 'es',
  },
  {
    id: 'rev-monica',
    score: 9,
    scoreLabel: 'Magnífica',
    author: 'Mónica',
    travelerType: 'Con amigos',
    date: '28 oct. 2026',
    timestamp: 20261028,
    stayInfo: 'Se hospedó 3 noches en octubre de 2026',
    liked: 'espacios comunes',
    comment: 'Las zonas sociales y la terraza son muy agradables para compartir en grupo. Todo muy limpio y organizado.',
    categories: ['Instalaciones', 'Limpieza', 'Comodidad'],
    hasPhotos: false,
    language: 'es',
  },
  {
    id: 'rev-oscar',
    score: 8,
    scoreLabel: 'Buena',
    author: 'Óscar',
    travelerType: 'Viaje familiar',
    date: '24 oct. 2026',
    timestamp: 20261024,
    stayInfo: 'Se hospedó 4 noches en octubre de 2026',
    liked: 'piscina y desayuno',
    comment: 'Buen hotel familiar, piscina climatizada y desayuno completo. El parqueadero es cómodo y seguro.',
    categories: ['Servicios', 'Instalaciones'],
    hasPhotos: false,
    language: 'es',
  },
  {
    id: 'rev-juliana',
    score: 10,
    scoreLabel: 'Excepcional',
    author: 'Juliana',
    travelerType: 'En pareja',
    date: '21 oct. 2026',
    timestamp: 20261021,
    stayInfo: 'Se hospedó 2 noches en octubre de 2026',
    liked: 'habitación y limpieza',
    comment: 'La habitación olía muy bien, sábanas impecables y baño moderno. Ideal para descansar un fin de semana.',
    categories: ['Limpieza', 'Comodidad', 'Instalaciones'],
    hasPhotos: true,
    language: 'es',
  },
  {
    id: 'rev-mateo',
    score: 8,
    scoreLabel: 'Buena',
    author: 'Mateo',
    travelerType: 'Con amigos',
    date: '17 oct. 2026',
    timestamp: 20261017,
    stayInfo: 'Se hospedó 2 noches en octubre de 2026',
    liked: 'ubicación y precio',
    comment: 'Excelente relación calidad-precio. A pocas cuadras de la zona gastronómica y con buena atención en recepción.',
    categories: ['Ubicación', 'Personal'],
    hasPhotos: false,
    language: 'es',
  },
  {
    id: 'rev-claudia',
    score: 4,
    scoreLabel: 'Mejorable',
    author: 'Claudia',
    travelerType: 'Por trabajo',
    date: '14 oct. 2026',
    timestamp: 20261014,
    stayInfo: 'Se hospedó 1 noche en octubre de 2026',
    liked: 'recepción',
    comment: 'El aire acondicionado hacía demasiado ruido durante toda la noche y el wifi se desconectaba en las videollamadas. El personal intentó cambiarme de habitación pero ya estaban completos.',
    categories: ['Comodidad', 'Servicios', 'Instalaciones', 'Personal'],
    hasPhotos: false,
    language: 'es',
    response: {
      from: 'Respuesta del alojamiento',
      date: '15 oct. 2026',
      message: 'Lamentamos los inconvenientes con el equipo de climatización y la red. Ya realizamos mantenimiento preventivo en esa habitación.',
    },
  },
  {
    id: 'rev-esteban',
    score: 9,
    scoreLabel: 'Magnífica',
    author: 'Esteban',
    travelerType: 'Por trabajo',
    date: '11 oct. 2026',
    timestamp: 20261011,
    stayInfo: 'Se hospedó 3 noches en octubre de 2026',
    liked: 'check-in y desayuno',
    comment: 'Check-in ágil, desayuno disponible desde las 6:00 a. m. y cama muy cómoda para descansar después de jornadas largas.',
    categories: ['Personal', 'Servicios', 'Comodidad'],
    hasPhotos: false,
    language: 'es',
  },
  {
    id: 'rev-sofia',
    score: 10,
    scoreLabel: 'Excepcional',
    author: 'Sofía',
    travelerType: 'Con amigos',
    date: '8 oct. 2026',
    timestamp: 20261008,
    stayInfo: 'Se hospedó 3 noches en octubre de 2026',
    liked: 'limpieza y piscina',
    comment: 'Todo súper limpio, la piscina muy agradable y el personal siempre dispuesto a ayudar con una sonrisa.',
    categories: ['Limpieza', 'Servicios', 'Personal'],
    hasPhotos: true,
    language: 'es',
  },
  {
    id: 'rev-hernan',
    score: 8,
    scoreLabel: 'Buena',
    author: 'Hernán',
    travelerType: 'Viaje familiar',
    date: '2 oct. 2026',
    timestamp: 20261002,
    stayInfo: 'Se hospedó 4 noches en septiembre de 2026',
    liked: 'habitaciones conectadas',
    comment: 'Muy cómodas las habitaciones familiares, buena limpieza y zona tranquila para dormir sin ruido.',
    categories: ['Comodidad', 'Limpieza', 'Ubicación'],
    hasPhotos: false,
    language: 'es',
  },
  {
    id: 'rev-daniela',
    score: 10,
    scoreLabel: 'Excepcional',
    author: 'Daniela',
    travelerType: 'En pareja',
    date: '28 sep. 2026',
    timestamp: 20260928,
    stayInfo: 'Se hospedó 2 noches en septiembre de 2026',
    liked: 'vista y tranquilidad',
    comment: 'Hermosa vista desde el balcón, baño amplio y muy buena atención en el bar y restaurante.',
    categories: ['Instalaciones', 'Personal', 'Comodidad'],
    hasPhotos: true,
    language: 'es',
  },
  {
    id: 'rev-alejandro',
    score: 7,
    scoreLabel: 'Buena',
    author: 'Alejandro',
    travelerType: 'Por trabajo',
    date: '24 sep. 2026',
    timestamp: 20260924,
    stayInfo: 'Se hospedó 2 noches en septiembre de 2026',
    liked: 'ubicación',
    comment: 'Ubicación estratégica cerca de oficinas y transporte. El desayuno es correcto pero algo repetitivo.',
    categories: ['Ubicación', 'Servicios'],
    hasPhotos: false,
    language: 'es',
  },
  {
    id: 'rev-carolina',
    score: 9,
    scoreLabel: 'Magnífica',
    author: 'Carolina',
    travelerType: 'Con amigos',
    date: '16 sep. 2026',
    timestamp: 20260916,
    stayInfo: 'Se hospedó 3 noches en septiembre de 2026',
    liked: 'trato y ubicación',
    comment: 'Nos encantó la amabilidad de todo el equipo y lo fácil que es moverse a pie desde el hotel hacia cualquier punto turístico.',
    categories: ['Personal', 'Ubicación'],
    hasPhotos: false,
    language: 'es',
  },
  {
    id: 'rev-jorge',
    score: 8,
    scoreLabel: 'Buena',
    author: 'Jorge',
    travelerType: 'Viaje familiar',
    date: '12 sep. 2026',
    timestamp: 20260912,
    stayInfo: 'Se hospedó 3 noches en septiembre de 2026',
    liked: 'desayuno y espacio',
    comment: 'Habitaciones espaciosas, camas grandes y desayuno variado. El ascensor fue un poco lento en horas pico.',
    categories: ['Comodidad', 'Servicios', 'Instalaciones'],
    hasPhotos: false,
    language: 'es',
  },
  {
    id: 'rev-lucia',
    score: 10,
    scoreLabel: 'Excepcional',
    author: 'Lucía',
    travelerType: 'En pareja',
    date: '9 sep. 2026',
    timestamp: 20260909,
    stayInfo: 'Se hospedó 2 noches en septiembre de 2026',
    liked: 'aseo y descanso',
    comment: 'Impecable de principio a fin. Muy buena insonorización de las ventanas y excelente presión de agua caliente.',
    categories: ['Limpieza', 'Comodidad', 'Instalaciones'],
    hasPhotos: false,
    language: 'es',
  },
  {
    id: 'rev-ivan',
    score: 6,
    scoreLabel: 'Aceptable',
    author: 'Iván',
    travelerType: 'Con amigos',
    date: '6 sep. 2026',
    timestamp: 20260906,
    stayInfo: 'Se hospedó 2 noches en septiembre de 2026',
    liked: 'ubicación',
    comment: 'Buena ubicación, aunque la piscina estuvo en mantenimiento el sábado y no nos avisaron al hacer check-in.',
    categories: ['Ubicación', 'Instalaciones', 'Personal'],
    hasPhotos: false,
    language: 'es',
  },
  {
    id: 'rev-marcela',
    score: 9,
    scoreLabel: 'Magnífica',
    author: 'Marcela',
    travelerType: 'Por trabajo',
    date: '3 sep. 2026',
    timestamp: 20260903,
    stayInfo: 'Se hospedó 3 noches en septiembre de 2026',
    liked: 'wifi estable',
    comment: 'Wifi muy estable para reuniones virtuales, habitación limpia y excelente café en el desayuno.',
    categories: ['Servicios', 'Limpieza'],
    hasPhotos: false,
    language: 'es',
  },
  {
    id: 'rev-tomas',
    score: 8,
    scoreLabel: 'Buena',
    author: 'Tomás',
    travelerType: 'En pareja',
    date: '1 sep. 2026',
    timestamp: 20260901,
    stayInfo: 'Se hospedó 2 noches en agosto de 2026',
    liked: 'atención',
    comment: 'Muy buena atención en recepción, nos guardaron el equipaje sin costo antes del check-in y después del check-out.',
    categories: ['Personal', 'Servicios'],
    hasPhotos: false,
    language: 'es',
  },
  {
    id: 'rev-fernanda',
    score: 10,
    scoreLabel: 'Excepcional',
    author: 'Fernanda',
    travelerType: 'Viaje familiar',
    date: '25 ago. 2026',
    timestamp: 20260825,
    stayInfo: 'Se hospedó 4 noches en agosto de 2026',
    liked: 'todo el servicio',
    comment: 'Excelente experiencia familiar. Las áreas comunes siempre limpias, el personal atento con los niños y la ubicación muy segura para salir a cenar caminando.',
    categories: ['Limpieza', 'Personal', 'Ubicación'],
    hasPhotos: true,
    language: 'es',
  },
  {
    id: 'rev-rodrigo',
    score: 7,
    scoreLabel: 'Buena',
    author: 'Rodrigo',
    travelerType: 'Por trabajo',
    date: '20 ago. 2026',
    timestamp: 20260820,
    stayInfo: 'Se hospedó 2 noches en agosto de 2026',
    liked: 'cama y ubicación',
    comment: 'Buena cama y ubicación céntrica. El baño es algo pequeño pero funcional y limpio.',
    categories: ['Comodidad', 'Ubicación', 'Limpieza', 'Instalaciones'],
    hasPhotos: false,
    language: 'es',
  },
  {
    id: 'rev-elena',
    score: 9,
    scoreLabel: 'Magnífica',
    author: 'Elena',
    travelerType: 'Con amigos',
    date: '17 ago. 2026',
    timestamp: 20260817,
    stayInfo: 'Se hospedó 3 noches en agosto de 2026',
    liked: 'desayuno y terraza',
    comment: 'Muy buen desayuno, excelente vista desde la terraza y camas súper cómodas después de caminar todo el día.',
    categories: ['Servicios', 'Instalaciones', 'Comodidad'],
    hasPhotos: true,
    language: 'es',
  },
  {
    id: 'rev-santiago',
    score: 8,
    scoreLabel: 'Buena',
    author: 'Santiago',
    travelerType: 'En pareja',
    date: '14 ago. 2026',
    timestamp: 20260814,
    stayInfo: 'Se hospedó 2 noches en agosto de 2026',
    liked: 'limpieza',
    comment: 'Todo muy limpio y tranquilo. Buena opción cerca de centros comerciales y restaurantes.',
    categories: ['Limpieza', 'Ubicación', 'Comodidad'],
    hasPhotos: false,
    language: 'es',
  },
  {
    id: 'rev-veronica',
    score: 10,
    scoreLabel: 'Excepcional',
    author: 'Verónica',
    travelerType: 'Viaje familiar',
    date: '10 ago. 2026',
    timestamp: 20260810,
    stayInfo: 'Se hospedó 5 noches en agosto de 2026',
    liked: 'instalaciones y personal',
    comment: 'Instalaciones modernas, piscina limpia y un equipo humano increíble. Sin duda volveremos en las próximas vacaciones.',
    categories: ['Instalaciones', 'Limpieza', 'Personal'],
    hasPhotos: true,
    language: 'es',
  },
  {
    id: 'rev-nicolas',
    score: 6,
    scoreLabel: 'Aceptable',
    author: 'Nicolás',
    travelerType: 'Con amigos',
    date: '6 ago. 2026',
    timestamp: 20260806,
    stayInfo: 'Se hospedó 2 noches en agosto de 2026',
    liked: 'ubicación',
    comment: 'La ubicación es lo mejor del hotel. Las habitaciones cumplen, aunque el mobiliario ya muestra algo de desgaste.',
    categories: ['Ubicación', 'Instalaciones'],
    hasPhotos: false,
    language: 'es',
  },
  {
    id: 'rev-patricia',
    score: 9,
    scoreLabel: 'Magnífica',
    author: 'Patricia',
    travelerType: 'Por trabajo',
    date: '2 ago. 2026',
    timestamp: 20260802,
    stayInfo: 'Se hospedó 3 noches en agosto de 2026',
    liked: 'limpieza y tranquilidad',
    comment: 'Silencioso, limpio y con excelente conexión wifi. Muy recomendable para viajes corporativos.',
    categories: ['Limpieza', 'Comodidad', 'Servicios'],
    hasPhotos: false,
    language: 'es',
  },
];

function getProviderCapabilities(provider: HotelProviderType): HotelReviewCapabilities {
  if (provider === 'expedia') {
    return {
      supportsCategoryBreakdown: true,
      supportsScoreFilter: true,
      supportsTravelerTypeFilter: true,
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

function formatTravelerTypeLabel(travelerType?: string): string | null {
  if (!travelerType) return null;
  const map: Record<string, string> = {
    'Viaje familiar': 'En familia',
    Parejas: 'En pareja',
    'En pareja': 'En pareja',
    'Con amigos': 'Con amigos',
    'Viaje de negocios': 'Por trabajo',
    'Por trabajo': 'Por trabajo',
  };
  return map[travelerType] ?? travelerType;
}

function renderHighlightedText(text: string, query: string): React.ReactNode {
  const trimmed = query.trim();
  if (!trimmed) return text;
  const escaped = trimmed.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(`(${escaped})`, 'gi');
  const parts = text.split(regex);
  if (parts.length <= 1) return text;

  const lowerTarget = trimmed.toLowerCase();
  return parts.map((part, idx) =>
    part.toLowerCase() === lowerTarget ? (
      <mark
        key={idx}
        className="bg-[var(--ds-primary-50)] text-[var(--ds-primary)] font-semibold px-0.5 rounded-[var(--ds-radius-4)]"
      >
        {part}
      </mark>
    ) : (
      <React.Fragment key={idx}>{part}</React.Fragment>
    )
  );
}
function getScoreBadgeClasses(score: number): string {
  if (score >= 9) {
    return 'bg-[var(--ds-primary)] text-[var(--ds-white)]';
  }
  if (score >= 7) {
    return 'bg-[var(--ds-secondary)] text-[var(--ds-white)]';
  }
  return 'bg-[var(--ds-destructive-50)] text-[var(--ds-destructive)] border border-[var(--ds-destructive)]/20';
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

  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [guestTypeFilter, setGuestTypeFilter] = useState<GuestTypeFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('newest');
  const [expandedReviews, setExpandedReviews] = useState<Record<string, boolean>>({});

  const capabilities = useMemo(() => getProviderCapabilities(provider), [provider]);

  const globalScore = stars >= 5 ? 9.0 : stars === 4 ? 8.6 : 8.2;
  const ratingLabel = globalScore >= 9.0 ? 'Magnífica' : 'Muy buena';
  const totalReviewsCount = reviews.length;

  const summaryCategories = REVIEW_CATEGORIES.slice(0, 3);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const cat of REVIEW_CATEGORIES) {
      counts[cat.id] = reviews.filter((r) =>
        r.categories?.includes(cat.id)
      ).length;
    }
    return counts;
  }, [reviews]);

  const guestTypeTabs = useMemo(() => {
    const types: Array<{ id: GuestTypeFilter; label: string }> = [
      { id: 'all', label: 'Todos' },
      { id: 'Viaje familiar', label: 'En familia' },
      { id: 'En pareja', label: 'En pareja' },
      { id: 'Con amigos', label: 'Con amigos' },
      { id: 'Por trabajo', label: 'Por trabajo' },
    ];
    return types.map((t) => ({
      ...t,
      count:
        t.id === 'all'
          ? reviews.length
          : reviews.filter(
              (r) => formatTravelerTypeLabel(r.travelerType) === t.label
            ).length,
    }));
  }, [reviews]);

  const hasActiveFilters =
    selectedCategory !== 'all' ||
    guestTypeFilter !== 'all' ||
    searchQuery.trim().length > 0;

  const filteredModalReviews = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();

    const list = reviews.filter((r) => {
      if (selectedCategory !== 'all' && !r.categories?.includes(selectedCategory)) {
        return false;
      }
      if (guestTypeFilter !== 'all') {
        const activeLabel = guestTypeTabs.find((t) => t.id === guestTypeFilter)?.label;
        if (formatTravelerTypeLabel(r.travelerType) !== activeLabel) {
          return false;
        }
      }
      if (normalizedQuery) {
        const haystack = `${r.comment} ${r.liked ?? ''} ${r.author}`.toLowerCase();
        if (!haystack.includes(normalizedQuery)) return false;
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
  }, [reviews, selectedCategory, guestTypeFilter, guestTypeTabs, searchQuery, sortBy]);

  const resetModalFilters = () => {
    setSelectedCategory('all');
    setGuestTypeFilter('all');
    setSearchQuery('');
    setSortBy('newest');
  };

  const toggleExpandReview = (id: string) => {
    setExpandedReviews((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <section
      aria-labelledby="reviews-heading"
      className="pt-6 border-t border-[var(--ds-gray-200)]"
    >
      <div className="grid grid-cols-1 desk:grid-cols-12 gap-5 items-center">
        {/* Columna izquierda externa: Resumen + chips de categoría + CTA */}
        <div className="desk:col-span-5 space-y-3">
          <h2
            id="reviews-heading"
            className="text-lg font-bold text-[var(--ds-secondary)]"
          >
            Opiniones
          </h2>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-[var(--ds-secondary)] leading-none">
              {globalScore.toFixed(1).replace('.', ',')}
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
                  key={cat.id}
                  className="px-2.5 py-1 rounded-[var(--ds-radius-8)] bg-[var(--ds-surface)] border border-[var(--ds-gray-200)] text-xs text-[var(--ds-secondary)]"
                >
                  {cat.label}{' '}
                  <strong className="font-bold">
                    {cat.score.toFixed(1).replace('.', ',')}
                  </strong>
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

        {/* Columna derecha externa: 2 reseñas destacadas operables por teclado */}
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
                  {rev.score}/10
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

      {/* Modal unificado sobre HotelModalShell (sin nombre del hotel en el header) */}
      <HotelModalShell
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        ariaLabel={`Reseñas de usuarios de ${hotelName}`}
        maxWidthClass="max-w-[960px] wide:max-w-[1040px]"
      >
        <div className="space-y-5 min-h-[65dvh] tablet:min-h-[620px] desk:min-h-[660px] flex flex-col">
          {/* Header del modal */}
          <header className="pb-4 border-b border-[var(--ds-gray-200)] flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-lg tablet:text-xl font-bold text-[var(--ds-secondary)] leading-tight">
              Reseñas de usuarios
            </h3>

            {capabilities.requiresAttribution && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[var(--ds-radius-8)] bg-[var(--ds-surface)] border border-[var(--ds-gray-200)] text-xs font-bold text-[var(--ds-secondary)]">
                <span
                  className="inline-block w-2.5 h-2.5 rounded-[var(--ds-radius-4)] bg-[var(--ds-alert)]"
                  aria-hidden="true"
                />
                Expedia
              </span>
            )}
          </header>

          {/* Cuerpo 2 columnas en Desktop, apilado limpio en Mobile/Tablet */}
          <div className="grid grid-cols-1 desk:grid-cols-12 gap-4 items-start flex-1">
            {/* Columna izquierda: Badge de puntuación + Categorías interactivas */}
            <aside className="desk:col-span-4 flex flex-col desk:gap-5">
              <div className="flex items-center gap-3.5">
                <div className="w-14 h-14 rounded-[var(--ds-radius-12)] bg-[var(--ds-primary)] text-[var(--ds-white)] text-xl font-extrabold flex items-center justify-center shrink-0">
                  {globalScore.toFixed(1).replace('.', ',')}
                </div>
                <div className="space-y-0.5">
                  <p className="text-base font-bold text-[var(--ds-secondary)] leading-tight">
                    {ratingLabel}
                  </p>
                  <p className="text-xs desk:text-sm text-[var(--ds-gray-800)]">
                    {totalReviewsCount} opiniones verificadas
                  </p>
                </div>
              </div>

              {capabilities.supportsCategoryBreakdown && (
                <div className="hidden desk:block space-y-2.5">
                  <div>
                    <p className="text-xs desk:text-sm font-bold text-[var(--ds-secondary)]">
                      Por categoría
                    </p>
                    <p className="text-xs text-[var(--ds-gray-800)]">
                      Nota global · toque una para leer las opiniones que la mencionan
                    </p>
                  </div>

                  {/* Desktop: Lista vertical interactiva estilo referencia */}
                  <div className="flex flex-col divide-y divide-[var(--ds-gray-200)] border border-[var(--ds-gray-200)] rounded-[var(--ds-radius-12)] overflow-hidden">
                    {REVIEW_CATEGORIES.map((cat) => {
                      const active = selectedCategory === cat.id;
                      const count = categoryCounts[cat.id] ?? 0;
                      const isEmpty = count === 0;
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          disabled={isEmpty}
                          onClick={() =>
                            setSelectedCategory(active ? 'all' : cat.id)
                          }
                          aria-pressed={active}
                          className={`w-full min-h-[48px] px-3.5 py-2.5 text-left flex items-center gap-3 transition-colors ${isEmpty
                            ? 'bg-[var(--ds-white)] opacity-60 cursor-default'
                            : active
                              ? 'bg-[var(--ds-primary-50)] cursor-pointer'
                              : 'bg-[var(--ds-white)] hover:bg-[var(--ds-surface)] cursor-pointer'
                            }`}
                        >
                          <span
                            className={`text-sm font-bold w-8 shrink-0 ${active
                              ? 'text-[var(--ds-primary)]'
                              : 'text-[var(--ds-secondary)]'
                              }`}
                          >
                            {cat.score.toFixed(1).replace('.', ',')}
                          </span>
                          <span className="flex-1 min-w-0">
                            <span className="block text-xs desk:text-sm font-semibold text-[var(--ds-secondary)]">
                              {cat.label}
                            </span>
                            <span className="block text-xs text-[var(--ds-gray-800)]">
                              {count} {count === 1 ? 'mención' : 'menciones'}
                            </span>
                          </span>
                          {!isEmpty && (
                            <ChevronRight
                              className={`w-4 h-4 shrink-0 ${active
                                ? 'text-[var(--ds-primary)]'
                                : 'text-[var(--ds-gray-700)]'
                                }`}
                              aria-hidden="true"
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </aside>

            {/* Columna derecha: Tabs por tipo de viaje + Buscador + Ordenar + Feed */}
            <div className="desk:col-span-8 space-y-4">
              {capabilities.supportsTravelerTypeFilter && (
                <div
                  role="tablist"
                  aria-label="Filtrar por tipo de viaje"
                  className="flex items-center gap-1 overflow-x-auto border-b border-[var(--ds-gray-200)]"
                >
                  {guestTypeTabs.map((tab) => {
                    const active = guestTypeFilter === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setGuestTypeFilter(tab.id)}
                        className={`min-h-[44px] px-3 py-2 text-xs tablet:text-sm font-semibold whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer ${active
                          ? 'border-[var(--ds-primary)] text-[var(--ds-primary)]'
                          : 'border-transparent text-[var(--ds-gray-800)] hover:text-[var(--ds-secondary)]'
                          }`}
                      >
                        {tab.label}{' '}
                        <span className="font-normal opacity-80">{tab.count}</span>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Buscador + Ordenar por (Fundamentals InputField) */}
              <div className="grid grid-cols-1 tablet:grid-cols-12 gap-3 items-start">
                <InputField
                  id="reviews-search-input"
                  label="Buscar"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Ej.: desayuno, wifi, ruido"
                  leftIcon={<Search className="w-4 h-4" aria-hidden="true" />}
                  clearable
                  onClear={() => setSearchQuery('')}
                  containerClassName="tablet:col-span-8"
                />

                <InputField
                  as="select"
                  id="hotel-reviews-sort"
                  label="Ordenar por"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  containerClassName="tablet:col-span-4"
                >
                  <option value="newest">Más recientes</option>
                  <option value="highest">Mayor puntuación</option>
                  <option value="relevant">Más relevantes</option>
                </InputField>
              </div>

              {/* Mobile / Tablet: Por categoría debajo de Buscar y Ordenar por */}
              {capabilities.supportsCategoryBreakdown && (
                <div className="desk:hidden space-y-2 pt-1">
                  <div>
                    <p className="text-xs font-bold text-[var(--ds-secondary)]">
                      Por categoría
                    </p>
                    <p className="text-xs text-[var(--ds-gray-800)]">
                      Nota global · toque una para leer las opiniones que la mencionan
                    </p>
                  </div>
                  <div className="flex overflow-x-auto gap-2 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                    {REVIEW_CATEGORIES.map((cat) => {
                      const active = selectedCategory === cat.id;
                      const count = categoryCounts[cat.id] ?? 0;
                      const isEmpty = count === 0;
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          disabled={isEmpty}
                          onClick={() =>
                            setSelectedCategory(active ? 'all' : cat.id)
                          }
                          aria-pressed={active}
                          className={`min-h-[44px] px-3 py-2 rounded-full border text-xs font-medium whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 transition-colors ${isEmpty
                            ? 'border-[var(--ds-gray-200)] bg-[var(--ds-surface)] text-[var(--ds-gray-700)] opacity-60 cursor-default'
                            : active
                              ? 'border-[var(--ds-primary)] bg-[var(--ds-primary-50)] text-[var(--ds-primary)] font-semibold cursor-pointer'
                              : 'border-[var(--color-avia-border)] bg-[var(--ds-white)] text-[var(--ds-secondary)] cursor-pointer'
                            }`}
                        >
                          <span>{cat.label}</span>
                          <strong className="font-bold">
                            {cat.score.toFixed(1).replace('.', ',')}
                          </strong>
                          <span className="text-[var(--ds-gray-800)]">({count})</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Barra de conteo y chip de filtro activo */}
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--ds-gray-800)]">
                <div className="flex flex-wrap items-center gap-2">
                  <span>
                    Mostrando {filteredModalReviews.length} de {totalReviewsCount}{' '}
                    opiniones
                  </span>
                  {selectedCategory !== 'all' && (
                    <button
                      type="button"
                      onClick={() => setSelectedCategory('all')}
                      aria-label={`Quitar filtro de categoría ${selectedCategory}`}
                      className="min-h-[36px] px-2.5 py-1 rounded-full bg-[var(--ds-primary-50)] border border-[var(--ds-primary)] text-[var(--ds-primary)] font-semibold inline-flex items-center gap-1 cursor-pointer hover:opacity-90 transition-opacity"
                    >
                      <span>Categoría: {selectedCategory}</span>
                      <X className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    </button>
                  )}
                </div>
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={resetModalFilters}
                    className="min-h-[44px] px-2.5 text-xs font-semibold text-[var(--ds-primary)] hover:underline cursor-pointer"
                  >
                    Limpiar filtros
                  </button>
                )}
              </div>

              {/* Feed de reseñas o Empty State */}
              {filteredModalReviews.length === 0 ? (
                <div className="py-12 px-4 text-center rounded-[var(--ds-radius-16)] border border-[var(--ds-gray-200)] bg-[var(--ds-surface)] space-y-3">
                  <p className="text-sm desk:text-base font-semibold text-[var(--ds-secondary)]">
                    No se encontraron opiniones con los filtros seleccionados.
                  </p>
                  <button
                    type="button"
                    onClick={resetModalFilters}
                    className="min-h-[44px] px-5 py-2 rounded-full border border-[var(--ds-primary)] text-[var(--ds-primary)] hover:bg-[var(--ds-primary-50)] text-xs desk:text-sm font-semibold cursor-pointer transition-colors"
                  >
                    Limpiar filtros
                  </button>
                </div>
              ) : (
                <div className="space-y-3.5">
                  {filteredModalReviews.map((rev) => {
                    const isLong = rev.comment.length > 180;
                    const isExpanded = !!expandedReviews[rev.id];
                    const displayedComment =
                      isLong && !isExpanded
                        ? `${rev.comment.slice(0, 180).trimEnd()}...`
                        : rev.comment;

                    return (
                      <article
                        key={rev.id}
                        lang={rev.language}
                        className="rounded-[var(--ds-radius-12)] border border-[var(--ds-gray-200)] bg-[var(--ds-white)] p-4 desk:p-5 space-y-3"
                      >
                        <div className="flex items-center justify-between gap-3">
                          <h4 className="text-sm font-bold text-[var(--ds-secondary)] leading-snug">
                            {rev.author}
                          </h4>
                          <span
                            className={`px-2 py-0.5 rounded-[var(--ds-radius-4)] text-xs font-bold shrink-0 ${getScoreBadgeClasses(
                              rev.score
                            )}`}
                          >
                            {rev.score}/10
                          </span>
                        </div>

                        <p className="text-xs text-[var(--ds-gray-800)]">
                          {rev.date}
                        </p>

                        <p className="text-sm text-[var(--ds-secondary)] leading-relaxed">
                          {renderHighlightedText(displayedComment, searchQuery)}
                        </p>

                        {isLong && (
                          <button
                            type="button"
                            onClick={() => toggleExpandReview(rev.id)}
                            className="inline-flex items-center text-xs font-semibold text-[var(--ds-primary)] hover:underline cursor-pointer"
                          >
                            {isExpanded ? 'Ver menos' : 'Ver más'}
                          </button>
                        )}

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

                        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
                          <div>
                            {formatTravelerTypeLabel(rev.travelerType) ? (
                              <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-[var(--ds-surface)] border border-[var(--ds-gray-200)] font-medium text-[var(--ds-secondary)]">
                                {formatTravelerTypeLabel(rev.travelerType)}
                              </span>
                            ) : null}
                          </div>

                          <div className="flex items-center gap-3">
                            {capabilities.requiresAttribution && (
                              <span className="inline-flex items-center gap-1 font-bold text-[var(--ds-secondary)]">
                                <span
                                  className="inline-block w-2.5 h-2.5 rounded-[var(--ds-radius-4)] bg-[var(--ds-alert)]"
                                  aria-hidden="true"
                                />
                                Expedia
                              </span>
                            )}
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
                                <Flag className="w-4 h-4" aria-hidden="true" />
                                <span>Reportar opinión</span>
                              </button>
                            )}
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </HotelModalShell>
    </section>
  );
};
