import type { CurriculumSource } from '../curriculumReview';
import type { ChapterQuizQuestion } from './chapterQuizzes';
import data from './timeframeSelectionDocument.json';

export interface TimeframeSelectionBlock {
  type: 'paragraph' | 'list' | 'table' | 'callout' | 'definition' | 'formula';
  text?: string;
  items?: string[];
  rows?: string[][];
  name?: string;
  kind?: 'definition' | 'formula' | 'heuristic';
}

export interface TimeframeSelectionSection {
  number: number;
  icon: string;
  title: string;
  blocks: TimeframeSelectionBlock[];
}

export const timeframeSelectionDocument = data as {
  h1: string;
  seoTitle: string;
  metaDescription: string;
  quickAnswer: string;
  takeaways: string[];
  sections: TimeframeSelectionSection[];
  faqs: { question: string; answer: string }[];
};

export const timeframeSelectionPath = '/learn/core-content-month-3-institutional-sponsorship-and-traps/';

export const timeframeSelectionDates = {
  published: { iso: '2026-10-15', label: '15 October 2026' },
  updated: { iso: '2026-12-01', label: '1 December 2026' },
};

export const timeframeSelectionSources: CurriculumSource[] = [
  {
    title: 'ICT Core Content Month 3 — Institutional Sponsorship, Timeframe Alignment & Retail Traps',
    url: 'https://learnsmc.xyz/learn/core-content-month-3-institutional-sponsorship-and-traps/',
    scope:
      'Preserves all baseline 39.1–39.4 evidence boundaries on top-down scale hierarchy, sample-relative displacement, trendline phantoms, and classical chart patterns.',
  },
  {
    title: 'LearnSMC Top-Down Analysis & Market Structure Shift Studies',
    url: 'https://learnsmc.xyz/learn/the-complete-ict-top-down-model-and-execution-blueprint/',
    scope:
      'Connects timeframe pairing selection (Swing, Day Trade, Scalp) to verified MSS displacement and defined invalidation.',
  },
  {
    title: 'LearnSMC Displacement & Fair Value Gap Geometry Reference',
    url: 'https://learnsmc.xyz/learn/why-candles-form-and-how-displacement-arises/',
    scope:
      'Defines body-size expansion and three-candle non-overlap relative to prior candle samples.',
  },
];

export const timeframeSelectionQuizzes: Omit<ChapterQuizQuestion, 'id'>[] = [
  {
    question: 'Which timeframe pairing is best matched for an Intraday Day-Trading study horizon?',
    context: 'Select a coherent Bias → Bridge → Execution stack.',
    options: [
      'Daily / 4H context → 1H bridge → 15m / 5m execution.',
      'Monthly context → 1-second tick execution with no intermediate chart.',
      '1-minute context → Weekly execution.',
      'Switch randomly across 12 timeframes until one supports a buy.',
    ],
    correctIndex: 0,
    explanation:
      'Daily/4H frames session bias and key PD arrays, 1H bridges intraday swings, and 15m/5m supplies clear triggers and invalidation.',
  },
  {
    question: 'What does Section 39.2 state about "Institutional Sponsorship" on a candlestick chart?',
    context: 'Separate observable price geometry from unverified participant claims.',
    options: [
      'It is a model interpretation of large bodies, FVGs, or fast breaks; candle geometry alone cannot identify a bank or verify its inventory.',
      'Every large candle body displays the exact bank desk ID and order size.',
      'Choppy candles prove zero institutions are trading that day.',
      'A 3-candle FVG guarantees the middle candle never traded through that price range.',
    ],
    correctIndex: 0,
    explanation:
      'Displacement is measurable relative to a prior sample, but OHLC bars alone never identify specific institutions or prove their resting inventory.',
  },
  {
    question: 'How should a researcher study a "Trendline Phantom" without introducing hindsight bias?',
    context: 'Apply the pre-commitment rule from Section 39.3.',
    options: [
      'Record the exact pivots and wick-vs.-close breach rule before price arrives, then log continuations, reversals, and dull follow-throughs equally.',
      'Wait until after a reversal happens, then redraw the trendline so it touches the exact turn.',
      'Count wick breaks as valid on winning trades and invalid on losing trades.',
      'Assume every trendline break reveals the exact stop-order count below it.',
    ],
    correctIndex: 0,
    explanation:
      'Moving pivots after the event inflates apparent accuracy; pre-committing pivots and breach definitions keeps the study testable.',
  },
  {
    question: 'When a bullish 5-minute Head & Shoulders neckline breakout forms directly beneath an unmitigated bearish 4H FVG, what is the primary trap risk?',
    context: 'Evaluate cross-timeframe alignment.',
    options: [
      'The 5m breakout can serve as short-lived liquidity or a retracement straight into higher-timeframe bearish resistance.',
      'The 5m pattern automatically deletes the 4H Fair Value Gap.',
      'Retail necklines always reverse 100% of higher-timeframe trends.',
      'You should widen your 5m stop above the Monthly high to avoid getting stopped out.',
    ],
    correctIndex: 0,
    explanation:
      'Lower-timeframe breakout patterns running directly into opposing higher-timeframe PD arrays carry elevated trap risk unless HTF structure shifts.',
  },
  {
    question: 'What is "timeframe hopping," and why does it hurt consistency?',
    context: 'Maintain scale discipline during live sessions.',
    options: [
      'Dropping to smaller and smaller timeframes solely to find a pattern that justifies a trade you already wanted to take.',
      'Checking the Daily chart once before London Open and executing on the 15-minute chart.',
      'Recording contradiction rules before dropping from 4H to 15m.',
      'Using a 1H bridge chart between Daily context and 5m execution.',
    ],
    correctIndex: 0,
    explanation:
      'Changing chart scale mid-session to manufacture conviction overrides your higher-timeframe filter and breaks sample consistency.',
  },
];
