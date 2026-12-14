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
import { nqEsPlaybookDocument, type NqEsPlaybookBlock } from '../data/chapters/nqEsPlaybookLesson';
import { useTranslation } from '../i18n/TranslationProvider';
import { renderLessonRichText, type LessonHighlightRule, type LessonLinkRule, linkClassForUrl } from '../utils/lessonRichText';
import { LessonExtract } from './LessonExtract';
import { LessonFaq } from './LessonFaq';
import {
  NqEsPlaybookCalculator,
  NqEsPlaybookChecklist,
  NqEsPlaybookHeroDiagram,
  NqEsPlaybookSequence,
  NqEsPlaybookSmtDiagram,
  NqEsPlaybookSpecsDiagram,
  NqEsPlaybookTimelineDiagram,
} from './NqEsPlaybookVisual';
import { NqEsPlaybookScene } from './NqEsPlaybookScene';

const ICONS: Record<string, React.ComponentType<{ size?: number; 'aria-hidden'?: boolean | 'true' | 'false' }>> = {
  compass: Compass,
  scale: Scale,
  clock: Clock,
  activity: Activity,
  layers: Layers,
  sliders: Sliders,
  shield: Shield,
  'check-square': CheckSquare,
};

const EN_LINKS: LessonLinkRule[] = [
  { terms: ['Market Structure Shift'], url: '/learn/market-structure-shift-mss-verified-directional-shift/' },
  { terms: ['Fair Value Gaps', 'Fair Value Gap'], url: '/learn/fair-value-gaps-fvg-and-consequent-encroachment/' },
  { terms: ['Opening Range'], url: '/learn/0930-am-opening-range-theory/' },
  { terms: ['Pre-Market range'], url: '/learn/nq-es-premarket-session-rules-morning-engine/' },
  { terms: ['Silver Bullet'], url: '/learn/silver-bullet-model/' },
  { terms: ['SMT divergence', 'Smart Money Technique (SMT) divergence'], url: '/learn/smt-divergence-mechanics/' },
  { terms: ['NY Lunch'], url: '/learn/ict-lunch-afternoon-session-models/' },
];

const UR_LINKS: LessonLinkRule[] = [
  { terms: ['مارکیٹ اسٹرکچر شفٹ'], url: '/learn/market-structure-shift-mss-verified-directional-shift/' },
  { terms: ['فیئر ویلیو گیپ'], url: '/learn/fair-value-gaps-fvg-and-consequent-encroachment/' },
  { terms: ['اوپننگ رینج'], url: '/learn/0930-am-opening-range-theory/' },
  { terms: ['سلور بُلٹ'], url: '/learn/silver-bullet-model/' },
  { terms: ['SMT ڈائیورجنس'], url: '/learn/smt-divergence-mechanics/' },
];

const EN_HIGHLIGHTS: LessonHighlightRule[] = [
  { term: '09:30', tone: 'level' },
  { term: '0.25', tone: 'level' },
  { term: 'America/New_York', tone: 'key' },
  { term: 'ETH Globex', tone: 'confirm' },
];

const UR_HIGHLIGHTS: LessonHighlightRule[] = [
  { term: '09:30', tone: 'level' },
  { term: '0.25', tone: 'level' },
  { term: 'America/New_York', tone: 'key' },
  { term: 'ETH Globex', tone: 'confirm' },
];

export const NqEsPlaybookContent: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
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

  const renderBlock = (b: NqEsPlaybookBlock, idx: number) => {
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
        <div key={idx} className="fvg-table-scroll nq-table-wrap">
          <table className="nq-table">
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
    <div className="fvg-document nq-document">
      <details className="nq-toc">
        <summary>
          <BookOpen size={16} aria-hidden="true" />
          <span>{t('Chapter 94 Contents — 8 Sections & FAQ')}</span>
        </summary>
        <ol className="nq-toc-list">
          {nqEsPlaybookDocument.sections.map((s, i) => (
            <li key={s.number}>
              <a className="rr-inline-link" href={`#rr-section-${i}`}>{s.number}. {t(s.title)}</a>
            </li>
          ))}
          <li>
            <a className="rr-inline-link" href="#nq-es-playbook-faq">9. {t('Frequently Asked Questions')}</a>
          </li>
        </ol>
      </details>

      {nqEsPlaybookDocument.sections.map((sec, i) => {
        const Icon = ICONS[sec.icon] || Compass;
        return (
          <section className="rr-text-section fvg-document-section" key={sec.number} id={`rr-section-${i}`}>
            <h2 className="nq-sec-head">
              <span className="nq-sec-icon"><Icon size={17} aria-hidden="true" /></span>
              <span>{t(sec.title)}</span>
            </h2>
            {sec.blocks.map((b, bi) => renderBlock(b, bi))}
            {sec.number === 1 && <NqEsPlaybookHeroDiagram />}
            {sec.number === 2 && <NqEsPlaybookSpecsDiagram />}
            {sec.number === 3 && <NqEsPlaybookTimelineDiagram />}
            {sec.number === 4 && <NqEsPlaybookSmtDiagram />}
            {sec.number === 6 && (
              <>
                <NqEsPlaybookScene staticOnly={staticOnly} />
                <NqEsPlaybookCalculator staticOnly={staticOnly} />
              </>
            )}
            {sec.number === 8 && (
              <>
                <NqEsPlaybookSequence staticOnly={staticOnly} />
                <NqEsPlaybookChecklist staticOnly={staticOnly} />
              </>
            )}
          </section>
        );
      })}

      <section className="rr-text-section fvg-document-section" id="nq-es-playbook-faq">
        <h2 className="nq-sec-head">
          <span className="nq-sec-icon"><HelpCircle size={17} aria-hidden="true" /></span>
          <span>{t('Frequently Asked Questions')}</span>
        </h2>
        <div className="fvg-faq">
          {nqEsPlaybookDocument.faqs.map((faq, fIdx) => (
            <LessonFaq
              key={faq.question}
              id={`nq-es-playbook-faq-${fIdx}`}
              group="nq-es-playbook-faq"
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

export const NqEsPlaybookRelatedLinks: React.FC = () => {
  const { t, href } = useTranslation();
  const links = [
    {
      title: 'Previous: Gold Trading — Daily Bias and Sessions',
      path: '/learn/trader-abdullah-masood-masterclass/',
    },
    {
      title: 'Next: Forex Pairs — EUR/USD and GBP/USD Study',
      path: '/learn/forex-pairs-study/',
    },
    {
      title: 'ICT Opening Range: 9:30 to 10:00',
      path: '/learn/0930-am-opening-range-theory/',
    },
    {
      title: 'Pre-Market Range: NQ and ES 7–9 AM Study',
      path: '/learn/nq-es-premarket-session-rules-morning-engine/',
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
