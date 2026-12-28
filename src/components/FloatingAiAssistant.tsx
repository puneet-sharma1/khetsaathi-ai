import React, { useEffect, useRef, useState } from 'react';
import { Loader2, Send, Trash2, X } from 'lucide-react';
import { authFetch } from '../lib/firebase';
import { t, UI_TEXT } from '../i18n';
import type { ChatMessage, FarmData, Language } from '../types';
import { renderFormattedReply } from '../utils/formatChatReply';
import { KhetSaathiMark } from './BrandMark';

interface FloatingAiAssistantProps {
  open: boolean;
  onToggle: () => void;
  onClose: () => void;
  language: Language;
  userSignedIn: boolean;
  farm: FarmData | null;
  pageLabel: string;
  pageContext: string;
  messages: ChatMessage[];
  conversationId: number | undefined;
  onMessagesChange: React.Dispatch<React.SetStateAction<ChatMessage[]>>;
  onConversationIdChange: (id: number | undefined) => void;
  onConversationsUpdated: () => void;
  onRequestSignIn: () => void;
}

// Uses shared KhetSaathiMark emblem (two-leaf sprout + subtle AI sparkle).

const QUICK_QUESTIONS = {
  en: [
    'When is the first irrigation for wheat?',
    'How can I improve soil fertility?',
    'What should I check if leaves turn yellow?',
  ],
  hi: [
    'गेहूं में पहली सिंचाई कब करें?',
    'मिट्टी की उपजाऊ शक्ति कैसे बढ़ाएं?',
    'पत्ते पीले होने पर पहले क्या जांचें?',
  ],
};

