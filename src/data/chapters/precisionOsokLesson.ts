import type { CurriculumSource } from '../curriculumReview';
import type { ChapterQuizQuestion } from './chapterQuizzes';
import data from './precisionOsokDocument.json';

export interface PrecisionOsokBlock {
  type: 'paragraph' | 'list' | 'table' | 'callout' | 'definition' | 'formula';
  text?: string;
  tone?: 'key' | 'level' | 'confirm' | 'warn';
  items?: string[];
  rows?: string[][];
  name?: string;
  kind?: 'definition' | 'formula' | 'heuristic';
}

export interface PrecisionOsokSection {
  number: number;
  icon: string;
  title: string;
  blocks: PrecisionOsokBlock[];
}

export const precisionOsokDocument = data as {
  h1: string;
  seoTitle: string;
  metaDescription: string;
  quickAnswer: string;
  takeaways: string[];
  sections: PrecisionOsokSection[];
  faqs: { question: string; answer: string }[];
};

export const precisionOsokPath = '/learn/ict-charter-models-8-and-9-precision-and-osok/';

export const precisionOsokDates = {
  published: { iso: '2026-12-15', label: '15 December 2026' },
  updated: { iso: '2026-12-15', label: '15 December 2026' },
};

export const precisionOsokSources: CurriculumSource[] = [
  {
    title: 'LearnSMC Chapter 77 — Precision Entries and One Shot One Kill',
    url: 'https://learnsmc.xyz/learn/ict-charter-models-8-and-9-precision-and-osok/',
    scope:
      'Examines Model 8 (25-pip precision objective) and Model 9 (OSOK 50–75-pip weekly framework), separating entry from management, compounding myths, and out-of-sample replay.',
  },
  {
    title: 'LearnSMC Chapter 22 — Optimal Trade Entry (OTE)',
    url: 'https://learnsmc.xyz/learn/optimal-trade-entry-ote/',
    scope: 'Covers 62%–79% Fibonacci retracement mechanics and structural invalidation.',
  },
];

export const precisionOsokQuizzes: Omit<ChapterQuizQuestion, 'id'>[] = [
  {
    question: 'What do the 25-pip weekly objective and 6% monthly aspiration in Model 8 represent?',
    context: 'Review Section 1 on objectives vs. return forecasts.',
    options: [
      'Illustrative teaching goals—not a verified return series or promise of doubling an account.',
      'A guaranteed monthly income.',
      'A rule that every week must return exactly 25 pips.',
      'An equivalent 25-point target on NQ futures.',
    ],
    correctIndex: 0,
    explanation: 'Compounding arithmetic assumes an uninterrupted return sequence and ignores losses, spreads, and missed fills.',
  },
  {
    question: 'What four items should be stated before replaying a Model 8 setup?',
    context: 'Check Section 2 on keeping entry and management distinct.',
    options: [
      'When the position opens, when the stop changes, which portion closes, and when the remaining idea expires.',
      'Only the entry price.',
      'A rule to close the platform immediately at +25 pips.',
      'Only the higher-timeframe trend.',
    ],
    correctIndex: 0,
    explanation: 'Explicitly declaring entry, stop moves, partials, and expiry prevents hindsight management changes.',
  },
  {
    question: 'What does the One Shot One Kill (OSOK) introduction explicitly warn learners?',
    context: 'Review Section 3 on weekly context without a weekly promise.',
    options: [
      'Not to expect the 50–75-pip setup every week and to expect losses.',
      'That Tuesday always delivers 75 pips.',
      'That only one order can ever be placed in any account.',
      'That weekly highs and lows are known on Sunday.',
    ],
    correctIndex: 0,
    explanation: 'OSOK emphasizes selectivity and risk discipline, not guaranteed weekly setups.',
  },
  {
    question: 'Why evaluate replay rules on a later period that was not used to select the rules?',
    context: 'Review Section 4 on out-of-sample testing.',
    options: [
      'To test whether the rules hold out-of-sample rather than just fitting a chart where targets look obvious in hindsight.',
      'To delete losing trades from the journal.',
      'To prove a mechanical reversal.',
      'To avoid recording unfilled orders.',
    ],
    correctIndex: 0,
    explanation: 'Out-of-sample evaluation checks whether a rule generalizes beyond the examples used to design it.',
  },
  {
    question: 'In replay logs, how should an unfilled limit order be recorded relative to a losing trade?',
    context: 'Review Section 4 on replay record-keeping.',
    options: [
      'Keep them strictly separate—alongside weeks with no qualifying entry.',
      'Count unfilled orders as winning trades if price hit the target.',
      'Merge unfilled orders with stopped-out trades.',
      'Omit no-entry weeks from the log.',
    ],
    correctIndex: 0,
    explanation: 'Separating No Fill, Loss, and No-Entry weeks keeps expectancy metrics honest.',
  },
];
