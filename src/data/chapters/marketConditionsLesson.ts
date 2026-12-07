import type { CurriculumSource } from '../curriculumReview';
import type { ChapterQuizQuestion } from './chapterQuizzes';
import data from './marketConditionsDocument.json';

export interface MarketConditionsBlock {
  type: 'paragraph' | 'list' | 'table' | 'callout' | 'definition' | 'formula';
  text?: string;
  tone?: 'key' | 'level' | 'confirm' | 'warn';
  items?: string[];
  rows?: string[][];
  name?: string;
  kind?: 'definition' | 'formula' | 'heuristic';
}

export interface MarketConditionsSection {
  number: number;
  icon: string;
  title: string;
  blocks: MarketConditionsBlock[];
}

export const marketConditionsDocument = data as {
  h1: string;
  seoTitle: string;
  metaDescription: string;
  quickAnswer: string;
  takeaways: string[];
  sections: MarketConditionsSection[];
  faqs: { question: string; answer: string }[];
};

export const marketConditionsPath = '/learn/core-content-month-1-elements-of-trade-setup/';

export const marketConditionsDates = {
  published: { iso: '2026-10-15', label: '15 October 2026' },
  updated: { iso: '2026-12-07', label: '7 December 2026' },
};

export const marketConditionsSources: CurriculumSource[] = [
  {
    title: 'LearnSMC Chapter 85 — Market Conditions: When Not to Trade (Sections 37.1–37.4)',
    url: 'https://learnsmc.xyz/learn/core-content-month-1-elements-of-trade-setup/',
    scope:
      'Covers market participant limits, the 4 descriptive market conditions (Consolidation, Expansion, Retracement, Reversal), dealing-range equilibrium math, and objective no-trade filters.',
  },
  {
    title: 'LearnSMC Dealing Ranges: Marking the Range That Matters',
    url: 'https://learnsmc.xyz/learn/dealing-range-marking/',
    scope:
      'Details high/low range boundary selection and Premium vs. Discount reference mapping.',
  },
  {
    title: 'LearnSMC News & Volatility No-Trade Framework',
    url: 'https://learnsmc.xyz/learn/ict-news-volatility-no-trade-framework/',
    scope:
      'Outlines scheduled macro event stand-aside windows and spread-expansion risks.',
  },
];

export const marketConditionsQuizzes: Omit<ChapterQuizQuestion, 'id'>[] = [
  {
    question: 'Why can the exact same price path look like an expansion on a 5-minute chart while staying inside consolidation on a Daily chart?',
    context: 'Review Section 37.2 on timeframe scale relativity.',
    options: [
      'Because Consolidation, Expansion, Retracement, and Reversal are descriptive categories relative to a chosen timeframe and boundary.',
      'Because Daily charts delete intraday candles.',
      'Because 5-minute candles cannot form Fair Value Gaps.',
      'Because expansion only occurs during Asian hours.',
    ],
    correctIndex: 0,
    explanation:
      'Market-condition labels depend on the selected chart scale and range boundaries; define both explicitly before acting.',
  },
  {
    question: 'For a dealing range spanning from a low of 100 to a high of 120, what is the equilibrium midpoint and what lies below it?',
    context: 'Apply midpoint = (High + Low) ÷ 2 from Section 37.3.',
    options: [
      'The midpoint is 110. Relative location is measurable; ownership and motive are not.',
      'The midpoint is 105; above 105 is Discount.',
      'The midpoint is 115; below 115 is Premium.',
      'Equilibrium cannot be calculated without volume.',
    ],
    correctIndex: 0,
    explanation:
      '(100 + 120) ÷ 2 = 110; prices below 110 sit in relative Discount and prices above 110 sit in relative Premium for that range.',
  },
  {
    question: 'Which market condition most commonly produces overlapping wicks, repeated false breakouts, and mid-range whipsaw losses?',
    context: 'Review Table 1 and Section 5 on when NOT to trade.',
    options: [
      'Tight Consolidation chop around the 50% equilibrium midpoint.',
      'Post-sweep displacement with a clean Market Structure Shift.',
      'An orderly pullback into a Discount Order Block aligned with HTF bias.',
      'High-volume trend continuation after London/NY overlap.',
    ],
    correctIndex: 0,
    explanation:
      'Tight overlapping consolidation around mid-range equilibrium traps breakout chasers on both sides.',
  },
  {
    question: 'Why should a trader refuse to chase a huge expansion candle halfway through its move?',
    context: 'Check Section 5 on mid-expansion traps.',
    options: [
      'Chasing late forces a wide stop back at the move origin and leaves poor R:R right before a routine retracement begins.',
      'Because exchanges ban market orders during expansion.',
      'Because expansion candles never retrace.',
      'Because chasing guarantees a 5:1 reward ratio.',
    ],
    correctIndex: 0,
    explanation:
      'Waiting for the impulse to finish and retrace into a defined PD array restores structural stop geometry and R:R.',
  },
  {
    question: 'What is the purpose of saving an original dealing range even after an impulse or liquidity run fails?',
    context: 'Review Section 37.4 on impulse ranges and non-retroactive logging.',
    options: [
      'Preserving the original range prevents hindsight bias from erasing failed examples out of your research log.',
      'So you can double your lot size on the next candle.',
      'Because failed ranges automatically turn into Breaker Blocks.',
      'To prove which institution placed each order.',
    ],
    correctIndex: 0,
    explanation:
      'Redrawing ranges retroactively removes failures and inflates apparent accuracy; keep prior boundaries intact.',
  },
];
