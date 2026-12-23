import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  GitCompare,
  Languages,
  MessageSquare,
  Search,
  Upload,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { MetricBlock, NoticeStrip, RiskLabel } from '../components/UIPrimitives';
import type { AuditLogEntry, LegalDocument, PageId, RiskLevel } from '../types';

export default function DashboardPage({
  documents,
  auditLogs,
  onNavigate,
  onSelectDocument,
}: {
  documents: LegalDocument[];
  auditLogs: AuditLogEntry[];
  onNavigate: (page: PageId) => void;
  onSelectDocument: (id: string) => void;
}) {
  const [search, setSearch] = useState('');
  const [riskFilter, setRiskFilter] = useState<'All' | RiskLevel>('All');

  const stats = useMemo(() => {
    let high = 0;
    let medium = 0;
    let low = 0;
    let totalClauses = 0;
    let totalFinancial = 0;
    let totalDates = 0;

    for (const d of documents) {
      for (const r of d.risks || []) {
        if (r.level === 'High') high += 1;
        else if (r.level === 'Medium') medium += 1;
        else low += 1;
      }
      totalClauses += d.clauses?.length || 0;
      totalFinancial += d.financialObligations?.length || 0;
      totalDates += d.dates?.length || 0;
    }

    return {
      high,
      medium,
      low,
      totalRisks: high + medium + low,
      totalClauses,
      totalFinancial,
      totalDates,
      userUploads: documents.filter((d) => !d.isDemo).length,
    };
  }, [documents]);

  const riskChartData = [
    { name: 'High Risk', value: stats.high, color: '#BE123C' },
    { name: 'Medium Risk', value: stats.medium, color: '#D97706' },
    { name: 'Low Risk', value: stats.low, color: '#059669' },
  ].filter((item) => item.value > 0);

  const clauseChartData = [
    { name: 'Clauses', count: stats.totalClauses },
    { name: 'Financial', count: stats.totalFinancial },
    { name: 'Dates', count: stats.totalDates },
    { name: 'Risks', count: stats.totalRisks },
  ];

  const filteredDocs = documents.filter((d) => {
    const matchesText =
      d.title.toLowerCase().includes(search.toLowerCase()) ||
      d.category.toLowerCase().includes(search.toLowerCase()) ||
      d.fileName.toLowerCase().includes(search.toLowerCase());
    const matchesRisk = riskFilter === 'All' || d.overallRisk === riskFilter;
    return matchesText && matchesRisk;
  });

  return (
    <div className="space-y-6">
      <NoticeStrip
        title="Workspace Summary"
        message="Includes three clearly labelled demonstration contracts plus any PDF, DOCX, or TXT files you upload during this session."
      />

      {/* Metrics Row */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricBlock
          label="Total Documents Analyzed"
          value={documents.length}
          detail={`${stats.userUploads} uploaded this session`}
          accent="cyan"
        />
        <MetricBlock
          label="High-Risk Clauses Detected"
          value={stats.high}
          detail={`${stats.totalRisks} total flagged clauses`}
          accent="danger"
        />
        <MetricBlock
          label="Indexed Clauses"
          value={stats.totalClauses}
          detail="Ready for grounded Q&A"
        />
        <MetricBlock
          label="Audit Events Logged"
          value={auditLogs.length}
          detail="Redacted session activity"
        />
      </div>

      {/* Quick Actions */}
      <div className="rounded-xl border border-slate-200/90 bg-white p-5">
        <h2 className="font-display text-sm font-semibold text-[#0B1730]">Quick Actions</h2>
        <div className="mt-3.5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: 'Upload New Document', icon: Upload, page: 'upload' as PageId, primary: true },
            { label: 'Ask LegalEase Assistant', icon: MessageSquare, page: 'chatbot' as PageId },
            { label: 'Translate English–Telugu', icon: Languages, page: 'translator' as PageId },
            { label: 'Compare Two Versions', icon: GitCompare, page: 'comparison' as PageId },
          ].map((action) => {
            const Icon = action.icon;
            return (
              <button
                key={action.label}
                onClick={() => onNavigate(action.page)}
                className={`flex items-center justify-between rounded-lg px-4 py-3 text-left text-xs font-semibold transition-colors ${
                  action.primary
                    ? 'bg-[#0B1730] text-white hover:bg-[#123B60]'
                    : 'border border-slate-200 bg-[#F4F7FB] text-[#0B1730] hover:border-[#123B60]'
                }`}
              >
                <span className="flex items-center gap-2.5 truncate">
                  <Icon
                    className={`h-4 w-4 shrink-0 ${action.primary ? 'text-[#28C4D8]' : 'text-[#123B60]'}`}
                    aria-hidden="true"
                  />
                  <span className="truncate">{action.label}</span>
                </span>
                <ArrowRight className="h-3.5 w-3.5 shrink-0 opacity-60" aria-hidden="true" />
              </button>
            );
          })}
        </div>
      </div>

      {/* Interactive Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200/90 bg-white p-6">
          <h2 className="font-display text-sm font-semibold text-[#0B1730]">
            Risk Distribution Across Library
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Count of detected clauses by severity level
          </p>
          <div className="mt-4 flex flex-col items-center gap-6 sm:flex-row">
            <div className="h-52 w-full sm:w-52">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={riskChartData}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={52}
                    outerRadius={80}
                    paddingAngle={2}
                  >
                    {riskChartData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      borderRadius: '8px',
                      border: '1px solid #E2E8F0',
                      fontSize: '12px',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="w-full space-y-3">
              {riskChartData.map((item) => (
                <div
                  key={item.name}
                  className="flex items-center justify-between border-b border-slate-100 pb-2 text-xs last:border-b-0"
                >
                  <span className="font-medium text-slate-700">{item.name}</span>
                  <span className="font-mono font-semibold text-[#0B1730] tabular-nums">
                    {item.value}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200/90 bg-white p-6">
          <h2 className="font-display text-sm font-semibold text-[#0B1730]">
            Extracted Legal Signals
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Aggregated items indexed across active documents
          </p>
          <div className="mt-4 h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={clauseChartData} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 12, fill: '#475569' }}
                  axisLine={{ stroke: '#E2E8F0' }}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 12, fill: '#64748B' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: '#F4F7FB' }}
                  contentStyle={{
                    borderRadius: '8px',
                    border: '1px solid #E2E8F0',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="count" radius={[6, 6, 0, 0]} fill="#123B60" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent Document History */}
      <div className="rounded-xl border border-slate-200/90 bg-white p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-display text-sm font-semibold text-[#0B1730]">
              Recent Document History
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Select a document to review extracted clauses, summaries, and risks
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1 rounded-lg bg-[#F4F7FB] p-1">
              {(['All', 'High', 'Medium', 'Low'] as const).map((level) => (
                <button
                  key={level}
                  onClick={() => setRiskFilter(level)}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap transition-colors ${
                    riskFilter === level
                      ? 'bg-white text-[#0B1730] shadow-xs'
                      : 'text-slate-600 hover:text-[#0B1730]'
                  }`}
                >
                  {level}
                </button>
              ))}
            </div>

            <label className="flex items-center gap-2 rounded-lg border border-slate-200 bg-[#F4F7FB] px-3 py-1.5">
              <Search className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
              <span className="sr-only">Filter documents</span>
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search title or category"
                className="w-40 bg-transparent text-xs text-[#0B1730] placeholder:text-slate-400 outline-none"
              />
            </label>
          </div>
        </div>

        <div className="mt-5 overflow-x-auto">
          <table className="w-full text-left text-[13px]">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-medium text-slate-500">
                <th className="pb-3 pr-4">Document</th>
                <th className="pb-3 pr-4">Category</th>
                <th className="pb-3 pr-4">Format &amp; Size</th>
                <th className="pb-3 pr-4">Risk Level</th>
                <th className="pb-3 pr-4">Source</th>
                <th className="pb-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredDocs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-xs text-slate-500">
                    No documents match your current search or filter.
                  </td>
                </tr>
              ) : (
                filteredDocs.map((doc) => (
                  <tr key={doc.id} className="transition-colors hover:bg-[#F4F7FB]/70">
                    <td className="py-3.5 pr-4 font-medium text-[#0B1730]">{doc.title}</td>
                    <td className="py-3.5 pr-4 text-slate-600">{doc.category}</td>
                    <td className="py-3.5 pr-4 font-mono text-xs text-slate-500 tabular-nums">
                      {doc.fileType} · {doc.fileSize}
                    </td>
                    <td className="py-3.5 pr-4">
                      <RiskLabel level={doc.overallRisk} />
                    </td>
                    <td className="py-3.5 pr-4 text-xs text-slate-500">
                      {doc.isDemo ? 'Demo Sample' : 'Uploaded'}
                    </td>
                    <td className="py-3.5 text-right">
                      <button
                        onClick={() => {
                          onSelectDocument(doc.id);
                          onNavigate('analysis');
                        }}
                        className="text-xs font-semibold text-[#123B60] whitespace-nowrap hover:text-[#1A9FB0] hover:underline"
                      >
                        Open Analysis
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="rounded-xl border border-slate-200/90 bg-white p-6">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-sm font-semibold text-[#0B1730]">Recent Activity</h2>
          <button
            onClick={() => onNavigate('security')}
            className="text-xs font-semibold text-[#123B60] hover:text-[#1A9FB0]"
          >
            View Audit Log
          </button>
        </div>
        <div className="mt-4 divide-y divide-slate-100">
          {auditLogs.slice(0, 4).map((entry) => (
            <div key={entry.id} className="flex flex-col justify-between gap-1 py-2.5 text-xs sm:flex-row sm:items-center">
              <div className="flex items-center gap-2 text-[#0B1730]">
                <span className="font-semibold">{entry.event}</span>
                <span className="text-slate-300" aria-hidden="true">·</span>
                <span className="text-slate-600">{entry.detail}</span>
              </div>
              <span className="font-mono text-[11px] text-slate-400 tabular-nums shrink-0">
                {entry.time}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
