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
  TrendingDown,
} from 'lucide-react';
import { riskManagementDocument, type RiskManagementBlock } from '../data/chapters/riskManagementLesson';
import { useTranslation } from '../i18n/TranslationProvider';
import { renderLessonRichText, type LessonHighlightRule, type LessonLinkRule, linkClassForUrl } from '../utils/lessonRichText';
import { LessonExtract } from './LessonExtract';
import { LessonFaq } from './LessonFaq';
import {
  RiskManagementAsymmetryDiagram,
  RiskManagementBreakersDiagram,
  RiskManagementCalculator,
  RiskManagementChecklist,
  RiskManagementCorrelationDiagram,
  RiskManagementHeroDiagram,
  RiskManagementSequence,
} from './RiskManagementVisual';
import { RiskManagementScene } from './RiskManagementScene';

const ICONS: Record<string, React.ComponentType<{ size?: number; 'aria-hidden'?: boolean | 'true' | 'false' }>> = {
  'shield-alert': ShieldAlert,
  sliders: Sliders,
  'trending-down': TrendingDown,
  layers: Layers,
  activity: Activity,
  compass: Compass,
  'alert-triangle': AlertTriangle,
};

const EN_LINKS: LessonLinkRule[] = [
  { terms: ['Fair Value Gap', 'FVG'], url: '/learn/fair-value-gaps-fvg-and-consequent-encroachment/' },
  { terms: ['Order Block', 'Order Blocks'], url: '/learn/order-blocks-ob-and-mitigation/' },
  { terms: ['Market Structure Shift'], url: '/learn/market-structure-shift-mss-verified-directional-shift/' },
  { terms: ['liquidity sweeps', 'liquidity sweep'], url: '/learn/liquidity-sweep-vs-stop-hunt/' },
  { terms: ['structural invalidation'], url: '/learn/stop-placement-invalidation/' },
  { terms: ['R-multiples'], url: '/learn/risk-reward-expectancy/' },
  { terms: ['pre-news no-trade windows'], url: '/learn/ict-news-volatility-no-trade-framework/' },
  { terms: ['replay logs'], url: '/learn/ict-replay-journaling-one-model-study/' },
];

const UR_LINKS: LessonLinkRule[] = [
  { terms: ['فیئر ویلیو گیپ', 'FVG'], url: '/learn/fair-value-gaps-fvg-and-consequent-encroachment/' },
  { terms: ['آرڈر بلاک'], url: '/learn/order-blocks-ob-and-mitigation/' },
  { terms: ['مارکیٹ اسٹرکچر شفٹ'], url: '/learn/market-structure-shift-mss-verified-directional-shift/' },
  { terms: ['لیکویڈیٹی سویپس'], url: '/learn/liquidity-sweep-vs-stop-hunt/' },
  { terms: ['اسٹرکچرل ابطال'], url: '/learn/stop-placement-invalidation/' },
  { terms: ['R-ملٹیپلز'], url: '/learn/risk-reward-expectancy/' },
  { terms: ['خبروں کے وقت'], url: '/learn/ict-news-volatility-no-trade-framework/' },
  { terms: ['ری پلے لاگز'], url: '/learn/ict-replay-journaling-one-model-study/' },
];

const EN_HIGHLIGHTS: LessonHighlightRule[] = [
  { term: '0.25% and 1.0%', tone: 'level' },
  { term: '1% ($100)', tone: 'level' },
  { term: '1.5%–2.0%', tone: 'level' },
  { term: 'Risk management', tone: 'key' },
  { term: 'Position sizing', tone: 'key' },
  { term: 'fractional risk', tone: 'confirm' },
  { term: 'circuit breakers', tone: 'confirm' },
  { term: 'round calculated contract or share sizes DOWN', tone: 'warn' },
  { term: 'not a guaranteed fill price', tone: 'warn' },
  { term: 'permanent capital destruction', tone: 'warn' },
];

