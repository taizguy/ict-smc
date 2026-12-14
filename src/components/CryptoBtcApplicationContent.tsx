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
import { cryptoBtcApplicationDocument, type CryptoBtcApplicationBlock } from '../data/chapters/cryptoBtcApplicationLesson';
import { useTranslation } from '../i18n/TranslationProvider';
import { renderLessonRichText, type LessonHighlightRule, type LessonLinkRule, linkClassForUrl } from '../utils/lessonRichText';
import { LessonExtract } from './LessonExtract';
import { LessonFaq } from './LessonFaq';
import {
  CryptoBtcApplicationCalculator,
  CryptoBtcApplicationChecklist,
  CryptoBtcApplicationCmeDiagram,
  CryptoBtcApplicationFeedsDiagram,
  CryptoBtcApplicationHeroDiagram,
  CryptoBtcApplicationSequence,
  CryptoBtcApplicationSessionsDiagram,
} from './CryptoBtcApplicationVisual';
import { CryptoBtcApplicationScene } from './CryptoBtcApplicationScene';

const ICONS: Record<string, React.ComponentType<{ size?: number; 'aria-hidden'?: boolean | 'true' | 'false' }>> = {
  compass: Compass,
  clock: Clock,
  layers: Layers,
  activity: Activity,
  sliders: Sliders,
  scale: Scale,
  shield: Shield,
  'check-square': CheckSquare,
};

const EN_LINKS: LessonLinkRule[] = [
  { terms: ['Market Structure Shifts'], url: '/learn/market-structure-shift-mss-verified-directional-shift/' },
  { terms: ['Fair Value Gaps'], url: '/learn/fair-value-gaps-fvg-and-consequent-encroachment/' },
  { terms: ['Order Blocks'], url: '/learn/order-blocks-ob-and-mitigation/' },
  { terms: ['Equal Highs/Lows', 'Equal Low'], url: '/learn/equal-highs-equal-lows/' },
  { terms: ['London Killzone'], url: '/learn/kill-zones-explained/' },
  { terms: ['risk management', 'Risk $'], url: '/learn/risk-management-basics/' },
];

const UR_LINKS: LessonLinkRule[] = [
  { terms: ['مارکیٹ اسٹرکچر شفٹس'], url: '/learn/market-structure-shift-mss-verified-directional-shift/' },
  { terms: ['فیئر ویلیو گیپس'], url: '/learn/fair-value-gaps-fvg-and-consequent-encroachment/' },
  { terms: ['آرڈر بلاکس'], url: '/learn/order-blocks-ob-and-mitigation/' },
  { terms: ['لندن کِل زون'], url: '/learn/kill-zones-explained/' },
];

const EN_HIGHLIGHTS: LessonHighlightRule[] = [
  { term: '00:00 UTC', tone: 'level' },
  { term: '09:30–11:30 NY', tone: 'level' },
  { term: 'perpetual futures', tone: 'key' },
  { term: 'CME', tone: 'warn' },
];

const UR_HIGHLIGHTS: LessonHighlightRule[] = [
  { term: '00:00 UTC', tone: 'level' },
  { term: '09:30–11:30 NY', tone: 'level' },
  { term: 'CME', tone: 'warn' },
];

export const CryptoBtcApplicationContent: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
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

  const renderBlock = (b: CryptoBtcApplicationBlock, idx: number) => {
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
        <div key={idx} className="fvg-table-scroll btc-table-wrap">
          <table className="btc-table">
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
    <div className="fvg-document btc-document">
      <details className="btc-toc">
        <summary>
          <BookOpen size={16} aria-hidden="true" />
          <span>{t('Chapter 96 Contents — 8 Sections & FAQ')}</span>
        </summary>
        <ol className="btc-toc-list">
          {cryptoBtcApplicationDocument.sections.map((s, i) => (
            <li key={s.number}>
              <a className="rr-inline-link" href={`#rr-section-${i}`}>{s.number}. {t(s.title)}</a>
            </li>
          ))}
          <li>
            <a className="rr-inline-link" href="#crypto-btc-application-faq">9. {t('Frequently Asked Questions')}</a>
          </li>
        </ol>
      </details>

      {cryptoBtcApplicationDocument.sections.map((sec, i) => {
        const Icon = ICONS[sec.icon] || Compass;
        return (
          <section className="rr-text-section fvg-document-section" key={sec.number} id={`rr-section-${i}`}>
            <h2 className="btc-sec-head">
              <span className="btc-sec-icon"><Icon size={17} aria-hidden="true" /></span>
              <span>{t(sec.title)}</span>
            </h2>
            {sec.blocks.map((b, bi) => renderBlock(b, bi))}
            {sec.number === 1 && <CryptoBtcApplicationHeroDiagram />}
            {sec.number === 2 && <CryptoBtcApplicationSessionsDiagram />}
            {sec.number === 3 && <CryptoBtcApplicationFeedsDiagram />}
            {sec.number === 4 && <CryptoBtcApplicationCmeDiagram />}
            {sec.number === 5 && (
              <>
                <CryptoBtcApplicationScene staticOnly={staticOnly} />
                <CryptoBtcApplicationCalculator staticOnly={staticOnly} />
              </>
            )}
            {sec.number === 8 && (
              <>
                <CryptoBtcApplicationSequence staticOnly={staticOnly} />
                <CryptoBtcApplicationChecklist staticOnly={staticOnly} />
              </>
            )}
          </section>
        );
      })}

      <section className="rr-text-section fvg-document-section" id="crypto-btc-application-faq">
        <h2 className="btc-sec-head">
          <span className="btc-sec-icon"><HelpCircle size={17} aria-hidden="true" /></span>
          <span>{t('Frequently Asked Questions')}</span>
        </h2>
        <div className="fvg-faq">
          {cryptoBtcApplicationDocument.faqs.map((faq, fIdx) => (
            <LessonFaq
              key={faq.question}
              id={`crypto-btc-application-faq-${fIdx}`}
              group="crypto-btc-application-faq"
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

export const CryptoBtcApplicationRelatedLinks: React.FC = () => {
  const { t, href } = useTranslation();
  const links = [
    {
      title: 'Previous: Forex Pairs — EUR/USD and GBP/USD Study',
      path: '/learn/forex-pairs-study/',
    },
    {
      title: 'Next: Multi-Asset Analysis — Top-Down Planning',
      path: '/learn/core-content-months-10-11-12-multi-asset-mega-trades-top-down/',
    },
    {
      title: 'Chart Setup: New York Time, Sessions and Data Feeds',
      path: '/learn/chart-setup-new-york-time/',
    },
    {
      title: 'Risk Management: Position Sizing & Drawdown Limits',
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
