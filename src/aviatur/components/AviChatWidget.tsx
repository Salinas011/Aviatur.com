import React, { useEffect, useRef, useState } from 'react';
import { Globe, RotateCcw, ThumbsDown, ThumbsUp } from 'lucide-react';
import { FundamentalsIcon } from '@shared/components/FundamentalsIcon';
import { trackClarityEvent } from '@shared/utils/clarity';
import { useApp } from '../context/AppContext';
import { getBrandConfig } from '@shared/config/brand';

interface ChatMessage {
  id: string;
  sender: 'avi' | 'user';
  text: string;
  time: string;
  isWelcome?: boolean;
  action?: {
    label: string;
    destination: string;
    vertical?: 'Vuelos' | 'Paquetes';
  };
}

const QUICK_OPTIONS = [
  { id: 'search-trip', label: 'Buscar viaje', icon: 'globe' as const, prompt: 'Quiero buscar un viaje' },
  { id: 'direct-flights', label: 'Vuelos directos', icon: 'flight' as const, prompt: 'Vuelos directos desde Bogotá a Medellín' },
] as const;

/** Ícono oficial de chispas IA de Avi (ChatAvi Figma 1898:38606). */
const AviSparklesIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
    <path d="M12.5 3.5 14 8.5 19 10 14 11.5 12.5 16.5 11 11.5 6 10 11 8.5Z" />
    <path d="M18.5 3.5 19.3 5.7 21.5 6.5 19.3 7.3 18.5 9.5 17.7 7.3 15.5 6.5 17.7 5.7Z" />
    <path d="M6.5 13.5 7.4 16.1 10 17 7.4 17.9 6.5 20.5 5.6 17.9 3 17 5.6 16.1Z" />
    <circle cx="9.8" cy="19.2" r="0.9" />
  </svg>
);

const getCurrentTimeLabel = (): string => {
  const now = new Date();
  return now.toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit', hour12: false });
};

