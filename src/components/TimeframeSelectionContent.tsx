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
  timeframeSelectionDocument,
  type TimeframeSelectionBlock,
} from '../data/chapters/timeframeSelectionLesson';
import { useTranslation } from '../i18n/TranslationProvider';
import { LessonExtract } from './LessonExtract';
import { LessonFaq } from './LessonFaq';
import {
  TimeframeSelectionCalculator,
  TimeframeSelectionChecklist,
  TimeframeSelectionHeroDiagram,
  TimeframeSelectionSequence,
  TimeframeSponsorshipDiagram,
  TimeframeTrapDiagram,
  TimeframeTrendlineDiagram,
} from './TimeframeSelectionVisual';
import { TimeframeSelectionScene } from './TimeframeSelectionScene';

const ICONS: Record<string, React.ComponentType<{ size?: number; 'aria-hidden'?: boolean | 'true' | 'false' }>> = {
  layers: Layers,
  compass: Compass,
  activity: Activity,
  'trending-up': TrendingUp,
  'bar-chart': BarChart2,
  sliders: Sliders,
  'check-square': CheckSquare,
};

const CONTEXT_LINKS: Array<[string[], string]> = [
  [['Top-Down'], '/learn/the-complete-ict-top-down-model-and-execution-blueprint/'],
  [['Fair Value Gap'], '/learn/fair-value-gaps-fvg-and-consequent-encroachment/'],
  [['Order Block'], '/learn/order-blocks-ob-and-mitigation/'],
  [['Liquidity'], '/learn/liquidity-the-most-misunderstood-word-in-trading/'],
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

export const TimeframeSelectionContent: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t, href, locale } = useTranslation();

  const renderBlock = (b: TimeframeSelectionBlock, idx: number) => {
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
      return <div key={idx} className="tfs-callout">{t(b.text)}</div>;
    }
    if (b.type === 'table' && b.rows) {
      const [head, ...body] = b.rows;
      return (
        <div key={idx} className="tfs-table-wrap">
          <table className="tfs-table">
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
    <div className="fvg-document tfs-document">
      <details className="tfs-toc">
        <summary>
          <BookOpen size={16} aria-hidden="true" />
          <span>{t('Chapter 53 Contents — 7 Sections')}</span>
        </summary>
        <ol className="tfs-toc-list">
          {timeframeSelectionDocument.sections.map((s, i) => (
            <li key={s.number}>
              <a href={`#${s.number === 7 ? 'timeframe-selection-faq' : `rr-section-${i}`}`}>
                {s.number}. {t(s.title)}
              </a>
            </li>
          ))}
        </ol>
      </details>

      {timeframeSelectionDocument.sections.map((sec, i) => {
        const Icon = ICONS[sec.icon] || Layers;
        const anchorId = sec.number === 7 ? 'timeframe-selection-faq' : `rr-section-${i}`;
        return (
          <section className="rr-text-section fvg-document-section" key={sec.number} id={anchorId}>
            <h2 className="tfs-sec-head">
              <span className="tfs-sec-icon"><Icon size={17} aria-hidden="true" /></span>
              <span>{sec.number}. {t(sec.title)}</span>
            </h2>
            {sec.blocks.map((b, bi) => renderBlock(b, bi))}
            {sec.number === 1 && <TimeframeSelectionHeroDiagram />}
            {sec.number === 3 && <TimeframeSponsorshipDiagram />}
            {sec.number === 4 && <TimeframeTrendlineDiagram />}
            {sec.number === 5 && <TimeframeTrapDiagram />}
            {sec.number === 6 && (
              <>
                <TimeframeSelectionScene staticOnly={staticOnly} />
                <TimeframeSelectionSequence staticOnly={staticOnly} />
                <TimeframeSelectionCalculator staticOnly={staticOnly} />
              </>
            )}
            {sec.number === 7 && (
              <>
                <TimeframeSelectionChecklist staticOnly={staticOnly} />
                <div className="fvg-faq">
                  {timeframeSelectionDocument.faqs.map((faq, fIdx) => (
                    <LessonFaq
                      key={faq.question}
                      id={`timeframe-selection-faq-${fIdx}`}
                      group="timeframe-selection-faq"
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

export const TimeframeSelectionRelatedLinks: React.FC = () => {
  const { t, href } = useTranslation();
  const links = [
    {
      title: 'Previous: Daily Bias — Building a Directional Plan',
      path: '/learn/daily-bias/',
    },
    {
      title: 'Next: IPDA Lookbacks — 20, 40 and 60 Days',
      path: '/learn/core-content-month-5-quarterly-shifts-and-position-trading/',
    },
    {
      title: 'Top-Down Analysis: Context to Execution',
      path: '/learn/the-complete-ict-top-down-model-and-execution-blueprint/',
    },
    {
      title: 'Displacement Candles: How Price Moves',
      path: '/learn/why-candles-form-and-how-displacement-arises/',
    },
    {
      title: 'Turtle Soup: Failed Breakouts and Rejections',
      path: '/learn/ict-liquidity-turtle-soup-rejection-blocks/',
    },
    {
      title: 'Chain of Custody: Daily to Intraday Price',
      path: '/learn/ict-chain-of-custody-of-price/',
    },
  ];
  return (
    <nav className="rr-related-reading" aria-label={t('Continue Studying Timeframe Selection')}>
      <h2>{t('Continue Studying Timeframe Selection')}</h2>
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
