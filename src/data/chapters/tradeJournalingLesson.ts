import type { CurriculumSource } from '../curriculumReview';
import type { ChapterQuizQuestion } from './chapterQuizzes';
import data from './tradeJournalingDocument.json';

export interface TradeJournalingBlock {
  type: 'paragraph' | 'list' | 'table' | 'callout' | 'definition' | 'formula';
  text?: string;
  tone?: 'key' | 'level' | 'confirm' | 'warn';
  items?: string[];
  rows?: string[][];
  name?: string;
  kind?: 'definition' | 'formula' | 'heuristic';
}

export interface TradeJournalingSection {
  number: number;
  icon: string;
  title: string;
  blocks: TradeJournalingBlock[];
}

export const tradeJournalingDocument = data as {
  h1: string;
  seoTitle: string;
  metaDescription: string;
  quickAnswer: string;
  takeaways: string[];
  sections: TradeJournalingSection[];
  faqs: { question: string; answer: string }[];
};

export const tradeJournalingPath = '/learn/ict-replay-journaling-one-model-study/';

export const tradeJournalingDates = {
  published: { iso: '2026-10-15', label: '15 October 2026' },
  updated: { iso: '2026-12-08', label: '8 December 2026' },
};

export const tradeJournalingSources: CurriculumSource[] = [
  {
    title: 'LearnSMC Chapter 90 — Trade Journaling: Replay and One-Model Review',
    url: 'https://learnsmc.xyz/learn/ict-replay-journaling-one-model-study/',
    scope:
      'Covers falsifiable one-model replay design, pause-predict-reveal logging, five-bucket fill classification, cost deduction, source-confidence tagging, and audit-grade records.',
  },
  {
    title: 'LearnSMC Chapter 91 — Backtesting: Samples, Hindsight and Management',
    url: 'https://learnsmc.xyz/learn/ict-2026-backtesting-journaling-trade-management/',
    scope:
      'Extends replay journaling into larger sample testing, partial-exit weighted R math, and untouched out-of-sample evaluation.',
  },
  {
    title: 'LearnSMC Backtest Lab',
    url: 'https://learnsmc.xyz/tools/backtest/',
    scope:
      'Interactive workspace for auditing fixed rule assumptions with unresolved outcomes and rejected candidates preserved.',
  },
];

export const tradeJournalingQuizzes: Omit<ChapterQuizQuestion, 'id'>[] = [
  {
    question: 'In a ten-idea replay sample with 4 unfilled setups, 3 completed +2R wins, 2 completed -1R losses, and 1 ambiguous candle, what is the resolved net result before costs?',
    context: 'Review Section 3 on five-bucket accounting.',
    options: [
      'Five resolved trades and +4R net before costs; unfilled ideas and ambiguous candles stay separate.',
      'Ten trades and +12R net by counting the four unfilled setups as wins.',
      'Nine trades and +6R net.',
      'Zero trades because one candle was ambiguous.',
    ],
    correctIndex: 0,
    explanation:
      'Only the 3 wins (+6R) and 2 losses (-2R) actually filled and resolved cleanly (+4R across 5 trades).',
  },
  {
    question: 'Why must you save a screenshot and written thesis BEFORE revealing the next replay candles?',
    context: 'Check Section 2 on Pause-Predict-Reveal.',
    options: [
      'To preserve real-time uncertainty and prevent hindsight bias from editing your rationale after seeing the outcome.',
      'Because charting software deletes unsaved lines after 5 minutes.',
      'To increase the number of trades per session automatically.',
      'Because post-trade screenshots are forbidden in journals.',
    ],
    correctIndex: 0,
    explanation:
      'Pre-reveal logs make wrong expectations visible so you can audit genuine decision quality rather than retroactive stories.',
  },
  {
    question: 'In an audit-ready journal row, which statement belongs in the "Observed" field rather than the "Interpretation" field?',
    context: 'Review Section 5 on observation vs. inference.',
    options: [
      'Price traded 3 ticks above the prior session high at 09:42 America/New_York.',
      'Smart money engineered a stop hunt to trap retail buyers.',
      'Institutions accumulated long orders at the daily open.',
      'The market will definitely reverse back to yesterday’s low.',
    ],
    correctIndex: 0,
    explanation:
      'Tick prices and timestamps on the feed are directly observed facts; motives or liquidity intent are inferences.',
  },
  {
    question: 'What should you do when you discover a rule improvement after reviewing a small 15-trade replay sample?',
    context: 'Check Section 5 on rule versioning.',
    options: [
      'Save the adjustment as a new rule version and test it on later unseen examples rather than repeatedly retuning the same 15 trades.',
      'Overwrite the original 15 rows with the new rule so the spreadsheet looks better.',
      'Delete losing trades from the old version.',
      'Assume the improvement guarantees live profitability immediately.',
    ],
    correctIndex: 0,
    explanation:
      'Versioning rules and reserving untouched later data prevents curve-fitting a tiny sample.',
  },
  {
    question: 'Why should First Presented FVG and Venom setups be journaled as separate model studies?',
    context: 'Review Section 1 on one-model isolation.',
    options: [
      'Different models use distinct triggers, session contexts, and invalidations; mixing them hides which rules drive performance.',
      'Venom setups never require a stop-loss.',
      'First Presented FVG only applies to weekend crypto feeds.',
      'Combining models reduces spread costs to zero.',
    ],
    correctIndex: 0,
    explanation:
      'Isolating one model variant per study keeps triggers, stops, and sample metrics clean and falsifiable.',
  },
];
