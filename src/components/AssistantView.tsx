import React, { useEffect, useRef, useState } from 'react';
import { Loader2, Lock, Plus, Send, Trash2 } from 'lucide-react';
import { authFetch } from '../lib/firebase';
import { t, UI_TEXT } from '../i18n';
import type { ChatMessage, ConversationSummary, FarmData, Language } from '../types';
import { renderFormattedReply } from '../utils/formatChatReply';

interface AssistantViewProps {
  language: Language;
  farm: FarmData | null;
  userSignedIn: boolean;
  conversations: ConversationSummary[];
  initialConversationId: number | null;
  onConversationsChange: () => void;
  onClearInitialConversation: () => void;
  messages?: ChatMessage[];
  activeConversationId?: number | undefined;
  onMessagesChange?: React.Dispatch<React.SetStateAction<ChatMessage[]>>;
  onConversationIdChange?: (id: number | undefined) => void;
  onRequestSignIn?: () => void;
}

const STARTER_PROMPTS = {
  en: [
    'How should I prepare loamy soil before sowing wheat?',
    'What are natural ways to prevent aphids in mustard?',
    'Best irrigation schedule for paddy during flowering?',
    'How do I apply for a Soil Health Card?',
  ],
  hi: [
    'गेहूं बुवाई से पहले दोमट मिट्टी कैसे तैयार करें?',
    'सरसों में माहू (एफिड्स) से बचाव के प्राकृतिक उपाय क्या हैं?',
    'धान में फूल आते समय सिंचाई कब करनी चाहिए?',
    'मृदा स्वास्थ्य कार्ड (Soil Health Card) कैसे बनवाएं?',
  ],
};

