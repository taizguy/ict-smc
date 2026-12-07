import type { CurriculumSource } from '../curriculumReview';
import type { ChapterQuizQuestion } from './chapterQuizzes';
import data from './riskRewardExpectancyDocument.json';

export interface RiskRewardExpectancyBlock {
  type: 'paragraph' | 'list' | 'table' | 'callout' | 'definition' | 'formula';
  text?: string;
  tone?: 'key' | 'level' | 'confirm' | 'warn';
  items?: string[];
  rows?: string[][];
  name?: string;
  kind?: 'definition' | 'formula' | 'heuristic';
}

export interface RiskRewardExpectancySection {
  number: number;
  icon: string;
  title: string;
  blocks: RiskRewardExpectancyBlock[];
}

export const riskRewardExpectancyDocument = data as {
  h1: string;
  seoTitle: string;
  metaDescription: string;
  quickAnswer: string;
  takeaways: string[];
  sections: RiskRewardExpectancySection[];
  faqs: { question: string; answer: string }[];
};

export const riskRewardExpectancyPath = '/learn/risk-reward-expectancy/';

export const riskRewardExpectancyDates = {
  published: { iso: '2026-10-15', label: '15 October 2026' },
  updated: { iso: '2026-12-07', label: '7 December 2026' },
};

export const riskRewardExpectancySources: CurriculumSource[] = [
  {
    title: 'LearnSMC Chapter 81 — Risk-to-Reward and Expectancy: The Math of a Setup',
    url: 'https://learnsmc.xyz/learn/risk-reward-expectancy/',
    scope:
      'Covers R-multiple standardization, algebraic break-even thresholds, cost-adjusted expectancy, planned vs. realized R:R drift, and sample-size variance.',
  },
  {
    title: 'LearnSMC Chapter 80 — Risk Management: Risk per Trade, Size and Drawdown',
    url: 'https://learnsmc.xyz/learn/risk-management-basics/',
    scope:
      'Defines the 1R dollar risk unit and drawdown recovery asymmetry underlying expectancy execution.',
  },
  {
    title: 'LearnSMC Chapter 83 — Trade Management: Partials, Break-Even, Trailing',
    url: 'https://learnsmc.xyz/learn/trade-management/',
    scope:
      'Measures how partial scaling and early break-even moves alter realized average win R and net expectancy.',
  },
];

export const riskRewardExpectancyQuizzes: Omit<ChapterQuizQuestion, 'id'>[] = [
  {
    question: 'In a hypothetical frictionless scenario without spreads, commissions, or slippage, what is the algebraic break-even win rate of a 1:3 risk-to-reward profile?',
    context: 'Apply the break-even formula 1 ÷ (1 + R) from Section 2.',
    options: [
      '25.0% before costs (1 ÷ (1 + 3)); real spreads and commissions shift the required rate higher.',
      '33.3% regardless of friction costs.',
      '50.0% always.',
      '10.0% regardless of target distance.',
    ],
    correctIndex: 0,
    explanation:
      'At R = 3, 1 ÷ (1 + 3) = 0.25 (25.0%) before transaction friction; real costs always push break-even slightly higher.',
  },
  {
    question: 'In a hypothetical sample with a 40% assumed win rate, 2.5R average win, 1.0R average loss, and 0.05R cost per trade, what is net expectancy?',
    context: 'Apply Expectancy = (W × AvgWinR) − (L × AvgLossR) − Cost from Section 3.',
    options: [
      '+0.35R per trade ((0.40 × 2.5) − (0.60 × 1.0) − 0.05).',
      '+1.00R per trade.',
      '-0.25R per trade.',
      '+2.50R per trade.',
    ],
    correctIndex: 0,
    explanation:
      '0.40 × 2.5 = +1.00R gross win contribution minus 0.60 × 1.0 = -0.60R gross loss minus 0.05R cost equals +0.35R.',
  },
  {
    question: 'What happens if a trader plans 1:3 setups in backtesting but manually exits live winners around 1.4R while still taking full -1.0R stops?',
    context: 'Review planned vs. realized R:R drift in Section 4.',
    options: [
      'Realized average win drops sharply, which can flip a positive backtested model into negative live expectancy.',
      'Expectancy automatically doubles because wins arrive sooner.',
      'Transaction costs disappear on manual early exits.',
      'Break-even accuracy falls below 25%.',
    ],
    correctIndex: 0,
    explanation:
      'Asymmetric fear-driven early exits cut the numerator of expectancy while leaving full -1R losses intact.',
  },
  {
    question: 'Why is an expectancy calculation based on 8 live trades unreliable?',
    context: 'Check sample-size variance in Section 3 and Section 6.',
    options: [
      'Small samples are dominated by random streak variance; meaningful evaluation requires 50 to 100+ rule-compliant trades.',
      'Because expectancy cannot be computed for fewer than 1,000 lots.',
      'Because R-multiples only work on daily charts.',
      'Because commissions apply only after trade number 10.',
    ],
    correctIndex: 0,
    explanation:
      'Even strong positive models routinely experience 5-to-8-trade losing or winning clusters inside small samples.',
  },
  {
    question: 'What does a cost-adjusted profit factor above 1.0 indicate across a large logged sample?',
    context: 'Review Section 6 on profit factor and variance.',
    options: [
      'Gross winning dollars exceeded gross losing dollars and friction costs across that historical sample—though future returns remain uncertain.',
      'Every future trade is guaranteed to hit take-profit.',
      'Stop-losses are no longer needed on the setup.',
      'The model has zero drawdown.',
    ],
    correctIndex: 0,
    explanation:
      'Profit factor summarizes historical gross win-to-loss efficiency after costs, not a guarantee of future streaks.',
  },
];
