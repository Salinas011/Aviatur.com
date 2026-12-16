import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  AlertCircle,
  ChevronRight,
  ExternalLink,
  FileText,
  Headphones,
  MapPin,
  MessageCircle,
  Phone,
  PhoneCall,
  Video,
} from 'lucide-react';
import { Button } from '@shared/components/Button';
import { FundamentalsIcon } from '@shared/components/FundamentalsIcon';
import { useScrollLock } from '@shared/utils/useScrollLock';
import { trackClarityEvent } from '@shared/utils/clarity';
import { useApp } from '../context/AppContext';

export type SupportModalChannelId =
  | 'call-back'
  | 'whatsapp-booking'
  | 'online-support'
  | 'video-vacations'
  | 'contact-us';

export type SupportChannelId =
  | SupportModalChannelId
  | 'service-points'
  | 'request-quote';

export interface SupportChannelItem {
  id: SupportChannelId;
  label: string;
  /** Desplazamiento derecho en px para formar el arco curvo alrededor del botón de audífonos. */
  arcOffsetClass: string;
  type: 'modal' | 'redirect';
  redirectUrl?: string;
  redirectToastTitle?: string;
  redirectToastBody?: string;
  modalTitle?: string;
  modalSubtitle?: string;
  submitLabel?: string;
  extraFieldLabel?: string;
  extraFieldPlaceholder?: string;
  showReservationField?: boolean;
}

export const SUPPORT_CHANNELS: readonly SupportChannelItem[] = [
  {
    id: 'call-back',
    label: 'Lo llamamos',
    arcOffsetClass: 'mr-0',
    type: 'modal',
    modalTitle: 'Solicite una llamada',
    modalSubtitle: 'Déjenos sus datos y un asesor se comunicará con usted a la brevedad.',
    submitLabel: 'Solicitar llamada',
    extraFieldLabel: 'Horario preferido o comentario',
    extraFieldPlaceholder: 'Ej. Mañana entre 9:00 a. m. y 12:00 m.',
  },
  {
    id: 'whatsapp-booking',
    label: 'Reserve por WhatsApp',
    arcOffsetClass: 'mr-4',
    type: 'modal',
    modalTitle: 'Reserve por WhatsApp',
    modalSubtitle: 'Ingrese sus datos para continuar su reserva con un asesor por WhatsApp.',
    submitLabel: 'Iniciar atención por WhatsApp',
    extraFieldLabel: 'Destino o servicio de interés',
    extraFieldPlaceholder: 'Ej. Vuelos a Cartagena o paquete todo incluido',
  },
  {
    id: 'online-support',
    label: 'Soporte compra en línea',
    arcOffsetClass: 'mr-8',
    type: 'modal',
    modalTitle: 'Soporte compra en línea',
    modalSubtitle: 'Cuéntenos su caso para brindarle asistencia sobre su compra en línea.',
    submitLabel: 'Enviar solicitud de soporte',
    showReservationField: true,
    extraFieldLabel: 'Detalle de su solicitud',
    extraFieldPlaceholder: 'Describa brevemente el inconveniente o consulta',
  },
  {
    id: 'video-vacations',
    label: 'Compre sus vacaciones',
    arcOffsetClass: 'mr-10',
    type: 'modal',
    modalTitle: 'Compre sus vacaciones',
    modalSubtitle: 'Agende atención personalizada por videollamada para planear su viaje.',
    submitLabel: 'Solicitar asesoría',
    extraFieldLabel: 'Destino o plan deseado',
    extraFieldPlaceholder: 'Ej. Europa, San Andrés o crucero por el Caribe',
  },
  {
    id: 'service-points',
    label: 'Puntos de atención',
    arcOffsetClass: 'mr-8',
    type: 'redirect',
    redirectUrl: 'https://www.aviatur.com/oficinas',
    redirectToastTitle: 'Puntos de atención',
    redirectToastBody: 'Consulte las oficinas y horarios de atención presencial en todo el país.',
  },
  {
    id: 'request-quote',
    label: 'Solicite su cotización',
    arcOffsetClass: 'mr-4',
    type: 'redirect',
    redirectUrl: 'https://www.aviatur.com/cotizaciones',
    redirectToastTitle: 'Solicite su cotización',
    redirectToastBody: 'Lo estamos redirigiendo al formulario de cotizaciones personalizadas.',
  },
  {
    id: 'contact-us',
    label: 'Comuníquese con nosotros',
    arcOffsetClass: 'mr-0',
    type: 'modal',
    modalTitle: 'Comuníquese con nosotros',
    modalSubtitle: 'Complete el formulario y nuestro equipo atenderá su requerimiento.',
    submitLabel: 'Enviar mensaje',
    extraFieldLabel: 'Mensaje',
    extraFieldPlaceholder: 'Escriba aquí su consulta o comentario',
  },
];

