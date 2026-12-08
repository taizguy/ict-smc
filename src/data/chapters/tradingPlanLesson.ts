import type { CurriculumSource } from '../curriculumReview';
import type { ChapterQuizQuestion } from './chapterQuizzes';
import data from './tradingPlanDocument.json';

export interface TradingPlanBlock {
  type: 'paragraph' | 'list' | 'table' | 'callout' | 'definition' | 'formula';
  text?: string;
  tone?: 'key' | 'level' | 'confirm' | 'warn';
  items?: string[];
  rows?: string[][];
  name?: string;
  kind?: 'definition' | 'formula' | 'heuristic';
}

export interface TradingPlanSection {
  number: number;
  icon: string;
  title: string;
  blocks: TradingPlanBlock[];
}

export const tradingPlanDocument = data as {
  h1: string;
  seoTitle: string;
  metaDescription: string;
  quickAnswer: string;
  takeaways: string[];
  sections: TradingPlanSection[];
  faqs: { question: string; answer: string }[];
};

export const tradingPlanPath = '/learn/building-a-trading-plan/';

export const tradingPlanDates = {
  published: { iso: '2026-12-08', label: '8 December 2026' },
  updated: { iso: '2026-12-08', label: '8 December 2026' },
};

export const tradingPlanSources: CurriculumSource[] = [
  {
    title: 'LearnSMC Chapter 88 — Building a Trading Plan',
    url: 'https://learnsmc.xyz/learn/building-a-trading-plan/',
    scope:
      'Covers the six written plan pillars, one-page live desk cards, If-Then contingencies, schedule/capital alignment, and 20-to-30-trade version control.',
  },
  {
    title: 'LearnSMC Chapter 87 — Patience, Discipline and Written Rules',
    url: 'https://learnsmc.xyz/learn/patience-discipline-rules/',
    scope:
      'Defines the binary Yes/No setup checks and adherence grading executed inside the trading plan.',
  },
  {
    title: 'LearnSMC Chapter 89 — Weekly Market Preparation Routine',
    url: 'https://learnsmc.xyz/learn/weekly-preparation-routine/',
    scope:
      'Translates the trading plan into weekly top-down mapping and focus watchlists before Monday open.',
  },
];

export const tradingPlanQuizzes: Omit<ChapterQuizQuestion, 'id'>[] = [
  {
    question: 'Why should live session rules be distilled onto a One-Page Desk Card separate from a 30-page playbook?',
    context: 'Review Section 3 on live execution documentation.',
    options: [
      'A concise one-page checklist can be scanned in seconds before clicking an order, whereas long theory documents go unread during fast sessions.',
      'Brokers reject orders if a trading plan contains more than one page.',
      'One-page plans automatically eliminate all losing streaks.',
      'Theory playbooks are only for equity stocks, not forex or futures.',
    ],
    correctIndex: 0,
    explanation:
      'Keeping deep chart examples in a study playbook and binary checklists on one desk card ensures real-time usability.',
  },
  {
    question: 'Which goal belongs in Pillar 1 (Process Objectives) of a sound trading plan?',
    context: 'Review the six pillars table in Section 2.',
    options: [
      'Maintain >= 85% A-grade rule adherence and log pre/post screenshots across 25 consecutive qualifying setups.',
      'Make $5,000 every Friday regardless of market volatility.',
      'Double account equity every 30 days.',
      'Win at least 9 out of every 10 trades taken.',
    ],
    correctIndex: 0,
    explanation:
      'Process goals measure controllable execution behavior rather than forcing unrealistic dollar quotas on random market conditions.',
  },
  {
    question: 'What is the purpose of explicit If-Then contingency rules inside a trading plan?',
    context: 'Check Section 4 on abnormal sessions.',
    options: [
      'To pre-specify calm responses for news spikes, missed gap fills, feed outages, or hitting the daily loss cap.',
      'To encourage discretionary double-sizing whenever price gaps unexpectedly.',
      'To avoid ever placing a protective stop-loss order.',
      'To replace backtesting with live guessing.',
    ],
    correctIndex: 0,
    explanation:
      'If-Then branches prevent panic improvisation when real markets deviate from textbook behavior.',
  },
  {
    question: 'Why should written plan rules stay locked under a version tag (e.g., v1.0) for 20 to 30 trades?',
    context: 'Review Section 6 on version control.',
    options: [
      'Changing rules mid-streak creates strategy drift and leaves zero clean sample data on whether v1.0 actually worked.',
      'Trading journals cannot save numbers if rules stay constant.',
      'Every strategy automatically turns profitable on trade number 21.',
      'Version tags prevent spread widening during CPI releases.',
    ],
    correctIndex: 0,
    explanation:
      'Isolating one locked rule version over a meaningful sample lets you evaluate real expectancy before releasing v1.1.',
  },
  {
    question: 'If your plan risks 1% per trade and allows up to 3 correlated open positions at once, what is your worst-case concurrent risk?',
    context: 'Apply the exposure identity in Section 5.',
    options: [
      '3.0% total open risk concentrated on the same macro move.',
      '0.33% risk per position.',
      '1.0% risk regardless of open positions.',
      'Zero risk if all three trades are on different currency pairs.',
    ],
    correctIndex: 0,
    explanation:
      'Concurrent risk multiplies across open correlated positions (1% × 3 = 3%), requiring explicit portfolio caps.',
  },
];
