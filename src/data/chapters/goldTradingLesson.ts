import type { CurriculumSource } from '../curriculumReview';
import type { ChapterQuizQuestion } from './chapterQuizzes';
import data from './goldTradingDocument.json';

export interface GoldTradingBlock {
  type: 'paragraph' | 'list' | 'table' | 'callout' | 'definition' | 'formula';
  text?: string;
  tone?: 'key' | 'level' | 'confirm' | 'warn';
  items?: string[];
  rows?: string[][];
  name?: string;
  kind?: 'definition' | 'formula' | 'heuristic';
}

export interface GoldTradingSection {
  number: number;
  icon: string;
  title: string;
  blocks: GoldTradingBlock[];
}

export const goldTradingDocument = data as {
  h1: string;
  seoTitle: string;
  metaDescription: string;
  quickAnswer: string;
  takeaways: string[];
  sections: GoldTradingSection[];
  faqs: { question: string; answer: string }[];
};

export const goldTradingPath = '/learn/trader-abdullah-masood-masterclass/';

export const goldTradingDates = {
  published: { iso: '2026-10-15', label: '15 October 2026' },
  updated: { iso: '2026-12-09', label: '9 December 2026' },
};

export const goldTradingSources: CurriculumSource[] = [
  {
    title: 'LearnSMC Chapter 93 — Gold Trading: Daily Bias and Sessions',
    url: 'https://learnsmc.xyz/learn/trader-abdullah-masood-masterclass/',
    scope:
      'Independent study guide covering gold daily bias questions, XAUUSD vs GC/MGC contract specifications, London/NY Killzones, IDM comparison, and Midnight Open vs range midpoint.',
  },
  {
    title: 'LearnSMC Chapter 52 — Daily Bias: Context and Liquidity Framework',
    url: 'https://learnsmc.xyz/learn/daily-bias/',
    scope:
      'Explains higher-timeframe draw on liquidity, PDH/PDL framing, and falsifiable daily bias hypotheses.',
  },
  {
    title: 'LearnSMC Chapter 56 — SMT Divergence Mechanics',
    url: 'https://learnsmc.xyz/learn/smt-divergence-mechanics/',
    scope:
      'Details aligned-timestamp cross-market comparisons and why temporary divergences can disappear.',
  },
];

export const goldTradingQuizzes: Omit<ChapterQuizQuestion, 'id'>[] = [
  {
    question: 'For XAUUSD, what must be checked before sizing?',
    context: 'Review Section 2 on gold CFD vs. futures contract specifications.',
    options: [
      'The actual product’s increment, value per unit and execution terms.',
      'A universal gold pip-to-dollar conversion.',
      'The number of confluence labels alone.',
      'Only the 1-minute candle color at 02:00 NY.',
    ],
    correctIndex: 0,
    explanation: 'Broker-specific CFDs and exchange futures do not share automatic sizing assumptions.',
  },
  {
    question: 'How do the 00:00 NY Midnight Open and Premium/Discount differ?',
    context: 'Check Section 5 on time-and-price references versus range midpoints.',
    options: [
      'Midnight Open is a 00:00 NY time-price reference, while Premium/Discount uses the 50% midpoint of a named range.',
      'They are identical numbers on every trading day.',
      'Midnight Open is calculated by averaging the prior week high and low.',
      'Premium/Discount only applies to cryptocurrency charts.',
    ],
    correctIndex: 0,
    explanation: 'Time-and-price opening references and 50% range midpoints are distinct definitions and should not be conflated.',
  },
  {
    question: 'When studying Inducement (IDM) on gold, how should you evaluate the first Order Block after a shift?',
    context: 'Review Section 4 on comparing Inducement outcomes objectively.',
    options: [
      'Pre-label nearer and farther zones before the move and compare first reactions, deeper sweeps, continuations, and no-return cases under identical rules.',
      'Assume every first Order Block is mathematically guaranteed to fail 100% of the time.',
      'Move your POI lines after the candle closes so the log always looks accurate.',
      'Ignore missed pullbacks when computing win rate.',
    ],
    correctIndex: 0,
    explanation: 'Inducement is an interpretive hypothesis; objective testing compares all four outcome branches without hindsight edits.',
  },
  {
    question: 'In the synthetic XAUUSD example ($100 per $1.00 move per 1.00 lot), what is the nominal dollar risk on 0.10 lots with a $6.00 stop distance?',
    context: 'Check Section 6 and the Gold Contract & Risk Calculator.',
    options: [
      '$60.00 before spread and slippage.',
      '$600.00 before spread and slippage.',
      '$6.00 before spread and slippage.',
      '$120.00 before spread and slippage.',
    ],
    correctIndex: 0,
    explanation: '0.10 lots equals 10 troy oz ($10.00 per $1.00 move), so a $6.00 price stop risks $60.00 before execution costs.',
  },
  {
    question: 'What does an SMT divergence between two aligned instruments establish?',
    context: 'Review Section 5 on SMT comparisons and correlation limits.',
    options: [
      'A comparative difference at aligned timestamps that may persist or disappear—not proof of immediate institutional intent.',
      'A mechanical guarantee that price will reverse within five candles.',
      'Proof that spreads cannot widen during macro news.',
      'That contract specifications between CFDs and futures are identical.',
    ],
    correctIndex: 0,
    explanation: 'Correlation fluctuates over time and SMT divergences can vanish on subsequent bars.',
  },
];
