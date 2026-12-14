import React from 'react';
import {
  Activity,
  ArrowUpRight,
  BookOpen,
  CheckSquare,
  Clock,
  Compass,
  HelpCircle,
  Layers,
  Scale,
  Shield,
  Sliders,
} from 'lucide-react';
import { goldTradingDocument, type GoldTradingBlock } from '../data/chapters/goldTradingLesson';
import { useTranslation } from '../i18n/TranslationProvider';
import { renderLessonRichText, type LessonHighlightRule, type LessonLinkRule, linkClassForUrl } from '../utils/lessonRichText';
import { LessonExtract } from './LessonExtract';
import { LessonFaq } from './LessonFaq';
import {
  GoldTradingCalculator,
  GoldTradingChecklist,
  GoldTradingHeroDiagram,
  GoldTradingIdmDiagram,
  GoldTradingSequence,
  GoldTradingSessionsDiagram,
  GoldTradingSpecsDiagram,
} from './GoldTradingVisual';
import { GoldTradingScene } from './GoldTradingScene';

const ICONS: Record<string, React.ComponentType<{ size?: number; 'aria-hidden'?: boolean | 'true' | 'false' }>> = {
  compass: Compass,
  scale: Scale,
  clock: Clock,
  layers: Layers,
  activity: Activity,
  sliders: Sliders,
  shield: Shield,
  'check-square': CheckSquare,
};

const EN_LINKS: LessonLinkRule[] = [
  { terms: ['daily bias'], url: '/learn/daily-bias/' },
  { terms: ['Market Structure Shift'], url: '/learn/market-structure-shift-mss-verified-directional-shift/' },
  { terms: ['London Killzone', 'New York Killzone'], url: '/learn/kill-zones-explained/' },
  { terms: ['Asian Range', 'Asian consolidation'], url: '/learn/asian-range-london-open/' },
  { terms: ['Inducement'], url: '/learn/inducement-false-breakouts/' },
  { terms: ['SMT divergence', 'SMT'], url: '/learn/smt-divergence-mechanics/' },
  { terms: ['FVG midpoint', 'bullish FVG'], url: '/learn/fair-value-gaps-fvg-and-consequent-encroachment/' },
];

const UR_LINKS: LessonLinkRule[] = [
  { terms: ['ڈیلی بائس'], url: '/learn/daily-bias/' },
  { terms: ['مارکیٹ اسٹرکچر شفٹ'], url: '/learn/market-structure-shift-mss-verified-directional-shift/' },
  { terms: ['لندن کِل زون', 'نیویارک کِل زون'], url: '/learn/kill-zones-explained/' },
  { terms: ['انڈیوسمنٹ'], url: '/learn/inducement-false-breakouts/' },
  { terms: ['SMT ڈائیورجنس'], url: '/learn/smt-divergence-mechanics/' },
];

const EN_HIGHLIGHTS: LessonHighlightRule[] = [
  { term: 'America/New_York', tone: 'level' },
  { term: '00:00 NY', tone: 'level' },
  { term: '50% CE', tone: 'confirm' },
  { term: 'spread', tone: 'warn' },
];

const UR_HIGHLIGHTS: LessonHighlightRule[] = [
  { term: 'America/New_York', tone: 'level' },
  { term: '00:00 NY', tone: 'level' },
  { term: '50% CE', tone: 'confirm' },
];

export const GoldTradingContent: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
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

  const renderBlock = (b: GoldTradingBlock, idx: number) => {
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
        <div key={idx} className="fvg-table-scroll gt-table-wrap">
          <table className="gt-table">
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
    <div className="fvg-document gt-document">
      <details className="gt-toc">
        <summary>
          <BookOpen size={16} aria-hidden="true" />
          <span>{t('Chapter 93 Contents — 8 Sections & FAQ')}</span>
        </summary>
        <ol className="gt-toc-list">
          {goldTradingDocument.sections.map((s, i) => (
            <li key={s.number}>
              <a className="rr-inline-link" href={`#rr-section-${i}`}>{s.number}. {t(s.title)}</a>
            </li>
          ))}
          <li>
            <a className="rr-inline-link" href="#gold-trading-faq">9. {t('Frequently Asked Questions')}</a>
          </li>
        </ol>
      </details>

      {goldTradingDocument.sections.map((sec, i) => {
        const Icon = ICONS[sec.icon] || Compass;
        return (
          <section className="rr-text-section fvg-document-section" key={sec.number} id={`rr-section-${i}`}>
            <h2 className="gt-sec-head">
              <span className="gt-sec-icon"><Icon size={17} aria-hidden="true" /></span>
              <span>{t(sec.title)}</span>
            </h2>
            {sec.blocks.map((b, bi) => renderBlock(b, bi))}
            {sec.number === 1 && <GoldTradingHeroDiagram />}
            {sec.number === 2 && <GoldTradingSpecsDiagram />}
            {sec.number === 3 && <GoldTradingSessionsDiagram />}
            {sec.number === 4 && <GoldTradingIdmDiagram />}
            {sec.number === 6 && (
              <>
                <GoldTradingScene staticOnly={staticOnly} />
                <GoldTradingCalculator staticOnly={staticOnly} />
              </>
            )}
            {sec.number === 8 && (
              <>
                <GoldTradingSequence staticOnly={staticOnly} />
                <GoldTradingChecklist staticOnly={staticOnly} />
              </>
            )}
          </section>
        );
      })}

      <section className="rr-text-section fvg-document-section" id="gold-trading-faq">
        <h2 className="gt-sec-head">
          <span className="gt-sec-icon"><HelpCircle size={17} aria-hidden="true" /></span>
          <span>{t('Frequently Asked Questions')}</span>
        </h2>
        <div className="fvg-faq">
          {goldTradingDocument.faqs.map((faq, fIdx) => (
            <LessonFaq
              key={faq.question}
              id={`gold-trading-faq-${fIdx}`}
              group="gold-trading-faq"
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

export const GoldTradingRelatedLinks: React.FC = () => {
  const { t, href } = useTranslation();
  const links = [
    {
      title: 'Previous: Beginner Study Plan — A Trading Roadmap',
      path: '/learn/2026-onboarding-from-vision-to-execution/',
    },
    {
      title: 'Next: Index Futures — NQ and ES Session Playbook',
      path: '/learn/nq-es-session-playbook/',
    },
    {
      title: 'Daily Bias: Context and Liquidity Framework',
      path: '/learn/daily-bias/',
    },
    {
      title: 'Kill Zones: London, New York and Asia Windows',
      path: '/learn/kill-zones-explained/',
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
