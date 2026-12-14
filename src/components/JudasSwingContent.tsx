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
import { judasSwingDocument, type JudasSwingBlock } from '../data/chapters/judasSwingLesson';
import { useTranslation } from '../i18n/TranslationProvider';
import { renderLessonRichText, type LessonHighlightRule, type LessonLinkRule, linkClassForUrl } from '../utils/lessonRichText';
import { LessonExtract } from './LessonExtract';
import { LessonFaq } from './LessonFaq';
import {
  JudasSwingCalculator,
  JudasSwingChecklist,
  JudasSwingDivergenceDiagram,
  JudasSwingHeroDiagram,
  JudasSwingSequence,
  JudasSwingWindowsDiagram,
  JudasSwingWorkedDiagram,
} from './JudasSwingVisual';
import { JudasSwingScene } from './JudasSwingScene';

const ICONS: Record<string, React.ComponentType<{ size?: number; 'aria-hidden'?: boolean | 'true' | 'false' }>> = {
  compass: Compass,
  clock: Clock,
  activity: Activity,
  'trending-up': TrendingUp,
  sliders: Sliders,
  layers: Layers,
  'shield-alert': ShieldAlert,
};

const EN_LINKS: LessonLinkRule[] = [
  { terms: ['Daily Profiles and Power of Three (PO3)', 'Power of Three'], url: '/learn/daily-profiles-and-intraday-power-of-three-po3/' },
  { terms: ['Asian consolidation', 'Asian range', 'Asian Range'], url: '/learn/asian-range-london-open/' },
  { terms: ['London Open Killzone'], url: '/learn/kill-zones-explained/' },
  { terms: ['Fair Value Gap', 'discount FVG'], url: '/learn/fair-value-gaps-fvg-and-consequent-encroachment/' },
  { terms: ['Displacement'], url: '/learn/why-candles-form-and-how-displacement-arises/' },
  { terms: ['MSS', 'Market Structure Shift'], url: '/learn/market-structure-shift-mss-verified-directional-shift/' },
  { terms: ['inducement', 'sweep', 'stop orders'], url: '/learn/liquidity-sweep-vs-stop-hunt/' },
  { terms: ['Inducement'], url: '/learn/inducement-false-breakouts/' },
  { terms: ['No-Return trend'], url: '/learn/daily-profiles-and-intraday-power-of-three-po3/' },
  { terms: ['Silver Bullet'], url: '/learn/silver-bullet-model/' },
  { terms: ['Unicorn'], url: '/learn/unicorn-model/' },
];

const UR_LINKS: LessonLinkRule[] = [
  { terms: ['ڈیلی پروفائلز اور پاور آف تھری (PO3)'], url: '/learn/daily-profiles-and-intraday-power-of-three-po3/' },
  { terms: ['ایشیائی کنسولیڈیشن', 'ایشیائی رینج'], url: '/learn/asian-range-london-open/' },
  { terms: ['لندن اوپن کل زون'], url: '/learn/kill-zones-explained/' },
  { terms: ['فیئر ویلیو گیپ', 'ڈسکاؤنٹ FVG'], url: '/learn/fair-value-gaps-fvg-and-consequent-encroachment/' },
  { terms: ['ڈسپلیسمنٹ'], url: '/learn/why-candles-form-and-how-displacement-arises/' },
  { terms: ['MSS'], url: '/learn/market-structure-shift-mss-verified-directional-shift/' },
  { terms: ['اسٹاپ آرڈرز', 'سویپ'], url: '/learn/liquidity-sweep-vs-stop-hunt/' },
  { terms: ['سلور بلٹ'], url: '/learn/silver-bullet-model/' },
  { terms: ['یونیکورن'], url: '/learn/unicorn-model/' },
];

const EN_HIGHLIGHTS: LessonHighlightRule[] = [
  { term: '00:00 Midnight Open', tone: 'level' },
  { term: '02:00–05:00 ET', tone: 'level' },
  { term: '08:30–10:00 ET', tone: 'level' },
  { term: '02:45 ET', tone: 'level' },
  { term: 'America/New_York', tone: 'key' },
  { term: 'Manipulation', tone: 'key' },
  { term: 'energetic Displacement', tone: 'confirm' },
  { term: 'reclaim', tone: 'confirm' },
  { term: 'always a lie', tone: 'warn' },
  { term: 'Never place blind counter-trend limit orders', tone: 'warn' },
];

