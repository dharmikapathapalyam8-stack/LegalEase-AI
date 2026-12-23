import type { LegalDocument } from '../types';

export interface LineDiffResult {
  added: string[];
  removed: string[];
  unchanged: string[];
  financialChanges: string[];
  dateChanges: string[];
  similarityScore: number;
}

export function computeLineDiff(docA?: LegalDocument, docB?: LegalDocument): LineDiffResult {
  const linesA = (docA?.rawText || '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  const linesB = (docB?.rawText || '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const setA = new Set(linesA);
  const setB = new Set(linesB);

  const removed = linesA.filter((l) => !setB.has(l));
  const added = linesB.filter((l) => !setA.has(l));
  const unchanged = linesA.filter((l) => setB.has(l));

  const financialChanges = [...removed, ...added].filter((l) =>
    /₹|\$|rs\.?|rent|fee|deposit|salary|penalty|bond|amount/i.test(l)
  );
  const dateChanges = [...removed, ...added].filter((l) =>
    /month|day|year|202\d|notice|lock-in|april|june|january|november|deadline/i.test(l)
  );

  const denom = linesA.length + linesB.length;
  const similarityScore =
    denom === 0 ? 100 : Math.round(((2 * unchanged.length) / denom) * 100);

  return {
    added,
    removed,
    unchanged,
    financialChanges,
    dateChanges,
    similarityScore,
  };
}
