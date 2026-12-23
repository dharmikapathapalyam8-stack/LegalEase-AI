import React, { useMemo, useState } from 'react';
import { Calendar, DollarSign, GitCompare, Loader2, MinusCircle, PlusCircle, Sparkles } from 'lucide-react';
import { NoticeStrip } from '../components/UIPrimitives';
import { compareDocumentsSemantic } from '../services/apiClient';
import { computeLineDiff } from '../services/documentDiff';
import type { ComparisonAnalysis, LegalDocument } from '../types';

export default function ComparisonPage({ documents }: { documents: LegalDocument[] }) {
  const [docAId, setDocAId] = useState(documents[0]?.id || '');
  const [docBId, setDocBId] = useState(documents[1]?.id || documents[0]?.id || '');
  const [semanticResult, setSemanticResult] = useState<Omit<ComparisonAnalysis, 'similarityScore'> | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const docA = documents.find((d) => d.id === docAId);
  const docB = documents.find((d) => d.id === docBId);

  const lineDiff = useMemo(() => computeLineDiff(docA, docB), [docA, docB]);

  const runSemanticComparison = async () => {
    if (!docA || !docB || loading) return;
    setError('');
    setLoading(true);
    try {
      const result = await compareDocumentsSemantic({
        docATitle: docA.title,
        docAText: docA.rawText,
        docBTitle: docB.title,
        docBText: docB.rawText,
      });
      setSemanticResult(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to generate semantic comparison.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <NoticeStrip
        title="Side-by-Side Document Comparison"
        message="Instant line-level comparison runs directly in the browser. Run Semantic AI Summary to group meaningful obligation, financial, and risk shifts between versions."
      />

      {/* Selectors */}
      <div className="grid gap-4 rounded-xl border border-slate-200/90 bg-white p-5 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-4">
          <label htmlFor="doc-a-select" className="block text-xs font-semibold text-slate-500">
            Version A (Original)
          </label>
          <select
            id="doc-a-select"
            value={docAId}
            onChange={(e) => {
              setDocAId(e.target.value);
              setSemanticResult(null);
            }}
            className="mt-1.5 w-full rounded-lg border border-slate-200 bg-[#F4F7FB] px-3 py-2 text-xs font-semibold text-[#0B1730] outline-none focus:border-[#123B60]"
          >
            {documents.map((d) => (
              <option key={d.id} value={d.id}>
                {d.title}
              </option>
            ))}
          </select>
        </div>

        <div className="lg:col-span-4">
          <label htmlFor="doc-b-select" className="block text-xs font-semibold text-slate-500">
            Version B (Revised)
          </label>
          <select
            id="doc-b-select"
            value={docBId}
            onChange={(e) => {
              setDocBId(e.target.value);
              setSemanticResult(null);
            }}
            className="mt-1.5 w-full rounded-lg border border-slate-200 bg-[#F4F7FB] px-3 py-2 text-xs font-semibold text-[#0B1730] outline-none focus:border-[#123B60]"
          >
            {documents.map((d) => (
              <option key={d.id} value={d.id}>
                {d.title}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center justify-between gap-3 lg:col-span-4">
          <div>
            <p className="text-[11px] text-slate-500">Text Similarity</p>
            <p className="font-mono text-xl font-bold text-[#0B1730] tabular-nums">
              {lineDiff.similarityScore}%
            </p>
          </div>
          <button
            onClick={() => void runSemanticComparison()}
            disabled={loading || !docA || !docB}
            className="inline-flex items-center gap-2 rounded-lg bg-[#0B1730] px-4 py-2.5 text-xs font-semibold text-white whitespace-nowrap transition-colors hover:bg-[#123B60] disabled:opacity-45"
          >
            {loading ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin text-[#28C4D8]" aria-hidden="true" />
            ) : (
              <Sparkles className="h-3.5 w-3.5 text-[#28C4D8]" aria-hidden="true" />
            )}
            <span>{loading ? 'Comparing…' : 'AI Diff Summary'}</span>
          </button>
        </div>
      </div>

      {error && <NoticeStrip variant="error" title="Comparison Error" message={error} />}

      {/* Semantic Summary */}
      {semanticResult && (
        <section className="space-y-4 rounded-xl border border-slate-200/90 bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 font-display text-base font-semibold text-[#0B1730]">
              <GitCompare className="h-4 w-4 text-[#1A9FB0]" aria-hidden="true" />
              Semantic Comparison Summary
            </h2>
            <span className="text-xs font-medium text-[#123B60]">{semanticResult.riskDelta}</span>
          </div>
          <p className="text-sm leading-relaxed text-slate-700">{semanticResult.summary}</p>

          {semanticResult.modifiedClauses.length > 0 && (
            <div className="mt-4 overflow-x-auto border-t border-slate-100 pt-4">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="pb-2 pr-4 font-semibold">Clause Topic</th>
                    <th className="pb-2 pr-4 font-semibold">Before (Version A)</th>
                    <th className="pb-2 pr-4 font-semibold">After (Version B)</th>
                    <th className="pb-2 font-semibold">Impact</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {semanticResult.modifiedClauses.map((m, idx) => (
                    <tr key={idx}>
                      <td className="py-3 pr-4 font-semibold text-[#0B1730]">{m.topic}</td>
                      <td className="py-3 pr-4 text-slate-600">{m.before}</td>
                      <td className="py-3 pr-4 text-[#0B1730]">{m.after}</td>
                      <td className="py-3 text-[#123B60]">{m.impact}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {semanticResult.obligationChanges.length > 0 && (
            <div className="border-t border-slate-100 pt-4">
              <h3 className="text-xs font-semibold text-[#0B1730]">Changed Obligations</h3>
              <ul className="mt-2 space-y-1.5 text-xs text-slate-600">
                {semanticResult.obligationChanges.map((item, i) => (
                  <li key={i}>• {item}</li>
                ))}
              </ul>
            </div>
          )}
        </section>
      )}

      {/* Financial & Date Changes */}
      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-xl border border-slate-200/90 bg-white p-6">
          <h3 className="flex items-center gap-2 font-display text-sm font-semibold text-[#0B1730]">
            <DollarSign className="h-4 w-4 text-[#1A9FB0]" aria-hidden="true" />
            Financial Changes ({semanticResult ? semanticResult.financialChanges.length : lineDiff.financialChanges.length})
          </h3>
          <ul className="mt-3 divide-y divide-slate-100 text-xs text-slate-700">
            {(semanticResult ? semanticResult.financialChanges : lineDiff.financialChanges).length === 0 ? (
              <li className="py-2 text-slate-400">No financial line changes detected.</li>
            ) : (
              (semanticResult ? semanticResult.financialChanges : lineDiff.financialChanges).map(
                (item, i) => (
                  <li key={i} className="py-2.5 leading-relaxed">
                    {item}
                  </li>
                )
              )
            )}
          </ul>
        </div>

        <div className="rounded-xl border border-slate-200/90 bg-white p-6">
          <h3 className="flex items-center gap-2 font-display text-sm font-semibold text-[#0B1730]">
            <Calendar className="h-4 w-4 text-[#1A9FB0]" aria-hidden="true" />
            Date &amp; Timeline Changes ({semanticResult ? semanticResult.dateChanges.length : lineDiff.dateChanges.length})
          </h3>
          <ul className="mt-3 divide-y divide-slate-100 text-xs text-slate-700">
            {(semanticResult ? semanticResult.dateChanges : lineDiff.dateChanges).length === 0 ? (
              <li className="py-2 text-slate-400">No date or timeline changes detected.</li>
            ) : (
              (semanticResult ? semanticResult.dateChanges : lineDiff.dateChanges).map((item, i) => (
                <li key={i} className="py-2.5 leading-relaxed">
                  {item}
                </li>
              ))
            )}
          </ul>
        </div>
      </div>

      {/* Side-by-Side Added / Removed Lines */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200/90 bg-white p-6">
          <h3 className="flex items-center gap-2 font-display text-sm font-semibold text-rose-700">
            <MinusCircle className="h-4 w-4" aria-hidden="true" />
            Removed / Replaced from Version A ({lineDiff.removed.length})
          </h3>
          <div className="mt-4 space-y-2 text-xs">
            {lineDiff.removed.length === 0 ? (
              <p className="text-slate-400">No lines removed from Version A.</p>
            ) : (
              lineDiff.removed.map((line, i) => (
                <p key={i} className="rounded-lg bg-rose-50/70 px-3 py-2.5 leading-relaxed text-rose-950">
                  − {line}
                </p>
              ))
            )}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200/90 bg-white p-6">
          <h3 className="flex items-center gap-2 font-display text-sm font-semibold text-emerald-700">
            <PlusCircle className="h-4 w-4" aria-hidden="true" />
            Added / Updated in Version B ({lineDiff.added.length})
          </h3>
          <div className="mt-4 space-y-2 text-xs">
            {lineDiff.added.length === 0 ? (
              <p className="text-slate-400">No new lines added in Version B.</p>
            ) : (
              lineDiff.added.map((line, i) => (
                <p key={i} className="rounded-lg bg-emerald-50/70 px-3 py-2.5 leading-relaxed text-emerald-950">
                  + {line}
                </p>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
