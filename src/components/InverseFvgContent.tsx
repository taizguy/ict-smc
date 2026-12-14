import React from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  BookOpen,
  CheckSquare,
  Compass,
  GitCompare,
  Layers,
  PlayCircle,
  Repeat,
  ShieldCheck,
  Sliders,
} from 'lucide-react';
import { inverseFvgDocument, type InverseFvgBlock } from '../data/chapters/inverseFvgLesson';
import { useTranslation } from '../i18n/TranslationProvider';
import { LessonFaq } from './LessonFaq';
import {
  InverseFvgCalculator,
  InverseFvgConfirmDiagram,
  InverseFvgConfluenceBadge,
  InverseFvgContextDiagram,
  InverseFvgFailureAndChecklist,
  InverseFvgFlipDiagram,
  InverseFvgHeroDiagram,
  InverseFvgSequenceSimulator,
} from './InverseFvgVisual';
import { InverseFvgScene } from './InverseFvgScene';

import { renderLessonRichText, linkClassForUrl } from '../utils/lessonRichText';
const ICONS: Record<string, React.ComponentType<{ size?: number; 'aria-hidden'?: boolean | 'true' | 'false' }>> = {
  layers: Layers,
  repeat: Repeat,
  'shield-check': ShieldCheck,
  'play-circle': PlayCircle,
  compass: Compass,
  sliders: Sliders,
  'alert-triangle': AlertTriangle,
  'git-compare': GitCompare,
  'check-square': CheckSquare,
};

const CONTEXT_LINKS: Array<[string[], string]> = [
  [['Fair Value Gap', 'normal FVG'], '/learn/fair-value-gaps-fvg-and-consequent-encroachment/'],
  [['imbalance', 'Imbalance'], '/learn/imbalance-and-rebalancing/'],
  [['order block', 'Order Block'], '/learn/order-blocks-ob-and-mitigation/'],
  [['Breaker Block', 'breaker'], '/learn/breaker-blocks-trading-failed-order-blocks/'],
  [['Market Structure Shift', 'structure break'], '/learn/market-structure-shift-mss-verified-directional-shift/'],
  [['PD array', 'PD Array'], '/learn/pd-arrays-compared/'],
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

export const InverseFvgContent: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t, href, locale } = useTranslation();
  const usedUrls = new Set<string>();
  const usedHighlights = new Set<string>();

  const renderBlock = (b: InverseFvgBlock, idx: number) => {
    if (b.type === 'paragraph' && b.text) {
      return <p key={idx}>{renderRichText(t(b.text), href, usedUrls, usedHighlights)}</p>;
    }
    if (b.type === 'callout' && b.text) {
      return <div key={idx} className="ifvg-callout">{t(b.text)}</div>;
    }
    if (b.type === 'list' && b.items) {
      return (
        <ul key={idx} className="ifvg-list">
          {b.items.map((item) => <li key={item}>{t(item)}</li>)}
        </ul>
      );
    }
    if (b.type === 'table' && b.rows) {
      const [head, ...body] = b.rows;
      return (
        <div key={idx} className="fvg-table-scroll ifvg-table-wrap">
          <table className="ifvg-table">
            <thead>
              <tr>{head.map((c) => <th key={c}>{t(c)}</th>)}</tr>
            </thead>
            <tbody>
              {body.map((r, ri) => (
                <tr key={ri}>{r.map((c, ci) => <td key={ci}>{t(c)}</td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="fvg-document ifvg-document">
      <details className="ifvg-toc">
        <summary>
          <BookOpen size={16} aria-hidden="true" />
          <span>{t('Chapter 28 Contents — 9 Sections')}</span>
        </summary>
        <ol className="ifvg-toc-list">
          {inverseFvgDocument.sections.map((s, i) => (
            <li key={s.number}>
              <a className="rr-inline-link" href={`#${s.number === 9 ? 'ifvg-faq' : `rr-section-${i}`}`}>
                {s.number}. {t(s.title)}
              </a>
            </li>
          ))}
        </ol>
      </details>

      {inverseFvgDocument.sections.map((sec, i) => {
        const Icon = ICONS[sec.icon] || Layers;
        const anchorId = sec.number === 9 ? 'ifvg-faq' : `rr-section-${i}`;
        return (
          <section className="rr-text-section fvg-document-section" key={sec.number} id={anchorId}>
            <h2 className="ifvg-sec-head">
              <span className="ifvg-sec-icon"><Icon size={17} aria-hidden="true" /></span>
              <span>{sec.number}. {t(sec.title)}</span>
            </h2>
            {sec.blocks.map((b, bi) => renderBlock(b, bi))}
            {sec.number === 1 && <InverseFvgHeroDiagram />}
            {sec.number === 2 && <InverseFvgFlipDiagram staticOnly={staticOnly} />}
            {sec.number === 3 && <InverseFvgConfirmDiagram />}
            {sec.number === 4 && (
              <>
                <InverseFvgSequenceSimulator staticOnly={staticOnly} />
                <InverseFvgScene staticOnly={staticOnly} />
              </>
            )}
            {sec.number === 5 && (
              <>
                <InverseFvgContextDiagram />
                <InverseFvgConfluenceBadge />
              </>
            )}
            {sec.number === 6 && <InverseFvgCalculator staticOnly={staticOnly} />}
            {sec.number === 9 && (
              <>
                <InverseFvgFailureAndChecklist staticOnly={staticOnly} />
                <div className="fvg-faq">
                  {inverseFvgDocument.faqs.map((faq, fIdx) => (
                    <LessonFaq
                      key={faq.question}
                      id={`ifvg-faq-${fIdx}`}
                      group="ifvg-faq"
                      className="fvg-faq-card"
                      question={t(faq.question)}
                    >
                      <p>{t(faq.answer)}</p>
                    </LessonFaq>
                  ))}
                </div>
              </>
            )}
          </section>
        );
      })}
    </div>
  );
};

export const InverseFvgRelatedLinks: React.FC = () => {
  const { t, href } = useTranslation();
  const links = [
    { title: 'Previous: Fair Value Gaps (FVG) & Consequent Encroachment', path: '/learn/fair-value-gaps-fvg-and-consequent-encroachment/' },
    { title: 'Study: Imbalance and Rebalancing in Price Delivery', path: '/learn/imbalance-and-rebalancing/' },
    { title: 'Next: Order Blocks (OB) & Mitigation', path: '/learn/order-blocks-ob-and-mitigation/' },
    { title: 'Compare: Breaker Blocks (Failed Order Blocks)', path: '/learn/breaker-blocks-trading-failed-order-blocks/' },
    { title: 'Reference: PD Arrays Compared Side by Side', path: '/learn/pd-arrays-compared/' },
    { title: 'Structure: Market Structure Shift (MSS)', path: '/learn/market-structure-shift-mss-verified-directional-shift/' },
    { title: 'Practice: Interactive Chart Replay Simulator', path: '/tools/simulator/' },
  ];
  return (
    <nav className="rr-related-reading" aria-label={t('Continue Studying Inverse Fair Value Gaps')}>
      <h2>{t('Continue Studying Inverse Fair Value Gaps')}</h2>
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
