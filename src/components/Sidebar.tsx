import React from 'react';
import {
  BarChart3,
  FileText,
  GitCompare,
  Home,
  Languages,
  LayoutDashboard,
  MessageSquare,
  Scale,
  Shield,
  ShieldAlert,
  Upload,
  X,
} from 'lucide-react';
import type { PageId } from '../types';

export interface NavItemConfig {
  id: PageId;
  label: string;
  group: 'Workspace' | 'Intelligence' | 'System';
  icon: React.ComponentType<{ className?: string }>;
}

export const NAV_ITEMS: NavItemConfig[] = [
  { id: 'landing', label: 'Overview', group: 'Workspace', icon: Home },
  { id: 'dashboard', label: 'Dashboard', group: 'Workspace', icon: LayoutDashboard },
  { id: 'upload', label: 'Upload Document', group: 'Workspace', icon: Upload },
  { id: 'analysis', label: 'Document Analysis', group: 'Intelligence', icon: FileText },
  { id: 'chatbot', label: 'LegalEase Assistant', group: 'Intelligence', icon: MessageSquare },
  { id: 'risk', label: 'Risk Radar', group: 'Intelligence', icon: ShieldAlert },
  { id: 'translator', label: 'EN–TE Translator', group: 'Intelligence', icon: Languages },
  { id: 'comparison', label: 'Doc Comparison', group: 'Intelligence', icon: GitCompare },
  { id: 'security', label: 'Cybersecurity Center', group: 'System', icon: Shield },
  { id: 'analytics', label: 'Analytics', group: 'System', icon: BarChart3 },
];

const USER_AVATAR_URL = '/src/assets/images/avatar_workspace_user_1798005959206.jpg';

export default function Sidebar({
  activePage,
  onNavigate,
  isOpen,
  onClose,
  userRole,
}: {
  activePage: PageId;
  onNavigate: (page: PageId) => void;
  isOpen: boolean;
  onClose: () => void;
  userRole: 'Standard User' | 'Legal Reviewer';
}) {
  const groups: Array<NavItemConfig['group']> = ['Workspace', 'Intelligence', 'System'];

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-[#071022]/60 lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 shrink-0 flex-col bg-[#0B1730] text-slate-100 transition-transform duration-200 ease-out lg:static lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-white/10 px-5">
          <button
            onClick={() => {
              onNavigate('landing');
              onClose();
            }}
            className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#28C4D8]"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#123B60] text-[#28C4D8]">
              <Scale className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="font-display text-base font-bold tracking-tight text-white">
              LegalEase <span className="text-[#28C4D8]">AI</span>
            </span>
          </button>
          <button
            onClick={onClose}
            aria-label="Close navigation menu"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-5" aria-label="Primary navigation">
          {groups.map((group) => (
            <div key={group}>
              <p className="mb-2 px-3 text-[11px] font-medium tracking-wide text-slate-400">
                {group}
              </p>
              <div className="space-y-0.5">
                {NAV_ITEMS.filter((item) => item.group === group).map((item) => {
                  const Icon = item.icon;
                  const active = activePage === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        onNavigate(item.id);
                        onClose();
                      }}
                      className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-[13px] font-medium whitespace-nowrap transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#28C4D8] ${
                        active
                          ? 'bg-[#123B60] text-white'
                          : 'text-slate-300 hover:bg-white/5 hover:text-white'
                      }`}
                    >
                      <Icon
                        className={`h-4 w-4 shrink-0 ${active ? 'text-[#28C4D8]' : 'text-slate-400'}`}
                        aria-hidden="true"
                      />
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="border-t border-white/10 p-4">
          <div className="flex items-center gap-3">
            <img
              src={USER_AVATAR_URL}
              alt="Workspace user portrait"
              referrerPolicy="no-referrer"
              className="h-9 w-9 shrink-0 rounded-full bg-[#123B60] object-cover object-top"
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).style.display = 'none';
              }}
            />
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-white">Ananya Sharma</p>
              <p className="truncate text-[11px] text-slate-400">{userRole}</p>
            </div>
          </div>
          <p className="mt-3 text-[11px] leading-relaxed text-slate-400">
            Informational analysis only. Not a substitute for licensed legal counsel.
          </p>
        </div>
      </aside>
    </>
  );
}
