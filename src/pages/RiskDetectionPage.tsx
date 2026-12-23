import React, { useState } from 'react';
import { HelpCircle, Search, ShieldAlert } from 'lucide-react';
import { EmptyState, NoticeStrip, RiskLabel } from '../components/UIPrimitives';
import type { LegalDocument, RiskLevel } from '../types';

export default function RiskDetectionPage({ document }: { document: LegalDocument | undefined }) {
  const [levelFilter, setLevelFilter] = useState<'All' | RiskLevel>('All');
  const [query, setQuery] = useState('');

  if (!document) {
    return (
      <EmptyState
        title="No document selected"
        description="Select or upload a document to review potentially concerning clauses."
      />
    );
  }

  const risks = document.risks || [];
  const filtered = risks.filter((r) => {
    const matchesLevel = levelFilter === 'All' || r.level === levelFilter;
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      r.clauseTitle.toLowerCase().includes(q) ||
      r.category.toLowerCase().includes(q) ||
      r.explanation.toLowerCase().includes(q);
    return matchesLevel && matchesQuery;
  });

  const highCount = risks.filter((r) => r.level === 'High').length;
  const medCount = risks.filter((r) => r.level === 'Medium').length;
  const lowCount = risks.filter((r) => r.level === 'Low').length;

  return (
    <div className="space-y-6">
      <NoticeStrip
        variant="warning"
        title="Illustrative Risk Screening"
        message={
          document.isDemo
            ? 'These demonstration predictions are illustrative examples and not verified legal conclusions. Always consult a licensed advocate before signing binding agreements.'
            : 'These AI-assisted risk flags highlight terms worth reading carefully and are not certified legal conclusions.'
        }
      />

      {/* Filter Toolbar */}
      <div className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200/90 bg-white p-5 lg:flex-row lg:items-center">
        <div>
          <h2 className="font-display text-base font-semibold text-[#0B1730]">
            Legal Risk Radar · {document.title}
          </h2>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            {highCount} High · {medCount} Medium · {lowCount} Low flagged items
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 rounded-lg bg-[#F4F7FB] p-1">
            {(['All', 'High', 'Medium', 'Low'] as const).map((lvl) => (
              <button
                key={lvl}
                onClick={() => setLevelFilter(lvl)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                  levelFilter === lvl
                    ? 'bg-white text-[#0B1730] shadow-xs'
                    : 'text-slate-600 hover:text-[#0B1730]'
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>

          <label className="flex items-center gap-2 rounded-lg border border-slate-200 bg-[#F4F7FB] px-3 py-1.5">
            <Search className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
            <span className="sr-only">Search risk clauses</span>
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search risks…"
              className="w-40 bg-transparent text-xs text-[#0B1730] placeholder:text-slate-400 outline-none"
            />
          </label>
        </div>
      </div>

      {/* Results */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={ShieldAlert}
          title="No matching risk clauses"
          description="Try clearing your search term or switching to a different severity filter."
        />
      ) : (
        <div className="space-y-4">
          {filtered.map((risk) => (
            <article
              key={risk.id}
              className="rounded-xl border border-slate-200/90 bg-white p-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-3 text-xs">
                  <RiskLabel level={risk.level} />
                  <span className="text-slate-300" aria-hidden="true">·</span>
                  <span className="font-medium text-[#123B60]">{risk.category}</span>
                </div>
                <span className="font-mono text-xs text-slate-400 tabular-nums">{risk.ref}</span>
              </div>

              <h3 className="mt-3 font-display text-base font-bold text-[#0B1730]">
                {risk.clauseTitle}
              </h3>

              <blockquote className="mt-3 rounded-lg border border-slate-200 bg-[#F4F7FB] px-4 py-3 text-xs italic leading-relaxed text-slate-600">
                “{risk.supportingClause}”
              </blockquote>

              <div className="mt-5 grid gap-5 border-t border-slate-100 pt-4 md:grid-cols-2">
                <div>
                  <p className="text-xs font-semibold text-[#0B1730]">Plain-English Explanation</p>
                  <p className="mt-1 text-sm leading-relaxed text-slate-600">{risk.explanation}</p>
                </div>
                <div>
                  <p className="flex items-center gap-1.5 text-xs font-semibold text-[#123B60]">
                    <HelpCircle className="h-3.5 w-3.5 text-[#1A9FB0]" aria-hidden="true" />
                    Suggested Question for Legal Review
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-slate-700">
                    {risk.suggestedQuestion}
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
