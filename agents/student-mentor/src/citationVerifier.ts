import crypto from 'node:crypto';
import { CorpusStore, normalizeRoutePath } from './corpusStore.ts';
import type { AuditFinding, BrainConcept, VerbatimCitation } from './types.ts';

export interface CitationVerificationResult {
  valid: boolean;
  reason?: 'unvisited_route' | 'quote_not_found' | 'empty_quote';
  normalizedRoute?: string;
}

export function normalizeForCitationMatch(text: string): string {
  return text
    .normalize('NFKC')
    .replace(/\u00a0/g, ' ')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201c\u201d]/g, '"')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

function recordCitationFinding(
  findings: AuditFinding[] | undefined,
  route: string,
  severity: AuditFinding['severity'],
  message: string,
  details: Record<string, unknown>,
): void {
  if (!findings) return;
  findings.push({
    id: crypto.randomUUID(),
    severity,
    category: 'citation_leak',
    route,
    message,
    details,
    timestamp: new Date().toISOString(),
  });
}

export function verifyCitation(
  citation: VerbatimCitation,
  corpus: CorpusStore,
  visitedRoutesUpToNow?: Iterable<string>,
  findings?: AuditFinding[],
): CitationVerificationResult {
  const normalizedQuote = normalizeForCitationMatch(citation.quote ?? '');
  const normalizedRoute = normalizeRoutePath(citation.url ?? '');

  if (!normalizedQuote) {
    recordCitationFinding(
      findings,
      normalizedRoute,
      'high',
      `Rejected empty verbatim citation for ${normalizedRoute}`,
      { url: citation.url, heading: citation.heading, reason: 'empty_quote' },
    );
    return { valid: false, reason: 'empty_quote', normalizedRoute };
  }

  if (visitedRoutesUpToNow !== undefined) {
    const allowedSet = new Set(Array.from(visitedRoutesUpToNow, (r) => normalizeRoutePath(r)));
    if (!allowedSet.has(normalizedRoute)) {
      recordCitationFinding(
        findings,
        normalizedRoute,
        'critical',
        `Citation references unvisited route ${normalizedRoute}`,
        { url: citation.url, heading: citation.heading, quote: citation.quote, reason: 'unvisited_route' },
      );
      return { valid: false, reason: 'unvisited_route', normalizedRoute };
    }
  }

  const entry = corpus.getEntry(normalizedRoute);
  if (!entry) {
    recordCitationFinding(
      findings,
      normalizedRoute,
      'critical',
      `Citation route ${normalizedRoute} is absent from visited-corpus`,
      { url: citation.url, heading: citation.heading, quote: citation.quote, reason: 'unvisited_route' },
    );
    return { valid: false, reason: 'unvisited_route', normalizedRoute };
  }

  const normalizedCorpusText = normalizeForCitationMatch(entry.normalizedText);
  if (!normalizedCorpusText.includes(normalizedQuote)) {
    recordCitationFinding(
      findings,
      normalizedRoute,
      'high',
      `Rejected non-verbatim or hallucinated quote for ${normalizedRoute}`,
      { url: citation.url, heading: citation.heading, quote: citation.quote, reason: 'quote_not_found' },
    );
    return { valid: false, reason: 'quote_not_found', normalizedRoute };
  }

  return { valid: true, normalizedRoute };
}

export function verifyAndFilterConcepts(
  concepts: BrainConcept[],
  corpus: CorpusStore,
  visitedRoutesUpToNow: Iterable<string>,
  findings: AuditFinding[],
): { verifiedConcepts: BrainConcept[]; rejectedCitations: number } {
  let rejectedCitations = 0;
  const verifiedConcepts: BrainConcept[] = [];

  for (const concept of concepts) {
    const validCitations: VerbatimCitation[] = [];
    for (const citation of concept.citations) {
      const result = verifyCitation(citation, corpus, visitedRoutesUpToNow, findings);
      if (result.valid) {
        validCitations.push(citation);
      } else {
        rejectedCitations++;
      }
    }

    if (validCitations.length > 0) {
      verifiedConcepts.push({
        ...concept,
        citations: validCitations,
      });
    }
  }

  return { verifiedConcepts, rejectedCitations };
}
