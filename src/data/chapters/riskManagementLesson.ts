import type { CurriculumSource } from '../curriculumReview';
import type { ChapterQuizQuestion } from './chapterQuizzes';
import data from './riskManagementDocument.json';

export interface RiskManagementBlock {
  type: 'paragraph' | 'list' | 'table' | 'callout' | 'definition' | 'formula';
  text?: string;
  tone?: 'key' | 'level' | 'confirm' | 'warn';
  items?: string[];
  rows?: string[][];
  name?: string;
  kind?: 'definition' | 'formula' | 'heuristic';
}

export interface RiskManagementSection {
  number: number;
  icon: string;
  title: string;
  blocks: RiskManagementBlock[];
}

export const riskManagementDocument = data as {
  h1: string;
  seoTitle: string;
  metaDescription: string;
  quickAnswer: string;
  takeaways: string[];
  sections: RiskManagementSection[];
  faqs: { question: string; answer: string }[];
};

export const riskManagementPath = '/learn/risk-management-basics/';

export const riskManagementDates = {
  published: { iso: '2026-10-15', label: '15 October 2026' },
  updated: { iso: '2026-12-07', label: '7 December 2026' },
};

export const riskManagementSources: CurriculumSource[] = [
  {
    title: 'LearnSMC Chapter 80 — Risk Management: Risk per Trade, Size and Drawdown',
    url: 'https://learnsmc.xyz/learn/risk-management-basics/',
    scope:
      'Covers fractional per-trade risk budgets, cross-asset position sizing formulas, drawdown recovery asymmetry, correlated exposure, and daily/weekly circuit breakers.',
  },
  {
    title: 'LearnSMC Chapter 81 — Risk-to-Reward and Expectancy: The Math of a Setup',
    url: 'https://learnsmc.xyz/learn/risk-reward-expectancy/',
    scope:
      'Connects fixed 1R risk units to break-even win rates, cost-adjusted expectancy, and streak variance.',
  },
  {
    title: 'LearnSMC Chapter 84 — Small Accounts: Risk Math and Growth Limits',
    url: 'https://learnsmc.xyz/learn/core-content-month-2-growing-small-accounts/',
    scope:
      'Applies contract/lot floor constraints and drawdown step-down rules to smaller balances.',
  },
];

export const riskManagementQuizzes: Omit<ChapterQuizQuestion, 'id'>[] = [
  {
    question: 'On a $10,000 account risking 1% ($100) with a 25-pip stop on EUR/USD ($10/pip per standard lot), what is the correct position size?',
    context: 'Apply the universal position sizing formula from Section 2.',
    options: [
      '0.40 standard lots ($100 ÷ (25 × $10)).',
      '2.50 standard lots.',
      '0.04 standard lots.',
      '1.00 standard lot fixed regardless of stop distance.',
    ],
    correctIndex: 0,
    explanation:
      'Dividing $100 planned risk by $250 risk per standard lot (25 pips × $10/pip) yields 0.40 standard lots.',
  },
  {
    question: 'Why does a 50% account drawdown require a +100% gain just to recover to the prior peak?',
    context: 'Review drawdown recovery asymmetry in Section 3.',
    options: [
      'Because losses shrink the remaining capital base, so the recovery gain is earned from a smaller balance.',
      'Because brokers automatically double spread charges after any 50% drawdown.',
      'Because a 50% drawdown always triggers a margin call.',
      'Because forex pairs only move half as fast after a loss.',
    ],
    correctIndex: 0,
    explanation:
      'Recovering from a drawdown D requires D ÷ (1 − D): at D = 0.50, 0.50 ÷ 0.50 = 1.00 (+100%).',
  },
  {
    question: 'If your calculated futures position size is 2.7 MES contracts, how should you round the order?',
    context: 'Check the contract rounding rule in Section 2.',
    options: [
      'Round down to 2 MES contracts so realized risk stays at or below your 1R ceiling.',
      'Round up to 3 MES contracts to match a full integer.',
      'Trade 3 contracts and remove the stop-loss.',
      'Switch to NQ mini contracts instead.',
    ],
    correctIndex: 0,
    explanation:
      'Rounding down preserves your hard per-trade risk limit; rounding up silently exceeds your budgeted percentage.',
  },
  {
    question: 'What hidden danger occurs when you open 1% risk long on EUR/USD, 1% long on GBP/USD, and 1% short on USD/CHF simultaneously?',
    context: 'Review correlated exposure in Section 4.',
    options: [
      'All three positions share US Dollar exposure, stacking roughly 3% onto one macro directional bet.',
      'The positions cancel each other out to zero risk.',
      'Spreads automatically drop to zero across all three pairs.',
      'Drawdown recovery becomes faster than 1:1.',
    ],
    correctIndex: 0,
    explanation:
      'Correlated instruments sharing the same currency driver act like one concentrated bet if that driver reverses.',
  },
  {
    question: 'What is the purpose of a weekly drawdown throttle (e.g., halving risk after 4R–5R drawdown)?',
    context: 'Review drawdown circuit breakers in Section 6.',
    options: [
      'To decelerate equity decay during cold streaks or tilted execution until consistency and equity recover.',
      'To double lot sizes so losses are recovered in a single trade.',
      'To guarantee that every trade wins after four losses.',
      'To bypass broker margin requirements.',
    ],
    correctIndex: 0,
    explanation:
      'Stepping risk down during drawdowns protects surviving equity and prevents emotional revenge sizing.',
  },
];
