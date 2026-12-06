import type { CurriculumSource } from '../curriculumReview';
import type { ChapterQuizQuestion } from './chapterQuizzes';
import data from './candleRangeTheoryDocument.json';

export interface CandleRangeTheoryBlock {
  type: 'paragraph' | 'list' | 'table' | 'callout' | 'definition' | 'formula';
  text?: string;
  tone?: 'key' | 'level' | 'confirm' | 'warn';
  items?: string[];
  rows?: string[][];
  name?: string;
  kind?: 'definition' | 'formula' | 'heuristic';
}

export interface CandleRangeTheorySection {
  number: number;
  icon: string;
  title: string;
  blocks: CandleRangeTheoryBlock[];
}

export const candleRangeTheoryDocument = data as {
  h1: string;
  seoTitle: string;
  metaDescription: string;
  quickAnswer: string;
  takeaways: string[];
  sections: CandleRangeTheorySection[];
  faqs: { question: string; answer: string }[];
};

export const candleRangeTheoryPath = '/learn/candle-range-theory-crt-strategy/';

export const candleRangeTheoryDates = {
  published: { iso: '2026-10-15', label: '15 October 2026' },
  updated: { iso: '2026-12-06', label: '6 December 2026' },
};

export const candleRangeTheorySources: CurriculumSource[] = [
  {
    title: 'LearnSMC Chapter 62 — Candle Range Theory: Boundaries and Tests (Sections 54.1–54.3)',
    url: 'https://learnsmc.xyz/learn/candle-range-theory-crt-strategy/',
    scope:
      'Frames completed-candle High/Low/Equilibrium conventions, sweep-and-return vs. outside-close continuation branching, multi-session boundary isolation, and blind replay audit rules.',
  },
  {
    title: 'LearnSMC Dealing Ranges: Marking the Range That Matters',
    url: 'https://learnsmc.xyz/learn/dealing-range-marking/',
    scope:
      'Establishes arithmetic 50% equilibrium, premium/discount halves, and external vs. internal range liquidity.',
  },
  {
    title: 'LearnSMC Candlestick Basics: OHLC, Wicks and Timeframes',
    url: 'https://learnsmc.xyz/learn/candlestick-basics-for-smc/',
    scope:
      'Explains why closed OHLC bars conceal intrabar tick sequence and require lower-timeframe inspection.',
  },
];

export const candleRangeTheoryQuizzes: Omit<ChapterQuizQuestion, 'id'>[] = [
  {
    question: 'What defines the primary boundaries of a Candle Range Theory (CRT) reference bar?',
    context: 'Review Section 1 reference selection.',
    options: [
      'A completed candlestick with an explicitly stated timeframe and session, saving its exact High, Low, and 50% arithmetic midpoint.',
      'An unclosed live 4-hour candle whose high and low are still forming at 08:30 ET.',
      'Any diagonal trendline drawn across three random wicks.',
      'A fixed 100-pip box applied identically across all currency pairs.',
    ],
    correctIndex: 0,
    explanation:
      'Only a closed reference bar supplies non-retroactive High, Low, and Equilibrium boundaries.',
  },
  {
    question: 'If Candle 2 spikes above Candle 1 High (say 120) yet closes its body strongly above 120 (at 124), how should a CRT audit classify it?',
    context: 'Compare sweep vs. continuation in Section 2.',
    options: [
      'As an outside-close continuation breakout—not a return-inside bearish CRT sweep.',
      'As a mandatory short entry back to Candle 1 Low with zero stop-loss.',
      'As proof that the 50% midpoint guarantees an immediate bounce.',
      'As an Asian session range.',
    ],
    correctIndex: 0,
    explanation:
      'Return-inside CRT branches require Candle 2 to close back inside the reference range; sustained closes outside indicate expansion.',
  },
  {
    question: 'Is the 50% midpoint of a saved reference candle automatically equivalent to a Fair Value Gap (FVG)?',
    context: 'Check Section 3 equilibrium rules.',
    options: [
      'No. The midpoint is simply (High + Low) / 2; an FVG requires its own distinct three-candle non-overlapping wick geometry.',
      'Yes, every candle midpoint automatically creates a 3-candle FVG.',
      'Yes, unless Candle 3 trades during London session.',
      'Only when the candle color is green.',
    ],
    correctIndex: 0,
    explanation:
      'Midpoint arithmetic and three-candle imbalance geometry are completely separate chart measurements.',
  },
  {
    question: 'Why must multi-session studies never treat a London session as closed at 08:30 ET while still updating its extreme at noon?',
    context: 'Review Section 3 session stacking.',
    options: [
      'Because shifting cutoff boundaries creates lookahead inconsistency across consecutive sessions.',
      'Because London exchanges shut down permanently at 08:30 ET every morning.',
      'Because 50% midpoints cannot be computed after 09:00 ET.',
      'Because Asian ranges only apply to cryptocurrency.',
    ],
    correctIndex: 0,
    explanation:
      'Consistent, pre-declared America/New_York session cutoffs are mandatory before comparing consecutive ranges.',
  },
  {
    question: 'In an objective blind CRT replay exercise, what happens to the opposing boundary of Candle 1?',
    context: 'Review Section 4 replay protocol.',
    options: [
      'It is treated as a hypothetical objective while expiry, invalidation, costs, and no-entry/continuation outcomes are logged equally.',
      'It is guaranteed to be reached within Candle 3.',
      'It removes the need for a lower-timeframe entry trigger.',
      'It forbids placing stops above Candle 2 wicks.',
    ],
    correctIndex: 0,
    explanation:
      'Opposing bounds are conditional targets—fair testing retains stalled bars and continuation losses without editing them out.',
  },
];
