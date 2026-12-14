import React from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  BookOpen,
  Clock,
  Compass,
  HelpCircle,
  Layers,
  ShieldAlert,
  Sliders,
} from 'lucide-react';
import { stopPlacementDocument, type StopPlacementBlock } from '../data/chapters/stopPlacementLesson';
import { useTranslation } from '../i18n/TranslationProvider';
import { renderLessonRichText, type LessonHighlightRule, type LessonLinkRule, linkClassForUrl } from '../utils/lessonRichText';
import { LessonExtract } from './LessonExtract';
import { LessonFaq } from './LessonFaq';
import {
  StopPlacementAnchorsDiagram,
  StopPlacementBufferDiagram,
  StopPlacementCalculator,
  StopPlacementChecklist,
  StopPlacementHeroDiagram,
  StopPlacementSequence,
  StopPlacementTrapDiagram,
} from './StopPlacementVisual';
import { StopPlacementScene } from './StopPlacementScene';

const ICONS: Record<string, React.ComponentType<{ size?: number; 'aria-hidden'?: boolean | 'true' | 'false' }>> = {
  'shield-alert': ShieldAlert,
  layers: Layers,
  compass: Compass,
  sliders: Sliders,
  activity: Activity,
  clock: Clock,
  'alert-triangle': AlertTriangle,
};

const EN_LINKS: LessonLinkRule[] = [
  { terms: ['Position size', 'position size'], url: '/learn/risk-management-basics/' },
  { terms: ['Market Structure Shift'], url: '/learn/market-structure-shift-mss-verified-directional-shift/' },
  { terms: ['Fair Value Gap', 'FVG'], url: '/learn/fair-value-gaps-fvg-and-consequent-encroachment/' },
  { terms: ['Order Block', 'OB'], url: '/learn/order-blocks-ob-and-mitigation/' },
  { terms: ['Breaker', 'Breaker / Mitigation Block'], url: '/learn/breaker-blocks-trading-failed-order-blocks/' },
  { terms: ['liquidity sweeps', 'liquidity sweep'], url: '/learn/liquidity-sweep-vs-stop-hunt/' },
  { terms: ['Kill Zone'], url: '/learn/kill-zones-explained/' },
  { terms: ['high-impact news'], url: '/learn/ict-news-volatility-no-trade-framework/' },
  { terms: ['R:R'], url: '/learn/risk-reward-expectancy/' },
];

const UR_LINKS: LessonLinkRule[] = [
  { terms: ['پوزیشن سائز'], url: '/learn/risk-management-basics/' },
  { terms: ['مارکیٹ اسٹرکچر شفٹ'], url: '/learn/market-structure-shift-mss-verified-directional-shift/' },
  { terms: ['فیئر ویلیو گیپ', 'FVG'], url: '/learn/fair-value-gaps-fvg-and-consequent-encroachment/' },
  { terms: ['آرڈر بلاک'], url: '/learn/order-blocks-ob-and-mitigation/' },
  { terms: ['بریکر'], url: '/learn/breaker-blocks-trading-failed-order-blocks/' },
  { terms: ['لیکویڈیٹی سویپس'], url: '/learn/liquidity-sweep-vs-stop-hunt/' },
  { terms: ['کِل زون'], url: '/learn/kill-zones-explained/' },
  { terms: ['بڑی معاشی خبروں'], url: '/learn/ict-news-volatility-no-trade-framework/' },
  { terms: ['R:R'], url: '/learn/risk-reward-expectancy/' },
];

const EN_HIGHLIGHTS: LessonHighlightRule[] = [
  { term: 'Trade invalidation', tone: 'key' },
  { term: 'sweep wick', tone: 'key' },
  { term: '17:00 New York rollover', tone: 'level' },
  { term: '1 to 3 pips', tone: 'level' },
  { term: 'Ask', tone: 'level' },
  { term: 'displacement and reclaim', tone: 'confirm' },
  { term: 'hard broker stop', tone: 'confirm' },
  { term: 'never widen a stop', tone: 'warn' },
  { term: 'pure guesswork', tone: 'warn' },
  { term: 'stopped out right before the real move', tone: 'warn' },
];

