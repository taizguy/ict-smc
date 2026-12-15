import type { CurriculumSource } from '../curriculumReview';
import type { ChapterQuizQuestion } from './chapterQuizzes';
import data from './obsidianModelDocument.json';

export interface ObsidianModelBlock {
  type: 'paragraph' | 'list' | 'table' | 'callout' | 'definition' | 'formula';
  text?: string;
  tone?: 'key' | 'level' | 'confirm' | 'warn';
  items?: string[];
  rows?: string[][];
  name?: string;
  kind?: 'definition' | 'formula' | 'heuristic';
}

export interface ObsidianModelSection {
  number: number;
  icon: string;
  title: string;
  blocks: ObsidianModelBlock[];
}

export const obsidianModelDocument = data as {
  h1: string;
  seoTitle: string;
  metaDescription: string;
  quickAnswer: string;
  takeaways: string[];
  sections: ObsidianModelSection[];
  faqs: { question: string; answer: string }[];
};

export const obsidianModelPath = '/learn/ict-2026-obsidian-model/';

export const obsidianModelDates = {
  published: { iso: '2026-12-15', label: '15 December 2026' },
  updated: { iso: '2026-12-15', label: '15 December 2026' },
};

export const obsidianModelSources: CurriculumSource[] = [
  {
    title: 'LearnSMC Chapter 73 — Obsidian Model: Context and Anchors',
    url: 'https://learnsmc.xyz/learn/ict-2026-obsidian-model/',
    scope:
      'Covers daily reference anchors, 07:00–09:00 NY pre-market framing, time-stamped range versioning, invalidation above daily CE, and No-Fill vs. Filled-Failure logging.',
  },
  {
    title: 'LearnSMC Chapter 43 — ICT 7–9 AM Pre-Market Range',
    url: 'https://learnsmc.xyz/learn/nq-es-premarket-session-rules-morning-engine/',
    scope: 'Defines the completed 07:00–09:00 NY pre-market dealing interval.',
  },
];

export const obsidianModelQuizzes: Omit<ChapterQuizQuestion, 'id'>[] = [
  {
    question: 'In the worked Obsidian example (anchor low 100), what happens to the range midpoint when the post-open high revises from 120 to 124?',
    context: 'Review Section 6 on versioning the range when a new high forms.',
    options: [
      'Width expands from 20 to 24 and the 50% midpoint shifts from 110 to 112, requiring a new time-stamped version.',
      'The midpoint stays permanently locked at 110.',
      'The pre-market low must be deleted from the chart.',
      'Both versions represent the exact same entry price.',
    ],
    correctIndex: 0,
    explanation: 'Revising the high from 120 to 124 changes the range width and midpoint; logging both timestamps preserves what was known at each moment.',
  },
  {
    question: 'If a bearish Obsidian rule requires a return to 121, and price drops from 120 to 116 without touching 121, how should it be logged?',
    context: 'Check Section 7 on missing returns vs. failed returns.',
    options: [
      'As No Fill (missing return)—never as a paper profit.',
      'As a full winning trade.',
      'As a filled stop-out.',
      'As a guaranteed continuation.',
    ],
    correctIndex: 0,
    explanation: 'Untouched limit orders are No Fill; counting directional moves that missed your entry inflates backtest expectancy.',
  },
  {
    question: 'What invalidates the bearish Obsidian expectation in the worked example (daily reference 120–128, CE 124)?',
    context: 'Review Section 4 on failure conditions.',
    options: [
      'Continued candle-body closes above 124 (the daily CE invalidation).',
      'A single wick dipping to 119.50.',
      'A 1-point pause at 09:35 NY.',
      'Observing the 07:00–09:00 NY pre-market range.',
    ],
    correctIndex: 0,
    explanation: 'Sustained body closes above the declared daily CE invalidation conflict with the bearish thesis.',
  },
  {
    question: 'Why must the directional scenario be written before the morning protraction occurs?',
    context: 'Review Section 5 on pre-declaring the scenario.',
    options: [
      'It anchors the model to a verifiable sequence (daily zone, pre-market range, destination) instead of hindsight storytelling.',
      'It forces the market to reverse at 09:30 NY.',
      'It eliminates the need for a stop loss.',
      'It guarantees a fill on every retracement.',
    ],
    correctIndex: 0,
    explanation: 'Pre-declaring the three references prevents fitting a narrative after price has already moved.',
  },
  {
    question: 'Is the Obsidian Model simply any Order Block, any FVG, or a fixed Fibonacci ratio?',
    context: 'Review Section 1 on model context.',
    options: [
      'No; it combines higher-timeframe daily context, morning protraction, and a conditional intraday return.',
      'Yes, any 1-minute Order Block qualifies.',
      'Yes, it only uses a 61.8% Fibonacci level.',
      'It ignores higher-timeframe context completely.',
    ],
    correctIndex: 0,
    explanation: 'Without the daily reference and session sequence, a model name alone supplies no trade context.',
  },
];
