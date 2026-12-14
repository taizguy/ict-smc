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
import { dailyProfilesDocument, type DailyProfilesBlock } from '../data/chapters/dailyProfilesLesson';
import { useTranslation } from '../i18n/TranslationProvider';
import { LessonExtract } from './LessonExtract';
import { LessonFaq } from './LessonFaq';
import {
  DailyProfilesArchetypesDiagram,
  DailyProfilesCalculator,
  DailyProfilesChecklist,
  DailyProfilesHeroDiagram,
  DailyProfilesMidnightDiagram,
  DailyProfilesNoReturnDiagram,
  DailyProfilesSequence,
} from './DailyProfilesVisual';
import { DailyProfilesScene } from './DailyProfilesScene';

import { renderLessonRichText, linkClassForUrl } from '../utils/lessonRichText';
const ICONS: Record<string, React.ComponentType<{ size?: number; 'aria-hidden'?: boolean | 'true' | 'false' }>> = {
  layers: Layers,
  clock: Clock,
  compass: Compass,
  sliders: Sliders,
  'trending-up': TrendingUp,
  activity: Activity,
  'shield-alert': ShieldAlert,
};

const CONTEXT_LINKS: Array<[string[], string]> = [
  [['Asian'], '/learn/asian-range-london-open/'],
  [['London Close'], '/learn/ict-lunch-afternoon-session-models/'],
  [['PD array'], '/learn/ict-pd-array-selection-price-delivery-continuum/'],
  [['dealing range'], '/learn/dealing-range-marking/'],
];

function renderRichText(
  text: string,
  href: (p: string) => string,
  usedUrls: Set<string>,
  usedHighlights: Set<string>,
) {
  return renderLessonRichText(text, {
    href,
    usedUrls,
    usedHighlights,
    links: CONTEXT_LINKS.map(([terms, url]) => ({ terms, url })),
  });
}

export const DailyProfilesContent: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t, href, locale } = useTranslation();
  const usedUrls = new Set<string>();
  const usedHighlights = new Set<string>();

  const renderBlock = (b: DailyProfilesBlock, idx: number) => {
    if (b.type === 'paragraph' && b.text) {
      return <p key={idx}>{renderRichText(t(b.text), href, usedUrls, usedHighlights)}</p>;
    }
    if ((b.type === 'definition' || b.type === 'formula') && b.text && b.name) {
      return (
        <LessonExtract key={idx} name={b.name} kind={b.kind || b.type}>
          <p itemProp="description">{t(b.text)}</p>
        </LessonExtract>
      );
    }
    if (b.type === 'callout' && b.text) {
      return <div key={idx} className="dp-callout">{t(b.text)}</div>;
    }
    if (b.type === 'table' && b.rows) {
      const [head, ...body] = b.rows;
      return (
        <div key={idx} className="fvg-table-scroll dp-table-wrap">
          <table className="dp-table">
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
    <div className="fvg-document dp-document">
      <details className="dp-toc">
        <summary>
          <BookOpen size={16} aria-hidden="true" />
          <span>{t('Chapter 47 Contents — 7 Sections & FAQ')}</span>
        </summary>
        <ol className="dp-toc-list">
          {dailyProfilesDocument.sections.map((s, i) => (
            <li key={s.number}>
              <a className="rr-inline-link" href={`#${s.anchorId || `rr-section-${i}`}`}>{s.number}. {t(s.title)}</a>
            </li>
          ))}
          <li>
            <a className="rr-inline-link" href="#daily-profiles-faq">8. {t('Frequently Asked Questions')}</a>
          </li>
        </ol>
      </details>

      {dailyProfilesDocument.sections.map((sec, i) => {
        const Icon = ICONS[sec.icon] || Layers;
        return (
          <section className="rr-text-section fvg-document-section" key={sec.number} id={sec.anchorId || `rr-section-${i}`}>
            <h2 className="dp-sec-head">
              <span className="dp-sec-icon"><Icon size={17} aria-hidden="true" /></span>
              <span>{t(sec.title)}</span>
            </h2>
            {sec.blocks.map((b, bi) => renderBlock(b, bi))}
            {sec.number === 1 && <DailyProfilesHeroDiagram />}
            {sec.number === 2 && <DailyProfilesMidnightDiagram />}
            {sec.number === 3 && (
              <>
                <DailyProfilesArchetypesDiagram />
                <DailyProfilesScene staticOnly={staticOnly} />
              </>
            )}
            {sec.number === 4 && <DailyProfilesCalculator staticOnly={staticOnly} />}
            {sec.number === 5 && <DailyProfilesNoReturnDiagram />}
            {sec.number === 6 && <DailyProfilesSequence staticOnly={staticOnly} />}
            {sec.number === 7 && <DailyProfilesChecklist staticOnly={staticOnly} />}
          </section>
        );
      })}

      <section className="rr-text-section fvg-document-section" id="daily-profiles-faq">
        <h2 className="dp-sec-head">
          <span className="dp-sec-icon"><HelpCircle size={17} aria-hidden="true" /></span>
          <span>{t('Frequently Asked Questions')}</span>
        </h2>
        <div className="fvg-faq">
          {dailyProfilesDocument.faqs.map((faq, fIdx) => (
            <LessonFaq
              key={faq.question}
              id={`daily-profiles-faq-${fIdx}`}
              group="daily-profiles-faq"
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

export const DailyProfilesRelatedLinks: React.FC = () => {
  const { t, href } = useTranslation();
  const links = [
    {
      title: 'Previous: Weekly Profiles: Scenarios and Limits',
      path: '/learn/the-12-weekly-profiles/',
    },
    {
      title: 'Next: Time and Price: Quadrants and Octants',
      path: '/learn/ict-time-price-grids-quadrants-octants/',
    },
    {
      title: 'Asian Range & London Open Liquidity',
      path: '/learn/asian-range-london-open/',
    },
    {
      title: 'Kill Zones Explained: Timing Market Liquidity',
      path: '/learn/kill-zones-explained/',
    },
  ];
  return (
    <nav className="rr-related-reading" aria-label={t('Continue Studying Related Chapters')}>
      <h2>{t('Continue Studying Related Chapters')}</h2>
      <ul>
        {links.map((item) => (
          <li key={item.path}>
            <a className={linkClassForUrl(item.path)} href={href(item.path)}>
              <span>{t(item.title)}</span>
              <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
};
