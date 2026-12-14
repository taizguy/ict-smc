import React from 'react';
import {
  Activity,
  ArrowUpRight,
  BookOpen,
  Clock,
  Compass,
  Globe,
  Layers,
  PlayCircle,
  Ruler,
  ShieldAlert,
  Sliders,
} from 'lucide-react';
import {
  asianLondonDocument,
  type AsianLondonBlock,
} from '../data/chapters/asianLondonLesson';
import { useTranslation } from '../i18n/TranslationProvider';
import { LessonFaq } from './LessonFaq';
import {
  AsianLondonCalculator,
  AsianLondonChecklist,
  AsianLondonHeroDiagram,
  AsianLondonJudasVsBreakoutDiagram,
  AsianLondonRangesDiagram,
  AsianLondonSdLadderDiagram,
  AsianLondonSequenceSimulator,
} from './AsianLondonVisual';
import { AsianLondonScene } from './AsianLondonScene';

import { renderLessonRichText, linkClassForUrl } from '../utils/lessonRichText';
const ICONS: Record<
  string,
  React.ComponentType<{ size?: number; 'aria-hidden'?: boolean | 'true' | 'false' }>
> = {
  clock: Clock,
  layers: Layers,
  sliders: Sliders,
  compass: Compass,
  ruler: Ruler,
  'play-circle': PlayCircle,
  activity: Activity,
  globe: Globe,
  'shield-alert': ShieldAlert,
};

const CONTEXT_LINKS: Array<[string[], string]> = [
  [['America/New_York', 'New York time', 'نیویارک ٹائم'], '/learn/time-and-session-liquidity-the-global-clock/'],
  [['London Open Killzone', 'London Killzone', 'لندن اوپن کل زون'], '/learn/kill-zones-explained/'],
  [['Market Structure Shift (MSS)', 'Market Structure Shift', 'مارکیٹ اسٹرکچر شفٹ (MSS)'], '/learn/market-structure-shift-mss-verified-directional-shift/'],
  [['Fair Value Gap', 'فیئر ویلیو گیپ'], '/learn/fair-value-gaps-fvg-and-consequent-encroachment/'],
  [['Buy-Side Liquidity', 'Sell-Side Liquidity', 'بائی سائیڈ لیکویڈیٹی'], '/learn/buyside-sellside-liquidity/'],
  [['Judas Swing', 'جوڈاس سوئنگ'], '/learn/ict-liquidity-turtle-soup-rejection-blocks/'],
  [['New York Open', 'نیویارک اوپن'], '/learn/ict-lunch-afternoon-session-models/'],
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

export const AsianLondonContent: React.FC<{ staticOnly?: boolean }> = ({
  staticOnly = false,
}) => {
  const { t, href } = useTranslation();
  const usedUrls = new Set<string>();
  const usedHighlights = new Set<string>();

  const renderBlock = (b: AsianLondonBlock, idx: number) => {
    if (b.type === 'paragraph' && b.text) {
      return <p key={idx}>{renderRichText(t(b.text), href, usedUrls, usedHighlights)}</p>;
    }
    if (b.type === 'callout' && b.text) {
      return (
        <div key={idx} className="al-callout">
          {t(b.text)}
        </div>
      );
    }
    if (b.type === 'list' && b.items) {
      return (
        <ul key={idx} className="al-list">
          {b.items.map((item) => (
            <li key={item}>{renderRichText(t(item), href, usedUrls, usedHighlights)}</li>
          ))}
        </ul>
      );
    }
    if (b.type === 'table' && b.rows) {
      const [head, ...body] = b.rows;
      return (
        <div key={idx} className="fvg-table-scroll al-table-wrap">
          <table className="al-table">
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
    <div className="fvg-document al-document">
      <details className="al-toc">
        <summary>
          <BookOpen size={16} aria-hidden="true" />
          <span>{t('Chapter 39 Contents — 9 Sections')}</span>
        </summary>
        <ol className="al-toc-list">
          {asianLondonDocument.sections.map((s, i) => (
            <li key={s.number}>
              <a className="rr-inline-link" href={`#${s.number === 9 ? 'asian-london-faq' : `rr-section-${i}`}`}>
                {s.number}. {t(s.title)}
              </a>
            </li>
          ))}
        </ol>
      </details>

      {asianLondonDocument.sections.map((sec, i) => {
        const Icon = ICONS[sec.icon] || Layers;
        const anchorId = sec.number === 9 ? 'asian-london-faq' : `rr-section-${i}`;
        return (
          <section className="rr-text-section fvg-document-section" key={sec.number} id={anchorId}>
            <h2 className="al-sec-head">
              <span className="al-sec-icon">
                <Icon size={17} aria-hidden="true" />
              </span>
              <span>
                {sec.number}. {t(sec.title)}
              </span>
            </h2>
            {sec.blocks.map((b, bi) => renderBlock(b, bi))}
            {sec.number === 1 && <AsianLondonHeroDiagram />}
            {sec.number === 2 && <AsianLondonRangesDiagram />}
            {sec.number === 4 && (
              <>
                <AsianLondonScene staticOnly={staticOnly} />
                <AsianLondonJudasVsBreakoutDiagram />
              </>
            )}
            {sec.number === 5 && <AsianLondonSdLadderDiagram />}
            {sec.number === 6 && <AsianLondonSequenceSimulator staticOnly={staticOnly} />}
            {sec.number === 7 && <AsianLondonCalculator staticOnly={staticOnly} />}
            {sec.number === 9 && (
              <>
                <AsianLondonChecklist staticOnly={staticOnly} />
                <div className="fvg-faq">
                  {asianLondonDocument.faqs.map((faq, fIdx) => (
                    <LessonFaq
                      key={faq.question}
                      id={`asian-london-faq-${fIdx}`}
                      group="asian-london-faq"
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

export const AsianLondonRelatedLinks: React.FC = () => {
  const { t, href } = useTranslation();
  const links = [
    {
      title: 'Time & Session Liquidity: The Global Clock',
      path: '/learn/time-and-session-liquidity-the-global-clock/',
    },
    {
      title: 'ICT Kill Zones Explained: London & New York Windows',
      path: '/learn/kill-zones-explained/',
    },
    {
      title: 'ICT Lunch & Afternoon Session Models',
      path: '/learn/ict-lunch-afternoon-session-models/',
    },
    {
      title: 'Market Structure Shift (MSS): Verified Directional Shift',
      path: '/learn/market-structure-shift-mss-verified-directional-shift/',
    },
    {
      title: 'Fair Value Gaps (FVG) & Consequent Encroachment',
      path: '/learn/fair-value-gaps-fvg-and-consequent-encroachment/',
    },
    {
      title: 'Buy-Side & Sell-Side Liquidity Pools',
      path: '/learn/buyside-sellside-liquidity/',
    },
    {
      title: 'ICT Liquidity Sweeps, Turtle Soup & Rejection Blocks',
      path: '/learn/ict-liquidity-turtle-soup-rejection-blocks/',
    },
  ];

  return (
    <nav className="rr-related-reading" aria-label={t('Continue Studying Session Liquidity')}>
      <h2>{t('Continue Studying Session Liquidity')}</h2>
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
