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
} from 'lucide-react';
import {
  chainOfCustodyDocument,
  type ChainOfCustodyBlock,
} from '../data/chapters/chainOfCustodyLesson';
import { useTranslation } from '../i18n/TranslationProvider';
import { LessonExtract } from './LessonExtract';
import { LessonFaq } from './LessonFaq';
import {
  ChainOfCustodyCalculator,
  ChainOfCustodyChecklist,
  ChainOfCustodyHeroDiagram,
  ChainOfCustodyPassFailDiagram,
  ChainOfCustodySequence,
  ChainOfCustodyStagedDiagram,
  ChainOfCustodyWickDiagram,
} from './ChainOfCustodyVisual';
import { ChainOfCustodyScene } from './ChainOfCustodyScene';

const ICONS: Record<string, React.ComponentType<{ size?: number; 'aria-hidden'?: boolean | 'true' | 'false' }>> = {
  layers: Layers,
  compass: Compass,
  'bar-chart': BarChart2,
  activity: Activity,
  sliders: Sliders,
  'check-square': CheckSquare,
  'help-circle': HelpCircle,
};

const CONTEXT_LINKS: Array<[string[], string]> = [
  [['Suspension Block'], '/learn/reaper-ifvg-and-suspension-block-advancements/'],
  [['Order Block'], '/learn/order-blocks-ob-and-mitigation/'],
  [['Fair Value Gap'], '/learn/fair-value-gaps-fvg-and-consequent-encroachment/'],
  [['Daily Bias'], '/learn/daily-bias/'],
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

export const ChainOfCustodyContent: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t, href, locale } = useTranslation();

  const renderBlock = (b: ChainOfCustodyBlock, idx: number) => {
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
      return <div key={idx} className="coc-callout">{t(b.text)}</div>;
    }
    if (b.type === 'table' && b.rows) {
      const [head, ...body] = b.rows;
      return (
        <div key={idx} className="coc-table-wrap">
          <table className="coc-table">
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
    <div className="fvg-document coc-document">
      <details className="coc-toc">
        <summary>
          <BookOpen size={16} aria-hidden="true" />
          <span>{t('Chapter 55 Contents — 9 Sections')}</span>
        </summary>
        <ol className="coc-toc-list">
          {chainOfCustodyDocument.sections.map((s, i) => (
            <li key={s.number}>
              <a href={`#${s.number === 9 ? 'chain-of-custody-faq' : `rr-section-${i}`}`}>
                {s.number}. {t(s.title)}
              </a>
            </li>
          ))}
        </ol>
      </details>

      {chainOfCustodyDocument.sections.map((sec, i) => {
        const Icon = ICONS[sec.icon] || Layers;
        const anchorId = sec.number === 9 ? 'chain-of-custody-faq' : `rr-section-${i}`;
        return (
          <section className="rr-text-section fvg-document-section" key={sec.number} id={anchorId}>
            <h2 className="coc-sec-head">
              <span className="coc-sec-icon"><Icon size={17} aria-hidden="true" /></span>
              <span>{t(sec.title)}</span>
            </h2>
            {sec.blocks.map((b, bi) => renderBlock(b, bi))}
            {sec.number === 1 && <ChainOfCustodyHeroDiagram />}
            {sec.number === 3 && <ChainOfCustodyWickDiagram />}
            {sec.number === 4 && <ChainOfCustodyPassFailDiagram />}
            {sec.number === 6 && <ChainOfCustodyStagedDiagram />}
            {sec.number === 8 && (
              <>
                <ChainOfCustodyScene staticOnly={staticOnly} />
                <ChainOfCustodySequence staticOnly={staticOnly} />
                <ChainOfCustodyCalculator staticOnly={staticOnly} />
              </>
            )}
            {sec.number === 9 && (
              <>
                <ChainOfCustodyChecklist staticOnly={staticOnly} />
                <div className="fvg-faq">
                  {chainOfCustodyDocument.faqs.map((faq, fIdx) =>
                    fIdx === 0 ? (
                      <details
                        key={faq.question}
                        className="fvg-faq-card lesson-faq"
                        name="chain-of-custody-faq"
                        id={`chain-of-custody-faq-${fIdx}`}
                      >
                        <summary>
                          <div className="coc-faq-q">
                            {t(faq.question)}
                            <span className="lesson-faq-icon" aria-hidden="true">+</span>
                          </div>
                        </summary>
                        <div className="lesson-faq-answer">
                          <p>{t(faq.answer)}</p>
                        </div>
                      </details>
                    ) : (
                      <LessonFaq
                        key={faq.question}
                        id={`chain-of-custody-faq-${fIdx}`}
                        group="chain-of-custody-faq"
                        className="fvg-faq-card"
                        question={t(faq.question)}
                      >
                        <p>{t(faq.answer)}</p>
                      </LessonFaq>
                    ),
                  )}
                </div>
              </>
            )}
          </section>
        );
      })}
    </div>
  );
};

export const ChainOfCustodyRelatedLinks: React.FC = () => {
  const { t, href } = useTranslation();
  const links = [
    {
      title: 'Previous: IPDA Lookbacks — 20, 40 and 60 Days',
      path: '/learn/core-content-month-5-quarterly-shifts-and-position-trading/',
    },
    {
      title: 'Next: SMT Divergence — Bullish, Bearish, NQ and ES',
      path: '/learn/smt-divergence-mechanics/',
    },
    {
      title: 'Suspension Blocks and Reaper FVG',
      path: '/learn/reaper-ifvg-and-suspension-block-advancements/',
    },
    {
      title: 'Fair Value Gaps (FVG): Formation, CE and Examples',
      path: '/learn/fair-value-gaps-fvg-and-consequent-encroachment/',
    },
    {
      title: 'Top-Down Analysis: Context to Execution',
      path: '/learn/the-complete-ict-top-down-model-and-execution-blueprint/',
    },
    {
      title: 'Daily Bias: Building a Directional Plan',
      path: '/learn/daily-bias/',
    },
  ];
  return (
    <nav className="rr-related-reading" aria-label={t('Continue Studying Chain of Custody')}>
      <h2>{t('Continue Studying Chain of Custody')}</h2>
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
