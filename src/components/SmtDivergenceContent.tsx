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
  smtDivergenceDocument,
  type SmtDivergenceBlock,
} from '../data/chapters/smtDivergenceLesson';
import { useTranslation } from '../i18n/TranslationProvider';
import { LessonExtract } from './LessonExtract';
import { LessonFaq } from './LessonFaq';
import {
  SmtCalculator,
  SmtChecklist,
  SmtDisappearDiagram,
  SmtHeroDiagram,
  SmtInverseDiagram,
  SmtSequence,
  SmtWorkflowDiagram,
} from './SmtDivergenceVisual';
import { SmtDivergenceScene } from './SmtDivergenceScene';

const ICONS: Record<string, React.ComponentType<{ size?: number; 'aria-hidden'?: boolean | 'true' | 'false' }>> = {
  layers: Layers,
  compass: Compass,
  activity: Activity,
  'bar-chart': BarChart2,
  sliders: Sliders,
  'trending-up': TrendingUp,
  'check-square': CheckSquare,
};

const CONTEXT_LINKS: Array<[string[], string]> = [
  [['Fair Value Gap', 'FVG'], '/learn/fair-value-gaps-fvg-and-consequent-encroachment/'],
  [['Market Structure Shift', 'MSS'], '/learn/market-structure-shift-mss-verified-directional-shift/'],
  [['PD array', 'PD Array'], '/learn/ict-pd-array-selection-price-delivery-continuum/'],
  [['Continuous futures', 'spot FX quote'], '/learn/forex-futures-cfd-chart-differences/'],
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

export const SmtDivergenceContent: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t, href, locale } = useTranslation();

  const renderBlock = (b: SmtDivergenceBlock, idx: number) => {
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
      return <div key={idx} className="smt-callout">{t(b.text)}</div>;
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
        <div key={idx} className="smt-table-wrap">
          <table className="smt-table">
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
    <div className="fvg-document smt-document">
      <details className="smt-toc">
        <summary>
          <BookOpen size={16} aria-hidden="true" />
          <span>{t('Chapter 56 Contents — 7 Sections & FAQ')}</span>
        </summary>
        <ol className="smt-toc-list">
          {smtDivergenceDocument.sections.map((s, i) => (
            <li key={s.number}>
              <a href={`#rr-section-${i}`}>{s.number}. {t(s.title)}</a>
            </li>
          ))}
          <li>
            <a href="#smt-divergence-faq">8. {t('Frequently Asked Questions')}</a>
          </li>
        </ol>
      </details>

      {smtDivergenceDocument.sections.map((sec, i) => {
        const Icon = ICONS[sec.icon] || Layers;
        return (
          <section className="rr-text-section fvg-document-section" key={sec.number} id={`rr-section-${i}`}>
            <h2 className="smt-sec-head">
              <span className="smt-sec-icon"><Icon size={17} aria-hidden="true" /></span>
              <span>{t(sec.title)}</span>
            </h2>
            {sec.blocks.map((b, bi) => renderBlock(b, bi))}
            {sec.number === 1 && <SmtHeroDiagram />}
            {sec.number === 2 && <SmtInverseDiagram />}
            {sec.number === 3 && <SmtDisappearDiagram />}
            {sec.number === 4 && <SmtWorkflowDiagram />}
            {sec.number === 7 && (
              <>
                <SmtDivergenceScene staticOnly={staticOnly} />
                <SmtSequence staticOnly={staticOnly} />
                <SmtCalculator staticOnly={staticOnly} />
                <SmtChecklist staticOnly={staticOnly} />
              </>
            )}
          </section>
        );
      })}

      <section className="rr-text-section fvg-document-section" id="smt-divergence-faq">
        <h2 className="smt-sec-head">
          <span className="smt-sec-icon"><HelpCircle size={17} aria-hidden="true" /></span>
          <span>{t('Frequently Asked Questions')}</span>
        </h2>
        <div className="fvg-faq">
          {smtDivergenceDocument.faqs.map((faq, fIdx) => (
            <LessonFaq
              key={faq.question}
              id={`smt-divergence-faq-${fIdx}`}
              group="smt-divergence-faq"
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

export const SmtDivergenceRelatedLinks: React.FC = () => {
  const { t, href } = useTranslation();
  const links = [
    {
      title: 'Previous: ICT Chain of Custody of Price',
      path: '/learn/ict-chain-of-custody-of-price/',
    },
    {
      title: 'Next: Standard Deviation Projections — Targets Beyond the Range',
      path: '/learn/standard-deviation-projections/',
    },
    {
      title: 'Forex, Futures & CFD Chart Data Differences',
      path: '/learn/forex-futures-cfd-chart-differences/',
    },
    {
      title: 'Market Structure Shift (MSS)',
      path: '/learn/market-structure-shift-mss-verified-directional-shift/',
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
