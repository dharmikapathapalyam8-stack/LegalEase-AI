import React from 'react';
import { AlertTriangle, CheckCircle2, Info, ShieldAlert } from 'lucide-react';
import type { RiskLevel } from '../types';

/**
 * Unboxed semantic risk label (icon + text, no pill capsule, WCAG accessible).
 */
export function RiskLabel({ level }: { level: RiskLevel }) {
  const styles: Record<RiskLevel, string> = {
    High: 'text-rose-700',
    Medium: 'text-amber-700',
    Low: 'text-emerald-700',
  };
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap ${styles[level]}`}>
      <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{level} Risk</span>
    </span>
  );
}

/**
 * Subtle flat notice banner using hairline border and surface tint (zero thick left borders).
 */
export function NoticeStrip({
  title,
  message,
  variant = 'info',
}: {
  title?: string;
  message: string;
  variant?: 'info' | 'warning' | 'success' | 'error';
}) {
  const styles = {
    info: 'bg-white border-slate-200 text-[#123B60]',
    warning: 'bg-amber-50/70 border-amber-200 text-amber-950',
    success: 'bg-emerald-50/70 border-emerald-200 text-emerald-950',
    error: 'bg-rose-50/80 border-rose-200 text-rose-950',
  };
  const iconColors = {
    info: 'text-[#1A9FB0]',
    warning: 'text-amber-600',
    success: 'text-emerald-600',
    error: 'text-rose-600',
  };
  const Icon =
    variant === 'warning' || variant === 'error'
      ? AlertTriangle
      : variant === 'success'
      ? CheckCircle2
      : Info;

  return (
    <div className={`flex items-start gap-3 rounded-xl border px-4 py-3 text-sm ${styles[variant]}`}>
      <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${iconColors[variant]}`} aria-hidden="true" />
      <div className="min-w-0 leading-relaxed">
        {title && <span className="font-semibold text-[#0B1730]">{title}. </span>}
        <span className="text-[13px] opacity-90">{message}</span>
      </div>
    </div>
  );
}

/**
 * Clean single-elevation metric block with tabular figures.
 */
export function MetricBlock({
  label,
  value,
  detail,
  accent = 'default',
}: {
  label: string;
  value: string | number;
  detail: string;
  accent?: 'default' | 'danger' | 'cyan';
}) {
  const valueClass =
    accent === 'danger'
      ? 'text-rose-700'
      : accent === 'cyan'
      ? 'text-[#123B60]'
      : 'text-[#0B1730]';

  return (
    <div className="rounded-xl border border-slate-200/90 bg-white p-5">
      <p className="text-[13px] font-medium text-slate-500">{label}</p>
      <p className={`mt-2 font-display text-3xl font-bold tracking-tight tabular-nums ${valueClass}`}>
        {value}
      </p>
      <p className="mt-1.5 text-xs text-slate-500">{detail}</p>
    </div>
  );
}

export function EmptyState({
  icon: Icon = ShieldAlert,
  title,
  description,
  action,
}: {
  icon?: React.ComponentType<{ className?: string }>;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
      <div className="rounded-xl bg-[#F4F7FB] p-3 text-[#123B60]">
        <Icon className="h-6 w-6" aria-hidden="true" />
      </div>
      <h3 className="mt-4 font-display text-base font-semibold text-[#0B1730]">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm text-slate-500">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
