import type { CurriculumSource } from '../curriculumReview';
import type { ChapterQuizQuestion } from './chapterQuizzes';
import data from './tradeManagementDocument.json';

export interface TradeManagementBlock {
  type: 'paragraph' | 'list' | 'table' | 'callout' | 'definition' | 'formula';
  text?: string;
  tone?: 'key' | 'level' | 'confirm' | 'warn';
  items?: string[];
  rows?: string[][];
  name?: string;
  kind?: 'definition' | 'formula' | 'heuristic';
}

export interface TradeManagementSection {
  number: number;
  icon: string;
  title: string;
  blocks: TradeManagementBlock[];
}

export const tradeManagementDocument = data as {
  h1: string;
  seoTitle: string;
  metaDescription: string;
  quickAnswer: string;
  takeaways: string[];
  sections: TradeManagementSection[];
  faqs: { question: string; answer: string }[];
};

export const tradeManagementPath = '/learn/trade-management/';

export const tradeManagementDates = {
  published: { iso: '2026-10-15', label: '15 October 2026' },
  updated: { iso: '2026-12-07', label: '7 December 2026' },
};

export const tradeManagementSources: CurriculumSource[] = [
  {
    title: 'LearnSMC Chapter 83 — Trade Management: Partials, Break-Even, Trailing',
    url: 'https://learnsmc.xyz/learn/trade-management/',
    scope:
      'Covers blended partial-exit math, break-even timing, structural vs. ATR trailing stops, and session-close exit discipline.',
  },
  {
    title: 'LearnSMC Chapter 81 — Risk-to-Reward and Expectancy: The Math of a Setup',
    url: 'https://learnsmc.xyz/learn/risk-reward-expectancy/',
    scope:
      'Quantifies how early exits and partial scaling alter realized R:R and sample expectancy.',
  },
  {
    title: 'LearnSMC Chapter 82 — Stop Placement and Trade Invalidation',
    url: 'https://learnsmc.xyz/learn/stop-placement-invalidation/',
    scope:
      'Establishes structural invalidation anchors before any post-entry break-even or trail adjustments.',
  },
];

export const tradeManagementQuizzes: Omit<ChapterQuizQuestion, 'id'>[] = [
  {
    question: 'If you close 50% of a position at +1.0R and the remaining 50% hits your +3.0R target, what is the blended win on that trade?',
    context: 'Apply the blended partial exit formula from Section 2.',
    options: [
      '+2.00R ((0.50 × 1.0R) + (0.50 × 3.0R)).',
      '+3.00R.',
      '+4.00R.',
      '+1.00R.',
    ],
    correctIndex: 0,
    explanation:
      'Scaling out 50% at +1R and 50% at +3R yields a +2.00R blended return—trading 1R of peak upside for earlier realized cash.',
  },
  {
    question: 'What is the primary risk of moving your stop-loss to break-even immediately after price moves +0.5R?',
    context: 'Review premature break-even timing in Section 3.',
    options: [
      'Normal entry-zone retests (into FVGs or Order Blocks) routinely choke out the trade at 0R before the real expansion arrives.',
      'It doubles your position size automatically.',
      'It turns a 1:3 target into a 1:6 target.',
      'It eliminates all broker commissions and slippage.',
    ],
    correctIndex: 0,
    explanation:
      'Moving to BE before intermediate structure clears converts eventual winners into 0R scratch exits.',
  },
  {
    question: 'When advancing a structural swing trailing stop on a long position, what confirmation should print first?',
    context: 'Check objective trailing rules in Section 4.',
    options: [
      'A completed candle-body Break of Structure creating a confirmed new higher low to trail behind.',
      'Any 1-minute wick moving 2 pips in your favor.',
      'Closing your eyes and dragging the stop upward randomly.',
      'Only after the market closes for the weekend.',
    ],
    correctIndex: 0,
    explanation:
      'Trailing behind confirmed higher lows after a BOS keeps your stop outside routine retracement wicks.',
  },
  {
    question: 'Why can a break-even stop placed at exact entry price still produce a slight net loss?',
    context: 'Review Section 4 and FAQ on execution costs.',
    options: [
      'Round-trip commissions, swap fees, and stop-order slippage can turn a 0R price exit slightly negative.',
      'Because brokers forbid closing at entry price.',
      'Because ATR trails double stop distance.',
      'Because partials eliminate break-even orders.',
    ],
    correctIndex: 0,
    explanation:
      'Execution friction and minor negative slippage apply even when price returns to exact entry.',
  },
  {
    question: 'Why should partial targets, break-even triggers, and trailing rules be written before clicking buy or sell?',
    context: 'Review pre-entry plan discipline in Section 6.',
    options: [
      'Pre-committed rules prevent mid-trade fear from sabotaging expectancy and let your journal separate setup validity from tampering.',
      'So you can change your target whenever a red candle appears.',
      'Because platforms reject market orders without a trailing stop.',
      'To guarantee every trade reaches +5R.',
    ],
    correctIndex: 0,
    explanation:
      'Consistent trade management rules allow clean statistical evaluation across 50–100+ trades.',
  },
];
