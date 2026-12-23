import React from 'react';
import { FileText, Menu, Upload } from 'lucide-react';
import type { LegalDocument, PageId } from '../types';

export default function TopBar({
  pageTitle,
  documents,
  selectedDocId,
  onSelectDoc,
  onOpenMenu,
  onNavigate,
}: {
  pageTitle: string;
  documents: LegalDocument[];
  selectedDocId: string;
  onSelectDoc: (id: string) => void;
  onOpenMenu: () => void;
  onNavigate: (page: PageId) => void;
}) {
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 lg:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <button
          onClick={onOpenMenu}
          aria-label="Open navigation menu"
          className="rounded-lg border border-slate-200 p-2 text-[#0B1730] hover:bg-slate-50 lg:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div className="flex min-w-0 items-center gap-2 text-sm">
          <span className="hidden text-slate-400 sm:inline whitespace-nowrap">Workspace</span>
          <span className="hidden text-slate-300 sm:inline" aria-hidden="true">/</span>
          <h1 className="truncate font-display text-base font-semibold text-[#0B1730]">
            {pageTitle}
          </h1>
        </div>
      </div>

      <div className="flex items-center gap-3 shrink-0">
        <label className="hidden items-center gap-2 rounded-lg border border-slate-200 bg-[#F4F7FB] px-3 py-1.5 md:flex">
          <FileText className="h-4 w-4 text-[#123B60] shrink-0" aria-hidden="true" />
          <span className="sr-only">Active document</span>
          <select
            value={selectedDocId}
            onChange={(e) => onSelectDoc(e.target.value)}
            className="max-w-[230px] truncate bg-transparent text-xs font-medium text-[#0B1730] outline-none"
          >
            {documents.map((doc) => (
              <option key={doc.id} value={doc.id}>
                {doc.title}
              </option>
            ))}
          </select>
        </label>

        <button
          onClick={() => onNavigate('upload')}
          className="inline-flex items-center gap-2 rounded-lg bg-[#0B1730] px-4 py-2 text-xs font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-[#123B60] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#28C4D8]"
        >
          <Upload className="h-3.5 w-3.5 text-[#28C4D8]" aria-hidden="true" />
          <span>Upload Document</span>
        </button>
      </div>
    </header>
  );
}
