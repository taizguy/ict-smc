import React from 'react';
import {
  Activity,
  ArrowUpRight,
  BarChart2,
  BookOpen,
  CheckSquare,
  Clock,
  Compass,
  HelpCircle,
  Layers,
  Sliders,
  TrendingUp,
} from 'lucide-react';
import {
  marketAlchemyDocument,
  type MarketAlchemyBlock,
} from '../data/chapters/marketAlchemyLesson';
import { useTranslation } from '../i18n/TranslationProvider';
import { LessonExtract } from './LessonExtract';
import { LessonFaq } from './LessonFaq';
import {
  MarketAlchemyCalculator,
  MarketAlchemyChecklist,
  MarketAlchemyExitsDiagram,
  MarketAlchemyFibSetupDiagram,
  MarketAlchemyHeroDiagram,
  MarketAlchemyOvershootDiagram,
  MarketAlchemySequence,
} from './MarketAlchemyVisual';
import { MarketAlchemyScene } from './MarketAlchemyScene';

import { renderLessonRichText, linkClassForUrl } from '../utils/lessonRichText';
const ICONS: Record<string, React.ComponentType<{ size?: number; 'aria-hidden'?: boolean | 'true' | 'false' }>> = {
  compass: Compass,
  layers: Layers,
  sliders: Sliders,
  clock: Clock,
  activity: Activity,
  'bar-chart': BarChart2,
  'trending-up': TrendingUp,
  'check-square': CheckSquare,
};

const CONTEXT_LINKS: Array<[string[], string]> = [
  [['opening gaps chapter'], '/learn/opening-gap-matrices-ndog-nwog-csod/'],
  [['order matching lesson'], '/learn/how-an-exchange-matches-orders/'],
  [['fair value gaps', 'Fair Value Gaps'], '/learn/fair-value-gaps-fvg-and-consequent-encroachment/'],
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

export const MarketAlchemyContent: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t, href, locale } = useTranslation();
  const usedUrls = new Set<string>();
  const usedHighlights = new Set<string>();

  const renderBlock = (b: MarketAlchemyBlock, idx: number) => {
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
    if (b.type === 'table' && b.rows) {
      const [head, ...body] = b.rows;
      return (
        <div key={idx} className="fvg-table-scroll ma-table-wrap">
          <table className="ma-table">
            <thead>
              <tr>{head.map((c) => <th key={c}>{t(c)}</th>)}</tr>
            </thead>
            <tbody>
              {body.map((r, ri) => (
                <tr key={ri}>
                  {r.map((c, ci) => (
                    <td key={ci} className={/^-?\d/.test(c.trim()) ? 'mono' : undefined}>
                      {t(c)}
                    </td>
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
    <div className="fvg-document ma-document">
      <details className="ma-toc">
        <summary>
          <BookOpen size={16} aria-hidden="true" />
          <span>{t('Chapter 58 Contents — 9 Sections & FAQ')}</span>
        </summary>
        <ol className="ma-toc-list">
          {marketAlchemyDocument.sections.map((s, i) => (
            <li key={s.number}>
              <a className="rr-inline-link" href={`#rr-section-${i}`}>{s.number}. {t(s.title)}</a>
            </li>
          ))}
          <li>
            <a className="rr-inline-link" href="#market-alchemy-faq">10. {t('Frequently Asked Questions')}</a>
          </li>
        </ol>
      </details>

      {marketAlchemyDocument.sections.map((sec, i) => {
        const Icon = ICONS[sec.icon] || Compass;
        return (
          <section className="rr-text-section fvg-document-section" key={sec.number} id={`rr-section-${i}`}>
            <h2 className="ma-sec-head">
              <span className="ma-sec-icon"><Icon size={17} aria-hidden="true" /></span>
              <span>{t(sec.title)}</span>
            </h2>
            {sec.blocks.map((b, bi) => renderBlock(b, bi))}
            {sec.number === 2 && <MarketAlchemyHeroDiagram />}
            {sec.number === 3 && <MarketAlchemyFibSetupDiagram />}
            {sec.number === 5 && <MarketAlchemyOvershootDiagram />}
            {sec.number === 6 && <MarketAlchemyExitsDiagram />}
            {sec.number === 7 && <MarketAlchemyScene staticOnly={staticOnly} />}
            {sec.number === 9 && (
              <>
                <MarketAlchemySequence staticOnly={staticOnly} />
                <MarketAlchemyCalculator staticOnly={staticOnly} />
                <MarketAlchemyChecklist staticOnly={staticOnly} />
              </>
            )}
          </section>
        );
      })}

      <section className="rr-text-section fvg-document-section" id="market-alchemy-faq">
        <h2 className="ma-sec-head">
          <span className="ma-sec-icon"><HelpCircle size={17} aria-hidden="true" /></span>
          <span>{t('Frequently Asked Questions')}</span>
        </h2>
        <div className="fvg-faq">
          {marketAlchemyDocument.faqs.map((faq, fIdx) => (
            <LessonFaq
              key={faq.question}
              id={`market-alchemy-faq-${fIdx}`}
              group="market-alchemy-faq"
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

export const MarketAlchemyRelatedLinks: React.FC = () => {
  const { t, href } = useTranslation();
  const links = [
    {
      title: 'Previous: Standard Deviation Projections — Targets Beyond the Range',
      path: '/learn/standard-deviation-projections/',
    },
    {
      title: 'Next: Building a Market Narrative — Timeframe, Liquidity, Time',
      path: '/learn/building-market-narrative/',
    },
    {
      title: 'Opening Gap Matrices (NDOG, NWOG, CSOD)',
      path: '/learn/opening-gap-matrices-ndog-nwog-csod/',
    },
    {
      title: 'How an Exchange Matches Orders',
      path: '/learn/how-an-exchange-matches-orders/',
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