const UR_HIGHLIGHTS: LessonHighlightRule[] = [
  { term: '00:00 مڈنائٹ اوپن', tone: 'level' },
  { term: '02:00–05:00 ET', tone: 'level' },
  { term: '08:30–10:00 ET', tone: 'level' },
  { term: '02:45 ET', tone: 'level' },
  { term: 'America/New_York', tone: 'key' },
  { term: 'مینیپولیشن', tone: 'key' },
  { term: 'واپسی', tone: 'confirm' },
  { term: 'اندھا دھند مخالف لمٹ آرڈرز', tone: 'warn' },
];

export const JudasSwingContent: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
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

  const renderBlock = (b: JudasSwingBlock, idx: number) => {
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
        <div key={idx} className="fvg-table-scroll jsw-table-wrap">
          <table className="jsw-table">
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
    <div className="fvg-document jsw-document">
      <details className="jsw-toc">
        <summary>
          <BookOpen size={16} aria-hidden="true" />
          <span>{t('Chapter 65 Contents — 7 Sections & FAQ')}</span>
        </summary>
        <ol className="jsw-toc-list">
          {judasSwingDocument.sections.map((s, i) => (
            <li key={s.number}>
              <a className="rr-inline-link" href={`#rr-section-${i}`}>{s.number}. {t(s.title)}</a>
            </li>
          ))}
          <li>
            <a className="rr-inline-link" href="#judas-swing-faq">8. {t('Frequently Asked Questions')}</a>
          </li>
        </ol>
      </details>

      {judasSwingDocument.sections.map((sec, i) => {
        const Icon = ICONS[sec.icon] || Compass;
        return (
          <section className="rr-text-section fvg-document-section" key={sec.number} id={`rr-section-${i}`}>
            <h2 className="jsw-sec-head">
              <span className="jsw-sec-icon"><Icon size={17} aria-hidden="true" /></span>
              <span>{t(sec.title)}</span>
            </h2>
            {sec.blocks.map((b, bi) => renderBlock(b, bi))}
            {sec.number === 1 && <JudasSwingHeroDiagram />}
            {sec.number === 2 && <JudasSwingWindowsDiagram />}
            {sec.number === 3 && <JudasSwingDivergenceDiagram />}
            {sec.number === 4 && <JudasSwingWorkedDiagram />}
            {sec.number === 5 && (
              <>
                <JudasSwingScene staticOnly={staticOnly} />
                <JudasSwingCalculator staticOnly={staticOnly} />
              </>
            )}
            {sec.number === 6 && <JudasSwingSequence staticOnly={staticOnly} />}
            {sec.number === 7 && <JudasSwingChecklist staticOnly={staticOnly} />}
          </section>
        );
      })}

      <section className="rr-text-section fvg-document-section" id="judas-swing-faq">
        <h2 className="jsw-sec-head">
          <span className="jsw-sec-icon"><HelpCircle size={17} aria-hidden="true" /></span>
          <span>{t('Frequently Asked Questions')}</span>
        </h2>
        <div className="fvg-faq">
          {judasSwingDocument.faqs.map((faq, fIdx) => (
            <LessonFaq
              key={faq.question}
              id={`judas-swing-faq-${fIdx}`}
              group="judas-swing-faq"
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

export const JudasSwingRelatedLinks: React.FC = () => {
  const { t, href } = useTranslation();
  const links = [
    {
      title: 'Previous: ICT Silver Bullet — Time-Windowed FVG Entries',
      path: '/learn/silver-bullet-model/',
    },
    {
      title: 'Next: Unicorn Model — Breaker and FVG Overlap',
      path: '/learn/unicorn-model/',
    },
    {
      title: 'Daily Profiles and Power of Three (PO3)',
      path: '/learn/daily-profiles-and-intraday-power-of-three-po3/',
    },
    {
      title: 'Asian Range and the London Open',
      path: '/learn/asian-range-london-open/',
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
