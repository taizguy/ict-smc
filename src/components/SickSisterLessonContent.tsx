import React from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  Bookmark,
  BookOpen,
  Box,
  Calculator,
  CheckSquare,
  Clock,
  Combine,
  GitCompare,
  Globe,
  HelpCircle,
  Info,
  Layers,
  RefreshCw,
  Sliders,
  Sparkles,
  Target,
  TrendingDown,
  TrendingUp,
  Users,
} from 'lucide-react';
import { useTranslation } from '../i18n/TranslationProvider';
import {
  sickSisterDocument,
  sickSisterPath,
  type SickSisterDocumentSection,
} from '../data/chapters/sickSisterLesson';
import { LessonFaq } from './LessonFaq';
import { applyDefaultHighlights } from '../utils/lessonRichText';
import { SickSisterVisual } from './SickSisterVisuals';

interface SickSisterLessonContentProps {
  staticOnly?: boolean;
}

const SECTION_ICONS: Record<string, React.ComponentType<{ size?: number; 'aria-hidden'?: boolean }>> = {
  Users,
  BookOpen,
  Box,
  GitCompare,
  Sliders,
  Layers,
  Target,
  RefreshCw,
  Combine,
  Globe,
  Clock,
  TrendingUp,
  TrendingDown,
  Calculator,
  AlertTriangle,
  CheckSquare,
  Bookmark,
  HelpCircle,
};

// Strictly verified canonical slugs from src/data/curriculumPhase1.json
const contextTerms: Array<[string[], string]> = [
  [['SMT Divergence', 'ایس ایم ٹی ڈائیورجنس'], '/learn/smt-divergence-mechanics/'],
  [['Fair Value Gap', 'Fair Value Gaps', 'FVG', 'فیئر ویلیو گیپ'], '/learn/fair-value-gaps-fvg-and-consequent-encroachment/'],
  [['Order Block', 'Order Blocks', 'آرڈر بلاک'], '/learn/order-blocks-ob-and-mitigation/'],
  [['Breaker Block', 'Breaker Blocks', 'بریکر بلاک'], '/learn/breaker-blocks-trading-failed-order-blocks/'],
  [['Market Structure Shift', 'MSS', 'مارکیٹ اسٹرکچر شفٹ'], '/learn/market-structure-shift-mss-verified-directional-shift/'],
  [['Silver Bullet', 'سلور بلٹ'], '/learn/silver-bullet-model/'],
  [['Turtle Soup', 'ٹرٹل سوپ'], '/learn/ict-liquidity-turtle-soup-rejection-blocks/'],
  [['Liquidity Pool', 'لیکویڈیٹی پول'], '/learn/liquidity-engineering-and-liquidity-runs/'],
  [['PD array', 'PD Array', 'پی ڈی ایرے'], '/learn/ict-pd-array-selection-price-delivery-continuum/'],
  [['Trade Simulator', 'ٹریڈ سمیولیٹر'], '/tools/simulator/'],
];

const highlightPhrases = [
  'Sick Sister',
  '8 May 2023',
  'Two-Sided Sweep',
  'Double Purge',
  'Seek and Destroy',
  'Selected Research Variation',
];

