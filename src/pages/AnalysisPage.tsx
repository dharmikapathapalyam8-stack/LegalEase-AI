import React, { useMemo, useState } from 'react';
import { ArrowRight, Calendar, DollarSign, Eye, FileText, ShieldAlert, Users } from 'lucide-react';
import { EmptyState, NoticeStrip, RiskLabel } from '../components/UIPrimitives';
import { scanSensitiveData } from '../services/securityUtils';
import type { LegalDocument, PageId } from '../types';

export default function AnalysisPage({
  document,
  onNavigate,
}: {
  document: LegalDocument | undefined;
  onNavigate: (page: PageId) => void;
}) {
  const [summaryLang, setSummaryLang] = useState<'en' | 'te'>('en');
  const [clauseCategory, setClauseCategory] = useState('All');

  const piiMatches = useMemo(
    () => (document ? document.piiFindings ?? scanSensitiveData(document.rawText) : []),
    [document]
  );

  if (!document) {
    return (
      <EmptyState
        title="No document selected"
        description="Upload a contract or pick a demonstration document from the top selector to view its structured analysis."
        action={
          <button
            onClick={() => onNavigate('upload')}
            className="rounded-lg bg-[#0B1730] px-4 py-2 text-xs font-semibold text-white hover:bg-[#123B60]"
          >
            Upload Document
          </button>
        }
      />
    );
  }

  const categories = ['All', ...Array.from(new Set(document.clauses.map((c) => c.category)))];
  const visibleClauses =
    clauseCategory === 'All'
      ? document.clauses
      : document.clauses.filter((c) => c.category === clauseCategory);

  return (
    <div className="space-y-6">
      {document.isDemo && (
        <NoticeStrip
          title="Demonstration Sample"
          message={`Showing illustrative pre-analyzed data for "${document.title}". Upload your own PDF, DOCX, or TXT for live extraction and analysis.`}
        />
      )}

      {/* Document Heading Metadata */}
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs text-slate-500">
            {document.category} · {document.fileType} · {document.pageCount} pages · {document.isDemo ? 'Demo Sample' : 'Uploaded'}
          </p>
          <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-[#0B1730]">
            {document.title}
          </h2>
        </div>
        <div className="flex items-center gap-4">
          <RiskLabel level={document.overallRisk} />
          <button
            onClick={() => onNavigate('chatbot')}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B1730] px-4 py-2 text-xs font-semibold text-white whitespace-nowrap hover:bg-[#123B60]"
          >
            <span>Ask About This Document</span>
            <ArrowRight className="h-3.5 w-3.5 text-[#28C4D8]" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* 1. AI Summary */}
      <section className="rounded-xl border border-slate-200/90 bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <FileText className="h-4 w-4 text-[#1A9FB0]" aria-hidden="true" />
            <h3 className="font-display text-base font-semibold text-[#0B1730]">
              01. Plain-Language Summary
            </h3>
          </div>
          <div className="flex items-center gap-1 rounded-lg bg-[#F4F7FB] p-1">
            <button
              onClick={() => setSummaryLang('en')}
              className={`rounded-md px-3 py-1 text-xs font-medium whitespace-nowrap transition-colors ${
                summaryLang === 'en' ? 'bg-white text-[#0B1730] shadow-xs' : 'text-slate-600'
              }`}
            >
              Simple English
            </button>
            <button
              onClick={() => setSummaryLang('te')}
              className={`rounded-md px-3 py-1 text-xs font-medium whitespace-nowrap transition-colors ${
                summaryLang === 'te' ? 'bg-white text-[#0B1730] shadow-xs' : 'text-slate-600'
              }`}
            >
              తెలుగు (Telugu)
            </button>
          </div>
        </div>
        <p className="mt-4 max-w-4xl text-[15px] leading-7 text-slate-700">
          {summaryLang === 'en' ? document.summarySimpleEn : document.summaryTelugu}
        </p>
      </section>

      {/* Privacy Guardian Strip */}
      <section className="rounded-xl border border-slate-200/90 bg-white px-6 py-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#0B1730]">
            <Eye className="h-4 w-4 text-[#1A9FB0]" aria-hidden="true" />
            <span>Privacy Guardian · Sensitive Identifiers ({piiMatches.length})</span>
          </div>
          <button
            onClick={() => onNavigate('security')}
            className="text-xs font-semibold text-[#123B60] hover:text-[#1A9FB0]"
          >
            Inspect Security Center
          </button>
        </div>
        {piiMatches.length === 0 ? (
          <p className="mt-2 text-xs text-slate-500">
            No PAN, Aadhaar-like, email, phone, or IFSC patterns detected in extracted text.
          </p>
        ) : (
          <div className="mt-2.5 flex flex-wrap gap-x-5 gap-y-1.5 text-xs text-slate-600">
            {piiMatches.map((m, i) => (
              <span key={`${m.type}-${i}`}>
                {m.type}: <strong className="font-mono text-[#0B1730]">{m.maskedValue}</strong>
              </span>
            ))}
          </div>
        )}
      </section>

      {/* 3, 4, 5: Parties, Dates, Financial Obligations */}
      <div className="grid gap-6 lg:grid-cols-3">
        <section className="rounded-xl border border-slate-200/90 bg-white p-6">
          <h3 className="flex items-center gap-2 font-display text-sm font-semibold text-[#0B1730]">
            <Users className="h-4 w-4 text-[#1A9FB0]" aria-hidden="true" />
            03. Parties Involved
          </h3>
          <div className="mt-4 divide-y divide-slate-100">
            {document.parties.length === 0 ? (
              <p className="text-xs text-slate-500">No parties explicitly listed.</p>
            ) : (
              document.parties.map((p, i) => (
                <div key={i} className="py-3 first:pt-0 last:pb-0">
                  <p className="text-xs text-slate-500">{p.role}</p>
                  <p className="mt-0.5 text-sm font-semibold text-[#0B1730]">{p.name}</p>
                  <p className="mt-1 font-mono text-[11px] text-slate-400">{p.ref}</p>
                </div>
              ))
            )}
          </div>
        </section>

        <section className="rounded-xl border border-slate-200/90 bg-white p-6">
          <h3 className="flex items-center gap-2 font-display text-sm font-semibold text-[#0B1730]">
            <Calendar className="h-4 w-4 text-[#1A9FB0]" aria-hidden="true" />
            04. Important Dates
          </h3>
          <div className="mt-4 divide-y divide-slate-100">
            {document.dates.length === 0 ? (
              <p className="text-xs text-slate-500">No explicit dates identified.</p>
            ) : (
              document.dates.map((d, i) => (
                <div key={i} className="py-3 first:pt-0 last:pb-0">
                  <p className="text-xs text-slate-500">{d.label}</p>
                  <p className="mt-0.5 text-sm font-semibold text-[#0B1730] tabular-nums">{d.value}</p>
                  <p className="mt-1 font-mono text-[11px] text-slate-400">{d.ref}</p>
                </div>
              ))
            )}
          </div>
        </section>

        <section className="rounded-xl border border-slate-200/90 bg-white p-6">
          <h3 className="flex items-center gap-2 font-display text-sm font-semibold text-[#0B1730]">
            <DollarSign className="h-4 w-4 text-[#1A9FB0]" aria-hidden="true" />
            05. Financial Obligations
          </h3>
          <div className="mt-4 divide-y divide-slate-100">
            {document.financialObligations.length === 0 ? (
              <p className="text-xs text-slate-500">No financial obligations identified.</p>
            ) : (
              document.financialObligations.map((f, i) => (
                <div key={i} className="py-3 first:pt-0 last:pb-0">
                  <p className="text-xs text-slate-500">{f.item}</p>
                  <p className="mt-0.5 text-sm font-semibold text-[#0B1730] tabular-nums">{f.amount}</p>
                  <p className="mt-1 font-mono text-[11px] text-slate-400">{f.ref}</p>
                </div>
              ))
            )}
          </div>
        </section>
      </div>

      {/* 2. Important Clauses */}
      <section className="rounded-xl border border-slate-200/90 bg-white p-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <h3 className="font-display text-base font-semibold text-[#0B1730]">
            02. Important Clauses &amp; Simplification
          </h3>
          <div className="flex flex-wrap items-center gap-1 rounded-lg bg-[#F4F7FB] p-1">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setClauseCategory(cat)}
                className={`rounded-md px-3 py-1 text-xs font-medium whitespace-nowrap transition-colors ${
                  clauseCategory === cat ? 'bg-white text-[#0B1730] shadow-xs' : 'text-slate-600'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-5 divide-y divide-slate-100">
          {visibleClauses.length === 0 ? (
            <p className="py-6 text-xs text-slate-500">No clauses found in this category.</p>
          ) : (
            visibleClauses.map((clause) => (
              <article key={clause.id} className="grid gap-4 py-5 first:pt-2 last:pb-0 lg:grid-cols-12">
                <div className="lg:col-span-5">
                  <p className="text-xs text-slate-500">
                    {clause.category} · Page {clause.page}, Para {clause.paragraph}
                  </p>
                  <h4 className="mt-1 font-display text-sm font-bold text-[#0B1730]">
                    {clause.title}
                  </h4>
                  <p className="mt-2 text-xs italic leading-relaxed text-slate-500">
                    “{clause.originalText}”
                  </p>
                </div>
                <div className="space-y-2.5 lg:col-span-7">
                  <div>
                    <p className="text-xs font-semibold text-[#123B60]">Plain English</p>
                    <p className="mt-0.5 text-sm leading-relaxed text-slate-700">{clause.simpleEn}</p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-[#123B60]">తెలుగు</p>
                    <p className="mt-0.5 text-sm leading-relaxed text-slate-700">{clause.simpleTe}</p>
                  </div>
                </div>
              </article>
            ))
          )}
        </div>
      </section>

      {/* 6 & 7: Rights and Terms */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-slate-200/90 bg-white p-6">
          <h3 className="font-display text-sm font-semibold text-[#0B1730]">
            06. Rights &amp; Responsibilities
          </h3>
          <div className="mt-4 divide-y divide-slate-100">
            {document.rightsAndResponsibilities.map((r, i) => (
              <div key={i} className="py-3 first:pt-0 last:pb-0 text-sm">
                <span className="font-semibold text-[#123B60]">{r.party}: </span>
                <span className="text-slate-700">{r.text}</span>
                <span className="mt-1 block font-mono text-[11px] text-slate-400">{r.ref}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-xl border border-slate-200/90 bg-white p-6">
          <h3 className="font-display text-sm font-semibold text-[#0B1730]">
            07. Terms &amp; Conditions
          </h3>
          <div className="mt-4 divide-y divide-slate-100">
            {document.termsAndConditions.map((t, i) => (
              <div key={i} className="py-3 first:pt-0 last:pb-0 text-sm">
                <p className="font-semibold text-[#123B60]">{t.title}</p>
                <p className="mt-0.5 text-slate-700">{t.detail}</p>
                <span className="mt-1 block font-mono text-[11px] text-slate-400">{t.ref}</span>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* 8. Potentially Concerning Clauses */}
      <section className="rounded-xl border border-slate-200/90 bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="flex items-center gap-2 font-display text-base font-semibold text-[#0B1730]">
            <ShieldAlert className="h-4 w-4 text-rose-600" aria-hidden="true" />
            08. Potentially Concerning Clauses
          </h3>
          <button
            onClick={() => onNavigate('risk')}
            className="text-xs font-semibold text-[#123B60] hover:text-[#1A9FB0]"
          >
            Open Risk Radar →
          </button>
        </div>

        <div className="mt-4 divide-y divide-slate-100">
          {document.risks.length === 0 ? (
            <p className="py-4 text-xs text-slate-500">No concerning clauses flagged.</p>
          ) : (
            document.risks.map((risk) => (
              <div key={risk.id} className="py-4 first:pt-2 last:pb-0">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <RiskLabel level={risk.level} />
                  <span className="text-sm font-semibold text-[#0B1730]">{risk.clauseTitle}</span>
                  <span className="font-mono text-xs text-slate-400">{risk.ref}</span>
                </div>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{risk.explanation}</p>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
