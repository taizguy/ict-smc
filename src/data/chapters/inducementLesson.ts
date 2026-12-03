import type { CurriculumSource } from '../curriculumReview';
import type { ChapterQuizQuestion } from './chapterQuizzes';
import data from './inducementDocument.json';

export interface InducementBlock {
  type: 'paragraph' | 'list' | 'table' | 'callout' | 'definition' | 'formula';
  text?: string;
  items?: string[];
  rows?: string[][];
  name?: string;
  kind?: 'definition' | 'formula' | 'heuristic';
}

export interface InducementSection {
  number: number;
  icon: string;
  title: string;
  blocks: InducementBlock[];
}

export const inducementDocument = data as {
  h1: string;
  seoTitle: string;
  metaDescription: string;
  quickAnswer: string;
  takeaways: string[];
  sections: InducementSection[];
  faqs: { question: string; answer: string }[];
};

export const inducementPath = '/learn/inducement-false-breakouts/';

export const inducementDates = {
  published: { iso: '2026-12-03', label: '3 December 2026' },
  updated: { iso: '2026-12-03', label: '3 December 2026' },
};

export const inducementSources: CurriculumSource[] = [
  {
    title: 'LearnSMC Chapter 21 — Inducement and False Breakouts',
    url: 'https://learnsmc.xyz/learn/inducement-false-breakouts/',
    scope:
      'Documents mechanical pullback qualification, separating internal inducement from external sweeps and BOS, deeper POI confirmation, and logging failed inducement continuations.',
  },
  {
    title: 'LearnSMC — Turtle Soup: Failed Breakouts and Rejections',
    url: 'https://learnsmc.xyz/learn/ict-liquidity-turtle-soup-rejection-blocks/',
    scope:
      'Contrasts external swing false breakouts and rejection blocks with internal pre-POI inducement traps.',
  },
  {
    title: 'LearnSMC — Liquidity Sweep or Stop Hunt? What You Can Observe',
    url: 'https://learnsmc.xyz/learn/liquidity-sweep-vs-stop-hunt/',
    scope:
      'Clarifies what OHLC candlesticks directly measure versus unobservable stop quantities and participant intent.',
  },
];

export const inducementQuizzes: Omit<ChapterQuizQuestion, 'id'>[] = [
  {
    question: 'In SMC chart mapping, what makes an internal pullback qualify as inducement (IDM) ahead of a deeper Order Block?',
    context: 'Check mechanical pullback qualification before marking IDM.',
    options: [
      'A clear pullback that breaks the high or low of the preceding extreme impulse candle while sitting ahead of an unmitigated deeper POI.',
      'Any single inside bar whose high and low stay completely inside the prior candle.',
      'Any breakout candle that closes three ATRs beyond the range.',
      'Proof from an exchange feed showing exact retail stop sizes.',
    ],
    correctIndex: 0,
    explanation:
      'Mechanical qualification requires breaking the prior extreme bar without violating the impulse origin; inside bars are chart noise rather than structural inducement.',
  },
  {
    question: 'What does an OHLC candlestick false breakout directly prove on its own?',
    context: 'Separate observable price geometry from inferred intent.',
    options: [
      'That price crossed a reference boundary and closed back inside—without proving who placed stops or why.',
      'That a specific central bank deliberately hunted retail stops.',
      'That the next candle must reverse to the opposite swing.',
      'Exact resting order-book volume at the breakout level.',
    ],
    correctIndex: 0,
    explanation:
      'Candlesticks show price crossing a threshold and closing back inside; hidden order owners and deliberate intent cannot be verified from OHLC bars alone.',
  },
  {
    question: 'In a synthetic bullish leg from 100.00 to 116.00 with minor pullback 110.50 and Order Block 102.00–104.00, which sequence marks failed inducement?',
    context: 'Compare textbook IDM reversal with trend continuation.',
    options: [
      'Price sweeps below 110.50 and continues slicing through 102.00 with consecutive bearish closes and no upward MSS.',
      'Price wicks into 103.20, closes above 104.50, and prints an upward MSS above 112.00.',
      'Price pauses inside an inside bar at 114.00 without reaching 110.50.',
      'Price opens on Monday above 116.00 and stays above 116.00.',
    ],
    correctIndex: 0,
    explanation:
      'When price sweeps the inducement shelf and closes decisively past the deeper POI without a Market Structure Shift, the bullish inducement hypothesis has failed.',
  },
  {
    question: 'How does an external Liquidity Sweep (Turtle Soup) differ from internal Inducement (IDM)?',
    context: 'Compare location and analytical role.',
    options: [
      'Internal inducement sits ahead of a deeper unmitigated POI inside a leg, whereas Turtle Soup probes an established swing high/low or range boundary and rejects back inside.',
      'Inducement always guarantees a 5:1 target while Turtle Soup never fails.',
      'Turtle Soup only occurs on weekly charts while inducement only occurs on 1-minute charts.',
      'Both require an inside bar with zero wick.',
    ],
    correctIndex: 0,
    explanation:
      'Keeping internal pre-POI inducement separate from external swing false breakouts prevents misreading trend continuations as completed reversals.',
  },
  {
    question: 'Why must a falsifiable replay journal log rejected inside-bar noise and failed inducement sweeps?',
    context: 'Avoid hindsight bias when evaluating a filter rule.',
    options: [
      'Because evaluating a filter fairly requires counting losing continuations and missed inside-bar reversals alongside clean reversals.',
      'Because inside bars guarantee wins when traded during Asian lunch.',
      'Because failing to log losses automatically improves expectancy.',
      'To hide invalidation distances from transaction-cost calculations.',
    ],
    correctIndex: 0,
    explanation:
      'Logging both failures and filtered setups under pre-declared rules keeps inducement studies honest and prevents cherry-picked hindsight.',
  },
];
