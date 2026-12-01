import React from 'react';
import {
  Activity,
  ArrowUpRight,
  BarChart2,
  BookOpen,
  CheckSquare,
  Compass,
  HelpCircle,
  Layers,
  Sliders,
  TrendingUp,
} from 'lucide-react';
import {
  topDownAnalysisDocument,
  type TopDownAnalysisBlock,
} from '../data/chapters/topDownAnalysisLesson';
import { useTranslation } from '../i18n/TranslationProvider';
import { LessonExtract } from './LessonExtract';
import { LessonFaq } from './LessonFaq';
import {
  TopDownCalculator,
  TopDownChecklist,
  TopDownErlIrlDiagram,
  TopDownHeroDiagram,
  TopDownPairingDiagram,
  TopDownSequence,
  TopDownWorkedDiagram,
} from './TopDownAnalysisVisual';
import { TopDownAnalysisScene } from './TopDownAnalysisScene';

const ICONS: Record<string, React.ComponentType<{ size?: number; 'aria-hidden'?: boolean | 'true' | 'false' }>> = {
  layers: Layers,
  compass: Compass,
  activity: Activity,
  'bar-chart': BarChart2,
  sliders: Sliders,
  'check-square': CheckSquare,
  'trending-up': TrendingUp,
  'help-circle': HelpCircle,
};

const CONTEXT_LINKS: Array<[string[], string]> = [
  [['Dealing Range'], '/learn/dealing-range-marking/'],
  [['Higher-Timeframe Liquidity Map'], '/learn/htf-liquidity-maps/'],
  [['Market Structure Shift'], '/learn/market-structure-shift-mss-verified-directional-shift/'],
  [['Fair Value Gap'], '/learn/fair-value-gaps-fvg-and-consequent-encroachment/'],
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

export const TopDownAnalysisContent: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t, href, locale } = useTranslation();

  const renderBlock = (b: TopDownAnalysisBlock, idx: number) => {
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
      return <div key={idx} className="tda-callout">{t(b.text)}</div>;
    }
    if (b.type === 'list' && b.items) {
      return (
        <ul key={idx} className="tda-list">
          {b.items.map((item) => <li key={item}>{t(item)}</li>)}
        </ul>
      );
    }
    if (b.type === 'table' && b.rows) {
      const [head, ...body] = b.rows;
      return (
        <div key={idx} className="tda-table-wrap">
          <table className="tda-table">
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
    <div className="fvg-document tda-document">
      <details className="tda-toc">
        <summary>
          <BookOpen size={16} aria-hidden="true" />
          <span>{t('Chapter 51 Contents — 8 Sections')}</span>
        </summary>
        <ol className="tda-toc-list">
          {topDownAnalysisDocument.sections.map((s, i) => (
            <li key={s.number}>
              <a href={`#${s.number === 8 ? 'top-down-analysis-faq' : `rr-section-${i}`}`}>
                {s.number}. {t(s.title)}
              </a>
            </li>
          ))}
        </ol>
      </details>

      {topDownAnalysisDocument.sections.map((sec, i) => {
        const Icon = ICONS[sec.icon] || Layers;
        const anchorId = sec.number === 8 ? 'top-down-analysis-faq' : `rr-section-${i}`;
        return (
          <section className="rr-text-section fvg-document-section" key={sec.number} id={anchorId}>
            <h2 className="tda-sec-head">
              <span className="tda-sec-icon"><Icon size={17} aria-hidden="true" /></span>
              <span>{sec.number}. {t(sec.title)}</span>
            </h2>
            {sec.blocks.map((b, bi) => renderBlock(b, bi))}
            {sec.number === 1 && <TopDownHeroDiagram />}
            {sec.number === 2 && <TopDownErlIrlDiagram />}
            {sec.number === 4 && <TopDownWorkedDiagram />}
            {sec.number === 5 && (
              <>
                <TopDownAnalysisScene staticOnly={staticOnly} />
                <TopDownSequence staticOnly={staticOnly} />
                <TopDownCalculator staticOnly={staticOnly} />
              </>
            )}
            {sec.number === 6 && <TopDownPairingDiagram />}
            {sec.number === 8 && (
              <>
                <TopDownChecklist staticOnly={staticOnly} />
                <div className="fvg-faq">
                  {topDownAnalysisDocument.faqs.map((faq, fIdx) => (
                    <LessonFaq
                      key={faq.question}
                      id={`top-down-analysis-faq-${fIdx}`}
                      group="top-down-analysis-faq"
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

export const TopDownAnalysisRelatedLinks: React.FC = () => {
  const { t, href } = useTranslation();
  const links = [
    {
      title: 'Next: Daily Bias — Building a Directional Plan',
      path: '/learn/daily-bias/',
    },
    {
      title: 'Timeframe Selection: Higher-Timeframe Context & Traps',
      path: '/learn/core-content-month-3-institutional-sponsorship-and-traps/',
    },
    {
      title: 'IPDA Lookbacks: 20, 40 and 60 Trading Days',
      path: '/learn/core-content-month-5-quarterly-shifts-and-position-trading/',
    },
    {
      title: 'Chain of Custody: Daily to Intraday Price',
      path: '/learn/ict-chain-of-custody-of-price/',
    },
    {
      title: 'Dealing Ranges: Marking the Range That Matters',
      path: '/learn/dealing-range-marking/',
    },
    {
      title: 'ICT 2022 Model: A Time-Based Entry Framework',
      path: '/learn/ict-charter-model-13-2022-youtube-model/',
    },
  ];
  return (
    <nav className="rr-related-reading" aria-label={t('Continue Studying Top-Down Analysis')}>
      <h2>{t('Continue Studying Top-Down Analysis')}</h2>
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
