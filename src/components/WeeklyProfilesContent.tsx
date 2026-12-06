import React from 'react';
import {
  Activity,
  ArrowUpRight,
  BookOpen,
  Calendar,
  Compass,
  HelpCircle,
  Layers,
  ShieldAlert,
  Sliders,
  TrendingUp,
} from 'lucide-react';
import { weeklyProfilesDocument, type WeeklyProfilesBlock } from '../data/chapters/weeklyProfilesLesson';
import { useTranslation } from '../i18n/TranslationProvider';
import { LessonExtract } from './LessonExtract';
import { LessonFaq } from './LessonFaq';
import {
  WeeklyProfilesArchetypesDiagram,
  WeeklyProfilesCalculator,
  WeeklyProfilesChecklist,
  WeeklyProfilesHeroDiagram,
  WeeklyProfilesLimitsDiagram,
  WeeklyProfilesSequence,
  WeeklyProfilesWorkedDiagram,
} from './WeeklyProfilesVisual';
import { WeeklyProfilesScene } from './WeeklyProfilesScene';

const ICONS: Record<string, React.ComponentType<{ size?: number; 'aria-hidden'?: boolean | 'true' | 'false' }>> = {
  layers: Layers,
  compass: Compass,
  activity: Activity,
  sliders: Sliders,
  'trending-up': TrendingUp,
  calendar: Calendar,
  'shield-alert': ShieldAlert,
};

const CONTEXT_LINKS: Array<[string[], string]> = [
  [['New Week Opening Gap (NWOG)'], '/learn/opening-gap-matrices-ndog-nwog-csod/'],
  [['Opening Range'], '/learn/0930-am-opening-range-theory/'],
  [['PD array'], '/learn/ict-pd-array-selection-price-delivery-continuum/'],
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

export const WeeklyProfilesContent: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t, href, locale } = useTranslation();

  const renderBlock = (b: WeeklyProfilesBlock, idx: number) => {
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
      return <div key={idx} className="wp12-callout">{t(b.text)}</div>;
    }
    if (b.type === 'table' && b.rows) {
      const [head, ...body] = b.rows;
      return (
        <div key={idx} className="wp12-table-wrap">
          <table className="wp12-table">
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
    <div className="fvg-document wp12-document">
      <details className="wp12-toc">
        <summary>
          <BookOpen size={16} aria-hidden="true" />
          <span>{t('Chapter 46 Contents — 7 Sections & FAQ')}</span>
        </summary>
        <ol className="wp12-toc-list">
          {weeklyProfilesDocument.sections.map((s, i) => (
            <li key={s.number}>
              <a href={`#rr-section-${i}`}>{s.number}. {t(s.title)}</a>
            </li>
          ))}
          <li>
            <a href="#weekly-profiles-faq">8. {t('Frequently Asked Questions')}</a>
          </li>
        </ol>
      </details>

      {weeklyProfilesDocument.sections.map((sec, i) => {
        const Icon = ICONS[sec.icon] || Layers;
        return (
          <section className="rr-text-section fvg-document-section" key={sec.number} id={`rr-section-${i}`}>
            <h2 className="wp12-sec-head">
              <span className="wp12-sec-icon"><Icon size={17} aria-hidden="true" /></span>
              <span>{t(sec.title)}</span>
            </h2>
            {sec.blocks.map((b, bi) => renderBlock(b, bi))}
            {sec.number === 1 && <WeeklyProfilesHeroDiagram />}
            {sec.number === 2 && <WeeklyProfilesArchetypesDiagram />}
            {sec.number === 3 && (
              <>
                <WeeklyProfilesWorkedDiagram />
                <WeeklyProfilesScene staticOnly={staticOnly} />
              </>
            )}
            {sec.number === 4 && <WeeklyProfilesCalculator staticOnly={staticOnly} />}
            {sec.number === 5 && <WeeklyProfilesLimitsDiagram />}
            {sec.number === 6 && <WeeklyProfilesSequence staticOnly={staticOnly} />}
            {sec.number === 7 && <WeeklyProfilesChecklist staticOnly={staticOnly} />}
          </section>
        );
      })}

      <section className="rr-text-section fvg-document-section" id="weekly-profiles-faq">
        <h2 className="wp12-sec-head">
          <span className="wp12-sec-icon"><HelpCircle size={17} aria-hidden="true" /></span>
          <span>{t('Frequently Asked Questions')}</span>
        </h2>
        <div className="fvg-faq">
          {weeklyProfilesDocument.faqs.map((faq, fIdx) => (
            <LessonFaq
              key={faq.question}
              id={`weekly-profiles-faq-${fIdx}`}
              group="weekly-profiles-faq"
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

export const WeeklyProfilesRelatedLinks: React.FC = () => {
  const { t, href } = useTranslation();
  const links = [
    {
      title: 'Previous: Weekly Profile: The Five-Day Range',
      path: '/learn/the-weekly-profile-and-five-day-delivery-model/',
    },
    {
      title: 'Next: Daily Profiles and Power of Three (PO3)',
      path: '/learn/daily-profiles-and-intraday-power-of-three-po3/',
    },
    {
      title: 'Opening Gaps: NDOG, NWOG and RTH',
      path: '/learn/opening-gap-matrices-ndog-nwog-csod/',
    },
    {
      title: 'Daily Bias: Building a Directional Plan',
      path: '/learn/daily-bias/',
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
