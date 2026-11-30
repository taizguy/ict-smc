import React from 'react';
import {
  Activity,
  ArrowUpRight,
  BarChart2,
  BookOpen,
  CheckSquare,
  Clock,
  Compass,
  HelpCircle,
  Layers,
  PlayCircle,
  Sliders,
  TrendingUp,
} from 'lucide-react';
import {
  tradingSessionsDocument,
  type TradingSessionsBlock,
} from '../data/chapters/tradingSessionsLesson';
import { useTranslation } from '../i18n/TranslationProvider';
import { LessonFaq } from './LessonFaq';
import {
  TradingSessionsCalculator,
  TradingSessionsChecklist,
  TradingSessionsDstDiagram,
  TradingSessionsFeedsDiagram,
  TradingSessionsHeroDiagram,
  TradingSessionsMacroDiagram,
  TradingSessionsSequence,
} from './TradingSessionsVisual';
import { TradingSessionsScene } from './TradingSessionsScene';

const ICONS: Record<string, React.ComponentType<{ size?: number; 'aria-hidden'?: boolean | 'true' | 'false' }>> = {
  clock: Clock,
  compass: Compass,
  layers: Layers,
  activity: Activity,
  'trending-up': TrendingUp,
  'bar-chart': BarChart2,
  'play-circle': PlayCircle,
  sliders: Sliders,
  'check-square': CheckSquare,
  'help-circle': HelpCircle,
};

const CONTEXT_LINKS: Array<[string[], string]> = [
  [['Chart Setup in New York Time'], '/learn/chart-setup-new-york-time/'],
  [['Killzones Explained'], '/learn/kill-zones-explained/'],
  [['Asian Range & London Open'], '/learn/asian-range-london-open/'],
  [['Lunch and Afternoon Session Models'], '/learn/ict-lunch-afternoon-session-models/'],
  [['Opening Gap Matrices'], '/learn/opening-gap-matrices-ndog-nwog-csod/'],
  [['Silver Bullet model'], '/learn/silver-bullet-model/'],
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

export const TradingSessionsContent: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t, href, locale } = useTranslation();

  const renderBlock = (b: TradingSessionsBlock, idx: number) => {
    if (b.type === 'paragraph' && b.text) {
      return <p key={idx}>{locale === 'en' ? renderRichText(t(b.text), href) : t(b.text)}</p>;
    }
    if (b.type === 'callout' && b.text) {
      return <div key={idx} className="sess-callout">{t(b.text)}</div>;
    }
    if (b.type === 'list' && b.items) {
      return (
        <ul key={idx} className="sess-list">
          {b.items.map((item) => <li key={item}>{t(item)}</li>)}
        </ul>
      );
    }
    if (b.type === 'table' && b.rows) {
      const [head, ...body] = b.rows;
      return (
        <div key={idx} className="sess-table-wrap">
          <table className="sess-table">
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
    <div className="fvg-document sess-document">
      <details className="sess-toc">
        <summary>
          <BookOpen size={16} aria-hidden="true" />
          <span>{t('Chapter 37 Contents — 9 Sections')}</span>
        </summary>
        <ol className="sess-toc-list">
          {tradingSessionsDocument.sections.map((s, i) => (
            <li key={s.number}>
              <a href={`#${s.number === 9 ? 'trading-sessions-faq' : `rr-section-${i}`}`}>
                {s.number}. {t(s.title)}
              </a>
            </li>
          ))}
        </ol>
      </details>

      {tradingSessionsDocument.sections.map((sec, i) => {
        const Icon = ICONS[sec.icon] || Clock;
        const anchorId = sec.number === 9 ? 'trading-sessions-faq' : `rr-section-${i}`;
        return (
          <section className="rr-text-section fvg-document-section" key={sec.number} id={anchorId}>
            <h2 className="sess-sec-head">
              <span className="sess-sec-icon"><Icon size={17} aria-hidden="true" /></span>
              <span>{sec.number}. {t(sec.title)}</span>
            </h2>
            {sec.blocks.map((b, bi) => renderBlock(b, bi))}
            {sec.number === 1 && <TradingSessionsHeroDiagram />}
            {sec.number === 2 && <TradingSessionsDstDiagram />}
            {sec.number === 3 && <TradingSessionsMacroDiagram />}
            {sec.number === 6 && <TradingSessionsFeedsDiagram />}
            {sec.number === 7 && (
              <>
                <TradingSessionsScene staticOnly={staticOnly} />
                <TradingSessionsSequence staticOnly={staticOnly} />
                <TradingSessionsCalculator staticOnly={staticOnly} />
              </>
            )}
            {sec.number === 9 && (
              <>
                <TradingSessionsChecklist staticOnly={staticOnly} />
                <div className="fvg-faq">
                  {tradingSessionsDocument.faqs.map((faq, fIdx) => (
                    <LessonFaq
                      key={faq.question}
                      id={`trading-sessions-faq-${fIdx}`}
                      group="trading-sessions-faq"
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

export const TradingSessionsRelatedLinks: React.FC = () => {
  const { t, href } = useTranslation();
  const links = [
    {
      title: 'Review Chart Setup in New York Time (America/New_York)',
      path: '/learn/chart-setup-new-york-time/',
    },
    {
      title: 'Next: Killzones Explained (Asian, London & New York Windows)',
      path: '/learn/kill-zones-explained/',
    },
    {
      title: 'Study Asian Range & London Open Liquidity Transitions',
      path: '/learn/asian-range-london-open/',
    },
    {
      title: 'Explore Lunch and Afternoon Session Models',
      path: '/learn/ict-lunch-afternoon-session-models/',
    },
    {
      title: 'Study Opening Gap Matrices (NDOG, NWOG & CSOD)',
      path: '/learn/opening-gap-matrices-ndog-nwog-csod/',
    },
    {
      title: 'Apply Time Windows in the Silver Bullet Model',
      path: '/learn/silver-bullet-model/',
    },
  ];
  return (
    <nav className="rr-related-reading" aria-label={t('Continue Studying Trading Sessions & Time Windows')}>
      <h2>{t('Continue Studying Trading Sessions & Time Windows')}</h2>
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
