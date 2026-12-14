import React from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  BookOpen,
  Calculator,
  CheckSquare,
  FileText,
  FlaskConical,
  HelpCircle,
  Layers,
  Sliders,
} from 'lucide-react';
import { backtestingStudyDocument, type BacktestingStudyBlock } from '../data/chapters/backtestingStudyLesson';
import { useTranslation } from '../i18n/TranslationProvider';
import { renderLessonRichText, type LessonHighlightRule, type LessonLinkRule, linkClassForUrl } from '../utils/lessonRichText';
import { LessonExtract } from './LessonExtract';
import { LessonFaq } from './LessonFaq';
import {
  BacktestingStudyCalculator,
  BacktestingStudyChecklist,
  BacktestingStudyHeroDiagram,
  BacktestingStudyOutcomesDiagram,
  BacktestingStudyPartialsDiagram,
  BacktestingStudySequence,
  BacktestingStudySplitDiagram,
} from './BacktestingStudyVisual';
import { BacktestingStudyScene } from './BacktestingStudyScene';

const ICONS: Record<string, React.ComponentType<{ size?: number; 'aria-hidden'?: boolean | 'true' | 'false' }>> = {
  flask: FlaskConical,
  layers: Layers,
  calculator: Calculator,
  'alert-triangle': AlertTriangle,
  'file-text': FileText,
  sliders: Sliders,
  activity: Activity,
  'check-square': CheckSquare,
};

const EN_LINKS: LessonLinkRule[] = [
  { terms: ['Backtest Lab'], url: '/tools/backtest/' },
  { terms: ['Trade Simulator'], url: '/tools/simulator/' },
  { terms: ['partial exit'], url: '/learn/trade-management/' },
  { terms: ['arithmetic expectancy'], url: '/learn/risk-reward-expectancy/' },
  { terms: ['replay journal'], url: '/learn/ict-replay-journaling-one-model-study/' },
];

const UR_LINKS: LessonLinkRule[] = [
  { terms: ['بیک ٹیسٹ لیب'], url: '/tools/backtest/' },
  { terms: ['ٹریڈ سمیولیٹر'], url: '/tools/simulator/' },
  { terms: ['جزوی اخراج'], url: '/learn/trade-management/' },
];

const EN_HIGHLIGHTS: LessonHighlightRule[] = [
  { term: '1.5R', tone: 'level' },
  { term: '0.5R', tone: 'level' },
  { term: '+0.2R', tone: 'level' },
  { term: '+0.1R', tone: 'level' },
  { term: 'curve-fitting', tone: 'warn' },
];

const UR_HIGHLIGHTS: LessonHighlightRule[] = [
  { term: '1.5R', tone: 'level' },
  { term: '0.5R', tone: 'level' },
  { term: '+0.2R', tone: 'level' },
  { term: '+0.1R', tone: 'level' },
  { term: 'کرو فٹنگ', tone: 'warn' },
];

export const BacktestingStudyContent: React.FC<{ staticOnly?: boolean }> = ({ staticOnly = false }) => {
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

  const renderBlock = (b: BacktestingStudyBlock, idx: number) => {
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
        <div key={idx} className="fvg-table-scroll bt-table-wrap">
          <table className="bt-table">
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
    <div className="fvg-document bt-document">
      <details className="bt-toc">
        <summary>
          <BookOpen size={16} aria-hidden="true" />
          <span>{t('Chapter 91 Contents — 8 Sections & FAQ')}</span>
        </summary>
        <ol className="bt-toc-list">
          {backtestingStudyDocument.sections.map((s, i) => (
            <li key={s.number}>
              <a className="rr-inline-link" href={`#rr-section-${i}`}>{s.number}. {t(s.title)}</a>
            </li>
          ))}
          <li>
            <a className="rr-inline-link" href="#backtesting-study-faq">9. {t('Frequently Asked Questions')}</a>
          </li>
        </ol>
      </details>

      {backtestingStudyDocument.sections.map((sec, i) => {
        const Icon = ICONS[sec.icon] || FlaskConical;
        return (
          <section className="rr-text-section fvg-document-section" key={sec.number} id={`rr-section-${i}`}>
            <h2 className="bt-sec-head">
              <span className="bt-sec-icon"><Icon size={17} aria-hidden="true" /></span>
              <span>{t(sec.title)}</span>
            </h2>
            {sec.blocks.map((b, bi) => renderBlock(b, bi))}
            {sec.number === 1 && <BacktestingStudyHeroDiagram />}
            {sec.number === 2 && <BacktestingStudySplitDiagram />}
            {sec.number === 3 && <BacktestingStudyOutcomesDiagram />}
            {sec.number === 6 && <BacktestingStudyPartialsDiagram />}
            {sec.number === 7 && (
              <>
                <BacktestingStudyScene staticOnly={staticOnly} />
                <BacktestingStudyCalculator staticOnly={staticOnly} />
              </>
            )}
            {sec.number === 8 && (
              <>
                <BacktestingStudySequence staticOnly={staticOnly} />
                <BacktestingStudyChecklist staticOnly={staticOnly} />
              </>
            )}
          </section>
        );
      })}

      <section className="rr-text-section fvg-document-section" id="backtesting-study-faq">
        <h2 className="bt-sec-head">
          <span className="bt-sec-icon"><HelpCircle size={17} aria-hidden="true" /></span>
          <span>{t('Frequently Asked Questions')}</span>
        </h2>
        <div className="fvg-faq">
          {backtestingStudyDocument.faqs.map((faq, fIdx) => (
            <LessonFaq
              key={faq.question}
              id={`backtesting-study-faq-${fIdx}`}
              group="backtesting-study-faq"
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

export const BacktestingStudyRelatedLinks: React.FC = () => {
  const { t, href } = useTranslation();
  const links = [
    {
      title: 'Previous: Trade Journaling — Replay and One-Model Review',
      path: '/learn/ict-replay-journaling-one-model-study/',
    },
    {
      title: 'Next: Beginner Study Plan — A Trading Roadmap',
      path: '/learn/2026-onboarding-from-vision-to-execution/',
    },
    {
      title: 'Risk-to-Reward and Expectancy: The Math of a Setup',
      path: '/learn/risk-reward-expectancy/',
    },
    {
      title: 'Trade Management: Partials, Break-Even, Trailing',
      path: '/learn/trade-management/',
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
