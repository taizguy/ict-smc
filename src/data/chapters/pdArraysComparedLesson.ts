import type { CurriculumSource } from '../curriculumReview';
import type { ChapterQuizQuestion } from './chapterQuizzes';
import data from './pdArraysComparedDocument.json';

export interface PdArraysComparedBlock {
  type: 'paragraph' | 'list' | 'table' | 'callout';
  text?: string;
  items?: string[];
  rows?: string[][];
}

export interface PdArraysComparedSection {
  number: number;
  icon: string;
  title: string;
  blocks: PdArraysComparedBlock[];
}

export const pdArraysComparedDocument = data as {
  h1: string;
  seoTitle: string;
  metaDescription: string;
  quickAnswer: string;
  takeaways: string[];
  sections: PdArraysComparedSection[];
  faqs: { question: string; answer: string }[];
};

export const pdArraysComparedPath = '/learn/pd-arrays-compared/';

export const pdArraysComparedDates = {
  published: { iso: '2026-11-29', label: '29 November 2026' },
  updated: { iso: '2026-11-29', label: '29 November 2026' },
};

export const pdArraysComparedSources: CurriculumSource[] = [
  {
    title: 'ICT 2022 Mentorship — Episode 39 (Breaker Sequence & Fair Value Context)',
    url: 'https://www.youtube.com/watch?v=yFpHbBnsK_c&t=1220s',
    scope:
      'Consulted for the external liquidity sweep, reversal displacement, breaker reference, and FVG context. All numerical prices, interval overlaps, and schematics in this chapter are synthetic LearnSMC teaching examples.',
  },
  {
    title: 'ICT Core Month 6 — Classic Swing Trading Approach (HTF PD Array Matrix)',
    url: 'https://www.youtube.com/watch?v=g--tikwaupk&t=39s',
    scope:
      'Reference for higher-timeframe Premium/Discount dealing range mapping and top-down PD array hierarchy; no statistical edge or universal holding rule is claimed.',
  },
  {
    title: 'SEC Investor.gov — Types of Orders (Market, Limit & Stop Execution Risk)',
    url: 'https://www.investor.gov/introduction-investing/investing-basics/how-stock-markets-work/types-orders',
    scope:
      'Primary regulatory reference for limit-order non-execution risk and stop-order slippage when trading around chart reference boundaries.',
  },
  {
    title: 'CFTC — Retail Forex & Futures Trading Risk Advisories',
    url: 'https://www.cftc.gov/LearnAndProtect/AdvisoriesAndArticles/index.htm',
    scope:
      'Regulatory risk framework clarifying why leveraged derivatives carry substantial risk of loss and why chart taxonomies do not ensure future outcomes.',
  },
];

export const pdArraysComparedQuizzes: Omit<ChapterQuizQuestion, 'id'>[] = [
  {
    question: 'Which OHLC sequence transforms a bearish Order Block into a bullish Breaker Block?',
    context: 'Consider both liquidity action and candle-body validation before treating an OB as flipped.',
    options: [
      'Price sweeps below an external low, reverses upward, and closes a candle body cleanly above the bearish OB high.',
      'A single lower wick briefly touches the midpoint of the Order Block without breaking any swing.',
      'Three consecutive inside bars print at the 50% equilibrium of a consolidation range.',
      'Price gaps downward through a bullish FVG without sweeping any prior swing extreme.',
    ],
    correctIndex: 0,
    explanation:
      'A bullish Breaker requires an external sell-side sweep followed by displacement upward that closes a candle body cleanly past the prior bearish Order Block.',
  },
  {
    question: 'In a dealing range from 100.00 (low) to 104.00 (high), where does a bullish Order Block at 102.60–103.00 sit?',
    context: 'Compute Equilibrium = (100.00 + 104.00) / 2 and classify the candidate zone midpoint.',
    options: [
      'In the Premium half (above 50% equilibrium at 102.00), which fails the Discount location filter for fresh longs.',
      'In the Deep Discount half (below 50% equilibrium at 102.00), making it ideal for continuation longs.',
      'Exactly at 50% Consequent Encroachment of an Inverted FVG.',
      'Outside the dealing range, automatically converting the OB into a Unicorn overlap.',
    ],
    correctIndex: 0,
    explanation:
      'Equilibrium is 102.00. A zone centered at 102.80 sits at 70% of the range (Premium), so a bullish continuation entry there violates the Discount location filter.',
  },
  {
    question: 'What is the exact overlap interval between a Breaker Block at [100.20, 100.80] and an FVG at [100.35, 100.95]?',
    context: 'Apply [max(lowA, lowB), min(highA, highB)] to define a Unicorn intersection.',
    options: [
      '[100.35, 100.80] with a shared height of 0.45.',
      '[100.20, 100.95] covering the entire union of both zones.',
      '[100.80, 100.95] because only the upper wick gap counts.',
      'There is no overlap because Breakers and FVGs cannot share price space.',
    ],
    correctIndex: 0,
    explanation:
      'The intersection runs from max(100.20, 100.35) = 100.35 to min(100.80, 100.95) = 100.80, giving a 0.45-wide shared zone.',
  },
  {
    question: 'Why should an analyst avoid treating a Unicorn overlap (Breaker + FVG) as double independent confirmation?',
    context: 'Think about how both patterns originate on the chart during a reversal.',
    options: [
      'Both labels frequently emerge from the exact same displacement leg, so they refine zone boundaries rather than providing two independent statistical trials.',
      'Because Breakers and FVGs can never appear on the same timeframe.',
      'Because an overlap automatically halves the structural stop-loss distance without changing risk.',
      'Because IFVGs always override every higher-timeframe Breaker Block.',
    ],
    correctIndex: 0,
    explanation:
      'A Unicorn Breaker and its accompanying FVG are correlated descriptions of one impulse move; overlap sharpens price precision but does not multiply independent evidence.',
  },
  {
    question: 'Which market regime best favors waiting on the sidelines rather than trading interior FVGs or Order Blocks?',
    context: 'Match PD array selection to trend continuation, post-sweep reversal, or tight range-chop.',
    options: [
      'Tight consolidation / range-chop around the 50% equilibrium before an external high or low is swept.',
      'Strong trend continuation with clean Discount FVGs aligned with higher-timeframe bias.',
      'A post-sweep reversal where displacement closes past an opposing OB to form a Breaker.',
      'A sharp Change in State of Delivery (CISD) closing cleanly through a prior FVG into an IFVG.',
    ],
    correctIndex: 0,
    explanation:
      'Interior mid-range FVGs and OBs inside tight consolidation get cut through repeatedly; waiting for an external sweep and displacement protects against chop.',
  },
];