export function ChannelIcon({ id, className = 'w-4 h-4' }: { id: SupportChannelId; className?: string }) {
  switch (id) {
    case 'call-back':
      return <PhoneCall className={className} aria-hidden="true" />;
    case 'whatsapp-booking':
      return <MessageCircle className={className} aria-hidden="true" />;
    case 'online-support':
      return <Phone className={className} aria-hidden="true" />;
    case 'video-vacations':
      return <Video className={className} aria-hidden="true" />;
    case 'service-points':
      return <MapPin className={className} aria-hidden="true" />;
    case 'request-quote':
      return <FileText className={className} aria-hidden="true" />;
    case 'contact-us':
      return <Phone className={className} aria-hidden="true" />;
  }
}

export function triggerSupportChannel(
  channel: SupportChannelItem,
  onOpenModal: (channel: SupportChannelItem) => void,
  showToast: (title: string, message: string, type?: 'success' | 'info' | 'error') => void
) {
  trackClarityEvent(`support_channel_${channel.id}`);
  if (channel.type === 'redirect') {
    if (channel.redirectUrl) {
      window.open(channel.redirectUrl, '_blank', 'noopener,noreferrer');
    }
    showToast(
      channel.redirectToastTitle ?? channel.label,
      channel.redirectToastBody ?? 'Redirigiendo al canal seleccionado.',
      'info'
    );
    return;
  }
  onOpenModal(channel);
}

