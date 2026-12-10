import React from 'react';
import { Phone, Mail, MapPin, Heart, ShieldAlert, Award } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const Footer: React.FC = () => {
  const { showToast, navigateTo } = useApp();

  const handleInfoLink = (label: string, message: string) => {
    showToast(label, message, 'info');
  };

  return (
    <footer className="bg-[#042A44] text-white pt-16 pb-12 border-t border-gray-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 space-y-12">
        {/* Main Footer Links Columns (Figma 667:42096) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 pb-10 border-b border-gray-800">
          {/* Col 1: Brand Info */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-[#005CB9] flex items-center justify-center font-bold text-white text-lg">
                A
              </div>
              <span className="text-2xl font-black tracking-tight text-white">
                AVIATUR<span className="text-[#005CB9]">.com</span>
              </span>
            </div>
            <p className="text-xs text-gray-300 leading-relaxed max-w-sm">
              Líderes en turismo, viajes de placer y corporativos con más de 65 años conectando a Colombia con el mundo bajo los más altos estándares de calidad y sostenibilidad.
            </p>

            <div className="space-y-2 pt-2 text-xs text-gray-300">
              <div className="flex items-center gap-2.5">
                <Phone className="w-3.5 h-3.5 text-[#005CB9] shrink-0" />
                <span>Bogotá: (601) 382 1616 - 587 9640</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>Línea Gratuita Nacional: 01 8000 911 555</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="w-3.5 h-3.5 text-[#005CB9] shrink-0" />
                <span>cliente.com@aviatur.com.co</span>
              </div>
              <div className="flex items-center gap-2.5">
                <MapPin className="w-3.5 h-3.5 text-[#005CB9] shrink-0" />
                <span>Avenida 19 No. 4 - 62, Bogotá D.C., Colombia</span>
              </div>
            </div>
          </div>

          {/* Col 2: Acerca de nosotros */}
          <div>
            <h4 className="text-sm font-bold text-white mb-4 uppercase tracking-wider">
              Acerca de nosotros
            </h4>
            <ul className="space-y-2.5 text-xs text-gray-300">
              <li><button type="button" onClick={() => handleInfoLink('Nuestra historia', 'Más de 65 años liderando el turismo en Colombia.')} className="hover:text-white transition-colors cursor-pointer text-left">Nuestra historia</button></li>
              <li><button type="button" onClick={() => handleInfoLink('Grupo Aviatur', 'Conoce las empresas y soluciones integrales de viaje del Grupo Aviatur.')} className="hover:text-white transition-colors cursor-pointer text-left">Grupo Aviatur</button></li>
              <li><button type="button" onClick={() => handleInfoLink('Sostenibilidad y RSE', 'Comprometidos con el turismo responsable y la protección de la niñez.')} className="hover:text-white transition-colors cursor-pointer text-left">Sostenibilidad y RSE</button></li>
              <li><button type="button" onClick={() => handleInfoLink('Trabaje con nosotros', 'Envía tu hoja de vida a través de nuestro portal de talento humano.')} className="hover:text-white transition-colors cursor-pointer text-left">Trabaje con nosotros</button></li>
              <li><button type="button" onClick={() => handleInfoLink('Sala de prensa', 'Comunicados oficiales y novedades corporativas de Aviatur.')} className="hover:text-white transition-colors cursor-pointer text-left">Sala de prensa</button></li>
              <li><button type="button" onClick={() => handleInfoLink('Red de oficinas', 'Atención presencial en nuestras sedes principales a nivel nacional.')} className="hover:text-white transition-colors cursor-pointer text-left">Red de oficinas</button></li>
            </ul>
          </div>

          {/* Col 3: Servicio al cliente */}
          <div>
            <h4 className="text-sm font-bold text-white mb-4 uppercase tracking-wider">
              Servicio al cliente
            </h4>
            <ul className="space-y-2.5 text-xs text-gray-300">
              <li><button type="button" onClick={() => handleInfoLink('Centro de ayuda', 'Línea de atención 24/7: (601) 382 1616 o 01 8000 911 555.')} className="hover:text-white transition-colors cursor-pointer text-left">Centro de ayuda</button></li>
              <li><button type="button" onClick={() => handleInfoLink('Radicar PQR', 'Escríbenos a cliente.com@aviatur.com.co para gestionar tu solicitud.')} className="hover:text-white transition-colors cursor-pointer text-left">Radicar PQR</button></li>
              <li><button type="button" onClick={() => handleInfoLink('Política de equipaje', 'Consulta las dimensiones y pesos permitidos según tu aerolínea y tarifa.')} className="hover:text-white transition-colors cursor-pointer text-left">Política de equipaje</button></li>
              <li><button type="button" onClick={() => handleInfoLink('Derechos del pasajero', 'Información sobre derechos y deberes conforme a los Reglamentos Aeronáuticos.')} className="hover:text-white transition-colors cursor-pointer text-left">Derechos del pasajero</button></li>
              <li><button type="button" onClick={() => navigateTo('dashboard/facturacion')} className="hover:text-white transition-colors cursor-pointer text-left">Facturación electrónica</button></li>
              <li><button type="button" onClick={() => navigateTo('dashboard/mis-reservas')} className="hover:text-white transition-colors cursor-pointer text-left">Estado de vuelos</button></li>
            </ul>
          </div>

          {/* Col 4: Términos y condiciones */}
          <div>
            <h4 className="text-sm font-bold text-white mb-4 uppercase tracking-wider">
              Legal y Normativa
            </h4>
            <ul className="space-y-2.5 text-xs text-gray-300">
              <li><button type="button" onClick={() => handleInfoLink('Términos y condiciones', 'Condiciones generales de uso y contratación de servicios en Aviatur.com.')} className="hover:text-white transition-colors cursor-pointer text-left">Términos y condiciones</button></li>
              <li><button type="button" onClick={() => handleInfoLink('Política de privacidad', 'Tratamiento de datos personales conforme a la Ley 1581 de 2012.')} className="hover:text-white transition-colors cursor-pointer text-left">Política de privacidad</button></li>
              <li><button type="button" onClick={() => handleInfoLink('Derecho de retracto', 'Aplica según normativa vigente para compras no presenciales.')} className="hover:text-white transition-colors cursor-pointer text-left">Derecho de retracto y desistimiento</button></li>
              <li><button type="button" onClick={() => handleInfoLink('Prevención ESCNNA Ley 679', 'Aviatur rechaza la explotación sexual comercial de niños, niñas y adolescentes.')} className="hover:text-white transition-colors cursor-pointer text-left">Prevención ESCNNA Ley 679</button></li>
              <li><button type="button" onClick={() => handleInfoLink('Política de cookies', 'Utilizamos cookies para mejorar tu experiencia de navegación.')} className="hover:text-white transition-colors cursor-pointer text-left">Política de cookies</button></li>
              <li><button type="button" onClick={() => handleInfoLink('RNT No. 437', 'Agencia de Viajes Aviatur S.A.S. • NIT 860.000.018-2 • RNT 437.')} className="hover:text-white transition-colors cursor-pointer text-left">RNT No. 437</button></li>
            </ul>
          </div>
        </div>

        {/* UNICEF Commitment Banner (Exact from Figma step 17 text) */}
        <div className="p-4 md:p-6 rounded-2xl bg-white/5 border border-white/10 flex flex-col sm:flex-row items-center gap-4 text-xs sm:text-sm text-gray-200">
          <div aria-hidden="true" className="w-10 h-10 rounded-full bg-blue-500/20 text-blue-300 flex items-center justify-center shrink-0">
            <Heart className="w-5 h-5 text-sky-300" />
          </div>
          <div className="leading-relaxed text-left max-w-[65ch]">
            <strong className="text-white">AVIATUR apoya el trabajo de UNICEF</strong> comprometiéndose con la protección de los derechos de las niñas, niños y adolescentes en Colombia y el mundo. Necesitamos también su compromiso. <em>Invierta en el poder de los niños, el valor más rentable de Colombia.</em>
          </div>
        </div>

        {/* Bottom Legal Notice & Copyright */}
        <div className="pt-6 border-t border-gray-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-xs text-gray-300">
          <div>
            <p>Agencia de Viajes Aviatur S.A.S. | NIT: 860.000.018-2 | Registro Nacional de Turismo RNT: 437.</p>
            <p className="mt-1">© {new Date().getFullYear()} Aviatur.com. Todos los derechos reservados.</p>
          </div>

          <div className="flex items-center gap-4 text-gray-300">
            <span className="flex items-center gap-1">
              <Award className="w-3.5 h-3.5 text-amber-300" aria-hidden="true" /> Certificación ISO 9001
            </span>
            <span aria-hidden="true">•</span>
            <span className="flex items-center gap-1">
              <ShieldAlert className="w-3.5 h-3.5 text-emerald-300" aria-hidden="true" /> Sitio Seguro SSL 256-bit
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
};
