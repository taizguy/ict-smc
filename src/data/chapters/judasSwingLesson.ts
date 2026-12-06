import type { CurriculumSource } from '../curriculumReview';
import type { ChapterQuizQuestion } from './chapterQuizzes';
import data from './judasSwingDocument.json';

export interface JudasSwingBlock {
  type: 'paragraph' | 'list' | 'table' | 'callout' | 'definition' | 'formula';
  text?: string;
  tone?: 'key' | 'level' | 'confirm' | 'warn';
  items?: string[];
  rows?: string[][];
  name?: string;
  kind?: 'definition' | 'formula' | 'heuristic';
}

export interface JudasSwingSection {
  number: number;
  icon: string;
  title: string;
  blocks: JudasSwingBlock[];
}

export const judasSwingDocument = data as {
  h1: string;
  seoTitle: string;
  metaDescription: string;
  quickAnswer: string;
  takeaways: string[];
  sections: JudasSwingSection[];
  faqs: { question: string; answer: string }[];
};

export const judasSwingPath = '/learn/judas-swing/';

export const judasSwingDates = {
  published: { iso: '2026-10-15', label: '15 October 2026' },
  updated: { iso: '2026-12-06', label: '6 December 2026' },
};

export const judasSwingSources: CurriculumSource[] = [
  {
    title: 'LearnSMC Chapter 65 — Judas Swing: The Fake Move Before the Real One',
    url: 'https://learnsmc.xyz/learn/judas-swing/',
    scope:
      'Documents 00:00 America/New_York Midnight Open anchors, Asian range pools, London/NY Killzone manipulation timing, MSS displacement rules, and breakout non-fade guards.',
  },
  {
    title: 'LearnSMC Daily Profiles & Power of Three (PO3)',
    url: 'https://learnsmc.xyz/learn/daily-profiles-and-intraday-power-of-three-po3/',
    scope:
      'Establishes Accumulation, Manipulation, Distribution phases and No-Return trend exceptions.',
  },
  {
    title: 'LearnSMC The Asian Range and London Open',
    url: 'https://learnsmc.xyz/learn/asian-range-london-open/',
    scope:
      'Defines overnight range bounds and liquidity concentration ahead of European open.',
  },
];

export const judasSwingQuizzes: Omit<ChapterQuizQuestion, 'id'>[] = [
  {
    question: 'Which Power of Three (PO3) phase does the Judas Swing directly represent?',
    context: 'Review Section 1 anatomy.',
    options: [
      'Manipulation — the opening false excursion sweeping resting liquidity before true directional Distribution.',
      'Accumulation — quiet Asian sideways consolidation.',
      'Post-close settlement at 17:00 ET.',
      'Weekend gap rebalancing.',
    ],
    correctIndex: 0,
    explanation:
      'The Judas Swing embodies PO3 Manipulation ahead of the main London or New York expansion leg.',
  },
  {
    question: 'Which two time windows host most ICT Judas Swing setups in DST-aware America/New_York time?',
    context: 'Check Section 2 clock table.',
    options: [
      'Primary: London Open (02:00–05:00 ET); Secondary: New York AM Open (08:30–10:00 ET).',
      'Lunch (12:00–13:00 ET) and Post-Close (17:00–19:00 ET).',
      'Only Fridays between 15:50 and 16:00 ET.',
      'Fixed GMT without daylight saving shifts.',
    ],
    correctIndex: 0,
    explanation:
      'High-volume opening liquidity injections occur during London Open and NY 08:30–10:00 ET transitions.',
  },
  {
    question: 'Why must traders never blindly fade the first breakout of the Asian range without confirmation?',
    context: 'Review Section 3 breakout distinction.',
    options: [
      'Because on strong trend days price expands continuously away without returning to Midnight Open—only MSS + Displacement confirms a reversal.',
      'Because Asian highs can never be swept twice.',
      'Because London Open always moves 200 pips upward first.',
      'Because Midnight Open disappears after 03:00 ET.',
    ],
    correctIndex: 0,
    explanation:
      'Waiting for sweep + reclaim + MSS filters out real trend continuations that crush blind counter-trend entries.',
  },
  {
    question: 'In the Section 4 worked bullish scenario (Midnight Open 110, Asian Range 106–114), what confirms entry after dipping to 103?',
    context: 'Inspect Section 4 numbers.',
    options: [
      'Snapping back above 110, breaking internal high 112 with displacement, leaving FVG 108–110, with invalidation below 103.',
      'Buying immediately at 105.9 before displacement appears.',
      'Shorting 103 toward zero without stops.',
      'Waiting until 16:00 ET close.',
    ],
    correctIndex: 0,
    explanation:
      'Displacement breaking internal structure creates an actionable PD array trigger anchored by the 103 sweep stop.',
  },
  {
    question: 'How does the 00:00 ET Midnight Open guide a Bearish Judas Swing bias?',
    context: 'Check Section 2 table.',
    options: [
      'Wait for price to rally above Midnight Open (and Asian High) to purge buy stops, then displace sharply back below 00:00 Open.',
      'Sell automatically whenever price is below Midnight Open at 00:05 ET.',
      'Ignore Asian Highs completely on bearish days.',
      'Hold shorts even if price breaks higher on heavy displacement.',
    ],
    correctIndex: 0,
    explanation:
      'Bearish manipulation engineers a temporary premium excursion above 00:00 Open before breaking structure downward.',
  },
];