const UR_HIGHLIGHTS: LessonHighlightRule[] = [
  { term: 'ٹریڈ کی منسوخی', tone: 'key' },
  { term: 'سویپ وک', tone: 'key' },
  { term: '17:00 نیویارک رول اوور', tone: 'level' },
  { term: 'Ask', tone: 'level' },
  { term: 'ڈسپلیسمنٹ اور بحالی', tone: 'confirm' },
  { term: 'ہارڈ بروکر اسٹاپ', tone: 'confirm' },
  { term: 'کبھی اسٹاپ آگے نہ کھسکائیں', tone: 'warn' },
  { term: 'محض اندازہ', tone: 'warn' },
];

export const StopPlacementContent: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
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

  const renderBlock = (b: StopPlacementBlock, idx: number) => {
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
        <div key={idx} className="fvg-table-scroll spi-table-wrap">
          <table className="spi-table">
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
    <div className="fvg-document spi-document">
      <details className="spi-toc">
        <summary>
          <BookOpen size={16} aria-hidden="true" />
          <span>{t('Chapter 82 Contents — 7 Sections & FAQ')}</span>
        </summary>
        <ol className="spi-toc-list">
          {stopPlacementDocument.sections.map((s, i) => (
            <li key={s.number}>
              <a className="rr-inline-link" href={`#rr-section-${i}`}>{s.number}. {t(s.title)}</a>
            </li>
          ))}
          <li>
            <a className="rr-inline-link" href="#stop-placement-faq">8. {t('Frequently Asked Questions')}</a>
          </li>
        </ol>
      </details>

      {stopPlacementDocument.sections.map((sec, i) => {
        const Icon = ICONS[sec.icon] || ShieldAlert;
        return (
          <section className="rr-text-section fvg-document-section" key={sec.number} id={`rr-section-${i}`}>
            <h2 className="spi-sec-head">
              <span className="spi-sec-icon"><Icon size={17} aria-hidden="true" /></span>
              <span>{t(sec.title)}</span>
            </h2>
            {sec.blocks.map((b, bi) => renderBlock(b, bi))}
            {sec.number === 1 && <StopPlacementHeroDiagram />}
            {sec.number === 2 && <StopPlacementTrapDiagram />}
            {sec.number === 3 && <StopPlacementAnchorsDiagram />}
            {sec.number === 4 && <StopPlacementBufferDiagram />}
            {sec.number === 5 && (
              <>
                <StopPlacementScene staticOnly={staticOnly} />
                <StopPlacementCalculator staticOnly={staticOnly} />
              </>
            )}
            {sec.number === 6 && <StopPlacementSequence staticOnly={staticOnly} />}
            {sec.number === 7 && <StopPlacementChecklist staticOnly={staticOnly} />}
          </section>
        );
      })}

      <section className="rr-text-section fvg-document-section" id="stop-placement-faq">
        <h2 className="spi-sec-head">
          <span className="spi-sec-icon"><HelpCircle size={17} aria-hidden="true" /></span>
          <span>{t('Frequently Asked Questions')}</span>
        </h2>
        <div className="fvg-faq">
          {stopPlacementDocument.faqs.map((faq, fIdx) => (
            <LessonFaq
              key={faq.question}
              id={`stop-placement-faq-${fIdx}`}
              group="stop-placement-faq"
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

export const StopPlacementRelatedLinks: React.FC = () => {
  const { t, href } = useTranslation();
  const links = [
    {
      title: 'Previous: Risk-to-Reward & Expectancy — Setup Math',
      path: '/learn/risk-reward-expectancy/',
    },
    {
      title: 'Next: Trade Management — Partials, Break-Even, Trailing',
      path: '/learn/trade-management/',
    },
    {
      title: 'Liquidity Sweep vs. Stop Hunt',
      path: '/learn/liquidity-sweep-vs-stop-hunt/',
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
