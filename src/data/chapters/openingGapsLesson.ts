import type { CurriculumSource } from '../curriculumReview';
import type { ChapterQuizQuestion } from './chapterQuizzes';
import data from './openingGapsDocument.json';

export interface OpeningGapsBlock {
  type: 'paragraph' | 'list' | 'table' | 'callout' | 'definition' | 'formula';
  text?: string;
  items?: string[];
  rows?: string[][];
  name?: string;
  kind?: 'definition' | 'formula' | 'heuristic';
}

export interface OpeningGapsSection {
  number: number;
  omitNumber?: boolean;
  anchorId?: string;
  icon: string;
  title: string;
  blocks: OpeningGapsBlock[];
}

export const openingGapsDocument = data as {
  h1: string;
  seoTitle: string;
  metaDescription: string;
  quickAnswer: string;
  takeaways: string[];
  sections: OpeningGapsSection[];
  faqs: { question: string; answer: string }[];
};

export const openingGapsPath = '/learn/opening-gap-matrices-ndog-nwog-csod/';

export const openingGapsDates = {
  published: { iso: '2026-10-27', label: '27 October 2026' },
  updated: { iso: '2026-12-03', label: '3 December 2026' },
};

export const openingGapsSources: CurriculumSource[] = [
  {
    title: 'LearnSMC Chapter 44 — Opening Gaps: NDOG, NWOG and RTH',
    url: 'https://learnsmc.xyz/learn/opening-gap-matrices-ndog-nwog-csod/',
    scope:
      'Covers NDOG, NWOG, and RTH opening gaps, the 00:00–00:30 midnight opening range, RTH/NWOG quartiles, Gap Register tracking, and CISD candle-run rules.',
  },
  {
    title: 'LearnSMC — Volume Imbalances, Gaps and Liquidity Voids',
    url: 'https://learnsmc.xyz/learn/volume-imbalance-liquidity-void/',
    scope:
      'Contrasts inter-session opening gaps with intrabar volume imbalances and liquidity voids.',
  },
  {
    title: 'LearnSMC — ICT First Presented FVG and First-Hour Range',
    url: 'https://learnsmc.xyz/learn/the-1st-presented-fvg-the-0931-rule/',
    scope:
      'Separates two-price opening gaps from 3-candle first-presented Fair Value Gaps after the 09:30 cash bell.',
  },
];

export const openingGapsQuizzes: Omit<ChapterQuizQuestion, 'id'>[] = [
  {
    question: 'What is the fundamental difference between an ICT opening gap (NDOG/NWOG/RTH) and a 3-candle Fair Value Gap?',
    context: 'Check Section 50.1 & 58.3 structural definitions.',
    options: [
      'An opening gap joins two declared session close/open quotes across a market pause or close, whereas an FVG compares candle 1 and candle 3 wicks across three continuous bars.',
      'Opening gaps always fill 100% on the opening day.',
      'An FVG only occurs over weekends.',
      'NDOG and RTH use identical timestamps for all assets.',
    ],
    correctIndex: 0,
    explanation:
      'Opening gaps compare two stated session prices (and settlement vs. chart-close conventions), never three-candle imbalances.',
  },
  {
    question: 'With a selected prior close of 120 and a new open of 108, what are the gap orientation, CE midpoint, and fill status if price rallies to 114?',
    context: 'Verify Section 50.3 & 50.7 arithmetic.',
    options: [
      'Discount opening gap (108–120), CE = 114, and rallying to 114 is a half-gap test rather than a full traversal to 120.',
      'Premium opening gap with full fill achieved at 114.',
      'Discount gap whose CE is 110.',
      'Full traversal completed at 114 so 120 cannot be reached.',
    ],
    correctIndex: 0,
    explanation:
      'Opening below the prior close creates a discount opening gap; reaching 114 tests 50% CE, whereas full traversal requires reaching 120.',
  },
  {
    question: 'Under a bullish CISD rule anchored to the opening price (112) of a preceding bearish candle run, which bar qualifies?',
    context: 'Check Section 50.8 completed-close vs. wick criteria.',
    options: [
      'A candle that closes decisively at 113 above 112—NOT a candle that merely wicks to 113 and closes at 111.',
      'Any candle whose upper wick touches 112.1 and closes at 111.',
      'Every crossing automatically counts as both CISD and swing BOS.',
      'CISD guarantees price will traverse the entire 120 gap.',
    ],
    correctIndex: 0,
    explanation:
      'A completed-close-above-112 rule rejects wick-only spikes (113 high, 111 close) and keeps CISD distinct from swing BOS.',
  },
  {
    question: 'How does the 00:00–00:30 midnight opening range differ from the New York midnight opening price?',
    context: 'Review the 00:00–00:30 midnight opening range rules.',
    options: [
      'The midnight open is the first single price at/after 00:00 New York, whereas the 00:00–00:30 range spans the high and low across the first 30 minutes (e.g., 200–208, mid 204).',
      'They are always the exact same single number.',
      'Midnight opening range only applies to NYSE equity RTH hours.',
      'Reaching 204 proves midnight created permanent support.',
    ],
    correctIndex: 0,
    explanation:
      'Keep the single 00:00 open print, the 00:00–00:30 range, and opening gaps strictly separate.',
  },
  {
    question: 'What belongs inside a structured Gap Register instead of an undated wall of overlapping boxes?',
    context: 'Check Section 50.6 & 58.6 retention discipline.',
    options: [
      'Gap type (NDOG/NWOG/RTH), creation date, instrument/contract, two timestamps, two prices, midpoint, traversal status, and explicit expiry rule.',
      'Unlabelled merged rectangles with deleted untouched gaps.',
      'Stock-market closes substituted silently for futures settlements.',
      'Only gaps that reversed at their 50% CE.',
    ],
    correctIndex: 0,
    explanation:
      'Even if a 108–120 RTH gap and 112–116 NWOG overlap, logging separate origins, timestamps, and untouched status keeps studies falsifiable.',
  },
];
