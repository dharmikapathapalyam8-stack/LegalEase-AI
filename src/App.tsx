import React, { useState } from 'react';
import Sidebar, { NAV_ITEMS } from './components/Sidebar';
import TopBar from './components/TopBar';
import { SAMPLE_DOCUMENTS } from './data/sampleDocuments';
import AnalysisPage from './pages/AnalysisPage';
import AnalyticsPage from './pages/AnalyticsPage';
import ChatbotPage from './pages/ChatbotPage';
import ComparisonPage from './pages/ComparisonPage';
import CybersecurityPage from './pages/CybersecurityPage';
import DashboardPage from './pages/DashboardPage';
import LandingPage from './pages/LandingPage';
import RiskDetectionPage from './pages/RiskDetectionPage';
import TranslatorPage from './pages/TranslatorPage';
import UploadPage from './pages/UploadPage';
import type { AuditLogEntry, LegalDocument, PageId } from './types';

function formatTimeNow(): string {
  return new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
}

export default function App() {
  const [activePage, setActivePage] = useState<PageId>('landing');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [documents, setDocuments] = useState<LegalDocument[]>(SAMPLE_DOCUMENTS);
  const [selectedDocId, setSelectedDocId] = useState<string>(SAMPLE_DOCUMENTS[0].id);
  const [userRole, setUserRole] = useState<'Standard User' | 'Legal Reviewer'>('Standard User');
  const [toast, setToast] = useState<string>('');
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([
    {
      id: 'init-1',
      time: '10:15',
      event: 'Workspace Ready',
      detail: 'Loaded 3 clearly labelled demonstration contracts.',
      severity: 'Info',
    },
    {
      id: 'init-2',
      time: '10:16',
      event: 'Safeguards Active',
      detail: 'File signature checks, PII masking, and prompt-injection filters enabled.',
      severity: 'Info',
    },
  ]);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(''), 3200);
  };

  const handleLogEvent = (
    event: string,
    detail: string,
    severity: 'Info' | 'Warning' = 'Info'
  ) => {
    setAuditLogs((prev) => [
      { id: `${Date.now()}-${prev.length}`, time: formatTimeNow(), event, detail, severity },
      ...prev,
    ]);
  };

  const handleDocumentAdded = (newDoc: LegalDocument) => {
    setDocuments((prev) => [newDoc, ...prev]);
    setSelectedDocId(newDoc.id);
    showToast(`Analyzed "${newDoc.fileName}".`);
  };

  const handleDeleteDocument = (id: string) => {
    const target = documents.find((d) => d.id === id);
    setDocuments((prev) => prev.filter((d) => d.id !== id));
    if (selectedDocId === id) {
      setSelectedDocId(SAMPLE_DOCUMENTS[0].id);
    }
    handleLogEvent(
      'Document Deleted',
      `Removed "${target?.fileName || 'uploaded file'}" from active session.`,
      'Info'
    );
    showToast('Document removed from active session.');
  };

  const selectedDocument = documents.find((d) => d.id === selectedDocId) || documents[0];
  const pageTitle = NAV_ITEMS.find((n) => n.id === activePage)?.label || 'LegalEase AI';

  if (activePage === 'landing') {
    return (
      <>
        <LandingPage onNavigate={setActivePage} />
        {toast && (
          <div className="fixed bottom-5 right-5 z-50 rounded-lg bg-[#0B1730] px-4 py-3 text-xs font-medium text-white shadow-lg">
            {toast}
          </div>
        )}
      </>
    );
  }

  return (
    <div className="flex min-h-screen bg-[#F4F7FB] text-[#0B1730]">
      <Sidebar
        activePage={activePage}
        onNavigate={setActivePage}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        userRole={userRole}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar
          pageTitle={pageTitle}
          documents={documents}
          selectedDocId={selectedDocId}
          onSelectDoc={setSelectedDocId}
          onOpenMenu={() => setSidebarOpen(true)}
          onNavigate={setActivePage}
        />

        <main className="mx-auto w-full max-w-[1440px] flex-1 p-4 sm:p-6 lg:p-8">
          {activePage === 'dashboard' && (
            <DashboardPage
              documents={documents}
              auditLogs={auditLogs}
              onNavigate={setActivePage}
              onSelectDocument={setSelectedDocId}
            />
          )}
          {activePage === 'upload' && (
            <UploadPage
              documents={documents}
              onDocumentAdded={handleDocumentAdded}
              onSelectDocument={setSelectedDocId}
              onNavigate={setActivePage}
              onLogEvent={handleLogEvent}
            />
          )}
          {activePage === 'analysis' && (
            <AnalysisPage document={selectedDocument} onNavigate={setActivePage} />
          )}
          {activePage === 'chatbot' && (
            <ChatbotPage document={selectedDocument} onLogEvent={handleLogEvent} />
          )}
          {activePage === 'risk' && <RiskDetectionPage document={selectedDocument} />}
          {activePage === 'translator' && <TranslatorPage />}
          {activePage === 'comparison' && <ComparisonPage documents={documents} />}
          {activePage === 'security' && (
            <CybersecurityPage
              documents={documents}
              auditLogs={auditLogs}
              userRole={userRole}
              onToggleRole={() =>
                setUserRole((prev) =>
                  prev === 'Standard User' ? 'Legal Reviewer' : 'Standard User'
                )
              }
              onDeleteDocument={handleDeleteDocument}
            />
          )}
          {activePage === 'analytics' && <AnalyticsPage documents={documents} />}
        </main>
      </div>

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 rounded-lg bg-[#0B1730] px-4 py-3 text-xs font-medium text-white shadow-lg"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
