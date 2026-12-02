import type { CurriculumSource } from '../curriculumReview';
import type { ChapterQuizQuestion } from './chapterQuizzes';
import data from './stdDevProjectionsDocument.json';

export interface StdDevProjectionsBlock {
  type: 'paragraph' | 'list' | 'table' | 'callout' | 'definition' | 'formula';
  text?: string;
  items?: string[];
  rows?: string[][];
  name?: string;
  kind?: 'definition' | 'formula' | 'heuristic';
}

export interface StdDevProjectionsSection {
  number: number;
  icon: string;
  title: string;
  blocks: StdDevProjectionsBlock[];
}

export const stdDevProjectionsDocument = data as {
  h1: string;
  seoTitle: string;
  metaDescription: string;
  quickAnswer: string;
  takeaways: string[];
  sections: StdDevProjectionsSection[];
  faqs: { question: string; answer: string }[];
};

export const stdDevProjectionsPath = '/learn/standard-deviation-projections/';

export const stdDevProjectionsDates = {
  published: { iso: '2026-12-02', label: '2 December 2026' },
  updated: { iso: '2026-12-02', label: '2 December 2026' },
};

export const stdDevProjectionsSources: CurriculumSource[] = [
  {
    title: 'LearnSMC Standard Deviation Projections Study Guide',
    url: 'https://learnsmc.xyz/learn/standard-deviation-projections/',
    scope:
      'Defines linear manipulation-leg and CBDR Fibonacci projections (-1.0, -2.0, -2.5, -4.0), orientation verification, and invalidation boundaries.',
  },
  {
    title: 'LearnSMC Dealing Ranges & Equilibrium Marking',
    url: 'https://learnsmc.xyz/learn/dealing-range-marking/',
    scope:
      'Establishes the 0 / 0.5 / 1 range partition rules and consistent wick vs. body anchoring conventions.',
  },
  {
    title: 'LearnSMC Market Alchemy: Studying All-Time Highs',
    url: 'https://learnsmc.xyz/learn/market-alchemy-trading-all-time-highs-ath/',
    scope:
      'Demonstrates linear gap-replication arithmetic (-6.5 to -8.0) when no historical overhead resistance exists.',
  },
];

export const stdDevProjectionsQuizzes: Omit<ChapterQuizQuestion, 'id'>[] = [
  {
    question: 'What do ICT "standard deviation" projections actually compute on a chart?',
    context: 'Distinguish linear chart geometry from population statistics.',
    options: [
      'Linear multiples (-1.0, -2.0, -2.5, -4.0) of a selected reference range such as a manipulation leg or CBDR.',
      'The statistical population variance of the last 500 daily percentage returns.',
      'A 95% probability confidence band guaranteeing price will reverse at -2.0.',
      'An exponential moving average envelope.',
    ],
    correctIndex: 0,
    explanation:
      'ICT SD projections replicate a chosen price leg linearly using a two-point Fibonacci tool; they do not compute statistical sigma.',
  },
  {
    question: 'In a bullish expansion setup (P1 = 20,100.00 sweep low, P0 = 20,140.00 inner high, range = 40.00), what is the -2.5 projection price?',
    context: 'Apply P(r) = P0 + r × (P1 - P0).',
    options: [
      '20,240.00',
      '20,200.00',
      '20,180.00',
      '20,000.00',
    ],
    correctIndex: 0,
    explanation:
      'P(-2.5) = 20,140.00 + (-2.5) × (20,100.00 - 20,140.00) = 20,140.00 + 2.5 × 40.00 = 20,240.00.',
  },
  {
    question: 'Which label sits on the manipulation sweep extreme where a break invalidates the projection premise?',
    context: 'Verify Fib 0 vs. Fib 1 orientation.',
    options: [
      'Fib 1.0 sits at the manipulation sweep origin; Fib 0.0 sits at the inner pivot toward the expansion.',
      'Fib -4.0 sits at the origin sweep.',
      'Fib 0.0 sits at the sweep origin and Fib -2.0 sits inside the sweep.',
      'Label placement does not matter if log scale is enabled.',
    ],
    correctIndex: 0,
    explanation:
      'Keeping Fib 1 at the origin sweep and Fib 0 at the inner pivot ensures negative ratios (-1, -2, -2.5, -4) project forward in the expansion direction.',
  },
  {
    question: 'What happens if price slams through the -2.5 level on strong full-bodied displacement without a lower-timeframe Market Structure Shift?',
    context: 'Avoid blind counter-trend fading.',
    options: [
      'The reversal hypothesis at -2.0/-2.5 has not confirmed; attention shifts toward -4.0 or standing aside rather than blindly fading.',
      'You double your counter-trend position size because -2.5 is guaranteed to hold.',
      'You reverse the Fib 0 and Fib 1 anchors immediately.',
      'The chart automatically reverts to equilibrium.',
    ],
    correctIndex: 0,
    explanation:
      'A projection level is a location to inspect, never an automatic fade signal; strong displacement past -2.5 signals continued expansion toward -4.0.',
  },
  {
    question: 'When is a manipulation-leg projection premise considered structurally invalidated?',
    context: 'Define failure before entry.',
    options: [
      'When price breaks back beyond the Fib 1 manipulation origin extreme before delivering the expected move.',
      'Whenever price pauses at the -1.0 level for two candles.',
      'Whenever the range width is an even number.',
      'Only after the -4.0 level is touched.',
    ],
    correctIndex: 0,
    explanation:
      'Breaking back through the Fib 1 sweep origin invalidates the manipulation-leg premise and must be logged rather than replaced retroactively.',
  },
];
