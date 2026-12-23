import React, { useState } from 'react';
import { AlertTriangle, ArrowLeftRight, Check, Copy, Languages, Loader2, Trash2 } from 'lucide-react';
import { NoticeStrip } from '../components/UIPrimitives';
import { TELUGU_LEGAL_GLOSSARY } from '../data/sampleDocuments';
import { translateLegalClause } from '../services/apiClient';
import type { TranslationResult } from '../types';

const SAMPLES = [
  {
    label: 'Deposit & Notice Clause',
    direction: 'en-to-te' as const,
    text: 'The Lessee shall pay a refundable security deposit of ₹84,000. Either party may terminate the agreement after the lock-in period with 60 days prior written notice, subject to reasonable deductions for damages beyond ordinary wear and tear.',
  },
  {
    label: 'Late Penalty & Jurisdiction',
    direction: 'en-to-te' as const,
    text: 'Any delay in monthly rent beyond 5 days attracts liquidated damages of ₹500 per day. All disputes arising from this agreement fall under the exclusive jurisdiction of courts at Hyderabad.',
  },
  {
    label: 'Telugu Lease Clause',
    direction: 'te-to-en' as const,
    text: 'అద్దెదారు ప్రతి నెల 5వ తేదీలోపు ₹28,000 అద్దె చెల్లించాలి. ఆలస్యమైతే రోజుకు ₹500 జరిమానా వర్తిస్తుంది మరియు ఒప్పందాన్ని రద్దు చేయడానికి 60 రోజుల ముందస్తు నోటీసు ఇవ్వాలి.',
  },
];

export default function TranslatorPage() {
  const [direction, setDirection] = useState<'en-to-te' | 'te-to-en'>('en-to-te');
  const [sourceText, setSourceText] = useState(SAMPLES[0].text);
  const [result, setResult] = useState<TranslationResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  const handleTranslate = async () => {
    if (!sourceText.trim() || loading) return;
    setError('');
    setLoading(true);
    try {
      const data = await translateLegalClause({ text: sourceText, direction });
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Translation failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!result?.translatedText) return;
    try {
      await navigator.clipboard.writeText(result.translatedText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setError('Clipboard access is unavailable in this browser context.');
    }
  };

  return (
    <div className="space-y-6">
      <NoticeStrip
        title="Bidirectional Legal Translator"
        message="Translates English and Telugu clauses while preserving exact legal numbers and obligations. Ambiguous legal wording is flagged instead of guessed."
      />

      {/* Direction Controls & Samples */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200/90 bg-white px-5 py-4">
        <div className="flex items-center gap-3">
          <span className="font-display text-sm font-bold text-[#0B1730] whitespace-nowrap">
            {direction === 'en-to-te' ? 'English → తెలుగు' : 'తెలుగు → English'}
          </span>
          <button
            onClick={() => {
              setDirection((d) => (d === 'en-to-te' ? 'te-to-en' : 'en-to-te'));
              setResult(null);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-[#F4F7FB] px-3 py-1.5 text-xs font-semibold text-[#123B60] whitespace-nowrap hover:border-[#123B60]"
          >
            <ArrowLeftRight className="h-3.5 w-3.5 text-[#1A9FB0]" aria-hidden="true" />
            Swap Languages
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-slate-400">Load sample:</span>
          {SAMPLES.map((sample) => (
            <button
              key={sample.label}
              onClick={() => {
                setDirection(sample.direction);
                setSourceText(sample.text);
                setResult(null);
                setError('');
              }}
              className="rounded-md bg-[#F4F7FB] px-2.5 py-1 text-xs font-medium text-[#123B60] whitespace-nowrap hover:bg-slate-200/70"
            >
              {sample.label}
            </button>
          ))}
        </div>
      </div>

      {error && <NoticeStrip variant="error" title="Translation Error" message={error} />}

      {/* Side-by-Side Translation Workspace */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="flex flex-col rounded-xl border border-slate-200/90 bg-white p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-sm font-semibold text-[#0B1730]">
              Source Text ({direction === 'en-to-te' ? 'English' : 'తెలుగు'})
            </h2>
            <button
              onClick={() => {
                setSourceText('');
                setResult(null);
                setError('');
              }}
              className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-rose-700"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              Clear
            </button>
          </div>

          <textarea
            rows={7}
            value={sourceText}
            onChange={(e) => setSourceText(e.target.value)}
            placeholder="Paste a legal clause in English or Telugu…"
            className="mt-3 w-full flex-1 resize-none rounded-lg border border-slate-200 bg-[#F4F7FB] p-4 text-sm leading-relaxed text-[#0B1730] placeholder:text-slate-400 outline-none focus:border-[#123B60] focus:bg-white"
          />

          <button
            onClick={() => void handleTranslate()}
            disabled={loading || !sourceText.trim()}
            className="mt-4 inline-flex items-center justify-center gap-2 rounded-lg bg-[#0B1730] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#123B60] disabled:opacity-45"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin text-[#28C4D8]" aria-hidden="true" />
            ) : (
              <Languages className="h-4 w-4 text-[#28C4D8]" aria-hidden="true" />
            )}
            <span>{loading ? 'Translating…' : 'Translate & Simplify'}</span>
          </button>
        </div>

        <div className="flex flex-col rounded-xl border border-slate-200/90 bg-white p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-sm font-semibold text-[#0B1730]">
              Translation ({direction === 'en-to-te' ? 'తెలుగు' : 'English'})
            </h2>
            <button
              onClick={() => void handleCopy()}
              disabled={!result}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#123B60] hover:text-[#1A9FB0] disabled:opacity-35"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>

          <div className="mt-3 flex-1 rounded-lg bg-[#F4F7FB] p-4 text-sm leading-relaxed text-[#0B1730]">
            {result ? (
              <>
                <p className="whitespace-pre-wrap">{result.translatedText}</p>
                {result.simpleInterpretation && (
                  <div className="mt-4 border-t border-slate-200 pt-3">
                    <p className="text-xs font-semibold text-[#123B60]">Simple-Language Meaning</p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">
                      {result.simpleInterpretation}
                    </p>
                  </div>
                )}
              </>
            ) : (
              <p className="text-xs text-slate-400">
                Click “Translate &amp; Simplify” to generate the translated clause and plain-language explanation.
              </p>
            )}
          </div>

          {result && result.ambiguousTerms.length > 0 && (
            <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50/70 p-3.5 text-xs text-amber-950">
              <p className="flex items-center gap-1.5 font-semibold">
                <AlertTriangle className="h-3.5 w-3.5 text-amber-600" aria-hidden="true" />
                Ambiguous Terms Requiring Clarification
              </p>
              <ul className="mt-1.5 space-y-1">
                {result.ambiguousTerms.map((item, idx) => (
                  <li key={idx}>
                    <strong>“{item.term}”</strong> — {item.warning}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      {/* Terminology Glossary */}
      <section className="rounded-xl border border-slate-200/90 bg-white p-6">
        <h3 className="font-display text-base font-semibold text-[#0B1730]">
          Common Legal Terms Reference
        </h3>
        <div className="mt-4 grid gap-x-8 gap-y-5 md:grid-cols-2 lg:grid-cols-3">
          {TELUGU_LEGAL_GLOSSARY.map((term) => (
            <div key={term.en} className="border-t border-slate-100 pt-4">
              <p className="text-sm font-bold text-[#0B1730]">{term.en}</p>
              <p className="mt-0.5 text-xs font-semibold text-[#1A9FB0]">{term.te}</p>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">{term.explanation}</p>
              <p className="mt-1.5 text-[11px] text-amber-700">{term.ambiguousNote}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
