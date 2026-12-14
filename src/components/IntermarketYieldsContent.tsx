import React from 'react';
import {
  Activity,
  ArrowUpRight,
  BookOpen,
  Compass,
  Globe,
  HelpCircle,
  Layers,
  ShieldAlert,
  Sliders,
  TrendingUp,
} from 'lucide-react';
import { intermarketYieldsDocument, type IntermarketYieldsBlock } from '../data/chapters/intermarketYieldsLesson';
import { useTranslation } from '../i18n/TranslationProvider';
import { renderLessonRichText, type LessonHighlightRule, type LessonLinkRule, linkClassForUrl } from '../utils/lessonRichText';
import { LessonExtract } from './LessonExtract';
import { LessonFaq } from './LessonFaq';
import {
  IntermarketYieldsBlocksDiagram,
  IntermarketYieldsCalculator,
  IntermarketYieldsChecklist,
  IntermarketYieldsHeroDiagram,
  IntermarketYieldsSequence,
  IntermarketYieldsTriadDiagram,
  IntermarketYieldsVoidsDiagram,
} from './IntermarketYieldsVisual';
import { IntermarketYieldsScene } from './IntermarketYieldsScene';

const ICONS: Record<string, React.ComponentType<{ size?: number; 'aria-hidden'?: boolean | 'true' | 'false' }>> = {
  globe: Globe,
  layers: Layers,
  'trending-up': TrendingUp,
  activity: Activity,
  sliders: Sliders,
  compass: Compass,
  'shield-alert': ShieldAlert,
};

const EN_LINKS: LessonLinkRule[] = [
  { terms: ['SMT divergence'], url: '/learn/smt-divergence-mechanics/' },
  { terms: ['Order Blocks', 'order-block'], url: '/learn/order-blocks-ob-and-mitigation/' },
  { terms: ['Breaker Blocks', 'bearish breaker', 'Breaker Block'], url: '/learn/breaker-blocks-trading-failed-order-blocks/' },
  { terms: ['Mitigation Blocks', 'mitigation-block', 'Rejection Blocks', 'rejection-block'], url: '/learn/mitigation-and-rejection-blocks/' },
  { terms: ['Fair Value Gap', 'FVG'], url: '/learn/fair-value-gaps-fvg-and-consequent-encroachment/' },
  { terms: ['Liquidity Void', 'liquidity void', 'Vacuum Block'], url: '/learn/volume-imbalance-liquidity-void/' },
  { terms: ['Premium and Discount arrays', 'PD array'], url: '/learn/ict-pd-array-selection-price-delivery-continuum/' },
  { terms: ['COT open interest'], url: '/learn/core-content-month-6-swing-trading-mastery/' },
  { terms: ['Candle Range Theory'], url: '/learn/candle-range-theory-crt-strategy/' },
];

const UR_LINKS: LessonLinkRule[] = [
  { terms: ['SMT ڈائیورجنس'], url: '/learn/smt-divergence-mechanics/' },
  { terms: ['آرڈر بلاکس', 'آرڈر بلاک'], url: '/learn/order-blocks-ob-and-mitigation/' },
  { terms: ['بریکر بلاکس', 'بیئرش بریکر', 'بریکر بلاک', 'بریکر', 'Breaker'], url: '/learn/breaker-blocks-trading-failed-order-blocks/' },
  { terms: ['مٹیگیشن بلاکس', 'ریجیکشن بلاک'], url: '/learn/mitigation-and-rejection-blocks/' },
  { terms: ['فیئر ویلیو گیپ', 'FVG'], url: '/learn/fair-value-gaps-fvg-and-consequent-encroachment/' },
  { terms: ['لیکویڈیٹی وائیڈ', 'ویکیوم بلاک'], url: '/learn/volume-imbalance-liquidity-void/' },
  { terms: ['PD ارے', 'PD اریز'], url: '/learn/ict-pd-array-selection-price-delivery-continuum/' },
  { terms: ['COT اوپن انٹرسٹ'], url: '/learn/core-content-month-6-swing-trading-mastery/' },
  { terms: ['کینڈل رینج تھیوری'], url: '/learn/candle-range-theory-crt-strategy/' },
];

const EN_HIGHLIGHTS: LessonHighlightRule[] = [
  { term: 'US Dollar Index (DXY)', tone: 'key' },
  { term: 'sovereign yield spreads', tone: 'key' },
  { term: 'high–low–higher-high sequence', tone: 'confirm' },
  { term: 'Propulsion', tone: 'key' },
  { term: '50% threshold', tone: 'level' },
  { term: '10Y/30Y', tone: 'level' },
  { term: 'displacement', tone: 'confirm' },
  { term: 'does not guarantee', tone: 'warn' },
  { term: 'can fail again', tone: 'warn' },
  { term: 'flight-to-safety', tone: 'warn' },
];

