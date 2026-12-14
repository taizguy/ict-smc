import React from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  BookOpen,
  Box,
  Clock,
  GitCompare,
  HelpCircle,
  Layers,
  Shield,
  Sliders,
  Table,
} from 'lucide-react';
import { volumeImbalanceDocument, type VolumeImbalanceBlock } from '../data/chapters/volumeImbalanceLesson';
import { useTranslation } from '../i18n/TranslationProvider';
import { LessonFaq } from './LessonFaq';
import {
  VolumeImbalanceCalculator,
  VolumeImbalanceChecklist,
  VolumeImbalanceHeroDiagram,
  VolumeImbalanceNwogDiagram,
  VolumeImbalanceSequence,
  VolumeImbalanceSuspensionDiagram,
  VolumeImbalanceTaxonomyDiagram,
} from './VolumeImbalanceVisual';
import { VolumeImbalanceScene } from './VolumeImbalanceScene';

import { renderLessonRichText, linkClassForUrl } from '../utils/lessonRichText';
const ICONS: Record<string, React.ComponentType<{ size?: number; 'aria-hidden'?: boolean | 'true' | 'false' }>> = {
  layers: Layers,
  'git-compare': GitCompare,
  table: Table,
  clock: Clock,
  box: Box,
  shield: Shield,
  sliders: Sliders,
  'alert-triangle': AlertTriangle,
  'help-circle': HelpCircle,
};

const CONTEXT_LINKS: Array<[string[], string]> = [
  [['rebalancing analysis', 'ری بیلنسنگ تجزیہ'], '/learn/imbalance-and-rebalancing/'],
  [['Fair Value Gap', 'فیئر ویلیو گیپ'], '/learn/fair-value-gaps-fvg-and-consequent-encroachment/'],
  [['Consequent Encroachment', 'کانسیکوئنٹ انکروچمنٹ'], '/learn/fair-value-gaps-fvg-and-consequent-encroachment/'],
  [['Inverse Fair Value Gap', 'انورس فیئر ویلیو گیپ'], '/learn/inverse-fair-value-gaps-ifvg-role-reversal-imbalances/'],
  [['PD array', 'PD اَرے'], '/learn/pd-arrays-compared/'],
  [['New York time', 'نیویارک وقت'], '/learn/chart-setup-new-york-time/'],
  [['liquidity', 'لیکویڈیٹی'], '/learn/liquidity-the-most-misunderstood-word-in-trading/'],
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

export const VolumeImbalanceContent: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t, href } = useTranslation();
  const usedUrls = new Set<string>();
  const usedHighlights = new Set<string>();

  const renderBlock = (b: VolumeImbalanceBlock, idx: number) => {
    if (b.type === 'paragraph' && b.text) {
      return <p key={idx}>{renderRichText(t(b.text), href, usedUrls, usedHighlights)}</p>;
    }
    if (b.type === 'callout' && b.text) {
      return <div key={idx} className="vi-callout">{t(b.text)}</div>;
    }
    if (b.type === 'list' && b.items) {
      return (
        <ul key={idx} className="vi-list">
          {b.items.map((item) => <li key={item}>{renderRichText(t(item), href, usedUrls, usedHighlights)}</li>)}
        </ul>
      );
    }
    if (b.type === 'table' && b.rows) {
      const [head, ...body] = b.rows;
      return (
        <div key={idx} className="fvg-table-scroll vi-table-wrap">
          <table className="vi-table">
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
    <div className="fvg-document vi-document">
      <details className="vi-toc">
        <summary>
          <BookOpen size={16} aria-hidden="true" />
          <span>{t('Chapter 27 Contents — 9 Sections')}</span>
        </summary>
        <ol className="vi-toc-list">
          {volumeImbalanceDocument.sections.map((s, i) => (
            <li key={s.number}>
              <a className="rr-inline-link" href={`#${s.number === 9 ? 'volume-imbalance-faq' : `rr-section-${i}`}`}>
                {s.number}. {t(s.title)}
              </a>
            </li>
          ))}
        </ol>
      </details>

      {volumeImbalanceDocument.sections.map((sec, i) => {
        const Icon = ICONS[sec.icon] || Layers;
        const anchorId = sec.number === 9 ? 'volume-imbalance-faq' : `rr-section-${i}`;
        return (
          <section className="rr-text-section fvg-document-section" key={sec.number} id={anchorId}>
            <h2 className="vi-sec-head">
              <span className="vi-sec-icon"><Icon size={17} aria-hidden="true" /></span>
              <span>{sec.number}. {t(sec.title)}</span>
            </h2>
            {sec.blocks.map((b, bi) => renderBlock(b, bi))}
            {sec.number === 1 && <VolumeImbalanceHeroDiagram />}
            {sec.number === 2 && <VolumeImbalanceSequence staticOnly={staticOnly} />}
            {sec.number === 3 && <VolumeImbalanceTaxonomyDiagram />}
            {sec.number === 4 && <VolumeImbalanceNwogDiagram />}
            {sec.number === 5 && <VolumeImbalanceScene staticOnly={staticOnly} />}
            {sec.number === 6 && <VolumeImbalanceSuspensionDiagram />}
            {sec.number === 7 && <VolumeImbalanceCalculator staticOnly={staticOnly} />}
            {sec.number === 9 && (
              <>
                <VolumeImbalanceChecklist staticOnly={staticOnly} />
                <div className="fvg-faq">
                  {volumeImbalanceDocument.faqs.map((faq, fIdx) => (
                    <LessonFaq
                      key={faq.question}
                      id={`volume-imbalance-faq-${fIdx}`}
                      group="volume-imbalance-faq"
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

export const VolumeImbalanceRelatedLinks: React.FC = () => {
  const { t, href } = useTranslation();
  const links = [
    { title: 'Imbalance and Rebalancing: Why Price Revisits', path: '/learn/imbalance-and-rebalancing/' },
    { title: 'Fair Value Gaps (FVG) & Consequent Encroachment', path: '/learn/fair-value-gaps-fvg-and-consequent-encroachment/' },
    { title: 'Inverse Fair Value Gaps: Role Reversal', path: '/learn/inverse-fair-value-gaps-ifvg-role-reversal-imbalances/' },
    { title: 'PD Arrays Compared: Hierarchy & Matrix', path: '/learn/pd-arrays-compared/' },
    { title: 'Chart Setup & New York Time Reference', path: '/learn/chart-setup-new-york-time/' },
    { title: 'Liquidity: Spreads, Depth & Slippage', path: '/learn/liquidity-the-most-misunderstood-word-in-trading/' },
  ];
  return (
    <nav className="rr-related-reading" aria-label={t('Continue Studying Imbalances & Gaps')}>
      <h2>{t('Continue Studying Imbalances & Gaps')}</h2>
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
