import React from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  BookOpen,
  Compass,
  HelpCircle,
  Layers,
  ShieldAlert,
  Sliders,
  TrendingUp,
} from 'lucide-react';
import { smallAccountsDocument, type SmallAccountsBlock } from '../data/chapters/smallAccountsLesson';
import { useTranslation } from '../i18n/TranslationProvider';
import { renderLessonRichText, type LessonHighlightRule, type LessonLinkRule, linkClassForUrl } from '../utils/lessonRichText';
import { LessonExtract } from './LessonExtract';
import { LessonFaq } from './LessonFaq';
import {
  SmallAccountsCalculator,
  SmallAccountsChecklist,
  SmallAccountsCompoundingDiagram,
  SmallAccountsHeroDiagram,
  SmallAccountsIncrementDiagram,
  SmallAccountsSequence,
  SmallAccountsStepDownDiagram,
} from './SmallAccountsVisual';
import { SmallAccountsScene } from './SmallAccountsScene';

const ICONS: Record<string, React.ComponentType<{ size?: number; 'aria-hidden'?: boolean | 'true' | 'false' }>> = {
  sliders: Sliders,
  'trending-up': TrendingUp,
  'shield-alert': ShieldAlert,
  compass: Compass,
  activity: Activity,
  layers: Layers,
  'alert-triangle': AlertTriangle,
};

const EN_LINKS: LessonLinkRule[] = [
  { terms: ['position sizing'], url: '/learn/risk-management-basics/' },
  { terms: ['expectancy'], url: '/learn/risk-reward-expectancy/' },
  { terms: ['structural invalidation'], url: '/learn/stop-placement-invalidation/' },
  { terms: ['Trade Management', 'partial profits'], url: '/learn/trade-management/' },
  { terms: ['replay'], url: '/learn/ict-replay-journaling-one-model-study/' },
];

const UR_LINKS: LessonLinkRule[] = [
  { terms: ['پوزیشن سائزنگ'], url: '/learn/risk-management-basics/' },
  { terms: ['ایکسپیکٹنسی'], url: '/learn/risk-reward-expectancy/' },
  { terms: ['اسٹرکچرل ابطال'], url: '/learn/stop-placement-invalidation/' },
  { terms: ['ری پلے'], url: '/learn/ict-replay-journaling-one-model-study/' },
];

const EN_HIGHLIGHTS: LessonHighlightRule[] = [
  { term: '0.5%–1.0%', tone: 'level' },
  { term: '1%–2%', tone: 'level' },
  { term: '$2,500–$5,000+', tone: 'level' },
  { term: 'Compounding', tone: 'key' },
  { term: '0.01 Forex micro lots', tone: 'confirm' },
  { term: 'standing aside', tone: 'confirm' },
  { term: 'severe losses', tone: 'warn' },
  { term: 'mathematical ruin', tone: 'warn' },
  { term: 'profitable rule violation', tone: 'warn' },
];

const UR_HIGHLIGHTS: LessonHighlightRule[] = [
  { term: '0.5%–1.0%', tone: 'level' },
  { term: 'کمپاؤنڈنگ', tone: 'key' },
  { term: '0.01 فاریکس مائیکرو لاٹس', tone: 'confirm' },
  { term: 'شدید نقصان', tone: 'warn' },
  { term: 'منافع والی خلاف ورزی', tone: 'warn' },
];

export const SmallAccountsContent: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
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

  const renderBlock = (b: SmallAccountsBlock, idx: number) => {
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
        <div key={idx} className="fvg-table-scroll sa-table-wrap">
          <table className="sa-table">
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
    <div className="fvg-document sa-document">
      <details className="sa-toc">
        <summary>
          <BookOpen size={16} aria-hidden="true" />
          <span>{t('Chapter 84 Contents — 7 Sections & FAQ')}</span>
        </summary>
        <ol className="sa-toc-list">
          {smallAccountsDocument.sections.map((s, i) => (
            <li key={s.number}>
              <a className="rr-inline-link" href={`#rr-section-${i}`}>{s.number}. {t(s.title)}</a>
            </li>
          ))}
          <li>
            <a className="rr-inline-link" href="#small-accounts-faq">8. {t('Frequently Asked Questions')}</a>
          </li>
        </ol>
      </details>

      {smallAccountsDocument.sections.map((sec, i) => {
        const Icon = ICONS[sec.icon] || Sliders;
        return (
          <section className="rr-text-section fvg-document-section" key={sec.number} id={`rr-section-${i}`}>
            <h2 className="sa-sec-head">
              <span className="sa-sec-icon"><Icon size={17} aria-hidden="true" /></span>
              <span>{t(sec.title)}</span>
            </h2>
            {sec.blocks.map((b, bi) => renderBlock(b, bi))}
            {sec.number === 1 && (
              <>
                <SmallAccountsHeroDiagram />
                <SmallAccountsCompoundingDiagram />
              </>
            )}
            {sec.number === 3 && (
              <>
                <SmallAccountsIncrementDiagram />
                <SmallAccountsStepDownDiagram />
              </>
            )}
            {sec.number === 5 && (
              <>
                <SmallAccountsScene staticOnly={staticOnly} />
                <SmallAccountsCalculator staticOnly={staticOnly} />
              </>
            )}
            {sec.number === 6 && <SmallAccountsSequence staticOnly={staticOnly} />}
            {sec.number === 7 && <SmallAccountsChecklist staticOnly={staticOnly} />}
          </section>
        );
      })}

      <section className="rr-text-section fvg-document-section" id="small-accounts-faq">
        <h2 className="sa-sec-head">
          <span className="sa-sec-icon"><HelpCircle size={17} aria-hidden="true" /></span>
          <span>{t('Frequently Asked Questions')}</span>
        </h2>
        <div className="fvg-faq">
          {smallAccountsDocument.faqs.map((faq, fIdx) => (
            <LessonFaq
              key={faq.question}
              id={`small-accounts-faq-${fIdx}`}
              group="small-accounts-faq"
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

export const SmallAccountsRelatedLinks: React.FC = () => {
  const { t, href } = useTranslation();
  const links = [
    {
      title: 'Previous: Trade Management — Partials, Break-Even, Trailing',
      path: '/learn/trade-management/',
    },
    {
      title: 'Next: Market Conditions — When Not to Trade',
      path: '/learn/core-content-month-1-elements-of-trade-setup/',
    },
    {
      title: 'Risk Management: Risk per Trade, Size & Drawdown',
      path: '/learn/risk-management-basics/',
    },
    {
      title: 'Risk-to-Reward & Expectancy: Setup Math',
      path: '/learn/risk-reward-expectancy/',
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
