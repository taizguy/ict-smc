import React from 'react';
import {
  Activity,
  ArrowUpRight,
  BookOpen,
  CheckSquare,
  EyeOff,
  FileText,
  HelpCircle,
  Layers,
  Shield,
  Target,
} from 'lucide-react';
import { tradeJournalingDocument, type TradeJournalingBlock } from '../data/chapters/tradeJournalingLesson';
import { useTranslation } from '../i18n/TranslationProvider';
import { renderLessonRichText, type LessonHighlightRule, type LessonLinkRule, linkClassForUrl } from '../utils/lessonRichText';
import { LessonExtract } from './LessonExtract';
import { LessonFaq } from './LessonFaq';
import {
  TradeJournalingBucketsDiagram,
  TradeJournalingCalculator,
  TradeJournalingChecklist,
  TradeJournalingEvidenceDiagram,
  TradeJournalingHeroDiagram,
  TradeJournalingSchemaDiagram,
  TradeJournalingSequence,
} from './TradeJournalingVisual';
import { TradeJournalingScene } from './TradeJournalingScene';

const ICONS: Record<string, React.ComponentType<{ size?: number; 'aria-hidden'?: boolean | 'true' | 'false' }>> = {
  target: Target,
  'eye-off': EyeOff,
  layers: Layers,
  shield: Shield,
  'file-text': FileText,
  activity: Activity,
  'check-square': CheckSquare,
};

const EN_LINKS: LessonLinkRule[] = [
  { terms: ['first presented FVG', 'first-presented FVG'], url: '/learn/the-1st-presented-fvg-the-0931-rule/' },
  { terms: ['Venom'], url: '/learn/the-ict-venom-model-five-stage-delivery/' },
  { terms: ['Backtest Lab'], url: '/tools/backtest/' },
  { terms: ['hindsight bias'], url: '/learn/ict-2026-backtesting-journaling-trade-management/' },
];

const UR_LINKS: LessonLinkRule[] = [
  { terms: ['First Presented FVG'], url: '/learn/the-1st-presented-fvg-the-0931-rule/' },
  { terms: ['Venom'], url: '/learn/the-ict-venom-model-five-stage-delivery/' },
  { terms: ['Backtest Lab'], url: '/tools/backtest/' },
];

const EN_HIGHLIGHTS: LessonHighlightRule[] = [
  { term: '+4R', tone: 'level' },
  { term: 'five trades', tone: 'level' },
  { term: 'hindsight bias', tone: 'warn' },
  { term: 'inferences', tone: 'key' },
];

const UR_HIGHLIGHTS: LessonHighlightRule[] = [
  { term: '+4R', tone: 'level' },
  { term: 'پانچ ٹریڈز', tone: 'level' },
  { term: 'ہائنڈ سائٹ تعصب', tone: 'warn' },
];

export const TradeJournalingContent: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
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

  const renderBlock = (b: TradeJournalingBlock, idx: number) => {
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
        <div key={idx} className="fvg-table-scroll tj-table-wrap">
          <table className="tj-table">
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
    <div className="fvg-document tj-document">
      <details className="tj-toc">
        <summary>
          <BookOpen size={16} aria-hidden="true" />
          <span>{t('Chapter 90 Contents — 7 Sections & FAQ')}</span>
        </summary>
        <ol className="tj-toc-list">
          {tradeJournalingDocument.sections.map((s, i) => (
            <li key={s.number}>
              <a className="rr-inline-link" href={`#rr-section-${i}`}>{s.number}. {t(s.title)}</a>
            </li>
          ))}
          <li>
            <a className="rr-inline-link" href="#trade-journaling-faq">8. {t('Frequently Asked Questions')}</a>
          </li>
        </ol>
      </details>

      {tradeJournalingDocument.sections.map((sec, i) => {
        const Icon = ICONS[sec.icon] || Target;
        return (
          <section className="rr-text-section fvg-document-section" key={sec.number} id={`rr-section-${i}`}>
            <h2 className="tj-sec-head">
              <span className="tj-sec-icon"><Icon size={17} aria-hidden="true" /></span>
              <span>{t(sec.title)}</span>
            </h2>
            {sec.blocks.map((b, bi) => renderBlock(b, bi))}
            {sec.number === 2 && <TradeJournalingHeroDiagram />}
            {sec.number === 3 && <TradeJournalingBucketsDiagram />}
            {sec.number === 4 && <TradeJournalingEvidenceDiagram />}
            {sec.number === 5 && (
              <>
                <TradeJournalingSchemaDiagram />
                <TradeJournalingSequence staticOnly={staticOnly} />
              </>
            )}
            {sec.number === 6 && (
              <>
                <TradeJournalingScene staticOnly={staticOnly} />
                <TradeJournalingCalculator staticOnly={staticOnly} />
              </>
            )}
            {sec.number === 7 && <TradeJournalingChecklist staticOnly={staticOnly} />}
          </section>
        );
      })}

      <section className="rr-text-section fvg-document-section" id="trade-journaling-faq">
        <h2 className="tj-sec-head">
          <span className="tj-sec-icon"><HelpCircle size={17} aria-hidden="true" /></span>
          <span>{t('Frequently Asked Questions')}</span>
        </h2>
        <div className="fvg-faq">
          {tradeJournalingDocument.faqs.map((faq, fIdx) => (
            <LessonFaq
              key={faq.question}
              id={`trade-journaling-faq-${fIdx}`}
              group="trade-journaling-faq"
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

export const TradeJournalingRelatedLinks: React.FC = () => {
  const { t, href } = useTranslation();
  const links = [
    {
      title: 'Previous: Weekly Market Preparation Routine',
      path: '/learn/weekly-preparation-routine/',
    },
    {
      title: 'Next: Backtesting — Samples, Hindsight and Management',
      path: '/learn/ict-2026-backtesting-journaling-trade-management/',
    },
    {
      title: 'First Presented FVG (09:31 Rule)',
      path: '/learn/the-1st-presented-fvg-the-0931-rule/',
    },
    {
      title: 'The Venom Model: Five-Stage Delivery',
      path: '/learn/the-ict-venom-model-five-stage-delivery/',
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
