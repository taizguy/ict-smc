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
  ListChecks,
  Shield,
  Sliders,
} from 'lucide-react';
import { enigmaReaperDocument, type EnigmaReaperBlock } from '../data/chapters/enigmaReaperLesson';
import { useTranslation } from '../i18n/TranslationProvider';
import { renderLessonRichText, type LessonHighlightRule, type LessonLinkRule, linkClassForUrl } from '../utils/lessonRichText';
import { LessonExtract } from './LessonExtract';
import { LessonFaq } from './LessonFaq';
import { EnigmaReaperVisual, type EnigmaReaperVisualKind } from './EnigmaReaperVisual';

const ICONS: Record<string, React.ComponentType<{ size?: number; 'aria-hidden'?: boolean | 'true' | 'false' }>> = {
  layers: Layers,
  list: ListChecks,
  calculator: Calculator,
  alert: AlertTriangle,
  shield: Shield,
  compass: Compass,
  clock: Clock,
  sliders: Sliders,
};

const SECTION_FIGURES: Record<number, EnigmaReaperVisualKind[]> = {
  1: ['err-geometry-gate', 'err-variant-matrix'],
  2: ['err-interactive-scene'],
  3: ['err-enigma-calc'],
  4: ['err-reaper-trap'],
  5: ['err-hierarchy-stars'],
  7: ['err-reflection-timeline'],
  8: ['err-checklist'],
};

const EN_LINKS: LessonLinkRule[] = [
  { terms: ['ordinary FVG', 'Fair Value Gap'], url: '/learn/fair-value-gaps-fvg-and-consequent-encroachment/' },
  { terms: ['inverse fair value gap', 'Inversion FVG', 'IFVG'], url: '/learn/inverse-fair-value-gaps-ifvg-role-reversal-imbalances/' },
  { terms: ['breaker block', 'Breaker Block'], url: '/learn/breaker-blocks-trading-failed-order-blocks/' },
  { terms: ['volume imbalance', 'Volume Imbalance'], url: '/learn/volume-imbalance-liquidity-void/' },
  { terms: ['first presented FVG', 'First Presented FVG'], url: '/learn/the-1st-presented-fvg-the-0931-rule/' },
];

const UR_LINKS: LessonLinkRule[] = [
  { terms: ['عام FVG'], url: '/learn/fair-value-gaps-fvg-and-consequent-encroachment/' },
  { terms: ['Inverse Fair Value Gap'], url: '/learn/inverse-fair-value-gaps-ifvg-role-reversal-imbalances/' },
  { terms: ['Breaker Block'], url: '/learn/breaker-blocks-trading-failed-order-blocks/' },
  { terms: ['Volume Imbalance'], url: '/learn/volume-imbalance-liquidity-void/' },
];

const EN_HIGHLIGHTS: LessonHighlightRule[] = [
  { term: 'Consequent Encroachment', tone: 'key' },
  { term: '104–108', tone: 'level' },
  { term: '107.75', tone: 'level' },
  { term: 'When NOT to Trade', tone: 'warn' },
];

const UR_HIGHLIGHTS: LessonHighlightRule[] = [
  { term: 'کب ٹریڈ نہ کریں', tone: 'warn' },
];

export const EnigmaReaperContent: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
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

  const renderBlock = (b: EnigmaReaperBlock, idx: number) => {
    if (b.type === 'paragraph' && b.text) return <p key={idx}>{formatProse(b.text)}</p>;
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
        <LessonExtract key={idx} name={t(b.name)} kind={b.kind || b.type}>
          <p itemProp="description">{formatProse(b.text)}</p>
        </LessonExtract>
      );
    }
    if (b.type === 'callout' && b.text) {
      return (
        <div key={idx} className={b.tone ? `hl-line hl-line-${b.tone}` : 'hl-line'}>
          {formatProse(b.text)}
        </div>
      );
    }
    if (b.type === 'table' && b.rows) {
      const [head, ...body] = b.rows;
      return (
        <div key={idx} className="fvg-table-scroll err-table-wrap">
          <table className="err-table">
            <thead>
              <tr>
                {head.map((cell) => (
                  <th key={cell} scope="col">{t(cell)}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {body.map((row, rIdx) => (
                <tr key={rIdx}>
                  {row.map((cell, cIdx) => (
                    <td key={cIdx}>{formatProse(cell)}</td>
                  ))}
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
    <div className="fvg-document err-document">
      <div className="err-quick-answer">{formatProse(enigmaReaperDocument.quickAnswer)}</div>

      <section className="fvg-takeaways err-takeaways" aria-label={t('Key Takeaways')}>
        <p className="err-takeaways-title"><strong>{t('Key Takeaways')}</strong></p>
        <ul>
          {enigmaReaperDocument.takeaways.map((item) => (
            <li key={item}>{formatProse(item)}</li>
          ))}
        </ul>
      </section>

      <details className="err-toc">
        <summary>
          <BookOpen size={16} aria-hidden="true" />
          <span>{t('Contents')}</span>
        </summary>
        <ol className="err-toc-list">
          {enigmaReaperDocument.sections.map((sec, i) => (
            <li key={sec.number}>
              <a href={`#rr-section-${i}`}>{t(sec.title)}</a>
            </li>
          ))}
          <li>
            <a href="#enigma-reaper-faq">{t('Frequently Asked Questions')}</a>
          </li>
        </ol>
      </details>

      {enigmaReaperDocument.sections.map((sec, i) => {
        const Icon = ICONS[sec.icon] || Layers;
        const figs = SECTION_FIGURES[sec.number] || [];
        return (
          <section key={sec.number} id={`rr-section-${i}`} className="rr-text-section fvg-document-section err-section">
            <h2 className="err-sec-head">
              <span className="err-sec-icon">
                <Icon size={18} aria-hidden="true" />
              </span>
              <span>{t(sec.title)}</span>
            </h2>
            {sec.blocks.map((b, bIdx) => renderBlock(b, bIdx))}
            {figs.map((fig) => (
              <EnigmaReaperVisual key={fig} kind={fig} staticOnly={staticOnly} />
            ))}
          </section>
        );
      })}

      <section id="enigma-reaper-faq" className="rr-text-section fvg-document-section err-faq-section">
        <h2 className="err-sec-head">
          <span className="err-sec-icon">
            <HelpCircle size={18} aria-hidden="true" />
          </span>
          <span>{t('Frequently Asked Questions')}</span>
        </h2>
        <div className="fvg-faq">
          {enigmaReaperDocument.faqs.map((f, fIdx) => (
            <LessonFaq
              key={f.question}
              id={`enigma-reaper-faq-${fIdx}`}
              group="enigma-reaper-faq"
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

export const EnigmaReaperRelatedLinks: React.FC = () => {
  const { t, href } = useTranslation();
  const links = [
    { label: 'Fair Value Gaps (FVG) & Consequent Encroachment', url: '/learn/fair-value-gaps-fvg-and-consequent-encroachment/' },
    { label: 'Inverse Fair Value Gap (IFVG)', url: '/learn/inverse-fair-value-gaps-ifvg-role-reversal-imbalances/' },
    { label: 'ICT Breaker Blocks', url: '/learn/breaker-blocks-trading-failed-order-blocks/' },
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
