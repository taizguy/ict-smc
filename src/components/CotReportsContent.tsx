import React from 'react';
import {
  ArrowUpRight,
  BarChart2,
  BookOpen,
  CheckSquare,
  Clock,
  Compass,
  HelpCircle,
  Layers,
  TrendingUp,
} from 'lucide-react';
import {
  cotReportsDocument,
  type CotReportsBlock,
} from '../data/chapters/cotReportsLesson';
import { useTranslation } from '../i18n/TranslationProvider';
import { LessonExtract } from './LessonExtract';
import { LessonFaq } from './LessonFaq';
import {
  CotCalculator,
  CotChecklist,
  CotHeroDiagram,
  CotOiQuadrantsDiagram,
  CotReportsFormatDiagram,
  CotSeasonalityDiagram,
  CotSequence,
} from './CotReportsVisual';
import { CotReportsScene } from './CotReportsScene';

import { renderLessonRichText, linkClassForUrl } from '../utils/lessonRichText';
const ICONS: Record<string, React.ComponentType<{ size?: number; 'aria-hidden'?: boolean | 'true' | 'false' }>> = {
  compass: Compass,
  clock: Clock,
  'bar-chart': BarChart2,
  'trending-up': TrendingUp,
  'check-square': CheckSquare,
};

const CONTEXT_LINKS: Array<[string[], string]> = [
  [['quarterly', 'IPDA'], '/learn/core-content-month-5-quarterly-shifts-and-position-trading/'],
  [['PD arrays', 'PD Array'], '/learn/ict-pd-array-selection-price-delivery-continuum/'],
  [['contract roll', 'continuous price chart'], '/learn/forex-futures-cfd-chart-differences/'],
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

export const CotReportsContent: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t, href, locale } = useTranslation();
  const usedUrls = new Set<string>();
  const usedHighlights = new Set<string>();

  const renderBlock = (b: CotReportsBlock, idx: number) => {
    if (b.type === 'paragraph' && b.text) {
      return <p key={idx}>{renderRichText(t(b.text), href, usedUrls, usedHighlights)}</p>;
    }
    if ((b.type === 'definition' || b.type === 'formula') && b.text && b.name) {
      return (
        <LessonExtract key={idx} name={b.name} kind={b.kind || b.type}>
          <p itemProp="description">{t(b.text)}</p>
        </LessonExtract>
      );
    }
    if (b.type === 'callout' && b.text) {
      return <div key={idx} className="cot-callout">{t(b.text)}</div>;
    }
    if (b.type === 'table' && b.rows) {
      const [head, ...body] = b.rows;
      return (
        <div key={idx} className="fvg-table-scroll cot-table-wrap">
          <table className="cot-table">
            <thead>
              <tr>{head.map((c) => <th key={c}>{t(c)}</th>)}</tr>
            </thead>
            <tbody>
              {body.map((r, ri) => (
                <tr key={ri}>
                  {r.map((c, ci) => <td key={ci}>{t(c)}</td>)}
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
    <div className="fvg-document cot-document">
      <details className="cot-toc">
        <summary>
          <BookOpen size={16} aria-hidden="true" />
          <span>{t('Chapter 60 Contents — 5 Sections & FAQ')}</span>
        </summary>
        <ol className="cot-toc-list">
          {cotReportsDocument.sections.map((s, i) => (
            <li key={s.number}>
              <a className="rr-inline-link" href={`#rr-section-${i}`}>{s.number}. {t(s.title)}</a>
            </li>
          ))}
          <li>
            <a className="rr-inline-link" href="#cot-reports-faq">6. {t('Frequently Asked Questions')}</a>
          </li>
        </ol>
      </details>

      {cotReportsDocument.sections.map((sec, i) => {
        const Icon = ICONS[sec.icon] || Layers;
        return (
          <section className="rr-text-section fvg-document-section" key={sec.number} id={`rr-section-${i}`}>
            <h2 className="cot-sec-head">
              <span className="cot-sec-icon"><Icon size={17} aria-hidden="true" /></span>
              <span>{t(sec.title)}</span>
            </h2>
            {sec.blocks.map((b, bi) => renderBlock(b, bi))}
            {sec.number === 1 && <CotHeroDiagram />}
            {sec.number === 2 && <CotReportsFormatDiagram />}
            {sec.number === 3 && (
              <>
                <CotOiQuadrantsDiagram />
                <CotReportsScene staticOnly={staticOnly} />
              </>
            )}
            {sec.number === 4 && (
              <>
                <CotSeasonalityDiagram />
                <CotCalculator staticOnly={staticOnly} />
              </>
            )}
            {sec.number === 5 && (
              <>
                <CotSequence staticOnly={staticOnly} />
                <CotChecklist staticOnly={staticOnly} />
              </>
            )}
          </section>
        );
      })}

      <section className="rr-text-section fvg-document-section" id="cot-reports-faq">
        <h2 className="cot-sec-head">
          <span className="cot-sec-icon"><HelpCircle size={17} aria-hidden="true" /></span>
          <span>{t('Frequently Asked Questions')}</span>
        </h2>
        <div className="fvg-faq">
          {cotReportsDocument.faqs.map((faq, fIdx) => (
            <LessonFaq
              key={faq.question}
              id={`cot-reports-faq-${fIdx}`}
              group="cot-reports-faq"
              className="fvg-faq-card"
              question={t(faq.question)}
            >
              <p>{t(faq.answer)}</p>
            </LessonFaq>
          ))}
        </div>
      </section>
    </div>
  );
};

export const CotReportsRelatedLinks: React.FC = () => {
  const { t, href } = useTranslation();
  const links = [
    {
      title: 'Previous: Building a Market Narrative — Timeframe, Liquidity, Time',
      path: '/learn/building-market-narrative/',
    },
    {
      title: 'Next: Advanced PD Arrays, Yields & Macro Context',
      path: '/learn/core-content-month-4-advanced-pd-arrays-and-yields/',
    },
    {
      title: 'IPDA Lookbacks: 20, 40 and 60 Days',
      path: '/learn/core-content-month-5-quarterly-shifts-and-position-trading/',
    },
    {
      title: 'Quarterly Theory & Seasonality',
      path: '/learn/quarterly-theory-seasonality/',
    },
  ];
  return (
    <nav className="rr-related-reading" aria-label={t('Continue Studying Related Chapters')}>
      <h2>{t('Continue Studying Related Chapters')}</h2>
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
