import React from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  BookOpen,
  Calendar,
  CheckSquare,
  Compass,
  FileText,
  HelpCircle,
  Layout,
  List,
} from 'lucide-react';
import { beginnerStudyPlanDocument, type BeginnerStudyPlanBlock } from '../data/chapters/beginnerStudyPlanLesson';
import { useTranslation } from '../i18n/TranslationProvider';
import { renderLessonRichText, type LessonHighlightRule, type LessonLinkRule, linkClassForUrl } from '../utils/lessonRichText';
import { LessonExtract } from './LessonExtract';
import { LessonFaq } from './LessonFaq';
import {
  BeginnerStudyPlanCalculator,
  BeginnerStudyPlanChecklist,
  BeginnerStudyPlanFiveLogDiagram,
  BeginnerStudyPlanHeroDiagram,
  BeginnerStudyPlanSequence,
  BeginnerStudyPlanThreeChartsDiagram,
  BeginnerStudyPlanWorked100Diagram,
} from './BeginnerStudyPlanVisual';
import { BeginnerStudyPlanScene } from './BeginnerStudyPlanScene';

const ICONS: Record<string, React.ComponentType<{ size?: number; 'aria-hidden'?: boolean | 'true' | 'false' }>> = {
  compass: Compass,
  list: List,
  activity: Activity,
  'alert-triangle': AlertTriangle,
  calendar: Calendar,
  layout: Layout,
  'file-text': FileText,
  'check-square': CheckSquare,
};

const EN_LINKS: LessonLinkRule[] = [
  { terms: ['fair value gap'], url: '/learn/fair-value-gaps-fvg-and-consequent-encroachment/' },
  { terms: ['market structure'], url: '/learn/market-structure-shift-mss-verified-directional-shift/' },
  { terms: ['liquidity'], url: '/learn/liquidity-sweep-vs-stop-hunt/' },
  { terms: ['trading plan'], url: '/learn/building-a-trading-plan/' },
  { terms: ['weekly profiles lesson'], url: '/learn/the-12-weekly-profiles/' },
  { terms: ['weekly preparation routine'], url: '/learn/weekly-preparation-routine/' },
  { terms: ['daily bias'], url: '/learn/daily-bias/' },
];

const UR_LINKS: LessonLinkRule[] = [
  { terms: ['فیئر ویلیو گیپ'], url: '/learn/fair-value-gaps-fvg-and-consequent-encroachment/' },
  { terms: ['مارکیٹ اسٹرکچر'], url: '/learn/market-structure-shift-mss-verified-directional-shift/' },
  { terms: ['لیکویڈیٹی'], url: '/learn/liquidity-sweep-vs-stop-hunt/' },
  { terms: ['ٹریڈنگ پلان'], url: '/learn/building-a-trading-plan/' },
  { terms: ['ہفتہ وار پروفائلز'], url: '/learn/the-12-weekly-profiles/' },
];

const EN_HIGHLIGHTS: LessonHighlightRule[] = [
  { term: 'America/New_York', tone: 'level' },
  { term: '09:35', tone: 'level' },
  { term: 'three charts, three jobs', tone: 'key' },
  { term: 'look-ahead bias', tone: 'warn' },
];

const UR_HIGHLIGHTS: LessonHighlightRule[] = [
  { term: 'America/New_York', tone: 'level' },
  { term: '09:35', tone: 'level' },
  { term: 'تین چارٹ، تین کام', tone: 'key' },
];

export const BeginnerStudyPlanContent: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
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

  const renderBlock = (b: BeginnerStudyPlanBlock, idx: number) => {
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
        <div key={idx} className="fvg-table-scroll bsp-table-wrap">
          <table className="bsp-table">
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
    <div className="fvg-document bsp-document">
      <details className="bsp-toc">
        <summary>
          <BookOpen size={16} aria-hidden="true" />
          <span>{t('Chapter 92 Contents — 8 Sections & FAQ')}</span>
        </summary>
        <ol className="bsp-toc-list">
          {beginnerStudyPlanDocument.sections.map((s, i) => (
            <li key={s.number}>
              <a className="rr-inline-link" href={`#rr-section-${i}`}>{s.number}. {t(s.title)}</a>
            </li>
          ))}
          <li>
            <a className="rr-inline-link" href="#beginner-study-plan-faq">9. {t('Frequently Asked Questions')}</a>
          </li>
        </ol>
      </details>

      {beginnerStudyPlanDocument.sections.map((sec, i) => {
        const Icon = ICONS[sec.icon] || Compass;
        return (
          <section className="rr-text-section fvg-document-section" key={sec.number} id={`rr-section-${i}`}>
            <h2 className="bsp-sec-head">
              <span className="bsp-sec-icon"><Icon size={17} aria-hidden="true" /></span>
              <span>{t(sec.title)}</span>
            </h2>
            {sec.blocks.map((b, bi) => renderBlock(b, bi))}
            {sec.number === 1 && <BeginnerStudyPlanHeroDiagram />}
            {sec.number === 3 && <BeginnerStudyPlanWorked100Diagram />}
            {sec.number === 6 && <BeginnerStudyPlanThreeChartsDiagram />}
            {sec.number === 7 && (
              <>
                <BeginnerStudyPlanFiveLogDiagram />
                <BeginnerStudyPlanScene staticOnly={staticOnly} />
                <BeginnerStudyPlanCalculator staticOnly={staticOnly} />
              </>
            )}
            {sec.number === 8 && (
              <>
                <BeginnerStudyPlanSequence staticOnly={staticOnly} />
                <BeginnerStudyPlanChecklist staticOnly={staticOnly} />
              </>
            )}
          </section>
        );
      })}

      <section className="rr-text-section fvg-document-section" id="beginner-study-plan-faq">
        <h2 className="bsp-sec-head">
          <span className="bsp-sec-icon"><HelpCircle size={17} aria-hidden="true" /></span>
          <span>{t('Frequently Asked Questions')}</span>
        </h2>
        <div className="fvg-faq">
          {beginnerStudyPlanDocument.faqs.map((faq, fIdx) => (
            <LessonFaq
              key={faq.question}
              id={`beginner-study-plan-faq-${fIdx}`}
              group="beginner-study-plan-faq"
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

export const BeginnerStudyPlanRelatedLinks: React.FC = () => {
  const { t, href } = useTranslation();
  const links = [
    {
      title: 'Previous: Backtesting — Samples, Hindsight and Management',
      path: '/learn/ict-2026-backtesting-journaling-trade-management/',
    },
    {
      title: 'Next: Gold Trading — Daily Bias and Sessions',
      path: '/learn/trader-abdullah-masood-masterclass/',
    },
    {
      title: 'The 12 Weekly Profiles',
      path: '/learn/the-12-weekly-profiles/',
    },
    {
      title: 'Trade Journaling: Replay and One-Model Review',
      path: '/learn/ict-replay-journaling-one-model-study/',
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
