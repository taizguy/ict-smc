import type { CurriculumSource } from '../curriculumReview';
import type { ChapterQuizQuestion } from './chapterQuizzes';
import data from './swingPositionCotDocument.json';

export interface SwingPositionCotBlock {
  type: 'paragraph' | 'list' | 'table' | 'callout' | 'definition' | 'formula';
  text?: string;
  tone?: 'key' | 'level' | 'confirm' | 'warn';
  items?: string[];
  rows?: string[][];
  name?: string;
  kind?: 'definition' | 'formula' | 'heuristic';
}

export interface SwingPositionCotSection {
  number: number;
  anchorId?: string;
  icon: string;
  title: string;
  blocks: SwingPositionCotBlock[];
}

export const swingPositionCotDocument = data as {
  h1: string;
  seoTitle: string;
  metaDescription: string;
  quickAnswer: string;
  takeaways: string[];
  sections: SwingPositionCotSection[];
  faqs: { question: string; answer: string }[];
};

export const swingPositionCotPath = '/learn/ict-charter-model-3-swing-trading-cot/';

export const swingPositionCotDates = {
  published: { iso: '2026-12-15', label: '15 December 2026' },
  updated: { iso: '2026-12-15', label: '15 December 2026' },
};

export const swingPositionCotSources: CurriculumSource[] = [
  {
    title: 'LearnSMC Chapter 76 — Swing and Position Trading: Study Frameworks',
    url: 'https://learnsmc.xyz/learn/ict-charter-model-3-swing-trading-cot/',
    scope:
      'Compares swing (Model 3), macro position (Model 4), and shorter-horizon Models 10–12, covering CFTC COT lag discipline, 4H refinement, seasonality, and pyramid risk.',
  },
  {
    title: 'LearnSMC Chapter 53 — CFTC Commitment of Traders (COT) Reports',
    url: 'https://learnsmc.xyz/learn/core-content-month-6-swing-trading-mastery/',
    scope: 'Details commercial vs. non-commercial net positioning and open interest.',
  },
];

export const swingPositionCotQuizzes: Omit<ChapterQuizQuestion, 'id'>[] = [
  {
    question: 'In historical replay, why must you separate the COT snapshot date from its publication timestamp?',
    context: 'Review Section 2 on the CFTC COT Engine.',
    options: [
      'COT is delayed; using data before it was actually published creates lookahead bias.',
      'COT is a live tick-by-tick order book.',
      'Publication dates are always identical to snapshot dates.',
      'Commercial net-long readings guarantee an immediate rally.',
    ],
    correctIndex: 0,
    explanation: 'Only releases already published at the decision timestamp are valid in replay.',
  },
  {
    question: 'What is true about pyramiding additional units onto an open swing or position trade?',
    context: 'Check Section 8 on seasonal tendencies and pyramid scaling.',
    options: [
      'Pyramiding increases exposure, so you must recalculate combined loss under actual stop and gap assumptions.',
      'Unrealized profit is identical to realized cash.',
      'Scaling guarantees exponential returns.',
      'Pyramiding removes overnight swap and gap risk.',
    ],
    correctIndex: 0,
    explanation: 'Adding positions increases total capital at risk if a gap or reversal hits all legs.',
  },
  {
    question: 'Are calendar quarters (March, June, September, December) the same as a 60-trading-day rolling lookback?',
    context: 'Review Section 6 on calendar quarters vs. rolling windows.',
    options: [
      'No; they are different measurements, and quarterly shifts do not always align with fixed calendar dates.',
      'Yes; both always span 60 calendar days.',
      'Yes; central banks must reverse price on quarter-end.',
      'Rolling windows ignore price extremes.',
    ],
    correctIndex: 0,
    explanation: 'Select and freeze the measurement window before evaluating a structural turn.',
  },
  {
    question: 'What is the Stage, Setup, and Pattern triad in Section 7?',
    context: 'Review Section 7 on organizing a multi-timeframe study.',
    options: [
      'A three-level framework (broad context, reference region, narrower event) that still requires explicit timeframes and failure rules.',
      'An automated execution bot.',
      'A guarantee that every MSS and FVG will succeed.',
      'A replacement for stop-loss sizing.',
    ],
    correctIndex: 0,
    explanation: 'No entry is a valid outcome when the specified pattern never completes.',
  },
  {
    question: 'Why must Models 10, 11, and 12 keep separate journal columns?',
    context: 'Review Section 12 on comparing models without mixing rules.',
    options: [
      'Each model has its own horizon, qualifying sequence, stop-reduction rule, and target convention.',
      'Because all three models use the exact same 20-pip target.',
      'Because currency pips convert directly 1:1 into index points.',
      'To hide losing and unfilled examples.',
    ],
    correctIndex: 0,
    explanation: 'Separating rules prevents silent rule-blending and preserves auditable expectancy.',
  },
];
