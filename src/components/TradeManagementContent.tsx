import React from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  BookOpen,
  Compass,
  HelpCircle,
  Layers,
  ShieldAlert,
  Sliders,
  TrendingUp,
} from 'lucide-react';
import { tradeManagementDocument, type TradeManagementBlock } from '../data/chapters/tradeManagementLesson';
import { useTranslation } from '../i18n/TranslationProvider';
import { renderLessonRichText, type LessonHighlightRule, type LessonLinkRule, linkClassForUrl } from '../utils/lessonRichText';
import { LessonExtract } from './LessonExtract';
import { LessonFaq } from './LessonFaq';
import {
  TradeManagementBeDiagram,
  TradeManagementCalculator,
  TradeManagementChecklist,
  TradeManagementHeroDiagram,
  TradeManagementPartialsDiagram,
  TradeManagementSequence,
  TradeManagementTrailDiagram,
} from './TradeManagementVisual';
import { TradeManagementScene } from './TradeManagementScene';

const ICONS: Record<string, React.ComponentType<{ size?: number; 'aria-hidden'?: boolean | 'true' | 'false' }>> = {
  sliders: Sliders,
  layers: Layers,
  'shield-alert': ShieldAlert,
  'trending-up': TrendingUp,
  activity: Activity,
  compass: Compass,
  'alert-triangle': AlertTriangle,
};

const EN_LINKS: LessonLinkRule[] = [
  { terms: ['1R stop', 'market invalidation'], url: '/learn/stop-placement-invalidation/' },
  { terms: ['Fair Value Gap', 'opposing FVG'], url: '/learn/fair-value-gaps-fvg-and-consequent-encroachment/' },
  { terms: ['Order Block'], url: '/learn/order-blocks-ob-and-mitigation/' },
  { terms: ['Break of Structure'], url: '/learn/break-of-structure-bos-trend-continuation/' },
  { terms: ['liquidity pool'], url: '/learn/liquidity-the-most-misunderstood-word-in-trading/' },
  { terms: ['high-impact FOMC/CPI releases'], url: '/learn/ict-news-volatility-no-trade-framework/' },
  { terms: ['expectancy'], url: '/learn/risk-reward-expectancy/' },
  { terms: ['journal'], url: '/learn/ict-replay-journaling-one-model-study/' },
];

const UR_LINKS: LessonLinkRule[] = [
  { terms: ['1R اسٹاپ', 'مارکیٹ ابطال'], url: '/learn/stop-placement-invalidation/' },
  { terms: ['فیئر ویلیو گیپ', 'FVG'], url: '/learn/fair-value-gaps-fvg-and-consequent-encroachment/' },
  { terms: ['آرڈر بلاک'], url: '/learn/order-blocks-ob-and-mitigation/' },
  { terms: ['بریک آف اسٹرکچر'], url: '/learn/break-of-structure-bos-trend-continuation/' },
  { terms: ['لیکویڈیٹی پول'], url: '/learn/liquidity-the-most-misunderstood-word-in-trading/' },
  { terms: ['FOMC/CPI اعلانات'], url: '/learn/ict-news-volatility-no-trade-framework/' },
  { terms: ['ایکسپیکٹنسی'], url: '/learn/risk-reward-expectancy/' },
  { terms: ['جرنل'], url: '/learn/ict-replay-journaling-one-model-study/' },
];

const EN_HIGHLIGHTS: LessonHighlightRule[] = [
  { term: 'Trade management', tone: 'key' },
  { term: 'Structural Swing Trail', tone: 'key' },
  { term: '+1.2R–1.5R', tone: 'level' },
  { term: '16:00–17:00 NY close', tone: 'level' },
  { term: '1.5× or 2.0× Average True Range', tone: 'level' },
  { term: 'completed Break of Structure', tone: 'confirm' },
  { term: 'candle body closes', tone: 'confirm' },
  { term: 'no free lunch', tone: 'warn' },
  { term: 'too soon', tone: 'warn' },
  { term: 'mid-trade tampering', tone: 'warn' },
];

