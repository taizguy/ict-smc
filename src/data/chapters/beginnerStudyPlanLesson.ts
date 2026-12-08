import type { CurriculumSource } from '../curriculumReview';
import type { ChapterQuizQuestion } from './chapterQuizzes';
import data from './beginnerStudyPlanDocument.json';

export interface BeginnerStudyPlanBlock {
  type: 'paragraph' | 'list' | 'table' | 'callout' | 'definition' | 'formula';
  text?: string;
  tone?: 'key' | 'level' | 'confirm' | 'warn';
  items?: string[];
  rows?: string[][];
  name?: string;
  kind?: 'definition' | 'formula' | 'heuristic';
}

export interface BeginnerStudyPlanSection {
  number: number;
  icon: string;
  title: string;
  blocks: BeginnerStudyPlanBlock[];
}

export const beginnerStudyPlanDocument = data as {
  h1: string;
  seoTitle: string;
  metaDescription: string;
  quickAnswer: string;
  takeaways: string[];
  sections: BeginnerStudyPlanSection[];
  faqs: { question: string; answer: string }[];
};

export const beginnerStudyPlanPath = '/learn/2026-onboarding-from-vision-to-execution/';

export const beginnerStudyPlanDates = {
  published: { iso: '2026-10-15', label: '15 October 2026' },
  updated: { iso: '2026-12-08', label: '8 December 2026' },
};

export const beginnerStudyPlanSources: CurriculumSource[] = [
  {
    title: 'LearnSMC Chapter 92 — Beginner Study Plan: A Trading Roadmap',
    url: 'https://learnsmc.xyz/learn/2026-onboarding-from-vision-to-execution/',
    scope:
      'Covers foundational sequence (OHLC, structure, liquidity, plan), three-chart workspace separation, five-field daily logs, worked 100/120 example, and three end-of-session audit checks.',
  },
  {
    title: 'LearnSMC Chapter 46 — The 12 Weekly Profiles',
    url: 'https://learnsmc.xyz/learn/the-12-weekly-profiles/',
    scope:
      'Explains weekly profile scenarios as conditional context rather than weekday directional promises.',
  },
  {
    title: 'LearnSMC Chapter 90 — Trade Journaling: Replay and One-Model Review',
    url: 'https://learnsmc.xyz/learn/ict-replay-journaling-one-model-study/',
    scope:
      'Connects beginner daily observation logs to structured one-model replay accounting.',
  },
];

export const beginnerStudyPlanQuizzes: Omit<ChapterQuizQuestion, 'id'>[] = [
  {
    question: 'What should a total beginner master first before memorizing dozens of named PD arrays?',
    context: 'Review Section 1 on study sequencing.',
    options: [
      'OHLC candlestick anatomy, market structure, liquidity references, and how to describe one day without borrowing future outcome information.',
      'Trading 10 instruments simultaneously on 15-second charts.',
      'Doubling leverage during CPI releases.',
      'Deleting losing replay sessions from the log.',
    ],
    correctIndex: 0,
    explanation:
      'Foundational price reading, structure, liquidity, and look-ahead-free logging come before specialized entry setups.',
  },
  {
    question: 'In the Section 3 worked example (yesterday’s high 120, low 100, open 108, 09:35 dip to 99 and reclaim to 103), what can you legitimately record at 09:35?',
    context: 'Check the Observation vs. Future table in Section 3.',
    options: [
      'A break below yesterday’s 100 low and a return above it to 103, with continuation to 120 still conditional and unverified.',
      'A guaranteed rally directly to 120.',
      'Proof that yesterday’s 120 high will break within 15 minutes.',
      'That a winning trade to 120 has already occurred.',
    ],
    correctIndex: 0,
    explanation:
      'At 09:35 only the sweep of 100 and reclaim to 103 have happened; 120 remains in the future.',
  },
  {
    question: 'Why does Section 6 recommend keeping three separate charts (Context, Session, Replay)?',
    context: 'Review workspace organization in Section 6.',
    options: [
      'To preserve each level’s origin label (such as previous-day high) without cluttering the execution decision chart.',
      'To display three different random indicators at the same time.',
      'Because brokers forbid drawing lines on daily charts.',
      'To hide higher-timeframe levels during New York open.',
    ],
    correctIndex: 0,
    explanation:
      'Separating jobs across three charts keeps decision charts clean while keeping reference origins clear.',
  },
  {
    question: 'What are the three end-of-session questions that determine whether a replay practice succeeded?',
    context: 'Review Section 8 on practice completion.',
    options: [
      'Did I use future information, did I change the reference, and could another learner reproduce my description?',
      'Did I make money, how fast was the candle, and how many indicators did I add?',
      'Did I double my account and predict every weekday candle?',
      'Did I skip logging no-trade days?',
    ],
    correctIndex: 0,
    explanation:
      'A beginner practice session succeeds on look-ahead integrity and reproducibility, even with zero simulated trades.',
  },
  {
    question: 'Does a trading macro window (e.g., an America/New_York timing window) tell you which direction to trade?',
    context: 'Review Section 2 and the FAQs.',
    options: [
      'No. A macro specifies when to observe price behavior, not a bullish or bearish directional bias.',
      'Yes, every macro window is automatically bullish.',
      'Yes, macros guarantee reversals on Mondays.',
      'Only when trading holiday shortened sessions.',
    ],
    correctIndex: 0,
    explanation:
      'Time windows focus attention on active liquidity intervals; direction still depends on context and price confirmation.',
  },
];
