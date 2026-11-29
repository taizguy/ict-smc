import React from 'react';
import {
  Activity,
  ArrowUpRight,
  BarChart2,
  BookOpen,
  CheckSquare,
  Compass,
  HelpCircle,
  Layers,
  PlayCircle,
  Sliders,
  TrendingUp,
} from 'lucide-react';
import {
  imbalanceRebalancingDocument,
  type ImbalanceRebalancingBlock,
} from '../data/chapters/imbalanceRebalancingLesson';
import { useTranslation } from '../i18n/TranslationProvider';
import { LessonFaq } from './LessonFaq';
import {
  ImbalanceRebalancingAnimatedSequence,
  ImbalanceRebalancingBisiSibiDiagram,
  ImbalanceRebalancingBprDiagram,
  ImbalanceRebalancingCalculator,
  ImbalanceRebalancingChecklist,
  ImbalanceRebalancingHeroDiagram,
  ImbalanceRebalancingTaxonomyDiagram,
} from './ImbalanceRebalancingVisual';
import { ImbalanceRebalancingScene } from './ImbalanceRebalancingScene';

const ICONS: Record<string, React.ComponentType<{ size?: number; 'aria-hidden'?: boolean | 'true' | 'false' }>> = {
  layers: Layers,
  'bar-chart': BarChart2,
  compass: Compass,
  sliders: Sliders,
  'play-circle': PlayCircle,
  activity: Activity,
  'trending-up': TrendingUp,
  'check-square': CheckSquare,
  'help-circle': HelpCircle,
};

const CONTEXT_LINKS: Array<[string[], string]> = [
  [['Fair Value Gap', 'Fair Value Gaps', 'FVG', 'فیئر ویلیو گیپ'], '/learn/fair-value-gaps-fvg-and-consequent-encroachment/'],
  [['volume imbalance', 'liquidity void', 'والیوم امبیلنس', 'لیکویڈیٹی ووئڈ'], '/learn/volume-imbalance-liquidity-void/'],
  [['Inverse FVG', 'IFVG', 'انورس FVG'], '/learn/inverse-fair-value-gaps-ifvg-role-reversal-imbalances/'],
  [['displacement', 'ڈسپلیسمنٹ'], '/learn/why-candles-form-and-how-displacement-arises/'],
  [['order book', 'آرڈر بک'], '/learn/the-order-book-in-depth/'],
  [['PD arrays', 'PD array', 'PD ایرے'], '/learn/pd-arrays-compared/'],
];

function renderRichText(text: string, href: (p: string) => string) {
  for (const [terms, url] of CONTEXT_LINKS) {
    for (const term of terms) {
      const idx = text.indexOf(term);
      if (idx >= 0 && idx < text.length - term.length) {
        const before = text.slice(0, idx);
        const after = text.slice(idx + term.length);
        // Avoid splitting mid-word in English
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

export const ImbalanceRebalancingContent: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t, href } = useTranslation();

  const renderBlock = (b: ImbalanceRebalancingBlock, idx: number) => {
    if (b.type === 'paragraph' && b.text) {
      return <p key={idx}>{renderRichText(t(b.text), href)}</p>;
    }
    if (b.type === 'callout' && b.text) {
      return <div key={idx} className="ir-callout">{t(b.text)}</div>;
    }
    if (b.type === 'list' && b.items) {
      return (
        <ul key={idx} className="ir-list">
          {b.items.map((item) => <li key={item}>{t(item)}</li>)}
        </ul>
      );
    }
    if (b.type === 'table' && b.rows) {
      const [head, ...body] = b.rows;
      return (
        <div key={idx} className="ir-table-wrap">
          <table className="ir-table">
            <thead>
              <tr>{head.map((c) => <th key={c}>{t(c)}</th>)}</tr>
            </thead>
            <tbody>
              {body.map((r, ri) => (
                <tr key={ri}>
                  {r.map((c, ci) => (
                    <td key={ci} className={/^\d/.test(c.trim()) ? 'mono' : undefined}>
                      {t(c)}
                    </td>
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
    <div className="fvg-document ir-document">
      <details className="ir-toc">
        <summary>
          <BookOpen size={16} aria-hidden="true" />
          <span>{t('Chapter 25 Contents — 9 Sections')}</span>
        </summary>
        <ol className="ir-toc-list">
          {imbalanceRebalancingDocument.sections.map((s, i) => (
            <li key={s.number}>
              <a href={`#${s.number === 9 ? 'imbalance-rebalancing-faq' : `rr-section-${i}`}`}>
                {s.number}. {t(s.title)}
              </a>
            </li>
          ))}
        </ol>
      </details>

      {imbalanceRebalancingDocument.sections.map((sec, i) => {
        const Icon = ICONS[sec.icon] || Layers;
        const anchorId = sec.number === 9 ? 'imbalance-rebalancing-faq' : `rr-section-${i}`;
        return (
          <section className="rr-text-section fvg-document-section" key={sec.number} id={anchorId}>
            <h2 className="ir-sec-head">
              <span className="ir-sec-icon"><Icon size={17} aria-hidden="true" /></span>
              <span>{sec.number}. {t(sec.title)}</span>
            </h2>
            {sec.blocks.map((b, bi) => renderBlock(b, bi))}
            {sec.number === 1 && <ImbalanceRebalancingHeroDiagram />}
            {sec.number === 2 && <ImbalanceRebalancingBisiSibiDiagram />}
            {sec.number === 5 && (
              <>
                <ImbalanceRebalancingScene staticOnly={staticOnly} />
                <ImbalanceRebalancingAnimatedSequence staticOnly={staticOnly} />
              </>
            )}
            {sec.number === 6 && <ImbalanceRebalancingBprDiagram />}
            {sec.number === 7 && <ImbalanceRebalancingCalculator staticOnly={staticOnly} />}
            {sec.number === 8 && <ImbalanceRebalancingTaxonomyDiagram />}
            {sec.number === 9 && (
              <>
                <ImbalanceRebalancingChecklist staticOnly={staticOnly} />
                <div className="fvg-faq">
                  {imbalanceRebalancingDocument.faqs.map((faq, fIdx) => (
                    <LessonFaq
                      key={faq.question}
                      id={`imbalance-rebalancing-faq-${fIdx}`}
                      group="imbalance-rebalancing-faq"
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

export const ImbalanceRebalancingRelatedLinks: React.FC = () => {
  const { t, href } = useTranslation();
  const links = [
    {
      title: 'Next: Fair Value Gaps (FVG): Formation, CE and Examples',
      path: '/learn/fair-value-gaps-fvg-and-consequent-encroachment/',
    },
    {
      title: 'Study Volume Imbalances, Gaps and Liquidity Voids',
      path: '/learn/volume-imbalance-liquidity-void/',
    },
    {
      title: 'Study Inverse Fair Value Gaps (IFVG) & Role Reversal',
      path: '/learn/inverse-fair-value-gaps-ifvg-role-reversal-imbalances/',
    },
    {
      title: 'Compare All PD Arrays: FVGs, Order Blocks & Breakers',
      path: '/learn/pd-arrays-compared/',
    },
    {
      title: 'Review Displacement Candles: How Fast Moves Arise',
      path: '/learn/why-candles-form-and-how-displacement-arises/',
    },
    {
      title: 'Review Order Book Depth & Resting Liquidity',
      path: '/learn/the-order-book-in-depth/',
    },
  ];
  return (
    <nav className="rr-related-reading" aria-label={t('Continue Studying Price Imbalance & Rebalancing')}>
      <h2>{t('Continue Studying Price Imbalance & Rebalancing')}</h2>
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
