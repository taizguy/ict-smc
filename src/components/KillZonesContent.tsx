import React from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  BookOpen,
  Clock,
  Compass,
  Crosshair,
  Globe,
  HelpCircle,
  Repeat,
  Sliders,
} from 'lucide-react';
import {
  killZonesDocument,
  type KillZonesBlock,
} from '../data/chapters/killZonesLesson';
import { useTranslation } from '../i18n/TranslationProvider';
import { LessonFaq } from './LessonFaq';
import {
  KillZonesAmdComicDiagram,
  KillZonesChecklist,
  KillZonesClassifierCalculator,
  KillZonesFxVsIndicesDiagram,
  KillZonesHeroRibbon,
  KillZonesSequenceSimulator,
  KillZonesSilverBulletDiagram,
} from './KillZonesVisual';
import { KillZonesScene } from './KillZonesScene';

import { renderLessonRichText, linkClassForUrl } from '../utils/lessonRichText';
const ICONS: Record<
  string,
  React.ComponentType<{ size?: number; 'aria-hidden'?: boolean | 'true' | 'false' }>
> = {
  clock: Clock,
  globe: Globe,
  crosshair: Crosshair,
  activity: Activity,
  repeat: Repeat,
  compass: Compass,
  sliders: Sliders,
  'alert-triangle': AlertTriangle,
  'help-circle': HelpCircle,
};

const CONTEXT_LINKS: Array<[string[], string]> = [
  [['Time & Session Liquidity', 'وقت اور سیشن لیکویڈیٹی'], '/learn/time-and-session-liquidity-the-global-clock/'],
  [['Asian Range', 'ایشیائی رینج'], '/learn/asian-range-london-open/'],
  [['Afternoon or Lunch Session', 'دوپہر یا لنچ سیشن'], '/learn/ict-lunch-afternoon-session-models/'],
  [['9:30 AM Opening Range', '9:30 AM اوپننگ رینج'], '/learn/0930-am-opening-range-theory/'],
  [['ICT Silver Bullet Model', 'ICT سلور بلٹ ماڈل'], '/learn/silver-bullet-model/'],
  [['Market Structure Shift', 'مارکیٹ اسٹرکچر شفٹ'], '/learn/market-structure-shift-mss-verified-directional-shift/'],
  [['Fair Value Gap', 'فیئر ویلیو گیپ'], '/learn/fair-value-gaps-fvg-and-consequent-encroachment/'],
  [['ICT 2022 YouTube Model', 'ICT 2022 یوٹیوب ماڈل'], '/learn/ict-charter-model-13-2022-youtube-model/'],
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

export const KillZonesContent: React.FC<{ staticOnly?: boolean }> = ({
  staticOnly = false,
}) => {
  const { t, href } = useTranslation();
  const usedUrls = new Set<string>();
  const usedHighlights = new Set<string>();

  const renderBlock = (b: KillZonesBlock, idx: number) => {
    if (b.type === 'paragraph' && b.text) {
      return <p key={idx}>{renderRichText(t(b.text), href, usedUrls, usedHighlights)}</p>;
    }
    if (b.type === 'callout' && b.text) {
      return (
        <div key={idx} className="kz-callout">
          {t(b.text)}
        </div>
      );
    }
    if (b.type === 'list' && b.items) {
      return (
        <ul key={idx} className="kz-list">
          {b.items.map((item) => (
            <li key={item}>{t(item)}</li>
          ))}
        </ul>
      );
    }
    if (b.type === 'table' && b.rows) {
      const [head, ...body] = b.rows;
      return (
        <div key={idx} className="fvg-table-scroll kz-table-wrap">
          <table className="kz-table">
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
    <div className="fvg-document kz-document">
      <details className="kz-toc">
        <summary>
          <BookOpen size={16} aria-hidden="true" />
          <span>{t('Chapter 38 Contents — 9 Sections')}</span>
        </summary>
        <ol className="kz-toc-list">
          {killZonesDocument.sections.map((s, i) => (
            <li key={s.number}>
              <a className="rr-inline-link" href={`#${s.number === 9 ? 'kill-zones-faq' : `rr-section-${i}`}`}>
                {s.number}. {t(s.title)}
              </a>
            </li>
          ))}
        </ol>
      </details>

      {killZonesDocument.sections.map((sec, i) => {
        const Icon = ICONS[sec.icon] || Clock;
        const anchorId = sec.number === 9 ? 'kill-zones-faq' : `rr-section-${i}`;
        return (
          <section className="rr-text-section fvg-document-section" key={sec.number} id={anchorId}>
            <h2 className="kz-sec-head">
              <span className="kz-sec-icon">
                <Icon size={17} aria-hidden="true" />
              </span>
              <span>
                {sec.number}. {t(sec.title)}
              </span>
            </h2>
            {sec.blocks.map((b, bi) => renderBlock(b, bi))}
            {sec.number === 1 && <KillZonesHeroRibbon />}
            {sec.number === 3 && <KillZonesSilverBulletDiagram />}
            {sec.number === 4 && <KillZonesFxVsIndicesDiagram />}
            {sec.number === 5 && (
              <>
                <KillZonesScene staticOnly={staticOnly} />
                <KillZonesAmdComicDiagram />
              </>
            )}
            {sec.number === 6 && <KillZonesSequenceSimulator staticOnly={staticOnly} />}
            {sec.number === 7 && <KillZonesClassifierCalculator staticOnly={staticOnly} />}
            {sec.number === 9 && (
              <>
                <KillZonesChecklist staticOnly={staticOnly} />
                <div className="fvg-faq">
                  {killZonesDocument.faqs.map((faq, fIdx) => (
                    <LessonFaq
                      key={faq.question}
                      id={`kill-zones-faq-${fIdx}`}
                      group="kill-zones-faq"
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

export const KillZonesRelatedLinks: React.FC = () => {
  const { t, href } = useTranslation();
  const links = [
    {
      title: 'Time & Session Liquidity: The Global Clock',
      path: '/learn/time-and-session-liquidity-the-global-clock/',
    },
    {
      title: 'Asian Range & London Open Liquidity',
      path: '/learn/asian-range-london-open/',
    },
    {
      title: '09:30 AM Opening Range Theory',
      path: '/learn/0930-am-opening-range-theory/',
    },
    {
      title: 'ICT Silver Bullet Model (1-Hour Windows)',
      path: '/learn/silver-bullet-model/',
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
      title: 'ICT 2022 YouTube Model (Charter Model 13)',
      path: '/learn/ict-charter-model-13-2022-youtube-model/',
    },
  ];

  return (
    <nav className="rr-related-reading" aria-label={t('Continue Studying Time & Kill Zones')}>
      <h2>{t('Continue Studying Time & Kill Zones')}</h2>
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
