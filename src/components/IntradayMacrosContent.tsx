import React from 'react';
import {
  Activity,
  ArrowUpRight,
  BookOpen,
  Calendar,
  Clock,
  Compass,
  HelpCircle,
  ShieldAlert,
  Sliders,
  TrendingUp,
} from 'lucide-react';
import { intradayMacrosDocument, type IntradayMacrosBlock } from '../data/chapters/intradayMacrosLesson';
import { useTranslation } from '../i18n/TranslationProvider';
import { LessonExtract } from './LessonExtract';
import { LessonFaq } from './LessonFaq';
import {
  IntradayMacrosAnatomyDiagram,
  IntradayMacrosBehaviorsDiagram,
  IntradayMacrosCalculator,
  IntradayMacrosChecklist,
  IntradayMacrosHeroDiagram,
  IntradayMacrosScheduleDiagram,
  IntradayMacrosSequence,
} from './IntradayMacrosVisual';
import { IntradayMacrosScene } from './IntradayMacrosScene';

const ICONS: Record<string, React.ComponentType<{ size?: number; 'aria-hidden'?: boolean | 'true' | 'false' }>> = {
  clock: Clock,
  calendar: Calendar,
  activity: Activity,
  sliders: Sliders,
  compass: Compass,
  'trending-up': TrendingUp,
  'shield-alert': ShieldAlert,
};

const CONTEXT_LINKS: Array<[string[], string]> = [
  [['Killzones'], '/learn/kill-zones-explained/'],
  [['Silver Bullet'], '/learn/silver-bullet-model/'],
  [['Fair Value Gap'], '/learn/fair-value-gaps-fvg-and-consequent-encroachment/'],
  [['dealing range'], '/learn/dealing-range-marking/'],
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

export const IntradayMacrosContent: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t, href, locale } = useTranslation();

  const renderBlock = (b: IntradayMacrosBlock, idx: number) => {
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
      return <div key={idx} className="imw-callout">{t(b.text)}</div>;
    }
    if (b.type === 'table' && b.rows) {
      const [head, ...body] = b.rows;
      return (
        <div key={idx} className="imw-table-wrap">
          <table className="imw-table">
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
    <div className="fvg-document imw-document">
      <details className="imw-toc">
        <summary>
          <BookOpen size={16} aria-hidden="true" />
          <span>{t('Chapter 50 Contents — 7 Sections & FAQ')}</span>
        </summary>
        <ol className="imw-toc-list">
          {intradayMacrosDocument.sections.map((s, i) => (
            <li key={s.number}>
              <a href={`#rr-section-${i}`}>{s.number}. {t(s.title)}</a>
            </li>
          ))}
          <li>
            <a href="#intraday-macros-faq">8. {t('Frequently Asked Questions')}</a>
          </li>
        </ol>
      </details>

      {intradayMacrosDocument.sections.map((sec, i) => {
        const Icon = ICONS[sec.icon] || Clock;
        return (
          <section className="rr-text-section fvg-document-section" key={sec.number} id={`rr-section-${i}`}>
            <h2 className="imw-sec-head">
              <span className="imw-sec-icon"><Icon size={17} aria-hidden="true" /></span>
              <span>{t(sec.title)}</span>
            </h2>
            {sec.blocks.map((b, bi) => renderBlock(b, bi))}
            {sec.number === 1 && <IntradayMacrosHeroDiagram />}
            {sec.number === 2 && <IntradayMacrosScheduleDiagram />}
            {sec.number === 3 && (
              <>
                <IntradayMacrosAnatomyDiagram />
                <IntradayMacrosScene staticOnly={staticOnly} />
              </>
            )}
            {sec.number === 4 && <IntradayMacrosCalculator staticOnly={staticOnly} />}
            {sec.number === 5 && <IntradayMacrosBehaviorsDiagram />}
            {sec.number === 6 && <IntradayMacrosSequence staticOnly={staticOnly} />}
            {sec.number === 7 && <IntradayMacrosChecklist staticOnly={staticOnly} />}
          </section>
        );
      })}

      <section className="rr-text-section fvg-document-section" id="intraday-macros-faq">
        <h2 className="imw-sec-head">
          <span className="imw-sec-icon"><HelpCircle size={17} aria-hidden="true" /></span>
          <span>{t('Frequently Asked Questions')}</span>
        </h2>
        <div className="fvg-faq">
          {intradayMacrosDocument.faqs.map((faq, fIdx) => (
            <LessonFaq
              key={faq.question}
              id={`intraday-macros-faq-${fIdx}`}
              group="intraday-macros-faq"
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

export const IntradayMacrosRelatedLinks: React.FC = () => {
  const { t, href } = useTranslation();
  const links = [
    {
      title: 'Previous: Quarterly Theory and Seasonal Tendencies',
      path: '/learn/quarterly-theory-seasonality/',
    },
    {
      title: 'Next: Top-Down Analysis: Context to Execution',
      path: '/learn/the-complete-ict-top-down-model-and-execution-blueprint/',
    },
    {
      title: 'Kill Zones Explained: Timing Market Liquidity',
      path: '/learn/kill-zones-explained/',
    },
    {
      title: 'Silver Bullet: 60-Minute Delivery Windows',
      path: '/learn/silver-bullet-model/',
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
