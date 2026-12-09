import type { CurriculumSource } from '../curriculumReview';
import type { ChapterQuizQuestion } from './chapterQuizzes';
import data from './multiAssetAnalysisDocument.json';

export interface MultiAssetAnalysisBlock {
  type: 'paragraph' | 'list' | 'table' | 'callout' | 'definition' | 'formula';
  text?: string;
  tone?: 'key' | 'level' | 'confirm' | 'warn';
  items?: string[];
  rows?: string[][];
  name?: string;
  kind?: 'definition' | 'formula' | 'heuristic';
}

export interface MultiAssetAnalysisSection {
  number: number;
  icon: string;
  title: string;
  blocks: MultiAssetAnalysisBlock[];
}

export const multiAssetAnalysisDocument = data as {
  h1: string;
  seoTitle: string;
  metaDescription: string;
  quickAnswer: string;
  takeaways: string[];
  sections: MultiAssetAnalysisSection[];
  faqs: { question: string; answer: string }[];
};

export const multiAssetAnalysisPath = '/learn/core-content-months-10-11-12-multi-asset-mega-trades-top-down/';

export const multiAssetAnalysisDates = {
  published: { iso: '2026-10-15', label: '15 October 2026' },
  updated: { iso: '2026-12-09', label: '9 December 2026' },
};

export const multiAssetAnalysisSources: CurriculumSource[] = [
  {
    title: 'LearnSMC Chapter 97 — Multi-Asset Analysis: Top-Down Planning',
    url: 'https://learnsmc.xyz/learn/core-content-months-10-11-12-multi-asset-mega-trades-top-down/',
    scope:
      'Covers cross-asset top-down planning across bonds, USD, equities, commodities, and FX with feed/contract/timezone alignment, repeatable SMT logging, and correlation-budgeting.',
  },
  {
    title: 'LearnSMC Chapter 61 — Intermarket Analysis: Yields, Rates and Dollar',
    url: 'https://learnsmc.xyz/learn/core-content-month-4-advanced-pd-arrays-and-yields/',
    scope:
      'Details Treasury yield spreads, DXY context, and regime-dependent bond-equity dynamics.',
  },
  {
    title: 'LearnSMC Chapter 51 — Top-Down Analysis: Multi-Timeframe Workflow',
    url: 'https://learnsmc.xyz/learn/the-complete-ict-top-down-model-and-execution-blueprint/',
    scope:
      'Organizes higher-timeframe context to lower-timeframe observable execution and invalidation.',
  },
];

export const multiAssetAnalysisQuizzes: Omit<ChapterQuizQuestion, 'id'>[] = [
  {
    question: 'The supplied core collection verifies Months 1–10. What should be said about Months 11–12?',
    context: 'Review Section 2 on source archive scope and attribution boundaries.',
    options: [
      'Their attribution is not established by this collection.',
      'Their exact rules are automatically verified.',
      'They cannot exist anywhere.',
      'Every missing recording guarantees a four-tier mega-trade target.',
    ],
    correctIndex: 0,
    explanation: 'Unavailable evidence must not be replaced with invented course attribution.',
  },
  {
    question: 'Why must data feed, contract month, and timezone be recorded before comparing highs across two markets?',
    context: 'Check Section 3 on cross-market alignment.',
    options: [
      'Differences between RTH-only vs ETH feeds, quarterly contract rolls, or timezone offsets can create false divergences.',
      'Because all global exchanges close at the exact same minute.',
      'To hide disappearing divergences from the research column.',
      'Because contract multipliers never affect position sizing.',
    ],
    correctIndex: 0,
    explanation: 'Misaligned feeds, roll dates, or session clocks produce phantom comparisons that fail under live conditions.',
  },
  {
    question: 'If you open 1.0% risk long NQ, 1.0% risk long EUR/USD, and 1.0% risk long Gold during the same USD/yield move, what happens to effective macro risk?',
    context: 'Review Section 6 on correlated risk budgeting.',
    options: [
      'Effective exposure concentrates near ~3.0% on a single macro shock rather than three independent 1.0% bets.',
      'Risk automatically drops to 0.33% because three different charts are open.',
      'Gold and EUR/USD cancel out NQ risk 100% of the time.',
      'Spread costs drop to zero across multi-asset accounts.',
    ],
    correctIndex: 0,
    explanation: 'Correlated positions reacting to the same USD or Treasury yield driver stack factor risk together.',
  },
  {
    question: 'What five elements belong in a written multi-asset study specification?',
    context: 'Check Section 5 on converting context into a testable specification.',
    options: [
      'Higher-timeframe reference, lower-timeframe event, price invalidation, time expiry, and out-of-sample test separation.',
      'Five overlapping indicators and zero stop-loss.',
      'Only a bullish bias and a hindsight chart screenshot.',
      'Unverified seasonal lore without transaction costs.',
    ],
    correctIndex: 0,
    explanation: 'Locking HTF context, LTF trigger, invalidation, expiry, and untouched out-of-sample data prevents hindsight overfitting.',
  },
  {
    question: 'Does a seasonal tendency or bond movement mechanically guarantee an immediate equity reversal?',
    context: 'Review Sections 4 and 7 on intermarket limits.',
    options: [
      'No—correlations and seasonal tendencies vary across regimes and require explicit price confirmation and invalidation.',
      'Yes—Treasury yields force every equity index to reverse within 15 minutes.',
      'Yes—seasonal charts override Market Structure Shifts.',
      'Only on Monday mornings.',
    ],
    correctIndex: 0,
    explanation: 'Cross-asset relationships are regime-dependent context rather than deterministic mechanical triggers.',
  },
];
