import React from 'react';
import {
  Activity,
  ArrowUpRight,
  BookOpen,
  Clock,
  Compass,
  GitCompare,
  HelpCircle,
  Layers,
  ShieldAlert,
  Sliders,
} from 'lucide-react';
import { premarketRangeDocument, type PremarketRangeBlock } from '../data/chapters/premarketRangeLesson';
import { useTranslation } from '../i18n/TranslationProvider';
import { LessonExtract } from './LessonExtract';
import { LessonFaq } from './LessonFaq';
import {
  PremarketCalculator,
  PremarketChecklist,
  PremarketOctantsDiagram,
  PremarketRangeHeroDiagram,
  PremarketRegimesDiagram,
  PremarketSequence,
  PremarketWindowsDiagram,
} from './PremarketRangeVisual';
import { PremarketRangeScene } from './PremarketRangeScene';

const ICONS: Record<string, React.ComponentType<{ size?: number; 'aria-hidden'?: boolean | 'true' | 'false' }>> = {
  compass: Compass,
  sliders: Sliders,
  activity: Activity,
  'shield-alert': ShieldAlert,
  clock: Clock,
  'git-compare': GitCompare,
  layers: Layers,
};

const CONTEXT_LINKS: Array<[string[], string]> = [
  [['Venom 08:00–09:30 range'], '/learn/the-ict-venom-model-five-stage-delivery/'],
  [['midnight opening range'], '/learn/opening-gap-matrices-ndog-nwog-csod/'],
  [['first hour after the cash open'], '/learn/the-1st-presented-fvg-the-0931-rule/'],
  [['fair value gap'], '/learn/fair-value-gaps-fvg-and-consequent-encroachment/'],
  [['inversion fair value gap'], '/learn/inverse-fair-value-gaps-ifvg-role-reversal-imbalances/'],
  [['PD arrays'], '/learn/ict-pd-array-selection-price-delivery-continuum/'],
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

export const PremarketRangeContent: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t, href, locale } = useTranslation();

  const renderBlock = (b: PremarketRangeBlock, idx: number) => {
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
      return <div key={idx} className="pmr-callout">{t(b.text)}</div>;
    }
    if (b.type === 'table' && b.rows) {
      const [head, ...body] = b.rows;
      return (
        <div key={idx} className="pmr-table-wrap">
          <table className="pmr-table">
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
    <div className="fvg-document pmr-document">
      <details className="pmr-toc">
        <summary>
          <BookOpen size={16} aria-hidden="true" />
          <span>{t('Chapter 43 Contents — 7 Sections & FAQ')}</span>
        </summary>
        <ol className="pmr-toc-list">
          {premarketRangeDocument.sections.map((s, i) => (
            <li key={s.number}>
              <a href={`#rr-section-${i}`}>{s.number}. {t(s.title)}</a>
            </li>
          ))}
          <li>
            <a href="#premarket-range-faq">8. {t('Frequently Asked Questions')}</a>
          </li>
        </ol>
      </details>

      {premarketRangeDocument.sections.map((sec, i) => {
        const Icon = ICONS[sec.icon] || Layers;
        return (
          <section className="rr-text-section fvg-document-section" key={sec.number} id={`rr-section-${i}`}>
            <h2 className="pmr-sec-head">
              <span className="pmr-sec-icon"><Icon size={17} aria-hidden="true" /></span>
              <span>{t(sec.title)}</span>
            </h2>
            {sec.blocks.map((b, bi) => renderBlock(b, bi))}
            {sec.number === 1 && <PremarketRangeHeroDiagram />}
            {sec.number === 2 && <PremarketCalculator staticOnly={staticOnly} />}
            {sec.number === 3 && (
              <>
                <PremarketOctantsDiagram />
                <PremarketRangeScene staticOnly={staticOnly} />
              </>
            )}
            {sec.number === 5 && <PremarketWindowsDiagram />}
            {sec.number === 6 && <PremarketRegimesDiagram />}
            {sec.number === 7 && (
              <>
                <PremarketSequence staticOnly={staticOnly} />
                <PremarketChecklist staticOnly={staticOnly} />
              </>
            )}
          </section>
        );
      })}

      <section className="rr-text-section fvg-document-section" id="premarket-range-faq">
        <h2 className="pmr-sec-head">
          <span className="pmr-sec-icon"><HelpCircle size={17} aria-hidden="true" /></span>
          <span>{t('Frequently Asked Questions')}</span>
        </h2>
        <div className="fvg-faq">
          {premarketRangeDocument.faqs.map((faq, fIdx) => (
            <LessonFaq
              key={faq.question}
              id={`premarket-range-faq-${fIdx}`}
              group="premarket-range-faq"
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

export const PremarketRangeRelatedLinks: React.FC = () => {
  const { t, href } = useTranslation();
  const links = [
    {
      title: 'Previous: ICT First Presented FVG and First-Hour Range',
      path: '/learn/the-1st-presented-fvg-the-0931-rule/',
    },
    {
      title: 'Next: Opening Gaps — NDOG, NWOG and RTH',
      path: '/learn/opening-gap-matrices-ndog-nwog-csod/',
    },
    {
      title: 'ICT Opening Range: 9:30 to 10:00',
      path: '/learn/0930-am-opening-range-theory/',
    },
    {
      title: 'SMT Divergence: Bullish, Bearish, NQ and ES',
      path: '/learn/smt-divergence-mechanics/',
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
