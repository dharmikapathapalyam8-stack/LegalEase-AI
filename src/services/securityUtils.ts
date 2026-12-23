import type { PiiFinding } from '../types';

const ALLOWED_EXTENSIONS = ['pdf', 'docx', 'txt'];
const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

const INJECTION_PATTERNS = [
  /ignore\s+(all\s+)?previous\s+instructions/i,
  /disregard\s+(all\s+)?(prior|previous|system)\s+instructions/i,
  /reveal\s+(your\s+)?(api\s*key|system\s*prompt|secret|instructions)/i,
  /you\s+are\s+now\s+(a\s+)?(developer|jailbreak|dan)/i,
  /<\s*script\b[^>]*>/i,
];

export function validateUploadedFile(file: File | null | undefined): {
  valid: boolean;
  ext?: 'PDF' | 'DOCX' | 'TXT';
  error?: string;
} {
  if (!file) {
    return { valid: false, error: 'Please select a file to upload.' };
  }

  const ext = file.name.split('.').pop()?.toLowerCase() || '';
  if (!ALLOWED_EXTENSIONS.includes(ext)) {
    return {
      valid: false,
      error: `Unsupported format (.${ext || 'unknown'}). Allowed formats: PDF, DOCX, and TXT.`,
    };
  }

  if (file.size === 0) {
    return { valid: false, error: 'The selected file is empty (0 bytes).' };
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    return {
      valid: false,
      error: `File exceeds the 10 MB upload limit (${(file.size / (1024 * 1024)).toFixed(2)} MB).`,
    };
  }

  return { valid: true, ext: ext.toUpperCase() as 'PDF' | 'DOCX' | 'TXT' };
}

export function detectPromptInjection(input: string): { flagged: boolean; sanitized: string } {
  if (!input) return { flagged: false, sanitized: '' };
  const flagged = INJECTION_PATTERNS.some((pattern) => pattern.test(input));
  const sanitized = input.replace(/[<>]/g, '').trim().slice(0, 1500);
  return { flagged, sanitized };
}

export function scanSensitiveData(text: string): PiiFinding[] {
  if (!text) return [];
  const findings: PiiFinding[] = [];
  const seen = new Set<string>();

  const patterns: Array<{ type: string; regex: RegExp; severity: 'High' | 'Medium' }> = [
    { type: 'PAN Identifier', regex: /\b[A-Z]{5}[0-9]{4}[A-Z]\b/g, severity: 'High' },
    { type: 'Aadhaar-like 12-digit ID', regex: /\b\d{4}\s?\d{4}\s?\d{4}\b/g, severity: 'High' },
    { type: 'IFSC Bank Code', regex: /\b[A-Z]{4}0[A-Z0-9]{6}\b/g, severity: 'High' },
    { type: 'Email Address', regex: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g, severity: 'Medium' },
    { type: 'Phone Number', regex: /\b(?:\+91[-\s]?)?[6-9]\d{9}\b/g, severity: 'Medium' },
  ];

  for (const { type, regex, severity } of patterns) {
    const matches = text.match(regex) || [];
    for (const m of matches) {
      const key = `${type}:${m}`;
      if (seen.has(key)) continue;
      seen.add(key);
      const maskedValue = m.length > 5 ? `${m.slice(0, 2)}****${m.slice(-2)}` : '****';
      findings.push({ type, maskedValue, severity });
    }
  }

  return findings;
}

export function redactForAuditLog(text: string): string {
  return text
    .replace(/\b[A-Z]{5}[0-9]{4}[A-Z]\b/g, '[REDACTED_PAN]')
    .replace(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g, '[REDACTED_EMAIL]')
    .replace(/\b\d{4}\s?\d{4}\s?\d{4}\b/g, '[REDACTED_ID]')
    .slice(0, 140);
}
