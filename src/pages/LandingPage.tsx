import React from 'react';
import {
  ArrowRight,
  Eye,
  FileCheck,
  GitCompare,
  Languages,
  Lock,
  MessageSquare,
  ShieldAlert,
} from 'lucide-react';
import type { PageId } from '../types';

const HERO_IMG = '/src/assets/images/hero_legal_desk_1798005960570.jpg';
const GLASS_LAYERS_IMG = '/src/assets/images/feature_glass_layers_1798005960657.jpg';

export default function LandingPage({ onNavigate }: { onNavigate: (page: PageId) => void }) {
  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#F4F7FB] text-[#0B1730]">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-6 lg:px-10">
          <button
            onClick={() => onNavigate('landing')}
            className="font-display text-lg font-bold tracking-tight text-[#0B1730] whitespace-nowrap shrink-0"
          >
            LegalEase AI
          </button>

          <nav className="hidden items-center gap-7 text-sm font-medium text-slate-600 md:flex">
            <button
              onClick={() => scrollTo('capabilities')}
              className="whitespace-nowrap shrink-0 transition-colors hover:text-[#0B1730]"
            >
              Capabilities
            </button>
            <button
              onClick={() => scrollTo('pipeline')}
              className="whitespace-nowrap shrink-0 transition-colors hover:text-[#0B1730]"
            >
              How It Works
            </button>
            <button
              onClick={() => scrollTo('architecture')}
              className="whitespace-nowrap shrink-0 transition-colors hover:text-[#0B1730]"
            >
              Architecture
            </button>
            <button
              onClick={() => scrollTo('security')}
              className="whitespace-nowrap shrink-0 transition-colors hover:text-[#0B1730]"
            >
              Security
            </button>
          </nav>

          <button
            onClick={() => onNavigate('dashboard')}
            className="rounded-lg bg-[#0B1730] px-4 py-2 text-xs font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-[#123B60]"
          >
            Get Started
          </button>
        </div>
      </header>

      {/* Architectural Full-Bleed Hero */}
      <section className="relative overflow-hidden bg-[#0B1730] text-white">
        <img
          src={HERO_IMG}
          alt="Minimalist legal workspace with bound contract manuscripts overlooking city skyline at dusk"
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover object-center opacity-55"
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).style.display = 'none';
          }}
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#0B1730]/95 via-[#0B1730]/80 to-[#0B1730]/35"
          aria-hidden="true"
        />

        <div className="relative mx-auto max-w-7xl px-6 py-24 lg:px-10 lg:py-32">
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-wide text-[#28C4D8]">
              English &amp; తెలుగు · Grounded Document Intelligence
            </p>
            <h1
              className="mt-4 font-display font-bold leading-[1.1] tracking-tight text-white"
              style={{ fontSize: 'clamp(2.25rem, 4.2vw, 3.65rem)', textWrap: 'balance' }}
            >
              Understand Legal Documents. Without Legal Complexity.
            </h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-slate-200/95">
              LegalEase AI reads leases, employment contracts, and agreements to produce plain
              English and Telugu explanations, flag risky clauses with exact page references,
              compare revisions, and answer questions strictly from the text you upload.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              <button
                onClick={() => onNavigate('dashboard')}
                className="inline-flex items-center gap-2 rounded-lg bg-[#28C4D8] px-6 py-3 text-sm font-semibold text-[#0B1730] whitespace-nowrap transition-colors hover:bg-[#49D2E3]"
              >
                <span>Get Started</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                onClick={() => scrollTo('capabilities')}
                className="inline-flex items-center gap-2 border-b border-white/40 pb-1 text-sm font-medium text-white whitespace-nowrap transition-colors hover:border-[#28C4D8] hover:text-[#28C4D8]"
              >
                Explore Features
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Capabilities Asymmetric Bento Grid */}
      <section id="capabilities" className="mx-auto max-w-7xl px-6 py-20 lg:px-10">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-medium text-[#1A9FB0]">Core Capabilities</p>
            <h2 className="mt-1.5 font-display text-3xl font-bold tracking-tight text-[#0B1730]">
              Built for clarity before you sign
            </h2>
          </div>
          <p className="max-w-md text-sm text-slate-600">
            Every summary, risk warning, and chatbot answer maps back to a specific page and paragraph inside the source document.
          </p>
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {/* Featured visual slot spanning 2 columns */}
          <button
            onClick={() => onNavigate('analysis')}
            className="group relative flex flex-col justify-between overflow-hidden rounded-xl border border-slate-200 bg-white text-left transition-colors hover:border-[#123B60] md:col-span-2 md:flex-row"
          >
            <div className="flex flex-1 flex-col justify-between p-7">
              <div>
                <p className="text-xs font-medium text-slate-500">01. Legal Simplifier &amp; Clause Intelligence</p>
                <h3 className="mt-2 font-display text-xl font-bold text-[#0B1730]">
                  Structured summaries in plain English and Telugu
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                  Extracts parties, deadlines, payment schedules, duties, and categorized clauses from PDF, DOCX, and TXT agreements with source traceability.
                </p>
              </div>
              <span className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold text-[#123B60] group-hover:text-[#1A9FB0]">
                Open Document Analysis <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
            </div>
            <div className="relative h-56 w-full shrink-0 bg-[#0B1730] md:h-auto md:w-72">
              <img
                src={GLASS_LAYERS_IMG}
                alt="Stacked translucent glass layers representing structured legal clause parsing"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).style.display = 'none';
                }}
              />
            </div>
          </button>

          {/* Right anchor card */}
          <button
            onClick={() => onNavigate('chatbot')}
            className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-[#0B1730] p-7 text-left text-white transition-colors hover:bg-[#102447]"
          >
            <div>
              <MessageSquare className="h-5 w-5 text-[#28C4D8]" aria-hidden="true" />
              <p className="mt-4 text-xs font-medium text-slate-400">02. Ask My Document</p>
              <h3 className="mt-1.5 font-display text-xl font-bold">LegalEase Assistant</h3>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
                Retrieves matching clauses before answering. Explicitly flags when the document lacks evidence instead of guessing.
              </p>
            </div>
            <span className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold text-[#28C4D8]">
              Ask a Question <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
          </button>

          {/* Row 2: 3 balanced text-led cards */}
          <button
            onClick={() => onNavigate('risk')}
            className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 text-left transition-colors hover:border-[#123B60]"
          >
            <div>
              <ShieldAlert className="h-5 w-5 text-[#123B60]" aria-hidden="true" />
              <h3 className="mt-4 font-display text-base font-bold text-[#0B1730]">
                03. Legal Risk Radar
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Flags uncapped penalties, missing refund timelines, broad IP clauses, and one-sided exit terms grouped by High, Medium, and Low severity.
              </p>
            </div>
            <span className="mt-5 text-xs font-semibold text-[#123B60] group-hover:text-[#1A9FB0]">
              Inspect Risk Radar →
            </span>
          </button>

          <button
            onClick={() => onNavigate('translator')}
            className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 text-left transition-colors hover:border-[#123B60]"
          >
            <div>
              <Languages className="h-5 w-5 text-[#123B60]" aria-hidden="true" />
              <h3 className="mt-4 font-display text-base font-bold text-[#0B1730]">
                04. English–Telugu Translator
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Translates both directions while preserving legal obligations and flagging ambiguous standards that require manual clarification.
              </p>
            </div>
            <span className="mt-5 text-xs font-semibold text-[#123B60] group-hover:text-[#1A9FB0]">
              Open Translator →
            </span>
          </button>

          <button
            onClick={() => onNavigate('comparison')}
            className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 text-left transition-colors hover:border-[#123B60]"
          >
            <div>
              <GitCompare className="h-5 w-5 text-[#123B60]" aria-hidden="true" />
              <h3 className="mt-4 font-display text-base font-bold text-[#0B1730]">
                05. Smart Document Comparison
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Compares two contract drafts side by side to isolate added clauses, removed terms, rent or salary edits, and shifted deadlines.
              </p>
            </div>
            <span className="mt-5 text-xs font-semibold text-[#123B60] group-hover:text-[#1A9FB0]">
              Compare Versions →
            </span>
          </button>
        </div>

        {/* Supporting differentiation row */}
        <div className="mt-10 grid gap-6 border-t border-slate-200 pt-8 sm:grid-cols-2">
          <div className="flex items-start gap-3">
            <FileCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#1A9FB0]" aria-hidden="true" />
            <div>
              <h3 className="text-sm font-bold text-[#0B1730]">06. Source Traceability</h3>
              <p className="mt-1 text-sm text-slate-600">
                Financial obligations, notice windows, and assistant answers carry explicit page and paragraph references so you can verify the original clause quickly.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Eye className="mt-0.5 h-5 w-5 shrink-0 text-[#1A9FB0]" aria-hidden="true" />
            <div>
              <h3 className="text-sm font-bold text-[#0B1730]">07. Privacy Guardian</h3>
              <p className="mt-1 text-sm text-slate-600">
                Automatically detects sensitive identifiers such as PAN numbers, emails, phone numbers, and IFSC codes inside uploaded text and redacts them from logs.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works — RAG Pipeline */}
      <section id="pipeline" className="border-y border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-6 py-20 lg:px-10">
          <div className="max-w-xl">
            <p className="text-xs font-medium text-[#1A9FB0]">How It Works</p>
            <h2 className="mt-1.5 font-display text-3xl font-bold tracking-tight text-[#0B1730]">
              From dense contract to grounded answers in four stages
            </h2>
          </div>

          <div className="mt-12 grid gap-8 md:grid-cols-4">
            {[
              {
                num: '01',
                title: 'Validate & Extract',
                desc: 'Verifies file extension, magic bytes, and 10 MB size cap before parsing PDF, DOCX, or TXT content.',
              },
              {
                num: '02',
                title: 'Chunk & Index',
                desc: 'Splits extracted text into paragraph-level passages preserving page numbers and paragraph indices.',
              },
              {
                num: '03',
                title: 'Retrieve Evidence',
                desc: 'Matches user questions to the most relevant document passages before sending context to the language model.',
              },
              {
                num: '04',
                title: 'Explain & Verify',
                desc: 'Generates plain English or Telugu answers with source references, flagging when evidence is insufficient.',
              },
            ].map((step) => (
              <div key={step.num} className="border-t border-slate-200 pt-5">
                <span className="font-mono text-xs font-semibold text-[#1A9FB0] tabular-nums">
                  {step.num}
                </span>
                <h3 className="mt-2 font-display text-base font-bold text-[#0B1730]">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Architecture & Security */}
      <section id="architecture" className="mx-auto max-w-7xl px-6 py-20 lg:px-10">
        <div className="grid gap-10 lg:grid-cols-2 lg:items-stretch">
          <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-8">
            <div>
              <p className="text-xs font-medium text-[#1A9FB0]">Technology Stack</p>
              <h2 className="mt-1.5 font-display text-2xl font-bold text-[#0B1730]">
                Modern full-stack AI architecture
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                Built with React, TypeScript, Tailwind CSS, Recharts analytics, and a server-side Express API layer using structured extraction, Mammoth DOCX parsing, multimodal PDF reading, and grounded retrieval.
              </p>
              <div className="mt-6 grid grid-cols-2 gap-x-6 gap-y-3 border-t border-slate-100 pt-6 text-sm text-[#0B1730]">
                <span>React 19 &amp; TypeScript</span>
                <span>Tailwind CSS Design System</span>
                <span>Server-Side Gemini API</span>
                <span>RAG Passage Retrieval</span>
                <span>Mammoth DOCX &amp; PDF Reader</span>
                <span>Recharts Legal Analytics</span>
              </div>
            </div>
            <div className="mt-8">
              <button
                onClick={() => onNavigate('analytics')}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#123B60] hover:text-[#1A9FB0]"
              >
                Explore Data Analytics <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div
            id="security"
            className="flex flex-col justify-between rounded-xl bg-[#0B1730] p-8 text-white"
          >
            <div>
              <Lock className="h-5 w-5 text-[#28C4D8]" aria-hidden="true" />
              <p className="mt-4 text-xs font-medium text-[#28C4D8]">Security &amp; Privacy</p>
              <h2 className="mt-1.5 font-display text-2xl font-bold">
                Transparent safeguards, honest reporting
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-300">
                File content signatures are validated server-side, prompt-injection inputs are screened before processing, sensitive identifiers are masked in logs, and API credentials stay strictly on the server.
              </p>
              <ul className="mt-6 space-y-2.5 border-t border-white/10 pt-6 text-sm text-slate-200">
                <li>Strict PDF, DOCX, and TXT magic-byte verification</li>
                <li>Server-side secret isolation with no client key exposure</li>
                <li>PII redaction and session document deletion controls</li>
              </ul>
            </div>
            <div className="mt-8">
              <button
                onClick={() => onNavigate('security')}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#28C4D8] hover:underline"
              >
                Open Cybersecurity Center <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Quiet Footer */}
      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-4 px-6 py-8 text-xs text-slate-500 sm:flex-row sm:items-center lg:px-10">
          <p className="font-semibold text-[#0B1730]">LegalEase AI</p>
          <p className="max-w-xl sm:text-right">
            Educational and informational document analysis only. LegalEase AI does not provide certified legal advice or replace a licensed advocate.
          </p>
        </div>
      </footer>
    </div>
  );
}
