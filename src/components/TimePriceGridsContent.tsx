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
} from 'lucide-react';
import { timePriceGridsDocument, type TimePriceGridsBlock } from '../data/chapters/timePriceGridsLesson';
import { useTranslation } from '../i18n/TranslationProvider';
import { LessonExtract } from './LessonExtract';
import { LessonFaq } from './LessonFaq';
import {
  TimePriceGridsAnchorDiagram,
  TimePriceGridsCalculator,
  TimePriceGridsChecklist,
  TimePriceGridsFormulaDiagram,
  TimePriceGridsHeroDiagram,
  TimePriceGridsIntervalsDiagram,
  TimePriceGridsSequence,
} from './TimePriceGridsVisual';
import { TimePriceGridsScene } from './TimePriceGridsScene';

const ICONS: Record<string, React.ComponentType<{ size?: number; 'aria-hidden'?: boolean | 'true' | 'false' }>> = {
  layers: Layers,
  sliders: Sliders,
  compass: Compass,
  activity: Activity,
  clock: Clock,
  'shield-alert': ShieldAlert,
};

const CONTEXT_LINKS: Array<[string[], string]> = [
  [['dealing range'], '/learn/dealing-range-marking/'],
  [['Fair Value Gap'], '/learn/fair-value-gaps-fvg-and-consequent-encroachment/'],
  [['Consequent Encroachment (CE)'], '/learn/fair-value-gaps-fvg-and-consequent-encroachment/'],
  [['opening gap'], '/learn/opening-gap-matrices-ndog-nwog-csod/'],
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

export const TimePriceGridsContent: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t, href, locale } = useTranslation();

  const renderBlock = (b: TimePriceGridsBlock, idx: number) => {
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
      return <div key={idx} className="tpg-callout">{t(b.text)}</div>;
    }
    if (b.type === 'table' && b.rows) {
      const [head, ...body] = b.rows;
      return (
        <div key={idx} className="tpg-table-wrap">
          <table className="tpg-table">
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
    <div className="fvg-document tpg-document">
      <details className="tpg-toc">
        <summary>
          <BookOpen size={16} aria-hidden="true" />
          <span>{t('Chapter 48 Contents — 7 Sections & FAQ')}</span>
        </summary>
        <ol className="tpg-toc-list">
          {timePriceGridsDocument.sections.map((s, i) => (
            <li key={s.number}>
              <a href={`#rr-section-${i}`}>{s.number}. {t(s.title)}</a>
            </li>
          ))}
          <li>
            <a href="#time-price-grids-faq">8. {t('Frequently Asked Questions')}</a>
          </li>
        </ol>
      </details>

      {timePriceGridsDocument.sections.map((sec, i) => {
        const Icon = ICONS[sec.icon] || Layers;
        return (
          <section className="rr-text-section fvg-document-section" key={sec.number} id={`rr-section-${i}`}>
            <h2 className="tpg-sec-head">
              <span className="tpg-sec-icon"><Icon size={17} aria-hidden="true" /></span>
              <span>{t(sec.title)}</span>
            </h2>
            {sec.blocks.map((b, bi) => renderBlock(b, bi))}
            {sec.number === 1 && <TimePriceGridsHeroDiagram />}
            {sec.number === 2 && <TimePriceGridsFormulaDiagram />}
            {sec.number === 3 && (
              <>
                <TimePriceGridsAnchorDiagram />
                <TimePriceGridsScene staticOnly={staticOnly} />
              </>
            )}
            {sec.number === 4 && <TimePriceGridsIntervalsDiagram />}
            {sec.number === 5 && <TimePriceGridsCalculator staticOnly={staticOnly} />}
            {sec.number === 6 && <TimePriceGridsSequence staticOnly={staticOnly} />}
            {sec.number === 7 && <TimePriceGridsChecklist staticOnly={staticOnly} />}
          </section>
        );
      })}

      <section className="rr-text-section fvg-document-section" id="time-price-grids-faq">
        <h2 className="tpg-sec-head">
          <span className="tpg-sec-icon"><HelpCircle size={17} aria-hidden="true" /></span>
          <span>{t('Frequently Asked Questions')}</span>
        </h2>
        <div className="fvg-faq">
          {timePriceGridsDocument.faqs.map((faq, fIdx) => (
            <LessonFaq
              key={faq.question}
              id={`time-price-grids-faq-${fIdx}`}
              group="time-price-grids-faq"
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

export const TimePriceGridsRelatedLinks: React.FC = () => {
  const { t, href } = useTranslation();
  const links = [
    {
      title: 'Previous: Daily Profiles and Power of Three (PO3)',
      path: '/learn/daily-profiles-and-intraday-power-of-three-po3/',
    },
    {
      title: 'Next: Quarterly Theory and Seasonal Tendencies',
      path: '/learn/quarterly-theory-seasonality/',
    },
    {
      title: 'Dealing Ranges: Premium, Discount & Equilibrium',
      path: '/learn/dealing-range-marking/',
    },
    {
      title: 'Fair Value Gaps (FVG) & Consequent Encroachment',
      path: '/learn/fair-value-gaps-fvg-and-consequent-encroachment/',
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