function renderRichParagraph(
  raw: string,
  linkedUrls: Set<string>,
  href: (path: string) => string,
): React.ReactNode {
  let parts: Array<string | React.ReactNode> = [raw];

  for (const [terms, targetUrl] of contextTerms) {
    if (linkedUrls.has(targetUrl) || targetUrl === sickSisterPath) continue;
    let matched = false;
    const nextParts: Array<string | React.ReactNode> = [];
    for (const part of parts) {
      if (typeof part !== 'string' || matched) {
        nextParts.push(part);
        continue;
      }
      const term = terms.find((candidate) => part.includes(candidate));
      if (!term) {
        nextParts.push(part);
        continue;
      }
      const idx = part.indexOf(term);
      const before = part.slice(0, idx);
      const after = part.slice(idx + term.length);
      if (before) nextParts.push(before);
      nextParts.push(
        <a key={`${targetUrl}-${idx}`} href={href(targetUrl)} className="fvg-context-link">
          {term}
        </a>,
      );
      if (after) nextParts.push(after);
      linkedUrls.add(targetUrl);
      matched = true;
    }
    parts = nextParts;
  }

  for (const phrase of highlightPhrases) {
    const nextParts: Array<string | React.ReactNode> = [];
    let highlightedOnce = false;
    for (const part of parts) {
      if (typeof part !== 'string' || highlightedOnce) {
        nextParts.push(part);
        continue;
      }
      const idx = part.indexOf(phrase);
      if (idx === -1) {
        nextParts.push(part);
        continue;
      }
      const before = part.slice(0, idx);
      const after = part.slice(idx + phrase.length);
      if (before) nextParts.push(before);
      nextParts.push(
        <mark key={`hl-${phrase}-${idx}`} className="ss71-inline-highlight hl-key">
          {phrase}
        </mark>,
      );
      if (after) nextParts.push(after);
      highlightedOnce = true;
    }
    parts = nextParts;
  }

  return parts.map((part, idx) =>
    typeof part === 'string' ? <React.Fragment key={idx}>{applyDefaultHighlights(part, undefined, true)}</React.Fragment> : part,
  );
}

