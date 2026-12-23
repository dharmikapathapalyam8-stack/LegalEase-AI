import React, { useRef, useState } from 'react';
import { CheckCircle2, FileText, Loader2, ShieldCheck, Upload } from 'lucide-react';
import { NoticeStrip, RiskLabel } from '../components/UIPrimitives';
import { uploadAndAnalyzeDocument } from '../services/apiClient';
import { validateUploadedFile } from '../services/securityUtils';
import type { LegalDocument, PageId } from '../types';

const STAGES = [
  'Checking file format, size, and signature bytes',
  'Extracting document text and paragraph references',
  'Scanning for sensitive personal identifiers',
  'Running AI clause extraction, risk radar, and Telugu summary',
];

export default function UploadPage({
  documents,
  onDocumentAdded,
  onSelectDocument,
  onNavigate,
  onLogEvent,
}: {
  documents: LegalDocument[];
  onDocumentAdded: (doc: LegalDocument) => void;
  onSelectDocument: (id: string) => void;
  onNavigate: (page: PageId) => void;
  onLogEvent: (event: string, detail: string, severity?: 'Info' | 'Warning') => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragActive, setDragActive] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [stageIndex, setStageIndex] = useState(0);
  const [error, setError] = useState('');
  const [lastUploaded, setLastUploaded] = useState<LegalDocument | null>(null);

  const handleFile = async (file: File) => {
    setError('');
    setLastUploaded(null);

    const validation = validateUploadedFile(file);
    if (!validation.valid) {
      setError(validation.error || 'File validation failed.');
      onLogEvent(
        'Upload Rejected',
        `${file.name} failed client validation (${validation.error}).`,
        'Warning'
      );
      return;
    }

    setUploading(true);
    setStageIndex(0);
    onLogEvent('Upload Started', `${file.name} (${validation.ext}) queued for server validation.`, 'Info');

    const timer = window.setInterval(() => {
      setStageIndex((prev) => (prev < STAGES.length - 1 ? prev + 1 : prev));
    }, 1100);

    try {
      const analyzed = await uploadAndAnalyzeDocument(file);
      window.clearInterval(timer);
      setStageIndex(STAGES.length - 1);
      setLastUploaded(analyzed);
      onDocumentAdded(analyzed);
      onLogEvent(
        'Document Analyzed',
        `${analyzed.fileName} (${analyzed.fileType}) analyzed with ${analyzed.risks.length} risk items and ${analyzed.piiFindings?.length || 0} PII matches.`,
        'Info'
      );
    } catch (err) {
      window.clearInterval(timer);
      const message = err instanceof Error ? err.message : 'Unable to analyze document.';
      setError(message);
      onLogEvent('Analysis Failed', `${file.name}: ${message}`, 'Warning');
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-6">
      <NoticeStrip
        title="Secure Upload & Analysis"
        message="Accepted formats: PDF, DOCX, and TXT up to 10 MB. Uploaded files are validated on both client and server (extension and content signature check) and analyzed in memory without saving sensitive text to public logs."
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          {/* Drag and Drop Area */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              if (!uploading) setDragActive(true);
            }}
            onDragLeave={() => setDragActive(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragActive(false);
              if (!uploading && e.dataTransfer.files?.[0]) {
                void handleFile(e.dataTransfer.files[0]);
              }
            }}
            onClick={() => !uploading && inputRef.current?.click()}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if ((e.key === 'Enter' || e.key === ' ') && !uploading) {
                e.preventDefault();
                inputRef.current?.click();
              }
            }}
            className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-16 text-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#28C4D8] ${
              dragActive
                ? 'border-[#28C4D8] bg-white'
                : 'border-slate-300 bg-white hover:border-[#123B60]'
            } ${uploading ? 'pointer-events-none opacity-80' : ''}`}
          >
            <input
              ref={inputRef}
              type="file"
              accept=".pdf,.docx,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void handleFile(f);
              }}
            />

            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#0B1730] text-[#28C4D8]">
              {uploading ? (
                <Loader2 className="h-6 w-6 animate-spin" aria-hidden="true" />
              ) : (
                <Upload className="h-6 w-6" aria-hidden="true" />
              )}
            </div>

            <h2 className="mt-4 font-display text-base font-semibold text-[#0B1730]">
              {uploading ? 'Analyzing your document...' : 'Drop a legal document here or click to browse'}
            </h2>
            <p className="mt-1.5 text-xs text-slate-500">
              PDF, DOCX, or TXT · Maximum file size 10 MB
            </p>
            <p className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-[#123B60]">
              <ShieldCheck className="h-4 w-4 text-[#1A9FB0]" aria-hidden="true" />
              Format check, signature check, and PII scan enabled
            </p>
          </div>

          {/* Processing Progress */}
          {uploading && (
            <div className="rounded-xl border border-slate-200 bg-white p-6">
              <div className="flex items-center justify-between text-xs font-semibold text-[#0B1730]">
                <span>{STAGES[stageIndex]}</span>
                <span className="font-mono tabular-nums">{(stageIndex + 1) * 25}%</span>
              </div>
              <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#F4F7FB]">
                <div
                  className="h-full bg-[#123B60] transition-all duration-500"
                  style={{ width: `${(stageIndex + 1) * 25}%` }}
                />
              </div>
              <p className="mt-3 text-xs text-slate-500">
                Processing time depends on document length and page count.
              </p>
            </div>
          )}

          {/* Error */}
          {error && <NoticeStrip variant="error" title="Upload Error" message={error} />}

          {/* Success Preview */}
          {lastUploaded && (
            <div className="rounded-xl border border-emerald-200 bg-white p-6">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" aria-hidden="true" />
                  <div>
                    <h3 className="font-display text-sm font-bold text-[#0B1730]">
                      Analysis Complete: {lastUploaded.fileName}
                    </h3>
                    <p className="mt-1 text-xs text-slate-500">
                      {lastUploaded.fileType} · {lastUploaded.fileSize} · {lastUploaded.pageCount} pages · {lastUploaded.extractionMethod}
                    </p>
                    <div className="mt-2">
                      <RiskLabel level={lastUploaded.overallRisk} />
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => {
                    onSelectDocument(lastUploaded.id);
                    onNavigate('analysis');
                  }}
                  className="rounded-lg bg-[#0B1730] px-4 py-2 text-xs font-semibold text-white whitespace-nowrap hover:bg-[#123B60]"
                >
                  Open Full Analysis
                </button>
              </div>

              <div className="mt-5 border-t border-slate-100 pt-4">
                <p className="text-xs font-semibold text-slate-500">Extracted Text Preview</p>
                <pre className="mt-2 max-h-52 overflow-y-auto whitespace-pre-wrap rounded-lg bg-[#F4F7FB] p-4 font-mono text-xs leading-relaxed text-slate-700">
                  {lastUploaded.rawText.slice(0, 1800)}
                  {lastUploaded.rawText.length > 1800 ? '\n…' : ''}
                </pre>
              </div>
            </div>
          )}
        </div>

        {/* Demonstration Documents */}
        <div className="rounded-xl border border-slate-200/90 bg-white p-6">
          <h3 className="font-display text-sm font-semibold text-[#0B1730]">
            Demonstration Documents
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-slate-500">
            Pre-loaded sample contracts clearly marked for exploring analysis, comparison, risk detection, and Q&amp;A without uploading a file.
          </p>

          <div className="mt-5 divide-y divide-slate-100">
            {documents
              .filter((d) => d.isDemo)
              .map((doc) => (
                <div key={doc.id} className="py-4 first:pt-0 last:pb-0">
                  <div className="flex items-start gap-2.5">
                    <FileText className="mt-0.5 h-4 w-4 shrink-0 text-[#123B60]" aria-hidden="true" />
                    <div className="min-w-0">
                      <p className="text-[13px] font-semibold text-[#0B1730]">{doc.title}</p>
                      <p className="mt-1 text-xs text-slate-500">
                        {doc.fileType} · {doc.pageCount} pages · Demo Sample
                      </p>
                      <div className="mt-2 flex items-center justify-between">
                        <RiskLabel level={doc.overallRisk} />
                        <button
                          onClick={() => {
                            onSelectDocument(doc.id);
                            onNavigate('analysis');
                          }}
                          className="text-xs font-semibold text-[#123B60] hover:text-[#1A9FB0] hover:underline"
                        >
                          Inspect
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
          </div>
        </div>
      </div>
    </div>
  );
}