export const SupportChannelModal: React.FC<{
  channel: SupportChannelItem | null;
  onClose: () => void;
}> = ({ channel, onClose }) => {
  const { showToast } = useApp();
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [reservationCode, setReservationCode] = useState('');
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  useScrollLock(Boolean(channel));

  useEffect(() => {
    setFullName('');
    setPhone('');
    setEmail('');
    setReservationCode('');
    setNotes('');
    setFormError(null);
  }, [channel?.id]);

  useEffect(() => {
    if (!channel) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [channel, onClose]);

  if (!channel) return null;

  const handleSubmitModal = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = fullName.trim();
    const cleanPhone = phone.trim();
    const cleanEmail = email.trim();

    if (cleanName.length < 3) {
      setFormError('Ingrese su nombre completo (mínimo 3 caracteres).');
      return;
    }
    if (cleanPhone.replace(/\D/g, '').length < 7) {
      setFormError('Ingrese un número de teléfono o celular válido.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setFormError('Ingrese un correo electrónico válido.');
      return;
    }

    const submittedTitle = channel.modalTitle ?? channel.label;
    onClose();
    showToast(
      submittedTitle,
      `Gracias, ${cleanName}. Recibimos sus datos y un asesor lo contactará pronto.`,
      'success'
    );
  };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="support-channel-modal-title"
      onClick={onClose}
      style={{ backgroundColor: 'var(--ds-scrim)' }}
      className="fixed inset-0 z-[9990] flex items-center justify-center p-4 animate-fade-in"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-[600px] flex flex-col items-end gap-3"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label={`Cerrar ${channel.modalTitle ?? channel.label}`}
          className="w-11 h-11 rounded-full bg-[var(--ds-white)] text-[var(--ds-secondary)] shadow-[var(--ds-shadow-lg)] flex items-center justify-center hover:bg-[var(--ds-surface)] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--ds-primary)]"
        >
          <FundamentalsIcon name="close" className="w-4 h-4" />
        </button>

        <form
          onSubmit={handleSubmitModal}
          noValidate
          className="w-full bg-[var(--ds-white)] rounded-2xl border border-[var(--ds-gray-200)] shadow-[var(--ds-shadow-lg)] p-6 tablet:p-8 space-y-5 animate-scale-in"
        >
          <div className="flex flex-col items-center text-center gap-2">
            <span
              aria-hidden="true"
              className="w-11 h-11 rounded-full bg-[var(--ds-primary-50)] text-[var(--ds-primary)] flex items-center justify-center shrink-0"
            >
              <ChannelIcon id={channel.id} className="w-5 h-5" />
            </span>
            <h2
              id="support-channel-modal-title"
              className="text-lg tablet:text-xl font-bold text-[var(--ds-secondary)] tracking-tight"
            >
              {channel.modalTitle}
            </h2>
            {channel.modalSubtitle && (
              <p className="text-sm text-[var(--ds-gray-800)] max-w-md">
                {channel.modalSubtitle}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 tablet:grid-cols-2 gap-3.5">
            <div className="rounded-[var(--ds-radius-8)] border border-[var(--color-avia-border)] bg-[var(--ds-white)] px-3.5 py-2 focus-within:border-[var(--ds-primary)] focus-within:ring-2 focus-within:ring-[var(--ds-primary)]/15 transition-colors">
              <label
                htmlFor="support-fullname"
                className="block text-xs font-medium text-[var(--ds-secondary)] leading-[1.3] mb-0.5"
              >
                Nombre completo
              </label>
              <input
                id="support-fullname"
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
                htmlFor="support-phone"
                className="block text-xs font-medium text-[var(--ds-secondary)] leading-[1.3] mb-0.5"
              >
                Teléfono o celular
              </label>
              <input
                id="support-phone"
                type="tel"
                inputMode="tel"
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value);
                  setFormError(null);
                }}
                placeholder="Ej. 300 123 4567"
                className="w-full text-base tablet:text-sm text-[var(--ds-secondary)] placeholder-[var(--ds-gray-500)] bg-transparent focus:outline-hidden"
              />
            </div>

            <div
              className={`rounded-[var(--ds-radius-8)] border border-[var(--color-avia-border)] bg-[var(--ds-white)] px-3.5 py-2 focus-within:border-[var(--ds-primary)] focus-within:ring-2 focus-within:ring-[var(--ds-primary)]/15 transition-colors ${
                channel.showReservationField ? '' : 'tablet:col-span-2'
              }`}
            >
              <label
                htmlFor="support-email"
                className="block text-xs font-medium text-[var(--ds-secondary)] leading-[1.3] mb-0.5"
              >
                Correo electrónico
              </label>
              <input
                id="support-email"
                type="email"
                inputMode="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setFormError(null);
                }}
                placeholder="ejemplo@correo.com"
                className="w-full text-base tablet:text-sm text-[var(--ds-secondary)] placeholder-[var(--ds-gray-500)] bg-transparent focus:outline-hidden"
              />
            </div>

            {channel.showReservationField && (
              <div className="rounded-[var(--ds-radius-8)] border border-[var(--color-avia-border)] bg-[var(--ds-white)] px-3.5 py-2 focus-within:border-[var(--ds-primary)] focus-within:ring-2 focus-within:ring-[var(--ds-primary)]/15 transition-colors">
                <label
                  htmlFor="support-reservation"
                  className="block text-xs font-medium text-[var(--ds-secondary)] leading-[1.3] mb-0.5"
                >
                  Número de reserva (opcional)
                </label>
                <input
                  id="support-reservation"
                  type="text"
                  value={reservationCode}
                  onChange={(e) => setReservationCode(e.target.value)}
                  placeholder="Ej. AV-482910"
                  className="w-full text-base tablet:text-sm text-[var(--ds-secondary)] placeholder-[var(--ds-gray-500)] bg-transparent focus:outline-hidden"
                />
              </div>
            )}

            {channel.extraFieldLabel && (
              <div className="tablet:col-span-2 rounded-[var(--ds-radius-8)] border border-[var(--color-avia-border)] bg-[var(--ds-white)] px-3.5 py-2 focus-within:border-[var(--ds-primary)] focus-within:ring-2 focus-within:ring-[var(--ds-primary)]/15 transition-colors">
                <label
                  htmlFor="support-notes"
                  className="block text-xs font-medium text-[var(--ds-secondary)] leading-[1.3] mb-0.5"
                >
                  {channel.extraFieldLabel}
                </label>
                <textarea
                  id="support-notes"
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder={channel.extraFieldPlaceholder}
                  className="w-full resize-none text-base tablet:text-sm text-[var(--ds-secondary)] placeholder-[var(--ds-gray-500)] bg-transparent focus:outline-hidden"
                />
              </div>
            )}
          </div>

          {formError && (
            <div
              role="alert"
              className="flex items-center gap-2 rounded-[var(--ds-radius-8)] bg-[var(--ds-destructive-50)] border border-[var(--ds-destructive)]/30 px-3 py-2 text-xs font-medium text-[var(--ds-destructive)]"
            >
              <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{formError}</span>
            </div>
          )}

          <div className="flex justify-center pt-1">
            <Button type="submit" variant="primary" size="lg" className="tablet:px-10">
              {channel.submitLabel ?? 'Enviar'}
            </Button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
};

