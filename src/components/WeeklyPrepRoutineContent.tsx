import React from 'react';
import {
  ArrowUpRight,
  BookOpen,
  Calendar,
  CheckSquare,
  Compass,
  GitBranch,
  Globe,
  HelpCircle,
  Layers,
  Layout,
} from 'lucide-react';
import { weeklyPrepRoutineDocument, type WeeklyPrepRoutineBlock } from '../data/chapters/weeklyPrepRoutineLesson';
import { useTranslation } from '../i18n/TranslationProvider';
import { renderLessonRichText, type LessonHighlightRule, type LessonLinkRule, linkClassForUrl } from '../utils/lessonRichText';
import { LessonExtract } from './LessonExtract';
import { LessonFaq } from './LessonFaq';
import {
  WeeklyPrepRoutineCalculator,
  WeeklyPrepRoutineCalendarDiagram,
  WeeklyPrepRoutineChecklist,
  WeeklyPrepRoutineHeroDiagram,
  WeeklyPrepRoutineSequence,
  WeeklyPrepRoutineTwoSidedDiagram,
  WeeklyPrepRoutineWorkspaceDiagram,
} from './WeeklyPrepRoutineVisual';
import { WeeklyPrepRoutineScene } from './WeeklyPrepRoutineScene';

const ICONS: Record<string, React.ComponentType<{ size?: number; 'aria-hidden'?: boolean | 'true' | 'false' }>> = {
  calendar: Calendar,
  globe: Globe,
  layers: Layers,
  'git-branch': GitBranch,
  layout: Layout,
  compass: Compass,
  'check-square': CheckSquare,
};

const EN_LINKS: LessonLinkRule[] = [
  { terms: ['top-down analysis'], url: '/learn/the-complete-ict-top-down-model-and-execution-blueprint/' },
  { terms: ['Fair Value Gaps'], url: '/learn/fair-value-gaps-fvg-and-consequent-encroachment/' },
  { terms: ['liquidity pools'], url: '/learn/htf-liquidity-maps/' },
  { terms: ['dealing range'], url: '/learn/dealing-range-marking/' },
  { terms: ['DXY', '10Y yields'], url: '/learn/core-content-month-4-advanced-pd-arrays-and-yields/' },
  { terms: ['CPI, FOMC, NFP'], url: '/learn/ict-news-volatility-no-trade-framework/' },
  { terms: ['Daily Bias'], url: '/learn/daily-bias/' },
];

const UR_LINKS: LessonLinkRule[] = [
  { terms: ['ٹاپ ڈاؤن تجزیہ'], url: '/learn/the-complete-ict-top-down-model-and-execution-blueprint/' },
  { terms: ['فیئر ویلیو گیپس'], url: '/learn/fair-value-gaps-fvg-and-consequent-encroachment/' },
  { terms: ['لیکویڈیٹی پولز'], url: '/learn/htf-liquidity-maps/' },
  { terms: ['ڈیلنگ رینج'], url: '/learn/dealing-range-marking/' },
  { terms: ['DXY'], url: '/learn/core-content-month-4-advanced-pd-arrays-and-yields/' },
];

const EN_HIGHLIGHTS: LessonHighlightRule[] = [
  { term: '45 minutes', tone: 'level' },
  { term: '2–4', tone: 'level' },
  { term: 'Prior Week High (PWH)', tone: 'key' },
  { term: 'Two-Sided Map', tone: 'confirm' },
  { term: 'Scenario A', tone: 'confirm' },
  { term: 'Scenario B', tone: 'confirm' },
  { term: 'hindsight illusions', tone: 'warn' },
];

const UR_HIGHLIGHTS: LessonHighlightRule[] = [
  { term: '45 منٹ', tone: 'level' },
  { term: '2 سے 4', tone: 'level' },
  { term: 'پچھلے ہفتے کا ہائی (PWH)', tone: 'key' },
  { term: 'منظرنامہ A', tone: 'confirm' },
  { term: 'منظرنامہ B', tone: 'confirm' },
  { term: 'ہائنڈ سائٹ کا فریب', tone: 'warn' },
];

