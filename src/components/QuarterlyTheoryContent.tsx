import React from 'react';
import {
  Activity,
  ArrowUpRight,
  BookOpen,
  Clock,
  Compass,
  HelpCircle,
  Layers,
  ShieldAlert,
  Sliders,
  TrendingUp,
} from 'lucide-react';
import { quarterlyTheoryDocument, type QuarterlyTheoryBlock } from '../data/chapters/quarterlyTheoryLesson';
import { useTranslation } from '../i18n/TranslationProvider';
import { LessonExtract } from './LessonExtract';
import { LessonFaq } from './LessonFaq';
import {
  QuarterlyTheoryAmdxDiagram,
  QuarterlyTheoryCalculator,
  QuarterlyTheoryChecklist,
  QuarterlyTheoryHeroDiagram,
  QuarterlyTheoryIntraday90Diagram,
  QuarterlyTheorySeasonalityDiagram,
  QuarterlyTheorySequence,
} from './QuarterlyTheoryVisual';
import { QuarterlyTheoryScene } from './QuarterlyTheoryScene';

const ICONS: Record<string, React.ComponentType<{ size?: number; 'aria-hidden'?: boolean | 'true' | 'false' }>> = {
  layers: Layers,
  compass: Compass,
  activity: Activity,
  clock: Clock,
  'trending-up': TrendingUp,
  sliders: Sliders,
  'shield-alert': ShieldAlert,
};

const CONTEXT_LINKS: Array<[string[], string]> = [
  [['Power of Three'], '/learn/daily-profiles-and-intraday-power-of-three-po3/'],
  [['SMT Divergence'], '/learn/smt-divergence-mechanics/'],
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

export const QuarterlyTheoryContent: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t, href, locale } = useTranslation();

  const renderBlock = (b: QuarterlyTheoryBlock, idx: number) => {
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
      return <div key={idx} className="qt-callout">{t(b.text)}</div>;
    }
    if (b.type === 'table' && b.rows) {
      const [head, ...body] = b.rows;
      return (
        <div key={idx} className="qt-table-wrap">
          <table className="qt-table">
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
    <div className="fvg-document qt-document">
      <details className="qt-toc">
        <summary>
          <BookOpen size={16} aria-hidden="true" />
          <span>{t('Chapter 49 Contents — 7 Sections & FAQ')}</span>
        </summary>
        <ol className="qt-toc-list">
          {quarterlyTheoryDocument.sections.map((s, i) => (
            <li key={s.number}>
              <a href={`#rr-section-${i}`}>{s.number}. {t(s.title)}</a>
            </li>
          ))}
          <li>
            <a href="#quarterly-theory-faq">8. {t('Frequently Asked Questions')}</a>
          </li>
        </ol>
      </details>

      {quarterlyTheoryDocument.sections.map((sec, i) => {
        const Icon = ICONS[sec.icon] || Layers;
        return (
          <section className="rr-text-section fvg-document-section" key={sec.number} id={`rr-section-${i}`}>
            <h2 className="qt-sec-head">
              <span className="qt-sec-icon"><Icon size={17} aria-hidden="true" /></span>
              <span>{t(sec.title)}</span>
            </h2>
            {sec.blocks.map((b, bi) => renderBlock(b, bi))}
            {sec.number === 1 && <QuarterlyTheoryHeroDiagram />}
            {sec.number === 2 && <QuarterlyTheoryIntraday90Diagram />}
            {sec.number === 3 && (
              <>
                <QuarterlyTheoryAmdxDiagram />
                <QuarterlyTheoryScene staticOnly={staticOnly} />
              </>
            )}
            {sec.number === 4 && <QuarterlyTheoryCalculator staticOnly={staticOnly} />}
            {sec.number === 5 && <QuarterlyTheorySeasonalityDiagram />}
            {sec.number === 6 && <QuarterlyTheorySequence staticOnly={staticOnly} />}
            {sec.number === 7 && <QuarterlyTheoryChecklist staticOnly={staticOnly} />}
          </section>
        );
      })}

      <section className="rr-text-section fvg-document-section" id="quarterly-theory-faq">
        <h2 className="qt-sec-head">
          <span className="qt-sec-icon"><HelpCircle size={17} aria-hidden="true" /></span>
          <span>{t('Frequently Asked Questions')}</span>
        </h2>
        <div className="fvg-faq">
          {quarterlyTheoryDocument.faqs.map((faq, fIdx) => (
            <LessonFaq
              key={faq.question}
              id={`quarterly-theory-faq-${fIdx}`}
              group="quarterly-theory-faq"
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

export const QuarterlyTheoryRelatedLinks: React.FC = () => {
  const { t, href } = useTranslation();
  const links = [
    {
      title: 'Previous: Time and Price: Quadrants and Octants',
      path: '/learn/ict-time-price-grids-quadrants-octants/',
    },
    {
      title: 'Next: Intraday Macros: Short Time Windows Inside Sessions',
      path: '/learn/intraday-macro-windows/',
    },
    {
      title: 'Daily Profiles and Power of Three (PO3)',
      path: '/learn/daily-profiles-and-intraday-power-of-three-po3/',
    },
    {
      title: 'SMT Divergence & Correlated Confirmation',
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
