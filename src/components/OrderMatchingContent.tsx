import React from 'react';
import {
  Activity,
  ArrowUpRight,
  BarChart2,
  BookOpen,
  CheckSquare,
  Coins,
  HelpCircle,
  Layers,
  PlayCircle,
  Sliders,
  TrendingUp,
} from 'lucide-react';
import { orderMatchingDocument, type OrderMatchingBlock } from '../data/chapters/orderMatchingLesson';
import { useTranslation } from '../i18n/TranslationProvider';
import { LessonFaq } from './LessonFaq';
import {
  OrderMatchingAlgorithmDiagram,
  OrderMatchingAnimatedSequence,
  OrderMatchingCalculator,
  OrderMatchingChecklist,
  OrderMatchingComics,
  OrderMatchingCvdDiagram,
  OrderMatchingFeeDiagram,
  OrderMatchingHeroDiagram,
} from './OrderMatchingVisual';
import { OrderMatchingScene } from './OrderMatchingScene';

import { renderLessonRichText, linkClassForUrl } from '../utils/lessonRichText';
const ICONS: Record<string, React.ComponentType<{ size?: number; 'aria-hidden'?: boolean | 'true' | 'false' }>> = {
  layers: Layers,
  coins: Coins,
  'bar-chart': BarChart2,
  activity: Activity,
  'play-circle': PlayCircle,
  sliders: Sliders,
  'trending-up': TrendingUp,
  'check-square': CheckSquare,
  'help-circle': HelpCircle,
};

const CONTEXT_LINKS: Array<[string[], string]> = [
  [['order book', 'آرڈر بک'], '/learn/the-order-book-in-depth/'],
  [['liquidity', 'لیکویڈیٹی'], '/learn/liquidity-the-most-misunderstood-word-in-trading/'],
  [['FVG', 'Fair Value Gap', 'فیئر ویلیو گیپ'], '/learn/fair-value-gaps-fvg-and-consequent-encroachment/'],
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

export const OrderMatchingContent: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t, href } = useTranslation();
  const usedUrls = new Set<string>();
  const usedHighlights = new Set<string>();

  const renderBlock = (b: OrderMatchingBlock, idx: number) => {
    if (b.type === 'paragraph' && b.text) {
      return <p key={idx}>{renderRichText(t(b.text), href, usedUrls, usedHighlights)}</p>;
    }
    if (b.type === 'callout' && b.text) {
      return <div key={idx} className="om-callout">{t(b.text)}</div>;
    }
    if (b.type === 'list' && b.items) {
      return (
        <ul key={idx} className="om-list">
          {b.items.map((item) => <li key={item}>{t(item)}</li>)}
        </ul>
      );
    }
    if (b.type === 'table' && b.rows) {
      const [head, ...body] = b.rows;
      return (
        <div key={idx} className="fvg-table-scroll om-table-wrap">
          <table className="om-table">
            <thead>
              <tr>{head.map((c) => <th key={c}>{t(c)}</th>)}</tr>
            </thead>
            <tbody>
              {body.map((r, ri) => (
                <tr key={ri}>{r.map((c, ci) => <td key={ci}>{t(c)}</td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="fvg-document om-document">
      <details className="om-toc">
        <summary>
          <BookOpen size={16} aria-hidden="true" />
          <span>{t('Chapter 2 Contents — 9 Sections')}</span>
        </summary>
        <ol className="om-toc-list">
          {orderMatchingDocument.sections.map((s, i) => (
            <li key={s.number}>
              <a className="rr-inline-link" href={`#${s.number === 9 ? 'order-matching-faq' : `rr-section-${i}`}`}>
                {s.number}. {t(s.title)}
              </a>
            </li>
          ))}
        </ol>
      </details>

      {orderMatchingDocument.sections.map((sec, i) => {
        const Icon = ICONS[sec.icon] || Layers;
        const anchorId = sec.number === 9 ? 'order-matching-faq' : `rr-section-${i}`;
        return (
          <section className="rr-text-section fvg-document-section" key={sec.number} id={anchorId}>
            <h2 className="om-sec-head">
              <span className="om-sec-icon"><Icon size={17} aria-hidden="true" /></span>
              <span>{sec.number}. {t(sec.title)}</span>
            </h2>
            {sec.blocks.map((b, bi) => renderBlock(b, bi))}
            {sec.number === 1 && <OrderMatchingHeroDiagram />}
            {sec.number === 2 && <OrderMatchingFeeDiagram />}
            {sec.number === 3 && <OrderMatchingScene staticOnly={staticOnly} />}
            {sec.number === 4 && (
              <>
                <OrderMatchingAlgorithmDiagram />
                <OrderMatchingComics />
              </>
            )}
            {sec.number === 5 && <OrderMatchingAnimatedSequence staticOnly={staticOnly} />}
            {sec.number === 6 && <OrderMatchingCalculator staticOnly={staticOnly} />}
            {sec.number === 7 && <OrderMatchingCvdDiagram />}
            {sec.number === 8 && <OrderMatchingChecklist staticOnly={staticOnly} />}
            {sec.number === 9 && (
              <div className="fvg-faq">
                {orderMatchingDocument.faqs.map((faq, fIdx) => (
                  <LessonFaq
                    key={faq.question}
                    id={`order-matching-faq-${fIdx}`}
                    group="order-matching-faq"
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

export const OrderMatchingRelatedLinks: React.FC = () => {
  const { t, href } = useTranslation();
  const links = [
    { title: 'Previous: What Actually Moves Price?', path: '/learn/what-actually-moves-price/' },
    { title: 'Next: Order Book Explained (Depth, DOM & Liquidity)', path: '/learn/the-order-book-in-depth/' },
    { title: 'Study Liquidity: Spreads, Depth & Slippage', path: '/learn/liquidity-the-most-misunderstood-word-in-trading/' },
    { title: 'Study Displacement Candles: How Price Moves', path: '/learn/why-candles-form-and-how-displacement-arises/' },
  ];
  return (
    <nav className="rr-related-reading" aria-label={t('Continue Studying Order Matching')}>
      <h2>{t('Continue Studying Order Matching')}</h2>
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