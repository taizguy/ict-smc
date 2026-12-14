import React from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  BookOpen,
  CheckSquare,
  Clock,
  Compass,
  Filter,
  HelpCircle,
  Layers,
  ShieldCheck,
} from 'lucide-react';
import { patienceDisciplineDocument, type PatienceDisciplineBlock } from '../data/chapters/patienceDisciplineLesson';
import { useTranslation } from '../i18n/TranslationProvider';
import { renderLessonRichText, type LessonHighlightRule, type LessonLinkRule, linkClassForUrl } from '../utils/lessonRichText';
import { LessonExtract } from './LessonExtract';
import { LessonFaq } from './LessonFaq';
import {
  PatienceDisciplineCalculator,
  PatienceDisciplineChecklist,
  PatienceDisciplineFrictionDiagram,
  PatienceDisciplineGradingDiagram,
  PatienceDisciplineHeroDiagram,
  PatienceDisciplineSequence,
  PatienceDisciplineVagueDiagram,
} from './PatienceDisciplineVisual';
import { PatienceDisciplineScene } from './PatienceDisciplineScene';

const ICONS: Record<string, React.ComponentType<{ size?: number; 'aria-hidden'?: boolean | 'true' | 'false' }>> = {
  'shield-check': ShieldCheck,
  filter: Filter,
  clock: Clock,
  'check-square': CheckSquare,
  activity: Activity,
  layers: Layers,
  compass: Compass,
};

const EN_LINKS: LessonLinkRule[] = [
  { terms: ['cold state', 'hot state'], url: '/learn/trading-psychology/' },
  { terms: ['08:30–11:30 America/New_York', 'high-liquidity sessions'], url: '/learn/time-and-session-liquidity-the-global-clock/' },
  { terms: ['H1 FVG', 'FVG'], url: '/learn/fair-value-gaps-fvg-and-consequent-encroachment/' },
  { terms: ['prior day low'], url: '/learn/liquidity-sweep-vs-stop-hunt/' },
  { terms: ['pre-news'], url: '/learn/ict-news-volatility-no-trade-framework/' },
  { terms: ['review journal'], url: '/learn/ict-replay-journaling-one-model-study/' },
  { terms: ['written rules'], url: '/learn/building-a-trading-plan/' },
];

const UR_LINKS: LessonLinkRule[] = [
  { terms: ['پرسکون حالت'], url: '/learn/trading-psychology/' },
  { terms: ['زیادہ لیکویڈیٹی سیشن'], url: '/learn/time-and-session-liquidity-the-global-clock/' },
  { terms: ['H1 FVG', 'FVG'], url: '/learn/fair-value-gaps-fvg-and-consequent-encroachment/' },
  { terms: ['جائزہ جرنل'], url: '/learn/ict-replay-journaling-one-model-study/' },
  { terms: ['تحریری اصول'], url: '/learn/building-a-trading-plan/' },
];

const EN_HIGHLIGHTS: LessonHighlightRule[] = [
  { term: '85%', tone: 'level' },
  { term: '-2R', tone: 'level' },
  { term: '08:30–11:30 America/New_York', tone: 'level' },
  { term: 'Trading discipline', tone: 'key' },
  { term: 'pre-trade checklist', tone: 'confirm' },
  { term: 'A-grade', tone: 'confirm' },
  { term: 'C-grade win', tone: 'warn' },
  { term: 'boredom trades', tone: 'warn' },
];

const UR_HIGHLIGHTS: LessonHighlightRule[] = [
  { term: '85%', tone: 'level' },
  { term: '-2R', tone: 'level' },
  { term: 'ٹریڈنگ نظم و ضبط', tone: 'key' },
  { term: 'پری ٹریڈ چیک لسٹ', tone: 'confirm' },
  { term: 'A-گریڈ', tone: 'confirm' },
  { term: 'C-گریڈ جیت', tone: 'warn' },
  { term: 'بوریت کی ٹریڈز', tone: 'warn' },
];

export const PatienceDisciplineContent: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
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

  const renderBlock = (b: PatienceDisciplineBlock, idx: number) => {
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
        <div key={idx} className="fvg-table-scroll pd-table-wrap">
          <table className="pd-table">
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
    <div className="fvg-document pd-document">
      <details className="pd-toc">
        <summary>
          <BookOpen size={16} aria-hidden="true" />
          <span>{t('Chapter 87 Contents — 7 Sections & FAQ')}</span>
        </summary>
        <ol className="pd-toc-list">
          {patienceDisciplineDocument.sections.map((s, i) => (
            <li key={s.number}>
              <a className="rr-inline-link" href={`#rr-section-${i}`}>{s.number}. {t(s.title)}</a>
            </li>
          ))}
          <li>
            <a className="rr-inline-link" href="#patience-discipline-faq">8. {t('Frequently Asked Questions')}</a>
          </li>
        </ol>
      </details>

      {patienceDisciplineDocument.sections.map((sec, i) => {
        const Icon = ICONS[sec.icon] || ShieldCheck;
        return (
          <section className="rr-text-section fvg-document-section" key={sec.number} id={`rr-section-${i}`}>
            <h2 className="pd-sec-head">
              <span className="pd-sec-icon"><Icon size={17} aria-hidden="true" /></span>
              <span>{t(sec.title)}</span>
            </h2>
            {sec.blocks.map((b, bi) => renderBlock(b, bi))}
            {sec.number === 1 && <PatienceDisciplineHeroDiagram />}
            {sec.number === 2 && <PatienceDisciplineVagueDiagram />}
            {sec.number === 3 && <PatienceDisciplineFrictionDiagram />}
            {sec.number === 4 && <PatienceDisciplineSequence staticOnly={staticOnly} />}
            {sec.number === 5 && (
              <>
                <PatienceDisciplineGradingDiagram />
                <PatienceDisciplineScene staticOnly={staticOnly} />
                <PatienceDisciplineCalculator staticOnly={staticOnly} />
              </>
            )}
            {sec.number === 7 && <PatienceDisciplineChecklist staticOnly={staticOnly} />}
          </section>
        );
      })}

      <section className="rr-text-section fvg-document-section" id="patience-discipline-faq">
        <h2 className="pd-sec-head">
          <span className="pd-sec-icon"><HelpCircle size={17} aria-hidden="true" /></span>
          <span>{t('Frequently Asked Questions')}</span>
        </h2>
        <div className="fvg-faq">
          {patienceDisciplineDocument.faqs.map((faq, fIdx) => (
            <LessonFaq
              key={faq.question}
              id={`patience-discipline-faq-${fIdx}`}
              group="patience-discipline-faq"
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

export const PatienceDisciplineRelatedLinks: React.FC = () => {
  const { t, href } = useTranslation();
  const links = [
    {
      title: 'Previous: Trading Psychology — Fear, Greed and FOMO',
      path: '/learn/trading-psychology/',
    },
    {
      title: 'Next: Building a Trading Plan',
      path: '/learn/building-a-trading-plan/',
    },
    {
      title: 'Market Conditions: When Not to Trade',
      path: '/learn/core-content-month-1-elements-of-trade-setup/',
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
