import React, { useEffect, useRef, useState } from 'react';
import { BookOpen, FileText, Loader2, Send, ShieldAlert, Trash2 } from 'lucide-react';
import { NoticeStrip } from '../components/UIPrimitives';
import { askLegalAssistant } from '../services/apiClient';
import { redactForAuditLog } from '../services/securityUtils';
import type { ChatMessage, LegalDocument } from '../types';

const SUGGESTIONS_EN = [
  'What are the key financial obligations?',
  'Explain the lock-in period and notice rules',
  'What does Force Majeure mean?',
  'Does this contract mention stock options?',
];

const SUGGESTIONS_TE = [
  'ఈ ఒప్పందంలోని ముఖ్యమైన అద్దె మరియు జరిమానా వివరాలు ఏమిటి?',
  'లాక్-ఇన్ గడువు గురించి సరళమైన తెలుగులో చెప్పండి',
  'Indemnity అంటే ఏమిటి?',
];

export default function ChatbotPage({
  document,
  onLogEvent,
}: {
  document: LegalDocument | undefined;
  onLogEvent: (event: string, detail: string, severity?: 'Info' | 'Warning') => void;
}) {
  const [language, setLanguage] = useState<'en' | 'te'>('en');
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const createWelcome = (doc?: LegalDocument): ChatMessage => ({
    id: `welcome-${doc?.id || 'none'}`,
    role: 'assistant',
    groundingType: 'System Greeting',
    text: doc
      ? `Ask me anything about "${doc.title}" in simple English or Telugu. I separate verified document answers (with page and paragraph citations) from general legal concepts, and I will tell you clearly if the document lacks enough evidence.`
      : 'Select or upload a document first so I can answer grounded questions about its clauses.',
    citations: [],
    followUps: SUGGESTIONS_EN,
    timestamp: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
  });

  const [messages, setMessages] = useState<ChatMessage[]>(() => [createWelcome(document)]);

  useEffect(() => {
    setMessages([createWelcome(document)]);
  }, [document?.id]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, loading]);

  const sendMessage = async (overrideText?: string) => {
    const question = (overrideText ?? input).trim();
    if (!question || loading) return;

    const userMessage: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: question,
      timestamp: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const response = await askLegalAssistant({
        question,
        documentTitle: document?.title || '',
        rawText: document?.rawText || '',
        language,
      });

      if (response.groundingType === 'Blocked Input') {
        onLogEvent(
          'Prompt Injection Blocked',
          `Chatbot query blocked: ${redactForAuditLog(question)}`,
          'Warning'
        );
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          groundingType: response.groundingType,
          text: response.answer,
          citations: response.citations,
          followUps: response.followUps,
          sourceMode: response.sourceMode,
          timestamp: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to reach LegalEase Assistant.';
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          groundingType: 'Error',
          text: message,
          timestamp: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const renderGroundingHeader = (m: ChatMessage) => {
    if (!m.groundingType || m.groundingType === 'System Greeting') return null;

    const map: Record<string, { label: string; className: string; Icon: typeof FileText }> = {
      'Document-Grounded Answer': {
        label: 'Verified Document Answer',
        className: 'text-emerald-700',
        Icon: FileText,
      },
      'General Legal Knowledge': {
        label: 'General Legal Concept',
        className: 'text-[#123B60]',
        Icon: BookOpen,
      },
      'Insufficient Document Evidence': {
        label: 'Insufficient Evidence in Document',
        className: 'text-amber-700',
        Icon: ShieldAlert,
      },
      'Blocked Input': {
        label: 'Blocked by Safety Filter',
        className: 'text-rose-700',
        Icon: ShieldAlert,
      },
      Error: {
        label: 'Request Error',
        className: 'text-rose-700',
        Icon: ShieldAlert,
      },
    };

    const meta = map[m.groundingType];
    if (!meta) return null;
    const Icon = meta.Icon;

    return (
      <div className="mb-2 flex flex-wrap items-center gap-2 text-xs">
        <span className={`inline-flex items-center gap-1.5 font-semibold ${meta.className}`}>
          <Icon className="h-3.5 w-3.5" aria-hidden="true" />
          {meta.label}
        </span>
        {m.sourceMode && (
          <>
            <span className="text-slate-300" aria-hidden="true">·</span>
            <span className="text-slate-400">{m.sourceMode}</span>
          </>
        )}
      </div>
    );
  };

  return (
    <div className="flex h-[calc(100vh-116px)] min-h-[540px] flex-col gap-4">
      <NoticeStrip
        title={`LegalEase Assistant · ${document?.title || 'No Document'}`}
        message="Answers distinguish verified document passages from general legal concepts and never replace a licensed lawyer."
      />

      <div className="flex flex-1 flex-col overflow-hidden rounded-xl border border-slate-200/90 bg-white">
        {/* Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-3">
          <div className="flex items-center gap-1 rounded-lg bg-[#F4F7FB] p-1">
            <button
              onClick={() => setLanguage('en')}
              className={`rounded-md px-3 py-1 text-xs font-medium whitespace-nowrap transition-colors ${
                language === 'en' ? 'bg-white text-[#0B1730] shadow-xs' : 'text-slate-600'
              }`}
            >
              Simple English
            </button>
            <button
              onClick={() => setLanguage('te')}
              className={`rounded-md px-3 py-1 text-xs font-medium whitespace-nowrap transition-colors ${
                language === 'te' ? 'bg-white text-[#0B1730] shadow-xs' : 'text-slate-600'
              }`}
            >
              తెలుగు (Telugu)
            </button>
          </div>

          <button
            onClick={() => setMessages([createWelcome(document)])}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-rose-700"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Clear History</span>
          </button>
        </div>

        {/* Message List */}
        <div ref={scrollRef} className="flex-1 space-y-5 overflow-y-auto px-5 py-5">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-2xl rounded-xl px-4 py-3.5 text-sm leading-relaxed ${
                  m.role === 'user'
                    ? 'bg-[#0B1730] text-white'
                    : 'border border-slate-200 bg-[#F4F7FB] text-[#0B1730]'
                }`}
              >
                {m.role === 'assistant' && renderGroundingHeader(m)}
                <p className="whitespace-pre-wrap">{m.text}</p>

                {m.citations && m.citations.length > 0 && (
                  <p className="mt-2.5 border-t border-slate-200/80 pt-2 font-mono text-[11px] text-slate-500">
                    Sources: {m.citations.join(' · ')}
                  </p>
                )}

                {m.followUps && m.followUps.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {m.followUps.map((f) => (
                      <button
                        key={f}
                        onClick={() => void sendMessage(f)}
                        className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-left text-xs font-medium text-[#123B60] transition-colors hover:border-[#28C4D8]"
                      >
                        {f}
                      </button>
                    ))}
                  </div>
                )}

                <span
                  className={`mt-2 block font-mono text-[10px] tabular-nums ${
                    m.role === 'user' ? 'text-slate-400' : 'text-slate-400'
                  }`}
                >
                  {m.timestamp}
                </span>
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <Loader2 className="h-4 w-4 animate-spin text-[#1A9FB0]" aria-hidden="true" />
              <span>Retrieving matching passages and preparing grounded response…</span>
            </div>
          )}
        </div>

        {/* Starter bar when language toggles to Telugu */}
        {language === 'te' && messages.length <= 1 && (
          <div className="flex flex-wrap gap-2 border-t border-slate-100 bg-[#F4F7FB]/50 px-5 py-2.5">
            {SUGGESTIONS_TE.map((prompt) => (
              <button
                key={prompt}
                onClick={() => void sendMessage(prompt)}
                className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-[#123B60] hover:border-[#28C4D8]"
              >
                {prompt}
              </button>
            ))}
          </div>
        )}

        {/* Input */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void sendMessage();
          }}
          className="flex items-center gap-3 border-t border-slate-200 p-4"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={
              language === 'en'
                ? 'Ask about clauses, penalties, dates, or legal terms…'
                : 'ఒప్పందంలోని నిబంధనలు లేదా జరిమానాల గురించి అడగండి…'
            }
            className="flex-1 rounded-lg border border-slate-200 bg-[#F4F7FB] px-4 py-2.5 text-sm text-[#0B1730] placeholder:text-slate-400 outline-none focus:border-[#123B60] focus:bg-white"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="inline-flex items-center gap-2 rounded-lg bg-[#0B1730] px-5 py-2.5 text-sm font-semibold text-white whitespace-nowrap transition-colors hover:bg-[#123B60] disabled:opacity-45"
          >
            <Send className="h-4 w-4 text-[#28C4D8]" aria-hidden="true" />
            <span>Send</span>
          </button>
        </form>
      </div>
    </div>
  );
}
