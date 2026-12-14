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
import { entryModelAnatomyDocument, type EntryModelAnatomyBlock } from '../data/chapters/entryModelAnatomyLesson';
import { useTranslation } from '../i18n/TranslationProvider';
import { renderLessonRichText, type LessonHighlightRule, type LessonLinkRule, linkClassForUrl } from '../utils/lessonRichText';
import { LessonExtract } from './LessonExtract';
import { LessonFaq } from './LessonFaq';
import {
  EntryModelAnatomyCalculator,
  EntryModelAnatomyChecklist,
  EntryModelAnatomyContextDiagram,
  EntryModelAnatomyHeroDiagram,
  EntryModelAnatomyRiskDiagram,
  EntryModelAnatomySequence,
  EntryModelAnatomyTaxonomyDiagram,
} from './EntryModelAnatomyVisual';
import { EntryModelAnatomyScene } from './EntryModelAnatomyScene';

const ICONS: Record<string, React.ComponentType<{ size?: number; 'aria-hidden'?: boolean | 'true' | 'false' }>> = {
  layers: Layers,
  compass: Compass,
  activity: Activity,
  'trending-up': TrendingUp,
  sliders: Sliders,
  clock: Clock,
  'shield-alert': ShieldAlert,
};

const EN_LINKS: LessonLinkRule[] = [
  { terms: ['Fair Value Gap', 'FVG'], url: '/learn/fair-value-gaps-fvg-and-consequent-encroachment/' },
  { terms: ['Order Block'], url: '/learn/order-blocks-ob-and-mitigation/' },
  { terms: ['Draw on Liquidity'], url: '/learn/draw-on-liquidity/' },
  { terms: ['Killzone', 'Kill Zone'], url: '/learn/kill-zones-explained/' },
  { terms: ['Macro Window'], url: '/learn/intraday-macro-windows/' },
  { terms: ['Liquidity Sweep', 'liquidity sweep'], url: '/learn/liquidity-sweep-vs-stop-hunt/' },
  { terms: ['Market Structure Shift (MSS)', 'MSS'], url: '/learn/market-structure-shift-mss-verified-directional-shift/' },
  { terms: ['displacement', 'Displacement'], url: '/learn/why-candles-form-and-how-displacement-arises/' },
  { terms: ['Silver Bullet'], url: '/learn/silver-bullet-model/' },
  { terms: ['Judas Swing'], url: '/learn/judas-swing/' },
  { terms: ['Unicorn Model'], url: '/learn/unicorn-model/' },
  { terms: ['Breaker'], url: '/learn/breaker-blocks-trading-failed-order-blocks/' },
];

const UR_LINKS: LessonLinkRule[] = [
  { terms: ['فیئر ویلیو گیپ', 'FVG'], url: '/learn/fair-value-gaps-fvg-and-consequent-encroachment/' },
  { terms: ['آرڈر بلاک'], url: '/learn/order-blocks-ob-and-mitigation/' },
  { terms: ['ڈرا آن لیکویڈیٹی'], url: '/learn/draw-on-liquidity/' },
  { terms: ['کل زون'], url: '/learn/kill-zones-explained/' },
  { terms: ['میکرو ونڈو'], url: '/learn/intraday-macro-windows/' },
  { terms: ['لیکویڈیٹی سویپ'], url: '/learn/liquidity-sweep-vs-stop-hunt/' },
  { terms: ['مارکیٹ اسٹرکچر شفٹ (MSS)', 'MSS'], url: '/learn/market-structure-shift-mss-verified-directional-shift/' },
  { terms: ['ڈسپلیسمنٹ'], url: '/learn/why-candles-form-and-how-displacement-arises/' },
  { terms: ['سلور بلٹ'], url: '/learn/silver-bullet-model/' },
  { terms: ['جوڈاس سوئنگ'], url: '/learn/judas-swing/' },
  { terms: ['یونیکورن ماڈل'], url: '/learn/unicorn-model/' },
  { terms: ['بریکر'], url: '/learn/breaker-blocks-trading-failed-order-blocks/' },
];

