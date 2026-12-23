import React, { useEffect, useState } from 'react';
import { CheckCircle2, Lock, Shield, ShieldAlert, Trash2, UserCheck } from 'lucide-react';
import { NoticeStrip } from '../components/UIPrimitives';
import { checkApiHealth } from '../services/apiClient';
import { scanSensitiveData } from '../services/securityUtils';
import type { AuditLogEntry, LegalDocument } from '../types';

export default function CybersecurityPage({
  documents,
  auditLogs,
  userRole,
  onToggleRole,
  onDeleteDocument,
}: {
  documents: LegalDocument[];
  auditLogs: AuditLogEntry[];
  userRole: 'Standard User' | 'Legal Reviewer';
  onToggleRole: () => void;
  onDeleteDocument: (id: string) => void;
}) {
  const [serverAiConfigured, setServerAiConfigured] = useState<boolean | null>(null);

  useEffect(() => {
    void checkApiHealth()
      .then((res) => setServerAiConfigured(res.aiConfigured))
      .catch(() => setServerAiConfigured(false));
  }, []);

  const allPii = documents.flatMap((doc) =>
    (doc.piiFindings ?? scanSensitiveData(doc.rawText)).map((finding) => ({
      ...finding,
      docTitle: doc.title,
    }))
  );

  const controls = [
    {
      name: 'Extension, size (10 MB max), and file signature validation',
      detail: 'Active on client and Express upload endpoint (PDF %PDF- / DOCX ZIP / TXT UTF-8).',
      active: true,
    },
    {
      name: 'Prompt-injection pattern screening',
      detail: 'Active before sending user questions or clauses to the language model.',
      active: true,
    },
    {
      name: 'Sensitive identifier (PII) detection and log redaction',
      detail: 'Active regex scanner masking PAN, Aadhaar-like numbers, IFSC, phone, and emails.',
      active: true,
    },
    {
      name: 'Server-side AI credential isolation',
      detail:
        serverAiConfigured === null
          ? 'Checking server configuration…'
          : serverAiConfigured
          ? 'Active — GEMINI_API_KEY is stored strictly in the server environment.'
          : 'No server GEMINI_API_KEY detected yet; browser never holds API credentials.',
      active: Boolean(serverAiConfigured),
    },
    {
      name: 'At-rest encrypted object storage and antivirus scanning',
      detail: 'Planned for production cloud storage deployment (not active in in-memory session storage).',
      active: false,
    },
  ];

  const userDocs = documents.filter((d) => !d.isDemo);

  return (
    <div className="space-y-6">
      <NoticeStrip
        variant="warning"
        title="Accurate Security Posture"
        message="This dashboard reports strictly what is enforced right now. Encryption at rest and dedicated malware scanning are marked inactive because uploaded files currently process in memory during this session."
      />

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Controls Matrix */}
        <section className="rounded-xl border border-slate-200/90 bg-white p-6 lg:col-span-2">
          <h2 className="flex items-center gap-2 font-display text-sm font-semibold text-[#0B1730]">
            <Shield className="h-4 w-4 text-[#1A9FB0]" aria-hidden="true" />
            Security Controls Status
          </h2>
          <div className="mt-4 divide-y divide-slate-100">
            {controls.map((control) => (
              <div
                key={control.name}
                className="flex flex-col justify-between gap-2 py-3.5 first:pt-1 last:pb-0 sm:flex-row sm:items-start"
              >
                <div className="pr-4">
                  <p className="text-sm font-medium text-[#0B1730]">{control.name}</p>
                  <p className="mt-0.5 text-xs text-slate-500">{control.detail}</p>
                </div>
                <span
                  className={`inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold whitespace-nowrap ${
                    control.active ? 'text-emerald-700' : 'text-amber-700'
                  }`}
                >
                  {control.active ? (
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  {control.active ? 'Active' : 'Not Active'}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* Session & Deletion */}
        <section className="rounded-xl border border-slate-200/90 bg-white p-6">
          <h2 className="flex items-center gap-2 font-display text-sm font-semibold text-[#0B1730]">
            <UserCheck className="h-4 w-4 text-[#1A9FB0]" aria-hidden="true" />
            Session &amp; Access Controls
          </h2>
          <div className="mt-4 border-b border-slate-100 pb-4">
            <p className="text-xs text-slate-500">Current Preview Role</p>
            <p className="mt-0.5 text-sm font-bold text-[#0B1730]">{userRole}</p>
            <button
              onClick={onToggleRole}
              className="mt-3 w-full rounded-lg bg-[#0B1730] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#123B60]"
            >
              Switch to {userRole === 'Standard User' ? 'Legal Reviewer' : 'Standard User'}
            </button>
          </div>

          <div className="mt-4">
            <p className="text-xs font-semibold text-[#0B1730]">Session Document Deletion</p>
            {userDocs.length === 0 ? (
              <p className="mt-2 text-xs text-slate-500">
                No user-uploaded documents are currently stored in this session.
              </p>
            ) : (
              <ul className="mt-2 divide-y divide-slate-100 text-xs">
                {userDocs.map((doc) => (
                  <li key={doc.id} className="flex items-center justify-between gap-2 py-2">
                    <span className="truncate font-medium text-[#0B1730]">{doc.fileName}</span>
                    <button
                      onClick={() => onDeleteDocument(doc.id)}
                      aria-label={`Delete ${doc.fileName}`}
                      className="rounded-md p-1 text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </div>

      {/* PII Detection & Recommendations */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-slate-200/90 bg-white p-6">
          <h3 className="flex items-center gap-2 font-display text-sm font-semibold text-[#0B1730]">
            <ShieldAlert className="h-4 w-4 text-amber-600" aria-hidden="true" />
            Sensitive Data Detected ({allPii.length})
          </h3>
          {allPii.length === 0 ? (
            <p className="mt-3 text-xs text-slate-500">No sensitive identifier patterns found.</p>
          ) : (
            <div className="mt-3 divide-y divide-slate-100 text-xs">
              {allPii.map((item, idx) => (
                <div key={idx} className="flex items-center justify-between gap-3 py-2.5">
                  <div>
                    <p className="font-semibold text-[#0B1730]">{item.type}</p>
                    <p className="text-slate-500">{item.docTitle}</p>
                  </div>
                  <span className="font-mono font-semibold text-amber-800">{item.maskedValue}</span>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-xl border border-slate-200/90 bg-white p-6">
          <h3 className="font-display text-sm font-semibold text-[#0B1730]">
            Security Recommendations
          </h3>
          <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-slate-600">
            <li>• Redact PAN, Aadhaar, and bank account numbers before sharing sensitive contracts externally.</li>
            <li>• Enforce authenticated user accounts and row-level database ownership when moving to persistent PostgreSQL storage.</li>
            <li>• Rotate server API keys periodically and review audit warnings for rejected uploads or suspicious text.</li>
          </ul>
        </section>
      </div>

      {/* Audit Event Log */}
      <section className="rounded-xl border border-slate-200/90 bg-white p-6">
        <h3 className="font-display text-sm font-semibold text-[#0B1730]">
          Security &amp; Document Access Audit Log
        </h3>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="pb-2.5 pr-4 font-semibold">Time</th>
                <th className="pb-2.5 pr-4 font-semibold">Event</th>
                <th className="pb-2.5 pr-4 font-semibold">Redacted Details</th>
                <th className="pb-2.5 font-semibold">Severity</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {auditLogs.map((log) => (
                <tr key={log.id}>
                  <td className="py-2.5 pr-4 font-mono text-slate-500 tabular-nums whitespace-nowrap">
                    {log.time}
                  </td>
                  <td className="py-2.5 pr-4 font-semibold text-[#0B1730] whitespace-nowrap">
                    {log.event}
                  </td>
                  <td className="py-2.5 pr-4 text-slate-600">{log.detail}</td>
                  <td
                    className={`py-2.5 font-semibold ${
                      log.severity === 'Warning' ? 'text-rose-700' : 'text-slate-600'
                    }`}
                  >
                    {log.severity}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
