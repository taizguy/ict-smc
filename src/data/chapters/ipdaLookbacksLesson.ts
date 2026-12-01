import type { CurriculumSource } from '../curriculumReview';
import type { ChapterQuizQuestion } from './chapterQuizzes';
import data from './ipdaLookbacksDocument.json';

export interface IpdaLookbacksBlock {
  type: 'paragraph' | 'list' | 'table' | 'callout' | 'definition' | 'formula';
  text?: string;
  items?: string[];
  rows?: string[][];
  name?: string;
  kind?: 'definition' | 'formula' | 'heuristic';
}

export interface IpdaLookbacksSection {
  number: number;
  icon: string;
  title: string;
  blocks: IpdaLookbacksBlock[];
}

export const ipdaLookbacksDocument = data as {
  h1: string;
  seoTitle: string;
  metaDescription: string;
  quickAnswer: string;
  takeaways: string[];
  sections: IpdaLookbacksSection[];
  faqs: { question: string; answer: string }[];
};

export const ipdaLookbacksPath = '/learn/core-content-month-5-quarterly-shifts-and-position-trading/';

export const ipdaLookbacksDates = {
  published: { iso: '2026-10-15', label: '15 October 2026' },
  updated: { iso: '2026-12-01', label: '1 December 2026' },
};

export const ipdaLookbacksSources: CurriculumSource[] = [
  {
    title: 'ICT Core Content Month 5 — IPDA Data Ranges, Quarterly Shifts & Position Sizing',
    url: 'https://learnsmc.xyz/learn/core-content-month-5-quarterly-shifts-and-position-trading/',
    scope:
      'Preserves baseline 41.1–41.4 and absorbed 28.2 paragraphs covering 20/40/60-day lookbacks, non-fixed quarterly shifts, open-float evidence limits, and allocation denominator math.',
  },
  {
    title: 'LearnSMC Dealing Ranges & Higher-Timeframe Liquidity Maps',
    url: 'https://learnsmc.xyz/learn/htf-liquidity-maps/',
    scope:
      'Connects 20-, 40-, and 60-day range highs/lows and 50% equilibrium partitions to multi-week liquidity mapping.',
  },
  {
    title: 'CFTC — Futures/FX Risk & Stop-Order Execution Disclosure',
    url: 'https://www.cftc.gov/LearnAndProtect/AdvisoriesAndArticles/index.htm',
    scope:
      'Documents gap risk, correlated exposure, financing costs, and why stop orders never guarantee exact fill prices.',
  },
];

export const ipdaLookbacksQuizzes: Omit<ChapterQuizQuestion, 'id'>[] = [
  {
    question: 'What approximate durations do the 20-, 40-, and 60-trading-day IPDA lookbacks represent?',
    context: 'Distinguish trading days from calendar months.',
    options: [
      'Roughly 1 trading month (20 days), 2 trading months (40 days), and 1 quarter / 3 trading months (60 days).',
      'Roughly 20 weeks, 40 weeks, and 60 weeks.',
      'Six calendar months across every window.',
      'Intraday 20-, 40-, and 60-minute scalp intervals only.',
    ],
    correctIndex: 0,
    explanation:
      'With ~20 completed trading sessions per month, 20, 40, and 60 days correspond to roughly 1, 2, and 3 trading months (one quarter).',
  },
  {
    question: 'What does the reviewed Month 5 IPDA lesson emphasize about Quarterly Shifts and calendar months?',
    context: 'Review Section 41.1 carefully.',
    options: [
      'Delivery shifts do not always coincide neatly with March, June, September, or December; calendar quarters and rolling windows are distinct references.',
      'Price is guaranteed to reverse 500–1,000 pips on the first day of every March, June, September, and December.',
      'Quarterly shifts only ever appear on 5-minute charts.',
      'You should mark shifts only after revealing the next 90 days of candles.',
    ],
    correctIndex: 0,
    explanation:
      'Quarterly shifts are studied using rolling observation rules recorded on the anchor date—neither calendar boundaries nor fixed pip targets are guaranteed.',
  },
  {
    question: 'What is "Open Float" in IPDA studies, and what is its evidence limit on an OHLC chart?',
    context: 'Separate observed price boundaries from inferred resting orders.',
    options: [
      'Potential resting interest around 20/40/60-day highs and lows; OHLC charts show traded prices, not pending order books or trader identities.',
      'A live exchange feed showing exact institutional limit orders at every tick.',
      'A guaranteed trigger that forces price to sweep both highs and lows every month.',
      'The daily swap interest charged on overnight Forex positions.',
    ],
    correctIndex: 0,
    explanation:
      'Open float is an analytical model for potential resting stops around major historical extremes; testing stronger claims requires order-book execution data.',
  },
  {
    question: 'If an account holds $100,000 and allocates a 25% sleeve ($25,000) while risking 2% of that sleeve, what is the true cash risk and whole-account percentage?',
    context: 'Apply the Month 5 allocation denominator rule (Section 41.4).',
    options: [
      '$500 cash risk, which equals 0.50% of the $100,000 whole account.',
      '$2,000 cash risk, which equals 2.00% of the whole account.',
      '$250 cash risk, which equals 0.25% of the whole account.',
      '$5,000 cash risk, which equals 5.00% of the whole account.',
    ],
    correctIndex: 0,
    explanation:
      '2% of the $25,000 allocated sleeve is $500, which is 0.50% of the $100,000 total account equity. Always state the denominator.',
  },
  {
    question: 'Why must the current incomplete Daily candle normally be excluded and broker Sunday bars handled consistently when counting 20/40/60 bars?',
    context: 'Keep rolling lookbacks reproducible.',
    options: [
      'An incomplete live bar changes mid-session and extra Sunday mini-bars shrink the true number of full trading sessions included in a 20-bar count.',
      'Sunday bars always contain the highest volume of the week.',
      'Counting incomplete live bars locks the 50% equilibrium permanently.',
      'Broker calendars never affect Daily candlestick counts.',
    ],
    correctIndex: 0,
    explanation:
      'Stating the anchor, trading calendar, and exclusion of the incomplete day keeps the 20/40/60-day high, low, and midpoint consistent across tests.',
  },
];
