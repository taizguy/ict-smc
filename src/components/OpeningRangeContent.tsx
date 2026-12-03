import React from 'react';
import {
  Activity,
  ArrowUpRight,
  BookOpen,
  Clock,
  Compass,
  GitCompare,
  Globe,
  HelpCircle,
  Layers,
} from 'lucide-react';
import { openingRangeDocument, type OpeningRangeBlock } from '../data/chapters/openingRangeLesson';
import { useTranslation } from '../i18n/TranslationProvider';
import { LessonExtract } from './LessonExtract';
import { LessonFaq } from './LessonFaq';
import {
  OpeningRangeCalculator,
  OpeningRangeChecklist,
  OpeningRangeClockDiagram,
  OpeningRangeFreezeDiagram,
  OpeningRangeHeroDiagram,
  OpeningRangeOutcomesDiagram,
  OpeningRangeSequence,
} from './OpeningRangeVisual';
import { OpeningRangeScene } from './OpeningRangeScene';

const ICONS: Record<string, React.ComponentType<{ size?: number; 'aria-hidden'?: boolean | 'true' | 'false' }>> = {
  compass: Compass,
  clock: Clock,
  activity: Activity,
  globe: Globe,
  layers: Layers,
  'git-compare': GitCompare,
};

const CONTEXT_LINKS: Array<[string[], string]> = [
  [['first presented FVG'], '/learn/the-1st-presented-fvg-the-0931-rule/'],
  [['Venom model', 'Venom reference'], '/learn/the-ict-venom-model-five-stage-delivery/'],
  [['afternoon opening study', 'market-on-close'], '/learn/ict-lunch-afternoon-session-models/'],
  [['midnight 00:00–00:30'], '/learn/opening-gap-matrices-ndog-nwog-csod/'],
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

export const OpeningRangeContent: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t, href, locale } = useTranslation();

  const renderBlock = (b: OpeningRangeBlock, idx: number) => {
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
      return <div key={idx} className="or-callout">{t(b.text)}</div>;
    }
    if (b.type === 'table' && b.rows) {
      const [head, ...body] = b.rows;
      return (
        <div key={idx} className="or-table-wrap">
          <table className="or-table">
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
    <div className="fvg-document or-document">
      <details className="or-toc">
        <summary>
          <BookOpen size={16} aria-hidden="true" />
          <span>{t('Chapter 41 Contents — 6 Sections & FAQ')}</span>
        </summary>
        <ol className="or-toc-list">
          {openingRangeDocument.sections.map((s, i) => (
            <li key={s.number}>
              <a href={`#rr-section-${i}`}>{s.number}. {t(s.title)}</a>
            </li>
          ))}
          <li>
            <a href="#opening-range-faq">7. {t('Frequently Asked Questions')}</a>
          </li>
        </ol>
      </details>

      {openingRangeDocument.sections.map((sec, i) => {
        const Icon = ICONS[sec.icon] || Layers;
        return (
          <section className="rr-text-section fvg-document-section" key={sec.number} id={`rr-section-${i}`}>
            <h2 className="or-sec-head">
              <span className="or-sec-icon"><Icon size={17} aria-hidden="true" /></span>
              <span>{t(sec.title)}</span>
            </h2>
            {sec.blocks.map((b, bi) => renderBlock(b, bi))}
            {sec.number === 1 && <OpeningRangeHeroDiagram />}
            {sec.number === 2 && <OpeningRangeClockDiagram />}
            {sec.number === 3 && (
              <>
                <OpeningRangeFreezeDiagram />
                <OpeningRangeScene staticOnly={staticOnly} />
              </>
            )}
            {sec.number === 4 && <OpeningRangeOutcomesDiagram />}
            {sec.number === 5 && (
              <>
                <OpeningRangeSequence staticOnly={staticOnly} />
                <OpeningRangeChecklist staticOnly={staticOnly} />
              </>
            )}
            {sec.number === 6 && <OpeningRangeCalculator staticOnly={staticOnly} />}
          </section>
        );
      })}

      <section className="rr-text-section fvg-document-section" id="opening-range-faq">
        <h2 className="or-sec-head">
          <span className="or-sec-icon"><HelpCircle size={17} aria-hidden="true" /></span>
          <span>{t('Frequently Asked Questions')}</span>
        </h2>
        <div className="fvg-faq">
          {openingRangeDocument.faqs.map((faq, fIdx) => (
            <LessonFaq
              key={faq.question}
              id={`opening-range-faq-${fIdx}`}
              group="opening-range-faq"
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

export const OpeningRangeRelatedLinks: React.FC = () => {
  const { t, href } = useTranslation();
  const links = [
    {
      title: 'Previous: New York Open, Lunch and Afternoon Models',
      path: '/learn/ict-lunch-afternoon-session-models/',
    },
    {
      title: 'Next: ICT First Presented FVG and First-Hour Range',
      path: '/learn/the-1st-presented-fvg-the-0931-rule/',
    },
    {
      title: 'Pre-Market Range: NQ and ES 7–9 AM Study',
      path: '/learn/nq-es-premarket-session-rules-morning-engine/',
    },
    {
      title: 'Venom Model: Opening Range, Liquidity Sweep and Two Fangs',
      path: '/learn/the-ict-venom-model-five-stage-delivery/',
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
