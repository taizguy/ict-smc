import React from 'react';
import {
  Activity,
  ArrowUpRight,
  BookOpen,
  Compass,
  GitCompare,
  HelpCircle,
  Layers,
  ShieldAlert,
} from 'lucide-react';
import { inducementDocument, type InducementBlock } from '../data/chapters/inducementLesson';
import { useTranslation } from '../i18n/TranslationProvider';
import { LessonExtract } from './LessonExtract';
import { LessonFaq } from './LessonFaq';
import {
  InducementAnatomyDiagram,
  InducementCalculator,
  InducementChecklist,
  InducementComparisonDiagram,
  InducementHeroDiagram,
  InducementSequence,
  InducementWorkflowDiagram,
} from './InducementVisual';
import { InducementScene } from './InducementScene';

const ICONS: Record<string, React.ComponentType<{ size?: number; 'aria-hidden'?: boolean | 'true' | 'false' }>> = {
  compass: Compass,
  layers: Layers,
  'git-compare': GitCompare,
  activity: Activity,
  'shield-alert': ShieldAlert,
};

const CONTEXT_LINKS: Array<[string[], string]> = [
  [['Order Block', 'Order Blocks'], '/learn/order-blocks-ob-and-mitigation/'],
  [['Fair Value Gap', 'Fair Value Gaps'], '/learn/fair-value-gaps-fvg-and-consequent-encroachment/'],
  [['Market Structure Shift', 'MSS'], '/learn/market-structure-shift-mss-verified-directional-shift/'],
  [['Turtle Soup'], '/learn/ict-liquidity-turtle-soup-rejection-blocks/'],
  [['Break of Structure', 'BOS'], '/learn/break-of-structure-bos-trend-continuation/'],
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

export const InducementContent: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t, href, locale } = useTranslation();

  const renderBlock = (b: InducementBlock, idx: number) => {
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
      return <div key={idx} className="idm-callout">{t(b.text)}</div>;
    }
    if (b.type === 'table' && b.rows) {
      const [head, ...body] = b.rows;
      return (
        <div key={idx} className="idm-table-wrap">
          <table className="idm-table">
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
    <div className="fvg-document idm-document">
      <details className="idm-toc">
        <summary>
          <BookOpen size={16} aria-hidden="true" />
          <span>{t('Chapter 21 Contents — 5 Sections & FAQ')}</span>
        </summary>
        <ol className="idm-toc-list">
          {inducementDocument.sections.map((s, i) => (
            <li key={s.number}>
              <a href={`#rr-section-${i}`}>{s.number}. {t(s.title)}</a>
            </li>
          ))}
          <li>
            <a href="#inducement-faq">6. {t('Frequently Asked Questions')}</a>
          </li>
        </ol>
      </details>

      {inducementDocument.sections.map((sec, i) => {
        const Icon = ICONS[sec.icon] || Layers;
        return (
          <section className="rr-text-section fvg-document-section" key={sec.number} id={`rr-section-${i}`}>
            <h2 className="idm-sec-head">
              <span className="idm-sec-icon"><Icon size={17} aria-hidden="true" /></span>
              <span>{t(sec.title)}</span>
            </h2>
            {sec.blocks.map((b, bi) => renderBlock(b, bi))}
            {sec.number === 1 && <InducementHeroDiagram />}
            {sec.number === 2 && <InducementAnatomyDiagram />}
            {sec.number === 3 && (
              <>
                <InducementComparisonDiagram />
                <InducementScene staticOnly={staticOnly} />
              </>
            )}
            {sec.number === 4 && (
              <>
                <InducementWorkflowDiagram />
                <InducementCalculator staticOnly={staticOnly} />
              </>
            )}
            {sec.number === 5 && (
              <>
                <InducementSequence staticOnly={staticOnly} />
                <InducementChecklist staticOnly={staticOnly} />
              </>
            )}
          </section>
        );
      })}

      <section className="rr-text-section fvg-document-section" id="inducement-faq">
        <h2 className="idm-sec-head">
          <span className="idm-sec-icon"><HelpCircle size={17} aria-hidden="true" /></span>
          <span>{t('Frequently Asked Questions')}</span>
        </h2>
        <div className="fvg-faq">
          {inducementDocument.faqs.map((faq, fIdx) => (
            <LessonFaq
              key={faq.question}
              id={`inducement-faq-${fIdx}`}
              group="inducement-faq"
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

export const InducementRelatedLinks: React.FC = () => {
  const { t, href } = useTranslation();
  const links = [
    {
      title: 'Previous: Liquidity Runs — Sweeps, Context and Limits',
      path: '/learn/liquidity-engineering-and-liquidity-runs/',
    },
    {
      title: 'Next: Turtle Soup — Failed Breakouts and Rejections',
      path: '/learn/ict-liquidity-turtle-soup-rejection-blocks/',
    },
    {
      title: 'Liquidity Sweep or Stop Hunt? What You Can Observe',
      path: '/learn/liquidity-sweep-vs-stop-hunt/',
    },
    {
      title: 'Order Blocks: Selection, Boundaries & Mitigation',
      path: '/learn/order-blocks-ob-and-mitigation/',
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