const UR_HIGHLIGHTS: LessonHighlightRule[] = [
  { term: 'امریکی ڈالر انڈیکس (DXY)', tone: 'key' },
  { term: 'sovereign yield spreads', tone: 'key' },
  { term: 'Propulsion', tone: 'key' },
  { term: '50% حد', tone: 'level' },
  { term: '10 سالہ', tone: 'level' },
  { term: 'US10Y − Foreign10Y', tone: 'level' },
  { term: 'ڈسپلیسمنٹ', tone: 'confirm' },
  { term: 'واضح ابطال', tone: 'confirm' },
  { term: 'تب ناکام ہوتا ہے', tone: 'warn' },
  { term: 'مفروضہ الٹ دیتی ہے', tone: 'warn' },
];

export const IntermarketYieldsContent: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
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

  const renderBlock = (b: IntermarketYieldsBlock, idx: number) => {
    if (b.type === 'paragraph' && b.text) {
      return <p key={idx}>{formatProse(b.text)}</p>;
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
        <div key={idx} className="fvg-table-scroll iy-table-wrap">
          <table className="iy-table">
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
    <div className="fvg-document iy-document">
      <details className="iy-toc">
        <summary>
          <BookOpen size={16} aria-hidden="true" />
          <span>{t('Chapter 61 Contents — 7 Sections & FAQ')}</span>
        </summary>
        <ol className="iy-toc-list">
          {intermarketYieldsDocument.sections.map((s, i) => (
            <li key={s.number}>
              <a className="rr-inline-link" href={`#rr-section-${i}`}>{s.number}. {t(s.title)}</a>
            </li>
          ))}
          <li>
            <a className="rr-inline-link" href="#intermarket-yields-faq">8. {t('Frequently Asked Questions')}</a>
          </li>
        </ol>
      </details>

      {intermarketYieldsDocument.sections.map((sec, i) => {
        const Icon = ICONS[sec.icon] || Globe;
        return (
          <section className="rr-text-section fvg-document-section" key={sec.number} id={`rr-section-${i}`}>
            <h2 className="iy-sec-head">
              <span className="iy-sec-icon"><Icon size={17} aria-hidden="true" /></span>
              <span>{t(sec.title)}</span>
            </h2>
            {sec.blocks.map((b, bi) => renderBlock(b, bi))}
            {sec.number === 1 && (
              <>
                <IntermarketYieldsHeroDiagram />
                <IntermarketYieldsTriadDiagram />
              </>
            )}
            {sec.number === 2 && <IntermarketYieldsBlocksDiagram />}
            {sec.number === 4 && <IntermarketYieldsVoidsDiagram />}
            {sec.number === 5 && (
              <>
                <IntermarketYieldsScene staticOnly={staticOnly} />
                <IntermarketYieldsCalculator staticOnly={staticOnly} />
              </>
            )}
            {sec.number === 6 && <IntermarketYieldsSequence staticOnly={staticOnly} />}
            {sec.number === 7 && <IntermarketYieldsChecklist staticOnly={staticOnly} />}
          </section>
        );
      })}

      <section className="rr-text-section fvg-document-section" id="intermarket-yields-faq">
        <h2 className="iy-sec-head">
          <span className="iy-sec-icon"><HelpCircle size={17} aria-hidden="true" /></span>
          <span>{t('Frequently Asked Questions')}</span>
        </h2>
        <div className="fvg-faq">
          {intermarketYieldsDocument.faqs.map((faq, fIdx) => (
            <LessonFaq
              key={faq.question}
              id={`intermarket-yields-faq-${fIdx}`}
              group="intermarket-yields-faq"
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

export const IntermarketYieldsRelatedLinks: React.FC = () => {
  const { t, href } = useTranslation();
  const links = [
    {
      title: 'Previous: COT Reports — Open Interest & Seasonality',
      path: '/learn/core-content-month-6-swing-trading-mastery/',
    },
    {
      title: 'Next: Candle Range Theory — Boundaries & Tests',
      path: '/learn/candle-range-theory-crt-strategy/',
    },
    {
      title: 'SMT Divergence: Correlated Swing Clues',
      path: '/learn/smt-divergence-mechanics/',
    },
    {
      title: 'Breaker Blocks: Trading Failed Order Blocks',
      path: '/learn/breaker-blocks-trading-failed-order-blocks/',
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
