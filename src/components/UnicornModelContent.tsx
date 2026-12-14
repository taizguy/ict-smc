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
import { unicornModelDocument, type UnicornModelBlock } from '../data/chapters/unicornModelLesson';
import { useTranslation } from '../i18n/TranslationProvider';
import { renderLessonRichText, type LessonHighlightRule, type LessonLinkRule, linkClassForUrl } from '../utils/lessonRichText';
import { LessonExtract } from './LessonExtract';
import { LessonFaq } from './LessonFaq';
import {
  UnicornModelCalculator,
  UnicornModelChecklist,
  UnicornModelGeometryDiagram,
  UnicornModelHeroDiagram,
  UnicornModelSequence,
  UnicornModelSymmetryDiagram,
  UnicornModelWorkedDiagram,
} from './UnicornModelVisual';
import { UnicornModelScene } from './UnicornModelScene';

const ICONS: Record<string, React.ComponentType<{ size?: number; 'aria-hidden'?: boolean | 'true' | 'false' }>> = {
  layers: Layers,
  activity: Activity,
  compass: Compass,
  'trending-up': TrendingUp,
  sliders: Sliders,
  clock: Clock,
  'shield-alert': ShieldAlert,
};

const EN_LINKS: LessonLinkRule[] = [
  { terms: ['Breaker Block', 'Bullish Breaker'], url: '/learn/breaker-blocks-trading-failed-order-blocks/' },
  { terms: ['Fair Value Gap', 'FVG'], url: '/learn/fair-value-gaps-fvg-and-consequent-encroachment/' },
  { terms: ['Order Block'], url: '/learn/order-blocks-ob-and-mitigation/' },
  { terms: ['Market Structure Shift', 'MSS'], url: '/learn/market-structure-shift-mss-verified-directional-shift/' },
  { terms: ['displacement'], url: '/learn/why-candles-form-and-how-displacement-arises/' },
  { terms: ['liquidity raid', 'sweep'], url: '/learn/liquidity-sweep-vs-stop-hunt/' },
  { terms: ['Higher-Timeframe Draw on Liquidity'], url: '/learn/draw-on-liquidity/' },
  { terms: ['Macro Window'], url: '/learn/intraday-macro-windows/' },
  { terms: ['Killzone'], url: '/learn/kill-zones-explained/' },
  { terms: ['Judas'], url: '/learn/judas-swing/' },
  { terms: ['Venom'], url: '/learn/the-ict-venom-model-five-stage-delivery/' },
];

const UR_LINKS: LessonLinkRule[] = [
  { terms: ['بریکر بلاک', 'بلش بریکر'], url: '/learn/breaker-blocks-trading-failed-order-blocks/' },
  { terms: ['فیئر ویلیو گیپ', 'FVG'], url: '/learn/fair-value-gaps-fvg-and-consequent-encroachment/' },
  { terms: ['آرڈر بلاک'], url: '/learn/order-blocks-ob-and-mitigation/' },
  { terms: ['مارکیٹ اسٹرکچر شفٹ', 'MSS'], url: '/learn/market-structure-shift-mss-verified-directional-shift/' },
  { terms: ['ڈسپلیسمنٹ'], url: '/learn/why-candles-form-and-how-displacement-arises/' },
  { terms: ['لیکویڈیٹی سویپ', 'سویپ'], url: '/learn/liquidity-sweep-vs-stop-hunt/' },
  { terms: ['ڈرا آن لیکویڈیٹی'], url: '/learn/draw-on-liquidity/' },
  { terms: ['میکرو ونڈو'], url: '/learn/intraday-macro-windows/' },
  { terms: ['کل زون'], url: '/learn/kill-zones-explained/' },
  { terms: ['جوڈاس'], url: '/learn/judas-swing/' },
  { terms: ['وینم'], url: '/learn/the-ict-venom-model-five-stage-delivery/' },
];

const EN_HIGHLIGHTS: LessonHighlightRule[] = [
  { term: '09:50 ET', tone: 'level' },
  { term: '50% Consequent Encroachment', tone: 'level' },
  { term: '105–108', tone: 'level' },
  { term: '106.50', tone: 'level' },
  { term: '100.50', tone: 'warn' },
  { term: 'Unicorn Model', tone: 'key' },
  { term: 'zero intersection exists', tone: 'warn' },
  { term: 'lacked true displacement', tone: 'warn' },
  { term: 'narrows the primary retest focus', tone: 'confirm' },
];

