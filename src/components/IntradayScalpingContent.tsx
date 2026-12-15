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
  Sliders,
} from 'lucide-react';
import { intradayScalpingDocument, type IntradayScalpingBlock } from '../data/chapters/intradayScalpingLesson';
import { useTranslation } from '../i18n/TranslationProvider';
import { renderLessonRichText, type LessonHighlightRule, type LessonLinkRule, linkClassForUrl } from '../utils/lessonRichText';
import { LessonExtract } from './LessonExtract';
import { LessonFaq } from './LessonFaq';
import { IntradayScalpingVisual, type IntradayScalpingVisualKind } from './IntradayScalpingVisual';

const ICONS: Record<string, React.ComponentType<{ size?: number; 'aria-hidden'?: boolean | 'true' | 'false' }>> = {
  compass: Compass,
  sliders: Sliders,
  calculator: Calculator,
  clock: Clock,
  layers: Layers,
  activity: Activity,
  alert: AlertTriangle,
};

const SECTION_FIGURES: Record<number, IntradayScalpingVisualKind[]> = {
  1: ['isc-workbook-card'],
  2: ['isc-interactive-scene', 'isc-budget-calc'],
  3: ['isc-partial-vs-stop'],
  5: ['isc-session-ribbon'],
  6: ['isc-adr-gauge'],
  7: ['isc-news-gate', 'isc-checklist'],
};

const EN_LINKS: LessonLinkRule[] = [
  { terms: ['OTE retracement'], url: '/learn/optimal-trade-entry-ote/' },
  { terms: ['FVG return', 'selected FVG'], url: '/learn/fair-value-gaps-fvg-and-consequent-encroachment/' },
  { terms: ['order-block return'], url: '/learn/order-blocks-ob-and-mitigation/' },
  { terms: ['Asian-range', 'Asian Range'], url: '/learn/asian-range-london-open/' },
  { terms: ['Judas-swing', 'London Judas Swings'], url: '/learn/judas-swing/' },
  { terms: ['Kill Zones'], url: '/learn/kill-zones-explained/' },
];

const UR_LINKS: LessonLinkRule[] = [
  { terms: ['OTE retracement'], url: '/learn/optimal-trade-entry-ote/' },
  { terms: ['FVG return'], url: '/learn/fair-value-gaps-fvg-and-consequent-encroachment/' },
  { terms: ['Asian Range'], url: '/learn/asian-range-london-open/' },
  { terms: ['Kill Zones'], url: '/learn/kill-zones-explained/' },
];

const EN_HIGHLIGHTS: LessonHighlightRule[] = [
  { term: 'America/New_York', tone: 'key' },
  { term: 'Average Daily Range', tone: 'key' },
  { term: '90–100%', tone: 'level' },
  { term: 'When NOT to Trade', tone: 'warn' },
];

const UR_HIGHLIGHTS: LessonHighlightRule[] = [
  { term: 'کب ٹریڈ نہ کریں', tone: 'warn' },
];

export const IntradayScalpingContent: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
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

  const renderBlock = (b: IntradayScalpingBlock, idx: number) => {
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
        <div key={idx} className="fvg-table-scroll isc-table-wrap">
          <table className="isc-table">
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
    <div className="fvg-document isc-document">
      <div className="isc-quick-answer">{formatProse(intradayScalpingDocument.quickAnswer)}</div>

      <section className="fvg-takeaways isc-takeaways" aria-label={t('Key Takeaways')}>
        <p className="isc-takeaways-title"><strong>{t('Key Takeaways')}</strong></p>
        <ul>{intradayScalpingDocument.takeaways.map((item) => <li key={item}>{formatProse(item)}</li>)}</ul>
      </section>

      <details className="isc-toc">
        <summary>
          <BookOpen size={16} aria-hidden="true" />
          <span>{t('Contents')}</span>
        </summary>
        <ol className="isc-toc-list">
          {intradayScalpingDocument.sections.map((sec, i) => (
            <li key={sec.number}>
              <a href={`#${sec.anchorId || `rr-section-${i}`}`}>{t(sec.title)}</a>
            </li>
          ))}
          <li><a href="#intraday-scalping-faq">{t('Frequently Asked Questions')}</a></li>
        </ol>
      </details>

      {intradayScalpingDocument.sections.map((sec, i) => {
        const Icon = ICONS[sec.icon] || Compass;
        const figs = SECTION_FIGURES[sec.number] || [];
        const anchorId = sec.anchorId || `rr-section-${i}`;
        return (
          <section key={sec.number} id={anchorId} className="rr-text-section fvg-document-section isc-section">
            <h2 className="isc-sec-head">
              <span className="isc-sec-icon"><Icon size={18} aria-hidden="true" /></span>
              <span>{t(sec.title)}</span>
            </h2>
            {sec.blocks.map((b, bIdx) => renderBlock(b, bIdx))}
            {figs.map((fig) => <IntradayScalpingVisual key={fig} kind={fig} staticOnly={staticOnly} />)}
          </section>
        );
      })}

      <section id="intraday-scalping-faq" className="rr-text-section fvg-document-section isc-faq-section">
        <h2 className="isc-sec-head">
          <span className="isc-sec-icon"><HelpCircle size={18} aria-hidden="true" /></span>
          <span>{t('Frequently Asked Questions')}</span>
        </h2>
        <div className="fvg-faq">
          {intradayScalpingDocument.faqs.map((f, fIdx) => (
            <LessonFaq
              key={f.question}
              id={`intraday-scalping-faq-${fIdx}`}
              group="intraday-scalping-faq"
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

export const IntradayScalpingRelatedLinks: React.FC = () => {
  const { t, href } = useTranslation();
  const links = [
    { label: 'ICT Kill Zones: London, NY AM & Silver Bullet', url: '/learn/kill-zones-explained/' },
    { label: 'Asian Range & London Open Dynamics', url: '/learn/asian-range-london-open/' },
    { label: 'Optimal Trade Entry (OTE)', url: '/learn/optimal-trade-entry-ote/' },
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
