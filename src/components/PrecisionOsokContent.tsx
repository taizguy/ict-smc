import React from 'react';
import { ArrowUpRight, BookOpen, Calculator, Compass, HelpCircle, Layers, Sliders } from 'lucide-react';
import { precisionOsokDocument, type PrecisionOsokBlock } from '../data/chapters/precisionOsokLesson';
import { useTranslation } from '../i18n/TranslationProvider';
import { renderLessonRichText, type LessonHighlightRule, type LessonLinkRule, linkClassForUrl } from '../utils/lessonRichText';
import { LessonExtract } from './LessonExtract';
import { LessonFaq } from './LessonFaq';
import { PrecisionOsokVisual, type PrecisionOsokVisualKind } from './PrecisionOsokVisual';

const ICONS: Record<string, React.ComponentType<{ size?: number; 'aria-hidden'?: boolean | 'true' | 'false' }>> = {
  compass: Compass,
  sliders: Sliders,
  layers: Layers,
  calculator: Calculator,
};

const SECTION_FIGURES: Record<number, PrecisionOsokVisualKind[]> = {
  1: ['pos-objective-vs-forecast'],
  2: ['pos-entry-vs-management', 'pos-osok-calc'],
  3: ['pos-interactive-scene', 'pos-weekly-discipline'],
  4: ['pos-replay-audit', 'pos-out-of-sample', 'pos-checklist'],
};

const EN_LINKS: LessonLinkRule[] = [
  { terms: ['OTE'], url: '/learn/optimal-trade-entry-ote/' },
  { terms: ['PD Array'], url: '/learn/ict-pd-array-selection-price-delivery-continuum/' },
  { terms: ['liquidity'], url: '/learn/buyside-sellside-liquidity/' },
  { terms: ['Weekly Range'], url: '/learn/ict-charter-model-2-weekly-range-expansion/' },
];

const UR_LINKS: LessonLinkRule[] = [
  { terms: ['OTE'], url: '/learn/optimal-trade-entry-ote/' },
  { terms: ['PD Array'], url: '/learn/ict-pd-array-selection-price-delivery-continuum/' },
];

const EN_HIGHLIGHTS: LessonHighlightRule[] = [
  { term: '25-pip', tone: 'level' },
  { term: '50–75-pip', tone: 'level' },
  { term: 'One Shot One Kill', tone: 'key' },
  { term: 'When NOT to Trade', tone: 'warn' },
];

const UR_HIGHLIGHTS: LessonHighlightRule[] = [
  { term: 'کب ٹریڈ نہ کریں', tone: 'warn' },
];

export const PrecisionOsokContent: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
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

  const renderBlock = (b: PrecisionOsokBlock, idx: number) => {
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
        <div key={idx} className="fvg-table-scroll pos-table-wrap">
          <table className="pos-table">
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
    <div className="fvg-document pos-document">
      <div className="pos-quick-answer">{formatProse(precisionOsokDocument.quickAnswer)}</div>

      <section className="fvg-takeaways pos-takeaways" aria-label={t('Key Takeaways')}>
        <p className="pos-takeaways-title"><strong>{t('Key Takeaways')}</strong></p>
        <ul>{precisionOsokDocument.takeaways.map((item) => <li key={item}>{formatProse(item)}</li>)}</ul>
      </section>

      <details className="pos-toc">
        <summary>
          <BookOpen size={16} aria-hidden="true" />
          <span>{t('Contents')}</span>
        </summary>
        <ol className="pos-toc-list">
          {precisionOsokDocument.sections.map((sec, i) => (
            <li key={sec.number}><a href={`#rr-section-${i}`}>{t(sec.title)}</a></li>
          ))}
          <li><a href="#precision-osok-faq">{t('Frequently Asked Questions')}</a></li>
        </ol>
      </details>

      {precisionOsokDocument.sections.map((sec, i) => {
        const Icon = ICONS[sec.icon] || Compass;
        const figs = SECTION_FIGURES[sec.number] || [];
        return (
          <section key={sec.number} id={`rr-section-${i}`} className="rr-text-section fvg-document-section pos-section">
            <h2 className="pos-sec-head">
              <span className="pos-sec-icon"><Icon size={18} aria-hidden="true" /></span>
              <span>{t(sec.title)}</span>
            </h2>
            {sec.blocks.map((b, bIdx) => renderBlock(b, bIdx))}
            {figs.map((fig) => <PrecisionOsokVisual key={fig} kind={fig} staticOnly={staticOnly} />)}
          </section>
        );
      })}

      <section id="precision-osok-faq" className="rr-text-section fvg-document-section pos-faq-section">
        <h2 className="pos-sec-head">
          <span className="pos-sec-icon"><HelpCircle size={18} aria-hidden="true" /></span>
          <span>{t('Frequently Asked Questions')}</span>
        </h2>
        <div className="fvg-faq">
          {precisionOsokDocument.faqs.map((f, fIdx) => (
            <LessonFaq
              key={f.question}
              id={`precision-osok-faq-${fIdx}`}
              group="precision-osok-faq"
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

export const PrecisionOsokRelatedLinks: React.FC = () => {
  const { t, href } = useTranslation();
  const links = [
    { label: 'Optimal Trade Entry (OTE)', url: '/learn/optimal-trade-entry-ote/' },
    { label: 'Weekly Range: Expansion and Reversal Studies', url: '/learn/ict-charter-model-2-weekly-range-expansion/' },
    { label: 'PD Arrays Explained: Premium & Discount Matrix', url: '/learn/ict-pd-array-selection-price-delivery-continuum/' },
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
