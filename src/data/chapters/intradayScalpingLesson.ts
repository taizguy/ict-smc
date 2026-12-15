import type { CurriculumSource } from '../curriculumReview';
import type { ChapterQuizQuestion } from './chapterQuizzes';
import data from './intradayScalpingDocument.json';

export interface IntradayScalpingBlock {
  type: 'paragraph' | 'list' | 'table' | 'callout' | 'definition' | 'formula';
  text?: string;
  tone?: 'key' | 'level' | 'confirm' | 'warn';
  items?: string[];
  rows?: string[][];
  name?: string;
  kind?: 'definition' | 'formula' | 'heuristic';
}

export interface IntradayScalpingSection {
  number: number;
  anchorId?: string;
  icon: string;
  title: string;
  blocks: IntradayScalpingBlock[];
}

export const intradayScalpingDocument = data as {
  h1: string;
  seoTitle: string;
  metaDescription: string;
  quickAnswer: string;
  takeaways: string[];
  sections: IntradayScalpingSection[];
  faqs: { question: string; answer: string }[];
};

export const intradayScalpingPath = '/learn/ict-charter-model-1-intraday-scalping/';

export const intradayScalpingDates = {
  published: { iso: '2026-12-15', label: '15 December 2026' },
  updated: { iso: '2026-12-15', label: '15 December 2026' },
};

export const intradayScalpingSources: CurriculumSource[] = [
  {
    title: 'LearnSMC Chapter 74 — Intraday Scalping: Session Frameworks',
    url: 'https://learnsmc.xyz/learn/ict-charter-model-1-intraday-scalping/',
    scope:
      'Compares intraday scalping and session-day frameworks, split-order risk budgets, OTE/FVG execution, Asian Range & London Judas Swing, ADR limits, and news blackouts.',
  },
  {
    title: 'LearnSMC Chapter 38 — ICT Kill Zones: London, NY AM & Silver Bullet',
    url: 'https://learnsmc.xyz/learn/kill-zones-explained/',
    scope: 'Defines America/New_York Kill Zone windows and liquidity transitions.',
  },
];

export const intradayScalpingQuizzes: Omit<ChapterQuizQuestion, 'id'>[] = [
  {
    question: 'If a single trade idea has a total risk budget of 90 units and you place 3 split entry orders, how much should each order risk?',
    context: 'Review Section 1 on dividing a single idea risk allowance.',
    options: [
      '30 units per order (90 total before costs).',
      '90 units per order (270 total).',
      '45 units per order.',
      'Risk is unlimited on the third order.',
    ],
    correctIndex: 0,
    explanation: 'Multiple orders on one thesis share one combined risk budget; risking 90 on each triples total exposure.',
  },
  {
    question: 'What is the difference between a partial exit and a stop modification?',
    context: 'Check Section 3 on profit target metrics.',
    options: [
      'A partial exit realizes profit or loss on the closed portion, whereas a stop modification only changes remaining open exposure.',
      'Both realize the full trade profit immediately.',
      'A stop modification closes 50% of the position.',
      'Partial exits eliminate spread and slippage.',
    ],
    correctIndex: 0,
    explanation: 'Moving a stop changes future risk on the remaining size without booking realized PnL.',
  },
  {
    question: 'What does Average Daily Range (ADR) actually measure?',
    context: 'Review Section 6 on NY Open continuation and ADR.',
    options: [
      'The mean of completed daily high–low ranges over a chosen lookback sample—not a guaranteed ceiling.',
      'A hard algorithmic wall that always reverses price at 90%–100%.',
      'The exact pip distance of every 5-minute candle.',
      'The overnight swap rate.',
    ],
    correctIndex: 0,
    explanation: 'ADR is a historical sample average; strong expansion days can exceed 100% of ADR.',
  },
  {
    question: 'Does a London session expansion force New York to continue in the same direction?',
    context: 'Review Section 6 on London-to-NY handoff.',
    options: [
      'No; write both continuation and failure conditions before the New York session opens.',
      'Yes; New York must always continue London.',
      'Yes; unless an Asian range is wider than 100 pips.',
      'No; New York always reverses London.',
    ],
    correctIndex: 0,
    explanation: 'Session handoffs are conditional; NY can continue, consolidate, or reverse London depending on liquidity.',
  },
  {
    question: 'Why does the news protocol emphasize checking the calendar and allowing "no-entry" outcomes?',
    context: 'Review Section 7 on high-impact news execution.',
    options: [
      'Spreads widen and slippage spikes during releases, so sitting out or skipping whipsaws protects capital.',
      'Every news candle guarantees a clean FVG fill.',
      'Fixed 5-minute timers eliminate spread widening.',
      'News releases only affect weekly charts.',
    ],
    correctIndex: 0,
    explanation: 'Staying out is a valid decision; normal spreads and clean fills are never guaranteed during major releases.',
  },
];
