import type { CurriculumSource } from '../curriculumReview';
import type { ChapterQuizQuestion } from './chapterQuizzes';
import data from './newsVolatilityDocument.json';

export interface NewsVolatilityBlock {
  type: 'paragraph' | 'list' | 'table' | 'callout' | 'definition' | 'formula';
  text?: string;
  tone?: 'key' | 'level' | 'confirm' | 'warn';
  items?: string[];
  rows?: string[][];
  name?: string;
  kind?: 'definition' | 'formula' | 'heuristic';
}

export interface NewsVolatilitySection {
  number: number;
  anchorId?: string;
  icon: string;
  title: string;
  blocks: NewsVolatilityBlock[];
}

export const newsVolatilityDocument = data as {
  h1: string;
  seoTitle: string;
  metaDescription: string;
  quickAnswer: string;
  takeaways: string[];
  sections: NewsVolatilitySection[];
  faqs: { question: string; answer: string }[];
};

export const newsVolatilityPath = '/learn/ict-news-volatility-no-trade-framework/';

export const newsVolatilityDates = {
  published: { iso: '2026-12-15', label: '15 December 2026' },
  updated: { iso: '2026-12-15', label: '15 December 2026' },
};

export const newsVolatilitySources: CurriculumSource[] = [
  {
    title: 'LearnSMC Chapter 78 — News Trading: CPI, NFP, FOMC and Volatility',
    url: 'https://learnsmc.xyz/learn/ict-news-volatility-no-trade-framework/',
    scope:
      'Covers event calendars, two-stage news reactions, OHLC fill ambiguity, High Resistance Liquidity Runs (HRLR), CME NQ/MNQ/ES/MES contract risk, slippage R-adjustments, and no-trade rules.',
  },
  {
    title: 'LearnSMC Chapter 41 — ICT Opening Range: 9:30 to 10:00',
    url: 'https://learnsmc.xyz/learn/0930-am-opening-range-theory/',
    scope: 'Details opening-range completion and low-probability chop filters.',
  },
];

export const newsVolatilityQuizzes: Omit<ChapterQuizQuestion, 'id'>[] = [
  {
    question: 'If a long entry is 100, planned stop is 98 (2 points), and fast-market slippage fills the stop-market exit at 97.5, what is the realised R loss before fees?',
    context: 'Review Section 5 on expressing slippage in R units.',
    options: [
      '-1.25R (2.5 points lost ÷ 2.0 points planned risk).',
      '-1.00R.',
      '-0.50R.',
      '-2.00R.',
    ],
    correctIndex: 0,
    explanation: 'Reporting a 2.5-point loss on a 2-point stop as -1R hides slippage; the actual loss is 1.25× planned risk.',
  },
  {
    question: 'An entry at 100 (stop 98, target 104) is followed by a candle with high 105 and low 97. What does OHLC data prove?',
    context: 'Check Section 3 on OHLC execution ambiguity.',
    options: [
      'It is ambiguous unless finer sub-bar tick data resolves whether 98 or 104 traded first.',
      'It proves target 104 was hit first.',
      'It proves the stop filled at exactly 98.',
      'It guarantees zero slippage.',
    ],
    correctIndex: 0,
    explanation: 'Daily or bar OHLC values do not show intrabar sequencing; assume ambiguity unless finer data confirms the path.',
  },
  {
    question: 'What is the dollar impact of a 10-point adverse move on 1 NQ contract vs. 1 MNQ contract before fees?',
    context: 'Review Section 10 on CME contract multipliers.',
    options: [
      '$200 on NQ ($20/pt) and $20 on MNQ ($2/pt).',
      '$20 on NQ and $200 on MNQ.',
      '$500 on NQ and $50 on MNQ.',
      '$100 on both.',
    ],
    correctIndex: 0,
    explanation: 'CME NQ moves $20 per point ($5 per 0.25 tick) and MNQ moves $2 per point ($0.50 per 0.25 tick).',
  },
  {
    question: 'In FOMC sessions, why distinguish the statement from the press conference?',
    context: 'Review Sections 1, 2, and 13 on two-stage news events.',
    options: [
      'They are separate information events that can produce opposing directional moves.',
      'They always move in the exact same direction.',
      'Press conferences never affect spreads.',
      'FOMC statements only affect Asian markets.',
    ],
    correctIndex: 0,
    explanation: 'Initial rate decisions and subsequent Q&A remarks frequently trigger two-stage volatility.',
  },
  {
    question: 'What does High Resistance Liquidity Run (HRLR) describe?',
    context: 'Review Section 6 on HRLR.',
    options: [
      'A proposed path with intervening opposing references and potentially overlapping delivery.',
      'A direct measurement of resting limit orders.',
      'A guarantee that news will reverse.',
      'A rule to trade every FVG during NFP.',
    ],
    correctIndex: 0,
    explanation: 'HRLR is a contextual route description, not a direct order-book measurement or prediction.',
  },
];
