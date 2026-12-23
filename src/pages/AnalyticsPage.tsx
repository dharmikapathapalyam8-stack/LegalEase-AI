import React from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { MetricBlock, NoticeStrip } from '../components/UIPrimitives';
import { ANALYTICS_BENCHMARK } from '../data/sampleDocuments';
import type { LegalDocument } from '../types';

export default function AnalyticsPage({ documents }: { documents: LegalDocument[] }) {
  const userUploads = documents.filter((d) => !d.isDemo).length;
  const totalClauses = documents.reduce((acc, d) => acc + (d.clauses?.length || 0), 0);
  const totalRisks = documents.reduce((acc, d) => acc + (d.risks?.length || 0), 0);

  const trendData = ANALYTICS_BENCHMARK.monthlyTrend.map((point, idx) =>
    idx === ANALYTICS_BENCHMARK.monthlyTrend.length - 1
      ? {
          ...point,
          analyzed: point.analyzed + userUploads,
          flagged: point.flagged + Math.max(0, totalRisks - 7),
        }
      : point
  );

  return (
    <div className="space-y-6">
      <NoticeStrip
        title="Sample Benchmark Data"
        message="Historical charts reflect a clearly labelled illustrative legal dataset combined with your active session uploads for demonstration."
      />

      {/* Metrics */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricBlock
          label="Cumulative Benchmark Docs"
          value={229 + userUploads}
          detail="Jul–Dec sample + session uploads"
          accent="cyan"
        />
        <MetricBlock
          label="Active Session Documents"
          value={documents.length}
          detail={`${userUploads} uploaded by you`}
        />
        <MetricBlock
          label="Clauses Indexed (Session)"
          value={totalClauses}
          detail="Categorized for RAG search"
        />
        <MetricBlock
          label="Risk Flags (Session)"
          value={totalRisks}
          detail="High, Medium & Low combined"
          accent="danger"
        />
      </div>

      {/* Row 1: Area Trend + Category Pie */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-xl border border-slate-200/90 bg-white p-6 lg:col-span-7">
          <h2 className="font-display text-sm font-semibold text-[#0B1730]">
            Documents Analyzed Over Time (Sample Dataset)
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Monthly volume compared with documents containing flagged clauses
          </p>
          <div className="mt-5 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#475569' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ borderRadius: '8px', border: '1px solid #E2E8F0', fontSize: '12px' }}
                />
                <Area
                  type="monotone"
                  dataKey="analyzed"
                  name="Analyzed"
                  stroke="#123B60"
                  strokeWidth={2}
                  fill="#123B60"
                  fillOpacity={0.12}
                />
                <Area
                  type="monotone"
                  dataKey="flagged"
                  name="With Risk Flags"
                  stroke="#28C4D8"
                  strokeWidth={2}
                  fill="#28C4D8"
                  fillOpacity={0.18}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200/90 bg-white p-6 lg:col-span-5">
          <h2 className="font-display text-sm font-semibold text-[#0B1730]">
            Document Category Distribution
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">Share of sample library by domain (%)</p>
          <div className="mt-4 flex flex-col items-center gap-4">
            <div className="h-44 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={ANALYTICS_BENCHMARK.categories}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={45}
                    outerRadius={72}
                    paddingAngle={2}
                  >
                    {ANALYTICS_BENCHMARK.categories.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(val) => [`${val}%`, 'Share']}
                    contentStyle={{ borderRadius: '8px', border: '1px solid #E2E8F0', fontSize: '12px' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="w-full divide-y divide-slate-100 text-xs">
              {ANALYTICS_BENCHMARK.categories.map((c) => (
                <div key={c.name} className="flex items-center justify-between py-1.5">
                  <span className="text-slate-600">{c.name}</span>
                  <span className="font-mono font-semibold text-[#0B1730] tabular-nums">{c.value}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Row 2: Risk Categories & Clause Frequency */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200/90 bg-white p-6">
          <h2 className="font-display text-sm font-semibold text-[#0B1730]">
            Risk Category Distribution (Sample Dataset)
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">Most frequent warning patterns flagged</p>
          <div className="mt-5 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={ANALYTICS_BENCHMARK.riskCategories}
                layout="vertical"
                margin={{ top: 0, right: 16, left: 20, bottom: 0 }}
              >
                <XAxis type="number" tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <YAxis
                  type="category"
                  dataKey="category"
                  width={130}
                  tick={{ fontSize: 12, fill: '#334155' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: '#F4F7FB' }}
                  contentStyle={{ borderRadius: '8px', border: '1px solid #E2E8F0', fontSize: '12px' }}
                />
                <Bar dataKey="count" name="Occurrences" radius={[0, 6, 6, 0]} fill="#123B60" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200/90 bg-white p-6">
          <h2 className="font-display text-sm font-semibold text-[#0B1730]">
            Frequently Identified Clause Types
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">Extracted counts across sample contracts</p>
          <div className="mt-5 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={ANALYTICS_BENCHMARK.clauseTypes}
                layout="vertical"
                margin={{ top: 0, right: 16, left: 20, bottom: 0 }}
              >
                <XAxis type="number" tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <YAxis
                  type="category"
                  dataKey="type"
                  width={130}
                  tick={{ fontSize: 12, fill: '#334155' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: '#F4F7FB' }}
                  contentStyle={{ borderRadius: '8px', border: '1px solid #E2E8F0', fontSize: '12px' }}
                />
                <Bar dataKey="count" name="Clauses" radius={[0, 6, 6, 0]} fill="#28C4D8" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
