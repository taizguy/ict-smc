import rawDoc from './sickSisterDocument.json';
import type { ChapterQuizQuestion } from './chapterQuizzes';
import type { CurriculumSource } from '../curriculumReview';

export interface SickSisterCallout {
  tone: 'indigo' | 'teal' | 'coral' | 'amber';
  label: string;
  text: string;
}

export interface SickSisterExtract {
  name: string;
  kind: 'DefinedTerm' | 'CreativeWork';
  formula?: string;
  text: string;
}

export interface SickSisterTable {
  caption: string;
  headers: string[];
  rows: string[][];
}

export interface SickSisterBaselineGroup {
  code: string;
  heading: string;
  paragraphs: string[];
}

export interface SickSisterDocumentSection {
  number: number;
  anchor: string;
  icon: string;
  title: string;
  extract?: SickSisterExtract;
  paragraphs: string[];
  numberedPoints?: string[];
  bullets?: string[];
  visualId?: string;
  secondaryVisualId?: string;
  callout?: SickSisterCallout;
  table?: SickSisterTable;
  checklist?: { id: string; label: string; detail: string }[];
  glossaryTerms?: { term: string; definition: string }[];
  baselineSections?: SickSisterBaselineGroup[];
  faqs?: { q: string; a: string }[];
}

export interface SickSisterDocument {
  title: string;
  quickAnswer: string;
  tocLabel: string;
  sections: SickSisterDocumentSection[];
}

export const sickSisterDocument = rawDoc as SickSisterDocument;

export const sickSisterPath = '/learn/sick-sister-strategy-and-double-purge-framework/';

export const sickSisterChapter = {
  id: 57,
  position: 71,
  slug: 'sick-sister-strategy-and-double-purge-framework',
  title: 'Sick Sister: Market Selection and Two-Sided Sweeps',
  seoTitle: 'Sick Sister: Market Selection & Two-Sided Sweeps',
  description:
    'Learn the ICT Sick Sister strategy: rank YM, ES, and NQ in consolidation, separate catch-up longs from SMT reversals, and study two-sided sweeps.',
};

export const sickSisterDates = {
  published: { iso: '2026-10-15', label: '15 October 2026' },
  updated: { iso: '2026-11-28', label: '28 November 2026' },
};

export const sickSisterInterpretation =
  'All synthetic YM, ES, NQ, and Forex Sick Sister comparisons, two-sided sweep animations, 3D candlestick scenes, and stick-figure stories are educational chart-geometry models, not live quotes or guaranteed catch-up outcomes.';

export const sickSisterSources: CurriculumSource[] = [
  {
    title: '2023 ICT — Sick Sister Consolidation Example, 8 May 2023',
    url: 'https://www.youtube.com/watch?v=VSSwM6rDIg0',
    scope:
      'Selected original-caption passages from approximately 01:00–10:50 were reviewed. Dow clears two highs, ES clears one, and Nasdaq clears neither; the weaker index is studied for a contextual catch-up long from a discount OB/FVG reference rather than treated as an automatic short.',
  },
  {
    title: 'CME Group — Micro E-mini Nasdaq-100, S&P 500 & Dow Contract Specs',
    url: 'https://www.cmegroup.com/markets/equities/nasdaq/micro-e-mini-nasdaq-100.contractSpecs.html',
    scope:
      'Primary exchange reference for centralized futures matching, front-month Extended Trading Hours data alignment, and micro contract point values (MNQ $2/pt, MES $5/pt, MYM $0.50/pt).',
  },
  {
    title: 'NYSE — Core Trading Hours & Market Holidays',
    url: 'https://www.nyse.com/trade/hours-calendars',
    scope:
      'Primary exchange reference establishing the 09:30 AM Eastern U.S. equity open used to align YM, ES, and NQ morning range comparisons.',
  },
  {
    title: 'NIST — Daylight Saving Time Rules (America/New_York)',
    url: 'https://www.nist.gov/pml/time-and-frequency-division/popular-links/daylight-saving-time-dst',
    scope:
      'Authoritative U.S. timekeeping reference for aligning cross-market timestamps accurately across EDT (UTC-4) and EST (UTC-5).',
  },
  {
    title: 'SEC Investor.gov — Stop Order & Limit Order Execution Mechanics',
    url: 'https://www.investor.gov/introduction-investing/investing-basics/glossary/stop-order',
    scope:
      'Primary regulatory reference explaining stop-market trigger slippage and unfilled limit orders during volatile two-sided sweeps.',
  },
];

