import type { CurriculumSource } from '../curriculumReview';
import type { ChapterQuizQuestion } from './chapterQuizzes';
import data from './smtDivergenceDocument.json';

export interface SmtDivergenceBlock {
  type: 'paragraph' | 'list' | 'table' | 'callout' | 'definition' | 'formula';
  text?: string;
  items?: string[];
  rows?: string[][];
  name?: string;
  kind?: 'definition' | 'formula' | 'heuristic';
}

export interface SmtDivergenceSection {
  number: number;
  icon: string;
  title: string;
  blocks: SmtDivergenceBlock[];
}

export const smtDivergenceDocument = data as {
  h1: string;
  seoTitle: string;
  metaDescription: string;
  quickAnswer: string;
  takeaways: string[];
  sections: SmtDivergenceSection[];
  faqs: { question: string; answer: string }[];
};

export const smtDivergencePath = '/learn/smt-divergence-mechanics/';

export const smtDivergenceDates = {
  published: { iso: '2026-10-15', label: '15 October 2026' },
  updated: { iso: '2026-12-02', label: '2 December 2026' },
};

export const smtDivergenceSources: CurriculumSource[] = [
  {
    title: 'LearnSMC Chapter 56 Baseline — SMT Divergence: Bullish, Bearish, NQ and ES (Sections 26.1–26.6)',
    url: 'https://learnsmc.xyz/learn/smt-divergence-mechanics/',
    scope:
      'Preserves all six baseline sections covering high-vs-high / low-vs-low non-confirmation, inverse DXY anchor alignment, disappearing divergence snapshots, and contract-roll traps.',
  },
  {
    title: 'CME Group — E-mini Nasdaq-100 (NQ) & E-mini S&P 500 (ES) Contract Specifications',
    url: 'https://www.cmegroup.com/markets/equities/nasdaq/e-mini-nasdaq-100.html',
    scope:
      'Documents constituent differences, tick increments, trading hours, and quarterly contract roll mechanics between NQ and ES.',
  },
  {
    title: 'LearnSMC Feed Differences: Futures, Spot FX & CFD Quotes',
    url: 'https://learnsmc.xyz/learn/forex-futures-cfd-chart-differences/',
    scope:
      'Explains why spot FX session cutoffs and continuous adjusted futures cannot be compared carelessly against unadjusted front-month charts.',
  },
];

export const smtDivergenceQuizzes: Omit<ChapterQuizQuestion, 'id'>[] = [
  {
    question: 'In a direct bearish SMT comparison between NQ and ES, which price points are compared?',
    context: 'Review Section 26.1 rules on extremes versus closes.',
    options: [
      'Swing highs against swing highs over matched intervals (one exceeds its prior high while the other fails to exceed its corresponding high).',
      'NQ candle close against ES candle open across different sessions.',
      'NQ swing low against ES swing high.',
      'An adjusted continuous futures high against an unadjusted front-month close.',
    ],
    correctIndex: 0,
    explanation:
      'Direct bearish SMT compares matched swing highs; closing prices and cross-side extremes answer different questions.',
  },
  {
    question: 'Suppose NQ prior high is 100 and ES prior high is 200. NQ reaches 102 while ES reaches 199, and then later in the same open window ES trades 201. What happens to the divergence?',
    context: 'Review the disappearing divergence worked example in Section 26.3.',
    options: [
      'The initial snapshot non-confirmation was real, but once ES trades 201 both highs are broken and the continuing divergence claim no longer holds.',
      'The divergence becomes twice as strong because ES moved later.',
      'NQ 102 is retroactively deleted from the chart.',
      'The trade is automatically guaranteed to reverse at 201.',
    ],
    correctIndex: 0,
    explanation:
      'Save both timestamps: the earlier snapshot existed, yet subsequent catch-up within the open window removes the ongoing non-confirmation.',
  },
  {
    question: 'How should you structure an inverse SMT comparison between DXY and EUR/USD?',
    context: 'Compare direct vs. inverse correlation in Section 26.2.',
    options: [
      'State the inverted pairing explicitly—compare a DXY high against a EUR/USD low (or DXY low against EUR/USD high) at matched timestamps.',
      'Compare DXY highs directly to EUR/USD highs without inversion.',
      'Assume DXY and EUR/USD are permanently locked at a fixed mathematical ratio.',
      'Ignore session boundaries between CME futures and spot FX.',
    ],
    correctIndex: 0,
    explanation:
      'Inverse correlations require explicitly matching opposite extremes (high-to-low) and verifying that the conditional relationship holds.',
  },
  {
    question: 'In the bullish synthetic example (NQ prior low 100, ES prior low 200; NQ drops to 98 while ES holds 201), what does the observation establish?',
    context: 'Check Section 26.5 limits of inference.',
    options: [
      'A low-based non-confirmation occurred; it is not automatically bullish for both instruments and still requires your directional rules and confirmation.',
      'Which specific institution placed buy limit orders at 201.',
      'Guaranteed upside leadership in NQ for the rest of the week.',
      'You should buy both NQ and ES blindly without a stop loss.',
    ],
    correctIndex: 0,
    explanation:
      'Low-based SMT records differing behavior at lows; instrument choice, confirmation, and invalidation remain separate decisions.',
  },
  {
    question: 'Why must Backtest Lab evaluations compare the same base entry model with AND without the SMT filter?',
    context: 'Review Section 26.4 statistical discipline.',
    options: [
      'So you include both rejected winners and accepted losers after costs rather than treating SMT as an unproven advantage.',
      'Because SMT guarantees zero losing trades when paired with a 1-minute FVG.',
      'To hide setups where SMT failed during macro news releases.',
      'So you can switch from front-month to back-adjusted charts mid-sample.',
    ],
    correctIndex: 0,
    explanation:
      'Without a control group showing net improvement after costs, an SMT filter remains an untested hypothesis.',
  },
];
