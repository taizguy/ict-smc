import type { CurriculumSource } from '../curriculumReview';
import type { ChapterQuizQuestion } from './chapterQuizzes';
import data from './tradingPsychologyDocument.json';

export interface TradingPsychologyBlock {
  type: 'paragraph' | 'list' | 'table' | 'callout' | 'definition' | 'formula';
  text?: string;
  tone?: 'key' | 'level' | 'confirm' | 'warn';
  items?: string[];
  rows?: string[][];
  name?: string;
  kind?: 'definition' | 'formula' | 'heuristic';
}

export interface TradingPsychologySection {
  number: number;
  icon: string;
  title: string;
  blocks: TradingPsychologyBlock[];
}

export const tradingPsychologyDocument = data as {
  h1: string;
  seoTitle: string;
  metaDescription: string;
  quickAnswer: string;
  takeaways: string[];
  sections: TradingPsychologySection[];
  faqs: { question: string; answer: string }[];
};

export const tradingPsychologyPath = '/learn/trading-psychology/';

export const tradingPsychologyDates = {
  published: { iso: '2026-12-08', label: '8 December 2026' },
  updated: { iso: '2026-12-08', label: '8 December 2026' },
};

export const tradingPsychologySources: CurriculumSource[] = [
  {
    title: 'LearnSMC Chapter 86 — Trading Psychology: Fear, Greed and FOMO',
    url: 'https://learnsmc.xyz/learn/trading-psychology/',
    scope:
      'Covers the five core emotional traps, loss aversion and outcome bias, emotional expectancy leakage, mechanical guardrails, and A/B/C process grading.',
  },
  {
    title: 'LearnSMC Chapter 80 — Risk Management: Risk per Trade, Size and Drawdown',
    url: 'https://learnsmc.xyz/learn/risk-management-basics/',
    scope:
      'Connects 0.5%–1.0% fractional position sizing and daily drawdown caps to nervous-system stability and survival.',
  },
  {
    title: 'LearnSMC Chapter 87 — Patience, Discipline and Written Rules',
    url: 'https://learnsmc.xyz/learn/patience-discipline-rules/',
    scope:
      'Translates psychological awareness into cold-state binary checklists and active patience filters.',
  },
];

export const tradingPsychologyQuizzes: Omit<ChapterQuizQuestion, 'id'>[] = [
  {
    question: 'Why does human loss aversion commonly harm a trader’s realized risk-to-reward ratio?',
    context: 'Review Section 3 on cognitive biases.',
    options: [
      'Losses feel roughly twice as painful as equal gains, tempting traders to close winners too early while holding losers past invalidation.',
      'Brokers pay less commission on losing trades than winning trades.',
      'Loss aversion automatically widens spreads during New York open.',
      'It forces traders to risk exactly 0.25% on every setup.',
    ],
    correctIndex: 0,
    explanation:
      'Loss aversion makes traders seek relief by locking small profits early while hoping losing positions return to breakeven.',
  },
  {
    question: 'What is the most dangerous long-term effect of a profitable C-grade FOMO chase?',
    context: 'Check the Process-vs-Outcome matrix and Section 6.',
    options: [
      'It rewards broken rules with dopamine, reinforcing a habit that causes oversized losses later.',
      'It permanently increases your strategy’s tested edge.',
      'It guarantees your next five trades will also be profitable.',
      'It eliminates the need for a stop-loss order.',
    ],
    correctIndex: 0,
    explanation:
      'Outcome bias mistakes lucky profit for good process, encouraging future chasing when reversal risk is highest.',
  },
  {
    question: 'Which mechanical guardrail directly breaks the post-loss revenge trading spiral?',
    context: 'Review Section 5 on nervous-system guardrails.',
    options: [
      'A hard -2R to -3R daily loss lock paired with a mandatory 30-minute post-loss cooldown away from screens.',
      'Doubling lot size immediately after any stop-out to return to breakeven quickly.',
      'Removing the protective stop-loss so normal volatility cannot close the position.',
      'Switching to lower 15-second charts until a trade wins.',
    ],
    correctIndex: 0,
    explanation:
      'Stepping away and enforcing a hard daily loss cap stops hot-state cortisol impulses from escalating into catastrophic drawdowns.',
  },
  {
    question: 'How should a rule-compliant setup that hits its planned -1R stop-loss be graded in a review journal?',
    context: 'Check A/B/C process grading in Section 6.',
    options: [
      'As an A-grade execution inside normal probability variance.',
      'As a C-grade failure that requires rewriting the trading plan immediately.',
      'As an unfilled setup that should be deleted from the sample.',
      'As evidence that risk should be doubled on the next entry.',
    ],
    correctIndex: 0,
    explanation:
      'Process quality is measured by rule compliance, not by whether one random trade inside a sample wins or loses.',
  },
  {
    question: 'What does emotional expectancy drag measure in a monthly trading review?',
    context: 'Review Section 4 and the drag simulator.',
    options: [
      'The net R lost to unscripted FOMO chases, premature fear exits, and oversized revenge trades compared with clean rule-compliant execution.',
      'The broker’s overnight swap charge on index futures.',
      'The total number of indicators displayed on a chart.',
      'The exact time difference between London and New York opens.',
    ],
    correctIndex: 0,
    explanation:
      'Quantifying impulse and early-exit costs in R-multiples reveals how behavioral leaks erode an otherwise positive strategy baseline.',
  },
];
