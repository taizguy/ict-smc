import React from 'react';
import {
  ArrowUpRight,
  BarChart2,
  BookOpen,
  Compass,
  GitMerge,
  HelpCircle,
  Layers,
  PlayCircle,
  Repeat,
  ShieldAlert,
  Sliders,
} from 'lucide-react';
import {
  pdArraysComparedDocument,
  type PdArraysComparedBlock,
} from '../data/chapters/pdArraysComparedLesson';
import { useTranslation } from '../i18n/TranslationProvider';
import { LessonFaq } from './LessonFaq';
import {
  PdArraysComparedCalculator,
  PdArraysComparedChecklist,
  PdArraysComparedEvolutionDiagram,
  PdArraysComparedHeroDiagram,
  PdArraysComparedMatrixDiagram,
  PdArraysComparedOverlapDiagram,
  PdArraysComparedSequenceSimulator,
} from './PdArraysComparedVisual';
import { PdArraysComparedScene } from './PdArraysComparedScene';

import { renderLessonRichText, linkClassForUrl } from '../utils/lessonRichText';
const ICONS: Record<
  string,
  React.ComponentType<{ size?: number; 'aria-hidden'?: boolean | 'true' | 'false' }>
> = {
  layers: Layers,
  'bar-chart': BarChart2,
  compass: Compass,
  repeat: Repeat,
  'git-merge': GitMerge,
  'play-circle': PlayCircle,
  sliders: Sliders,
  'shield-alert': ShieldAlert,
  'help-circle': HelpCircle,
};

const CONTEXT_LINKS: Array<[string[], string]> = [
  [['Fair Value Gaps (FVGs)', 'Fair Value Gap', 'فیئر ویلیو گیپ'], '/learn/fair-value-gaps-fvg-and-consequent-encroachment/'],
  [['Inverse Fair Value Gaps (IFVGs)', 'Inverse FVG', 'IFVG', 'انورس فیئر ویلیو گیپ'], '/learn/inverse-fair-value-gaps-ifvg-role-reversal-imbalances/'],
  [['Order Blocks (OBs)', 'Order Block', 'آرڈر بلاک'], '/learn/order-blocks-ob-and-mitigation/'],
  [['Breaker Blocks', 'Breaker Block', 'بریکر بلاک'], '/learn/breaker-blocks-trading-failed-order-blocks/'],
  [['PD Array', 'PD arrays', 'PD ایرے'], '/learn/ict-pd-array-selection-price-delivery-continuum/'],
  [['dealing range', 'Premium and Discount', 'ڈیلنگ رینج'], '/learn/dealing-range-marking/'],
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

export const PdArraysComparedContent: React.FC<{ staticOnly?: boolean }> = ({
  staticOnly = false,
}) => {
  const { t, href } = useTranslation();
  const usedUrls = new Set<string>();
  const usedHighlights = new Set<string>();

  const renderBlock = (b: PdArraysComparedBlock, idx: number) => {
    if (b.type === 'paragraph' && b.text) {
      return <p key={idx}>{renderRichText(t(b.text), href, usedUrls, usedHighlights)}</p>;
    }
    if (b.type === 'callout' && b.text) {
      return (
        <div key={idx} className="pac-callout">
          {t(b.text)}
        </div>
      );
    }
    if (b.type === 'list' && b.items) {
      return (
        <ul key={idx} className="pac-list">
          {b.items.map((item) => (
            <li key={item}>{t(item)}</li>
          ))}
        </ul>
      );
    }
    if (b.type === 'table' && b.rows) {
      const [head, ...body] = b.rows;
      return (
        <div key={idx} className="fvg-table-scroll pac-table-wrap">
          <table className="pac-table">
            <thead>
              <tr>
                {head.map((c) => (
                  <th key={c}>{t(c)}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {body.map((r, ri) => (
                <tr key={ri}>
                  {r.map((c, ci) => (
                    <td key={ci}>{t(c)}</td>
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
    <div className="fvg-document pac-document">
      <details className="pac-toc">
        <summary>
          <BookOpen size={16} aria-hidden="true" />
          <span>{t('Chapter 36 Contents — 9 Sections')}</span>
        </summary>
        <ol className="pac-toc-list">
          {pdArraysComparedDocument.sections.map((s, i) => (
            <li key={s.number}>
              <a className="rr-inline-link" href={`#${s.number === 9 ? 'pd-arrays-compared-faq' : `rr-section-${i}`}`}>
                {s.number}. {t(s.title)}
              </a>
            </li>
          ))}
        </ol>
      </details>

      {pdArraysComparedDocument.sections.map((sec, i) => {
        const Icon = ICONS[sec.icon] || Layers;
        const anchorId = sec.number === 9 ? 'pd-arrays-compared-faq' : `rr-section-${i}`;
        return (
          <section className="rr-text-section fvg-document-section" key={sec.number} id={anchorId}>
            <h2 className="pac-sec-head">
              <span className="pac-sec-icon">
                <Icon size={17} aria-hidden="true" />
              </span>
              <span>
                {sec.number}. {t(sec.title)}
              </span>
            </h2>
            {sec.blocks.map((b, bi) => renderBlock(b, bi))}
            {sec.number === 1 && <PdArraysComparedHeroDiagram />}
            {sec.number === 2 && <PdArraysComparedMatrixDiagram />}
            {sec.number === 4 && (
              <>
                <PdArraysComparedScene staticOnly={staticOnly} />
                <PdArraysComparedEvolutionDiagram />
              </>
            )}
            {sec.number === 5 && <PdArraysComparedOverlapDiagram />}
            {sec.number === 6 && <PdArraysComparedSequenceSimulator staticOnly={staticOnly} />}
            {sec.number === 7 && <PdArraysComparedCalculator staticOnly={staticOnly} />}
            {sec.number === 9 && (
              <>
                <PdArraysComparedChecklist staticOnly={staticOnly} />
                <div className="fvg-faq">
                  {pdArraysComparedDocument.faqs.map((faq, fIdx) => (
                    <LessonFaq
                      key={faq.question}
                      id={`pd-arrays-compared-faq-${fIdx}`}
                      group="pd-arrays-compared-faq"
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

export const PdArraysComparedRelatedLinks: React.FC = () => {
  const { t, href } = useTranslation();
  const links = [
    {
      title: 'Fair Value Gaps (FVG) & Consequent Encroachment',
      path: '/learn/fair-value-gaps-fvg-and-consequent-encroachment/',
    },
    {
      title: 'Inverse Fair Value Gaps (IFVG): Role-Reversal Imbalances',
      path: '/learn/inverse-fair-value-gaps-ifvg-role-reversal-imbalances/',
    },
    {
      title: 'Order Blocks (OB) & Mitigation Mechanics',
      path: '/learn/order-blocks-ob-and-mitigation/',
    },
    {
      title: 'Breaker Blocks: Trading Failed Order Blocks',
      path: '/learn/breaker-blocks-trading-failed-order-blocks/',
    },
    {
      title: 'ICT PD Array Selection & Price Delivery Continuum',
      path: '/learn/ict-pd-array-selection-price-delivery-continuum/',
    },
    {
      title: 'Dealing Ranges: Premium and Discount Arrays',
      path: '/learn/dealing-range-marking/',
    },
  ];

  return (
    <nav className="rr-related-reading" aria-label={t('Continue Studying PD Arrays')}>
      <h2>{t('Continue Studying PD Arrays')}</h2>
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
