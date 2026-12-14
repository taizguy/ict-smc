import React from 'react';
import {
  Activity,
  ArrowUpRight,
  BookOpen,
  Clock,
  Compass,
  HelpCircle,
  Layers,
  Play,
  ShieldAlert,
  Sliders,
} from 'lucide-react';
import { candleRangeTheoryDocument, type CandleRangeTheoryBlock } from '../data/chapters/candleRangeTheoryLesson';
import { useTranslation } from '../i18n/TranslationProvider';
import { renderLessonRichText, type LessonHighlightRule, type LessonLinkRule, linkClassForUrl } from '../utils/lessonRichText';
import { LessonExtract } from './LessonExtract';
import { LessonFaq } from './LessonFaq';
import {
  CandleRangeTheoryCalculator,
  CandleRangeTheoryChecklist,
  CandleRangeTheoryEquilibriumDiagram,
  CandleRangeTheoryHeroDiagram,
  CandleRangeTheoryReplaySequence,
  CandleRangeTheorySequence3Diagram,
  CandleRangeTheoryStackingDiagram,
} from './CandleRangeTheoryVisual';
import { CandleRangeTheoryScene } from './CandleRangeTheoryScene';

const ICONS: Record<string, React.ComponentType<{ size?: number; 'aria-hidden'?: boolean | 'true' | 'false' }>> = {
  layers: Layers,
  activity: Activity,
  clock: Clock,
  compass: Compass,
  sliders: Sliders,
  play: Play,
  'shield-alert': ShieldAlert,
};

const EN_LINKS: LessonLinkRule[] = [
  { terms: ['Asian range'], url: '/learn/asian-range-london-open/' },
  { terms: ['Venom'], url: '/learn/the-ict-venom-model-five-stage-delivery/' },
  { terms: ['FVG', 'Fair Value Gap'], url: '/learn/fair-value-gaps-fvg-and-consequent-encroachment/' },
  { terms: ['dealing range'], url: '/learn/dealing-range-marking/' },
  { terms: ['candlestick'], url: '/learn/candlestick-basics-for-smc/' },
  { terms: ['sweep', 'liquidity sweep'], url: '/learn/liquidity-sweep-vs-stop-hunt/' },
  { terms: ['Daily', 'PO3'], url: '/learn/daily-profiles-and-intraday-power-of-three-po3/' },
  { terms: ['entry model'], url: '/learn/entry-model-anatomy/' },
];

const UR_LINKS: LessonLinkRule[] = [
  { terms: ['ایشیائی رینج', 'Asian range'], url: '/learn/asian-range-london-open/' },
  { terms: ['وینم', 'Venom'], url: '/learn/the-ict-venom-model-five-stage-delivery/' },
  { terms: ['FVG', 'فیئر ویلیو گیپ'], url: '/learn/fair-value-gaps-fvg-and-consequent-encroachment/' },
  { terms: ['ڈیلنگ رینج', 'حوالہ رینج'], url: '/learn/dealing-range-marking/' },
  { terms: ['کینڈل اسٹک', 'کینڈل'], url: '/learn/candlestick-basics-for-smc/' },
  { terms: ['سویپ', 'لیکویڈیٹی سویپ'], url: '/learn/liquidity-sweep-vs-stop-hunt/' },
  { terms: ['انٹری ماڈل'], url: '/learn/entry-model-anatomy/' },
];

const EN_HIGHLIGHTS: LessonHighlightRule[] = [
  { term: 'Candle Range Theory', tone: 'key' },
  { term: 'closing back inside', tone: 'confirm' },
  { term: '08:30 New York', tone: 'level' },
  { term: '50% equilibrium', tone: 'level' },
  { term: 'three-candle geometry', tone: 'key' },
  { term: 'not proof of intentional manipulation', tone: 'warn' },
  { term: 'not a guaranteed destination', tone: 'warn' },
  { term: 'invalidation', tone: 'warn' },
];

