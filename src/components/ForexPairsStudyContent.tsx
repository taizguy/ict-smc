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
import { forexPairsStudyDocument, type ForexPairsStudyBlock } from '../data/chapters/forexPairsStudyLesson';
import { useTranslation } from '../i18n/TranslationProvider';
import { renderLessonRichText, type LessonHighlightRule, type LessonLinkRule, linkClassForUrl } from '../utils/lessonRichText';
import { LessonExtract } from './LessonExtract';
import { LessonFaq } from './LessonFaq';
import {
  ForexPairsStudyCalculator,
  ForexPairsStudyChecklist,
  ForexPairsStudyEurgbpDiagram,
  ForexPairsStudyHeroDiagram,
  ForexPairsStudyProfileDiagram,
  ForexPairsStudySequence,
  ForexPairsStudySessionsDiagram,
} from './ForexPairsStudyVisual';
import { ForexPairsStudyScene } from './ForexPairsStudyScene';

const ICONS: Record<string, React.ComponentType<{ size?: number; 'aria-hidden'?: boolean | 'true' | 'false' }>> = {
  compass: Compass,
  scale: Scale,
  layers: Layers,
  clock: Clock,
  sliders: Sliders,
  activity: Activity,
  shield: Shield,
  'check-square': CheckSquare,
};

const EN_LINKS: LessonLinkRule[] = [
  { terms: ['Fair Value Gap', 'Fair Value Gaps'], url: '/learn/fair-value-gaps-fvg-and-consequent-encroachment/' },
  { terms: ['Market Structure Shift'], url: '/learn/market-structure-shift-mss-verified-directional-shift/' },
  { terms: ['London Killzone'], url: '/learn/kill-zones-explained/' },
  { terms: ['Asian Range'], url: '/learn/asian-range-london-open/' },
  { terms: ['Judas sweep'], url: '/learn/judas-swing/' },
  { terms: ['Breaker Block'], url: '/learn/breaker-blocks-trading-failed-order-blocks/' },
  { terms: ['DXY'], url: '/learn/core-content-month-4-advanced-pd-arrays-and-yields/' },
];

const UR_LINKS: LessonLinkRule[] = [
  { terms: ['فیئر ویلیو گیپس', 'فیئر ویلیو گیپ'], url: '/learn/fair-value-gaps-fvg-and-consequent-encroachment/' },
  { terms: ['مارکیٹ اسٹرکچر شفٹ'], url: '/learn/market-structure-shift-mss-verified-directional-shift/' },
  { terms: ['لندن کِل زون'], url: '/learn/kill-zones-explained/' },
  { terms: ['ایشیائی رینج'], url: '/learn/asian-range-london-open/' },
  { terms: ['جوڈاس سویپ'], url: '/learn/judas-swing/' },
];

const EN_HIGHLIGHTS: LessonHighlightRule[] = [
  { term: 'EUR/GBP', tone: 'key' },
  { term: '17:00 NY', tone: 'warn' },
  { term: '02:00–05:00', tone: 'level' },
  { term: '07:00–10:00', tone: 'level' },
];

const UR_HIGHLIGHTS: LessonHighlightRule[] = [
  { term: 'EUR/GBP', tone: 'key' },
  { term: '17:00 NY', tone: 'warn' },
  { term: '02:00–05:00', tone: 'level' },
  { term: '07:00–10:00', tone: 'level' },
];

export const ForexPairsStudyContent: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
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

  const renderBlock = (b: ForexPairsStudyBlock, idx: number) => {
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
        <div key={idx} className="fvg-table-scroll fx-table-wrap">
          <table className="fx-table">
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
    <div className="fvg-document fx-document">
      <details className="fx-toc">
        <summary>
          <BookOpen size={16} aria-hidden="true" />
          <span>{t('Chapter 95 Contents — 8 Sections & FAQ')}</span>
        </summary>
        <ol className="fx-toc-list">
          {forexPairsStudyDocument.sections.map((s, i) => (
            <li key={s.number}>
              <a className="rr-inline-link" href={`#rr-section-${i}`}>{s.number}. {t(s.title)}</a>
            </li>
          ))}
          <li>
            <a className="rr-inline-link" href="#forex-pairs-study-faq">9. {t('Frequently Asked Questions')}</a>
          </li>
        </ol>
      </details>

      {forexPairsStudyDocument.sections.map((sec, i) => {
        const Icon = ICONS[sec.icon] || Compass;
        return (
          <section className="rr-text-section fvg-document-section" key={sec.number} id={`rr-section-${i}`}>
            <h2 className="fx-sec-head">
              <span className="fx-sec-icon"><Icon size={17} aria-hidden="true" /></span>
              <span>{t(sec.title)}</span>
            </h2>
            {sec.blocks.map((b, bi) => renderBlock(b, bi))}
            {sec.number === 1 && <ForexPairsStudyHeroDiagram />}
            {sec.number === 2 && <ForexPairsStudyProfileDiagram />}
            {sec.number === 3 && <ForexPairsStudyEurgbpDiagram />}
            {sec.number === 4 && <ForexPairsStudySessionsDiagram />}
            {sec.number === 5 && (
              <>
                <ForexPairsStudyScene staticOnly={staticOnly} />
                <ForexPairsStudyCalculator staticOnly={staticOnly} />
              </>
            )}
            {sec.number === 8 && (
              <>
                <ForexPairsStudySequence staticOnly={staticOnly} />
                <ForexPairsStudyChecklist staticOnly={staticOnly} />
              </>
            )}
          </section>
        );
      })}

      <section className="rr-text-section fvg-document-section" id="forex-pairs-study-faq">
        <h2 className="fx-sec-head">
          <span className="fx-sec-icon"><HelpCircle size={17} aria-hidden="true" /></span>
          <span>{t('Frequently Asked Questions')}</span>
        </h2>
        <div className="fvg-faq">
          {forexPairsStudyDocument.faqs.map((faq, fIdx) => (
            <LessonFaq
              key={faq.question}
              id={`forex-pairs-study-faq-${fIdx}`}
              group="forex-pairs-study-faq"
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

export const ForexPairsStudyRelatedLinks: React.FC = () => {
  const { t, href } = useTranslation();
  const links = [
    {
      title: 'Previous: Index Futures — NQ and ES Session Playbook',
      path: '/learn/nq-es-session-playbook/',
    },
    {
      title: 'Next: Crypto — Applying These Ideas to Bitcoin',
      path: '/learn/crypto-btc-application/',
    },
    {
      title: 'The Asian Range and the London Open',
      path: '/learn/asian-range-london-open/',
    },
    {
      title: 'Intermarket Analysis: Yields, Rates and Dollar',
      path: '/learn/core-content-month-4-advanced-pd-arrays-and-yields/',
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
