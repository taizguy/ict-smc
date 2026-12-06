import type { CurriculumSource } from '../curriculumReview';
import type { ChapterQuizQuestion } from './chapterQuizzes';
import data from './intermarketYieldsDocument.json';

export interface IntermarketYieldsBlock {
  type: 'paragraph' | 'list' | 'table' | 'callout' | 'definition' | 'formula';
  text?: string;
  tone?: 'key' | 'level' | 'confirm' | 'warn';
  items?: string[];
  rows?: string[][];
  name?: string;
  kind?: 'definition' | 'formula' | 'heuristic';
}

export interface IntermarketYieldsSection {
  number: number;
  icon: string;
  title: string;
  blocks: IntermarketYieldsBlock[];
}

export const intermarketYieldsDocument = data as {
  h1: string;
  seoTitle: string;
  metaDescription: string;
  quickAnswer: string;
  takeaways: string[];
  sections: IntermarketYieldsSection[];
  faqs: { question: string; answer: string }[];
};

export const intermarketYieldsPath = '/learn/core-content-month-4-advanced-pd-arrays-and-yields/';

export const intermarketYieldsDates = {
  published: { iso: '2026-10-15', label: '15 October 2026' },
  updated: { iso: '2026-12-06', label: '6 December 2026' },
};

export const intermarketYieldsSources: CurriculumSource[] = [
  {
    title: 'LearnSMC Chapter 61 — Intermarket Analysis: Yields, Rates and Dollar (Sections 40.1–40.4)',
    url: 'https://learnsmc.xyz/learn/core-content-month-4-advanced-pd-arrays-and-yields/',
    scope:
      'Covers bond-price vs. yield mechanics, sovereign yield spreads alongside DXY context, Mitigation/Breaker/Propulsion/Reclaimed/Rejection Block definitions, and Vacuum Block vs. FVG distinctions.',
  },
  {
    title: 'LearnSMC SMT Divergence: Correlated Market Clues',
    url: 'https://learnsmc.xyz/learn/smt-divergence-mechanics/',
    scope:
      'Explains correlated asset divergences including US Treasury yields vs. DXY and major currency pairs at swing extremes.',
  },
  {
    title: 'LearnSMC Premium & Discount PD Array Continuum',
    url: 'https://learnsmc.xyz/learn/ict-pd-array-selection-price-delivery-continuum/',
    scope:
      'Frames Order Blocks, Mitigation Blocks, Breaker Blocks, FVGs, and Rejection Blocks inside a defined dealing range.',
  },
];

export const intermarketYieldsQuizzes: Omit<ChapterQuizQuestion, 'id'>[] = [
  {
    question: 'What is the fundamental relationship between US Treasury bond futures prices and Treasury yields?',
    context: 'Review bond price vs. yield mechanics in Section 1.',
    options: [
      'Bond prices and yields move inversely: falling bond prices correspond to rising yields, and vice versa.',
      'Bond prices and yields always rise and fall identically tick for tick.',
      'Treasury yields only exist when stock index futures are closed.',
      'A rising bond price guarantees EUR/USD must rally the same hour.',
    ],
    correctIndex: 0,
    explanation:
      'Fixed-income bond prices move inversely to yields; confusing a bond-price chart with a yield chart inverts the macro analysis.',
  },
  {
    question: 'How does a Breaker Block differ structurally from a Mitigation Block?',
    context: 'Compare the swing sequences defined in Section 2.',
    options: [
      'A Breaker Block forms after price sweeps a prior extreme (making a HH or LL) before breaking structure, while a Mitigation Block fails to exceed the prior extreme before breaking structure.',
      'A Breaker Block occurs only on monthly charts whereas Mitigation Blocks occur only on 1-minute charts.',
      'Mitigation Blocks require a rising German Bund spread, while Breakers ignore price.',
      'There is no difference; both terms name a 3-candle Fair Value Gap.',
    ],
    correctIndex: 0,
    explanation:
      'The liquidity sweep extreme separates a Breaker sequence from a failed-extreme Mitigation sequence prior to structural displacement.',
  },
  {
    question: 'Which statement accurately separates a Vacuum Block or data gap from a Fair Value Gap (FVG)?',
    context: 'Review Section 4 on gaps and imbalances.',
    options: [
      'A Vacuum Block / session gap is an adjacent-bar price discontinuity with zero traded candles inside, whereas an FVG sits between outer wicks around a traded middle candle.',
      'A Vacuum Block and FVG are identical names for any 50% Fibonacci level.',
      'Every Vacuum Block must close within 24 hours by exchange rule.',
      'Liquidity Voids occur only when bond spreads equal zero.',
    ],
    correctIndex: 0,
    explanation:
      'Adjacent-candle discontinuities differ physically from three-candle FVGs and fast low-overlap Liquidity Voids, and none forces an automatic fill.',
  },
  {
    question: 'What limitation applies to Propulsion Blocks and Reclaimed Order Blocks in objective chart research?',
    context: 'Check Section 3 source caveats.',
    options: [
      'Both require fixed body/wick bounds and retaining failed reactions—neither label proves underlying liquidity was exhausted or guarantees renewed support.',
      'Once an Order Block is reclaimed once, price can never close back through its midpoint.',
      'A Propulsion Block automatically doubles the profit target of an FVG.',
      'Reclaimed Order Blocks work regardless of higher-timeframe yield or DXY alignment.',
    ],
    correctIndex: 0,
    explanation:
      'Reclaimed and Propulsion references are descriptive boundaries that must be logged neutrally alongside failed reactions.',
  },
  {
    question: 'Why must traders monitor regime shifts alongside sovereign yield spreads?',
    context: 'Review Section 5 and Section 6 macro caveats.',
    options: [
      'During sudden risk-off flights to safety, Treasury buying (lower yields) and safe-haven USD buying can occur together, temporarily breaking normal carry correlations.',
      'Because US10Y yields automatically reverse EUR/USD at 12:00 PM every day.',
      'Yield differentials replace stop-losses during high-impact macro weeks.',
      'Because DXY excludes European currencies completely.',
    ],
    correctIndex: 0,
    explanation:
      'Intermarket relationships shift across growth, inflation, and flight-to-safety regimes; yields offer context rather than rigid trade signals.',
  },
];
