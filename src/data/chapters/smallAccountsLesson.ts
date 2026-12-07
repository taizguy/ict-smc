import type { CurriculumSource } from '../curriculumReview';
import type { ChapterQuizQuestion } from './chapterQuizzes';
import data from './smallAccountsDocument.json';

export interface SmallAccountsBlock {
  type: 'paragraph' | 'list' | 'table' | 'callout' | 'definition' | 'formula';
  text?: string;
  tone?: 'key' | 'level' | 'confirm' | 'warn';
  items?: string[];
  rows?: string[][];
  name?: string;
  kind?: 'definition' | 'formula' | 'heuristic';
}

export interface SmallAccountsSection {
  number: number;
  icon: string;
  title: string;
  blocks: SmallAccountsBlock[];
}

export const smallAccountsDocument = data as {
  h1: string;
  seoTitle: string;
  metaDescription: string;
  quickAnswer: string;
  takeaways: string[];
  sections: SmallAccountsSection[];
  faqs: { question: string; answer: string }[];
};

export const smallAccountsPath = '/learn/core-content-month-2-growing-small-accounts/';

export const smallAccountsDates = {
  published: { iso: '2026-10-15', label: '15 October 2026' },
  updated: { iso: '2026-12-07', label: '7 December 2026' },
};

export const smallAccountsSources: CurriculumSource[] = [
  {
    title: 'LearnSMC Chapter 84 — Small Accounts: Risk Math and Growth Limits (Sections 38.1–38.4)',
    url: 'https://learnsmc.xyz/learn/core-content-month-2-growing-small-accounts/',
    scope:
      'Covers compounding arithmetic vs. return forecasts, asymmetric risk limits, minimum lot/contract increment checks, drawdown step-downs, and anti-FOMO trading plan rules.',
  },
  {
    title: 'LearnSMC Chapter 80 — Risk Management: Risk per Trade, Size and Drawdown',
    url: 'https://learnsmc.xyz/learn/risk-management-basics/',
    scope:
      'Establishes fractional 1R budgeting and drawdown recovery asymmetry across asset classes.',
  },
  {
    title: 'LearnSMC Chapter 81 — Risk-to-Reward and Expectancy: The Math of a Setup',
    url: 'https://learnsmc.xyz/learn/risk-reward-expectancy/',
    scope:
      'Explains why asymmetric R:R ratios must still pass net cost-adjusted expectancy over large samples.',
  },
];

export const smallAccountsQuizzes: Omit<ChapterQuizQuestion, 'id'>[] = [
  {
    question: 'What is the true mathematical role of compounding in a small trading account?',
    context: 'Review Section 38.1 on compounding arithmetic.',
    options: [
      'Compounding only adjusts the capital base for future position sizing; it does not supply positive returns or override losses and costs.',
      'Compounding guarantees doubling a $500 account every 30 days.',
      'Compounding eliminates spread and commission drag.',
      'Compounding converts fixed pip targets into guaranteed equity growth.',
    ],
    correctIndex: 0,
    explanation:
      'Compounding scales realized results—both gains and drawdowns—rather than generating edge on its own.',
  },
  {
    question: 'What should you do when the smallest permitted contract or lot increment (e.g., 1 MES) exceeds your planned 1% risk budget?',
    context: 'Review Section 38.3 and Section 6.',
    options: [
      'Stand aside or switch to a finer-grained instrument (like 0.01 micro FX or fractional shares) rather than forcing oversized risk.',
      'Take the oversized contract anyway because the setup looks clean.',
      'Remove your stop-loss so the trade fits your budget.',
      'Double your leverage to offset contract cost.',
    ],
    correctIndex: 0,
    explanation:
      'Forcing a contract whose minimum stop risk is 5%–10% of equity turns routine losing streaks into rapid blowups.',
  },
  {
    question: 'In a purely hypothetical ten-trade sequence with four wins of 3R and six losses of 1R, what is the gross result before costs?',
    context: 'Check the hypothetical arithmetic in Section 38.2.',
    options: [
      '+6R before costs—though this arithmetic does not guarantee a 40% win rate or zero friction.',
      '+12R after all costs.',
      '-6R.',
      '+2R.',
    ],
    correctIndex: 0,
    explanation:
      '(4 × 3R) − (6 × 1R) = +6R gross before commissions, spreads, and slippage.',
  },
  {
    question: 'How should a disciplined trader respond immediately after a large winning trade or a missed move?',
    context: 'Review Section 38.4 on anti-FOMO execution discipline.',
    options: [
      'Respect your pre-written session limit, accept missed moves calmly, and switch to paper/replay practice if tempted to force another live entry.',
      'Immediately double risk to press momentum.',
      'Keep trading nonstop until a second big win occurs.',
      'Delete losing or missed screenshots so the journal stays clean.',
    ],
    correctIndex: 0,
    explanation:
      'Post-win euphoria and FOMO after missed moves cause impulsive rule violations; written session caps protect realized gains.',
  },
  {
    question: 'Why must a profitable rule violation still be logged as a violation in your trading journal?',
    context: 'Review the final rule in Section 38.4.',
    options: [
      'Because rewarding undisciplined execution builds dangerous habits that cause severe drawdowns when normal variance returns.',
      'Because brokers fine accounts for profitable rule breaks.',
      'Because profitable violations count as zero R in tax filings.',
      'Because compliant losses are excluded from statistics.',
    ],
    correctIndex: 0,
    explanation:
      'Both compliant losses and profitable rule breaks belong in objective evidence so process quality stays visible.',
  },
];
