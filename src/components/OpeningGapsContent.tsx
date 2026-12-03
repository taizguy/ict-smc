import React from 'react';
import {
  Activity,
  ArrowUpRight,
  BookOpen,
  CheckSquare,
  Clock,
  Compass,
  GitCompare,
  HelpCircle,
  Layers,
  ShieldAlert,
  Sliders,
} from 'lucide-react';
import { openingGapsDocument, type OpeningGapsBlock } from '../data/chapters/openingGapsLesson';
import { useTranslation } from '../i18n/TranslationProvider';
import { LessonExtract } from './LessonExtract';
import { LessonFaq } from './LessonFaq';
import {
  OpeningGapsCalculator,
  OpeningGapsChecklist,
  OpeningGapsCisdDiagram,
  OpeningGapsHeroDiagram,
  OpeningGapsOrientationDiagram,
  OpeningGapsRegisterDiagram,
  OpeningGapsSequence,
} from './OpeningGapsVisual';
import { OpeningGapsScene } from './OpeningGapsScene';

const ICONS: Record<string, React.ComponentType<{ size?: number; 'aria-hidden'?: boolean | 'true' | 'false' }>> = {
  compass: Compass,
  sliders: Sliders,
  activity: Activity,
  'shield-alert': ShieldAlert,
  layers: Layers,
  'book-open': BookOpen,
  'git-compare': GitCompare,
  'check-square': CheckSquare,
  clock: Clock,
};

const CONTEXT_LINKS: Array<[string[], string]> = [
  [['inverse fair value gap'], '/learn/inverse-fair-value-gaps-ifvg-role-reversal-imbalances/'],
  [['fair value gaps', 'Fair Value Gap'], '/learn/fair-value-gaps-fvg-and-consequent-encroachment/'],
  [['first presented FVG'], '/learn/the-1st-presented-fvg-the-0931-rule/'],
  [['break of structure'], '/learn/break-of-structure-bos-trend-continuation/'],
  [['Chart Laboratory'], '/tools/chartlab/'],
];

function renderRichText(text: string, href: (p: string) => string) {
  for (const [terms, url] of CONTEXT_LINKS) {
    for (const term of terms) {
      const idx = text.indexOf(term);
      if (idx >= 0 && idx < text.length - term.length) {
        const before = text.slice(0, idx);
        const after = text.slice(idx + term.length);
        const prevChar = idx > 0 ? text[idx - 1] : ' ';
        const nextChar = text[idx + term.length] || ' ';
        if (/[a-zA-Z0-9]/.test(prevChar) || /[a-zA-Z0-9]/.test(nextChar)) continue;
        return (
          <>
            {before}
            <a href={href(url)}>{term}</a>
            {after}
          </>
        );
      }
    }
  }
  return text;
}

export const OpeningGapsContent: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t, href, locale } = useTranslation();

  const renderBlock = (b: OpeningGapsBlock, idx: number) => {
    if (b.type === 'paragraph' && b.text) {
      return <p key={idx}>{locale === 'en' ? renderRichText(t(b.text), href) : t(b.text)}</p>;
    }
    if ((b.type === 'definition' || b.type === 'formula') && b.text && b.name) {
      return (
        <LessonExtract key={idx} name={b.name} kind={b.kind || b.type}>
          <p itemProp="description">{t(b.text)}</p>
        </LessonExtract>
      );
    }
    if (b.type === 'callout' && b.text) {
      return <div key={idx} className="og-callout">{t(b.text)}</div>;
    }
    if (b.type === 'table' && b.rows) {
      const [head, ...body] = b.rows;
      return (
        <div key={idx} className="og-table-wrap">
          <table className="og-table">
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
    <div className="fvg-document og-document">
      <details className="og-toc">
        <summary>
          <BookOpen size={16} aria-hidden="true" />
          <span>{t('Chapter 44 Contents — 14 Sections & FAQ')}</span>
        </summary>
        <ol className="og-toc-list">
          {openingGapsDocument.sections.map((s, i) => {
            const anchorId = s.anchorId || `rr-section-${i}`;
            return (
              <li key={s.number}>
                <a href={`#${anchorId}`}>
                  {s.omitNumber ? t(s.title) : `${s.number}. ${t(s.title)}`}
                </a>
              </li>
            );
          })}
          <li>
            <a href="#opening-gaps-faq">{t('Frequently Asked Questions')}</a>
          </li>
        </ol>
      </details>

      {openingGapsDocument.sections.map((sec, i) => {
        const Icon = ICONS[sec.icon] || Layers;
        const anchorId = sec.anchorId || `rr-section-${i}`;
        return (
          <section className="rr-text-section fvg-document-section" key={sec.number} id={anchorId}>
            <h2 className="og-sec-head">
              <span className="og-sec-icon"><Icon size={17} aria-hidden="true" /></span>
              <span>{t(sec.title)}</span>
            </h2>
            {sec.blocks.map((b, bi) => renderBlock(b, bi))}
            {sec.number === 1 && <OpeningGapsHeroDiagram />}
            {sec.number === 2 && <OpeningGapsCalculator staticOnly={staticOnly} />}
            {sec.number === 3 && <OpeningGapsScene staticOnly={staticOnly} />}
            {sec.number === 6 && <OpeningGapsRegisterDiagram />}
            {sec.number === 7 && <OpeningGapsOrientationDiagram />}
            {sec.number === 8 && <OpeningGapsCisdDiagram />}
            {sec.number === 12 && <OpeningGapsSequence staticOnly={staticOnly} />}
            {sec.number === 14 && <OpeningGapsChecklist staticOnly={staticOnly} />}
          </section>
        );
      })}

      <section className="rr-text-section fvg-document-section" id="opening-gaps-faq">
        <h2 className="og-sec-head">
          <span className="og-sec-icon"><HelpCircle size={17} aria-hidden="true" /></span>
          <span>{t('Frequently Asked Questions')}</span>
        </h2>
        <div className="fvg-faq">
          {openingGapsDocument.faqs.map((faq, fIdx) => (
            <LessonFaq
              key={faq.question}
              id={`opening-gaps-faq-${fIdx}`}
              group="opening-gaps-faq"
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

export const OpeningGapsRelatedLinks: React.FC = () => {
  const { t, href } = useTranslation();
  const links = [
    {
      title: 'Previous: Pre-Market Range — NQ and ES 7–9 AM Study',
      path: '/learn/nq-es-premarket-session-rules-morning-engine/',
    },
    {
      title: 'Next: Weekly Profile — The Five-Day Range',
      path: '/learn/the-weekly-profile-and-five-day-delivery-model/',
    },
    {
      title: 'Volume Imbalances, Gaps and Liquidity Voids',
      path: '/learn/volume-imbalance-liquidity-void/',
    },
    {
      title: 'Market Alchemy: Studying All-Time Highs',
      path: '/learn/market-alchemy-trading-all-time-highs-ath/',
    },
  ];
  return (
    <nav className="rr-related-reading" aria-label={t('Continue Studying Related Chapters')}>
      <h2>{t('Continue Studying Related Chapters')}</h2>
      <ul>
        {links.map((item) => (
          <li key={item.path}>
            <a href={href(item.path)}>
              <span>{t(item.title)}</span>
              <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
};
