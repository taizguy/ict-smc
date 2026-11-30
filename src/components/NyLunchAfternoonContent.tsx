import React from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  BookOpen,
  CheckSquare,
  Clock,
  Compass,
  Crosshair,
  GitBranch,
  GitCompare,
  HelpCircle,
  Layers,
  ShieldAlert,
  Sliders,
  Target,
} from 'lucide-react';
import {
  nyLunchAfternoonDocument,
  nyLunchAfternoonPath,
  type NyLunchAfternoonBlock,
} from '../data/chapters/nyLunchAfternoonLesson';
import { useTranslation } from '../i18n/TranslationProvider';
import { LessonFaq } from './LessonFaq';
import {
  NyLunchAfternoonBranchesDiagram,
  NyLunchAfternoonCalculator,
  NyLunchAfternoonChecklist,
  NyLunchAfternoonHeroDiagram,
  NyLunchAfternoonObjectiveDiagram,
  NyLunchAfternoonPostTenDiagram,
  NyLunchAfternoonSequence,
} from './NyLunchAfternoonVisual';
import { NyLunchAfternoonScene } from './NyLunchAfternoonScene';

const ICONS: Record<
  string,
  React.ComponentType<{ size?: number; 'aria-hidden'?: boolean | 'true' | 'false' }>
> = {
  clock: Clock,
  crosshair: Crosshair,
  'git-branch': GitBranch,
  compass: Compass,
  'shield-alert': ShieldAlert,
  'check-square': CheckSquare,
  'book-open': BookOpen,
  layers: Layers,
  activity: Activity,
  'alert-triangle': AlertTriangle,
  target: Target,
  'git-compare': GitCompare,
  sliders: Sliders,
  'help-circle': HelpCircle,
};

const CONTEXT_LINKS: Array<[string[], string]> = [
  [['opening range lesson'], '/learn/0930-am-opening-range-theory/'],
  [['weekly profiles lesson'], '/learn/the-weekly-profile-and-five-day-delivery-model/'],
  [['market structure shift'], '/learn/market-structure-shift-mss-verified-directional-shift/'],
  [['Fair Value Gap', 'FVG'], '/learn/fair-value-gaps-fvg-and-consequent-encroachment/'],
  [['macro window'], '/learn/intraday-macro-windows/'],
  [['kill zones', 'Kill Zones'], '/learn/kill-zones-explained/'],
  [['Asian range', 'London open'], '/learn/asian-range-london-open/'],
];

function renderRichText(
  text: string,
  href: (p: string) => string,
  linkedUrls: Set<string>,
): React.ReactNode {
  for (const [terms, url] of CONTEXT_LINKS) {
    if (url === nyLunchAfternoonPath || linkedUrls.has(url)) continue;
    for (const term of terms) {
      const idx = text.indexOf(term);
      if (idx >= 0 && idx <= text.length - term.length) {
        const prevChar = idx > 0 ? text[idx - 1] : ' ';
        const nextChar = text[idx + term.length] || ' ';
        if (/[a-zA-Z0-9]/.test(prevChar) || /[a-zA-Z0-9]/.test(nextChar)) continue;
        linkedUrls.add(url);
        return (
          <>
            {text.slice(0, idx)}
            <a href={href(url)}>{term}</a>
            {text.slice(idx + term.length)}
          </>
        );
      }
    }
  }
  return text;
}