export const SickSisterLessonContent: React.FC<SickSisterLessonContentProps> = ({
  staticOnly = false,
}) => {
  const { t, href } = useTranslation();
  const linkedUrls = new Set<string>();

  return (
    <div className="ss71-document">
      {/* Direct Quick Answer Panel for AEO / AIO / Learners */}
      <aside className="ss71-quick-answer" aria-label={t('Quick Summary')}>
        <div className="ss71-quick-answer-label">
          <Sparkles size={15} aria-hidden="true" />
          <span>{t('Quick Summary')}</span>
        </div>
        <p>{renderRichParagraph(t(sickSisterDocument.quickAnswer), linkedUrls, href)}</p>
      </aside>

      {sickSisterDocument.sections.map((section: SickSisterDocumentSection) => {
        const Icon = SECTION_ICONS[section.icon] || BookOpen;
        return (
          <section
            key={section.anchor}
            id={section.anchor}
            className="ss71-section"
          >
            <header className="ss71-section-header">
              <span className="ss71-section-icon" aria-hidden="true">
                <Icon size={18} aria-hidden={true} />
              </span>
              <div>
                <span className="ss71-section-kicker">
                  {t(`Section ${section.number}`)}
                </span>
                <h2>{t(section.title)}</h2>
              </div>
            </header>

            {section.extract && (
              <div
                className="ss71-extract"
                itemScope
                itemType={`https://schema.org/${section.extract.kind}`}
              >
                <div className="ss71-extract-name" itemProp="name">
                  {t(section.extract.name)}
                </div>
                {section.extract.formula && (
                  <code className="ss71-extract-formula">
                    {t(section.extract.formula)}
                  </code>
                )}
                <p itemProp="description">{t(section.extract.text)}</p>
              </div>
            )}

            {section.paragraphs.map((paragraph, pIdx) => (
              <p key={pIdx}>{renderRichParagraph(t(paragraph), linkedUrls, href)}</p>
            ))}

            {section.numberedPoints && section.numberedPoints.length > 0 && (
              <ol>
                {section.numberedPoints.map((pt, idx) => (
                  <li key={idx}>{renderRichParagraph(t(pt.replace(/^\d+\.\s*/, '')), linkedUrls, href)}</li>
                ))}
              </ol>
            )}

            {section.bullets && section.bullets.length > 0 && (
              <ul>
                {section.bullets.map((item, idx) => (
                  <li key={idx}>{renderRichParagraph(t(item.replace(/^-\s*/, '')), linkedUrls, href)}</li>
                ))}
              </ul>
            )}

            {section.table && (
              <div className="fvg-table-scroll ss71-table-wrap">
                <table className="ss71-table">
                  <caption>{t(section.table.caption)}</caption>
                  <thead>
                    <tr>
                      {section.table.headers.map((header) => (
                        <th key={header} scope="col">
                          {t(header)}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {section.table.rows.map((row, rIdx) => (
                      <tr key={rIdx}>
                        {row.map((cell, cIdx) => (
                          <td key={cIdx}>{t(cell)}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {section.visualId && (
              <SickSisterVisual
                visualId={section.visualId}
                staticOnly={staticOnly}
                checklistItems={section.checklist}
              />
            )}

            {section.secondaryVisualId && (
              <SickSisterVisual
                visualId={section.secondaryVisualId}
                staticOnly={staticOnly}
              />
            )}

            {section.callout && (
              <aside className={`ss71-callout is-${section.callout.tone}`}>
                <div className="ss71-callout-label">
                  <Info size={15} aria-hidden="true" />
                  <span>{t(section.callout.label)}</span>
                </div>
                <p>{t(section.callout.text)}</p>
              </aside>
            )}

            {section.glossaryTerms && section.glossaryTerms.length > 0 && (
              <div className="ss71-glossary-grid">
                {section.glossaryTerms.map((entry) => (
                  <div
                    key={entry.term}
                    className="ss71-glossary-item"
                    itemScope
                    itemType="https://schema.org/DefinedTerm"
                  >
                    <div className="ss71-glossary-term" itemProp="name">
                      {t(entry.term)}
                    </div>
                    <p className="ss71-glossary-def" itemProp="description">
                      {t(entry.definition)}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {section.baselineSections && section.baselineSections.length > 0 && (
              <div>
                <h3>{t('Preserved Sourced Reference Notes')}</h3>
                {section.baselineSections.map((group) => (
                  <div key={group.code} className="ss71-baseline-card">
                    <div className="ss71-baseline-code">{t(group.code)}</div>
                    <h3>{t(group.heading)}</h3>
                    {group.paragraphs.map((p, idx) => (
                      <p key={idx}>{t(p)}</p>
                    ))}
                  </div>
                ))}
              </div>
            )}

            {section.faqs && section.faqs.length > 0 && (
              <div className="ss71-faq-list">
                {section.faqs.map((item, fIdx) => (
                  <LessonFaq
                    key={item.q}
                    id={`ss71-faq-${fIdx + 1}`}
                    group="sick-sister-faq"
                    className="ss71-faq-item"
                    question={t(item.q)}
                  >
                    <p>{t(item.a)}</p>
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

export const SickSisterRelatedLinks: React.FC = () => {
  const { t, href } = useTranslation();
  // Strictly verified canonical slugs from src/data/curriculumPhase1.json
  const links = [
    {
      title: 'Compare SMT Divergence: Bullish, Bearish, NQ & ES',
      path: '/learn/smt-divergence-mechanics/',
    },
    {
      title: 'Study Bread-and-Butter Setups: Ranges & Consolidations',
      path: '/learn/core-content-month-9-consolidations-and-bread-and-butter/',
    },
    {
      title: 'Explore Turtle Soup: Failed Breakouts & Rejection Blocks',
      path: '/learn/ict-liquidity-turtle-soup-rejection-blocks/',
    },
    {
      title: 'Review Index Futures: NQ & ES Session Playbook',
      path: '/learn/nq-es-session-playbook/',
    },
    {
      title: 'Study Forex Pairs: EUR/USD & GBP/USD Correlation Guide',
      path: '/learn/forex-pairs-study/',
    },
    {
      title: 'Practice Consolidation Sweeps & Bracket Orders in Trade Simulator',
      path: '/tools/simulator/',
    },
  ];

  return (
    <nav
      className="rr-related-reading"
      aria-label={t('Continue Studying Sick Sister & Related Tools')}
    >
      <h2>{t('Continue Studying Sick Sister & Related Tools')}</h2>
      <ul>
        {links.map((item) => (
          <li key={item.path}>
            <a href={href(item.path)} className="fvg-context-link">
              <span>{t(item.title)}</span>
              <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
};
