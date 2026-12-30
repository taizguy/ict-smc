import React from 'react';
import {
  Activity,
  ArrowUpRight,
  BookOpen,
  Box,
  CandlestickChart,
  CheckSquare,
  HelpCircle,
  Layers,
  PlayCircle,
  Sliders,
} from 'lucide-react';
import { candlestickBasicsDocument, type CandlestickBasicsBlock } from '../data/chapters/candlestickBasicsLesson';
import { useTranslation } from '../i18n/TranslationProvider';
import { LessonFaq } from './LessonFaq';
import {
  CandlestickBasicsAnimatedSequence,
  CandlestickBasicsCalculator,
  CandlestickBasicsChecklist,
  CandlestickBasicsComics,
  CandlestickBasicsFractalDiagram,
  CandlestickBasicsHeroDiagram,
  CandlestickBasicsOlhcDiagram,
} from './CandlestickBasicsVisual';
import { CandlestickBasicsScene } from './CandlestickBasicsScene';

import { renderLessonRichText, linkClassForUrl } from '../utils/lessonRichText';
const ICONS: Record<string, React.ComponentType<{ size?: number; 'aria-hidden'?: boolean | 'true' | 'false' }>> = {
  candlestick: CandlestickChart,
  layers: Layers,
  box: Box,
  activity: Activity,
  'play-circle': PlayCircle,
  sliders: Sliders,
  'check-square': CheckSquare,
  'help-circle': HelpCircle,
};

const CONTEXT_LINKS: Array<[string[], string]> = [
  [['Power of Three', 'پاور آف تھری'], '/learn/daily-profiles-and-intraday-power-of-three-po3/'],
  [['liquidity sweep', 'لیکویڈیٹی سویپ'], '/learn/liquidity-sweep-vs-stop-hunt/'],
  [['Fair Value Gap', 'FVG', 'فیئر ویلیو گیپ'], '/learn/fair-value-gaps-fvg-and-consequent-encroachment/'],
  [['displacement', 'ڈسپلیسمنٹ'], '/learn/why-candles-form-and-how-displacement-arises/'],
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

export const CandlestickBasicsContent: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t, href } = useTranslation();
  const usedUrls = new Set<string>();
  const usedHighlights = new Set<string>();

  const renderBlock = (b: CandlestickBasicsBlock, idx: number) => {
    if (b.type === 'paragraph' && b.text) return <p key={idx}>{renderRichText(t(b.text), href, usedUrls, usedHighlights)}</p>;
    if (b.type === 'list' && b.items) return <ol key={idx} className="list-decimal pl-5 space-y-2 my-3">{b.items.map((item, ii) => <li key={ii}>{renderRichText(t(item), href, usedUrls, usedHighlights)}</li>)}</ol>;
    if (b.type === 'callout' && b.text) return <div key={idx} className="cb-callout">{t(b.text)}</div>;
    if (b.type === 'table' && b.rows) {
      const [head, ...body] = b.rows;
      return (
        <div key={idx} className="fvg-table-scroll cb-table-wrap">
          <table className="cb-table">
            <thead><tr>{head.map((c) => <th key={c}>{t(c)}</th>)}</tr></thead>
            <tbody>{body.map((r, ri) => <tr key={ri}>{r.map((c, ci) => <td key={ci}>{t(c)}</td>)}</tr>)}</tbody>
          </table>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="fvg-document cb-document">
      <details className="cb-toc">
        <summary>
          <BookOpen size={16} aria-hidden="true" />
          <span>{t('Chapter 6 Contents — 8 Sections')}</span>
        </summary>
        <ol className="cb-toc-list">
          {candlestickBasicsDocument.sections.map((s, i) => (
            <li key={s.number}>
              <a className="rr-inline-link" href={`#${s.number === 8 ? 'candlestick-basics-faq' : `rr-section-${i}`}`}>
                {s.number}. {t(s.title)}
              </a>
            </li>
          ))}
        </ol>
      </details>

      {candlestickBasicsDocument.sections.map((sec, i) => {
        const Icon = ICONS[sec.icon] || CandlestickChart;
        const anchorId = sec.number === 8 ? 'candlestick-basics-faq' : `rr-section-${i}`;
        return (
          <section className="rr-text-section fvg-document-section" key={sec.number} id={anchorId}>
            <h2 className="cb-sec-head">
              <span className="cb-sec-icon"><Icon size={17} aria-hidden="true" /></span>
              <span>{sec.number}. {t(sec.title)}</span>
            </h2>
            {sec.blocks.map((b, bi) => renderBlock(b, bi))}
            {sec.number === 1 && <CandlestickBasicsHeroDiagram />}
            {sec.number === 2 && <CandlestickBasicsOlhcDiagram />}
            {sec.number === 3 && <CandlestickBasicsScene staticOnly={staticOnly} />}
            {sec.number === 4 && (
              <>
                <CandlestickBasicsFractalDiagram />
                <CandlestickBasicsComics />
              </>
            )}
            {sec.number === 5 && <CandlestickBasicsAnimatedSequence staticOnly={staticOnly} />}
            {sec.number === 6 && <CandlestickBasicsCalculator staticOnly={staticOnly} />}
            {sec.number === 7 && <CandlestickBasicsChecklist staticOnly={staticOnly} />}
            {sec.number === 8 && (
              <div className="fvg-faq">
                {candlestickBasicsDocument.faqs.map((faq, fIdx) => (
                  <LessonFaq
                    key={faq.question}
                    id={`candlestick-basics-faq-${fIdx}`}
                    group="candlestick-basics-faq"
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

export const CandlestickBasicsRelatedLinks: React.FC = () => {
  const { t, href } = useTranslation();
  const links = [
    { title: 'Previous: Displacement Candles — How Price Moves', path: '/learn/why-candles-form-and-how-displacement-arises/' },
    { title: 'Next: Forex, Futures & CFDs — Why the Same Chart Differs', path: '/learn/forex-futures-cfd-chart-differences/' },
    { title: 'Study Daily Profiles & Intraday Power of Three (PO3)', path: '/learn/daily-profiles-and-intraday-power-of-three-po3/' },
    { title: 'Study What Is a Swing? The Atom of Structure', path: '/learn/what-is-a-swing-the-atom-of-structure/' },
  ];
  return (
    <nav className="rr-related-reading" aria-label={t('Continue Studying Candlestick Basics')}>
      <h2>{t('Continue Studying Candlestick Basics')}</h2>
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
