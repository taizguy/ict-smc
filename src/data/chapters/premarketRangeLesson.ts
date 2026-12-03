import type { CurriculumSource } from '../curriculumReview';
import type { ChapterQuizQuestion } from './chapterQuizzes';
import data from './premarketRangeDocument.json';

export interface PremarketRangeBlock {
  type: 'paragraph' | 'list' | 'table' | 'callout' | 'definition' | 'formula';
  text?: string;
  items?: string[];
  rows?: string[][];
  name?: string;
  kind?: 'definition' | 'formula' | 'heuristic';
}

export interface PremarketRangeSection {
  number: number;
  icon: string;
  title: string;
  blocks: PremarketRangeBlock[];
}

export const premarketRangeDocument = data as {
  h1: string;
  seoTitle: string;
  metaDescription: string;
  quickAnswer: string;
  takeaways: string[];
  sections: PremarketRangeSection[];
  faqs: { question: string; answer: string }[];
};

export const premarketRangePath = '/learn/nq-es-premarket-session-rules-morning-engine/';

export const premarketRangeDates = {
  published: { iso: '2026-10-27', label: '27 October 2026' },
  updated: { iso: '2026-12-03', label: '3 December 2026' },
};

export const premarketRangeSources: CurriculumSource[] = [
  {
    title: 'LearnSMC Chapter 43 — Pre-Market Range: NQ and ES 7–9 AM Study',
    url: 'https://learnsmc.xyz/learn/nq-es-premarket-session-rules-morning-engine/',
    scope:
      'Covers the 07:00–09:00 New York range, 08:30 event cutoffs, octants, trending vs. balanced paths, and Location + Event + Execution separation.',
  },
  {
    title: 'LearnSMC — ICT Opening Range: 9:30 to 10:00',
    url: 'https://learnsmc.xyz/learn/0930-am-opening-range-theory/',
    scope:
      'Keeps the 07:00–09:00 pre-market box distinct from the 09:30–10:00 cash opening range and 08:00–09:30 Venom reference.',
  },
  {
    title: 'LearnSMC — SMT Divergence: Bullish, Bearish, NQ and ES',
    url: 'https://learnsmc.xyz/learn/smt-divergence-mechanics/',
    scope:
      'Supports aligned NQ and ES pre-market boundary comparisons across matched New York timestamps.',
  },
];

export const premarketRangeQuizzes: Omit<ChapterQuizQuestion, 'id'>[] = [
  {
    question: 'What time window does the ICT 2026 pre-market range measure, and when does the cutoff shift?',
    context: 'Verify Section 48.1 window and event-day rules.',
    options: [
      '07:00–09:00 New York local time, using an explicitly labelled 08:30 cutoff on scheduled 08:30 report days.',
      '08:00–09:30 New York, identical to the 2025 Venom range.',
      '09:30–10:30 New York cash session first hour.',
      '00:00–00:30 midnight opening range.',
    ],
    correctIndex: 0,
    explanation:
      'The 07:00–09:00 study keeps its boundaries distinct from 08:00–09:30 Venom and 09:30–10:30 first-hour ranges, labelling 08:30 event cutoffs separately.',
  },
  {
    question: 'For a frozen 100–116 pre-market range, what are the midpoint, octant step size, and upper eighth level?',
    context: 'Check Section 48.2 & 48.3 octant arithmetic.',
    options: [
      'Midpoint 108, octant step 2 points ((116 − 100) ÷ 8), and upper eighth 114.',
      'Midpoint 108, octant step 4 points, and upper eighth 112.',
      'Midpoint 106, octant step 2 points, and upper eighth 114.',
      'Midpoint 108, octant step 1 point, and upper eighth 115.',
    ],
    correctIndex: 0,
    explanation:
      'Divide H − L (16) by 8 to get 2 points per octant; 100 + 7 × 2 = 114 is the upper eighth (0.875).',
  },
  {
    question: 'On a 1-minute chart where bar timestamps denote bar opens, does the 09:00 bar belong inside a 07:00–09:00 pre-market range?',
    context: 'Check Section 48.5 bar-boundary precision.',
    options: [
      'No. A bar opening at 09:00 belongs to the next interval; the 07:00–09:00 window closes when the 08:59 bar finishes.',
      'Yes, include 09:00 through 09:30.',
      'Only if the bar closes green.',
      'Chart timezone does not affect which bars enter the box.',
    ],
    correctIndex: 0,
    explanation:
      'Stating bar-open timestamp conventions prevents accidentally leaking 09:00 cash-approach bars into the 07:00–09:00 study.',
  },
  {
    question: 'Does a strongly trending 07:00–09:00 pre-market morning guarantee a reversal at 09:30?',
    context: 'Review Section 48.4 contrasting outcomes.',
    options: [
      'No. A trending pre-market can reverse, balance, or continue trending after 09:30—continuation is an essential contrasting outcome.',
      'Yes, trending pre-market ranges always reverse 100% of the time.',
      'Only on Fridays without economic reports.',
      'Yes, if you shift the pre-market low at 10:00 to match the entry.',
    ],
    correctIndex: 0,
    explanation:
      'Treat reversal tendencies as falsifiable hypotheses rather than fixed rules, and keep anchors fixed without post-entry edits.',
  },
  {
    question: 'In Section 48.7, how do Location, Event, and Execution differ if price sweeps 116, closes at 113, and prints a 113–115 FVG?',
    context: 'Separate setup layers cleanly.',
    options: [
      'Overlap with 114 is Location; the 116 sweep and close back at 113 are Event; a 114 limit with >117 stop (and possible non-fill) is Execution.',
      'Drawing the 114 octant automatically creates a filled short trade.',
      'A 113–115 FVG formed before the 116 sweep still counts as post-sweep confirmation.',
      'Execution ignores invalidation and missed limit fills.',
    ],
    correctIndex: 0,
    explanation:
      'Location, Event sequence, and Execution rules are three separate layers—unfilled limits and stop-outs must remain logged honestly.',
  },
];