const UR_HIGHLIGHTS: LessonHighlightRule[] = [
  { term: 'Candle Range Theory', tone: 'key' },
  { term: 'تین کینڈل CRT', tone: 'key' },
  { term: '08:30 New York', tone: 'level' },
  { term: '50% ایکولیبریم', tone: 'level' },
  { term: '50% مڈ پوائنٹ', tone: 'level' },
  { term: 'واپس اندر بند ہونے', tone: 'confirm' },
  { term: 'یقینی منزل نہیں', tone: 'warn' },
  { term: 'manipulation کا ثبوت نہیں', tone: 'warn' },
  { term: 'گمراہ کن ہو جاتا ہے', tone: 'warn' },
];

export const CandleRangeTheoryContent: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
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

  const renderBlock = (b: CandleRangeTheoryBlock, idx: number) => {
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
        <div key={idx} className="fvg-table-scroll crt-table-wrap">
          <table className="crt-table">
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
    <div className="fvg-document crt-document">
      <details className="crt-toc">
        <summary>
          <BookOpen size={16} aria-hidden="true" />
          <span>{t('Chapter 62 Contents — 7 Sections & FAQ')}</span>
        </summary>
        <ol className="crt-toc-list">
          {candleRangeTheoryDocument.sections.map((s, i) => (
            <li key={s.number}>
              <a className="rr-inline-link" href={`#rr-section-${i}`}>{s.number}. {t(s.title)}</a>
            </li>
          ))}
          <li>
            <a className="rr-inline-link" href="#candle-range-theory-faq">8. {t('Frequently Asked Questions')}</a>
          </li>
        </ol>
      </details>

      {candleRangeTheoryDocument.sections.map((sec, i) => {
        const Icon = ICONS[sec.icon] || Layers;
        return (
          <section className="rr-text-section fvg-document-section" key={sec.number} id={`rr-section-${i}`}>
            <h2 className="crt-sec-head">
              <span className="crt-sec-icon"><Icon size={17} aria-hidden="true" /></span>
              <span>{t(sec.title)}</span>
            </h2>
            {sec.blocks.map((b, bi) => renderBlock(b, bi))}
            {sec.number === 1 && <CandleRangeTheoryHeroDiagram />}
            {sec.number === 2 && <CandleRangeTheorySequence3Diagram />}
            {sec.number === 3 && (
              <>
                <CandleRangeTheoryStackingDiagram />
                <CandleRangeTheoryEquilibriumDiagram />
              </>
            )}
            {sec.number === 4 && <CandleRangeTheoryScene staticOnly={staticOnly} />}
            {sec.number === 5 && <CandleRangeTheoryCalculator staticOnly={staticOnly} />}
            {sec.number === 6 && <CandleRangeTheoryReplaySequence staticOnly={staticOnly} />}
            {sec.number === 7 && <CandleRangeTheoryChecklist staticOnly={staticOnly} />}
          </section>
        );
      })}

      <section className="rr-text-section fvg-document-section" id="candle-range-theory-faq">
        <h2 className="crt-sec-head">
          <span className="crt-sec-icon"><HelpCircle size={17} aria-hidden="true" /></span>
          <span>{t('Frequently Asked Questions')}</span>
        </h2>
        <div className="fvg-faq">
          {candleRangeTheoryDocument.faqs.map((faq, fIdx) => (
            <LessonFaq
              key={faq.question}
              id={`candle-range-theory-faq-${fIdx}`}
              group="candle-range-theory-faq"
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

export const CandleRangeTheoryRelatedLinks: React.FC = () => {
  const { t, href } = useTranslation();
  const links = [
    {
      title: 'Previous: Intermarket Analysis — Yields & Dollar',
      path: '/learn/core-content-month-4-advanced-pd-arrays-and-yields/',
    },
    {
      title: 'Next: What Is an Entry Model? Anatomy of a Setup',
      path: '/learn/entry-model-anatomy/',
    },
    {
      title: 'Dealing Ranges: Marking Premium & Discount',
      path: '/learn/dealing-range-marking/',
    },
    {
      title: 'Daily Profiles and Power of Three (PO3)',
      path: '/learn/daily-profiles-and-intraday-power-of-three-po3/',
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
