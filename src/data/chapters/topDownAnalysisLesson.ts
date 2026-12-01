import type { CurriculumSource } from '../curriculumReview';
import type { ChapterQuizQuestion } from './chapterQuizzes';
import data from './topDownAnalysisDocument.json';

export interface TopDownAnalysisBlock {
  type: 'paragraph' | 'list' | 'table' | 'callout' | 'definition' | 'formula';
  text?: string;
  items?: string[];
  rows?: string[][];
  name?: string;
  kind?: 'definition' | 'formula' | 'heuristic';
}

export interface TopDownAnalysisSection {
  number: number;
  icon: string;
  title: string;
  blocks: TopDownAnalysisBlock[];
}

export const topDownAnalysisDocument = data as {
  h1: string;
  seoTitle: string;
  metaDescription: string;
  quickAnswer: string;
  takeaways: string[];
  sections: TopDownAnalysisSection[];
  faqs: { question: string; answer: string }[];
};

export const topDownAnalysisPath = '/learn/the-complete-ict-top-down-model-and-execution-blueprint/';

export const topDownAnalysisDates = {
  published: { iso: '2026-10-15', label: '15 October 2026' },
  updated: { iso: '2026-12-01', label: '1 December 2026' },
};

export const topDownAnalysisSources: CurriculumSource[] = [
  {
    title: 'ICT 2022 Mentorship — Episodes 2, 4, 5, 16 & 22 Context Studies',
    url: 'https://learnsmc.xyz/learn/ict-charter-model-13-2022-youtube-model/',
    scope:
      'Preserves baseline Chapter 22 references distinguishing 15-minute reference highs/lows, moves without qualifying FVGs, retracement vs. stop entries, and continued premium/discount expansion.',
  },
  {
    title: 'LearnSMC Dealing Range & Higher-Timeframe Liquidity Maps',
    url: 'https://learnsmc.xyz/learn/dealing-range-marking/',
    scope:
      'Governs explicit boundary selection, 50% Equilibrium partitioning, and ERL ↔ IRL liquidity rotation conventions.',
  },
  {
    title: 'CME Group & NYSE Market Session Schedules',
    url: 'https://www.cmegroup.com/trading-hours.html',
    scope:
      'Reference for product, contract, feed, and date-aware America/New_York session alignment prior to replay.',
  },
  {
    title: 'CFTC — Leveraged Trading Risk & Execution Cost Advisories',
    url: 'https://www.cftc.gov/LearnAndProtect/AdvisoriesAndArticles/index.htm',
    scope:
      'Supports accounting for spread, commission, slippage, unfilled orders, and total account exposure in research journals.',
  },
];

export const topDownAnalysisQuizzes: Omit<ChapterQuizQuestion, 'id'>[] = [
  {
    question: 'In ICT top-down analysis, what is the primary job of the Higher Timeframe (Monthly, Weekly, Daily)?',
    context: 'Separate macro framing from micro execution triggers.',
    options: [
      'Select the active dealing range, Premium/Discount context, and candidate Draw on Liquidity.',
      'Supply an exact 1-minute stop-loss tick without checking intraday structure.',
      'Force price to reverse the instant it enters a Discount zone.',
      'Require checking all eight charts from Monthly to 1-Minute before every order.',
    ],
    correctIndex: 0,
    explanation:
      'Higher timeframes frame the wider dealing range and potential liquidity objectives; lower timeframes supply the specific entry trigger and invalidation.',
  },
  {
    question: 'What does Episode 22 explicitly warn about Premium and Discount zones?',
    context: 'Avoid treating relative location as an automatic reversal wall.',
    options: [
      'A market can remain in a Premium and continue higher, or remain in a Discount and continue lower.',
      'Any touch below 50% equilibrium automatically confirms an institutional buy program.',
      'Premium and Discount measure fundamental intrinsic company value.',
      'Once price reaches 50%, it must return to the range midpoint within the same day.',
    ],
    correctIndex: 0,
    explanation:
      'Premium and Discount only describe location relative to selected boundaries—they do not force a reversal or prevent continued trend expansion.',
  },
  {
    question: 'Why must retracement entries and stop-break entries never be mixed inside one test sample?',
    context: 'Maintain clean execution accounting across entry variants.',
    options: [
      'Combining the tighter fill of a retracement order with the hit rate or stop of a stop-break order produces unrealistic backtest results.',
      'Retracement entries have zero slippage and 100% fill rates on every impulse.',
      'Stop-break orders automatically waive exchange commissions and spreads.',
      'Episode 2 requires taking both entries simultaneously on every setup.',
    ],
    correctIndex: 0,
    explanation:
      'Limit retracement entries get better prices when filled but suffer missed fills; stop entries fill more often at worse prices. Each variant must be logged independently.',
  },
  {
    question: 'Which statement accurately describes a lower-timeframe reversal against an opposing higher-timeframe label?',
    context: 'Consider multi-timeframe nesting.',
    options: [
      'A lower-timeframe reversal can simply be a retracement within a larger trend, so opposing HTF context does not make every countertrend study impossible—only bounded.',
      'Every countertrend lower-timeframe move is physically blocked by the exchange.',
      'A 5-minute Market Structure Shift automatically invalidates the Weekly trend.',
      'Lower-timeframe stops should be widened to Monthly extremes when HTF opposes.',
    ],
    correctIndex: 0,
    explanation:
      'Lower-timeframe swings often form retracements inside larger swings; recognizing the opposing HTF boundary clarifies targets and risk rather than pretending countertrend moves never occur.',
  },
  {
    question: 'What items should be recorded BEFORE replaying a top-down model?',
    context: 'Follow the pre-replay verification checklist.',
    options: [
      'Product, contract, data feed, date-aware NY session window, event calendar, visible liquidity reference, entry variant, invalidation, expiry, and stand-aside rule.',
      'Only the final winning candle screenshot with hindsight arrows.',
      'A fixed mandatory 5% risk-per-trade rule and guaranteed partial profit fraction.',
      'Only setups that already formed an Order Block and FVG together.',
    ],
    correctIndex: 0,
    explanation:
      'Pre-committing to product, feed, calendar, variant, invalidation, expiry, and stand-aside criteria keeps replay research honest and includes failed/no-trade observations.',
  },
];
