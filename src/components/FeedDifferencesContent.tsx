import React from 'react';
import {
  Activity,
  ArrowUpRight,
  BookOpen,
  Box,
  CheckSquare,
  Globe,
  HelpCircle,
  Layers,
  PlayCircle,
  Sliders,
} from 'lucide-react';
import { feedDifferencesDocument, type FeedDifferencesBlock } from '../data/chapters/feedDifferencesLesson';
import { useTranslation } from '../i18n/TranslationProvider';
import { LessonFaq } from './LessonFaq';
import {
  FeedDifferencesAnimatedSequence,
  FeedDifferencesBasisDiagram,
  FeedDifferencesCalculator,
  FeedDifferencesChecklist,
  FeedDifferencesComics,
  FeedDifferencesHeroDiagram,
  FeedDifferencesWickDiagram,
} from './FeedDifferencesVisual';
import { FeedDifferencesScene } from './FeedDifferencesScene';

const ICONS: Record<string, React.ComponentType<{ size?: number; 'aria-hidden'?: boolean | 'true' | 'false' }>> = {
  globe: Globe,
  layers: Layers,
  box: Box,
  activity: Activity,
  'play-circle': PlayCircle,
  sliders: Sliders,
  'check-square': CheckSquare,
  'help-circle': HelpCircle,
};

const CONTEXT_LINKS: Array<[string[], string]> = [
  [['Fair Value Gaps', 'FVG', 'فیئر ویلیو گیپ'], '/learn/fair-value-gaps-fvg-and-consequent-encroachment/'],
  [['liquidity', 'لیکویڈیٹی'], '/learn/liquidity-the-most-misunderstood-word-in-trading/'],
  [['order matching', 'آرڈر میچنگ'], '/learn/how-an-exchange-matches-orders/'],
];

function renderRichText(text: string, href: (p: string) => string) {
  for (const [terms, url] of CONTEXT_LINKS) {
    for (const term of terms) {
      const idx = text.indexOf(term);
      if (idx > 0 && idx < text.length - term.length) {
        return (
          <>
            {text.slice(0, idx)}
            <a href={href(url)}>{term}</a>
            {text.slice(idx + term.length)}
          </>
        );
      }
    }
  }
  return text;
}

export const FeedDifferencesContent: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t, href } = useTranslation();

  const renderBlock = (b: FeedDifferencesBlock, idx: number) => {
    if (b.type === 'paragraph' && b.text) return <p key={idx}>{renderRichText(t(b.text), href)}</p>;
    if (b.type === 'callout' && b.text) return <div key={idx} className="fd-callout">{t(b.text)}</div>;
    if (b.type === 'table' && b.rows) {
      const [head, ...body] = b.rows;
      return (
        <div key={idx} className="fd-table-wrap">
          <table className="fd-table">
            <thead><tr>{head.map((c) => <th key={c}>{t(c)}</th>)}</tr></thead>
            <tbody>{body.map((r, ri) => <tr key={ri}>{r.map((c, ci) => <td key={ci}>{t(c)}</td>)}</tr>)}</tbody>
          </table>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="fvg-document fd-document">
      <details className="fd-toc">
        <summary>
          <BookOpen size={16} aria-hidden="true" />
          <span>{t('Chapter 7 Contents — 8 Sections')}</span>
        </summary>
        <ol className="fd-toc-list">
          {feedDifferencesDocument.sections.map((s, i) => (
            <li key={s.number}>
              <a href={`#${s.number === 8 ? 'feed-differences-faq' : `rr-section-${i}`}`}>
                {s.number}. {t(s.title)}
              </a>
            </li>
          ))}
        </ol>
      </details>

      {feedDifferencesDocument.sections.map((sec, i) => {
        const Icon = ICONS[sec.icon] || Globe;
        const anchorId = sec.number === 8 ? 'feed-differences-faq' : `rr-section-${i}`;
        return (
          <section className="rr-text-section fvg-document-section" key={sec.number} id={anchorId}>
            <h2 className="fd-sec-head">
              <span className="fd-sec-icon"><Icon size={17} aria-hidden="true" /></span>
              <span>{sec.number}. {t(sec.title)}</span>
            </h2>
            {sec.blocks.map((b, bi) => renderBlock(b, bi))}
            {sec.number === 1 && <FeedDifferencesHeroDiagram />}
            {sec.number === 2 && <FeedDifferencesBasisDiagram />}
            {sec.number === 3 && <FeedDifferencesScene staticOnly={staticOnly} />}
            {sec.number === 4 && (
              <>
                <FeedDifferencesWickDiagram />
                <FeedDifferencesComics />
              </>
            )}
            {sec.number === 5 && <FeedDifferencesAnimatedSequence staticOnly={staticOnly} />}
            {sec.number === 6 && <FeedDifferencesCalculator staticOnly={staticOnly} />}
            {sec.number === 7 && <FeedDifferencesChecklist staticOnly={staticOnly} />}
            {sec.number === 8 && (
              <div className="fvg-faq">
                {feedDifferencesDocument.faqs.map((faq, fIdx) => (
                  <LessonFaq
                    key={faq.question}
                    id={`feed-differences-faq-${fIdx}`}
                    group="feed-differences-faq"
                    className="fvg-faq-card"
                    question={t(faq.question)}
                  >
                    <p>{t(faq.answer)}</p>
                  </LessonFaq>
                ))}
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
};

export const FeedDifferencesRelatedLinks: React.FC = () => {
  const { t, href } = useTranslation();
  const links = [
    { title: 'Previous: Candlestick Basics for SMC (OHLC, Wicks & Timeframes)', path: '/learn/candlestick-basics-for-smc/' },
    { title: 'Next: Chart Setup — New York Time, Sessions & Data Feeds', path: '/learn/chart-setup-new-york-time/' },
    { title: 'Study Opening Gap Matrices: NDOG, NWOG & CSOD', path: '/learn/opening-gap-matrices-ndog-nwog-csod/' },
    { title: 'Study Liquidity: Spreads, Depth & Slippage', path: '/learn/liquidity-the-most-misunderstood-word-in-trading/' },
  ];
  return (
    <nav className="rr-related-reading" aria-label={t('Continue Studying Data Feeds')}>
      <h2>{t('Continue Studying Data Feeds')}</h2>
      <ul>
        {links.map((item) => (
          <li key={item.path}>
            <a href={href(item.path)}>
              <span>{t(item.title)}</span>
              <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
};