export const SupportChannelsList: React.FC<{
  onSelect: (channel: SupportChannelItem) => void;
}> = ({ onSelect }) => (
  <div className="space-y-4">
    <div className="space-y-1.5">
      <p className="text-xs font-bold text-[var(--ds-primary)] px-1">
        Contacto directo
      </p>
      <div className="rounded-2xl border border-[var(--ds-gray-200)] bg-[var(--ds-white)] divide-y divide-[var(--ds-gray-200)] overflow-hidden">
        {SUPPORT_CHANNELS.filter(
          (c) =>
            c.id === 'call-back' ||
            c.id === 'whatsapp-booking' ||
            c.id === 'contact-us'
        ).map((channel) => (
          <button
            key={channel.id}
            type="button"
            onClick={() => onSelect(channel)}
            className="w-full flex items-center justify-between gap-3 px-3.5 min-h-[3rem] hover:bg-[var(--ds-surface)] text-[var(--ds-secondary)] transition-colors cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-[var(--ds-primary)]"
          >
            <span className="flex items-center gap-3 min-w-0">
              <span
                aria-hidden="true"
                className="w-8 h-8 rounded-full bg-[var(--ds-primary-25)] text-[var(--ds-primary)] flex items-center justify-center shrink-0"
              >
                <ChannelIcon id={channel.id} className="w-4 h-4" />
              </span>
              <span className="text-sm font-semibold truncate">{channel.label}</span>
            </span>
            <ChevronRight className="w-4 h-4 text-[var(--ds-gray-600)] shrink-0" aria-hidden="true" />
          </button>
        ))}
      </div>
    </div>

    <div className="space-y-1.5">
      <p className="text-xs font-bold text-[var(--ds-primary)] px-1">
        Asesoría y soporte
      </p>
      <div className="rounded-2xl border border-[var(--ds-gray-200)] bg-[var(--ds-white)] divide-y divide-[var(--ds-gray-200)] overflow-hidden">
        {SUPPORT_CHANNELS.filter(
          (c) =>
            c.id !== 'call-back' &&
            c.id !== 'whatsapp-booking' &&
            c.id !== 'contact-us'
        ).map((channel) => (
          <button
            key={channel.id}
            type="button"
            onClick={() => onSelect(channel)}
            className="w-full flex items-center justify-between gap-3 px-3.5 min-h-[3rem] hover:bg-[var(--ds-surface)] text-[var(--ds-secondary)] transition-colors cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-[var(--ds-primary)]"
          >
            <span className="flex items-center gap-3 min-w-0">
              <span
                aria-hidden="true"
                className="w-8 h-8 rounded-full bg-[var(--ds-primary-25)] text-[var(--ds-primary)] flex items-center justify-center shrink-0"
              >
                <ChannelIcon id={channel.id} className="w-4 h-4" />
              </span>
              <span className="text-sm font-semibold truncate">{channel.label}</span>
            </span>
            {channel.type === 'redirect' ? (
              <ExternalLink className="w-4 h-4 text-[var(--ds-gray-600)] shrink-0" aria-hidden="true" />
            ) : (
              <ChevronRight className="w-4 h-4 text-[var(--ds-gray-600)] shrink-0" aria-hidden="true" />
            )}
          </button>
        ))}
      </div>
    </div>
  </div>
);