export const WeeklyPrepRoutineContent: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t, href, locale } = useTranslation();
  const usedUrls = new Set<string>();
  const usedHighlights = new Set<string>();
  const links = locale === 'ur' ? UR_LINKS : EN_LINKS;
  const highlights = locale === 'ur' ? UR_HIGHLIGHTS : EN_HIGHLIGHTS;

  const formatProse = (raw: string) =>
    renderLessonRichText(t(raw), {
      href,
      usedUrls,
      usedHighlights,
      links,
      highlights,
      enableLinks: true,
      preserveLocaleText: locale === 'ur',
    });

  const renderBlock = (b: WeeklyPrepRoutineBlock, idx: number) => {
    if (b.type === 'paragraph' && b.text) {
      return <p key={idx}>{formatProse(b.text)}</p>;
    }
    if (b.type === 'list' && b.items) {
      return (
        <ul key={idx}>
          {b.items.map((item) => (
            <li key={item}>{formatProse(item)}</li>
          ))}
        </ul>
      );
    }
    if ((b.type === 'definition' || b.type === 'formula') && b.text && b.name) {
      return (
        <LessonExtract key={idx} name={b.name} kind={b.kind || b.type}>
          <p itemProp="description">{formatProse(b.text)}</p>
        </LessonExtract>
      );
    }
    if (b.type === 'callout' && b.text) {
      const toneClass = b.tone ? `hl-line hl-line-${b.tone}` : 'hl-line';
      return <div key={idx} className={toneClass}>{formatProse(b.text)}</div>;
    }
    if (b.type === 'table' && b.rows) {
      const [head, ...body] = b.rows;
      return (
        <div key={idx} className="fvg-table-scroll wpr-table-wrap">
          <table className="wpr-table">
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
    <div className="fvg-document wpr-document">
      <details className="wpr-toc">
        <summary>
          <BookOpen size={16} aria-hidden="true" />
          <span>{t('Chapter 89 Contents — 7 Sections & FAQ')}</span>
        </summary>
        <ol className="wpr-toc-list">
          {weeklyPrepRoutineDocument.sections.map((s, i) => (
            <li key={s.number}>
              <a className="rr-inline-link" href={`#rr-section-${i}`}>{s.number}. {t(s.title)}</a>
            </li>
          ))}
          <li>
            <a className="rr-inline-link" href="#weekly-preparation-routine-faq">8. {t('Frequently Asked Questions')}</a>
          </li>
        </ol>
      </details>

      {weeklyPrepRoutineDocument.sections.map((sec, i) => {
        const Icon = ICONS[sec.icon] || Calendar;
        return (
          <section className="rr-text-section fvg-document-section" key={sec.number} id={`rr-section-${i}`}>
            <h2 className="wpr-sec-head">
              <span className="wpr-sec-icon"><Icon size={17} aria-hidden="true" /></span>
              <span>{t(sec.title)}</span>
            </h2>
            {sec.blocks.map((b, bi) => renderBlock(b, bi))}
            {sec.number === 1 && <WeeklyPrepRoutineHeroDiagram />}
            {sec.number === 2 && <WeeklyPrepRoutineCalendarDiagram />}
            {sec.number === 4 && <WeeklyPrepRoutineTwoSidedDiagram />}
            {sec.number === 5 && (
              <>
                <WeeklyPrepRoutineWorkspaceDiagram />
                <WeeklyPrepRoutineScene staticOnly={staticOnly} />
                <WeeklyPrepRoutineCalculator staticOnly={staticOnly} />
              </>
            )}
            {sec.number === 6 && <WeeklyPrepRoutineSequence staticOnly={staticOnly} />}
            {sec.number === 7 && <WeeklyPrepRoutineChecklist staticOnly={staticOnly} />}
          </section>
        );
      })}

      <section className="rr-text-section fvg-document-section" id="weekly-preparation-routine-faq">
        <h2 className="wpr-sec-head">
          <span className="wpr-sec-icon"><HelpCircle size={17} aria-hidden="true" /></span>
          <span>{t('Frequently Asked Questions')}</span>
        </h2>
        <div className="fvg-faq">
          {weeklyPrepRoutineDocument.faqs.map((faq, fIdx) => (
            <LessonFaq
              key={faq.question}
              id={`weekly-preparation-routine-faq-${fIdx}`}
              group="weekly-preparation-routine-faq"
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

export const WeeklyPrepRoutineRelatedLinks: React.FC = () => {
  const { t, href } = useTranslation();
  const links = [
    {
      title: 'Previous: Building a Trading Plan',
      path: '/learn/building-a-trading-plan/',
    },
    {
      title: 'Next: Trade Journaling — Replay and One-Model Review',
      path: '/learn/ict-replay-journaling-one-model-study/',
    },
    {
      title: 'The Complete Top-Down Analysis Blueprint',
      path: '/learn/the-complete-ict-top-down-model-and-execution-blueprint/',
    },
    {
      title: 'Beginner Study Plan: A Trading Roadmap',
      path: '/learn/2026-onboarding-from-vision-to-execution/',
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
