import React from 'react';
import {
  Activity,
  ArrowUpRight,
  BarChart2,
  BookOpen,
  CheckSquare,
  Compass,
  Layers,
  Sliders,
  TrendingUp,
} from 'lucide-react';
import {
  dailyBiasDocument,
  type DailyBiasBlock,
} from '../data/chapters/dailyBiasLesson';
import { useTranslation } from '../i18n/TranslationProvider';
import { LessonExtract } from './LessonExtract';
import { LessonFaq } from './LessonFaq';
import {
  DailyBiasCalculator,
  DailyBiasChecklist,
  DailyBiasDolDiagram,
  DailyBiasHeroDiagram,
  DailyBiasInvalidationDiagram,
  DailyBiasPdhPdlDiagram,
  DailyBiasSequence,
} from './DailyBiasVisual';
import { DailyBiasScene } from './DailyBiasScene';

import { renderLessonRichText, linkClassForUrl } from '../utils/lessonRichText';
const ICONS: Record<string, React.ComponentType<{ size?: number; 'aria-hidden'?: boolean | 'true' | 'false' }>> = {
  compass: Compass,
  layers: Layers,
  activity: Activity,
  'bar-chart': BarChart2,
  sliders: Sliders,
  'trending-up': TrendingUp,
  'check-square': CheckSquare,
};

const CONTEXT_LINKS: Array<[string[], string]> = [
  [['Draw on Liquidity'], '/learn/draw-on-liquidity/'],
  [['Market Structure Shift'], '/learn/market-structure-shift-mss-verified-directional-shift/'],
  [['Fair Value Gap'], '/learn/fair-value-gaps-fvg-and-consequent-encroachment/'],
  [['Weekly Profile'], '/learn/the-weekly-profile-and-five-day-delivery-model/'],
  [['Kill Zone'], '/learn/kill-zones-explained/'],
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

export const DailyBiasContent: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t, href, locale } = useTranslation();
  const usedUrls = new Set<string>();
  const usedHighlights = new Set<string>();

  const renderBlock = (b: DailyBiasBlock, idx: number) => {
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
      return <div key={idx} className="db-callout">{t(b.text)}</div>;
    }
    if (b.type === 'list' && b.items) {
      return (
        <ul key={idx} className="db-list">
          {b.items.map((item) => <li key={item}>{t(item)}</li>)}
        </ul>
      );
    }
    if (b.type === 'table' && b.rows) {
      const [head, ...body] = b.rows;
      return (
        <div key={idx} className="fvg-table-scroll db-table-wrap">
          <table className="db-table">
            <thead>
              <tr>{head.map((c) => <th key={c}>{t(c)}</th>)}</tr>
            </thead>
            <tbody>
              {body.map((r, ri) => (
                <tr key={ri}>
                  {r.map((c, ci) => (
                    <td key={ci} className={/^\d/.test(c.trim()) ? 'mono' : undefined}>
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
    <div className="fvg-document db-document">
      <details className="db-toc">
        <summary>
          <BookOpen size={16} aria-hidden="true" />
          <span>{t('Chapter 52 Contents — 7 Sections')}</span>
        </summary>
        <ol className="db-toc-list">
          {dailyBiasDocument.sections.map((s, i) => (
            <li key={s.number}>
              <a className="rr-inline-link" href={`#${s.number === 7 ? 'daily-bias-faq' : `rr-section-${i}`}`}>
                {s.number}. {t(s.title)}
              </a>
            </li>
          ))}
        </ol>
      </details>

      {dailyBiasDocument.sections.map((sec, i) => {
        const Icon = ICONS[sec.icon] || Compass;
        const anchorId = sec.number === 7 ? 'daily-bias-faq' : `rr-section-${i}`;
        return (
          <section className="rr-text-section fvg-document-section" key={sec.number} id={anchorId}>
            <h2 className="db-sec-head">
              <span className="db-sec-icon"><Icon size={17} aria-hidden="true" /></span>
              <span>{sec.number}. {t(sec.title)}</span>
            </h2>
            {sec.blocks.map((b, bi) => renderBlock(b, bi))}
            {sec.number === 1 && <DailyBiasHeroDiagram />}
            {sec.number === 2 && <DailyBiasDolDiagram />}
            {sec.number === 3 && <DailyBiasPdhPdlDiagram />}
            {sec.number === 4 && <DailyBiasInvalidationDiagram />}
            {sec.number === 5 && (
              <>
                <DailyBiasScene staticOnly={staticOnly} />
                <DailyBiasSequence staticOnly={staticOnly} />
                <DailyBiasCalculator staticOnly={staticOnly} />
              </>
            )}
            {sec.number === 7 && (
              <>
                <DailyBiasChecklist staticOnly={staticOnly} />
                <div className="fvg-faq">
                  {dailyBiasDocument.faqs.map((faq, fIdx) => (
                    <LessonFaq
                      key={faq.question}
                      id={`daily-bias-faq-${fIdx}`}
                      group="daily-bias-faq"
                      className="fvg-faq-card"
                      question={t(faq.question)}
                    >
                      <p>{t(faq.answer)}</p>
                    </LessonFaq>
                  ))}
                </div>
              </>
            )}
          </section>
        );
      })}
    </div>
  );
};

export const DailyBiasRelatedLinks: React.FC = () => {
  const { t, href } = useTranslation();
  const links = [
    {
      title: 'Previous: Top-Down Analysis — Context to Execution',
      path: '/learn/the-complete-ict-top-down-model-and-execution-blueprint/',
    },
    {
      title: 'Next: Timeframe Selection — Higher-Timeframe Context',
      path: '/learn/core-content-month-3-institutional-sponsorship-and-traps/',
    },
    {
      title: 'Draw on Liquidity: Choosing the Next Target',
      path: '/learn/draw-on-liquidity/',
    },
    {
      title: 'Daily Profiles and Power of Three (PO3)',
      path: '/learn/daily-profiles-and-intraday-power-of-three-po3/',
    },
    {
      title: 'Weekly Profile: The Five-Day Range',
      path: '/learn/the-weekly-profile-and-five-day-delivery-model/',
    },
    {
      title: 'Chain of Custody: Daily to Intraday Price',
      path: '/learn/ict-chain-of-custody-of-price/',
    },
  ];
  return (
    <nav className="rr-related-reading" aria-label={t('Continue Studying Daily Bias')}>
      <h2>{t('Continue Studying Daily Bias')}</h2>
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
