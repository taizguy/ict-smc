import type { CurriculumSource } from '../curriculumReview';
import type { ChapterQuizQuestion } from './chapterQuizzes';
import data from './enigmaReaperDocument.json';

export interface EnigmaReaperBlock {
  type: 'paragraph' | 'list' | 'table' | 'callout' | 'definition' | 'formula';
  text?: string;
  tone?: 'key' | 'level' | 'confirm' | 'warn';
  items?: string[];
  rows?: string[][];
  name?: string;
  kind?: 'definition' | 'formula' | 'heuristic';
}

export interface EnigmaReaperSection {
  number: number;
  icon: string;
  title: string;
  blocks: EnigmaReaperBlock[];
}

export const enigmaReaperDocument = data as {
  h1: string;
  seoTitle: string;
  metaDescription: string;
  quickAnswer: string;
  takeaways: string[];
  sections: EnigmaReaperSection[];
  faqs: { question: string; answer: string }[];
};

export const enigmaReaperPath = '/learn/ict-2026-enigma-reaper-reflection-fvg/';

export const enigmaReaperDates = {
  published: { iso: '2026-12-15', label: '15 December 2026' },
  updated: { iso: '2026-12-15', label: '15 December 2026' },
};

export const enigmaReaperSources: CurriculumSource[] = [
  {
    title: 'LearnSMC Chapter 72 — Enigma, Reaper and Reflection FVG Studies',
    url: 'https://learnsmc.xyz/learn/ict-2026-enigma-reaper-reflection-fvg/',
    scope:
      'Compares Enigma anchor projections, Reaper IFVG breaker traps, Reflection chronological vs. displacement gaps, and body-price vs. wick separation.',
  },
  {
    title: 'LearnSMC Chapter 26 — Fair Value Gaps (FVG) & Consequent Encroachment',
    url: 'https://learnsmc.xyz/learn/fair-value-gaps-fvg-and-consequent-encroachment/',
    scope: 'Establishes the standard three-candle FVG geometry and 50% Consequent Encroachment midpoint.',
  },
  {
    title: 'LearnSMC Chapter 28 — Inverse Fair Value Gap (IFVG)',
    url: 'https://learnsmc.xyz/learn/inverse-fair-value-gaps-ifvg-role-reversal-imbalances/',
    scope: 'Defines standard IFVG polarity flips and body-close invalidation rules.',
  },
];

export const enigmaReaperQuizzes: Omit<ChapterQuizQuestion, 'id'>[] = [
  {
    question: 'In a three-candle bullish FVG test, what happens if candle 1 high is 104 and candle 3 low is 103?',
    context: 'Review Section 6 on ordinary FVG outer-boundary geometry.',
    options: [
      'The outer ranges overlap, so a standard bullish three-candle FVG is absent.',
      'It automatically becomes an Enigma FVG.',
      'A large candle 2 creates a valid FVG regardless of overlap.',
      'Consequent Encroachment shifts to 108.',
    ],
    correctIndex: 0,
    explanation: 'A bullish three-candle FVG requires candle 1 high to remain strictly below candle 3 low once candle 3 closes.',
  },
  {
    question: 'Why does freezing the Enigma anchor (100→108 wick vs. 100→107.75 body) before testing matter?',
    context: 'Check the worked numerical example in Section 3.',
    options: [
      'A 1.25× multiple yields 110.00 vs. 109.6875, so shifting endpoints after seeing price creates hindsight bias.',
      'Body-price anchors always double the profit target.',
      'Tick rounding only applies to wick anchors.',
      'Enigma projections ignore candle 3.',
    ],
    correctIndex: 0,
    explanation: 'Even a 0.25-point change in the declared endpoint shifts every projected multiple, so the rule must be declared before the outcome.',
  },
  {
    question: 'What distinguishes a sourced Reaper FVG study from any random failed Inversion FVG?',
    context: 'Review Sections 1, 2, and 5 on Reaper context.',
    options: [
      'A Reaper study retains the surrounding Breaker Block and nested gap references during a liquidity harvest.',
      'Every failed IFVG on any timeframe is automatically a Reaper.',
      'Reaper setups only occur on weekly charts.',
      'Reaper setups require no candle-close confirmation.',
    ],
    correctIndex: 0,
    explanation: 'Calling every failed inversion a Reaper strips away the Breaker and nested gap context that defines the study.',
  },
  {
    question: 'In a Reflection FVG study, why keep the chronological first gap separate from the first gap with displacement?',
    context: 'Review Section 7 on Reflection identity tracking.',
    options: [
      'Renaming whichever gap worked later as the first gap distorts the timeline and hides early market structure.',
      'The chronological first gap is always an invalidation.',
      'Displacement gaps never have a 50% CE midpoint.',
      'Reflection only tracks gaps that occur after 15:00 NY.',
    ],
    correctIndex: 0,
    explanation: 'Tracking all three identities—chronological first, displacement gap, and first opposite imbalance—keeps the sequence objective.',
  },
  {
    question: 'What does an adjacent close of 108.00 and next open of 108.25 with overlapping wicks represent?',
    context: 'Review Section 8 on body-price separation vs. wick separation.',
    options: [
      'A 0.25 volume imbalance (body-price separation), which alone does not form an ordinary three-candle FVG.',
      'A guaranteed bullish Breaker Block.',
      'An automatic 1.25× Enigma target.',
      'A Hangman doji signal.',
    ],
    correctIndex: 0,
    explanation: 'Close-to-open separation with overlapping wicks defines a volume imbalance, not a three-candle wick-separated FVG.',
  },
];
