import type { CurriculumSource } from '../curriculumReview';
import type { ChapterQuizQuestion } from './chapterQuizzes';
import data from './weeklyRangeExpansionDocument.json';

export interface WeeklyRangeExpansionBlock {
  type: 'paragraph' | 'list' | 'table' | 'callout' | 'definition' | 'formula';
  text?: string;
  tone?: 'key' | 'level' | 'confirm' | 'warn';
  items?: string[];
  rows?: string[][];
  name?: string;
  kind?: 'definition' | 'formula' | 'heuristic';
}

export interface WeeklyRangeExpansionSection {
  number: number;
  icon: string;
  title: string;
  blocks: WeeklyRangeExpansionBlock[];
}

export const weeklyRangeExpansionDocument = data as {
  h1: string;
  seoTitle: string;
  metaDescription: string;
  quickAnswer: string;
  takeaways: string[];
  sections: WeeklyRangeExpansionSection[];
  faqs: { question: string; answer: string }[];
};

export const weeklyRangeExpansionPath = '/learn/ict-charter-model-2-weekly-range-expansion/';

export const weeklyRangeExpansionDates = {
  published: { iso: '2026-12-15', label: '15 December 2026' },
  updated: { iso: '2026-12-15', label: '15 December 2026' },
};

export const weeklyRangeExpansionSources: CurriculumSource[] = [
  {
    title: 'LearnSMC Chapter 75 — Weekly Range: Expansion and Reversal Studies',
    url: 'https://learnsmc.xyz/learn/ict-charter-model-2-weekly-range-expansion/',
    scope:
      'Examines weekly expansion vs. midweek reversal profiles, Tuesday pivot scenarios, date-aware multi-session timezone discipline, and Thursday/Friday cutoff matrices.',
  },
  {
    title: 'LearnSMC Chapter 45 — ICT Weekly Profile & Five-Day Framework',
    url: 'https://learnsmc.xyz/learn/the-weekly-profile-and-five-day-delivery-model/',
    scope: 'Covers Monday–Friday institutional weekly delivery templates.',
  },
];

export const weeklyRangeExpansionQuizzes: Omit<ChapterQuizQuestion, 'id'>[] = [
  {
    question: 'At Monday’s market open, how should a proposed Tuesday Low of the Week be treated?',
    context: 'Review Section 2 on Tuesday High/Low formation.',
    options: [
      'As a conditional scenario with a clear invalidation level—never as a confirmed extreme.',
      'As a statistical certainty that price cannot break.',
      'As an automatic 100-pip profit guarantee.',
      'As a reason to remove all stop-losses.',
    ],
    correctIndex: 0,
    explanation: 'Early in the week, the eventual weekly extreme is unknown; you must state what would contradict the Tuesday thesis.',
  },
  {
    question: 'Why must a multi-session study record both the date and timezone (e.g., America/New_York vs. London local)?',
    context: 'Check Section 3 on date-aware multi-session studies.',
    options: [
      'Because London local time and New York time are different clocks, and misaligning them shifts session boundaries.',
      'Because weekly ranges only exist in London.',
      'Because timezone names determine market direction.',
      'To hide unfilled orders.',
    ],
    correctIndex: 0,
    explanation: 'Consistent timezone timestamps keep session sweeps and structural breaks comparable across dates.',
  },
  {
    question: 'What must be included when evaluating a Thursday/Friday time-based exit rule?',
    context: 'Review Section 4 on target matrices.',
    options: [
      'Stopped positions, unfilled orders, open positions at cutoff, and all overnight/spread costs across both winners and losers.',
      'Only winning trades that hit the full target.',
      'Paper profits on missed limit orders.',
      'Only Tuesday trades.',
    ],
    correctIndex: 0,
    explanation: 'A time-based exit must be applied consistently to losing and flat examples as well as winners.',
  },
  {
    question: 'Does a chart offering a wide weekly target eliminate overnight gap risk and financing costs?',
    context: 'Review Section 1 on weekly horizon risks.',
    options: [
      'No; overnight exposure, gaps, and swap/rollover costs still affect realized performance.',
      'Yes; wide targets make spreads irrelevant.',
      'Yes; weekly charts never gap.',
      'Only on index futures.',
    ],
    correctIndex: 0,
    explanation: 'Holding across sessions exposes the position to overnight gaps and financing costs regardless of target width.',
  },
  {
    question: 'When a later move succeeds after Tuesday, is it valid to retroactively move your earlier Tuesday anchor?',
    context: 'Review Section 3 on anchor discipline.',
    options: [
      'No; a later successful move never justifies moving an earlier anchor or discarding no-entry examples.',
      'Yes, if it improves the R-multiple.',
      'Yes, on Fridays only.',
      'Only if the weekly midpoint was touched.',
    ],
    correctIndex: 0,
    explanation: 'Moving anchors in hindsight corrupts backtest integrity; retain no-entry and failed examples.',
  },
];
