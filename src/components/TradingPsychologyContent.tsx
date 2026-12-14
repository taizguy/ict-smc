import React from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  BookOpen,
  Brain,
  CheckSquare,
  Compass,
  HelpCircle,
  Scale,
  Shield,
} from 'lucide-react';
import { tradingPsychologyDocument, type TradingPsychologyBlock } from '../data/chapters/tradingPsychologyLesson';
import { useTranslation } from '../i18n/TranslationProvider';
import { renderLessonRichText, type LessonHighlightRule, type LessonLinkRule, linkClassForUrl } from '../utils/lessonRichText';
import { LessonExtract } from './LessonExtract';
import { LessonFaq } from './LessonFaq';
import {
  TradingPsychologyCalculator,
  TradingPsychologyChecklist,
  TradingPsychologyCycleDiagram,
  TradingPsychologyGuardrailsDiagram,
  TradingPsychologyHeroDiagram,
  TradingPsychologyMatrixDiagram,
  TradingPsychologySequence,
} from './TradingPsychologyVisual';
import { TradingPsychologyScene } from './TradingPsychologyScene';

const ICONS: Record<string, React.ComponentType<{ size?: number; 'aria-hidden'?: boolean | 'true' | 'false' }>> = {
  brain: Brain,
  'alert-triangle': AlertTriangle,
  scale: Scale,
  activity: Activity,
  shield: Shield,
  compass: Compass,
  'check-square': CheckSquare,
};

const EN_LINKS: LessonLinkRule[] = [
  { terms: ['written trading plan'], url: '/learn/building-a-trading-plan/' },
  { terms: ['risk-to-reward', 'payoff ratios'], url: '/learn/risk-reward-expectancy/' },
  { terms: ['structural invalidation', 'stop-loss'], url: '/learn/stop-placement-invalidation/' },
  { terms: ['trade management'], url: '/learn/trade-management/' },
  { terms: ['fractional risk', 'daily drawdown cap'], url: '/learn/risk-management-basics/' },
  { terms: ['trading journal'], url: '/learn/ict-replay-journaling-one-model-study/' },
  { terms: ['high-liquidity hours', 'session windows'], url: '/learn/time-and-session-liquidity-the-global-clock/' },
];

const UR_LINKS: LessonLinkRule[] = [
  { terms: ['تحریری ٹریڈنگ پلان'], url: '/learn/building-a-trading-plan/' },
  { terms: ['اسٹرکچرل ابطال', 'اسٹاپ لاس'], url: '/learn/stop-placement-invalidation/' },
  { terms: ['ٹریڈ مینجمنٹ'], url: '/learn/trade-management/' },
  { terms: ['ٹریڈنگ جرنل'], url: '/learn/ict-replay-journaling-one-model-study/' },
  { terms: ['زیادہ لیکویڈیٹی اوقات'], url: '/learn/time-and-session-liquidity-the-global-clock/' },
];

const EN_HIGHLIGHTS: LessonHighlightRule[] = [
  { term: '0.25%–1.0%', tone: 'level' },
  { term: '-2R or -3R', tone: 'level' },
  { term: '30 minutes', tone: 'level' },
  { term: 'Trading psychology', tone: 'key' },
  { term: 'loss aversion', tone: 'key' },
  { term: 'Outcome bias', tone: 'warn' },
  { term: 'revenge trade', tone: 'warn' },
  { term: 'A-grade', tone: 'confirm' },
  { term: 'C-grade', tone: 'warn' },
];

const UR_HIGHLIGHTS: LessonHighlightRule[] = [
  { term: '0.25%–1.0%', tone: 'level' },
  { term: '-2R یا -3R', tone: 'level' },
  { term: '30 منٹ', tone: 'level' },
  { term: 'ٹریڈنگ نفسیات', tone: 'key' },
  { term: 'لاس ایورژن', tone: 'key' },
  { term: 'آؤٹ کم بائس', tone: 'warn' },
  { term: 'انتقامی ٹریڈ', tone: 'warn' },
  { term: 'A-گریڈ', tone: 'confirm' },
  { term: 'C-گریڈ', tone: 'warn' },
];

