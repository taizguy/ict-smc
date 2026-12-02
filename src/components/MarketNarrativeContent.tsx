import React from 'react';
import {
  Activity,
  ArrowUpRight,
  BookOpen,
  CheckSquare,
  Clock,
  Compass,
  HelpCircle,
  Layers,
  Sliders,
} from 'lucide-react';
import {
  marketNarrativeDocument,
  type MarketNarrativeBlock,
} from '../data/chapters/marketNarrativeLesson';
import { useTranslation } from '../i18n/TranslationProvider';
import { LessonExtract } from './LessonExtract';
import { LessonFaq } from './LessonFaq';
import {
  MarketNarrativeCalculator,
  MarketNarrativeChecklist,
  MarketNarrativeConflictDiagram,
  MarketNarrativeCycleDiagram,
  MarketNarrativeHeroDiagram,
  MarketNarrativeSequence,
  MarketNarrativeTopDownDiagram,
} from './MarketNarrativeVisual';
import { MarketNarrativeScene } from './MarketNarrativeScene';

const ICONS: Record<string, React.ComponentType<{ size?: number; 'aria-hidden'?: boolean | 'true' | 'false' }>> = {
  compass: Compass,
  layers: Layers,
  activity: Activity,
  clock: Clock,
  sliders: Sliders,
  'check-square': CheckSquare,
};

const CONTEXT_LINKS: Array<[string[], string]> = [
  [['Fair Value Gaps', 'Fair Value Gap', 'FVG'], '/learn/fair-value-gaps-fvg-and-consequent-encroachment/'],
  [['Market Structure Shift', 'MSS'], '/learn/market-structure-shift-mss-verified-directional-shift/'],
  [['Draw on Liquidity'], '/learn/draw-on-liquidity/'],
  [['Killzone', 'Killzones'], '/learn/kill-zones-explained/'],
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

export const MarketNarrativeContent: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t, href, locale } = useTranslation();

  const renderBlock = (b: MarketNarrativeBlock, idx: number) => {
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
      return <div key={idx} className="mn-callout">{t(b.text)}</div>;
    }
    if (b.type === 'list' && b.items) {
      return (
        <ul key={idx} className="fvg-list">
          {b.items.map((item) => <li key={item}>{t(item)}</li>)}
        </ul>
      );
    }
    if (b.type === 'table' && b.rows) {
      const [head, ...body] = b.rows;
      return (
        <div key={idx} className="mn-table-wrap">
          <table className="mn-table">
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
    <div className="fvg-document mn-document">
      <details className="mn-toc">
        <summary>
          <BookOpen size={16} aria-hidden="true" />
          <span>{t('Chapter 59 Contents — 6 Sections & FAQ')}</span>
        </summary>
        <ol className="mn-toc-list">
          {marketNarrativeDocument.sections.map((s, i) => (
            <li key={s.number}>
              <a href={`#rr-section-${i}`}>{s.number}. {t(s.title)}</a>
            </li>
          ))}
          <li>
            <a href="#market-narrative-faq">7. {t('Frequently Asked Questions')}</a>
          </li>
        </ol>
      </details>

      {marketNarrativeDocument.sections.map((sec, i) => {
        const Icon = ICONS[sec.icon] || Compass;
        return (
          <section className="rr-text-section fvg-document-section" key={sec.number} id={`rr-section-${i}`}>
            <h2 className="mn-sec-head">
              <span className="mn-sec-icon"><Icon size={17} aria-hidden="true" /></span>
              <span>{t(sec.title)}</span>
            </h2>
            {sec.blocks.map((b, bi) => renderBlock(b, bi))}
            {sec.number === 1 && <MarketNarrativeHeroDiagram />}
            {sec.number === 2 && <MarketNarrativeTopDownDiagram />}
            {sec.number === 3 && <MarketNarrativeCycleDiagram />}
            {sec.number === 5 && <MarketNarrativeConflictDiagram />}
            {sec.number === 6 && (
              <>
                <MarketNarrativeScene staticOnly={staticOnly} />
                <MarketNarrativeSequence staticOnly={staticOnly} />
                <MarketNarrativeCalculator staticOnly={staticOnly} />
                <MarketNarrativeChecklist staticOnly={staticOnly} />
              </>
            )}
          </section>
        );
      })}

      <section className="rr-text-section fvg-document-section" id="market-narrative-faq">
        <h2 className="mn-sec-head">
          <span className="mn-sec-icon"><HelpCircle size={17} aria-hidden="true" /></span>
          <span>{t('Frequently Asked Questions')}</span>
        </h2>
        <div className="fvg-faq">
          {marketNarrativeDocument.faqs.map((faq, fIdx) => (
            <LessonFaq
              key={faq.question}
              id={`market-narrative-faq-${fIdx}`}
              group="market-narrative-faq"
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

export const MarketNarrativeRelatedLinks: React.FC = () => {
  const { t, href } = useTranslation();
  const links = [
    {
      title: 'Previous: Market Alchemy — Studying All-Time Highs',
      path: '/learn/market-alchemy-trading-all-time-highs-ath/',
    },
    {
      title: 'Next: COT Reports — Open Interest and Seasonality',
      path: '/learn/core-content-month-6-swing-trading-mastery/',
    },
    {
      title: 'Complete ICT Top-Down Model & Blueprint',
      path: '/learn/the-complete-ict-top-down-model-and-execution-blueprint/',
    },
    {
      title: 'Kill Zones: London, New York and Asia Windows',
      path: '/learn/kill-zones-explained/',
    },
  ];
  return (
    <nav className="rr-related-reading" aria-label={t('Continue Studying Related Chapters')}>
      <h2>{t('Continue Studying Related Chapters')}</h2>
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
