import React from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  BookOpen,
  Calculator,
  Clock,
  Compass,
  HelpCircle,
  Layers,
  Shield,
  Sliders,
} from 'lucide-react';
import { newsVolatilityDocument, type NewsVolatilityBlock } from '../data/chapters/newsVolatilityLesson';
import { useTranslation } from '../i18n/TranslationProvider';
import { renderLessonRichText, type LessonHighlightRule, type LessonLinkRule, linkClassForUrl } from '../utils/lessonRichText';
import { LessonExtract } from './LessonExtract';
import { LessonFaq } from './LessonFaq';
import { NewsVolatilityVisual, type NewsVolatilityVisualKind } from './NewsVolatilityVisual';

const ICONS: Record<string, React.ComponentType<{ size?: number; 'aria-hidden'?: boolean | 'true' | 'false' }>> = {
  clock: Clock,
  activity: Activity,
  alert: AlertTriangle,
  shield: Shield,
  calculator: Calculator,
  layers: Layers,
  compass: Compass,
  sliders: Sliders,
};

const SECTION_FIGURES: Record<number, NewsVolatilityVisualKind[]> = {
  1: ['nvn-calendar-flowchart'],
  2: ['nvn-interactive-scene'],
  3: ['nvn-ohlc-ambiguity'],
  5: ['nvn-slippage-calc'],
  10: ['nvn-contract-bars'],
  12: ['nvn-hrlr-route'],
  13: ['nvn-no-trade-log'],
  14: ['nvn-checklist'],
};

const EN_LINKS: LessonLinkRule[] = [
  { terms: ['opening range'], url: '/learn/0930-am-opening-range-theory/' },
  { terms: ['journaling lesson'], url: '/learn/ict-replay-journaling-one-model-study/' },
  { terms: ['Backtest Lab'], url: '/tools/backtest/' },
  { terms: ['FVG'], url: '/learn/fair-value-gaps-fvg-and-consequent-encroachment/' },
];

const UR_LINKS: LessonLinkRule[] = [
  { terms: ['Opening Range'], url: '/learn/0930-am-opening-range-theory/' },
  { terms: ['Backtest Lab'], url: '/tools/backtest/' },
  { terms: ['FVG'], url: '/learn/fair-value-gaps-fvg-and-consequent-encroachment/' },
];

const EN_HIGHLIGHTS: LessonHighlightRule[] = [
  { term: 'HRLR', tone: 'key' },
  { term: '1.25 times', tone: 'level' },
  { term: '$20 per index point', tone: 'level' },
  { term: 'When NOT to Trade', tone: 'warn' },
];

const UR_HIGHLIGHTS: LessonHighlightRule[] = [
  { term: 'کب ٹریڈ نہ کریں', tone: 'warn' },
];

export const NewsVolatilityContent: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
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

  const renderBlock = (b: NewsVolatilityBlock, idx: number) => {
    if (b.type === 'paragraph' && b.text) return <p key={idx}>{formatProse(b.text)}</p>;
    if ((b.type === 'definition' || b.type === 'formula') && b.text && b.name) {
      return (
        <LessonExtract key={idx} name={t(b.name)} kind={b.kind || b.type}>
          <p itemProp="description">{formatProse(b.text)}</p>
        </LessonExtract>
      );
    }
    if (b.type === 'callout' && b.text) {
      return <div key={idx} className={b.tone ? `hl-line hl-line-${b.tone}` : 'hl-line'}>{formatProse(b.text)}</div>;
    }
    if (b.type === 'table' && b.rows) {
      const [head, ...body] = b.rows;
      return (
        <div key={idx} className="fvg-table-scroll nvn-table-wrap">
          <table className="nvn-table">
            <thead>
              <tr>{head.map((cell) => <th key={cell} scope="col">{t(cell)}</th>)}</tr>
            </thead>
            <tbody>
              {body.map((row, rIdx) => (
                <tr key={rIdx}>{row.map((cell, cIdx) => <td key={cIdx}>{formatProse(cell)}</td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="fvg-document nvn-document">
      <div className="nvn-quick-answer">{formatProse(newsVolatilityDocument.quickAnswer)}</div>

      <section className="fvg-takeaways nvn-takeaways" aria-label={t('Key Takeaways')}>
        <p className="nvn-takeaways-title"><strong>{t('Key Takeaways')}</strong></p>
        <ul>{newsVolatilityDocument.takeaways.map((item) => <li key={item}>{formatProse(item)}</li>)}</ul>
      </section>

      <details className="nvn-toc">
        <summary>
          <BookOpen size={16} aria-hidden="true" />
          <span>{t('Contents')}</span>
        </summary>
        <ol className="nvn-toc-list">
          {newsVolatilityDocument.sections.map((sec, i) => (
            <li key={sec.number}>
              <a href={`#${sec.anchorId || `rr-section-${i}`}`}>{t(sec.title)}</a>
            </li>
          ))}
          <li><a href="#news-volatility-faq">{t('Frequently Asked Questions')}</a></li>
        </ol>
      </details>

      {newsVolatilityDocument.sections.map((sec, i) => {
        const Icon = ICONS[sec.icon] || Clock;
        const figs = SECTION_FIGURES[sec.number] || [];
        const anchorId = sec.anchorId || `rr-section-${i}`;
        return (
          <section key={sec.number} id={anchorId} className="rr-text-section fvg-document-section nvn-section">
            <h2 className="nvn-sec-head">
              <span className="nvn-sec-icon"><Icon size={18} aria-hidden="true" /></span>
              <span>{t(sec.title)}</span>
            </h2>
            {sec.blocks.map((b, bIdx) => renderBlock(b, bIdx))}
            {figs.map((fig) => <NewsVolatilityVisual key={fig} kind={fig} staticOnly={staticOnly} />)}
          </section>
        );
      })}

      <section id="news-volatility-faq" className="rr-text-section fvg-document-section nvn-faq-section">
        <h2 className="nvn-sec-head">
          <span className="nvn-sec-icon"><HelpCircle size={18} aria-hidden="true" /></span>
          <span>{t('Frequently Asked Questions')}</span>
        </h2>
        <div className="fvg-faq">
          {newsVolatilityDocument.faqs.map((f, fIdx) => (
            <LessonFaq
              key={f.question}
              id={`news-volatility-faq-${fIdx}`}
              group="news-volatility-faq"
              className="fvg-faq-card"
              question={t(f.question)}
            >
              <p>{t(f.answer)}</p>
            </LessonFaq>
          ))}
        </div>
      </section>
    </div>
  );
};

export const NewsVolatilityRelatedLinks: React.FC = () => {
  const { t, href } = useTranslation();
  const links = [
    { label: 'ICT Opening Range: 9:30 to 10:00', url: '/learn/0930-am-opening-range-theory/' },
    { label: 'Index Futures: NQ and ES Session Playbook', url: '/learn/nq-es-session-playbook/' },
    { label: 'Trade Journaling & Metrics', url: '/learn/ict-replay-journaling-one-model-study/' },
  ];
  return (
    <section className="rr-related-reading" aria-label={t('Continue Studying')}>
      <h2>{t('Continue Studying')}</h2>
      <div className="rr-related-grid">
        {links.map((item) => (
          <a key={item.url} href={href(item.url)} className={linkClassForUrl(item.url)}>
            <span>{t(item.label)}</span>
            <ArrowUpRight size={15} aria-hidden="true" />
          </a>
        ))}
      </div>
    </section>
  );
};
