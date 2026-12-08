import type { CurriculumSource } from '../curriculumReview';
import type { ChapterQuizQuestion } from './chapterQuizzes';
import data from './patienceDisciplineDocument.json';

export interface PatienceDisciplineBlock {
  type: 'paragraph' | 'list' | 'table' | 'callout' | 'definition' | 'formula';
  text?: string;
  tone?: 'key' | 'level' | 'confirm' | 'warn';
  items?: string[];
  rows?: string[][];
  name?: string;
  kind?: 'definition' | 'formula' | 'heuristic';
}

export interface PatienceDisciplineSection {
  number: number;
  icon: string;
  title: string;
  blocks: PatienceDisciplineBlock[];
}

export const patienceDisciplineDocument = data as {
  h1: string;
  seoTitle: string;
  metaDescription: string;
  quickAnswer: string;
  takeaways: string[];
  sections: PatienceDisciplineSection[];
  faqs: { question: string; answer: string }[];
};

export const patienceDisciplinePath = '/learn/patience-discipline-rules/';

export const patienceDisciplineDates = {
  published: { iso: '2026-12-08', label: '8 December 2026' },
  updated: { iso: '2026-12-08', label: '8 December 2026' },
};

export const patienceDisciplineSources: CurriculumSource[] = [
  {
    title: 'LearnSMC Chapter 87 — Patience, Discipline and Written Rules',
    url: 'https://learnsmc.xyz/learn/patience-discipline-rules/',
    scope:
      'Covers cold-state vs. hot-state governance, rewriting vague rules into binary criteria, alert-driven patience, pre-trade checklists, and A/B/C adherence scoring.',
  },
  {
    title: 'LearnSMC Chapter 86 — Trading Psychology: Fear, Greed and FOMO',
    url: 'https://learnsmc.xyz/learn/trading-psychology/',
    scope:
      'Explains the emotional loops and cognitive biases that written checklists and daily caps are engineered to interrupt.',
  },
  {
    title: 'LearnSMC Chapter 88 — Building a Trading Plan',
    url: 'https://learnsmc.xyz/learn/building-a-trading-plan/',
    scope:
      'Compiles binary setup, risk, and contingency rules into a one-page live execution manual.',
  },
];

export const patienceDisciplineQuizzes: Omit<ChapterQuizQuestion, 'id'>[] = [
  {
    question: 'Why must written trading rules be drafted in a "cold state" before the session opens?',
    context: 'Review Section 1 on cold-state governance.',
    options: [
      'Calm pre-market reasoning establishes objective Yes/No gates before live price swings trigger emotional hot-state impulses.',
      'Brokers only accept orders submitted during pre-market hours.',
      'Cold-state rules guarantee every trade hits its profit target.',
      'Memory automatically improves whenever volatility spikes.',
    ],
    correctIndex: 0,
    explanation:
      'Rules written calmly before live candles remove mid-candle rationalization when fear, greed, or boredom appear.',
  },
  {
    question: 'Which written rule is genuinely binary and auditable?',
    context: 'Compare vague vs. binary specs in Section 2.',
    options: [
      'Evaluate setups only between 08:30 and 11:30 America/New_York after an M5 swing close creates an FVG.',
      'Buy whenever price looks strong near support.',
      'Enter if momentum feels ready to explode upward.',
      'Stop trading whenever you feel slightly tired.',
    ],
    correctIndex: 0,
    explanation:
      'Binary rules specify exact clock windows and observable price triggers so two reviewers agree whether the rule fired.',
  },
  {
    question: 'What is the most effective way to practice active patience without boredom overtrading?',
    context: 'Review Section 3 on architectural patience.',
    options: [
      'Mark key levels beforehand, attach price alerts, limit observation to fixed session windows, and cap daily trade attempts.',
      'Stare at a 15-second chart continuously for eight hours to catch every tick.',
      'Take small 0.1-lot random entries during slow chop just to stay engaged.',
      'Remove all time filters so you can trade 24 hours a day.',
    ],
    correctIndex: 0,
    explanation:
      'Alerts and fixed session windows eliminate dead-time screen fatigue and keep attention focused only on valid locations.',
  },
  {
    question: 'If a trader executes 17 A-grade trades, 2 B-grade trades, and 1 C-grade impulse trade, what is their Rule Adherence %?',
    context: 'Apply the adherence formula in Section 5.',
    options: [
      '85% (17 ÷ 20 × 100).',
      '95% (19 ÷ 20 × 100).',
      '50% (10 ÷ 20 × 100).',
      '100% if all 20 trades ended profitable.',
    ],
    correctIndex: 0,
    explanation:
      'Rule Adherence % divides A-grade compliant trades (17) by total executed trades (20), yielding 85%.',
  },
  {
    question: 'Why should a profitable C-grade impulse trade be tagged in red and excluded from strategy performance metrics?',
    context: 'Review Section 6 on the C-grade win trap.',
    options: [
      'Because broken rules that win by luck reinforce bad habits and distort true strategy expectancy.',
      'Because brokers cancel profits earned on C-grade trades.',
      'Because C-grade wins never count toward account equity.',
      'Because only losing trades belong in a trading journal.',
    ],
    correctIndex: 0,
    explanation:
      'Separating lucky rule breaks from clean model setups protects sample integrity and prevents overconfidence.',
  },
];
