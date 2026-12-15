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
} from 'lucide-react';
import { obsidianModelDocument, type ObsidianModelBlock } from '../data/chapters/obsidianModelLesson';
import { useTranslation } from '../i18n/TranslationProvider';
import { renderLessonRichText, type LessonHighlightRule, type LessonLinkRule, linkClassForUrl } from '../utils/lessonRichText';
import { LessonExtract } from './LessonExtract';
import { LessonFaq } from './LessonFaq';
import { ObsidianModelVisual, type ObsidianModelVisualKind } from './ObsidianModelVisual';

const ICONS: Record<string, React.ComponentType<{ size?: number; 'aria-hidden'?: boolean | 'true' | 'false' }>> = {
  compass: Compass,
  list: ListChecks,
  calculator: Calculator,
  alert: AlertTriangle,
  layers: Layers,
  clock: Clock,
  shield: Shield,
};

const SECTION_FIGURES: Record<number, ObsidianModelVisualKind[]> = {
  1: ['obs-anchor-blueprint'],
  2: ['obs-interactive-scene'],
  3: ['obs-versioning-calc'],
  4: ['obs-invalidation-gate'],
  5: ['obs-scenario-tree'],
  6: ['obs-range-diff'],
  7: ['obs-outcome-matrix', 'obs-checklist'],
};

const EN_LINKS: LessonLinkRule[] = [
  { terms: ['7–9 AM range', 'pre-market range'], url: '/learn/nq-es-premarket-session-rules-morning-engine/' },
  { terms: ['Fair Value Gap', 'FVG'], url: '/learn/fair-value-gaps-fvg-and-consequent-encroachment/' },
  { terms: ['order block'], url: '/learn/order-blocks-ob-and-mitigation/' },
  { terms: ['dealing range'], url: '/learn/dealing-range-marking/' },
  { terms: ['Judas-style'], url: '/learn/judas-swing/' },
];

const UR_LINKS: LessonLinkRule[] = [
  { terms: ['7–9 AM رینج', 'Pre-market'], url: '/learn/nq-es-premarket-session-rules-morning-engine/' },
  { terms: ['FVG'], url: '/learn/fair-value-gaps-fvg-and-consequent-encroachment/' },
  { terms: ['Order Block'], url: '/learn/order-blocks-ob-and-mitigation/' },
  { terms: ['Dealing Range'], url: '/learn/dealing-range-marking/' },
];

const EN_HIGHLIGHTS: LessonHighlightRule[] = [
  { term: 'Consequent Encroachment', tone: 'key' },
  { term: '120–128', tone: 'level' },
  { term: '100–116', tone: 'level' },
  { term: 'When NOT to Trade', tone: 'warn' },
];

const UR_HIGHLIGHTS: LessonHighlightRule[] = [
  { term: 'کب ٹریڈ نہ کریں', tone: 'warn' },
];

export const ObsidianModelContent: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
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

  const renderBlock = (b: ObsidianModelBlock, idx: number) => {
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
        <div key={idx} className="fvg-table-scroll obs-table-wrap">
          <table className="obs-table">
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
    <div className="fvg-document obs-document">
      <div className="obs-quick-answer">{formatProse(obsidianModelDocument.quickAnswer)}</div>

      <section className="fvg-takeaways obs-takeaways" aria-label={t('Key Takeaways')}>
        <p className="obs-takeaways-title"><strong>{t('Key Takeaways')}</strong></p>
        <ul>
          {obsidianModelDocument.takeaways.map((item) => (
            <li key={item}>{formatProse(item)}</li>
          ))}
        </ul>
      </section>

      <details className="obs-toc">
        <summary>
          <BookOpen size={16} aria-hidden="true" />
          <span>{t('Contents')}</span>
        </summary>
        <ol className="obs-toc-list">
          {obsidianModelDocument.sections.map((sec, i) => (
            <li key={sec.number}>
              <a href={`#rr-section-${i}`}>{t(sec.title)}</a>
            </li>
          ))}
          <li>
            <a href="#obsidian-model-faq">{t('Frequently Asked Questions')}</a>
          </li>
        </ol>
      </details>

      {obsidianModelDocument.sections.map((sec, i) => {
        const Icon = ICONS[sec.icon] || Compass;
        const figs = SECTION_FIGURES[sec.number] || [];
        return (
          <section key={sec.number} id={`rr-section-${i}`} className="rr-text-section fvg-document-section obs-section">
            <h2 className="obs-sec-head">
              <span className="obs-sec-icon">
                <Icon size={18} aria-hidden="true" />
              </span>
              <span>{t(sec.title)}</span>
            </h2>
            {sec.blocks.map((b, bIdx) => renderBlock(b, bIdx))}
            {figs.map((fig) => (
              <ObsidianModelVisual key={fig} kind={fig} staticOnly={staticOnly} />
            ))}
          </section>
        );
      })}

      <section id="obsidian-model-faq" className="rr-text-section fvg-document-section obs-faq-section">
        <h2 className="obs-sec-head">
          <span className="obs-sec-icon">
            <HelpCircle size={18} aria-hidden="true" />
          </span>
          <span>{t('Frequently Asked Questions')}</span>
        </h2>
        <div className="fvg-faq">
          {obsidianModelDocument.faqs.map((f, fIdx) =>
            f.question === 'What is the ICT Obsidian model?' ? (
              <details key={f.question} id={`obsidian-model-faq-${fIdx}`} className="fvg-faq-card lesson-faq" name="obsidian-model-faq">
                <summary>
                  <span className="obs-faq-q">{t(f.question)}<span className="lesson-faq-icon" aria-hidden="true">+</span></span>
                </summary>
                <div className="lesson-faq-answer">
                  <p>{t(f.answer)}</p>
                </div>
              </details>
            ) : (
              <LessonFaq
                key={f.question}
                id={`obsidian-model-faq-${fIdx}`}
                group="obsidian-model-faq"
                className="fvg-faq-card"
                question={t(f.question)}
              >
                <p>{t(f.answer)}</p>
              </LessonFaq>
            ),
          )}
        </div>
      </section>
    </div>
  );
};

export const ObsidianModelRelatedLinks: React.FC = () => {
  const { t, href } = useTranslation();
  const links = [
    { label: 'ICT 7–9 AM Pre-Market Range', url: '/learn/nq-es-premarket-session-rules-morning-engine/' },
    { label: 'ICT Dealing Ranges: Premium & Discount', url: '/learn/dealing-range-marking/' },
    { label: 'Judas Swing: Stop Hunt & False Move', url: '/learn/judas-swing/' },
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
