import React from 'react';
import {
  Activity,
  ArrowUpRight,
  BarChart2,
  BookOpen,
  CheckSquare,
  Clock,
  Compass,
  Layers,
  Sliders,
  TrendingUp,
} from 'lucide-react';
import {
  ipdaLookbacksDocument,
  type IpdaLookbacksBlock,
} from '../data/chapters/ipdaLookbacksLesson';
import { useTranslation } from '../i18n/TranslationProvider';
import { LessonExtract } from './LessonExtract';
import { LessonFaq } from './LessonFaq';
import {
  IpdaAllocationDiagram,
  IpdaCastForwardDiagram,
  IpdaHeroDiagram,
  IpdaLookbacksCalculator,
  IpdaLookbacksChecklist,
  IpdaLookbacksSequence,
  IpdaQuarterlyShiftDiagram,
} from './IpdaLookbacksVisual';
import { IpdaLookbacksScene } from './IpdaLookbacksScene';

const ICONS: Record<string, React.ComponentType<{ size?: number; 'aria-hidden'?: boolean | 'true' | 'false' }>> = {
  layers: Layers,
  clock: Clock,
  compass: Compass,
  activity: Activity,
  'bar-chart': BarChart2,
  sliders: Sliders,
  'trending-up': TrendingUp,
  'check-square': CheckSquare,
};

const CONTEXT_LINKS: Array<[string[], string]> = [
  [['Higher-Timeframe'], '/learn/htf-liquidity-maps/'],
  [['Dealing Range'], '/learn/dealing-range-marking/'],
  [['Turtle Soup'], '/learn/ict-liquidity-turtle-soup-rejection-blocks/'],
  [['COT Reports'], '/learn/core-content-month-6-swing-trading-mastery/'],
];

function renderRichText(text: string, href: (p: string) => string) {
  for (const [terms, url] of CONTEXT_LINKS) {
    for (const term of terms) {
      const idx = text.indexOf(term);
      if (idx >= 0 && idx < text.length - term.length) {
        const before = text.slice(0, idx);
        const after = text.slice(idx + term.length);
        const prevChar = idx > 0 ? text[idx - 1] : ' ';
        const nextChar = text[idx + term.length] || ' ';
        if (/[a-zA-Z0-9]/.test(prevChar) || /[a-zA-Z0-9]/.test(nextChar)) continue;
        return (
          <>
            {before}
            <a href={href(url)}>{term}</a>
            {after}
          </>
        );
      }
    }
  }
  return text;
}

export const IpdaLookbacksContent: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t, href, locale } = useTranslation();

  const renderBlock = (b: IpdaLookbacksBlock, idx: number) => {
    if (b.type === 'paragraph' && b.text) {
      return <p key={idx}>{locale === 'en' ? renderRichText(t(b.text), href) : t(b.text)}</p>;
    }
    if ((b.type === 'definition' || b.type === 'formula') && b.text && b.name) {
      return (
        <LessonExtract key={idx} name={b.name} kind={b.kind || b.type}>
          <p itemProp="description">{t(b.text)}</p>
        </LessonExtract>
      );
    }
    if (b.type === 'callout' && b.text) {
      return <div key={idx} className="ipda-callout">{t(b.text)}</div>;
    }
    if (b.type === 'table' && b.rows) {
      const [head, ...body] = b.rows;
      return (
        <div key={idx} className="ipda-table-wrap">
          <table className="ipda-table">
            <thead>
              <tr>{head.map((c) => <th key={c}>{t(c)}</th>)}</tr>
            </thead>
            <tbody>
              {body.map((r, ri) => (
                <tr key={ri}>
                  {r.map((c, ci) => (
                    <td key={ci} className={/^\$?\d/.test(c.trim()) ? 'mono' : undefined}>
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
    <div className="fvg-document ipda-document">
      <details className="ipda-toc">
        <summary>
          <BookOpen size={16} aria-hidden="true" />
          <span>{t('Chapter 54 Contents — 8 Sections')}</span>
        </summary>
        <ol className="ipda-toc-list">
          {ipdaLookbacksDocument.sections.map((s, i) => (
            <li key={s.number}>
              <a href={`#${s.number === 8 ? 'ipda-lookbacks-faq' : `rr-section-${i}`}`}>
                {s.number}. {t(s.title)}
              </a>
            </li>
          ))}
        </ol>
      </details>

      {ipdaLookbacksDocument.sections.map((sec, i) => {
        const Icon = ICONS[sec.icon] || Layers;
        const anchorId = sec.number === 8 ? 'ipda-lookbacks-faq' : `rr-section-${i}`;
        return (
          <section className="rr-text-section fvg-document-section" key={sec.number} id={anchorId}>
            <h2 className="ipda-sec-head" id={sec.number === 2 ? 'ipda-20-day-lookback' : undefined}>
              <span className="ipda-sec-icon"><Icon size={17} aria-hidden="true" /></span>
              <span>{sec.number}. {t(sec.title)}</span>
            </h2>
            {sec.blocks.map((b, bi) => renderBlock(b, bi))}
            {sec.number === 1 && <IpdaHeroDiagram />}
            {sec.number === 3 && <IpdaQuarterlyShiftDiagram />}
            {sec.number === 4 && <IpdaCastForwardDiagram />}
            {sec.number === 6 && (
              <>
                <IpdaLookbacksScene staticOnly={staticOnly} />
                <IpdaLookbacksSequence staticOnly={staticOnly} />
                <IpdaLookbacksCalculator staticOnly={staticOnly} />
              </>
            )}
            {sec.number === 7 && <IpdaAllocationDiagram />}
            {sec.number === 8 && (
              <>
                <IpdaLookbacksChecklist staticOnly={staticOnly} />
                <div className="fvg-faq">
                  {ipdaLookbacksDocument.faqs.map((faq, fIdx) => (
                    <LessonFaq
                      key={faq.question}
                      id={`ipda-lookbacks-faq-${fIdx}`}
                      group="ipda-lookbacks-faq"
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

export const IpdaLookbacksRelatedLinks: React.FC = () => {
  const { t, href } = useTranslation();
  const links = [
    {
      title: 'Previous: Timeframe Selection — Higher-Timeframe Context',
      path: '/learn/core-content-month-3-institutional-sponsorship-and-traps/',
    },
    {
      title: 'Next: Chain of Custody — Daily to Intraday Price',
      path: '/learn/ict-chain-of-custody-of-price/',
    },
    {
      title: 'Higher-Timeframe Liquidity Maps',
      path: '/learn/htf-liquidity-maps/',
    },
    {
      title: 'Dealing Ranges: Marking the Range That Matters',
      path: '/learn/dealing-range-marking/',
    },
    {
      title: 'COT Reports: Open Interest and Seasonality',
      path: '/learn/core-content-month-6-swing-trading-mastery/',
    },
    {
      title: 'Intermarket Analysis: Yields, Rates and Dollar',
      path: '/learn/core-content-month-4-advanced-pd-arrays-and-yields/',
    },
  ];
  return (
    <nav className="rr-related-reading" aria-label={t('Continue Studying IPDA Lookbacks')}>
      <h2>{t('Continue Studying IPDA Lookbacks')}</h2>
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
