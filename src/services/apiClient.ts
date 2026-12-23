import type { ComparisonAnalysis, LegalDocument, TranslationResult } from '../types';

export interface RagChatResponse {
  groundingType:
    | 'Document-Grounded Answer'
    | 'General Legal Knowledge'
    | 'Insufficient Document Evidence'
    | 'Blocked Input';
  answer: string;
  citations: string[];
  followUps: string[];
  sourceMode: string;
}

async function parseErrorResponse(res: Response): Promise<string> {
  try {
    const body = await res.json();
    if (typeof body?.error === 'string' && body.error.trim()) {
      return body.error;
    }
  } catch {
    // Ignore non-JSON body
  }
  return `Request failed with status ${res.status}.`;
}

export async function checkApiHealth(): Promise<{ ok: boolean; aiConfigured: boolean }> {
  const res = await fetch('/api/health');
  if (!res.ok) return { ok: false, aiConfigured: false };
  return res.json();
}

export async function uploadAndAnalyzeDocument(file: File): Promise<LegalDocument> {
  const formData = new FormData();
  formData.append('file', file);

  const res = await fetch('/api/analyze-document', {
    method: 'POST',
    body: formData,
  });

  if (!res.ok) {
    throw new Error(await parseErrorResponse(res));
  }

  const data = await res.json();
  return data.document as LegalDocument;
}

export async function askLegalAssistant(payload: {
  question: string;
  documentTitle: string;
  rawText: string;
  language: 'en' | 'te';
}): Promise<RagChatResponse> {
  const res = await fetch('/api/rag/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    throw new Error(await parseErrorResponse(res));
  }

  return res.json();
}

export async function translateLegalClause(payload: {
  text: string;
  direction: 'en-to-te' | 'te-to-en';
}): Promise<TranslationResult> {
  const res = await fetch('/api/translate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    throw new Error(await parseErrorResponse(res));
  }

  return res.json();
}

export async function compareDocumentsSemantic(payload: {
  docATitle: string;
  docAText: string;
  docBTitle: string;
  docBText: string;
}): Promise<Omit<ComparisonAnalysis, 'similarityScore'>> {
  const res = await fetch('/api/compare', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    throw new Error(await parseErrorResponse(res));
  }

  return res.json();
}
