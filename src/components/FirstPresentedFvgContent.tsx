import React from 'react';
import {
  Activity,
  ArrowUpRight,
  BookOpen,
  Clock,
  Compass,
  GitCompare,
  HelpCircle,
  Layers,
  ShieldAlert,
  Sliders,
} from 'lucide-react';
import {
  firstPresentedFvgDocument,
  type FirstPresentedFvgBlock,
} from '../data/chapters/firstPresentedFvgLesson';
import { useTranslation } from '../i18n/TranslationProvider';
import { LessonExtract } from './LessonExtract';
import { LessonFaq } from './LessonFaq';
import {
  FirstHourProjectionsDiagram,
  FirstPresentedFvgCalculator,
  FirstPresentedFvgCandidateDiagram,
  FirstPresentedFvgChecklist,
  FirstPresentedFvgDecisionsDiagram,
  FirstPresentedFvgHeroDiagram,
  FirstPresentedFvgSequence,
} from './FirstPresentedFvgVisual';
import { FirstPresentedFvgScene } from './FirstPresentedFvgScene';

const ICONS: Record<string, React.ComponentType<{ size?: number; 'aria-hidden'?: boolean | 'true' | 'false' }>> = {
  compass: Compass,
  clock: Clock,
  layers: Layers,
  'shield-alert': ShieldAlert,
  sliders: Sliders,
  'git-compare': GitCompare,
  activity: Activity,
};

const CONTEXT_LINKS: Array<[string[], string]> = [
  [['Fair Value Gap', 'FVG'], '/learn/fair-value-gaps-fvg-and-consequent-encroachment/'],
  [['09:30–10:00 opening range', 'opening-range'], '/learn/0930-am-opening-range-theory/'],
  [['RTH opening gap', 'opening-gap'], '/learn/opening-gap-matrices-ndog-nwog-csod/'],
  [['SMT'], '/learn/smt-divergence-mechanics/'],
  [['PD array'], '/learn/ict-pd-array-selection-price-delivery-continuum/'],
  [['Trade Simulator'], '/tools/simulator/'],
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

export const FirstPresentedFvgContent: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t, href, locale } = useTranslation();

  const renderBlock = (b: FirstPresentedFvgBlock, idx: number) => {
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
      return <div key={idx} className="fpfvg-callout">{t(b.text)}</div>;
    }
    if (b.type === 'table' && b.rows) {
      const [head, ...body] = b.rows;
      return (
        <div key={idx} className="fpfvg-table-wrap">
          <table className="fpfvg-table">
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
    <div className="fvg-document fpfvg-document">
      <details className="fpfvg-toc">
        <summary>
          <BookOpen size={16} aria-hidden="true" />
          <span>{t('Chapter 42 Contents — 14 Sections & FAQ')}</span>
        </summary>
        <ol className="fpfvg-toc-list">
          {firstPresentedFvgDocument.sections.map((s, i) => {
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
            <a href="#first-presented-fvg-faq">{t('Frequently Asked Questions')}</a>
          </li>
        </ol>
      </details>

      {firstPresentedFvgDocument.sections.map((sec, i) => {
        const Icon = ICONS[sec.icon] || Layers;
        const anchorId = sec.anchorId || `rr-section-${i}`;
        return (
          <section className="rr-text-section fvg-document-section" key={sec.number} id={anchorId}>
            <h2 className="fpfvg-sec-head">
              <span className="fpfvg-sec-icon"><Icon size={17} aria-hidden="true" /></span>
              <span>{t(sec.title)}</span>
            </h2>
            {sec.blocks.map((b, bi) => renderBlock(b, bi))}
            {sec.number === 1 && <FirstPresentedFvgHeroDiagram />}
            {sec.number === 3 && (
              <>
                <FirstPresentedFvgCandidateDiagram />
                <FirstPresentedFvgScene staticOnly={staticOnly} />
              </>
            )}
            {sec.number === 5 && <FirstPresentedFvgDecisionsDiagram />}
            {sec.number === 8 && <FirstHourProjectionsDiagram />}
            {sec.number === 9 && <FirstPresentedFvgCalculator staticOnly={staticOnly} />}
            {sec.number === 12 && <FirstPresentedFvgSequence staticOnly={staticOnly} />}
            {sec.number === 14 && <FirstPresentedFvgChecklist staticOnly={staticOnly} />}
          </section>
        );
      })}

      <section className="rr-text-section fvg-document-section" id="first-presented-fvg-faq">
        <h2 className="fpfvg-sec-head">
          <span className="fpfvg-sec-icon"><HelpCircle size={17} aria-hidden="true" /></span>
          <span>{t('Frequently Asked Questions')}</span>
        </h2>
        <div className="fvg-faq">
          {firstPresentedFvgDocument.faqs.map((faq, fIdx) =>
            fIdx === 0 ? (
              <details
                key={faq.question}
                id={`first-presented-fvg-faq-${fIdx}`}
                name="first-presented-fvg-faq"
                className="fvg-faq-card lesson-faq"
              >
                <summary>
                  <span className="fpfvg-faq-heading">
                    {t(faq.question)}
                    <span className="lesson-faq-icon" aria-hidden="true">+</span>
                  </span>
                </summary>
                <div className="lesson-faq-answer">
                  <p>{t(faq.answer)}</p>
                </div>
              </details>
            ) : (
              <LessonFaq
                key={faq.question}
                id={`first-presented-fvg-faq-${fIdx}`}
                group="first-presented-fvg-faq"
                className="fvg-faq-card"
                question={t(faq.question)}
              >
                <p>{t(faq.answer)}</p>
              </LessonFaq>
            ),
          )}
        </div>
      </section>
    </div>
  );
};

export const FirstPresentedFvgRelatedLinks: React.FC = () => {
  const { t, href } = useTranslation();
  const links = [
    {
      title: 'Previous: ICT Opening Range — 9:30 to 10:00',
      path: '/learn/0930-am-opening-range-theory/',
    },
    {
      title: 'Next: Pre-Market Range — NQ and ES 7–9 AM Study',
      path: '/learn/nq-es-premarket-session-rules-morning-engine/',
    },
    {
      title: 'Opening Gaps: NDOG, NWOG and RTH',
      path: '/learn/opening-gap-matrices-ndog-nwog-csod/',
    },
    {
      title: 'Fair Value Gaps (FVG): Formation, CE and Examples',
      path: '/learn/fair-value-gaps-fvg-and-consequent-encroachment/',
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
