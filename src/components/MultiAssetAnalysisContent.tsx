import React from 'react';
import {
  Activity,
  ArrowUpRight,
  BookOpen,
  CheckSquare,
  Compass,
  FileText,
  HelpCircle,
  Layers,
  Scale,
  Shield,
  Sliders,
} from 'lucide-react';
import { multiAssetAnalysisDocument, type MultiAssetAnalysisBlock } from '../data/chapters/multiAssetAnalysisLesson';
import { useTranslation } from '../i18n/TranslationProvider';
import { renderLessonRichText, type LessonHighlightRule, type LessonLinkRule, linkClassForUrl } from '../utils/lessonRichText';
import { LessonExtract } from './LessonExtract';
import { LessonFaq } from './LessonFaq';
import {
  MultiAssetAnalysisAlignmentDiagram,
  MultiAssetAnalysisCalculator,
  MultiAssetAnalysisChecklist,
  MultiAssetAnalysisExerciseDiagram,
  MultiAssetAnalysisHeroDiagram,
  MultiAssetAnalysisSequence,
  MultiAssetAnalysisSpecDiagram,
} from './MultiAssetAnalysisVisual';
import { MultiAssetAnalysisScene } from './MultiAssetAnalysisScene';

const ICONS: Record<string, React.ComponentType<{ size?: number; 'aria-hidden'?: boolean | 'true' | 'false' }>> = {
  compass: Compass,
  'file-text': FileText,
  layers: Layers,
  activity: Activity,
  sliders: Sliders,
  scale: Scale,
  shield: Shield,
  'check-square': CheckSquare,
};

const EN_LINKS: LessonLinkRule[] = [
  { terms: ['US Dollar Index (DXY)', 'DXY'], url: '/learn/core-content-month-4-advanced-pd-arrays-and-yields/' },
  { terms: ['Gold'], url: '/learn/trader-abdullah-masood-masterclass/' },
  { terms: ['ES and NQ', 'NQ'], url: '/learn/nq-es-session-playbook/' },
  { terms: ['EUR/USD'], url: '/learn/forex-pairs-study/' },
  { terms: ['Bitcoin'], url: '/learn/crypto-btc-application/' },
  { terms: ['Commitment of Traders'], url: '/learn/core-content-month-6-swing-trading-mastery/' },
  { terms: ['Top-Down', 'top-down analysis'], url: '/learn/the-complete-ict-top-down-model-and-execution-blueprint/' },
];

const UR_LINKS: LessonLinkRule[] = [
  { terms: ['گولڈ'], url: '/learn/trader-abdullah-masood-masterclass/' },
  { terms: ['EUR/USD'], url: '/learn/forex-pairs-study/' },
  { terms: ['بٹ کوائن'], url: '/learn/crypto-btc-application/' },
  { terms: ['کمٹمنٹ آف ٹریڈرز'], url: '/learn/core-content-month-6-swing-trading-mastery/' },
];

const EN_HIGHLIGHTS: LessonHighlightRule[] = [
  { term: 'America/New_York', tone: 'level' },
  { term: 'out-of-sample', tone: 'confirm' },
  { term: 'data feed', tone: 'key' },
  { term: '3.0%', tone: 'warn' },
];

const UR_HIGHLIGHTS: LessonHighlightRule[] = [
  { term: 'America/New_York', tone: 'level' },
  { term: '3.0%', tone: 'warn' },
];

export const MultiAssetAnalysisContent: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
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

  const renderBlock = (b: MultiAssetAnalysisBlock, idx: number) => {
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
        <div key={idx} className="fvg-table-scroll mat-table-wrap">
          <table className="mat-table">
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
    <div className="fvg-document mat-document">
      <details className="mat-toc">
        <summary>
          <BookOpen size={16} aria-hidden="true" />
          <span>{t('Chapter 97 Contents — 8 Sections & FAQ')}</span>
        </summary>
        <ol className="mat-toc-list">
          {multiAssetAnalysisDocument.sections.map((s, i) => (
            <li key={s.number}>
              <a className="rr-inline-link" href={`#rr-section-${i}`}>{s.number}. {t(s.title)}</a>
            </li>
          ))}
          <li>
            <a className="rr-inline-link" href="#multi-asset-analysis-faq">9. {t('Frequently Asked Questions')}</a>
          </li>
        </ol>
      </details>

      {multiAssetAnalysisDocument.sections.map((sec, i) => {
        const Icon = ICONS[sec.icon] || Compass;
        return (
          <section className="rr-text-section fvg-document-section" key={sec.number} id={`rr-section-${i}`}>
            <h2 className="mat-sec-head">
              <span className="mat-sec-icon"><Icon size={17} aria-hidden="true" /></span>
              <span>{t(sec.title)}</span>
            </h2>
            {sec.blocks.map((b, bi) => renderBlock(b, bi))}
            {sec.number === 1 && <MultiAssetAnalysisHeroDiagram />}
            {sec.number === 3 && <MultiAssetAnalysisAlignmentDiagram />}
            {sec.number === 4 && <MultiAssetAnalysisExerciseDiagram />}
            {sec.number === 5 && <MultiAssetAnalysisSpecDiagram />}
            {sec.number === 6 && (
              <>
                <MultiAssetAnalysisScene staticOnly={staticOnly} />
                <MultiAssetAnalysisCalculator staticOnly={staticOnly} />
              </>
            )}
            {sec.number === 8 && (
              <>
                <MultiAssetAnalysisSequence staticOnly={staticOnly} />
                <MultiAssetAnalysisChecklist staticOnly={staticOnly} />
              </>
            )}
          </section>
        );
      })}

      <section className="rr-text-section fvg-document-section" id="multi-asset-analysis-faq">
        <h2 className="mat-sec-head">
          <span className="mat-sec-icon"><HelpCircle size={17} aria-hidden="true" /></span>
          <span>{t('Frequently Asked Questions')}</span>
        </h2>
        <div className="fvg-faq">
          {multiAssetAnalysisDocument.faqs.map((faq, fIdx) => (
            <LessonFaq
              key={faq.question}
              id={`multi-asset-analysis-faq-${fIdx}`}
              group="multi-asset-analysis-faq"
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

export const MultiAssetAnalysisRelatedLinks: React.FC = () => {
  const { t, href } = useTranslation();
  const links = [
    {
      title: 'Previous: Crypto — Applying These Ideas to Bitcoin',
      path: '/learn/crypto-btc-application/',
    },
    {
      title: 'Intermarket Analysis: Yields, Rates and Dollar',
      path: '/learn/core-content-month-4-advanced-pd-arrays-and-yields/',
    },
    {
      title: 'Top-Down Analysis: Multi-Timeframe Workflow',
      path: '/learn/the-complete-ict-top-down-model-and-execution-blueprint/',
    },
    {
      title: 'Curriculum Directory: All 97 Chapters',
      path: '/curriculum/',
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
