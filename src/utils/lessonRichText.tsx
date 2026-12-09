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

const isWordBoundary = (ch: string) => !/[\p{L}\p{N}]/u.test(ch);

export function linkClassForUrl(url: string): string {
  if (/^https?:\/\//i.test(url)) return 'rr-inline-link rr-link-ext';
  const clean = url.replace(/^\/ur(?=\/)/, '');
  if (clean.startsWith('/tools/glossary/')) return 'rr-inline-link rr-link-glossary';
  if (clean.startsWith('/tools/') || clean.startsWith('/practice/')) return 'rr-inline-link rr-link-tool';
  return 'rr-inline-link';
}

export const DEFAULT_LESSON_HIGHLIGHTS: LessonHighlightRule[] = [
  { term: 'Fair Value Gap', tone: 'key' },
  { term: 'Order Block', tone: 'key' },
  { term: 'Breaker Block', tone: 'key' },
  { term: 'Market Structure Shift', tone: 'key' },
  { term: 'Dealing Range', tone: 'key' },
  { term: 'Liquidity Sweep', tone: 'key' },
  { term: 'Power of 3', tone: 'key' },
  { term: 'Killzone', tone: 'key' },
  { term: 'Consequent Encroachment', tone: 'level' },
  { term: 'Equilibrium', tone: 'level' },
  { term: 'Optimal Trade Entry', tone: 'level' },
  { term: 'Buy-Side Liquidity', tone: 'level' },
  { term: 'Sell-Side Liquidity', tone: 'level' },
  { term: 'Midnight Open', tone: 'level' },
  { term: 'Displacement', tone: 'confirm' },
  { term: 'Break of Structure', tone: 'confirm' },
  { term: 'Mitigation', tone: 'confirm' },
  { term: 'Invalidation', tone: 'warn' },
  { term: 'Stop-Loss', tone: 'warn' },
  { term: 'Drawdown', tone: 'warn' },
  { term: 'Slippage', tone: 'warn' },
  { term: 'matching engine', tone: 'key' },
  { term: 'queue priority', tone: 'level' },
  { term: 'price-time priority', tone: 'level' },
  { term: 'limit order', tone: 'key' },
  { term: 'market order', tone: 'key' },
  { term: 'pro-rata', tone: 'level' },
  { term: 'liquidity', tone: 'key' },
  { term: 'order book', tone: 'key' },
  { term: 'order matching', tone: 'key' },
  { term: 'candlestick', tone: 'key' },
  { term: 'swing high', tone: 'level' },
  { term: 'swing low', tone: 'level' },
  { term: 'internal structure', tone: 'key' },
  { term: 'external structure', tone: 'key' },
  { term: 'market structure', tone: 'key' },
  { term: 'dealing range', tone: 'key' },
  { term: 'stop hunt', tone: 'warn' },
  { term: 'equal highs', tone: 'level' },
  { term: 'equal lows', tone: 'level' },
  { term: 'turtle soup', tone: 'key' },
  { term: 'draw on liquidity', tone: 'key' },
  { term: 'rejection block', tone: 'key' },
  { term: 'volume imbalance', tone: 'key' },
  { term: 'opening range', tone: 'level' },
  { term: 'opening gap', tone: 'level' },
  { term: 'premarket', tone: 'level' },
  { term: 'weekly profile', tone: 'key' },
  { term: 'quarterly', tone: 'level' },
  { term: 'macro window', tone: 'level' },
  { term: 'chain of custody', tone: 'key' },
  { term: 'SMT divergence', tone: 'confirm' },
  { term: 'standard deviation', tone: 'level' },
  { term: 'silver bullet', tone: 'key' },
  { term: 'New York time', tone: 'level' },
  { term: 'bid-ask spread', tone: 'warn' },
  { term: 'expectancy', tone: 'confirm' },
  { term: 'risk management', tone: 'warn' },
  { term: 'volatility', tone: 'warn' },
  { term: 'stop loss', tone: 'warn' },
  { term: 'rebalancing', tone: 'confirm' },
  { term: 'premium', tone: 'level' },
  { term: 'discount', tone: 'level' },
  { term: 'فیئر ویلیو گیپ', tone: 'key' },
  { term: 'آرڈر بلاک', tone: 'key' },
  { term: 'بریکر بلاک', tone: 'key' },
  { term: 'مارکیٹ اسٹرکچر شفٹ', tone: 'key' },
  { term: 'لیکویڈیٹی سویپ', tone: 'key' },
  { term: 'ڈیلنگ رینج', tone: 'key' },
  { term: 'ایکویلبریم', tone: 'level' },
  { term: 'بائی سائیڈ لیکویڈیٹی', tone: 'level' },
  { term: 'سیل سائیڈ لیکویڈیٹی', tone: 'level' },
  { term: 'ڈسپلیسمنٹ', tone: 'confirm' },
  { term: 'بریک آف اسٹرکچر', tone: 'confirm' },
  { term: 'ابطال', tone: 'warn' },
  { term: 'سلپیج', tone: 'warn' },
  { term: 'ڈرا ڈاؤن', tone: 'warn' },
  { term: 'لیکویڈیٹی', tone: 'key' },
  { term: 'آرڈر بک', tone: 'key' },
  { term: 'کینڈل اسٹک', tone: 'key' },
  { term: 'کینڈل', tone: 'key' },
  { term: 'مارکیٹ اسٹرکچر', tone: 'key' },
  { term: 'مڈنائٹ اوپن', tone: 'level' },
  { term: 'نیویارک وقت', tone: 'level' },
  { term: 'کِل زون', tone: 'key' },
  { term: 'اوپننگ رینج', tone: 'level' },
  { term: 'سوئنگ ہائی', tone: 'level' },
  { term: 'سوئنگ لو', tone: 'level' },
  { term: 'اسپریڈ', tone: 'warn' },
  { term: 'سپریڈ', tone: 'warn' },
  { term: 'فیوچرز', tone: 'level' },
  { term: 'تخفیف', tone: 'confirm' },
  { term: 'ریٹریسمنٹ', tone: 'level' },
  { term: 'اسٹاپ لاس', tone: 'warn' },
  { term: 'رسک مینجمنٹ', tone: 'warn' },
  { term: 'ٹائم فریم', tone: 'level' },
  { term: 'سیشن', tone: 'level' },
  { term: 'انحراف', tone: 'confirm' },
  { term: 'توازن', tone: 'level' },
  { term: 'پریمیم', tone: 'level' },
  { term: 'ڈسکاؤنٹ', tone: 'level' },
];

export function applyDefaultHighlights(
  text: string,
  usedHighlights?: Set<string>,
  preserveLocaleText = false,
): React.ReactNode {
  if (!text) return text;
  const lower = text.toLowerCase();
  let best: { start: number; end: number; term: string; tone: HighlightTone } | null = null;
  for (const hl of DEFAULT_LESSON_HIGHLIGHTS) {
    if (usedHighlights?.has(hl.term)) continue;
    const idx = lower.indexOf(hl.term.toLowerCase());
    if (idx < 0) continue;
    const prev = idx > 0 ? text[idx - 1] : ' ';
    const next = idx + hl.term.length < text.length ? text[idx + hl.term.length] : ' ';
    if (!isWordBoundary(prev) || !isWordBoundary(next)) continue;
    if (!best || idx < best.start || (idx === best.start && hl.term.length > best.term.length)) {
      best = { start: idx, end: idx + hl.term.length, term: hl.term, tone: hl.tone };
    }
  }
  if (!best) return text;
  usedHighlights?.add(best.term);
  const noTranslate = preserveLocaleText || /[\u0600-\u06FF]/.test(text);
  return (
    <>
      {text.slice(0, best.start)}
      <mark className={`hl-${best.tone}`} translate={noTranslate ? 'no' : undefined}>
        {text.slice(best.start, best.end)}
      </mark>
      {text.slice(best.end)}
    </>
  );
}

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

  const activeHighlights = highlights.length > 0 ? highlights : DEFAULT_LESSON_HIGHLIGHTS;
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

  const lower = text.toLowerCase();
  for (const hl of activeHighlights) {
    if (usedHighlights?.has(hl.term)) continue;
    const idx = lower.indexOf(hl.term.toLowerCase());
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

  const noTranslate = preserveLocaleText || /[\u0600-\u06FF]/.test(text);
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
          className={linkClassForUrl(item.url)}
          translate={noTranslate ? 'no' : undefined}
        >
          {exact}
        </a>,
      );
    } else {
      nodes.push(
        <mark
          key={`hl-${idx}-${item.start}`}
          className={`hl-${item.tone || 'key'}`}
          translate={noTranslate ? 'no' : undefined}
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
