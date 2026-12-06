import type { CurriculumSource } from '../curriculumReview';
import type { ChapterQuizQuestion } from './chapterQuizzes';
import data from './dailyProfilesDocument.json';

export interface DailyProfilesBlock {
  type: 'paragraph' | 'list' | 'table' | 'callout' | 'definition' | 'formula';
  text?: string;
  items?: string[];
  rows?: string[][];
  name?: string;
  kind?: 'definition' | 'formula' | 'heuristic';
}

export interface DailyProfilesSection {
  number: number;
  anchorId?: string;
  icon: string;
  title: string;
  blocks: DailyProfilesBlock[];
}

export const dailyProfilesDocument = data as {
  h1: string;
  seoTitle: string;
  metaDescription: string;
  quickAnswer: string;
  takeaways: string[];
  sections: DailyProfilesSection[];
  faqs: { question: string; answer: string }[];
};

export const dailyProfilesPath = '/learn/daily-profiles-and-intraday-power-of-three-po3/';

export const dailyProfilesDates = {
  published: { iso: '2026-10-15', label: '15 October 2026' },
  updated: { iso: '2026-12-06', label: '6 December 2026' },
};

export const dailyProfilesSources: CurriculumSource[] = [
  {
    title: 'LearnSMC Chapter 47 — Daily Profiles and Power of Three (Sections 21.1–21.3, 44.1–44.4)',
    url: 'https://learnsmc.xyz/learn/daily-profiles-and-intraday-power-of-three-po3/',
    scope:
      'Defines PO3/AMD as an interpretive hypothesis, specifies 00:00 America/New_York Midnight Open conventions, documents no-return days, and removes unverified percentage rules.',
  },
  {
    title: 'LearnSMC Trading Sessions & Kill Zones',
    url: 'https://learnsmc.xyz/learn/kill-zones-explained/',
    scope:
      'Establishes DST-aware America/New_York clock windows for Asian balance, London Open Judas sweeps, and New York AM/PM delivery.',
  },
  {
    title: 'LearnSMC Asian Range & London Open Liquidity',
    url: 'https://learnsmc.xyz/learn/asian-range-london-open/',
    scope:
      'Details how overnight Asian consolidation bounds feed into early London Open sweeps and New York continuation or reversal profiles.',
  },
];

export const dailyProfilesQuizzes: Omit<ChapterQuizQuestion, 'id'>[] = [
  {
    question: 'Which statement accurately describes Power of Three (PO3 / AMD) on a daily chart?',
    context: 'Review Section 1 on PO3 as a hypothesis rather than a compulsory lifecycle.',
    options: [
      'It is an interpretive framework mapping Accumulation, Manipulation, and Distribution onto a daily candle, while consolidation and immediate trends remain valid outcomes.',
      'It proves every daily candle must trade Asian range, London Judas, and NY expansion in exact order.',
      'Candle OHLC bars reveal exactly which institutional desk accumulated inventory.',
      'Manipulation guarantees the rest of the day cannot reverse.',
    ],
    correctIndex: 0,
    explanation:
      'PO3 organizes intraday sequence as a testable hypothesis; candle data cannot verify intent and does not force every session into three stages.',
  },
  {
    question: 'What is the New York Midnight Open reference?',
    context: 'Verify timezone and feed definitions in Section 2.',
    options: [
      'The selected data feed’s first available price at or after 00:00 America/New_York local time.',
      'A fixed universal exchange settlement identical across every global stock market.',
      'Fixed EST UTC-5 year-round regardless of Daylight Saving Time.',
      'Always identical to the 50% equilibrium of the monthly dealing range.',
    ],
    correctIndex: 0,
    explanation:
      'The Midnight Open uses DST-aware America/New_York time on the active data feed; it is a chart reference rather than a universal exchange open.',
  },
  {
    question: 'How should a disciplined trader handle a "no-return" bearish day that drops straight from 00:00 and 08:30 ET without pulling back above either open?',
    context: 'Review Section 5 on price not returning to the open.',
    options: [
      'Accept no trade under the chosen open filter instead of chasing late or deleting the rule mid-session.',
      'Delete the Midnight Open filter after seeing how far price dropped so the missed move counts.',
      'Assume price is guaranteed to return above 00:00 before the daily close.',
      'Buy blindly below 00:00 because every discount move must become bullish.',
    ],
    correctIndex: 0,
    explanation:
      'Opening prices are context, not mandatory destinations; silently dropping a filter after a big move corrupts backtest integrity.',
  },
  {
    question: 'Why are unverified claims such as "Tuesday sets the weekly low 70% of the time" or "London Close retraces 20%–38.2%" excluded from LearnSMC standards?',
    context: 'Check Section 3 and Section 6 epistemic guardrails.',
    options: [
      'Without a stated instrument, multi-year dataset, session window, and neutral denominator including failures, exact numbers create false precision.',
      'Because London Close always retraces exactly 50% instead.',
      'Because America/New_York does not apply to London Close.',
      'Because daily candles do not have wicks on weekdays.',
    ],
    correctIndex: 0,
    explanation:
      'Empirical ratios require reproducible datasets, explicit boundaries, and neutral inclusion of non-reversing days.',
  },
  {
    question: 'What distinguishes a New York Reversal daily profile from a Classic PO3 Expansion day?',
    context: 'Compare daily archetypes in Section 3.',
    options: [
      'London drives early into a higher-timeframe PD array or liquidity pool, and the 08:30–09:30 NY session sweeps and reverses London’s direction.',
      'New York Reversal has no 00:00 Midnight Open on the chart.',
      'Classic PO3 Expansion prohibits any trading during London hours.',
      'New York Reversal only occurs on Sundays.',
    ],
    correctIndex: 0,
    explanation:
      'In a NY Reversal profile, London establishes the deceptive impulse into a higher-timeframe objective before New York AM turns the day.',
  },
];
