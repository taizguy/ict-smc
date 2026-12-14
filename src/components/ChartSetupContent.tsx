import React from 'react';
import {
  ArrowUpRight,
  BookOpen,
  Box,
  CheckSquare,
  Clock,
  Compass,
  HelpCircle,
  Layers,
  PlayCircle,
  Sliders,
} from 'lucide-react';
import { chartSetupDocument, type ChartSetupBlock } from '../data/chapters/chartSetupLesson';
import { useTranslation } from '../i18n/TranslationProvider';
import { LessonFaq } from './LessonFaq';
import {
  ChartSetupAnimatedSequence,
  ChartSetupCalculator,
  ChartSetupChecklist,
  ChartSetupComics,
  ChartSetupDstDiagram,
  ChartSetupEthRthDiagram,
  ChartSetupHeroDiagram,
} from './ChartSetupVisual';
import { ChartSetupScene } from './ChartSetupScene';

import { renderLessonRichText, linkClassForUrl } from '../utils/lessonRichText';
const ICONS: Record<string, React.ComponentType<{ size?: number; 'aria-hidden'?: boolean | 'true' | 'false' }>> = {
  clock: Clock,
  compass: Compass,
  box: Box,
  layers: Layers,
  'play-circle': PlayCircle,
  sliders: Sliders,
  'check-square': CheckSquare,
  'help-circle': HelpCircle,
};

const CONTEXT_LINKS: Array<[string[], string]> = [
  [['Killzone', 'Killzones', 'کل زون'], '/learn/time-and-session-liquidity-the-global-clock/'],
  [['09:30', 'Opening Range'], '/learn/0930-am-opening-range-theory/'],
  [['Futures', 'CFDs', 'فیوچرز'], '/learn/forex-futures-cfd-chart-differences/'],
];

function renderRichText(
  text: string,
  href: (p: string) => string,
  usedUrls: Set<string>,
  usedHighlights: Set<string>,
) {
  return renderLessonRichText(text, {
    href,
    usedUrls,
    usedHighlights,
    links: CONTEXT_LINKS.map(([terms, url]) => ({ terms, url })),
  });
}

export const ChartSetupContent: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t, href } = useTranslation();
  const usedUrls = new Set<string>();
  const usedHighlights = new Set<string>();

  const renderBlock = (b: ChartSetupBlock, idx: number) => {
    if (b.type === 'paragraph' && b.text) return <p key={idx}>{renderRichText(t(b.text), href, usedUrls, usedHighlights)}</p>;
    if (b.type === 'callout' && b.text) return <div key={idx} className="cs-callout">{t(b.text)}</div>;
    if (b.type === 'table' && b.rows) {
      const [head, ...body] = b.rows;
      return (
        <div key={idx} className="fvg-table-scroll cs-table-wrap">
          <table className="cs-table">
            <thead><tr>{head.map((c) => <th key={c}>{t(c)}</th>)}</tr></thead>
            <tbody>{body.map((r, ri) => <tr key={ri}>{r.map((c, ci) => <td key={ci}>{t(c)}</td>)}</tr>)}</tbody>
          </table>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="fvg-document cs-document">
      <details className="cs-toc">
        <summary>
          <BookOpen size={16} aria-hidden="true" />
          <span>{t('Chapter 8 Contents — 8 Sections')}</span>
        </summary>
        <ol className="cs-toc-list">
          {chartSetupDocument.sections.map((s, i) => (
            <li key={s.number}>
              <a className="rr-inline-link" href={`#${s.number === 8 ? 'chart-setup-faq' : `rr-section-${i}`}`}>
                {s.number}. {t(s.title)}
              </a>
            </li>
          ))}
        </ol>
      </details>

      {chartSetupDocument.sections.map((sec, i) => {
        const Icon = ICONS[sec.icon] || Clock;
        const anchorId = sec.number === 8 ? 'chart-setup-faq' : `rr-section-${i}`;
        return (
          <section className="rr-text-section fvg-document-section" key={sec.number} id={anchorId}>
            <h2 className="cs-sec-head">
              <span className="cs-sec-icon"><Icon size={17} aria-hidden="true" /></span>
              <span>{sec.number}. {t(sec.title)}</span>
            </h2>
            {sec.blocks.map((b, bi) => renderBlock(b, bi))}
            {sec.number === 1 && <ChartSetupHeroDiagram />}
            {sec.number === 2 && <ChartSetupEthRthDiagram />}
            {sec.number === 3 && <ChartSetupScene staticOnly={staticOnly} />}
            {sec.number === 4 && (
              <>
                <ChartSetupDstDiagram />
                <ChartSetupComics />
              </>
            )}
            {sec.number === 5 && <ChartSetupAnimatedSequence staticOnly={staticOnly} />}
            {sec.number === 6 && <ChartSetupCalculator staticOnly={staticOnly} />}
            {sec.number === 7 && <ChartSetupChecklist staticOnly={staticOnly} />}
            {sec.number === 8 && (
              <div className="fvg-faq">
                {chartSetupDocument.faqs.map((faq, fIdx) => (
                  <LessonFaq
                    key={faq.question}
                    id={`chart-setup-faq-${fIdx}`}
                    group="chart-setup-faq"
                    className="fvg-faq-card"
                    question={t(faq.question)}
                  >
                    <p>{t(faq.answer)}</p>
                  </LessonFaq>
                ))}
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
};

export const ChartSetupRelatedLinks: React.FC = () => {
  const { t, href } = useTranslation();
  const links = [
    { title: 'Previous: Forex, Futures & CFDs — Why the Same Chart Differs', path: '/learn/forex-futures-cfd-chart-differences/' },
    { title: 'Next: What Is a Swing? The Atom of Structure', path: '/learn/what-is-a-swing-the-atom-of-structure/' },
    { title: 'Study Time & Session Liquidity: The Global Clock', path: '/learn/time-and-session-liquidity-the-global-clock/' },
    { title: 'Study 09:30 AM Opening Range Theory', path: '/learn/0930-am-opening-range-theory/' },
  ];
  return (
    <nav className="rr-related-reading" aria-label={t('Continue Studying Chart Setup')}>
      <h2>{t('Continue Studying Chart Setup')}</h2>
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
