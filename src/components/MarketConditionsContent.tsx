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
} from 'lucide-react';
import { marketConditionsDocument, type MarketConditionsBlock } from '../data/chapters/marketConditionsLesson';
import { useTranslation } from '../i18n/TranslationProvider';
import { renderLessonRichText, type LessonHighlightRule, type LessonLinkRule, linkClassForUrl } from '../utils/lessonRichText';
import { LessonExtract } from './LessonExtract';
import { LessonFaq } from './LessonFaq';
import {
  MarketConditionsCalculator,
  MarketConditionsChecklist,
  MarketConditionsChopDiagram,
  MarketConditionsDealingRangeDiagram,
  MarketConditionsHeroDiagram,
  MarketConditionsMatrixDiagram,
  MarketConditionsSequence,
} from './MarketConditionsVisual';
import { MarketConditionsScene } from './MarketConditionsScene';

const ICONS: Record<string, React.ComponentType<{ size?: number; 'aria-hidden'?: boolean | 'true' | 'false' }>> = {
  layers: Layers,
  compass: Compass,
  sliders: Sliders,
  activity: Activity,
  'shield-alert': ShieldAlert,
  'alert-triangle': AlertTriangle,
};

const EN_LINKS: LessonLinkRule[] = [
  { terms: ['dealing range'], url: '/learn/dealing-range-marking/' },
  { terms: ['Market Structure Shift'], url: '/learn/market-structure-shift-mss-verified-directional-shift/' },
  { terms: ['FVGs', 'FVG'], url: '/learn/fair-value-gaps-fvg-and-consequent-encroachment/' },
  { terms: ['PD array'], url: '/learn/ict-pd-array-selection-price-delivery-continuum/' },
  { terms: ['CPI, NFP, or FOMC'], url: '/learn/ict-news-volatility-no-trade-framework/' },
  { terms: ['risk-to-reward'], url: '/learn/risk-reward-expectancy/' },
  { terms: ['risk-management'], url: '/learn/risk-management-basics/' },
];

const UR_LINKS: LessonLinkRule[] = [
  { terms: ['ڈیلنگ رینج'], url: '/learn/dealing-range-marking/' },
  { terms: ['مارکیٹ اسٹرکچر شفٹ'], url: '/learn/market-structure-shift-mss-verified-directional-shift/' },
  { terms: ['FVGs', 'FVG'], url: '/learn/fair-value-gaps-fvg-and-consequent-encroachment/' },
  { terms: ['PD ارے'], url: '/learn/ict-pd-array-selection-price-delivery-continuum/' },
  { terms: ['CPI، NFP یا FOMC'], url: '/learn/ict-news-volatility-no-trade-framework/' },
  { terms: ['رسک ٹو ریوارڈ'], url: '/learn/risk-reward-expectancy/' },
  { terms: ['رسک مینجمنٹ'], url: '/learn/risk-management-basics/' },
];

const EN_HIGHLIGHTS: LessonHighlightRule[] = [
  { term: '50% equilibrium midpoint', tone: 'level' },
  { term: '70%–90%', tone: 'level' },
  { term: 'midpoint = (high + low) / 2', tone: 'level' },
  { term: 'Consolidation', tone: 'key' },
  { term: 'Standing aside', tone: 'confirm' },
  { term: 'Two-Whipsaw Session Cutoff', tone: 'confirm' },
  { term: 'zero directional edge', tone: 'warn' },
  { term: 'hindsight bias', tone: 'warn' },
];

const UR_HIGHLIGHTS: LessonHighlightRule[] = [
  { term: '50% توازن', tone: 'level' },
  { term: '70%–90%', tone: 'level' },
  { term: 'الگ رہنا', tone: 'confirm' },
  { term: 'دو وِپ سا سیشن حد', tone: 'confirm' },
  { term: 'صفر سمتی برتری', tone: 'warn' },
  { term: 'ماضی پرستی کا تعصب', tone: 'warn' },
];

export const MarketConditionsContent: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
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

  const renderBlock = (b: MarketConditionsBlock, idx: number) => {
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
        <div key={idx} className="fvg-table-scroll mc-table-wrap">
          <table className="mc-table">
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
    <div className="fvg-document mc-document">
      <details className="mc-toc">
        <summary>
          <BookOpen size={16} aria-hidden="true" />
          <span>{t('Chapter 85 Contents — 7 Sections & FAQ')}</span>
        </summary>
        <ol className="mc-toc-list">
          {marketConditionsDocument.sections.map((s, i) => (
            <li key={s.number}>
              <a className="rr-inline-link" href={`#rr-section-${i}`}>{s.number}. {t(s.title)}</a>
            </li>
          ))}
          <li>
            <a className="rr-inline-link" href="#market-conditions-faq">8. {t('Frequently Asked Questions')}</a>
          </li>
        </ol>
      </details>

      {marketConditionsDocument.sections.map((sec, i) => {
        const Icon = ICONS[sec.icon] || Layers;
        return (
          <section className="rr-text-section fvg-document-section" key={sec.number} id={`rr-section-${i}`}>
            <h2 className="mc-sec-head">
              <span className="mc-sec-icon"><Icon size={17} aria-hidden="true" /></span>
              <span>{t(sec.title)}</span>
            </h2>
            {sec.blocks.map((b, bi) => renderBlock(b, bi))}
            {sec.number === 1 && <MarketConditionsHeroDiagram />}
            {sec.number === 2 && <MarketConditionsMatrixDiagram />}
            {sec.number === 3 && <MarketConditionsDealingRangeDiagram />}
            {sec.number === 5 && <MarketConditionsChopDiagram />}
            {sec.number === 6 && (
              <>
                <MarketConditionsScene staticOnly={staticOnly} />
                <MarketConditionsCalculator staticOnly={staticOnly} />
              </>
            )}
            {sec.number === 7 && (
              <>
                <MarketConditionsSequence staticOnly={staticOnly} />
                <MarketConditionsChecklist staticOnly={staticOnly} />
              </>
            )}
          </section>
        );
      })}

      <section className="rr-text-section fvg-document-section" id="market-conditions-faq">
        <h2 className="mc-sec-head">
          <span className="mc-sec-icon"><HelpCircle size={17} aria-hidden="true" /></span>
          <span>{t('Frequently Asked Questions')}</span>
        </h2>
        <div className="fvg-faq">
          {marketConditionsDocument.faqs.map((faq, fIdx) => (
            <LessonFaq
              key={faq.question}
              id={`market-conditions-faq-${fIdx}`}
              group="market-conditions-faq"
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

export const MarketConditionsRelatedLinks: React.FC = () => {
  const { t, href } = useTranslation();
  const links = [
    {
      title: 'Previous: Small Accounts — Risk Math & Growth Limits',
      path: '/learn/core-content-month-2-growing-small-accounts/',
    },
    {
      title: 'Dealing Ranges: Marking the Range That Matters',
      path: '/learn/dealing-range-marking/',
    },
    {
      title: 'News & Volatility No-Trade Framework',
      path: '/learn/ict-news-volatility-no-trade-framework/',
    },
    {
      title: 'Risk Management: Risk per Trade, Size & Drawdown',
      path: '/learn/risk-management-basics/',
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
