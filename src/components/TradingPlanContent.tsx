import React from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  BookOpen,
  CheckSquare,
  FileText,
  GitBranch,
  HelpCircle,
  Layers,
  Layout,
  RefreshCw,
  Sliders,
} from 'lucide-react';
import { tradingPlanDocument, type TradingPlanBlock } from '../data/chapters/tradingPlanLesson';
import { useTranslation } from '../i18n/TranslationProvider';
import { renderLessonRichText, type LessonHighlightRule, type LessonLinkRule, linkClassForUrl } from '../utils/lessonRichText';
import { LessonExtract } from './LessonExtract';
import { LessonFaq } from './LessonFaq';
import {
  TradingPlanCalculator,
  TradingPlanChecklist,
  TradingPlanHeroDiagram,
  TradingPlanIfThenDiagram,
  TradingPlanOnePageDiagram,
  TradingPlanSequence,
  TradingPlanVersioningDiagram,
} from './TradingPlanVisual';
import { TradingPlanScene } from './TradingPlanScene';

const ICONS: Record<string, React.ComponentType<{ size?: number; 'aria-hidden'?: boolean | 'true' | 'false' }>> = {
  'file-text': FileText,
  layers: Layers,
  layout: Layout,
  'git-branch': GitBranch,
  sliders: Sliders,
  'refresh-cw': RefreshCw,
  'check-square': CheckSquare,
};

const EN_LINKS: LessonLinkRule[] = [
  { terms: ['session window', 'session hours'], url: '/learn/time-and-session-liquidity-the-global-clock/' },
  { terms: ['CPI, FOMC, NFP', 'macro news'], url: '/learn/ict-news-volatility-no-trade-framework/' },
  { terms: ['structural stop', 'invalidation criteria'], url: '/learn/stop-placement-invalidation/' },
  { terms: ['Weekend prep'], url: '/learn/weekly-preparation-routine/' },
  { terms: ['replay simulation'], url: '/learn/ict-replay-journaling-one-model-study/' },
  { terms: ['out-of-sample'], url: '/learn/ict-2026-backtesting-journaling-trade-management/' },
  { terms: ['rule adherence'], url: '/learn/patience-discipline-rules/' },
];

const UR_LINKS: LessonLinkRule[] = [
  { terms: ['سیشن ونڈو', 'سیشن اوقات'], url: '/learn/time-and-session-liquidity-the-global-clock/' },
  { terms: ['CPI, FOMC, NFP'], url: '/learn/ict-news-volatility-no-trade-framework/' },
  { terms: ['اسٹرکچرل اسٹاپ'], url: '/learn/stop-placement-invalidation/' },
  { terms: ['ویک اینڈ تیاری'], url: '/learn/weekly-preparation-routine/' },
  { terms: ['ری پلے سمولیشن'], url: '/learn/ict-replay-journaling-one-model-study/' },
  { terms: ['اصولوں کی پابندی'], url: '/learn/patience-discipline-rules/' },
];

const EN_HIGHLIGHTS: LessonHighlightRule[] = [
  { term: '0.5%–1.0%', tone: 'level' },
  { term: '-2R', tone: 'level' },
  { term: '20 to 30', tone: 'level' },
  { term: 'Trading plan', tone: 'key' },
  { term: 'One-Page Execution Card', tone: 'confirm' },
  { term: 'If-Then', tone: 'confirm' },
  { term: 'strategy drift', tone: 'warn' },
];

const UR_HIGHLIGHTS: LessonHighlightRule[] = [
  { term: '0.5%–1.0%', tone: 'level' },
  { term: '-2R', tone: 'level' },
  { term: '20 سے 30', tone: 'level' },
  { term: 'ٹریڈنگ پلان', tone: 'key' },
  { term: 'اگر-تو', tone: 'confirm' },
  { term: 'اسٹریٹجی ڈرفٹ', tone: 'warn' },
];

export const TradingPlanContent: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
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

  const renderBlock = (b: TradingPlanBlock, idx: number) => {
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
        <div key={idx} className="fvg-table-scroll tpl-table-wrap">
          <table className="tpl-table">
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
    <div className="fvg-document tpl-document">
      <details className="tpl-toc">
        <summary>
          <BookOpen size={16} aria-hidden="true" />
          <span>{t('Chapter 88 Contents — 7 Sections & FAQ')}</span>
        </summary>
        <ol className="tpl-toc-list">
          {tradingPlanDocument.sections.map((s, i) => (
            <li key={s.number}>
              <a className="rr-inline-link" href={`#rr-section-${i}`}>{s.number}. {t(s.title)}</a>
            </li>
          ))}
          <li>
            <a className="rr-inline-link" href="#building-a-trading-plan-faq">8. {t('Frequently Asked Questions')}</a>
          </li>
        </ol>
      </details>

      {tradingPlanDocument.sections.map((sec, i) => {
        const Icon = ICONS[sec.icon] || FileText;
        return (
          <section className="rr-text-section fvg-document-section" key={sec.number} id={`rr-section-${i}`}>
            <h2 className="tpl-sec-head">
              <span className="tpl-sec-icon"><Icon size={17} aria-hidden="true" /></span>
              <span>{t(sec.title)}</span>
            </h2>
            {sec.blocks.map((b, bi) => renderBlock(b, bi))}
            {sec.number === 2 && <TradingPlanHeroDiagram />}
            {sec.number === 3 && <TradingPlanOnePageDiagram />}
            {sec.number === 4 && <TradingPlanIfThenDiagram />}
            {sec.number === 5 && (
              <>
                <TradingPlanScene staticOnly={staticOnly} />
                <TradingPlanCalculator staticOnly={staticOnly} />
              </>
            )}
            {sec.number === 6 && (
              <>
                <TradingPlanVersioningDiagram />
                <TradingPlanSequence staticOnly={staticOnly} />
              </>
            )}
            {sec.number === 7 && <TradingPlanChecklist staticOnly={staticOnly} />}
          </section>
        );
      })}

      <section className="rr-text-section fvg-document-section" id="building-a-trading-plan-faq">
        <h2 className="tpl-sec-head">
          <span className="tpl-sec-icon"><HelpCircle size={17} aria-hidden="true" /></span>
          <span>{t('Frequently Asked Questions')}</span>
        </h2>
        <div className="fvg-faq">
          {tradingPlanDocument.faqs.map((faq, fIdx) => (
            <LessonFaq
              key={faq.question}
              id={`building-a-trading-plan-faq-${fIdx}`}
              group="building-a-trading-plan-faq"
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

export const TradingPlanRelatedLinks: React.FC = () => {
  const { t, href } = useTranslation();
  const links = [
    {
      title: 'Previous: Patience, Discipline and Written Rules',
      path: '/learn/patience-discipline-rules/',
    },
    {
      title: 'Next: Weekly Market Preparation Routine',
      path: '/learn/weekly-preparation-routine/',
    },
    {
      title: 'Risk Management: Risk per Trade, Size and Drawdown',
      path: '/learn/risk-management-basics/',
    },
    {
      title: 'Backtesting: Samples, Hindsight and Management',
      path: '/learn/ict-2026-backtesting-journaling-trade-management/',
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
