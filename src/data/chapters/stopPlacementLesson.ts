import type { CurriculumSource } from '../curriculumReview';
import type { ChapterQuizQuestion } from './chapterQuizzes';
import data from './stopPlacementDocument.json';

export interface StopPlacementBlock {
  type: 'paragraph' | 'list' | 'table' | 'callout' | 'definition' | 'formula';
  text?: string;
  tone?: 'key' | 'level' | 'confirm' | 'warn';
  items?: string[];
  rows?: string[][];
  name?: string;
  kind?: 'definition' | 'formula' | 'heuristic';
}

export interface StopPlacementSection {
  number: number;
  icon: string;
  title: string;
  blocks: StopPlacementBlock[];
}

export const stopPlacementDocument = data as {
  h1: string;
  seoTitle: string;
  metaDescription: string;
  quickAnswer: string;
  takeaways: string[];
  sections: StopPlacementSection[];
  faqs: { question: string; answer: string }[];
};

export const stopPlacementPath = '/learn/stop-placement-invalidation/';

export const stopPlacementDates = {
  published: { iso: '2026-10-15', label: '15 October 2026' },
  updated: { iso: '2026-12-07', label: '7 December 2026' },
};

export const stopPlacementSources: CurriculumSource[] = [
  {
    title: 'LearnSMC Chapter 82 — Stop Placement and Trade Invalidation',
    url: 'https://learnsmc.xyz/learn/stop-placement-invalidation/',
    scope:
      'Covers structural invalidation vs. arbitrary pip stops, liquidity-sweep protection, OB/FVG/Breaker anchors, Bid/Ask spread padding, and time-based invalidation.',
  },
  {
    title: 'LearnSMC Liquidity Sweep vs. Stop Hunt',
    url: 'https://learnsmc.xyz/learn/liquidity-sweep-vs-stop-hunt/',
    scope:
      'Explains why stops clustered flush on obvious equal highs or lows are routinely swept prior to genuine displacement.',
  },
  {
    title: 'LearnSMC Chapter 83 — Trade Management: Partials, Break-Even, Trailing',
    url: 'https://learnsmc.xyz/learn/trade-management/',
    scope:
      'Details when a valid protective stop may advance to break-even or trail behind confirmed swing structure.',
  },
];

export const stopPlacementQuizzes: Omit<ChapterQuizQuestion, 'id'>[] = [
  {
    question: 'What is the primary rule for choosing stop-loss placement before entering a trade?',
    context: 'Review structural invalidation in Section 1.',
    options: [
      'Place the stop at the structural price level that objectively proves the setup thesis wrong, then size the position to fit 1R.',
      'Use an identical 10-pip stop on every pair and timeframe regardless of swing size.',
      'Enter first and decide on a mental exit later if price moves against you.',
      'Place the stop directly flush on an obvious double bottom.',
    ],
    correctIndex: 0,
    explanation:
      'Structure determines where the trade idea fails; position sizing adjusts contract or lot count so dollar risk stays locked at 1R.',
  },
  {
    question: 'Why do short-trade stop-losses sometimes trigger when the visible Bid chart candle high sits 1–2 pips below the stop line?',
    context: 'Review Bid/Ask mechanics in Section 4.',
    options: [
      'Because charts typically plot Bid prices while short buy-to-cover stops execute on the Ask price (Bid + Spread).',
      'Because brokers randomly add 50 pips to every short position.',
      'Because short stops ignore market hours.',
      'Because Fair Value Gaps flip Ask below Bid.',
    ],
    correctIndex: 0,
    explanation:
      'Short positions cover at the Ask price; adding current spread plus a small volatility buffer prevents premature spread tags.',
  },
  {
    question: 'After a confirmed liquidity sweep below a prior swing low followed by bullish displacement, where does the primary structural stop belong?',
    context: 'Check invalidation anchors in Section 2 and Section 3.',
    options: [
      'Beyond the extreme low of the sweep wick plus a measured spread/volatility buffer.',
      'Exactly on the old swept low inside the FVG.',
      'Above the entry candle high.',
      'Moved lower mid-trade if price drops back down.',
    ],
    correctIndex: 0,
    explanation:
      'Breaching the extreme of the confirmed sweep wick proves the reclaim thesis failed; placing the stop inside the pool invites another sweep.',
  },
  {
    question: 'What is time-based trade invalidation?',
    context: 'Review Section 6 on time windows and rollover discipline.',
    options: [
      'Exiting when the expected session or macro expansion window expires without follow-through, avoiding midday chop or rollover spreads.',
      'Waiting indefinitely until a losing trade returns to entry.',
      'Widening a stop-loss at the end of every hour.',
      'Removing stop orders during CPI and FOMC announcements.',
    ],
    correctIndex: 0,
    explanation:
      'Setups anchored to specific session clocks expire if expansion fails to arrive within the expected window.',
  },
  {
    question: 'Why must a trader never widen a stop-loss after entering a position?',
    context: 'Review the non-negotiable rule in Section 6.',
    options: [
      'Widening a stop breaks fixed 1R position-sizing math, inflates losses past planned risk, and defends an already invalidated thesis.',
      'Because brokers prohibit adjusting any order on weekends.',
      'Because widening a stop increases realized R:R.',
      'Because spread disappears once a stop is widened.',
    ],
    correctIndex: 0,
    explanation:
      'A trade that hits structural invalidation is wrong; widening the stop converts a controlled -1R loss into -2R or worse.',
  },
];
