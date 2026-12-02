import React from 'react';
import {
  Activity,
  ArrowUpRight,
  BookOpen,
  CheckSquare,
  Compass,
  HelpCircle,
  Layers,
  Sliders,
  TrendingUp,
} from 'lucide-react';
import {
  stdDevProjectionsDocument,
  type StdDevProjectionsBlock,
} from '../data/chapters/stdDevProjectionsLesson';
import { useTranslation } from '../i18n/TranslationProvider';
import { LessonExtract } from './LessonExtract';
import { LessonFaq } from './LessonFaq';
import {
  StdDevAnchorsDiagram,
  StdDevCalculator,
  StdDevChecklist,
  StdDevConfluenceDiagram,
  StdDevHeroDiagram,
  StdDevMathDiagram,
  StdDevSequence,
} from './StdDevProjectionsVisual';
import { StdDevProjectionsScene } from './StdDevProjectionsScene';

const ICONS: Record<string, React.ComponentType<{ size?: number; 'aria-hidden'?: boolean | 'true' | 'false' }>> = {
  layers: Layers,
  sliders: Sliders,
  compass: Compass,
  'trending-up': TrendingUp,
  activity: Activity,
  'check-square': CheckSquare,
};

const CONTEXT_LINKS: Array<[string[], string]> = [
  [['Market Structure Shift', 'MSS'], '/learn/market-structure-shift-mss-verified-directional-shift/'],
  [['Fair Value Gap', 'FVG'], '/learn/fair-value-gaps-fvg-and-consequent-encroachment/'],
  [['Dealing Range', 'dealing range'], '/learn/dealing-range-marking/'],
  [['All-Time Highs', 'opening gap'], '/learn/market-alchemy-trading-all-time-highs-ath/'],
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

export const StdDevProjectionsContent: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t, href, locale } = useTranslation();

  const renderBlock = (b: StdDevProjectionsBlock, idx: number) => {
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
      return <div key={idx} className="sdp-callout">{t(b.text)}</div>;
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
        <div key={idx} className="sdp-table-wrap">
          <table className="sdp-table">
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
    <div className="fvg-document sdp-document">
      <details className="sdp-toc">
        <summary>
          <BookOpen size={16} aria-hidden="true" />
          <span>{t('Chapter 57 Contents — 6 Sections & FAQ')}</span>
        </summary>
        <ol className="sdp-toc-list">
          {stdDevProjectionsDocument.sections.map((s, i) => (
            <li key={s.number}>
              <a href={`#rr-section-${i}`}>{s.number}. {t(s.title)}</a>
            </li>
          ))}
          <li>
            <a href="#std-dev-projections-faq">7. {t('Frequently Asked Questions')}</a>
          </li>
        </ol>
      </details>

      {stdDevProjectionsDocument.sections.map((sec, i) => {
        const Icon = ICONS[sec.icon] || Layers;
        return (
          <section className="rr-text-section fvg-document-section" key={sec.number} id={`rr-section-${i}`}>
            <h2 className="sdp-sec-head">
              <span className="sdp-sec-icon"><Icon size={17} aria-hidden="true" /></span>
              <span>{t(sec.title)}</span>
            </h2>
            {sec.blocks.map((b, bi) => renderBlock(b, bi))}
            {sec.number === 1 && <StdDevHeroDiagram />}
            {sec.number === 2 && <StdDevMathDiagram />}
            {sec.number === 3 && <StdDevAnchorsDiagram />}
            {sec.number === 4 && <StdDevConfluenceDiagram />}
            {sec.number === 6 && (
              <>
                <StdDevProjectionsScene staticOnly={staticOnly} />
                <StdDevSequence staticOnly={staticOnly} />
                <StdDevCalculator staticOnly={staticOnly} />
                <StdDevChecklist staticOnly={staticOnly} />
              </>
            )}
          </section>
        );
      })}

      <section className="rr-text-section fvg-document-section" id="std-dev-projections-faq">
        <h2 className="sdp-sec-head">
          <span className="sdp-sec-icon"><HelpCircle size={17} aria-hidden="true" /></span>
          <span>{t('Frequently Asked Questions')}</span>
        </h2>
        <div className="fvg-faq">
          {stdDevProjectionsDocument.faqs.map((faq, fIdx) => (
            <LessonFaq
              key={faq.question}
              id={`std-dev-projections-faq-${fIdx}`}
              group="std-dev-projections-faq"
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

export const StdDevProjectionsRelatedLinks: React.FC = () => {
  const { t, href } = useTranslation();
  const links = [
    {
      title: 'Previous: SMT Divergence — Bullish, Bearish, NQ and ES',
      path: '/learn/smt-divergence-mechanics/',
    },
    {
      title: 'Next: Market Alchemy — Studying All-Time Highs',
      path: '/learn/market-alchemy-trading-all-time-highs-ath/',
    },
    {
      title: 'Dealing Range & Equilibrium Marking',
      path: '/learn/dealing-range-marking/',
    },
    {
      title: 'Draw on Liquidity (DOL)',
      path: '/learn/draw-on-liquidity/',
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