export const sickSisterQuizzes: Omit<ChapterQuizQuestion, 'id'>[] = [
  {
    question:
      'In ICT’s reviewed 8 May 2023 Sick Sister consolidation example, Dow (YM) cleared both selected highs, ES cleared one, and Nasdaq (NQ) cleared neither. How was NQ evaluated?',
    context: 'Compare the sourced consolidation review against the common myth of always shorting weakness.',
    options: [
      'As a conditional catch-up long candidate only after NQ retraced into a discount Order Block / FVG area toward nearer buy-side references.',
      'As an automatic market-short signal because it was the weakest index.',
      'As an immediate market-buy above the range high with no pullback required.',
      'As a chart to ignore completely because only the strongest index can be traded.',
    ],
    correctIndex: 0,
    explanation:
      'In the 8 May 2023 consolidation review, lagging NQ was studied for a contextual catch-up long after pulling back into a discount OB/FVG reference—contradicting the myth that the weakest index is always a short.',
  },
  {
    question:
      'What primary market-context factor separates a Sick Sister catch-up study from a traditional SMT Divergence reversal?',
    options: [
      'Market regime: Sick Sister is applied in sideways consolidation ranges for symmetry catch-up, while traditional SMT focuses on exhaustion at higher-timeframe trending swing points.',
      'Chart color: Sick Sister uses green candles while SMT only uses black-and-white bars.',
      'Timeframe: Sick Sister works only on monthly charts while SMT works only on 15-second charts.',
      'There is no difference; both terms always mean reversing against the strongest market.',
    ],
    correctIndex: 0,
    explanation:
      'Both compare correlated cracks, but regime changes the hypothesis: consolidation ranges favor symmetry catch-up on the laggard, whereas major trending swing extremes favor SMT reversal exhaustion.',
  },
  {
    question:
      'How should the "Double Purge" (two-sided range sweep) label be documented relative to the sourced 8 May 2023 Sick Sister consolidation example?',
    options: [
      'As a separate descriptive label and selected research variation, because no official originating lecture establishes it as a mandatory Sick Sister rule.',
      'As an authenticated 2026 requirement that guarantees a reversal after the second sweep.',
      'As proof that the entire exchange order book has zero remaining resting orders.',
      'As a replacement for setting a stop-loss order below the discount array.',
    ],
    correctIndex: 0,
    explanation:
      'Two-sided sweeps describe an observable price sequence beyond both sides of a range; keeping them separate from sourced Sick Sister material ensures transparent research and preserves failing continuation cases.',
  },
  {
    question:
      'When applying the Sick Sister concept to major Forex pairs (DXY, EUR/USD, and GBP/USD), how does correlation direction differ from YM, ES, and NQ?',
    options: [
      'DXY is inversely correlated to EUR/USD and GBP/USD, whereas YM, ES, and NQ are positively correlated equity indices.',
      'DXY moves positively with EUR/USD and inversely with GBP/USD.',
      'Forex pairs have zero correlation with the U.S. Dollar Index.',
      'EUR/USD and GBP/USD trade on the centralized CME equity matching engine.',
    ],
    correctIndex: 0,
    explanation:
      'Because USD is the quote currency in EUR/USD and GBP/USD, a falling DXY aligns with rising EUR/USD and GBP/USD; the pair that lags behind its sibling in clearing a high becomes the Forex Sick Sister candidate.',
  },
  {
    question:
      'In our synthetic bullish NQ catch-up plan (Entry 102.0, Stop 98.5, Target 1 = 109.0), what are the exact gross reward-to-risk ratio and break-even hit frequency before costs?',
    context: 'Risk = 3.5 points; Reward = 7.0 points; Break-even = 1 / (1 + R).',
    options: [
      '2.00R gross and 33.33% break-even hit frequency before costs.',
      '1.00R gross and 50.00% break-even hit frequency before costs.',
      '3.00R gross and 25.00% break-even hit frequency before costs.',
      '0.50R gross and 66.67% break-even hit frequency before costs.',
    ],
    correctIndex: 0,
    explanation:
      '7.0 / 3.5 = 2.00R gross. Plugging R = 2 into 1 / (1 + R) gives 1 / 3 = 33.33% before commissions, spreads, and slippage, which always raise the live break-even requirement.',
  },
  {
    question:
      'Which scenario is the clearest fundamental decoupling trap where a lagging NQ chart should NOT be forced into a Sick Sister catch-up long?',
    options: [
      'A surprise mega-cap tech earnings shock is actively driving NQ downward through its discount Order Block low while YM holds flat on industrial strength.',
      'A quiet morning consolidation with overlapping NDOG levels where YM and ES hold firmly above Equilibrium.',
      'A synchronized ETH 5-minute comparison where NQ taps a pre-marked discount FVG at 09:55 NY.',
      'A session where all three charts use America/New_York time and front-month futures feeds.',
    ],
    correctIndex: 0,
    explanation:
      'When a sector-specific catalyst drives genuine fundamental decoupling and NQ closes beneath its discount invalidation floor, the catch-up hypothesis is broken—forcing a long fights real repricing.',
  },
];
