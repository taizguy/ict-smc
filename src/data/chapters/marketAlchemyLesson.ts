import type { CurriculumSource } from '../curriculumReview';
import type { ChapterQuizQuestion } from './chapterQuizzes';
import data from './marketAlchemyDocument.json';

export interface MarketAlchemyBlock {
  type: 'paragraph' | 'list' | 'table' | 'callout' | 'definition' | 'formula';
  text?: string;
  items?: string[];
  rows?: string[][];
  name?: string;
  kind?: 'definition' | 'formula' | 'heuristic';
}

export interface MarketAlchemySection {
  number: number;
  icon: string;
  title: string;
  blocks: MarketAlchemyBlock[];
}

export const marketAlchemyDocument = data as {
  h1: string;
  seoTitle: string;
  metaDescription: string;
  quickAnswer: string;
  takeaways: string[];
  sections: MarketAlchemySection[];
  faqs: { question: string; answer: string }[];
};

export const marketAlchemyPath = '/learn/market-alchemy-trading-all-time-highs-ath/';

export const marketAlchemyDates = {
  published: { iso: '2026-10-15', label: '15 October 2026' },
  updated: { iso: '2026-12-02', label: '2 December 2026' },
};

export const marketAlchemySources: CurriculumSource[] = [
  {
    title: 'LearnSMC ICT 2026 Edition — Market Alchemy: Studying All-Time Highs',
    url: 'https://learnsmc.xyz/learn/market-alchemy-trading-all-time-highs-ath/',
    scope:
      'Covers RTH opening-gap projections (-6.5 to -8), 11:30–13:30 New York lunch filtering, Event Horizon exits, and MNQ failed-expansion journaling.',
  },
  {
    title: 'LearnSMC Opening Gap Matrices (NDOG, NWOG, CSOD)',
    url: 'https://learnsmc.xyz/learn/opening-gap-matrices-ndog-nwog-csod/',
    scope:
      'Clarifies session gap definitions (16:14 RTH close vs. 09:30 RTH open) and consequent encroachment midpoints.',
  },
  {
    title: 'LearnSMC Standard Deviation Projections',
    url: 'https://learnsmc.xyz/learn/standard-deviation-projections/',
    scope:
      'Generalizes the two-point linear Fib projection formula and anchor verification checklist across markets.',
  },
];

export const marketAlchemyQuizzes: Omit<ChapterQuizQuestion, 'id'>[] = [
  {
    question: 'Which two exact prices define the RTH opening gap anchored in the Market Alchemy NQ example?',
    context: 'Review Section 2 on RTH gap selection.',
    options: [
      'Prior day 16:14 one-minute close (29,510.00) as Fib 0 and current day 09:30 open (29,476.25) as Fib 1.',
      'The 09:30–10:30 first-hour high and low.',
      'The exchange daily settlement price and the midnight NY open.',
      'The 52-week high and weekly low.',
    ],
    correctIndex: 0,
    explanation:
      'The example measures the 33.75-point RTH opening gap between 29,510.00 (16:14 prior close) and 29,476.25 (09:30 open).',
  },
  {
    question: 'Why does adding 8 × 33.75 to the 09:30 open (29,476.25) land on 29,746.25 instead of the −8 line (29,780.00)?',
    context: 'Verify Fib 0 placement.',
    options: [
      'Because Fib 0 sits at the prior 16:14 close (29,510.00); starting eight gaps from the lower open silently loses one gap and lands on −7.',
      'Because log-based Fibonacci scaling shrinks the eighth interval.',
      'Because NQ futures subtract exchange fees from every eighth projection.',
      'Because −8 and −7 are interchangeable in TradingView.',
    ],
    correctIndex: 0,
    explanation:
      'With Fib 0 at 29,510.00, −7 = 29,510 + 7×33.75 = 29,746.25 and −8 = 29,510 + 8×33.75 = 29,780.00.',
  },
  {
    question: 'Why were the earlier morning touches of the −6.5 and −7 projections excluded from the lunch-window check?',
    context: 'Review the 11:30–13:30 New York lunch rule.',
    options: [
      'They occurred before 11:30 NY time, outside the pre-declared lunch event window.',
      'Because −6.5 and −7 are never valid ratios in TradingView.',
      'Because the chart was zoomed out past 5 minutes.',
      'Because only −8 touches count on Tuesdays.',
    ],
    correctIndex: 0,
    explanation:
      'Timing rules stay fixed before replay: encounters occurring prior to 11:30 NY do not satisfy the lunch-window condition.',
  },
  {
    question: 'In the ATH NQ overshoot example, what separates the location from the bearish response?',
    context: 'Compare the 29,782.00 overshoot with the 29,773.25 confirmation.',
    options: [
      'Location is the −8 line at 29,780.00 (overshot to 29,782.00); response is failure above the prior high plus an inverse FVG short shift at 29,773.25.',
      'Touching 29,780.00 itself is an automatic market sell signal.',
      'Any 1-minute green candle above 29,780.00 confirms a top.',
      'The Event Horizon at 29,678.50 causes the overshoot.',
    ],
    correctIndex: 0,
    explanation:
      'A projection touch is never a signal on its own; location and subsequent structural response are logged separately.',
  },
  {
    question: 'What does the failed morning MNQ long example demonstrate in this chapter?',
    context: 'Review the losing example in Section 8.',
    options: [
      'Expected expansion can fail while the original invalidation reference remains meaningful (29,139.25 planned stop vs. 29,136.75 closing exit).',
      'All Market Alchemy setups deliver full expansion if you wait long enough.',
      'Planned stop prices always fill at exact zero slippage.',
      'You should delete losing records before logging the next attempt.',
    ],
    correctIndex: 0,
    explanation:
      'Keeping failed expectations beside original invalidations and actual exits prevents survivorship bias in backtesting.',
  },
];