export const FloatingAiAssistant: React.FC<FloatingAiAssistantProps> = ({
  open,
  onToggle,
  onClose,
  language,
  userSignedIn,
  farm,
  pageLabel,
  pageContext,
  messages,
  conversationId,
  onMessagesChange,
  onConversationIdChange,
  onConversationsUpdated,
  onRequestSignIn,
}) => {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 60);
    }
  }, [open]);

  useEffect(() => {
    if (open) {
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, loading, open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const sendMessage = async (textOverride?: string) => {
    const promptText = (textOverride ?? input).trim();
    if (!promptText || loading) return;

    setError(null);
    setInput('');
    const priorHistory = [...messages];
    onMessagesChange((prev) => [...prev, { role: 'user', content: promptText }]);
    setLoading(true);

    try {
      const resp = await authFetch('/api/ai/chat', {
        method: 'POST',
        body: JSON.stringify({
          message: promptText,
          language,
          conversationId: userSignedIn ? conversationId : undefined,
          history: priorHistory.slice(-10),
          pageContext,
          farmContext:
            userSignedIn && farm
              ? {
                  state: farm.state,
                  district: farm.district,
                  landAreaAcres: farm.landAreaAcres,
                  soilType: farm.soilType,
                  irrigationMethod: farm.irrigationMethod,
                  waterAvailability: farm.waterAvailability,
                  primaryCrops: farm.primaryCrops,
                }
              : undefined,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.error || 'Could not reach KhetSaathi AI.');
      }
      onMessagesChange((prev) => [...prev, { role: 'assistant', content: data.reply }]);
      if (userSignedIn && data.conversationId) {
        onConversationIdChange(data.conversationId);
        onConversationsUpdated();
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : language === 'hi'
            ? 'अभी खेतसाथी AI से संपर्क नहीं हो पा रहा है। कृपया पुनः प्रयास करें।'
            : 'Unable to reach KhetSaathi AI right now. Please try again.',
      );
      onMessagesChange((prev) => prev.slice(0, -1));
      setInput(promptText);
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    onMessagesChange([]);
    onConversationIdChange(undefined);
    setError(null);
  };

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-3 pointer-events-none">
      {/* Compact Floating Chat Panel */}
      {open && (
        <section
          role="dialog"
          aria-label="Ask KhetSaathi AI"
          className="pointer-events-auto w-[370px] max-w-[calc(100vw-2rem)] h-[500px] max-h-[calc(100vh-6.5rem)] bg-[#FFFFFF] rounded-2xl border border-[#102D1C]/15 shadow-[0_18px_48px_rgba(16,45,28,0.22)] flex flex-col overflow-hidden"
        >
          {/* Header */}
          <div className="px-4 py-3 bg-[#102D1C] text-[#FFFFFF] flex items-center justify-between gap-2 shrink-0">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold tracking-tight truncate">
                  {language === 'hi' ? 'खेतसाथी AI' : 'KhetSaathi AI'}
                </span>
                <span className="text-[10px] text-[#A8C5A2] truncate">
                  · {pageLabel}
                </span>
              </div>
              <p className="text-[11px] text-[#A8C5A2] truncate">
                {userSignedIn
                  ? language === 'hi'
                    ? 'चैट आपके खाते में सहेजी जा रही है'
                    : 'Signed in · chats saved'
                  : language === 'hi'
                    ? 'अतिथि मोड · सामान्य कृषि सवाल पूछें'
                    : 'Guest mode · ask general farming questions'}
              </p>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              {messages.length > 0 && (
                <button
                  type="button"
                  onClick={handleClear}
                  title={language === 'hi' ? 'नई चैट' : 'Clear chat'}
                  aria-label={language === 'hi' ? 'नई चैट' : 'Clear chat'}
                  className="p-1.5 rounded-lg text-[#A8C5A2] hover:text-[#FFFFFF] hover:bg-[#183D27] transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                aria-label="Close KhetSaathi AI assistant"
                className="p-1.5 rounded-lg text-[#A8C5A2] hover:text-[#FFFFFF] hover:bg-[#183D27] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-4 py-3.5 space-y-3 bg-[#F7F5ED]/45">
            {messages.length === 0 ? (
              <div className="space-y-3 pt-1">
                <p className="text-xs text-[#183D27]/85 leading-relaxed">
                  {language === 'hi'
                    ? 'हिंदी या अंग्रेजी में फसल, मिट्टी, सिंचाई या मंडी से जुड़ा कोई भी सवाल पूछें।'
                    : 'Ask concise, practical questions about crops, soil health, irrigation, or diseases in Hindi or English.'}
                </p>
                <div className="space-y-2">
                  {QUICK_QUESTIONS[language].map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => void sendMessage(q)}
                      className="w-full text-left px-3 py-2 rounded-xl bg-[#FFFFFF] border border-[#102D1C]/10 text-xs font-medium text-[#102D1C] hover:border-[#39834B] transition-colors cursor-pointer"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((m, idx) => (
                <div
                  key={idx}
                  className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                      m.role === 'user'
                        ? 'bg-[#102D1C] text-[#FFFFFF] whitespace-pre-wrap'
                        : 'bg-[#FFFFFF] text-[#102D1C] border border-[#102D1C]/10'
                    }`}
                  >
                    {m.role === 'assistant' ? renderFormattedReply(m.content) : m.content}
                  </div>
                </div>
              ))
            )}

            {loading && (
              <div className="flex justify-start">
                <div className="inline-flex items-center gap-2 rounded-2xl px-3.5 py-2 bg-[#FFFFFF] border border-[#102D1C]/10 text-xs text-[#183D27]">
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-[#39834B]" />
                  <span>
                    {language === 'hi' ? 'सोच रहा है…' : 'Thinking…'}
                  </span>
                </div>
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="rounded-xl bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-900"
              >
                {error}
              </div>
            )}
            <div ref={endRef} />
          </div>

          {/* Guest save hint */}
          {!userSignedIn && (
            <div className="px-4 py-1.5 bg-[#F7F5ED] border-t border-[#102D1C]/8 flex items-center justify-between gap-2 text-[11px] text-[#75563B] shrink-0">
              <span className="truncate">
                {language === 'hi' ? 'चैट सहेजने के लिए लॉगिन करें।' : 'Sign in to save chat history.'}
              </span>
              <button
                type="button"
                onClick={onRequestSignIn}
                className="font-semibold text-[#102D1C] hover:text-[#39834B] whitespace-nowrap shrink-0 cursor-pointer"
              >
                {t(UI_TEXT.common.signInGoogle, language)}
              </button>
            </div>
          )}

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendMessage();
            }}
            className="p-3 bg-[#FFFFFF] border-t border-[#102D1C]/10 flex items-center gap-2 shrink-0"
          >
            <label htmlFor="floating-ai-input" className="sr-only">
              Ask KhetSaathi AI
            </label>
            <input
              ref={inputRef}
              id="floating-ai-input"
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                language === 'hi' ? 'अपना सवाल पूछें…' : 'Ask a farming question…'
              }
              className="flex-1 px-3 py-2 rounded-xl border border-[#102D1C]/15 bg-[#F7F5ED]/40 text-xs text-[#102D1C] placeholder:text-[#75563B]/75 focus:outline-none focus:border-[#39834B]"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Send message to KhetSaathi AI"
              className="w-9 h-9 rounded-xl bg-[#39834B] text-[#FFFFFF] hover:bg-[#2f6f3e] disabled:opacity-45 flex items-center justify-center transition-colors cursor-pointer shrink-0"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </section>
      )}

      {/* Floating 48px Circular Sprout AI Trigger with Hover Tooltip */}
      <div className="pointer-events-auto relative group flex items-center">
        {!open && (
          <span
            role="tooltip"
            className="hidden sm:block absolute right-14 px-2.5 py-1.5 rounded-lg bg-[#102D1C] text-[#FFFFFF] text-[11px] font-medium whitespace-nowrap shadow-md opacity-0 translate-x-1 pointer-events-none group-hover:opacity-100 group-hover:translate-x-0 group-focus-within:opacity-100 transition-all duration-150"
          >
            Ask KhetSaathi AI
          </span>
        )}
        <button
          type="button"
          onClick={onToggle}
          title="Ask KhetSaathi AI"
          aria-label="Ask KhetSaathi AI"
          aria-expanded={open}
          className="w-12 h-12 rounded-full bg-[#102D1C] text-[#FFFFFF] border border-[#A8C5A2]/45 shadow-[0_6px_20px_rgba(16,45,28,0.34)] hover:bg-[#183D27] hover:scale-105 hover:shadow-[0_8px_28px_rgba(57,131,75,0.48)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#39834B] focus-visible:ring-offset-2 transition-all duration-200 flex items-center justify-center cursor-pointer"
        >
          {open ? (
            <X className="w-5 h-5 text-[#FFFFFF]" />
          ) : (
            <KhetSaathiMark className="w-7 h-7 transition-transform duration-200 group-hover:scale-105" />
          )}
        </button>
      </div>
    </div>
  );
};