interface SupportChannelsWidgetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const SupportChannelsWidget: React.FC<SupportChannelsWidgetProps> = ({
  open,
  onOpenChange,
}) => {
  const { showToast } = useApp();
  const containerRef = useRef<HTMLDivElement>(null);
  const [activeChannel, setActiveChannel] = useState<SupportChannelItem | null>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        onOpenChange(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && open) {
        onOpenChange(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [open, onOpenChange]);

  const handleSelectChannel = (channel: SupportChannelItem) => {
    onOpenChange(false);
    triggerSupportChannel(channel, setActiveChannel, showToast);
  };

  return (
    <>
      <div ref={containerRef} className="hidden desk:block relative">
        {open && (
          <div
            role="dialog"
            aria-label="Canales de atención"
            className="absolute bottom-[calc(100%+0.625rem)] right-0 z-40 w-[336px] rounded-2xl bg-[var(--ds-white)] border border-[var(--ds-gray-200)] shadow-[var(--ds-shadow-lg)] overflow-hidden animate-scale-in"
          >
            <div className="flex items-center justify-between gap-2 px-4 py-3 border-b border-[var(--ds-gray-200)]">
              <div className="flex items-center gap-2 min-w-0">
                <Headphones className="w-4 h-4 text-[var(--ds-primary)] shrink-0" aria-hidden="true" />
                <p className="text-sm font-bold text-[var(--ds-secondary)] truncate">
                  Canales de atención
                </p>
              </div>
              <button
                type="button"
                onClick={() => onOpenChange(false)}
                aria-label="Cerrar canales de atención"
                className="w-8 h-8 rounded-full hover:bg-[var(--ds-surface)] flex items-center justify-center text-[var(--ds-gray-800)] cursor-pointer transition-colors"
              >
                <FundamentalsIcon name="close" className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3.5 max-h-[70vh] overflow-y-auto">
              <SupportChannelsList onSelect={handleSelectChannel} />
            </div>
          </div>
        )}

        <Button
          type="button"
          variant="secondary"
          size="sm"
          aria-expanded={open}
          aria-haspopup="dialog"
          aria-label={open ? 'Cerrar canales de atención' : '¿Necesita ayuda?'}
          onClick={() => {
            const next = !open;
            onOpenChange(next);
            trackClarityEvent('home_help_fab_toggle');
          }}
          className="relative z-50 border border-[var(--ds-gray-200)] font-semibold"
        >
          <Headphones className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>¿Necesita ayuda?</span>
        </Button>
      </div>

      <SupportChannelModal
        channel={activeChannel}
        onClose={() => setActiveChannel(null)}
      />
    </>
  );
};
