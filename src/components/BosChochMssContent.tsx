import { TakeawaysMeta } from './ChapterTakeaways';
import React from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  Bookmark,
  BookOpen,
  Calculator,
  CheckSquare,
  ChevronDown,
  Compass,
  GitCompare,
  HelpCircle,
  Layers,
  PlayCircle,
  Sparkles,
} from 'lucide-react';
import { bosChochMssDocument as lesson, bosChochMssPath, type BosChochMssBlock } from '../data/chapters/bosChochMssLesson';
import { useTranslation } from '../i18n/TranslationProvider';
import { LessonExtract } from './LessonExtract';
import { LessonFaq } from './LessonFaq';
import { BosChochMssVisual, type BosChochMssVisualKind } from './BosChochMssVisual';

import { linkClassForUrl, applyDefaultHighlights } from '../utils/lessonRichText';
const iconMap: Record<string, React.ComponentType<{ size?: number; 'aria-hidden'?: boolean }>> = {
  compass: Compass,
  'book-open': BookOpen,
  sparkles: Sparkles,
  layers: Layers,
  'play-circle': PlayCircle,
  calculator: Calculator,
  'git-compare': GitCompare,
  'alert-triangle': AlertTriangle,
  'check-square': CheckSquare,
  'help-circle': HelpCircle,
};

const sectionVisuals: Record<number, BosChochMssVisualKind[]> = {
  1: ['bcm-comic-intro'],
  2: ['bcm-geometry'],
  3: ['bcm-3d-compare'],
  4: ['bcm-sequence-sim'],
  5: ['bcm-classifier'],
  6: ['bcm-mtf-align'],
  7: ['bcm-blueprints'],
  8: ['bcm-mistakes-comic'],
  9: ['bcm-checklist-meter'],
};

const contextTerms: Array<[string[], string]> = [
  [['Break of Structure', 'BOS'], '/learn/break-of-structure-bos-trend-continuation/'],
  [['Change of Character', 'CHoCH'], '/learn/change-of-character-choch-the-first-warning/'],
  [['Market Structure Shift', 'MSS'], '/learn/market-structure-shift-mss-verified-directional-shift/'],
  [['Fair Value Gap', 'FVG'], '/learn/fair-value-gaps-fvg-and-consequent-encroachment/'],
  [['Chart Lab'], '/tools/chartlab/'],
];

function linkifyText(
  text: string,
  href: (p: string) => string,
  urlCount: Map<string, number>,
  maxLinks = 2,
  usedHighlights?: Set<string>,): React.ReactNode {
  const matches: Array<{ start: number; end: number; url: string; raw: string }> = [];
  for (const [terms, url] of contextTerms) {
    if (url === bosChochMssPath) continue;
    if ((urlCount.get(url) || 0) >= 1) continue;
    for (const term of terms) {
      const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const rx = new RegExp(`(?<![A-Za-z0-9])${escaped}(?![A-Za-z0-9])`);
      const m = rx.exec(text);
      if (m && m.index !== undefined) {
        matches.push({ start: m.index, end: m.index + m[0].length, url, raw: m[0] });
        break;
      }
    }
  }
  matches.sort((a, b) => a.start - b.start);
  const picked: typeof matches = [];
  let cursor = 0;
  for (const m of matches) {
    if (picked.length >= maxLinks) break;
    if (m.start >= cursor && (urlCount.get(m.url) || 0) < 1) {
      picked.push(m);
      urlCount.set(m.url, (urlCount.get(m.url) || 0) + 1);
      cursor = m.end;
    }
  }
  if (!picked.length) return usedHighlights ? applyDefaultHighlights(text, usedHighlights) : text;
  const parts: React.ReactNode[] = [];
  let pos = 0;
  picked.forEach((m, i) => {
    if (m.start > pos) parts.push(<React.Fragment key={`pre-${i}`}>{usedHighlights ? applyDefaultHighlights(text.slice(pos, m.start), usedHighlights) : text.slice(pos, m.start)}</React.Fragment>);
    parts.push(
      <a key={`${m.url}-${i}`} className={`fvg-context-link ${linkClassForUrl(m.url)}`} href={href(m.url)}>
        {m.raw}
      </a>,
    );
    pos = m.end;
  });
  if (pos < text.length) parts.push(<React.Fragment key="tail">{usedHighlights ? applyDefaultHighlights(text.slice(pos), usedHighlights) : text.slice(pos)}</React.Fragment>);
  return <>{parts}</>;
}

