import React from 'react';
import {
  ArrowUpRight,
  BookOpen,
  Box,
  CheckSquare,
  Flame,
  HelpCircle,
  Layers,
  PlayCircle,
  Sliders,
  Zap,
} from 'lucide-react';
import { displacementDocument, type DisplacementBlock } from '../data/chapters/displacementLesson';
import { useTranslation } from '../i18n/TranslationProvider';
import { LessonFaq } from './LessonFaq';
import {
  DisplacementAnatomyDiagram,
  DisplacementAnimatedSequence,
  DisplacementCalculator,
  DisplacementChecklist,
  DisplacementComics,
  DisplacementHeroDiagram,
  DisplacementSequenceDiagram,
} from './DisplacementVisual';
import { DisplacementScene } from './DisplacementScene';

import { renderLessonRichText, linkClassForUrl } from '../utils/lessonRichText';
const ICONS: Record<string, React.ComponentType<{ size?: number; 'aria-hidden'?: boolean | 'true' | 'false' }>> = {
  flame: Flame,
  zap: Zap,
  box: Box,
  layers: Layers,
  'play-circle': PlayCircle,
  sliders: Sliders,
  'check-square': CheckSquare,
  'help-circle': HelpCircle,
};

const CONTEXT_LINKS: Array<[string[], string]> = [
  [['Fair Value Gap', 'FVG', 'فیئر ویلیو گیپ'], '/learn/fair-value-gaps-fvg-and-consequent-encroachment/'],
  [['Market Structure Shift', 'MSS', 'مارکیٹ اسٹرکچر شفٹ'], '/learn/market-structure-shift-mss-verified-directional-shift/'],
  [['liquidity sweep', 'لیکویڈیٹی سویپ'], '/learn/liquidity-sweep-vs-stop-hunt/'],
  [['order matching', 'آرڈر میچنگ'], '/learn/how-an-exchange-matches-orders/'],
];

function renderRichText(
  text: string,
  href: (p: string) => string,
  usedUrls: Set<string>,
  usedHighlights: Set<string>,
) {
  return renderLessonRichText(text, {
    href,
    usedUrls,
    usedHighlights,
    links: CONTEXT_LINKS.map(([terms, url]) => ({ terms, url })),
  });
}

export const DisplacementContent: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t, href } = useTranslation();
  const usedUrls = new Set<string>();
  const usedHighlights = new Set<string>();

  const renderBlock = (b: DisplacementBlock, idx: number) => {
    if (b.type === 'paragraph' && b.text) {
      return <p key={idx}>{renderRichText(t(b.text), href, usedUrls, usedHighlights)}</p>;
    }
    if (b.type === 'callout' && b.text) {
      return <div key={idx} className="dc-callout">{t(b.text)}</div>;
    }
    if (b.type === 'table' && b.rows) {
      const [head, ...body] = b.rows;
      return (
        <div key={idx} className="fvg-table-scroll dc-table-wrap">
          <table className="dc-table">
            <thead><tr>{head.map((c) => <th key={c}>{t(c)}</th>)}</tr></thead>
            <tbody>{body.map((r, ri) => <tr key={ri}>{r.map((c, ci) => <td key={ci}>{t(c)}</td>)}</tr>)}</tbody>
          </table>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="fvg-document dc-document">
      <details className="dc-toc">
        <summary>
          <BookOpen size={16} aria-hidden="true" />
          <span>{t('Chapter 5 Contents — 8 Sections')}</span>
        </summary>
        <ol className="dc-toc-list">
          {displacementDocument.sections.map((s, i) => (
            <li key={s.number}>
              <a className="rr-inline-link" href={`#${s.number === 8 ? 'displacement-faq' : `rr-section-${i}`}`}>
                {s.number}. {t(s.title)}
              </a>
            </li>
          ))}
        </ol>
      </details>

      {displacementDocument.sections.map((sec, i) => {
        const Icon = ICONS[sec.icon] || Flame;
        const anchorId = sec.number === 8 ? 'displacement-faq' : `rr-section-${i}`;
        return (
          <section className="rr-text-section fvg-document-section" key={sec.number} id={anchorId}>
            <h2 className="dc-sec-head">
              <span className="dc-sec-icon"><Icon size={17} aria-hidden="true" /></span>
              <span>{sec.number}. {t(sec.title)}</span>
            </h2>
            {sec.blocks.map((b, bi) => renderBlock(b, bi))}
            {sec.number === 1 && <DisplacementHeroDiagram />}
            {sec.number === 2 && <DisplacementAnatomyDiagram />}
            {sec.number === 3 && <DisplacementScene staticOnly={staticOnly} />}
            {sec.number === 4 && (
              <>
                <DisplacementSequenceDiagram />
                <DisplacementComics />
              </>
            )}
            {sec.number === 5 && <DisplacementAnimatedSequence staticOnly={staticOnly} />}
            {sec.number === 6 && <DisplacementCalculator staticOnly={staticOnly} />}
            {sec.number === 7 && <DisplacementChecklist staticOnly={staticOnly} />}
            {sec.number === 8 && (
              <div className="fvg-faq">
                {displacementDocument.faqs.map((faq, fIdx) => (
                  <LessonFaq
                    key={faq.question}
                    id={`displacement-faq-${fIdx}`}
                    group="displacement-faq"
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

export const DisplacementRelatedLinks: React.FC = () => {
  const { t, href } = useTranslation();
  const links = [
    { title: 'Study Fair Value Gaps (FVG) & Consequent Encroachment', path: '/learn/fair-value-gaps-fvg-and-consequent-encroachment/' },
    { title: 'Master Market Structure Shift (MSS) & Displacement', path: '/learn/market-structure-shift-mss-verified-directional-shift/' },
    { title: 'Next: Candlestick Basics for SMC (OHLC, Wicks & Timeframes)', path: '/learn/candlestick-basics-for-smc/' },
    { title: 'Review Order Matching: How Exchanges Execute Trades', path: '/learn/how-an-exchange-matches-orders/' },
  ];
  return (
    <nav className="rr-related-reading" aria-label={t('Continue Studying Displacement')}>
      <h2>{t('Continue Studying Displacement')}</h2>
      <ul>
        {links.map((item) => (
          <li key={item.path}>
            <a className={linkClassForUrl(item.path)} href={href(item.path)}>
              <span>{t(item.title)}</span>
              <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
};
