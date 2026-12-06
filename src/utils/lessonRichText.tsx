import React from 'react';

export type HighlightTone = 'key' | 'level' | 'confirm' | 'warn';

export interface LessonLinkRule {
  terms: string[];
  url: string;
}

export interface LessonHighlightRule {
  term: string;
  tone: HighlightTone;
}

export interface LessonRichTextOptions {
  href: (path: string) => string;
  usedUrls: Set<string>;
  usedHighlights?: Set<string>;
  links: LessonLinkRule[];
  highlights?: LessonHighlightRule[];
  enableLinks?: boolean;
  preserveLocaleText?: boolean;
}

interface MatchCandidate {
  start: number;
  end: number;
  kind: 'link' | 'highlight';
  url?: string;
  tone?: HighlightTone;
  key: string;
}

const isWordBoundary = (ch: string) => !/[a-zA-Z0-9\u0600-\u06FF]/.test(ch);

/**
 * Renders prose with unique-per-chapter internal links (never linking the same destination URL twice)
 * and restrained semantic highlights while preserving every character verbatim for static audits.
 */
export function renderLessonRichText(
  text: string,
  {
    href,
    usedUrls,
    usedHighlights,
    links,
    highlights = [],
    enableLinks = true,
    preserveLocaleText = false,
  }: LessonRichTextOptions,
): React.ReactNode {
  if (!text) return text;

  const candidates: MatchCandidate[] = [];

  if (enableLinks) {
    for (const rule of links) {
      if (usedUrls.has(rule.url)) continue;
      for (const term of rule.terms) {
        const idx = text.indexOf(term);
        if (idx < 0) continue;
        const prev = idx > 0 ? text[idx - 1] : ' ';
        const next = idx + term.length < text.length ? text[idx + term.length] : ' ';
        if (!isWordBoundary(prev) || !isWordBoundary(next)) continue;
        candidates.push({
          start: idx,
          end: idx + term.length,
          kind: 'link',
          url: rule.url,
          key: rule.url,
        });
        break;
      }
    }
  }

  for (const hl of highlights) {
    if (usedHighlights?.has(hl.term)) continue;
    const idx = text.indexOf(hl.term);
    if (idx < 0) continue;
    const prev = idx > 0 ? text[idx - 1] : ' ';
    const next = idx + hl.term.length < text.length ? text[idx + hl.term.length] : ' ';
    if (!isWordBoundary(prev) || !isWordBoundary(next)) continue;
    candidates.push({
      start: idx,
      end: idx + hl.term.length,
      kind: 'highlight',
      tone: hl.tone,
      key: hl.term,
    });
  }

  if (candidates.length === 0) return text;

  // Prefer earlier start, then links over highlights, then longer phrases
  candidates.sort((a, b) => {
    if (a.start !== b.start) return a.start - b.start;
    if (a.kind !== b.kind) return a.kind === 'link' ? -1 : 1;
    return (b.end - b.start) - (a.end - a.start);
  });

  const chosen: MatchCandidate[] = [];
  let cursor = 0;

  for (const cand of candidates) {
    if (cand.start < cursor) continue;
    if (cand.kind === 'link' && cand.url) {
      if (usedUrls.has(cand.url)) continue;
      usedUrls.add(cand.url);
    } else if (cand.kind === 'highlight') {
      if (usedHighlights?.has(cand.key)) continue;
      usedHighlights?.add(cand.key);
    }
    chosen.push(cand);
    cursor = cand.end;
  }

  if (chosen.length === 0) return text;

  const nodes: React.ReactNode[] = [];
  let pos = 0;
  chosen.forEach((item, idx) => {
    if (item.start > pos) {
      nodes.push(text.slice(pos, item.start));
    }
    const exact = text.slice(item.start, item.end);
    if (item.kind === 'link' && item.url) {
      nodes.push(
        <a
          key={`lnk-${idx}-${item.start}`}
          href={href(item.url)}
          className="rr-inline-link"
          translate={preserveLocaleText ? 'no' : undefined}
        >
          {exact}
        </a>,
      );
    } else {
      nodes.push(
        <mark
          key={`hl-${idx}-${item.start}`}
          className={`hl-${item.tone || 'key'}`}
          translate={preserveLocaleText ? 'no' : undefined}
        >
          {exact}
        </mark>,
      );
    }
    pos = item.end;
  });

  if (pos < text.length) {
    nodes.push(text.slice(pos));
  }

  return <>{nodes}</>;
}
