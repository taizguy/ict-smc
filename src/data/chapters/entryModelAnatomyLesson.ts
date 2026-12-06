import type { CurriculumSource } from '../curriculumReview';
import type { ChapterQuizQuestion } from './chapterQuizzes';
import data from './entryModelAnatomyDocument.json';

export interface EntryModelAnatomyBlock {
  type: 'paragraph' | 'list' | 'table' | 'callout' | 'definition' | 'formula';
  text?: string;
  tone?: 'key' | 'level' | 'confirm' | 'warn';
  items?: string[];
  rows?: string[][];
  name?: string;
  kind?: 'definition' | 'formula' | 'heuristic';
}

export interface EntryModelAnatomySection {
  number: number;
  icon: string;
  title: string;
  blocks: EntryModelAnatomyBlock[];
}

export const entryModelAnatomyDocument = data as {
  h1: string;
  seoTitle: string;
  metaDescription: string;
  quickAnswer: string;
  takeaways: string[];
  sections: EntryModelAnatomySection[];
  faqs: { question: string; answer: string }[];
};

export const entryModelAnatomyPath = '/learn/entry-model-anatomy/';

export const entryModelAnatomyDates = {
  published: { iso: '2026-10-15', label: '15 October 2026' },
  updated: { iso: '2026-12-06', label: '6 December 2026' },
};

export const entryModelAnatomySources: CurriculumSource[] = [
  {
    title: 'LearnSMC Chapter 63 — What Is an Entry Model? Anatomy of a Setup',
    url: 'https://learnsmc.xyz/learn/entry-model-anatomy/',
    scope:
      'Breaks down any rule-based ICT execution model into HTF draw, authorized clock window, liquidity sweep, displacement MSS, PD array trigger, and stop/target R:R geometry.',
  },
  {
    title: 'LearnSMC Market Structure Shift (MSS)',
    url: 'https://learnsmc.xyz/learn/market-structure-shift-mss-verified-directional-shift/',
    scope:
      'Defines displacement criteria required to validate a shift away from swept liquidity.',
  },
  {
    title: 'LearnSMC Draw on Liquidity: Choosing the Next Target',
    url: 'https://learnsmc.xyz/learn/draw-on-liquidity/',
    scope:
      'Connects external/internal liquidity targets to directional trade framing.',
  },
];

export const entryModelAnatomyQuizzes: Omit<ChapterQuizQuestion, 'id'>[] = [
  {
    question: 'What distinguishes a complete ICT entry model from an isolated candlestick or FVG pattern?',
    context: 'Review the 6-component framework in Section 1.',
    options: [
      'A complete model integrates HTF draw, active time window, liquidity sweep, displacement MSS, PD array trigger, and defined stop/target rules in order.',
      'A complete model requires only any 1-minute Fair Value Gap regardless of time of day.',
      'Entry models use fixed pip stops without inspecting swing highs or lows.',
      'Entry models guarantee wins whenever three bullish candles print.',
    ],
    correctIndex: 0,
    explanation:
      'A setup is a multi-factor execution sequence where timing, liquidity, and displacement validate the PD array trigger.',
  },
  {
    question: 'Why does an FVG printed during quiet 12:30 PM lunch without a prior liquidity sweep behave differently from a 10:04 ET post-sweep FVG?',
    context: 'Check context filtering in Section 3.',
    options: [
      'Lunch consolidation lacks institutional volume expansion and stop-clearing fuel, whereas post-sweep NY AM displacement aligns timing, liquidity, and momentum.',
      'FVGs automatically expire at 12:00 PM ET by broker software rule.',
      'Lunchtime FVGs only work for gold futures.',
      'Because 12:30 PM is always higher than 10:00 AM.',
    ],
    correctIndex: 0,
    explanation:
      'Cropped gap screenshots hide session time and liquidity fuel; full context filters low-expectancy lunch chop.',
  },
  {
    question: 'What is the main trade-off between setting a limit entry at the FVG edge versus 50% Consequent Encroachment (CE)?',
    context: 'Review entry vs. R:R geometry in Section 4.',
    options: [
      'The near edge gets filled more reliably with a wider stop, while 50% CE improves Reward-to-Risk at the cost of missing shallow pullbacks.',
      'Entering at 50% guarantees zero drawdown.',
      'The FVG edge automatically halves broker spreads.',
      'Edge entries do not require a protective stop loss.',
    ],
    correctIndex: 0,
    explanation:
      'Tighter entries lift R:R only when filled—missed trades and execution costs must be evaluated together.',
  },
  {
    question: 'Where does structural invalidation normally sit in a post-sweep MSS entry setup?',
    context: 'Check stop placement rules in Section 4.',
    options: [
      'Beyond the swing extreme created during the liquidity sweep (or the displacement origin) where the directional premise clearly breaks.',
      'Exactly 2 ticks from entry regardless of volatility.',
      'Hidden mentally with no real order until price doubles.',
      'At the opposing take-profit liquidity pool.',
    ],
    correctIndex: 0,
    explanation:
      'Placing stops at genuine structural invalidation aligns risk size with price reality instead of paper R:R tricks.',
  },
  {
    question: 'How do models like Silver Bullet, Judas Swing, and Unicorn fit into the anatomy framework?',
    context: 'Review Section 2 taxonomy.',
    options: [
      'They share the same six structural components while specializing which session window or PD array trigger is highlighted.',
      'Each uses completely unrelated price mechanics with zero overlap.',
      'None of them use liquidity sweeps or Market Structure Shifts.',
      'They replace the need to track timezones.',
    ],
    correctIndex: 0,
    explanation:
      'Understanding the shared six-part skeleton prevents model-hopping and exposes missing checklist items instantly.',
  },
];
