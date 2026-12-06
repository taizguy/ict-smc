import type { CurriculumSource } from '../curriculumReview';
import type { ChapterQuizQuestion } from './chapterQuizzes';
import data from './quarterlyTheoryDocument.json';

export interface QuarterlyTheoryBlock {
  type: 'paragraph' | 'list' | 'table' | 'callout' | 'definition' | 'formula';
  text?: string;
  items?: string[];
  rows?: string[][];
  name?: string;
  kind?: 'definition' | 'formula' | 'heuristic';
}

export interface QuarterlyTheorySection {
  number: number;
  icon: string;
  title: string;
  blocks: QuarterlyTheoryBlock[];
}

export const quarterlyTheoryDocument = data as {
  h1: string;
  seoTitle: string;
  metaDescription: string;
  quickAnswer: string;
  takeaways: string[];
  sections: QuarterlyTheorySection[];
  faqs: { question: string; answer: string }[];
};

export const quarterlyTheoryPath = '/learn/quarterly-theory-seasonality/';

export const quarterlyTheoryDates = {
  published: { iso: '2026-10-15', label: '15 October 2026' },
  updated: { iso: '2026-12-06', label: '6 December 2026' },
};

export const quarterlyTheorySources: CurriculumSource[] = [
  {
    title: 'LearnSMC Chapter 49 — Quarterly Theory and Seasonal Tendencies',
    url: 'https://learnsmc.xyz/learn/quarterly-theory-seasonality/',
    scope:
      'Documents fractal Q1–Q4 cycles from yearly to 22.5-minute blocks, AMDX vs. XAMD transitions, True Open conventions, Quarterly SMT, and seasonal prior limits.',
  },
  {
    title: 'LearnSMC Daily Profiles and Power of Three (PO3)',
    url: 'https://learnsmc.xyz/learn/daily-profiles-and-intraday-power-of-three-po3/',
    scope:
      'Establishes the 00:00 America/New_York Midnight Open and PO3 behavioral hypotheses underlying quarterly segmentation.',
  },
  {
    title: 'LearnSMC SMT Divergence & Correlated Confirmation',
    url: 'https://learnsmc.xyz/learn/smt-divergence-mechanics/',
    scope:
      'Details correlated asset divergence mechanics applied across synchronous Q2 and Q3 clock boundaries.',
  },
];

export const quarterlyTheoryQuizzes: Omit<ChapterQuizQuestion, 'id'>[] = [
  {
    question: 'Inside the 6-hour New York AM session block (06:00–12:00 America/New_York), which 90-minute quarter starts at the True Open?',
    context: 'Check Section 2 fractal ladder and 90-minute schedule.',
    options: [
      'Q2 (07:30–09:00 ET), opening at the 07:30 ET True Open after Q1 (06:00–07:30 ET).',
      'Q1 (06:00–07:30 ET) is always called the True Open.',
      'Q4 (10:30–12:00 ET) starts the True Open.',
      'True Open sits at 15:00 ET inside NY PM.',
    ],
    correctIndex: 0,
    explanation:
      'In Quarterly Theory, Q2 marks the True Open across cycle scales—07:30 ET inside the 06:00–12:00 NY AM block.',
  },
  {
    question: 'How does an XAMD sequence differ from a standard AMDX sequence?',
    context: 'Review Section 3 cycle templates.',
    options: [
      'XAMD places Expansion/Reversal (X) in Q1, shifting Accumulation to Q2, Manipulation to Q3, and Distribution to Q4.',
      'XAMD removes Q4 from the trading day entirely.',
      'XAMD forces Q1 to always remain sideways consolidation.',
      'XAMD only applies to monthly charts and never intraday.',
    ],
    correctIndex: 0,
    explanation:
      'When early spillover or reversal occurs in Q1 (X), the remaining A-M-D sequence shifts one quarter forward into Q2-Q3-Q4.',
  },
  {
    question: 'Why must seasonal tendencies be treated as background context rather than standalone trade signals?',
    context: 'Review Section 5 empirical limits on multi-year averages.',
    options: [
      'A seasonal curve averages many historical years; individual years regularly diverge sharply due to current rates, policy, and earnings catalysts.',
      'Seasonal charts predict every daily candle color with 100% accuracy.',
      'Seasonal tendencies override all market structure shifts and liquidity sweeps.',
      'Seasonal averages only cover 1-minute futures ticks.',
    ],
    correctIndex: 0,
    explanation:
      'Multi-year averages summarize past tendencies, not guarantees for the active year; live structure and liquidity confirmation remain mandatory.',
  },
  {
    question: 'What creates Quarterly Overfitting when reviewing finished charts?',
    context: 'Check Section 7 verification traps.',
    options: [
      'Switching freely among 6-hour, 90-minute, 22.5-minute, and 5.6-minute blocks until some arbitrary Q2 line aligns with a past turn.',
      'Declaring one primary cycle scale and timezone before the session begins.',
      'Recording range-bound sessions where Q3 failed to expand.',
      'Pairing Quarterly SMT with clear displacement and a defined stop.',
    ],
    correctIndex: 0,
    explanation:
      'Cherry-picking whichever fractal subdivision looks best in hindsight makes random price action look timed; lock the cycle scale beforehand.',
  },
  {
    question: 'What defines the Yearly, Weekly, and Daily True Open benchmarks in Quarterly Theory?',
    context: 'Verify Q2 anchor points in Sections 2 and 3.',
    options: [
      'Start of Q2: April 1 (Yearly), Tuesday 00:00 ET (Weekly), and 00:00 ET Midnight (Daily 6-hour cycle).',
      'January 1, Monday 00:00 ET, and 18:00 ET.',
      'December 31, Friday close, and 16:00 ET.',
      'The highest price printed during Q1 of each cycle.',
    ],
    correctIndex: 0,
    explanation:
      'Each cycle places its True Open at the beginning of Q2 so Q1 acts as initial accumulation/spillover before Q2 tests liquidity.',
  },
];
