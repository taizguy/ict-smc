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
  Clock,
  Compass,
  Crosshair,
  GitCompare,
  HelpCircle,
  Info,
  Layers,
  PlayCircle,
  Sparkles,
} from 'lucide-react';
import { bslSslDocument as lesson, bslSslPath, type BslSslBlock } from '../data/chapters/bslSslLesson';
import { useTranslation } from '../i18n/TranslationProvider';
import { LessonExtract } from './LessonExtract';
import { LessonFaq } from './LessonFaq';
import { BslSslVisual, type BslSslVisualKind } from './BslSslVisual';

import { linkClassForUrl, applyDefaultHighlights } from '../utils/lessonRichText';
const iconMap: Record<string, React.ComponentType<{ size?: number; 'aria-hidden'?: boolean }>> = {
  compass: Compass,
  'book-open': BookOpen,
  sparkles: Sparkles,
  layers: Layers,
  'play-circle': PlayCircle,
  calculator: Calculator,
  clock: Clock,
  'git-compare': GitCompare,
  crosshair: Crosshair,
  'alert-triangle': AlertTriangle,
  'check-square': CheckSquare,
  info: Info,
  'help-circle': HelpCircle,
};

const sectionVisuals: Record<number, BslSslVisualKind[]> = {
  1: ['bsl-comic-intro'],
  2: ['bsl-order-anatomy'],
  3: ['bsl-3d-tower'],
  4: ['bsl-tier-hierarchy'],
  5: ['bsl-sequence-sim'],
  6: ['bsl-calculator'],
  7: ['bsl-sweep-vs-accept'],
  8: ['bsl-session-cycle'],
  9: ['bsl-blueprints'],
  10: ['bsl-mistakes-comic'],
  11: ['bsl-checklist-meter'],
};

const contextTerms: Array<[string[], string]> = [
  [['Equal Highs', 'Equal Lows', 'EQH', 'EQL'], '/learn/equal-highs-equal-lows/'],
  [['Liquidity Sweep', 'Stop Hunt'], '/learn/liquidity-sweep-vs-stop-hunt/'],
  [['Fair Value Gap', 'Fair Value Gaps', 'FVG', 'FVGs'], '/learn/fair-value-gaps-fvg-and-consequent-encroachment/'],
  [['Higher-Timeframe Liquidity', 'HTF'], '/learn/htf-liquidity-maps/'],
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
    if (url === bslSslPath) continue;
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

export function BslSslContent({ staticOnly = false }: { staticOnly?: boolean }) {
  const { t, href } = useTranslation();
  const urlCount = new Map<string, number>();
  const usedHighlights = new Set<string>();

  const renderBlock = (block: BslSslBlock, key: string, allowLinks: boolean) => {
    if (block.type === 'paragraph' && block.text) {
      const txt = t(block.text);
      return <p key={key}>{allowLinks ? linkifyText(txt, href, urlCount, 2, usedHighlights) : txt}</p>;
    }
    if (block.type === 'list' && block.items) {
      const Tag = block.ordered ? 'ol' : 'ul';
      return (
        <Tag key={key} className="bsl-list">
          {block.items.map((item, idx) => (
            <li key={idx}>{allowLinks ? linkifyText(t(item), href, urlCount, 1, usedHighlights) : t(item)}</li>
          ))}
        </Tag>
      );
    }
    if (block.type === 'table' && block.rows && block.rows.length > 0) {
      const [header, ...body] = block.rows;
      return (
        <div key={key} className="fvg-table-scroll bsl-table-wrap">
          <table className="bsl-table">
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
    if (block.type === 'callout' && block.text) {
      return (
        <aside key={key} className="bsl-callout">
          {block.title && (
            <div className="bsl-callout-title">
              <Info size={16} aria-hidden="true" />
              <span>{t(block.title)}</span>
            </div>
          )}
          <p>{allowLinks ? linkifyText(t(block.text), href, urlCount, 1, usedHighlights) : t(block.text)}</p>
        </aside>
      );
    }
    return null;
  };

  return (
    <div className="fvg-document bsl-document">
      <section id="key-takeaways" className="fvg-takeaways" aria-labelledby="bsl-takeaways-heading">
        <h2 id="bsl-takeaways-heading">
          <Sparkles size={18} aria-hidden="true" />
          <span>{t('Key Takeaways')}</span>
        </h2>
        <ul className="bsl-list">
          {lesson.takeaways.map((item, idx) => (
            <li key={idx}>{linkifyText(t(item), href, urlCount, 2, usedHighlights)}</li>
          ))}
        </ul>
      <TakeawaysMeta chapterId={1017} /></section>

      <LessonExtract name={`${lesson.h1} — ${t('BSL / SSL Mapping Rule')}`} kind="formula">
        <div className="bsl-formula-box">
          <strong>{t('BSL / SSL Mapping Rule')}:</strong>
          <code itemProp="description">
            {t('BSL Above Highs (Short Stops + Buy-Stops) · SSL Below Lows (Long Stops + Sell-Stops)')}
          </code>
        </div>
      </LessonExtract>

      <nav className="bsl-toc" aria-label={t('On this page')}>
        <details>
          <summary>
            <Bookmark size={16} aria-hidden="true" />
            <span>{t('Chapter Contents')}</span>
            <ChevronDown size={16} aria-hidden="true" style={{ marginInlineStart: 'auto' }} />
          </summary>
          <ol className="bsl-toc-list">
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
            className="rr-text-section fvg-document-section bsl-section"
          >
            <h2 className="bsl-sec-head">
              <span className="bsl-sec-icon" aria-hidden="true">
                <Icon size={17} />
              </span>
              <span>{t(sec.title)}</span>
            </h2>
            {sec.blocks.map((block, bIdx) =>
              renderBlock(block, `s${sec.number}-b${bIdx}`, sec.number >= 2 && sec.number <= 9),
            )}
            {visuals.map((kind) => (
              <BslSslVisual key={kind} kind={kind} staticOnly={staticOnly} />
            ))}
            {sec.number === 12 && (
              <div className="fvg-faq" id="bsl-ssl-faq">
                {lesson.faqs.map((faq, fi) => (
                  <LessonFaq
                    key={fi}
                    id={`bsl-faq-${fi}`}
                    group="bsl-faq"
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

export function BslSslRelatedLinks() {
  const { t, href } = useTranslation();
  const links = [
    { label: 'Study Equal Highs & Equal Lows', url: '/learn/equal-highs-equal-lows/' },
    { label: 'Study Liquidity Sweep vs. Stop Hunt', url: '/learn/liquidity-sweep-vs-stop-hunt/' },
    { label: 'Study Liquidity Engineering & Runs', url: '/learn/liquidity-engineering-and-liquidity-runs/' },
    { label: 'Explore Higher-Timeframe Liquidity Maps', url: '/learn/htf-liquidity-maps/' },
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
