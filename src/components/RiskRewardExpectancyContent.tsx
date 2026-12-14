import React from 'react';
import {
  Activity,
  ArrowUpRight,
  BookOpen,
  Compass,
  HelpCircle,
  Layers,
  ShieldAlert,
  Sliders,
  TrendingUp,
} from 'lucide-react';
import { riskRewardExpectancyDocument, type RiskRewardExpectancyBlock } from '../data/chapters/riskRewardExpectancyLesson';
import { useTranslation } from '../i18n/TranslationProvider';
import { renderLessonRichText, type LessonHighlightRule, type LessonLinkRule, linkClassForUrl } from '../utils/lessonRichText';
import { LessonExtract } from './LessonExtract';
import { LessonFaq } from './LessonFaq';
import {
  RiskRewardBreakevenDiagram,
  RiskRewardCalculator,
  RiskRewardChecklist,
  RiskRewardDriftDiagram,
  RiskRewardHeroDiagram,
  RiskRewardSequence,
  RiskRewardVarianceDiagram,
} from './RiskRewardExpectancyVisual';
import { RiskRewardExpectancyScene } from './RiskRewardExpectancyScene';

const ICONS: Record<string, React.ComponentType<{ size?: number; 'aria-hidden'?: boolean | 'true' | 'false' }>> = {
  compass: Compass,
  sliders: Sliders,
  activity: Activity,
  layers: Layers,
  'trending-up': TrendingUp,
  'shield-alert': ShieldAlert,
};

const EN_LINKS: LessonLinkRule[] = [
  { terms: ['stop-loss risk', 'planned stop-loss'], url: '/learn/stop-placement-invalidation/' },
  { terms: ['liquidity objective'], url: '/learn/liquidity-the-most-misunderstood-word-in-trading/' },
  { terms: ['partial profits'], url: '/learn/trade-management/' },
  { terms: ['1% or less per trade'], url: '/learn/risk-management-basics/' },
  { terms: ['Small accounts', 'compounding'], url: '/learn/core-content-month-2-growing-small-accounts/' },
  { terms: ['backtests', 'backtested'], url: '/learn/ict-replay-journaling-one-model-study/' },
  { terms: ['entry tools', 'entry patterns'], url: '/learn/entry-model-anatomy/' },
];

const UR_LINKS: LessonLinkRule[] = [
  { terms: ['اسٹاپ لاس رسک', 'اسٹاپ لاس فاصلے'], url: '/learn/stop-placement-invalidation/' },
  { terms: ['لیکویڈیٹی ہدف'], url: '/learn/liquidity-the-most-misunderstood-word-in-trading/' },
  { terms: ['جزوی منافع'], url: '/learn/trade-management/' },
  { terms: ['1% یا اس سے کم'], url: '/learn/risk-management-basics/' },
  { terms: ['بیک ٹیسٹ'], url: '/learn/ict-replay-journaling-one-model-study/' },
  { terms: ['انٹری پیٹرنز'], url: '/learn/entry-model-anatomy/' },
];

const EN_HIGHLIGHTS: LessonHighlightRule[] = [
  { term: 'R-multiple', tone: 'key' },
  { term: 'Expectancy', tone: 'key' },
  { term: '1 ÷ (1 + R)', tone: 'level' },
  { term: '+0.35R per trade', tone: 'level' },
  { term: '50 to 100 rule-compliant trades', tone: 'confirm' },
  { term: 'Planned R:R and Realized R:R', tone: 'confirm' },
  { term: 'realized wins averaging 1.4R', tone: 'warn' },
  { term: 'noisy illusion', tone: 'warn' },
  { term: 'flips', tone: 'warn' },
];

const UR_HIGHLIGHTS: LessonHighlightRule[] = [
  { term: 'R-ملٹیپل', tone: 'key' },
  { term: 'ایکسپیکٹنسی', tone: 'key' },
  { term: '1 ÷ (1 + R)', tone: 'level' },
  { term: '+0.35R فی ٹریڈ', tone: 'level' },
  { term: '50 سے 100 اصولی ٹریڈز', tone: 'confirm' },
  { term: 'منصوبہ بند R:R اور حقیقی R:R', tone: 'confirm' },
  { term: 'شور بھرا وہم', tone: 'warn' },
];

export const RiskRewardExpectancyContent: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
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

  const renderBlock = (b: RiskRewardExpectancyBlock, idx: number) => {
    if (b.type === 'paragraph' && b.text) {
      return <p key={idx}>{formatProse(b.text)}</p>;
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
        <div key={idx} className="fvg-table-scroll rre-table-wrap">
          <table className="rre-table">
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
    <div className="fvg-document rre-document">
      <details className="rre-toc">
        <summary>
          <BookOpen size={16} aria-hidden="true" />
          <span>{t('Chapter 81 Contents — 7 Sections & FAQ')}</span>
        </summary>
        <ol className="rre-toc-list">
          {riskRewardExpectancyDocument.sections.map((s, i) => (
            <li key={s.number}>
              <a className="rr-inline-link" href={`#rr-section-${i}`}>{s.number}. {t(s.title)}</a>
            </li>
          ))}
          <li>
            <a className="rr-inline-link" href="#risk-reward-expectancy-faq">8. {t('Frequently Asked Questions')}</a>
          </li>
        </ol>
      </details>

      {riskRewardExpectancyDocument.sections.map((sec, i) => {
        const Icon = ICONS[sec.icon] || Compass;
        return (
          <section className="rr-text-section fvg-document-section" key={sec.number} id={`rr-section-${i}`}>
            <h2 className="rre-sec-head">
              <span className="rre-sec-icon"><Icon size={17} aria-hidden="true" /></span>
              <span>{t(sec.title)}</span>
            </h2>
            {sec.blocks.map((b, bi) => renderBlock(b, bi))}
            {sec.number === 1 && <RiskRewardHeroDiagram />}
            {sec.number === 2 && <RiskRewardBreakevenDiagram />}
            {sec.number === 4 && <RiskRewardDriftDiagram />}
            {sec.number === 5 && (
              <>
                <RiskRewardExpectancyScene staticOnly={staticOnly} />
                <RiskRewardCalculator staticOnly={staticOnly} />
              </>
            )}
            {sec.number === 6 && (
              <>
                <RiskRewardVarianceDiagram />
                <RiskRewardSequence staticOnly={staticOnly} />
              </>
            )}
            {sec.number === 7 && <RiskRewardChecklist staticOnly={staticOnly} />}
          </section>
        );
      })}

      <section className="rr-text-section fvg-document-section" id="risk-reward-expectancy-faq">
        <h2 className="rre-sec-head">
          <span className="rre-sec-icon"><HelpCircle size={17} aria-hidden="true" /></span>
          <span>{t('Frequently Asked Questions')}</span>
        </h2>
        <div className="fvg-faq">
          {riskRewardExpectancyDocument.faqs.map((faq, fIdx) => (
            <LessonFaq
              key={faq.question}
              id={`risk-reward-expectancy-faq-${fIdx}`}
              group="risk-reward-expectancy-faq"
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

export const RiskRewardExpectancyRelatedLinks: React.FC = () => {
  const { t, href } = useTranslation();
  const links = [
    {
      title: 'Previous: Risk Management — Risk per Trade, Size & Drawdown',
      path: '/learn/risk-management-basics/',
    },
    {
      title: 'Next: Stop Placement & Trade Invalidation',
      path: '/learn/stop-placement-invalidation/',
    },
    {
      title: 'Trade Management: Partials, Break-Even, Trailing',
      path: '/learn/trade-management/',
    },
    {
      title: 'Replay & Journaling: One-Model Statistical Review',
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