const UR_HIGHLIGHTS: LessonHighlightRule[] = [
  { term: 'ٹریڈ مینجمنٹ', tone: 'key' },
  { term: 'اسٹرکچرل سوئنگ ٹریل', tone: 'key' },
  { term: '+1.2R–1.5R', tone: 'level' },
  { term: '16:00–17:00 نیویارک بندش', tone: 'level' },
  { term: 'مکمل بریک آف اسٹرکچر', tone: 'confirm' },
  { term: 'کینڈل باڈی کلوز', tone: 'confirm' },
  { term: 'بہت جلدی', tone: 'warn' },
  { term: 'دورانِ ٹریڈ چھیڑ چھاڑ', tone: 'warn' },
];

export const TradeManagementContent: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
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

  const renderBlock = (b: TradeManagementBlock, idx: number) => {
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
        <div key={idx} className="fvg-table-scroll tm-table-wrap">
          <table className="tm-table">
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
    <div className="fvg-document tm-document">
      <details className="tm-toc">
        <summary>
          <BookOpen size={16} aria-hidden="true" />
          <span>{t('Chapter 83 Contents — 7 Sections & FAQ')}</span>
        </summary>
        <ol className="tm-toc-list">
          {tradeManagementDocument.sections.map((s, i) => (
            <li key={s.number}>
              <a className="rr-inline-link" href={`#rr-section-${i}`}>{s.number}. {t(s.title)}</a>
            </li>
          ))}
          <li>
            <a className="rr-inline-link" href="#trade-management-faq">8. {t('Frequently Asked Questions')}</a>
          </li>
        </ol>
      </details>

      {tradeManagementDocument.sections.map((sec, i) => {
        const Icon = ICONS[sec.icon] || Sliders;
        return (
          <section className="rr-text-section fvg-document-section" key={sec.number} id={`rr-section-${i}`}>
            <h2 className="tm-sec-head">
              <span className="tm-sec-icon"><Icon size={17} aria-hidden="true" /></span>
              <span>{t(sec.title)}</span>
            </h2>
            {sec.blocks.map((b, bi) => renderBlock(b, bi))}
            {sec.number === 1 && <TradeManagementHeroDiagram />}
            {sec.number === 2 && <TradeManagementPartialsDiagram />}
            {sec.number === 3 && <TradeManagementBeDiagram />}
            {sec.number === 4 && <TradeManagementTrailDiagram />}
            {sec.number === 5 && (
              <>
                <TradeManagementScene staticOnly={staticOnly} />
                <TradeManagementCalculator staticOnly={staticOnly} />
              </>
            )}
            {sec.number === 6 && <TradeManagementSequence staticOnly={staticOnly} />}
            {sec.number === 7 && <TradeManagementChecklist staticOnly={staticOnly} />}
          </section>
        );
      })}

      <section className="rr-text-section fvg-document-section" id="trade-management-faq">
        <h2 className="tm-sec-head">
          <span className="tm-sec-icon"><HelpCircle size={17} aria-hidden="true" /></span>
          <span>{t('Frequently Asked Questions')}</span>
        </h2>
        <div className="fvg-faq">
          {tradeManagementDocument.faqs.map((faq, fIdx) => (
            <LessonFaq
              key={faq.question}
              id={`trade-management-faq-${fIdx}`}
              group="trade-management-faq"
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

export const TradeManagementRelatedLinks: React.FC = () => {
  const { t, href } = useTranslation();
  const links = [
    {
      title: 'Previous: Stop Placement & Trade Invalidation',
      path: '/learn/stop-placement-invalidation/',
    },
    {
      title: 'Next: Small Accounts — Risk Math & Growth Limits',
      path: '/learn/core-content-month-2-growing-small-accounts/',
    },
    {
      title: 'Risk-to-Reward & Expectancy: Setup Math',
      path: '/learn/risk-reward-expectancy/',
    },
    {
      title: 'Market Conditions: When Not to Trade',
      path: '/learn/core-content-month-1-elements-of-trade-setup/',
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
