import type { CurriculumSource } from '../curriculumReview';
import type { ChapterQuizQuestion } from './chapterQuizzes';
import data from './backtestingStudyDocument.json';

export interface BacktestingStudyBlock {
  type: 'paragraph' | 'list' | 'table' | 'callout' | 'definition' | 'formula';
  text?: string;
  tone?: 'key' | 'level' | 'confirm' | 'warn';
  items?: string[];
  rows?: string[][];
  name?: string;
  kind?: 'definition' | 'formula' | 'heuristic';
}

export interface BacktestingStudySection {
  number: number;
  icon: string;
  title: string;
  blocks: BacktestingStudyBlock[];
}

export const backtestingStudyDocument = data as {
  h1: string;
  seoTitle: string;
  metaDescription: string;
  quickAnswer: string;
  takeaways: string[];
  sections: BacktestingStudySection[];
  faqs: { question: string; answer: string }[];
};

export const backtestingStudyPath = '/learn/ict-2026-backtesting-journaling-trade-management/';

export const backtestingStudyDates = {
  published: { iso: '2026-10-15', label: '15 October 2026' },
  updated: { iso: '2026-12-08', label: '8 December 2026' },
};

export const backtestingStudySources: CurriculumSource[] = [
  {
    title: 'LearnSMC Chapter 91 — Backtesting: Samples, Hindsight and Management',
    url: 'https://learnsmc.xyz/learn/ict-2026-backtesting-journaling-trade-management/',
    scope:
      'Covers backtest specification, missed-fill limits, slippage/commission costs, weighted partial-exit math, process-vs-profit separation, and out-of-sample evaluation.',
  },
  {
    title: 'LearnSMC Chapter 90 — Trade Journaling: Replay and One-Model Review',
    url: 'https://learnsmc.xyz/learn/ict-replay-journaling-one-model-study/',
    scope:
      'Defines pre-reveal screenshots and five-bucket replay logging prior to aggregate backtest review.',
  },
  {
    title: 'LearnSMC Backtest Lab & Trade Simulator',
    url: 'https://learnsmc.xyz/tools/backtest/',
    scope:
      'Interactive study tools for testing rules and practicing execution decisions without treating simulated logs as live execution proof.',
  },
];

export const backtestingStudyQuizzes: Omit<ChapterQuizQuestion, 'id'>[] = [
  {
    question: 'On a long trade entered at 102 with a 98 stop (1R = 4 points), if half exits at 106 (+4 pts) and half exits at 110 (+8 pts), what is the gross weighted R?',
    context: 'Apply the partial-exit math in Section 6.',
    options: [
      '+1.5R (weighted 6 points ÷ 4-point risk).',
      '+2.0R (8 points full target).',
      '+3.0R (4 + 8 points summed).',
      '0.0R breakeven.',
    ],
    correctIndex: 0,
    explanation:
      'Weighting 0.5 × 4 + 0.5 × 8 equals 6 points across the whole position, or 1.5R before costs.',
  },
  {
    question: 'If your 102 limit long is planned with a 98 stop and price only trades down to 102.25 before rallying to 110, how should a strict backtest log it?',
    context: 'Check Section 3 on missed fills.',
    options: [
      'As a missed fill (no-fill row) with execution fields empty—never counted as a winner.',
      'As a full +2R win since price got within 0.25 points.',
      'As a +1R half win.',
      'Deleted completely from the spreadsheet.',
    ],
    correctIndex: 0,
    explanation:
      'Counting almost-filled orders inflates historical metrics and hides real limit-order miss rates.',
  },
  {
    question: 'In the Section 3 worked example, what is the gross loss if filled at 102 (98 stop = 4 pts) and slippage fills the stop at 97.75?',
    context: 'Check execution limits in Section 3.',
    options: [
      '4.25 points (-1.06R) before commissions.',
      'Exactly 4.00 points (-1.00R).',
      '0.25 points.',
      'Zero loss if you call it breakeven.',
    ],
    correctIndex: 0,
    explanation:
      'Stop slippage beyond the planned 98 level increases realized loss to 4.25 points before costs.',
  },
  {
    question: 'Why must you evaluate a backtested rule set on untouched out-of-sample dates separately from the training dates used to refine it?',
    context: 'Review Sections 2, 7, and 8 on curve-fitting.',
    options: [
      'To test whether rules generalize beyond the historical cases used to invent or tune them.',
      'Because Backtest Lab deletes older dates automatically.',
      'Because out-of-sample testing guarantees future live profits.',
      'Because spread costs only exist on out-of-sample days.',
    ],
    correctIndex: 0,
    explanation:
      'Holding out untouched data exposes curve-fitting before risking live capital.',
  },
  {
    question: 'In an invented sample with 40% winners at +2R, 60% losers at -1R, and 0.1R average costs, what is the arithmetic net expectancy per trade?',
    context: 'Check Section 7 expectancy math.',
    options: [
      '+0.1R (+0.2R gross minus 0.1R costs).',
      '+0.8R.',
      '+1.0R.',
      '-0.2R.',
    ],
    correctIndex: 0,
    explanation:
      '0.4 × 2 − 0.6 × 1 = +0.2R gross; subtracting 0.1R average execution costs leaves +0.1R net.',
  },
];