const EN_HIGHLIGHTS: LessonHighlightRule[] = [
  { term: 'six questions in strict chronological order', tone: 'key' },
  { term: '10:04 ET', tone: 'level' },
  { term: '50% Consequent Encroachment', tone: 'level' },
  { term: 'Reward-to-Risk', tone: 'confirm' },
  { term: 'energetic displacement', tone: 'confirm' },
  { term: 'merely an incomplete trigger pattern', tone: 'warn' },
  { term: 'dead 12:30 PM New York lunch', tone: 'warn' },
  { term: 'invalidation', tone: 'warn' },
];

const UR_HIGHLIGHTS: LessonHighlightRule[] = [
  { term: 'چھ سوالات', tone: 'key' },
  { term: '10:04 ET', tone: 'level' },
  { term: '50% کانسیکوینٹ انکروچمنٹ', tone: 'level' },
  { term: 'ریوارڈ ٹو رسک', tone: 'confirm' },
  { term: 'مکمل ڈسپلیسمنٹ', tone: 'confirm' },
  { term: 'ادھورا ٹریگر پیٹرن', tone: 'warn' },
  { term: 'ابطال', tone: 'warn' },
];

export const EntryModelAnatomyContent: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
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

  const renderBlock = (b: EntryModelAnatomyBlock, idx: number) => {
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
        <div key={idx} className="fvg-table-scroll ema-table-wrap">
          <table className="ema-table">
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
    <div className="fvg-document ema-document">
      <details className="ema-toc">
        <summary>
          <BookOpen size={16} aria-hidden="true" />
          <span>{t('Chapter 63 Contents — 7 Sections & FAQ')}</span>
        </summary>
        <ol className="ema-toc-list">
          {entryModelAnatomyDocument.sections.map((s, i) => (
            <li key={s.number}>
              <a className="rr-inline-link" href={`#rr-section-${i}`}>{s.number}. {t(s.title)}</a>
            </li>
          ))}
          <li>
            <a className="rr-inline-link" href="#entry-model-anatomy-faq">8. {t('Frequently Asked Questions')}</a>
          </li>
        </ol>
      </details>

      {entryModelAnatomyDocument.sections.map((sec, i) => {
        const Icon = ICONS[sec.icon] || Layers;
        return (
          <section className="rr-text-section fvg-document-section" key={sec.number} id={`rr-section-${i}`}>
            <h2 className="ema-sec-head">
              <span className="ema-sec-icon"><Icon size={17} aria-hidden="true" /></span>
              <span>{t(sec.title)}</span>
            </h2>
            {sec.blocks.map((b, bi) => renderBlock(b, bi))}
            {sec.number === 1 && <EntryModelAnatomyHeroDiagram />}
            {sec.number === 2 && <EntryModelAnatomyTaxonomyDiagram />}
            {sec.number === 3 && <EntryModelAnatomyContextDiagram />}
            {sec.number === 4 && <EntryModelAnatomyRiskDiagram />}
            {sec.number === 5 && (
              <>
                <EntryModelAnatomyScene staticOnly={staticOnly} />
                <EntryModelAnatomyCalculator staticOnly={staticOnly} />
              </>
            )}
            {sec.number === 6 && <EntryModelAnatomySequence staticOnly={staticOnly} />}
            {sec.number === 7 && <EntryModelAnatomyChecklist staticOnly={staticOnly} />}
          </section>
        );
      })}

      <section className="rr-text-section fvg-document-section" id="entry-model-anatomy-faq">
        <h2 className="ema-sec-head">
          <span className="ema-sec-icon"><HelpCircle size={17} aria-hidden="true" /></span>
          <span>{t('Frequently Asked Questions')}</span>
        </h2>
        <div className="fvg-faq">
          {entryModelAnatomyDocument.faqs.map((faq, fIdx) => (
            <LessonFaq
              key={faq.question}
              id={`entry-model-anatomy-faq-${fIdx}`}
              group="entry-model-anatomy-faq"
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

export const EntryModelAnatomyRelatedLinks: React.FC = () => {
  const { t, href } = useTranslation();
  const links = [
    {
      title: 'Previous: Candle Range Theory — Boundaries & Tests',
      path: '/learn/candle-range-theory-crt-strategy/',
    },
    {
      title: 'Next: ICT Silver Bullet — Time-Windowed FVG Entries',
      path: '/learn/silver-bullet-model/',
    },
    {
      title: 'Judas Swing: Fake Move Before True Delivery',
      path: '/learn/judas-swing/',
    },
    {
      title: 'Unicorn Model: Breaker & FVG Overlap',
      path: '/learn/unicorn-model/',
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
