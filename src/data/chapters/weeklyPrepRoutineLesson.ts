import type { CurriculumSource } from '../curriculumReview';
import type { ChapterQuizQuestion } from './chapterQuizzes';
import data from './weeklyPrepRoutineDocument.json';

export interface WeeklyPrepRoutineBlock {
  type: 'paragraph' | 'list' | 'table' | 'callout' | 'definition' | 'formula';
  text?: string;
  tone?: 'key' | 'level' | 'confirm' | 'warn';
  items?: string[];
  rows?: string[][];
  name?: string;
  kind?: 'definition' | 'formula' | 'heuristic';
}

export interface WeeklyPrepRoutineSection {
  number: number;
  icon: string;
  title: string;
  blocks: WeeklyPrepRoutineBlock[];
}

export const weeklyPrepRoutineDocument = data as {
  h1: string;
  seoTitle: string;
  metaDescription: string;
  quickAnswer: string;
  takeaways: string[];
  sections: WeeklyPrepRoutineSection[];
  faqs: { question: string; answer: string }[];
};

export const weeklyPrepRoutinePath = '/learn/weekly-preparation-routine/';

export const weeklyPrepRoutineDates = {
  published: { iso: '2026-12-08', label: '8 December 2026' },
  updated: { iso: '2026-12-08', label: '8 December 2026' },
};

export const weeklyPrepRoutineSources: CurriculumSource[] = [
  {
    title: 'LearnSMC Chapter 89 — Weekly Market Preparation Routine',
    url: 'https://learnsmc.xyz/learn/weekly-preparation-routine/',
    scope:
      'Covers the 45-minute weekend top-down workflow: macro calendar and holiday triage, HTF framing, two-sided If-Then maps, watchlist capping, and timestamped snapshots.',
  },
  {
    title: 'LearnSMC Chapter 51 — Top-Down Analysis Blueprint',
    url: 'https://learnsmc.xyz/learn/the-complete-ict-top-down-model-and-execution-blueprint/',
    scope:
      'Connects Monthly, Weekly, Daily, and intraday structure alignment inside a multi-timeframe study routine.',
  },
  {
    title: 'LearnSMC Chapter 90 — Trade Journaling: Replay and One-Model Review',
    url: 'https://learnsmc.xyz/learn/ict-replay-journaling-one-model-study/',
    scope:
      'Shows how weekend snapshots feed pre-outcome journal records without hindsight rewriting.',
  },
];

export const weeklyPrepRoutineQuizzes: Omit<ChapterQuizQuestion, 'id'>[] = [
  {
    question: 'What is the very first step in a structured weekend market preparation routine?',
    context: 'Review Section 2 on Stage 1 macro triage.',
    options: [
      'Check the weekly economic calendar for CPI/FOMC/NFP releases, bank holidays, shortened sessions, and intermarket benchmarks.',
      'Draw 25 support lines on a 1-minute chart.',
      'Place pending limit orders across 10 pairs before checking news.',
      'Predict exact Friday closing prices for every currency pair.',
    ],
    correctIndex: 0,
    explanation:
      'Auditing news catalysts, holidays, and intermarket context first prevents building technical plans blind to scheduled volatility or thin-volume sessions.',
  },
  {
    question: 'Why should weekend preparation map two-sided If-Then scenarios instead of one directional prediction?',
    context: 'Check Section 4 on conditional scenarios.',
    options: [
      'Two-sided maps prepare objective responses if price invalidates Scenario A, preventing stubborn bias and forced trades.',
      'Markets always rally on Monday and drop on Wednesday.',
      'Two-sided scenarios let you trade both long and short at the exact same entry tick.',
      'Single-direction bias is required only on stock indices.',
    ],
    correctIndex: 0,
    explanation:
      'Conditional If-Then branches tell you when bullish conditions apply, when bearish conditions apply, and when chop requires standing aside.',
  },
  {
    question: 'What is the recommended maximum size for an active weekly watchlist?',
    context: 'Review Section 5 on watchlist focus.',
    options: [
      '2 to 4 clean instruments so each receives 10–15 minutes of deep focus without correlated clutter.',
      '12 to 18 correlated pairs monitored simultaneously.',
      'Only whichever asset moved the most in the last 10 minutes.',
      'Every symbol offered by your broker.',
    ],
    correctIndex: 0,
    explanation:
      'Capping the watchlist at 2–4 clean assets concentrates attention and reduces correlated risk stacking.',
  },
  {
    question: 'Why should you save a timestamped Sunday chart snapshot before updating levels mid-week?',
    context: 'Review Section 6 on revision discipline.',
    options: [
      'Preserving the original Sunday map prevents hindsight rewriting and lets you audit how your weekend framing actually performed.',
      'Brokers require a Sunday PNG upload before opening trades on Monday.',
      'Deleting old lines removes spread costs on Tuesday.',
      'Mid-week market conditions never invalidate higher-timeframe bias.',
    ],
    correctIndex: 0,
    explanation:
      'Archiving pre-week snapshots separately from mid-week updates keeps your study journal honest and reproducible.',
  },
  {
    question: 'How should levels be organized across a three-chart workspace?',
    context: 'Review Section 5 and the three-chart figure.',
    options: [
      'Separate HTF Context (Weekly/Daily), Session Reference, and Execution charts while keeping each level’s origin label intact.',
      'Draw every weekly, daily, and 1-minute rectangle onto one single execution chart.',
      'Hide all higher-timeframe highs and lows once Monday opens.',
      'Use different brokers on each monitor.',
    ],
    correctIndex: 0,
    explanation:
      'Separating context, session, and execution charts keeps live order timing clean while preserving higher-timeframe awareness.',
  },
];
