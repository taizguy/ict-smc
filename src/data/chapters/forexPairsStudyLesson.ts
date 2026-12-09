import type { CurriculumSource } from '../curriculumReview';
import type { ChapterQuizQuestion } from './chapterQuizzes';
import data from './forexPairsStudyDocument.json';

export interface ForexPairsStudyBlock {
  type: 'paragraph' | 'list' | 'table' | 'callout' | 'definition' | 'formula';
  text?: string;
  tone?: 'key' | 'level' | 'confirm' | 'warn';
  items?: string[];
  rows?: string[][];
  name?: string;
  kind?: 'definition' | 'formula' | 'heuristic';
}

export interface ForexPairsStudySection {
  number: number;
  icon: string;
  title: string;
  blocks: ForexPairsStudyBlock[];
}

export const forexPairsStudyDocument = data as {
  h1: string;
  seoTitle: string;
  metaDescription: string;
  quickAnswer: string;
  takeaways: string[];
  sections: ForexPairsStudySection[];
  faqs: { question: string; answer: string }[];
};

export const forexPairsStudyPath = '/learn/forex-pairs-study/';

export const forexPairsStudyDates = {
  published: { iso: '2026-12-09', label: '9 December 2026' },
  updated: { iso: '2026-12-09', label: '9 December 2026' },
};

export const forexPairsStudySources: CurriculumSource[] = [
  {
    title: 'LearnSMC Chapter 95 — Forex Pairs: EUR/USD and GBP/USD Study',
    url: 'https://learnsmc.xyz/learn/forex-pairs-study/',
    scope:
      'Covers DXY inverse anchor, EUR/USD vs GBP/USD microstructure, EUR/GBP relative strength filtering, London/NY overlap sessions, 17:00 NY rollover caution, and pip/lot sizing.',
  },
  {
    title: 'LearnSMC Chapter 39 — The Asian Range and the London Open',
    url: 'https://learnsmc.xyz/learn/asian-range-london-open/',
    scope:
      'Explains Asian consolidation boundaries and London Judas sweep studies.',
  },
  {
    title: 'LearnSMC Chapter 56 — SMT Divergence Mechanics',
    url: 'https://learnsmc.xyz/learn/smt-divergence-mechanics/',
    scope:
      'Details aligned-timestamp divergence comparisons across correlated currency markets.',
  },
];

export const forexPairsStudyQuizzes: Omit<ChapterQuizQuestion, 'id'>[] = [
  {
    question: 'If DXY is expected to move lower (USD weakness) and EUR/GBP is falling strongly, which pair shows stronger relative upside alignment?',
    context: 'Review Section 3 on the EUR/GBP relative-strength filter.',
    options: [
      'GBP/USD longs, because falling EUR/GBP indicates GBP outperforming EUR.',
      'EUR/USD shorts, because falling DXY automatically forces EUR/USD down.',
      'Both pairs have identical momentum at all times.',
      'Neither pair can move when EUR/GBP trends.',
    ],
    correctIndex: 0,
    explanation: 'Falling EUR/GBP means GBP is stronger than EUR, making GBP/USD the cleaner upside candidate when USD weakens.',
  },
  {
    question: 'On a $5,000 account risking 1% ($50) with a 12-pip structural stop plus 1-pip spread buffer (13 pips total), what is the correct EUR/USD lot size?',
    context: 'Check the Forex Lot Size Formula in Section 5.',
    options: [
      '0.38 standard lots ($50 ÷ (13 × $10)).',
      '3.80 standard lots.',
      '0.04 standard lots.',
      '1.30 standard lots.',
    ],
    correctIndex: 0,
    explanation: 'Each standard lot is $10/pip, so 13 effective pips risks $130 per standard lot; $50 ÷ $130 = 0.384 -> 0.38 lots.',
  },
  {
    question: 'Why does holding both a 1% risk long on EUR/USD and a 1% risk long on GBP/USD simultaneously create hidden concentration risk?',
    context: 'Review Section 7 on correlated currency exposure.',
    options: [
      'Both positions short USD simultaneously, effectively stacking ~2% exposure onto a single US Dollar move.',
      'EUR/USD and GBP/USD always move in opposite directions.',
      'Forex brokers charge zero spread on simultaneous trades.',
      '17:00 NY rollover cancels one of the two trades.',
    ],
    correctIndex: 0,
    explanation: 'Because both pairs share USD as the quote currency, trading both in the same direction concentrates risk on USD.',
  },
  {
    question: 'What happens around 17:00 America/New_York on spot forex feeds?',
    context: 'Check Section 4 on daily bank settlement and rollover.',
    options: [
      'Liquidity thins briefly during daily bank rollover and bid-ask spreads can widen significantly.',
      'London Killzone opens.',
      'Central banks guarantee zero spread for 60 minutes.',
      'Pip value doubles to $20 per standard lot.',
    ],
    correctIndex: 0,
    explanation: 'The 17:00 NY rollover window experiences spread widening that can prematurely trigger tight stops.',
  },
  {
    question: 'How does GBP/USD ("Cable") typically compare with EUR/USD ("Fiber") during London and NY sessions?',
    context: 'Review the Section 2 comparison table.',
    options: [
      'GBP/USD tends to have a wider average range, slightly wider spreads, and sharper liquidity-sweeping wicks.',
      'GBP/USD has zero spreads and moves slower than EUR/USD.',
      'EUR/USD is driven only by Bank of England policy.',
      'Both pairs use $50 per pip per standard lot.',
    ],
    correctIndex: 0,
    explanation: 'Cable generally exhibits sharper wicks and wider ADR than Fiber, calling for slightly wider structural buffers.',
  },
];
