import React, { useEffect, useRef, useState } from 'react';
import { FundamentalsIcon } from '@shared/components/FundamentalsIcon';
import { trackClarityEvent } from '@shared/utils/clarity';
import { useApp } from '../context/AppContext';
import { getBrandConfig } from '@shared/config/brand';

interface ChatMessage {
  id: string;
  sender: 'avi' | 'user';
  text: string;
  time: string;
  action?: {
    label: string;
    destination: string;
    vertical?: 'Vuelos' | 'Paquetes';
  };
}

const QUICK_PROMPTS = [
  'Vuelos a Medellín',
  'Quiero viajar a Punta Cana',
  'Opciones de paquetes a Cartagena',
] as const;

const getCurrentTimeLabel = (): string => {
  const now = new Date();
  return now.toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit', hour12: false });
};

export const AviChatWidget: React.FC = () => {
  const { currentRoute, performSearch } = useApp();
  const brand = getBrandConfig(currentRoute);
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    {
      id: 'welcome',
      sender: 'avi',
      text: brand.assistantWelcome,
      time: getCurrentTimeLabel(),
    },
  ]);

  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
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

  return (
    <div ref={rootRef} className="relative flex flex-col items-end">
      {open && (
        <div
          role="dialog"
          aria-label={brand.assistantTitle}
          className="absolute bottom-[calc(100%+0.625rem)] right-0 z-50 w-[min(22rem,calc(100vw-2rem))] rounded-2xl bg-[var(--ds-white)] border border-[var(--ds-gray-200)] shadow-[var(--ds-shadow-lg)] overflow-hidden animate-scale-in"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 bg-[var(--ds-secondary)] text-[var(--ds-white)]">
            <div className="flex items-center gap-2.5 min-w-0">
              <span
                aria-hidden="true"
                className="w-8 h-8 rounded-full bg-[var(--ds-primary)] text-[var(--ds-white)] flex items-center justify-center shrink-0 text-xs font-extrabold"
              >
                {brand.assistantShortName}
              </span>
              <div className="min-w-0">
                <p className="text-sm font-bold leading-tight truncate">{brand.assistantTitle}</p>
                <p className="text-[11px] text-white/80 leading-tight">{brand.assistantTagline}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label={`Cerrar chat de ${brand.assistantShortName}`}
              className="w-9 h-9 rounded-full hover:bg-white/10 flex items-center justify-center text-[var(--ds-white)] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-white"
            >
              <FundamentalsIcon name="close" className="w-4 h-4" />
            </button>
          </div>

          {/* Messages */}
          <div
            ref={listRef}
            className="p-3.5 space-y-3 max-h-72 overflow-y-auto bg-[var(--ds-surface)]"
          >
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                    msg.sender === 'user'
                      ? 'bg-[var(--ds-primary)] text-[var(--ds-white)] rounded-br-xs'
                      : 'bg-[var(--ds-white)] text-[var(--ds-secondary)] border border-[var(--ds-gray-200)] rounded-bl-xs'
                  }`}
                >
                  {msg.text}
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
                      className="mt-2.5 w-full flex items-center justify-center gap-1.5 px-3 min-h-[2.25rem] rounded-xl bg-[var(--ds-action)] hover:bg-[var(--ds-action-hover)] text-[var(--ds-white)] text-[11px] font-bold transition-colors cursor-pointer"
                    >
                      <FundamentalsIcon name="search" className="w-3.5 h-3.5 shrink-0" />
                      <span>{msg.action.label}</span>
                    </button>
                  )}
                </div>
                <span className="mt-1 px-1 text-[10px] text-[var(--ds-gray-700)] avia-tabular">
                  {msg.time}
                </span>
              </div>
            ))}

            {messages.length <= 1 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {QUICK_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => handleSend(prompt)}
                    className="px-2.5 py-1.5 rounded-full bg-[var(--ds-white)] border border-[var(--ds-primary)]/30 text-[11px] font-semibold text-[var(--ds-primary)] hover:bg-[var(--ds-primary-25)] transition-colors cursor-pointer"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="p-2.5 bg-[var(--ds-white)] border-t border-[var(--ds-gray-200)] space-y-1.5"
          >
            <div className="flex items-center gap-2">
              <input
                ref={inputRef}
                type="text"
                maxLength={300}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Escribe un mensaje..."
                aria-label={`Escribe un mensaje para ${brand.assistantShortName}`}
                className="flex-1 min-w-0 h-10 px-3 rounded-xl border border-[var(--ds-gray-200)] bg-[var(--ds-surface)] text-xs text-[var(--ds-secondary)] placeholder:text-[var(--ds-gray-700)] focus:outline-none focus:border-[var(--ds-primary)]"
              />
              <button
                type="submit"
                disabled={!input.trim()}
                aria-label="Enviar mensaje"
                className="w-10 h-10 rounded-xl bg-[var(--ds-primary)] text-[var(--ds-white)] flex items-center justify-center shrink-0 hover:bg-[var(--ds-primary)]/90 disabled:opacity-45 transition-colors cursor-pointer disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-[var(--ds-primary)] focus-visible:outline-offset-2"
              >
                <FundamentalsIcon name="send" className="w-4 h-4" />
              </button>
            </div>
            <div className="flex items-center justify-between px-0.5 text-[10px] text-[var(--ds-gray-700)]">
              <span>{brand.assistantDisclaimer}</span>
              <span className="avia-tabular shrink-0 ml-2">{input.length}/300</span>
            </div>
          </form>
        </div>
      )}

      {/* Botón flotante asistente */}
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label={`Abrir chat con ${brand.assistantShortName}`}
        onClick={() => {
          setOpen((prev) => !prev);
          trackClarityEvent('home_avi_chat_toggle');
        }}
        className="flex items-center gap-2 bg-[var(--ds-secondary)] text-[var(--ds-white)] border border-[var(--ds-secondary)] shadow-md hover:shadow-lg rounded-full p-1.5 tablet:pl-2 tablet:pr-4 min-h-[2.75rem] text-xs font-bold transition-all cursor-pointer active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-[var(--ds-primary)] focus-visible:outline-offset-2"
      >
        <span
          aria-hidden="true"
          className="w-8 h-8 rounded-full bg-[var(--ds-primary)] text-[var(--ds-white)] flex items-center justify-center shrink-0 text-[11px] font-extrabold"
        >
          {brand.assistantShortName}
        </span>
        <span className="hidden tablet:inline">Chatea con {brand.assistantShortName}</span>
      </button>
    </div>
  );
};