export function BosChochMssContent({ staticOnly = false }: { staticOnly?: boolean }) {
  const { t, href } = useTranslation();
  const urlCount = new Map<string, number>();
  const usedHighlights = new Set<string>();

  const renderBlock = (block: BosChochMssBlock, key: string, allowLinks: boolean) => {
    if (block.type === 'paragraph' && block.text) {
      const txt = t(block.text);
      return <p key={key}>{allowLinks ? linkifyText(txt, href, urlCount, 2, usedHighlights) : txt}</p>;
    }
    if (block.type === 'table' && block.rows && block.rows.length > 0) {
      const [header, ...body] = block.rows;
      return (
        <div key={key} className="fvg-table-scroll bcm-table-wrap">
          <table className="bcm-table">
            <thead>
              <tr>
                {header.map((cell, ci) => (
                  <th key={ci}>{t(cell)}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {body.map((row, ri) => (
                <tr key={ri}>
                  {row.map((cell, ci) => (
                    <td key={ci}>{t(cell)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="fvg-document bcm-document">
      <section id="key-takeaways" className="fvg-takeaways" aria-labelledby="bcm-takeaways-heading">
        <h2 id="bcm-takeaways-heading">
          <Sparkles size={18} aria-hidden="true" />
          <span>{t('Key Takeaways')}</span>
        </h2>
        <ul className="bcm-list">
          {lesson.takeaways.map((item, idx) => (
            <li key={idx}>{linkifyText(t(item), href, urlCount, 2, usedHighlights)}</li>
          ))}
        </ul>
      <TakeawaysMeta chapterId={1015} /></section>

      <LessonExtract name={`${lesson.h1} — ${t('Break Classification Rule')}`} kind="formula">
        <div className="bcm-formula-box">
          <strong>{t('Break Classification Rule')}:</strong>
          <code itemProp="description">
            {t('BOS = With-Trend Continuation · CHoCH = First Counter-Trend Warning · MSS = Sweep + Displacement Shift')}
          </code>
        </div>
      </LessonExtract>

      <nav className="bcm-toc" aria-label={t('On this page')}>
        <details>
          <summary>
            <Bookmark size={16} aria-hidden="true" />
            <span>{t('Chapter Contents')}</span>
            <ChevronDown size={16} aria-hidden="true" style={{ marginInlineStart: 'auto' }} />
          </summary>
          <ol className="bcm-toc-list">
            {lesson.sections.map((sec, idx) => (
              <li key={sec.number}>
                <a className="rr-inline-link" href={`#rr-section-${idx}`}>{t(sec.title)}</a>
              </li>
            ))}
          </ol>
        </details>
      </nav>

      {lesson.sections.map((sec, idx) => {
        const Icon = iconMap[sec.icon] || BookOpen;
        const visuals = sectionVisuals[sec.number] || [];
        return (
          <section
            key={sec.number}
            id={`rr-section-${idx}`}
            className="rr-text-section fvg-document-section bcm-section"
          >
            <h2 className="bcm-sec-head">
              <span className="bcm-sec-icon" aria-hidden="true">
                <Icon size={17} />
              </span>
              <span>{t(sec.title)}</span>
            </h2>
            {sec.blocks.map((block, bIdx) =>
              renderBlock(block, `s${sec.number}-b${bIdx}`, sec.number >= 2 && sec.number <= 8),
            )}
            {visuals.map((kind) => (
              <BosChochMssVisual key={kind} kind={kind} staticOnly={staticOnly} />
            ))}
            {sec.number === 10 && (
              <div className="fvg-faq" id="bos-choch-mss-faq">
                {lesson.faqs.map((faq, fi) => (
                  <LessonFaq
                    key={fi}
                    id={`bcm-faq-${fi}`}
                    group="bcm-faq"
                    className="fvg-faq-card"
                    question={t(faq.question)}
                  >
                    <p>{linkifyText(t(faq.answer), href, urlCount, 1, usedHighlights)}</p>
                  </LessonFaq>
                ))}
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}

export function BosChochMssRelatedLinks() {
  const { t, href } = useTranslation();
  const links = [
    { label: 'Study Break of Structure (BOS)', url: '/learn/break-of-structure-bos-trend-continuation/' },
    { label: 'Study Change of Character (CHoCH)', url: '/learn/change-of-character-choch-the-first-warning/' },
    { label: 'Study Market Structure Shift (MSS)', url: '/learn/market-structure-shift-mss-verified-directional-shift/' },
    { label: 'Study Dealing Ranges', url: '/learn/dealing-range-marking/' },
    { label: 'Practice in the Guided Chart Lab', url: '/tools/chartlab/' },
  ];
  return (
    <nav className="rr-related-reading" aria-label={t('Continue Studying')}>
      <h2>{t('Continue Studying')}</h2>
      <ul>
        {links.map((l) => (
          <li key={l.url}>
            <a className="fvg-context-link" href={href(l.url)}>
              <span>{t(l.label)}</span>
              <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
