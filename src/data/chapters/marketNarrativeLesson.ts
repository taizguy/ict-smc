import type { CurriculumSource } from '../curriculumReview';
import type { ChapterQuizQuestion } from './chapterQuizzes';
import data from './marketNarrativeDocument.json';

export interface MarketNarrativeBlock {
  type: 'paragraph' | 'list' | 'table' | 'callout' | 'definition' | 'formula';
  text?: string;
  items?: string[];
  rows?: string[][];
  name?: string;
  kind?: 'definition' | 'formula' | 'heuristic';
}

export interface MarketNarrativeSection {
  number: number;
  icon: string;
  title: string;
  blocks: MarketNarrativeBlock[];
}

export const marketNarrativeDocument = data as {
  h1: string;
  seoTitle: string;
  metaDescription: string;
  quickAnswer: string;
  takeaways: string[];
  sections: MarketNarrativeSection[];
  faqs: { question: string; answer: string }[];
};

export const marketNarrativePath = '/learn/building-market-narrative/';

export const marketNarrativeDates = {
  published: { iso: '2026-12-02', label: '2 December 2026' },
  updated: { iso: '2026-12-02', label: '2 December 2026' },
};

export const marketNarrativeSources: CurriculumSource[] = [
  {
    title: 'LearnSMC Building a Market Narrative: Timeframe, Liquidity, Time',
    url: 'https://learnsmc.xyz/learn/building-market-narrative/',
    scope:
      'Unifies top-down HTF/ITF/LTF hierarchy, the ERL <-> IRL liquidity cycle, Killzone/macro timing gates, and explicit invalidation rules.',
  },
  {
    title: 'LearnSMC Top-Down Multi-Timeframe Analysis',
    url: 'https://learnsmc.xyz/learn/the-complete-ict-top-down-model-and-execution-blueprint/',
    scope:
      'Details how Monthly, Weekly, Daily, 4H, 1H, and 5m/1m charts divide narrative framing from execution.',
  },
  {
    title: 'LearnSMC Draw on Liquidity (DOL)',
    url: 'https://learnsmc.xyz/learn/draw-on-liquidity/',
    scope:
      'Connects external swing extremes and internal Fair Value Gaps into a repeatable directional roadmap.',
  },
];

export const marketNarrativeQuizzes: Omit<ChapterQuizQuestion, 'id'>[] = [
  {
    question: 'Which three pillars form a complete ICT market narrative?',
    context: 'Review the core framework equation.',
    options: [
      'Timeframe (top-down hierarchy), Liquidity (ERL/IRL Draw on Liquidity), and Time (Killzones and macro windows).',
      'RSI, MACD, and a 200-period moving average.',
      'Only 1-minute Fair Value Gaps regardless of session hour.',
      'News headlines alone without chart structure.',
    ],
    correctIndex: 0,
    explanation:
      'A structured narrative combines Higher-Timeframe context, a specific Liquidity cycle (ERL <-> IRL), and active Time windows.',
  },
  {
    question: 'In top-down analysis, what is the primary job of the 5-minute and 1-minute Lower Timeframes (LTF)?',
    context: 'Separate context charts from execution charts.',
    options: [
      'Waiting for MSS + displacement confirmation strictly after price reaches a preselected HTF/ITF zone during an active window.',
      'Establishing the Monthly and Weekly directional bias.',
      'Overriding a clear Daily structural invalidation.',
      'Trading every small imbalance during quiet midday lunch.',
    ],
    correctIndex: 0,
    explanation:
      'HTF defines the destination and bias; LTF only tests confirmation once Location and Time converge.',
  },
  {
    question: 'After price sweeps a major External Range Liquidity (ERL) high inside a bearish HTF zone and shifts structure downward, what typically forms the next narrative leg?',
    context: 'Follow the ERL <-> IRL cycle.',
    options: [
      'An inward draw toward Internal Range Liquidity (such as an opposing FVG) or the opposing external low.',
      'Immediate certainty that price will drop forever without pullbacks.',
      'Deleting the higher-timeframe chart completely.',
      'Entering long immediately above the swept high without confirmation.',
    ],
    correctIndex: 0,
    explanation:
      'Sweeping ERL often precedes an expansion toward IRL (imbalances/midpoints) or opposing ERL when confirmation arrives.',
  },
  {
    question: 'What is the disciplined response when your Daily chart is bullish, but the 1-hour chart is mid-pullback and has not yet reached a discount array?',
    context: 'Resolve timeframe conflict calmly.',
    options: [
      'Keep the Daily narrative primary, mark the discount POI, and wait for price to arrive inside an active Killzone before looking for LTF confirmation.',
      'Simultaneously buy and sell on the 1-minute chart.',
      'Abandon top-down analysis and flip Daily bias on every 5-minute candle.',
      'Enter blindly mid-range with no invalidation stop.',
    ],
    correctIndex: 0,
    explanation:
      'Patience lets intraday retracements reach higher-timeframe discount/premium levels where Time and Liquidity align.',
  },
  {
    question: 'What should you do when price closes decisively beyond your pre-stated Higher-Timeframe invalidation level?',
    context: 'Enforce falsifiability in journaling.',
    options: [
      'Suspend the original narrative, log the invalidation, and wait for new clean structure rather than revenge-flipping.',
      'Widen the stop endlessly until price comes back.',
      'Move the invalidation line further away after the candle closes.',
      'Ignore the breach because Killzone time was active.',
    ],
    correctIndex: 0,
    explanation:
      'An explicit invalidation boundary makes the narrative testable and prevents compounding losses when context shifts.',
  },
];
