import React from 'react';
import {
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
import { swingPositionCotDocument, type SwingPositionCotBlock } from '../data/chapters/swingPositionCotLesson';
import { useTranslation } from '../i18n/TranslationProvider';
import { renderLessonRichText, type LessonHighlightRule, type LessonLinkRule, linkClassForUrl } from '../utils/lessonRichText';
import { LessonExtract } from './LessonExtract';
import { LessonFaq } from './LessonFaq';
import { SwingPositionCotVisual, type SwingPositionCotVisualKind } from './SwingPositionCotVisual';

const ICONS: Record<string, React.ComponentType<{ size?: number; 'aria-hidden'?: boolean | 'true' | 'false' }>> = {
  compass: Compass,
  layers: Layers,
  sliders: Sliders,
  shield: Shield,
  clock: Clock,
  calculator: Calculator,
  alert: AlertTriangle,
};

const SECTION_FIGURES: Record<number, SwingPositionCotVisualKind[]> = {
  1: ['spc-horizon-grid'],
  2: ['spc-cot-lag-log', 'spc-size-calc'],
  3: ['spc-interactive-scene'],
  6: ['spc-quarters-vs-rolling'],
  7: ['spc-triad-diagram'],
  9: ['spc-models-10-12'],
  12: ['spc-checklist'],
};

const EN_LINKS: LessonLinkRule[] = [
  { terms: ['COT', 'CFTC Commitment of Traders'], url: '/learn/core-content-month-6-swing-trading-mastery/' },
  { terms: ['Quarterly delivery', 'Quarterly Theory'], url: '/learn/quarterly-theory-seasonality/' },
  { terms: ['IPDA', '40- or 60-trading-day'], url: '/learn/core-content-month-5-quarterly-shifts-and-position-trading/' },
  { terms: ['FVG'], url: '/learn/fair-value-gaps-fvg-and-consequent-encroachment/' },
  { terms: ['order block'], url: '/learn/order-blocks-ob-and-mitigation/' },
];

const UR_LINKS: LessonLinkRule[] = [
  { terms: ['COT'], url: '/learn/core-content-month-6-swing-trading-mastery/' },
  { terms: ['FVG'], url: '/learn/fair-value-gaps-fvg-and-consequent-encroachment/' },
];

const EN_HIGHLIGHTS: LessonHighlightRule[] = [
  { term: '40- or 60-trading-day', tone: 'level' },
  { term: '100–300-pip', tone: 'level' },
  { term: '300–1,000-pip', tone: 'level' },
  { term: 'When NOT to Trade', tone: 'warn' },
];

const UR_HIGHLIGHTS: LessonHighlightRule[] = [
  { term: 'کب ٹریڈ نہ کریں', tone: 'warn' },
];

export const SwingPositionCotContent: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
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

  const renderBlock = (b: SwingPositionCotBlock, idx: number) => {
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
        <div key={idx} className="fvg-table-scroll spc-table-wrap">
          <table className="spc-table">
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
    <div className="fvg-document spc-document">
      <div className="spc-quick-answer">{formatProse(swingPositionCotDocument.quickAnswer)}</div>

      <section className="fvg-takeaways spc-takeaways" aria-label={t('Key Takeaways')}>
        <p className="spc-takeaways-title"><strong>{t('Key Takeaways')}</strong></p>
        <ul>{swingPositionCotDocument.takeaways.map((item) => <li key={item}>{formatProse(item)}</li>)}</ul>
      </section>

      <details className="spc-toc">
        <summary>
          <BookOpen size={16} aria-hidden="true" />
          <span>{t('Contents')}</span>
        </summary>
        <ol className="spc-toc-list">
          {swingPositionCotDocument.sections.map((sec, i) => (
            <li key={sec.number}>
              <a href={`#${sec.anchorId || `rr-section-${i}`}`}>{t(sec.title)}</a>
            </li>
          ))}
          <li><a href="#swing-position-cot-faq">{t('Frequently Asked Questions')}</a></li>
        </ol>
      </details>

      {swingPositionCotDocument.sections.map((sec, i) => {
        const Icon = ICONS[sec.icon] || Compass;
        const figs = SECTION_FIGURES[sec.number] || [];
        const anchorId = sec.anchorId || `rr-section-${i}`;
        return (
          <section key={sec.number} id={anchorId} className="rr-text-section fvg-document-section spc-section">
            <h2 className="spc-sec-head">
              <span className="spc-sec-icon"><Icon size={18} aria-hidden="true" /></span>
              <span>{t(sec.title)}</span>
            </h2>
            {sec.blocks.map((b, bIdx) => renderBlock(b, bIdx))}
            {figs.map((fig) => <SwingPositionCotVisual key={fig} kind={fig} staticOnly={staticOnly} />)}
          </section>
        );
      })}

      <section id="swing-position-cot-faq" className="rr-text-section fvg-document-section spc-faq-section">
        <h2 className="spc-sec-head">
          <span className="spc-sec-icon"><HelpCircle size={18} aria-hidden="true" /></span>
          <span>{t('Frequently Asked Questions')}</span>
        </h2>
        <div className="fvg-faq">
          {swingPositionCotDocument.faqs.map((f, fIdx) => (
            <LessonFaq
              key={f.question}
              id={`swing-position-cot-faq-${fIdx}`}
              group="swing-position-cot-faq"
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

export const SwingPositionCotRelatedLinks: React.FC = () => {
  const { t, href } = useTranslation();
  const links = [
    { label: 'CFTC Commitment of Traders (COT) Reports', url: '/learn/core-content-month-6-swing-trading-mastery/' },
    { label: 'ICT Quarterly Theory & Seasonal Tendencies', url: '/learn/quarterly-theory-seasonality/' },
    { label: 'IPDA Data Ranges & Lookback Methodology', url: '/learn/core-content-month-5-quarterly-shifts-and-position-trading/' },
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
