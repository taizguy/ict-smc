import React from 'react';
import { AlertTriangle, ArrowUpRight, BookOpen, Calculator, Compass, HelpCircle, Layers, Shield } from 'lucide-react';
import { weeklyOptionsDocument, type WeeklyOptionsBlock } from '../data/chapters/weeklyOptionsLesson';
import { useTranslation } from '../i18n/TranslationProvider';
import { renderLessonRichText, type LessonHighlightRule, type LessonLinkRule, linkClassForUrl } from '../utils/lessonRichText';
import { LessonExtract } from './LessonExtract';
import { LessonFaq } from './LessonFaq';
import { WeeklyOptionsVisual, type WeeklyOptionsVisualKind } from './WeeklyOptionsVisual';

const ICONS: Record<string, React.ComponentType<{ size?: number; 'aria-hidden'?: boolean | 'true' | 'false' }>> = {
  compass: Compass,
  shield: Shield,
  alert: AlertTriangle,
  layers: Layers,
  calculator: Calculator,
};

const SECTION_FIGURES: Record<number, WeeklyOptionsVisualKind[]> = {
  1: ['wop-options-vs-futures'],
  2: ['wop-spx-vs-spy'],
  3: ['wop-uncovered-bars', 'wop-interactive-scene'],
  4: ['wop-spread-compare', 'wop-payoff-calc'],
  5: ['wop-breakeven-card', 'wop-checklist'],
};

const EN_LINKS: LessonLinkRule[] = [
  { terms: ['market-mechanics chapter'], url: '/learn/what-actually-moves-price/' },
  { terms: ['event-risk chapter'], url: '/learn/ict-news-volatility-no-trade-framework/' },
  { terms: ['journaling lesson'], url: '/learn/ict-replay-journaling-one-model-study/' },
];

const UR_LINKS: LessonLinkRule[] = [
  { terms: ['مارکیٹ میکینکس'], url: '/learn/what-actually-moves-price/' },
  { terms: ['ایونٹ رسک'], url: '/learn/ict-news-volatility-no-trade-framework/' },
  { terms: ['جرنلنگ'], url: '/learn/ict-replay-journaling-one-model-study/' },
];

const EN_HIGHLIGHTS: LessonHighlightRule[] = [
  { term: 'European-style', tone: 'key' },
  { term: '102.5', tone: 'level' },
  { term: '101.2', tone: 'level' },
  { term: 'When NOT to Trade', tone: 'warn' },
];

const UR_HIGHLIGHTS: LessonHighlightRule[] = [
  { term: 'کب ٹریڈ نہ کریں', tone: 'warn' },
];

export const WeeklyOptionsContent: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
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

  const renderBlock = (b: WeeklyOptionsBlock, idx: number) => {
    if (b.type === 'paragraph' && b.text) return <p key={idx}>{formatProse(b.text)}</p>;
    if ((b.type === 'definition' || b.type === 'formula') && b.text && b.name) {
      return (
        <LessonExtract key={idx} name={t(b.name)} kind={b.kind || b.type}>
          <p itemProp="description">{formatProse(b.text)}</p>
        </LessonExtract>
      );
    }
    if (b.type === 'callout' && b.text) {
      return <div key={idx} className={b.tone ? `hl-line hl-line-${b.tone}` : 'hl-line'}>{formatProse(b.text)}</div>;
    }
    if (b.type === 'table' && b.rows) {
      const [head, ...body] = b.rows;
      return (
        <div key={idx} className="fvg-table-scroll wop-table-wrap">
          <table className="wop-table">
            <thead>
              <tr>{head.map((cell) => <th key={cell} scope="col">{t(cell)}</th>)}</tr>
            </thead>
            <tbody>
              {body.map((row, rIdx) => (
                <tr key={rIdx}>{row.map((cell, cIdx) => <td key={cIdx}>{formatProse(cell)}</td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="fvg-document wop-document">
      <div className="wop-quick-answer">{formatProse(weeklyOptionsDocument.quickAnswer)}</div>

      <section className="fvg-takeaways wop-takeaways" aria-label={t('Key Takeaways')}>
        <p className="wop-takeaways-title"><strong>{t('Key Takeaways')}</strong></p>
        <ul>{weeklyOptionsDocument.takeaways.map((item) => <li key={item}>{formatProse(item)}</li>)}</ul>
      </section>

      <details className="wop-toc">
        <summary>
          <BookOpen size={16} aria-hidden="true" />
          <span>{t('Contents')}</span>
        </summary>
        <ol className="wop-toc-list">
          {weeklyOptionsDocument.sections.map((sec, i) => (
            <li key={sec.number}><a href={`#rr-section-${i}`}>{t(sec.title)}</a></li>
          ))}
          <li><a href="#weekly-options-faq">{t('Frequently Asked Questions')}</a></li>
        </ol>
      </details>

      {weeklyOptionsDocument.sections.map((sec, i) => {
        const Icon = ICONS[sec.icon] || Compass;
        const figs = SECTION_FIGURES[sec.number] || [];
        return (
          <section key={sec.number} id={`rr-section-${i}`} className="rr-text-section fvg-document-section wop-section">
            <h2 className="wop-sec-head">
              <span className="wop-sec-icon"><Icon size={18} aria-hidden="true" /></span>
              <span>{t(sec.title)}</span>
            </h2>
            {sec.blocks.map((b, bIdx) => renderBlock(b, bIdx))}
            {figs.map((fig) => <WeeklyOptionsVisual key={fig} kind={fig} staticOnly={staticOnly} />)}
          </section>
        );
      })}

      <section id="weekly-options-faq" className="rr-text-section fvg-document-section wop-faq-section">
        <h2 className="wop-sec-head">
          <span className="wop-sec-icon"><HelpCircle size={18} aria-hidden="true" /></span>
          <span>{t('Frequently Asked Questions')}</span>
        </h2>
        <div className="fvg-faq">
          {weeklyOptionsDocument.faqs.map((f, fIdx) => (
            <LessonFaq
              key={f.question}
              id={`weekly-options-faq-${fIdx}`}
              group="weekly-options-faq"
              className="fvg-faq-card"
              question={t(f.question)}
            >
              <p>{t(f.answer)}</p>
            </LessonFaq>
          ))}
        </div>
      </section>
    </div>
  );
};

export const WeeklyOptionsRelatedLinks: React.FC = () => {
  const { t, href } = useTranslation();
  const links = [
    { label: 'News Trading: CPI, NFP, FOMC and Volatility', url: '/learn/ict-news-volatility-no-trade-framework/' },
    { label: 'Risk Management: Risk per Trade, Size and Drawdown', url: '/learn/risk-management-basics/' },
    { label: 'Risk-to-Reward and Expectancy', url: '/learn/risk-reward-expectancy/' },
  ];
  return (
    <section className="rr-related-reading" aria-label={t('Continue Studying')}>
      <h2>{t('Continue Studying')}</h2>
      <div className="rr-related-grid">
        {links.map((item) => (
          <a key={item.url} href={href(item.url)} className={linkClassForUrl(item.url)}>
            <span>{t(item.label)}</span>
            <ArrowUpRight size={15} aria-hidden="true" />
          </a>
        ))}
      </div>
    </section>
  );
};
