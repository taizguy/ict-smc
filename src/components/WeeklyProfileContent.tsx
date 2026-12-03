import React from 'react';
import {
  Activity,
  ArrowUpRight,
  BookOpen,
  Calendar,
  Clock,
  Compass,
  HelpCircle,
  Layers,
  ShieldAlert,
  Sliders,
} from 'lucide-react';
import { weeklyProfileDocument, type WeeklyProfileBlock } from '../data/chapters/weeklyProfileLesson';
import { useTranslation } from '../i18n/TranslationProvider';
import { LessonExtract } from './LessonExtract';
import { LessonFaq } from './LessonFaq';
import {
  WeeklyProfileCalculator,
  WeeklyProfileCalendarDiagram,
  WeeklyProfileChecklist,
  WeeklyProfileHeroDiagram,
  WeeklyProfileHindsightDiagram,
  WeeklyProfileSequence,
  WeeklyProfileTemplatesDiagram,
} from './WeeklyProfileVisual';
import { WeeklyProfileScene } from './WeeklyProfileScene';

const ICONS: Record<string, React.ComponentType<{ size?: number; 'aria-hidden'?: boolean | 'true' | 'false' }>> = {
  layers: Layers,
  clock: Clock,
  compass: Compass,
  sliders: Sliders,
  calendar: Calendar,
  activity: Activity,
  'shield-alert': ShieldAlert,
};

const CONTEXT_LINKS: Array<[string[], string]> = [
  [['New Week Opening Gap (NWOG)'], '/learn/opening-gap-matrices-ndog-nwog-csod/'],
  [['Daily Bias'], '/learn/daily-bias/'],
  [['PD array'], '/learn/ict-pd-array-selection-price-delivery-continuum/'],
  [['Pre-Market Range'], '/learn/nq-es-premarket-session-rules-morning-engine/'],
  [['Opening Range'], '/learn/0930-am-opening-range-theory/'],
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

export const WeeklyProfileContent: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t, href, locale } = useTranslation();

  const renderBlock = (b: WeeklyProfileBlock, idx: number) => {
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
      return <div key={idx} className="wp-callout">{t(b.text)}</div>;
    }
    if (b.type === 'table' && b.rows) {
      const [head, ...body] = b.rows;
      return (
        <div key={idx} className="wp-table-wrap">
          <table className="wp-table">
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
    <div className="fvg-document wp-document">
      <details className="wp-toc">
        <summary>
          <BookOpen size={16} aria-hidden="true" />
          <span>{t('Chapter 45 Contents — 7 Sections & FAQ')}</span>
        </summary>
        <ol className="wp-toc-list">
          {weeklyProfileDocument.sections.map((s, i) => (
            <li key={s.number}>
              <a href={`#rr-section-${i}`}>{s.number}. {t(s.title)}</a>
            </li>
          ))}
          <li>
            <a href="#weekly-profile-faq">8. {t('Frequently Asked Questions')}</a>
          </li>
        </ol>
      </details>

      {weeklyProfileDocument.sections.map((sec, i) => {
        const Icon = ICONS[sec.icon] || Layers;
        return (
          <section className="rr-text-section fvg-document-section" key={sec.number} id={`rr-section-${i}`}>
            <h2 className="wp-sec-head">
              <span className="wp-sec-icon"><Icon size={17} aria-hidden="true" /></span>
              <span>{t(sec.title)}</span>
            </h2>
            {sec.blocks.map((b, bi) => renderBlock(b, bi))}
            {sec.number === 1 && <WeeklyProfileHeroDiagram />}
            {sec.number === 2 && <WeeklyProfileHindsightDiagram />}
            {sec.number === 3 && (
              <>
                <WeeklyProfileTemplatesDiagram />
                <WeeklyProfileScene staticOnly={staticOnly} />
              </>
            )}
            {sec.number === 4 && <WeeklyProfileCalculator staticOnly={staticOnly} />}
            {sec.number === 5 && <WeeklyProfileCalendarDiagram />}
            {sec.number === 6 && <WeeklyProfileSequence staticOnly={staticOnly} />}
            {sec.number === 7 && <WeeklyProfileChecklist staticOnly={staticOnly} />}
          </section>
        );
      })}

      <section className="rr-text-section fvg-document-section" id="weekly-profile-faq">
        <h2 className="wp-sec-head">
          <span className="wp-sec-icon"><HelpCircle size={17} aria-hidden="true" /></span>
          <span>{t('Frequently Asked Questions')}</span>
        </h2>
        <div className="fvg-faq">
          {weeklyProfileDocument.faqs.map((faq, fIdx) => (
            <LessonFaq
              key={faq.question}
              id={`weekly-profile-faq-${fIdx}`}
              group="weekly-profile-faq"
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

export const WeeklyProfileRelatedLinks: React.FC = () => {
  const { t, href } = useTranslation();
  const links = [
    {
      title: 'Previous: Opening Gaps — NDOG, NWOG and RTH',
      path: '/learn/opening-gap-matrices-ndog-nwog-csod/',
    },
    {
      title: 'Next: Weekly Profiles: Scenarios and Limits',
      path: '/learn/the-12-weekly-profiles/',
    },
    {
      title: 'Daily Bias: Narrative, Liquidity & Range Framing',
      path: '/learn/daily-bias/',
    },
    {
      title: 'ICT First Presented FVG and First-Hour Range',
      path: '/learn/the-1st-presented-fvg-the-0931-rule/',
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