const UR_HIGHLIGHTS: LessonHighlightRule[] = [
  { term: '09:50 ET', tone: 'level' },
  { term: '105–108', tone: 'level' },
  { term: '106.50', tone: 'level' },
  { term: '100.50', tone: 'warn' },
  { term: 'یونیکورن ماڈل', tone: 'key' },
  { term: 'صفر اشتراک', tone: 'warn' },
  { term: 'حقیقی ڈسپلیسمنٹ', tone: 'confirm' },
];

export const UnicornModelContent: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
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

  const renderBlock = (b: UnicornModelBlock, idx: number) => {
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
        <div key={idx} className="fvg-table-scroll uni-table-wrap">
          <table className="uni-table">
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
    <div className="fvg-document uni-document">
      <details className="uni-toc">
        <summary>
          <BookOpen size={16} aria-hidden="true" />
          <span>{t('Chapter 66 Contents — 7 Sections & FAQ')}</span>
        </summary>
        <ol className="uni-toc-list">
          {unicornModelDocument.sections.map((s, i) => (
            <li key={s.number}>
              <a className="rr-inline-link" href={`#rr-section-${i}`}>{s.number}. {t(s.title)}</a>
            </li>
          ))}
          <li>
            <a className="rr-inline-link" href="#unicorn-model-faq">8. {t('Frequently Asked Questions')}</a>
          </li>
        </ol>
      </details>

      {unicornModelDocument.sections.map((sec, i) => {
        const Icon = ICONS[sec.icon] || Layers;
        return (
          <section className="rr-text-section fvg-document-section" key={sec.number} id={`rr-section-${i}`}>
            <h2 className="uni-sec-head">
              <span className="uni-sec-icon"><Icon size={17} aria-hidden="true" /></span>
              <span>{t(sec.title)}</span>
            </h2>
            {sec.blocks.map((b, bi) => renderBlock(b, bi))}
            {sec.number === 1 && <UnicornModelHeroDiagram />}
            {sec.number === 2 && <UnicornModelSymmetryDiagram />}
            {sec.number === 3 && <UnicornModelGeometryDiagram />}
            {sec.number === 4 && <UnicornModelWorkedDiagram />}
            {sec.number === 5 && (
              <>
                <UnicornModelScene staticOnly={staticOnly} />
                <UnicornModelCalculator staticOnly={staticOnly} />
              </>
            )}
            {sec.number === 6 && <UnicornModelSequence staticOnly={staticOnly} />}
            {sec.number === 7 && <UnicornModelChecklist staticOnly={staticOnly} />}
          </section>
        );
      })}

      <section className="rr-text-section fvg-document-section" id="unicorn-model-faq">
        <h2 className="uni-sec-head">
          <span className="uni-sec-icon"><HelpCircle size={17} aria-hidden="true" /></span>
          <span>{t('Frequently Asked Questions')}</span>
        </h2>
        <div className="fvg-faq">
          {unicornModelDocument.faqs.map((faq, fIdx) => (
            <LessonFaq
              key={faq.question}
              id={`unicorn-model-faq-${fIdx}`}
              group="unicorn-model-faq"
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

export const UnicornModelRelatedLinks: React.FC = () => {
  const { t, href } = useTranslation();
  const links = [
    {
      title: 'Previous: Judas Swing — Fake Move Before True Delivery',
      path: '/learn/judas-swing/',
    },
    {
      title: 'Next: Venom Model — Opening Range, Sweep & Two Fangs',
      path: '/learn/the-ict-venom-model-five-stage-delivery/',
    },
    {
      title: 'Breaker Blocks: Trading Failed Order Blocks',
      path: '/learn/breaker-blocks-trading-failed-order-blocks/',
    },
    {
      title: 'Fair Value Gaps (FVG) & Consequent Encroachment',
      path: '/learn/fair-value-gaps-fvg-and-consequent-encroachment/',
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