export const TradingPsychologyContent: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
  const { t, href, locale } = useTranslation();
  const usedUrls = new Set<string>();
  const usedHighlights = new Set<string>();
  const links = locale === 'ur' ? UR_LINKS : EN_LINKS;
  const highlights = locale === 'ur' ? UR_HIGHLIGHTS : EN_HIGHLIGHTS;

  const formatProse = (raw: string) =>
    renderLessonRichText(t(raw), {
      href,
      usedUrls,
      usedHighlights,
      links,
      highlights,
      enableLinks: true,
      preserveLocaleText: locale === 'ur',
    });

  const renderBlock = (b: TradingPsychologyBlock, idx: number) => {
    if (b.type === 'paragraph' && b.text) {
      return <p key={idx}>{formatProse(b.text)}</p>;
    }
    if (b.type === 'list' && b.items) {
      return (
        <ul key={idx}>
          {b.items.map((item) => (
            <li key={item}>{formatProse(item)}</li>
          ))}
        </ul>
      );
    }
    if ((b.type === 'definition' || b.type === 'formula') && b.text && b.name) {
      return (
        <LessonExtract key={idx} name={b.name} kind={b.kind || b.type}>
          <p itemProp="description">{formatProse(b.text)}</p>
        </LessonExtract>
      );
    }
    if (b.type === 'callout' && b.text) {
      const toneClass = b.tone ? `hl-line hl-line-${b.tone}` : 'hl-line';
      return <div key={idx} className={toneClass}>{formatProse(b.text)}</div>;
    }
    if (b.type === 'table' && b.rows) {
      const [head, ...body] = b.rows;
      return (
        <div key={idx} className="fvg-table-scroll tp-table-wrap">
          <table className="tp-table">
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
    <div className="fvg-document tp-document">
      <details className="tp-toc">
        <summary>
          <BookOpen size={16} aria-hidden="true" />
          <span>{t('Chapter 86 Contents — 7 Sections & FAQ')}</span>
        </summary>
        <ol className="tp-toc-list">
          {tradingPsychologyDocument.sections.map((s, i) => (
            <li key={s.number}>
              <a className="rr-inline-link" href={`#rr-section-${i}`}>{s.number}. {t(s.title)}</a>
            </li>
          ))}
          <li>
            <a className="rr-inline-link" href="#trading-psychology-faq">8. {t('Frequently Asked Questions')}</a>
          </li>
        </ol>
      </details>

      {tradingPsychologyDocument.sections.map((sec, i) => {
        const Icon = ICONS[sec.icon] || Brain;
        return (
          <section className="rr-text-section fvg-document-section" key={sec.number} id={`rr-section-${i}`}>
            <h2 className="tp-sec-head">
              <span className="tp-sec-icon"><Icon size={17} aria-hidden="true" /></span>
              <span>{t(sec.title)}</span>
            </h2>
            {sec.blocks.map((b, bi) => renderBlock(b, bi))}
            {sec.number === 1 && <TradingPsychologyHeroDiagram />}
            {sec.number === 2 && <TradingPsychologyCycleDiagram />}
            {sec.number === 3 && <TradingPsychologyMatrixDiagram />}
            {sec.number === 4 && (
              <>
                <TradingPsychologyScene staticOnly={staticOnly} />
                <TradingPsychologyCalculator staticOnly={staticOnly} />
              </>
            )}
            {sec.number === 5 && (
              <>
                <TradingPsychologyGuardrailsDiagram />
                <TradingPsychologySequence staticOnly={staticOnly} />
              </>
            )}
            {sec.number === 7 && <TradingPsychologyChecklist staticOnly={staticOnly} />}
          </section>
        );
      })}

      <section className="rr-text-section fvg-document-section" id="trading-psychology-faq">
        <h2 className="tp-sec-head">
          <span className="tp-sec-icon"><HelpCircle size={17} aria-hidden="true" /></span>
          <span>{t('Frequently Asked Questions')}</span>
        </h2>
        <div className="fvg-faq">
          {tradingPsychologyDocument.faqs.map((faq, fIdx) => (
            <LessonFaq
              key={faq.question}
              id={`trading-psychology-faq-${fIdx}`}
              group="trading-psychology-faq"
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

export const TradingPsychologyRelatedLinks: React.FC = () => {
  const { t, href } = useTranslation();
  const links = [
    {
      title: 'Previous: Market Conditions — When Not to Trade',
      path: '/learn/core-content-month-1-elements-of-trade-setup/',
    },
    {
      title: 'Next: Patience, Discipline and Written Rules',
      path: '/learn/patience-discipline-rules/',
    },
    {
      title: 'Risk Management: Risk per Trade, Size and Drawdown',
      path: '/learn/risk-management-basics/',
    },
    {
      title: 'Trade Journaling: Replay and One-Model Review',
      path: '/learn/ict-replay-journaling-one-model-study/',
    },
  ];
  return (
    <nav className="rr-related-reading" aria-label={t('Continue Studying Related Chapters')}>
      <h2>{t('Continue Studying Related Chapters')}</h2>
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