const UR_HIGHLIGHTS: LessonHighlightRule[] = [
  { term: '0.25% سے 1.0%', tone: 'level' },
  { term: '1% ($100)', tone: 'level' },
  { term: 'رسک مینجمنٹ', tone: 'key' },
  { term: 'پوزیشن سائزنگ', tone: 'key' },
  { term: 'فریکشنل رسک', tone: 'confirm' },
  { term: 'سرکٹ بریکرز', tone: 'confirm' },
  { term: 'ہمیشہ نیچے راؤنڈ کریں', tone: 'warn' },
  { term: 'یقینی فل قیمت نہیں', tone: 'warn' },
];

export const RiskManagementContent: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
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

  const renderBlock = (b: RiskManagementBlock, idx: number) => {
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
        <div key={idx} className="fvg-table-scroll rm-table-wrap">
          <table className="rm-table">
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
    <div className="fvg-document rm-document">
      <details className="rm-toc">
        <summary>
          <BookOpen size={16} aria-hidden="true" />
          <span>{t('Chapter 80 Contents — 7 Sections & FAQ')}</span>
        </summary>
        <ol className="rm-toc-list">
          {riskManagementDocument.sections.map((s, i) => (
            <li key={s.number}>
              <a className="rr-inline-link" href={`#rr-section-${i}`}>{s.number}. {t(s.title)}</a>
            </li>
          ))}
          <li>
            <a className="rr-inline-link" href="#risk-management-faq">8. {t('Frequently Asked Questions')}</a>
          </li>
        </ol>
      </details>

      {riskManagementDocument.sections.map((sec, i) => {
        const Icon = ICONS[sec.icon] || ShieldAlert;
        return (
          <section className="rr-text-section fvg-document-section" key={sec.number} id={`rr-section-${i}`}>
            <h2 className="rm-sec-head">
              <span className="rm-sec-icon"><Icon size={17} aria-hidden="true" /></span>
              <span>{t(sec.title)}</span>
            </h2>
            {sec.blocks.map((b, bi) => renderBlock(b, bi))}
            {sec.number === 1 && <RiskManagementHeroDiagram />}
            {sec.number === 3 && <RiskManagementAsymmetryDiagram />}
            {sec.number === 4 && <RiskManagementCorrelationDiagram />}
            {sec.number === 5 && (
              <>
                <RiskManagementScene staticOnly={staticOnly} />
                <RiskManagementCalculator staticOnly={staticOnly} />
              </>
            )}
            {sec.number === 6 && (
              <>
                <RiskManagementBreakersDiagram />
                <RiskManagementSequence staticOnly={staticOnly} />
              </>
            )}
            {sec.number === 7 && <RiskManagementChecklist staticOnly={staticOnly} />}
          </section>
        );
      })}

      <section className="rr-text-section fvg-document-section" id="risk-management-faq">
        <h2 className="rm-sec-head">
          <span className="rm-sec-icon"><HelpCircle size={17} aria-hidden="true" /></span>
          <span>{t('Frequently Asked Questions')}</span>
        </h2>
        <div className="fvg-faq">
          {riskManagementDocument.faqs.map((faq, fIdx) => (
            <LessonFaq
              key={faq.question}
              id={`risk-management-faq-${fIdx}`}
              group="risk-management-faq"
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

export const RiskManagementRelatedLinks: React.FC = () => {
  const { t, href } = useTranslation();
  const links = [
    {
      title: 'Previous: Weekly Options — SPX Premium & Risk',
      path: '/learn/ict-weekly-options-payoffs-and-risk/',
    },
    {
      title: 'Next: Risk-to-Reward & Expectancy — Setup Math',
      path: '/learn/risk-reward-expectancy/',
    },
    {
      title: 'Stop Placement & Trade Invalidation',
      path: '/learn/stop-placement-invalidation/',
    },
    {
      title: 'Small Accounts: Risk Math & Growth Limits',
      path: '/learn/core-content-month-2-growing-small-accounts/',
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