export const AviChatWidget: React.FC = () => {
  const { currentRoute, performSearch } = useApp();
  const brand = getBrandConfig(currentRoute);
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [feedbackByMsg, setFeedbackByMsg] = useState<Record<string, 'up' | 'down'>>({});
  const createWelcomeMessage = (): ChatMessage => ({
    id: 'welcome',
    sender: 'avi',
    text: brand.assistantWelcome,
    time: getCurrentTimeLabel(),
    isWelcome: true,
  });
  const [messages, setMessages] = useState<ChatMessage[]>(() => [createWelcomeMessage()]);

  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const focusTimer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 60);

    const handleOutside = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };

    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEscape);
    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEscape);
    };
  }, [open]);

  useEffect(() => {
    if (open && listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages, open]);

  const resolveChatAction = (text: string): ChatMessage['action'] | undefined => {
    const lower = text.toLowerCase();
    if (lower.includes('medellín') || lower.includes('medellin')) {
      return { label: 'Buscar vuelos a Medellín', destination: 'Medellín (MDE)', vertical: 'Vuelos' };
    }
    if (lower.includes('punta cana')) {
      return { label: 'Buscar vuelos a Punta Cana', destination: 'Punta Cana (PUJ)', vertical: 'Vuelos' };
    }
    if (lower.includes('cartagena')) {
      return { label: 'Buscar paquetes a Cartagena', destination: 'Cartagena (CTG)', vertical: 'Paquetes' };
    }
    if (lower.includes('cancún') || lower.includes('cancun')) {
      return { label: 'Buscar vuelos a Cancún', destination: 'Cancún (CUN)', vertical: 'Vuelos' };
    }
    if (lower.includes('madrid')) {
      return { label: 'Buscar vuelos a Madrid', destination: 'Madrid (MAD)', vertical: 'Vuelos' };
    }
    return undefined;
  };

  const handleSend = (rawText?: string) => {
    const text = (rawText ?? input).trim().slice(0, 300);
    if (!text) return;

    const action = resolveChatAction(text);
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text,
      time: getCurrentTimeLabel(),
    };
    const aviReply: ChatMessage = {
      id: `a-${Date.now() + 1}`,
      sender: 'avi',
      text: action
        ? `¡Listo! Encontré opciones disponibles para "${text}". Toca el botón para ver tarifas en tiempo real.`
        : `Estoy buscando las mejores opciones para "${text}". También puedes usar el buscador principal arriba para ver disponibilidad y tarifas en tiempo real.`,
      time: getCurrentTimeLabel(),
      action,
    };

    setMessages((prev) => [...prev, userMsg, aviReply]);
    if (!rawText) setInput('');
    trackClarityEvent('home_avi_chat_message');
  };

  const handleReset = () => {
    setMessages([createWelcomeMessage()]);
    setFeedbackByMsg({});
    setInput('');
  };

  return (
    <div ref={rootRef} className="relative flex flex-col items-end">
      {open && (
        <div
          role="dialog"
          aria-label={brand.assistantTitle}
          className="absolute bottom-[calc(100%+0.75rem)] right-0 z-50 w-[min(22.5rem,calc(100vw-2rem))] rounded-2xl bg-[var(--ds-white)] border border-[var(--ds-gray-200)] shadow-[var(--ds-shadow-lg)] overflow-hidden animate-scale-in flex flex-col"
        >
          {/* Header (ChatAvi / Mol / MenuTopIA) */}
          <div className="flex items-center justify-between gap-2 px-4 py-3 bg-[var(--ds-white)] border-b border-[var(--ds-gray-200)]">
            <div className="flex items-center gap-2 min-w-0">
              <AviSparklesIcon className="w-5 h-5 text-[var(--ds-primary)] shrink-0" />
              <p className="text-base font-semibold text-[var(--ds-secondary)] leading-tight truncate">
                {brand.assistantTitle}
              </p>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={handleReset}
                aria-label="Reiniciar conversación"
                title="Reiniciar conversación"
                className="w-9 h-9 rounded-full hover:bg-[var(--ds-surface)] flex items-center justify-center text-[var(--ds-secondary)] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--ds-primary)]"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label={`Cerrar chat de ${brand.assistantShortName}`}
                className="w-9 h-9 rounded-full hover:bg-[var(--ds-surface)] flex items-center justify-center text-[var(--ds-secondary)] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--ds-primary)]"
              >
                <FundamentalsIcon name="close" className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div
            ref={listRef}
            className="px-4 py-3.5 space-y-3 max-h-80 overflow-y-auto bg-[var(--ds-white)]"
          >
            <div className="flex justify-center">
              <span className="px-2.5 py-0.5 rounded-full bg-[var(--ds-surface)] text-xs font-semibold text-[var(--ds-secondary)]">
                Hoy
              </span>
            </div>

            {messages.map((msg) => {
              const feedback = feedbackByMsg[msg.id];
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[90%] px-4 py-3 text-sm leading-[1.5] ${
                      msg.sender === 'user'
                        ? 'bg-[var(--ds-secondary)] text-[var(--ds-white)] rounded-tl-2xl rounded-tr-xs rounded-br-2xl rounded-bl-2xl'
                        : 'bg-[var(--ds-surface)] text-[var(--ds-text-paragraph)] rounded-tl-xs rounded-tr-2xl rounded-br-2xl rounded-bl-2xl'
                    }`}
                  >
                    {msg.isWelcome ? (
                      <div className="space-y-2">
                        <p>
                          <strong className="font-semibold text-[var(--ds-secondary)]">
                            ¡Bienvenido!
                          </strong>{' '}
                          👋
                          <br />
                          Soy {brand.assistantShortName}, tu asistente de viajes con IA, al continuar con el chat, aceptas nuestros términos y condiciones.
                        </p>
                        <p>
                          Selecciona una opción o inicia una conversación con nuestro asistente virtual.
                        </p>
                      </div>
                    ) : (
                      <p>{msg.text}</p>
                    )}

                    {msg.action && (
                      <button
                        type="button"
                        onClick={() => {
                          const action = msg.action!;
                          setOpen(false);
                          performSearch({
                            vertical: action.vertical ?? 'Vuelos',
                            tripType: 'roundTrip',
                            origin: 'Bogotá (BOG)',
                            destination: action.destination,
                            departureDate: '2026-05-15',
                            returnDate: '2026-05-19',
                            passengersCount: 1,
                            adults: 1,
                            children: 0,
                            infants: 0,
                            cabinClass: 'Económica',
                          });
                        }}
                        className="mt-2.5 w-full flex items-center justify-center gap-1.5 px-3 min-h-[2.5rem] rounded-full bg-[var(--ds-action)] hover:bg-[var(--ds-action-hover)] text-[var(--ds-white)] text-xs font-bold transition-colors cursor-pointer"
                      >
                        <FundamentalsIcon name="search" className="w-3.5 h-3.5 shrink-0" />
                        <span>{msg.action.label}</span>
                      </button>
                    )}

                    <span
                      className={`block mt-2 text-xs avia-tabular ${
                        msg.sender === 'user' ? 'text-[var(--ds-gray-300)]' : 'text-[var(--ds-gray-700)]'
                      }`}
                    >
                      {msg.time}
                    </span>

                    {msg.sender === 'avi' && (
                      <div className="mt-2 pt-2 border-t border-[var(--ds-gray-200)] flex items-center gap-3">
                        <button
                          type="button"
                          aria-label="Respuesta útil"
                          aria-pressed={feedback === 'up'}
                          onClick={() =>
                            setFeedbackByMsg((prev) => ({ ...prev, [msg.id]: 'up' }))
                          }
                          className={`p-1 rounded-md transition-colors cursor-pointer ${
                            feedback === 'up'
                              ? 'text-[var(--ds-primary)]'
                              : 'text-[var(--ds-gray-700)] hover:text-[var(--ds-secondary)]'
                          }`}
                        >
                          <ThumbsUp className="w-4 h-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          aria-label="Respuesta poco útil"
                          aria-pressed={feedback === 'down'}
                          onClick={() =>
                            setFeedbackByMsg((prev) => ({ ...prev, [msg.id]: 'down' }))
                          }
                          className={`p-1 rounded-md transition-colors cursor-pointer ${
                            feedback === 'down'
                              ? 'text-[var(--ds-destructive)]'
                              : 'text-[var(--ds-gray-700)] hover:text-[var(--ds-secondary)]'
                          }`}
                        >
                          <ThumbsDown className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Opciones rápidas (ChatAvi / Mol / OpcionesIA) + Input (InputChatIA) */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="px-4 pb-3.5 pt-2 bg-[var(--ds-white)] space-y-2.5"
          >
            {messages.length <= 1 && (
              <div className="flex flex-wrap items-center gap-2">
                {QUICK_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleSend(opt.prompt)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[var(--ds-white)] border border-[var(--ds-gray-300)] text-xs font-semibold text-[var(--ds-secondary)] hover:border-[var(--ds-primary)] hover:bg-[var(--ds-primary-25)] transition-colors cursor-pointer"
                  >
                    {opt.icon === 'globe' ? (
                      <Globe className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    ) : (
                      <FundamentalsIcon name="flight" className="w-3.5 h-3.5 shrink-0" />
                    )}
                    <span>{opt.label}</span>
                  </button>
                ))}
              </div>
            )}

            <div className="rounded-2xl border border-[var(--ds-gray-300)] bg-[var(--ds-white)] p-3 focus-within:border-[var(--ds-primary)] transition-colors flex flex-col gap-1.5">
              <textarea
                ref={inputRef}
                rows={2}
                maxLength={300}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSend();
                  }
                }}
                placeholder="Escribe un mensaje"
                aria-label={`Escribe un mensaje para ${brand.assistantShortName}`}
                className="w-full resize-none bg-transparent text-sm text-[var(--ds-secondary)] placeholder:text-[var(--ds-gray-600)] focus:outline-none"
              />
              <div className="flex items-center justify-end">
                <button
                  type="submit"
                  disabled={!input.trim()}
                  aria-label="Enviar mensaje"
                  className="w-9 h-9 rounded-full bg-[var(--ds-action)] hover:bg-[var(--ds-action-hover)] disabled:opacity-60 text-[var(--ds-white)] flex items-center justify-center shrink-0 transition-all cursor-pointer disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-[var(--ds-primary)] focus-visible:outline-offset-2"
                >
                  <FundamentalsIcon name="send" className="w-4 h-4" />
                </button>
              </div>
            </div>

            <p className="text-xs text-[var(--ds-gray-700)] text-center leading-snug">
              La IA puede cometer errores. Verifique la información importante.
            </p>
          </form>
        </div>
      )}

      {/* Botón flotante asistente (ChatAvi Figma 1898:46201) */}
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label={`Abrir chat con ${brand.assistantShortName}`}
        onClick={() => {
          setOpen((prev) => !prev);
          trackClarityEvent('home_avi_chat_toggle');
        }}
        className="w-12 h-12 tablet:w-14 tablet:h-14 rounded-full bg-[var(--ds-primary)] hover:bg-[var(--ds-primary-hover)] text-[var(--ds-white)] ring-4 ring-[var(--ds-primary)]/25 shadow-[var(--ds-shadow-lg)] flex items-center justify-center transition-all cursor-pointer active:scale-95 focus-visible:outline-2 focus-visible:outline-[var(--ds-primary)] focus-visible:outline-offset-2"
      >
        <AviSparklesIcon className="w-6 h-6" />
      </button>
    </div>
  );
};