export const NyLunchAfternoonContent: React.FC<{ staticOnly?: boolean }> = ({
  staticOnly = false,
}) => {
  const { t, href, locale } = useTranslation();
  const linkedUrls = new Set<string>();

  const renderBlock = (b: NyLunchAfternoonBlock, idx: number) => {
    if (b.type === 'paragraph' && b.text) {
      const translated = t(b.text);
      return (
        <p key={idx}>
          {locale === 'en' ? renderRichText(translated, href, linkedUrls) : translated}
        </p>
      );
    }
    if (b.type === 'callout' && b.text) {
      return (
        <div key={idx} className="ny-callout">
          {t(b.text)}
        </div>
      );
    }
    if (b.type === 'list' && b.items) {
      return (
        <ul key={idx} className="ny-list">
          {b.items.map((item) => (
            <li key={item}>{t(item)}</li>
          ))}
        </ul>
      );
    }
    if (b.type === 'table' && b.rows) {
      const [head, ...body] = b.rows;
      return (
        <div key={idx} className="ny-table-wrap">
          <table className="ny-table">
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
    <div className="fvg-document ny-document">
      <details className="ny-toc">
        <summary>
          <BookOpen size={16} aria-hidden="true" />
          <span>{t('Chapter 40 Contents — 14 Sections')}</span>
        </summary>
        <ol className="ny-toc-list">
          {nyLunchAfternoonDocument.sections.map((s, i) => {
            const anchorId = s.anchorId || `rr-section-${i}`;
            return (
              <li key={s.number}>
                <a href={`#${anchorId}`}>
                  {s.omitNumber ? t(s.title) : `${s.number}. ${t(s.title)}`}
                </a>
              </li>
            );
          })}
        </ol>
      </details>

      {nyLunchAfternoonDocument.sections.map((sec, i) => {
        const Icon = ICONS[sec.icon] || Clock;
        const anchorId = sec.anchorId || `rr-section-${i}`;
        return (
          <section
            className="rr-text-section fvg-document-section"
            key={sec.number}
            id={anchorId}
          >
            <h2 className="ny-sec-head">
              <span className="ny-sec-icon">
                <Icon size={17} aria-hidden="true" />
              </span>
              <span>{sec.omitNumber ? t(sec.title) : `${sec.number}. ${t(sec.title)}`}</span>
            </h2>
            {sec.blocks.map((b, bi) => renderBlock(b, bi))}
            {sec.number === 1 && <NyLunchAfternoonHeroDiagram />}
            {sec.number === 3 && <NyLunchAfternoonPostTenDiagram />}
            {sec.number === 7 && <NyLunchAfternoonScene staticOnly={staticOnly} />}
            {sec.number === 8 && <NyLunchAfternoonSequence staticOnly={staticOnly} />}
            {sec.number === 9 && <NyLunchAfternoonBranchesDiagram />}
            {sec.number === 10 && <NyLunchAfternoonChecklist staticOnly={staticOnly} />}
            {sec.number === 11 && <NyLunchAfternoonObjectiveDiagram />}
            {sec.number === 13 && <NyLunchAfternoonCalculator staticOnly={staticOnly} />}
            {sec.number === 14 && (
              <div className="fvg-faq">
                {nyLunchAfternoonDocument.faqs.map((faq, fIdx) => (
                  <LessonFaq
                    key={faq.question}
                    id={`ny-lunch-afternoon-faq-${fIdx}`}
                    group="ny-lunch-afternoon-faq"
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

export const NyLunchAfternoonRelatedLinks: React.FC = () => {
  const { t, href } = useTranslation();
  const links = [
    {
      title: 'Previous: Asian Range and London Open Sessions',
      path: '/learn/asian-range-london-open/',
    },
    {
      title: 'Next: ICT Opening Range — 9:30 to 10:00',
      path: '/learn/0930-am-opening-range-theory/',
    },
    {
      title: 'Study Kill Zones & Intraday Time Windows',
      path: '/learn/kill-zones-explained/',
    },
    {
      title: 'Study Time and Session Liquidity: The Global Clock',
      path: '/learn/time-and-session-liquidity-the-global-clock/',
    },
    {
      title: 'Study Weekly Profiles & Five-Day Delivery',
      path: '/learn/the-weekly-profile-and-five-day-delivery-model/',
    },
    {
      title: 'Study Fair Value Gaps (FVG) & Consequent Encroachment',
      path: '/learn/fair-value-gaps-fvg-and-consequent-encroachment/',
    },
  ];
  return (
    <nav
      className="rr-related-reading"
      aria-label={t('Continue Studying New York Lunch & Afternoon Sessions')}
    >
      <h2>{t('Continue Studying New York Lunch & Afternoon Sessions')}</h2>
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