export const AssistantView: React.FC<AssistantViewProps> = ({
  language,
  farm,
  userSignedIn,
  conversations,
  initialConversationId,
  onConversationsChange,
  onClearInitialConversation,
  messages: controlledMessages,
  activeConversationId: controlledConversationId,
  onMessagesChange,
  onConversationIdChange,
  onRequestSignIn,
}) => {
  const [localMessages, setLocalMessages] = useState<ChatMessage[]>([]);
  const [localConversationId, setLocalConversationId] = useState<number | undefined>(undefined);
  const messages = controlledMessages ?? localMessages;
  const setMessages = onMessagesChange ?? setLocalMessages;
  const activeConversationId =
    onConversationIdChange !== undefined ? controlledConversationId : localConversationId;
  const setActiveConversationId = onConversationIdChange ?? setLocalConversationId;

  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement>(null);

  const loadConversation = async (id: number) => {
    setError(null);
    setLoading(true);
    try {
      const resp = await authFetch(`/api/conversations/${id}`);
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.error || 'Failed to load conversation');
      }
      setActiveConversationId(id);
      setMessages(
        (data.messages || []).map((m: { role: 'user' | 'assistant'; content: string }) => ({
          role: m.role,
          content: m.content,
        })),
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load conversation.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialConversationId && userSignedIn) {
      void loadConversation(initialConversationId);
      onClearInitialConversation();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialConversationId, userSignedIn, onClearInitialConversation]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleNewChat = () => {
    setActiveConversationId(undefined);
    setMessages([]);
    setError(null);
  };

  const handleDeleteConversation = async (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      const resp = await authFetch(`/api/conversations/${id}`, { method: 'DELETE' });
      if (!resp.ok) {
        const data = await resp.json().catch(() => ({}));
        throw new Error(data.error || 'Delete failed');
      }
      if (activeConversationId === id) {
        handleNewChat();
      }
      onConversationsChange();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete chat.');
    }
  };

  const sendMessage = async (textOverride?: string) => {
    const promptText = (textOverride ?? input).trim();
    if (!promptText || loading) return;

    setError(null);
    setInput('');
    const nextHistory = [...messages];
    setMessages((prev) => [...prev, { role: 'user', content: promptText }]);
    setLoading(true);

    try {
      const resp = await authFetch('/api/ai/chat', {
        method: 'POST',
        body: JSON.stringify({
          message: promptText,
          language,
          conversationId: userSignedIn ? activeConversationId : undefined,
          history: nextHistory.slice(-12),
          pageContext: 'AI Farming Assistant full workspace page.',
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
        throw new Error(data.error || 'Failed to get AI response.');
      }
      setMessages((prev) => [...prev, { role: 'assistant', content: data.reply }]);
      if (userSignedIn && data.conversationId) {
        setActiveConversationId(data.conversationId);
        onConversationsChange();
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to reach the AI assistant right now. Please try again.',
      );
      setMessages((prev) => prev.slice(0, -1));
      setInput(promptText);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendMessage();
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Chat History Sidebar */}
      <div className="lg:col-span-3 bg-[#FFFFFF] rounded-2xl border border-[#102D1C]/10 p-4">
        <button
          type="button"
          onClick={handleNewChat}
          className="w-full flex items-center justify-center gap-2 py-2.5 px-4 text-sm font-semibold rounded-xl bg-[#102D1C] text-[#FFFFFF] hover:bg-[#183D27] transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{language === 'hi' ? 'नई बातचीत' : 'New Chat'}</span>
        </button>

        <div className="mt-4">
          <p className="text-xs font-semibold text-[#75563B] mb-2 px-1">
            {language === 'hi' ? 'सहेजा गया इतिहास' : 'Conversation History'}
          </p>
          {!userSignedIn ? (
            <div className="rounded-xl bg-[#F7F5ED]/80 border border-[#102D1C]/10 p-3 space-y-2.5">
              <p className="text-xs text-[#183D27]/80 leading-relaxed flex items-start gap-2">
                <Lock className="w-3.5 h-3.5 text-[#39834B] shrink-0 mt-0.5" />
                <span>
                  {language === 'hi'
                    ? 'अतिथि मोड में सामान्य सवाल पूछें। चैट इतिहास सहेजने के लिए साइन इन करें।'
                    : 'Ask general questions as a guest. Sign in to save and revisit your chats.'}
                </span>
              </p>
              {onRequestSignIn && (
                <button
                  type="button"
                  onClick={onRequestSignIn}
                  className="w-full py-2 px-3 rounded-lg bg-[#102D1C] text-[#FFFFFF] text-xs font-semibold hover:bg-[#183D27] transition-colors cursor-pointer"
                >
                  {t(UI_TEXT.common.signInGoogle, language)}
                </button>
              )}
            </div>
          ) : conversations.length === 0 ? (
            <p className="text-xs text-[#183D27]/70 px-1">
              {language === 'hi' ? 'अभी कोई पुरानी चैट नहीं।' : 'No saved chats yet.'}
            </p>
          ) : (
            <div className="space-y-1 max-h-[420px] overflow-y-auto">
              {conversations.map((conv) => (
                <div
                  key={conv.id}
                  className={`flex items-center justify-between gap-1 rounded-xl px-2.5 py-2 transition-colors ${
                    activeConversationId === conv.id ? 'bg-[#F7F5ED]' : 'hover:bg-[#F7F5ED]/70'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => void loadConversation(conv.id)}
                    className="min-w-0 flex-1 text-left cursor-pointer"
                  >
                    <p className="text-xs font-semibold text-[#102D1C] truncate">{conv.title}</p>
                    <p className="text-[11px] text-[#75563B] tabular-nums">
                      {new Date(conv.updatedAt).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                      })}
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={(e) => void handleDeleteConversation(conv.id, e)}
                    aria-label={`Delete conversation ${conv.title}`}
                    className="p-1.5 text-[#75563B] hover:text-red-700 rounded-lg cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Main Conversational Panel */}
      <div className="lg:col-span-9 bg-[#FFFFFF] rounded-2xl border border-[#102D1C]/10 flex flex-col min-h-[600px] max-h-[760px]">
        <div className="px-6 py-4 border-b border-[#102D1C]/10">
          <h2 className="text-base font-bold text-[#102D1C]">
            {language === 'hi' ? 'खेतसाथी AI सहायक' : 'KhetSaathi AI Assistant'}
          </h2>
          <p className="text-xs text-[#75563B] mt-0.5">{t(UI_TEXT.common.estimatedNote, language)}</p>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
          {messages.length === 0 ? (
            <div className="py-8 max-w-2xl">
              <h3 className="text-xl font-bold text-[#102D1C]">
                {language === 'hi'
                  ? 'खेतसाथी AI में आपका स्वागत है — आज खेती से जुड़ा क्या पूछना चाहते हैं?'
                  : 'Welcome to KhetSaathi AI — how can we help on your farm today?'}
              </h3>
              <p className="mt-2 text-sm text-[#183D27]/80">
                {language === 'hi'
                  ? 'हिंदी या अंग्रेजी में फसल, खाद, सिंचाई या कीट रोकथाम पर सवाल पूछें।'
                  : 'Ask in Hindi or English about crops, soil nutrients, irrigation timing, or seasonal pest prevention.'}
              </p>
              <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
                {STARTER_PROMPTS[language].map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => void sendMessage(prompt)}
                    className="p-3.5 rounded-xl border border-[#102D1C]/12 bg-[#F7F5ED]/60 text-left text-xs font-medium text-[#102D1C] hover:border-[#39834B] transition-colors cursor-pointer leading-relaxed"
                  >
                    {prompt}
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
                  className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                    m.role === 'user'
                      ? 'bg-[#102D1C] text-[#FFFFFF] whitespace-pre-wrap'
                      : 'bg-[#F7F5ED] text-[#102D1C] border border-[#102D1C]/8'
                  }`}
                >
                  {m.role === 'assistant' ? renderFormattedReply(m.content) : m.content}
                </div>
              </div>
            ))
          )}

          {loading && (
            <div className="flex justify-start">
              <div className="inline-flex items-center gap-2 rounded-2xl px-4 py-3 bg-[#F7F5ED] text-sm text-[#183D27]">
                <Loader2 className="w-4 h-4 animate-spin text-[#39834B]" />
                <span>
                  {language === 'hi' ? 'सहायक उत्तर तैयार कर रहा है…' : 'Preparing farming guidance…'}
                </span>
              </div>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-900"
            >
              {error}
            </div>
          )}
          <div ref={endRef} />
        </div>

        <form onSubmit={handleSubmit} className="p-4 border-t border-[#102D1C]/10 flex gap-3">
          <label htmlFor="ai-chat-input" className="sr-only">
            {language === 'hi' ? 'अपना सवाल लिखें' : 'Ask your farming question'}
          </label>
          <input
            id="ai-chat-input"
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={
              language === 'hi'
                ? 'उदाहरण: मेरी गेहूं की पत्तियां पीली पड़ रही हैं…'
                : 'Example: Why are my wheat leaves turning yellow?'
            }
            className="flex-1 px-4 py-3 rounded-xl border border-[#102D1C]/15 bg-[#F7F5ED]/40 text-sm text-[#102D1C] placeholder:text-[#75563B]/70 focus:outline-none focus:border-[#39834B]"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            aria-label={language === 'hi' ? 'सवाल भेजें' : 'Send question'}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#39834B] text-[#FFFFFF] text-sm font-semibold hover:bg-[#2f6f3e] disabled:opacity-50 transition-colors cursor-pointer shrink-0"
          >
            <Send className="w-4 h-4" />
            <span className="hidden sm:inline">{language === 'hi' ? 'भेजें' : 'Send'}</span>
          </button>
        </form>
      </div>
    </div>
  );
};
