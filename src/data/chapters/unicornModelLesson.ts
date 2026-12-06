import type { CurriculumSource } from '../curriculumReview';
import type { ChapterQuizQuestion } from './chapterQuizzes';
import data from './unicornModelDocument.json';

export interface UnicornModelBlock {
  type: 'paragraph' | 'list' | 'table' | 'callout' | 'definition' | 'formula';
  text?: string;
  tone?: 'key' | 'level' | 'confirm' | 'warn';
  items?: string[];
  rows?: string[][];
  name?: string;
  kind?: 'definition' | 'formula' | 'heuristic';
}

export interface UnicornModelSection {
  number: number;
  icon: string;
  title: string;
  blocks: UnicornModelBlock[];
}

export const unicornModelDocument = data as {
  h1: string;
  seoTitle: string;
  metaDescription: string;
  quickAnswer: string;
  takeaways: string[];
  sections: UnicornModelSection[];
  faqs: { question: string; answer: string }[];
};

export const unicornModelPath = '/learn/unicorn-model/';

export const unicornModelDates = {
  published: { iso: '2026-10-15', label: '15 October 2026' },
  updated: { iso: '2026-12-06', label: '6 December 2026' },
};

export const unicornModelSources: CurriculumSource[] = [
  {
    title: 'LearnSMC Chapter 66 — Unicorn Model: Breaker and FVG Overlap',
    url: 'https://learnsmc.xyz/learn/unicorn-model/',
    scope:
      'Codifies true Breaker Block sweep-and-shift sequences, exact interval intersection math [max(bL, fL), min(bH, fH)], 50% CE execution, Killzone filtering, and fake-Unicorn exclusions.',
  },
  {
    title: 'LearnSMC Breaker Blocks: Trading Failed Order Blocks',
    url: 'https://learnsmc.xyz/learn/breaker-blocks-trading-failed-order-blocks/',
    scope:
      'Establishes the H-L-HH-Break-L and L-H-LL-Break-H structural rules differentiating Breakers from standard Order Blocks.',
  },
  {
    title: 'LearnSMC Fair Value Gaps (FVG) & Consequent Encroachment',
    url: 'https://learnsmc.xyz/learn/fair-value-gaps-fvg-and-consequent-encroachment/',
    scope:
      'Defines three-candle displacement FVG boundaries and 50% Consequent Encroachment midpoint mechanics.',
  },
];

export const unicornModelQuizzes: Omit<ChapterQuizQuestion, 'id'>[] = [
  {
    question: 'Which two PD arrays must intersect in the same price zone to form an authentic ICT Unicorn Model?',
    context: 'Review Section 1 definition.',
    options: [
      'A true structural Breaker Block (forged after a swing sweep and shift) overlapping an active displacement Fair Value Gap (FVG).',
      'Any two moving averages crossing during lunch hour.',
      'An Asian range midpoint overlapping a Friday close.',
      'A standard Order Block with zero Fair Value Gap anywhere nearby.',
    ],
    correctIndex: 0,
    explanation:
      'Unicorn confluence relies specifically on Breaker inversion structure colliding with displacement FVG inefficiency.',
  },
  {
    question: 'Why is an ordinary Order Block overlapping an FVG (with NO prior swing liquidity raid) NOT considered a Unicorn Model?',
    context: 'Check Section 2 and Section 3 distinctions.',
    options: [
      'Because a Breaker Block strictly requires a liquidity sweep extreme (Lower Low or Higher High) before breaking back through intervening structure.',
      'Because Order Blocks cannot have Fair Value Gaps attached.',
      'Because Breakers only appear on monthly charts.',
      'Because ordinary Order Blocks never fail.',
    ],
    correctIndex: 0,
    explanation:
      'Without the sweep-and-inversion leg creating a Breaker, an OB + FVG overlap is a standard continuation setup, not a Unicorn.',
  },
  {
    question: 'Given Bullish Breaker [104–108] and Displacement FVG [105–111], what are the exact Unicorn Overlap bounds and 50% CE?',
    context: 'Apply the overlap formula from Section 3 and Section 4.',
    options: [
      'Overlap spans [105–108] (width 3.00) with 50% Consequent Encroachment at 106.50.',
      'Overlap spans [104–111] with 50% midpoint at 107.50.',
      'Overlap spans [101–116] with midpoint at 108.50.',
      'There is zero overlap between these two zones.',
    ],
    correctIndex: 0,
    explanation:
      'max(104, 105) = 105 and min(108, 111) = 108, giving an intersection of [105–108] centered at 106.50.',
  },
  {
    question: 'What happens mathematically if Breaker [100–104] and FVG [107–111] are plugged into the intersection formula?',
    context: 'Check Section 3 disjoint guard.',
    options: [
      'max(100, 107) = 107 exceeds min(104, 111) = 104, so zero overlap exists and it fails the Unicorn requirement.',
      'The overlap automatically stretches to [100–111].',
      'Price guarantees a bounce at 105.5 anyway.',
      'Both zones cancel each other permanently.',
    ],
    correctIndex: 0,
    explanation:
      'Valid intersection strictly requires Overlap_Low < Overlap_High; disjoint zones must be evaluated separately.',
  },
  {
    question: 'Why can a textbook Unicorn setup still lose if higher-timeframe narrative is ignored?',
    context: 'Review Section 6 failure conditions.',
    options: [
      'Counter-trend local overlaps frequently get run over when higher-timeframe Draw on Liquidity drives aggressively in the opposing direction.',
      'Because Breakers only work on Tuesdays.',
      'Because Fair Value Gaps always break on first touch.',
      'Because Killzones eliminate all market risk.',
    ],
    correctIndex: 0,
    explanation:
      'Local confluence refines entry precision inside an aligned HTF draw and time window—it never overrides adverse macro structure.',
  },
];
