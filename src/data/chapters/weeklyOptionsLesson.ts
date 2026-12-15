import type { CurriculumSource } from '../curriculumReview';
import type { ChapterQuizQuestion } from './chapterQuizzes';
import data from './weeklyOptionsDocument.json';

export interface WeeklyOptionsBlock {
  type: 'paragraph' | 'list' | 'table' | 'callout' | 'definition' | 'formula';
  text?: string;
  tone?: 'key' | 'level' | 'confirm' | 'warn';
  items?: string[];
  rows?: string[][];
  name?: string;
  kind?: 'definition' | 'formula' | 'heuristic';
}

export interface WeeklyOptionsSection {
  number: number;
  icon: string;
  title: string;
  blocks: WeeklyOptionsBlock[];
}

export const weeklyOptionsDocument = data as {
  h1: string;
  seoTitle: string;
  metaDescription: string;
  quickAnswer: string;
  takeaways: string[];
  sections: WeeklyOptionsSection[];
  faqs: { question: string; answer: string }[];
};

export const weeklyOptionsPath = '/learn/ict-weekly-options-payoffs-and-risk/';

export const weeklyOptionsDates = {
  published: { iso: '2026-12-15', label: '15 December 2026' },
  updated: { iso: '2026-12-15', label: '15 December 2026' },
};

export const weeklyOptionsSources: CurriculumSource[] = [
  {
    title: 'LearnSMC Chapter 79 — Weekly Options: SPX Premium and Risk',
    url: 'https://learnsmc.xyz/learn/ict-weekly-options-payoffs-and-risk/',
    scope:
      'Compares options vs. futures mechanics, SPX cash settlement vs. SPY share delivery, uncovered short-call tail risk, defined-width credit spreads, and break-even math.',
  },
  {
    title: 'LearnSMC Chapter 78 — News Trading: CPI, NFP, FOMC and Volatility',
    url: 'https://learnsmc.xyz/learn/ict-news-volatility-no-trade-framework/',
    scope: 'Details event-driven spread widening and execution uncertainty.',
  },
];

export const weeklyOptionsQuizzes: Omit<ChapterQuizQuestion, 'id'>[] = [
  {
    question: 'In the worked uncovered short call (strike 100, credit 2.5, multiplier 100), what is the terminal payoff at settlement 110 before costs?',
    context: 'Review Section 3 on uncovered short-call payoff arithmetic.',
    options: [
      '-$750 ([2.5 - 10] × 100).',
      '+$250.',
      '-$250.',
      '-$1,000.',
    ],
    correctIndex: 0,
    explanation: 'At 110, intrinsic loss is 10 points offset by 2.5 credit = -7.5 points × 100 = -$750.',
  },
  {
    question: 'For a 100/105 call credit spread receiving 1.2 points (multiplier 100), what are the maximum gain and maximum loss before costs?',
    context: 'Check Section 4 on defined-width credit spreads.',
    options: [
      'Max gain $120 and max loss $380.',
      'Max gain $500 and max loss $120.',
      'Max gain $120 and unbounded max loss.',
      'Max gain $380 and max loss $120.',
    ],
    correctIndex: 0,
    explanation: 'Max gain = 1.2 × 100 = $120; max loss = (5.0 width - 1.2 credit) × 100 = $380.',
  },
  {
    question: 'What is the break-even settlement level for the 100/105 call credit spread receiving 1.2 points before costs?',
    context: 'Review Section 5 on break-even.',
    options: [
      '101.20.',
      '105.00.',
      '100.00.',
      '106.20.',
    ],
    correctIndex: 0,
    explanation: 'Break-even = Short Strike (100) + Net Credit (1.2) = 101.20 before commissions.',
  },
  {
    question: 'Why must you never transfer SPY ETF option rules directly to SPX index options?',
    context: 'Review Section 2 on cash settlement vs. share delivery.',
    options: [
      'SPX options are cash-settled and European-style, whereas SPY options involve physical share delivery and American-style exercise.',
      'SPX options have a $10 multiplier.',
      'SPY options never expire.',
      'SPX options cannot be traded as spreads.',
    ],
    correctIndex: 0,
    explanation: 'Different exercise and settlement mechanics require checking the exact contract specification.',
  },
  {
    question: 'Does a terminal expiry payoff chart show interim margin calls and option price swings before expiration?',
    context: 'Review Section 2 and Section 5 on interim risk.',
    options: [
      'No; it only shows value at expiration and omits interim margin, liquidity, and volatility shifts.',
      'Yes; option prices move identically to terminal lines.',
      'Yes; margin never changes before expiry.',
      'Only for uncovered short calls.',
    ],
    correctIndex: 0,
    explanation: 'Mark-to-market option prices and broker margin requirements fluctuate continuously before expiration.',
  },
];
