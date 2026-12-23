export type PageId =
  | 'landing'
  | 'dashboard'
  | 'upload'
  | 'analysis'
  | 'chatbot'
  | 'risk'
  | 'translator'
  | 'comparison'
  | 'security'
  | 'analytics';

export type RiskLevel = 'High' | 'Medium' | 'Low';

export interface PartyItem {
  role: string;
  name: string;
  ref: string;
}

export interface DateItem {
  label: string;
  value: string;
  ref: string;
}

export interface FinancialItem {
  item: string;
  amount: string;
  ref: string;
}

export interface ResponsibilityItem {
  party: string;
  text: string;
  ref: string;
}

export interface TermItem {
  title: string;
  detail: string;
  ref: string;
}

export interface ClauseItem {
  id: string;
  category: string;
  title: string;
  originalText: string;
  simpleEn: string;
  simpleTe: string;
  page: number;
  paragraph: number;
}

export interface RiskItem {
  id: string;
  category: string;
  level: RiskLevel;
  clauseTitle: string;
  supportingClause: string;
  ref: string;
  explanation: string;
  suggestedQuestion: string;
}

export interface PiiFinding {
  type: string;
  maskedValue: string;
  severity: RiskLevel;
  count?: number;
}

export interface LegalDocument {
  id: string;
  title: string;
  fileName: string;
  fileType: 'PDF' | 'DOCX' | 'TXT';
  fileSize: string;
  fileSizeBytes?: number;
  sha256?: string;
  uploadedAt: string;
  category: string;
  isDemo: boolean;
  pageCount: number;
  status: 'Analyzed' | 'Pending';
  overallRisk: RiskLevel;
  summarySimpleEn: string;
  summaryTelugu: string;
  extractionMethod?: string;
  parties: PartyItem[];
  dates: DateItem[];
  financialObligations: FinancialItem[];
  rightsAndResponsibilities: ResponsibilityItem[];
  termsAndConditions: TermItem[];
  clauses: ClauseItem[];
  risks: RiskItem[];
  piiFindings?: PiiFinding[];
  rawText: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  groundingType?:
    | 'Document-Grounded Answer'
    | 'General Legal Knowledge'
    | 'Insufficient Document Evidence'
    | 'Blocked Input'
    | 'System Greeting'
    | 'Error';
  citations?: string[];
  followUps?: string[];
  timestamp: string;
  sourceMode?: string;
}

export interface AuditLogEntry {
  id: string;
  time: string;
  event: string;
  detail: string;
  severity: 'Info' | 'Warning';
}

export interface TranslationResult {
  translatedText: string;
  simpleInterpretation: string;
  ambiguousTerms: Array<{ term: string; warning: string }>;
  mode: string;
}

export interface ComparisonAnalysis {
  summary: string;
  addedClauses: string[];
  removedClauses: string[];
  modifiedClauses: Array<{ topic: string; before: string; after: string; impact: string }>;
  financialChanges: string[];
  dateChanges: string[];
  obligationChanges: string[];
  riskDelta: string;
  similarityScore: number;
  mode: string;
}
