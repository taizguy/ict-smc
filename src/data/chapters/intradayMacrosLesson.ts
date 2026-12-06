import type { CurriculumSource } from '../curriculumReview';
import type { ChapterQuizQuestion } from './chapterQuizzes';
import data from './intradayMacrosDocument.json';

export interface IntradayMacrosBlock {
  type: 'paragraph' | 'list' | 'table' | 'callout' | 'definition' | 'formula';
  text?: string;
  items?: string[];
  rows?: string[][];
  name?: string;
  kind?: 'definition' | 'formula' | 'heuristic';
}

export interface IntradayMacrosSection {
  number: number;
  icon: string;
  title: string;
  blocks: IntradayMacrosBlock[];
}

export const intradayMacrosDocument = data as {
  h1: string;
  seoTitle: string;
  metaDescription: string;
  quickAnswer: string;
  takeaways: string[];
  sections: IntradayMacrosSection[];
  faqs: { question: string; answer: string }[];
};

export const intradayMacrosPath = '/learn/intraday-macro-windows/';

export const intradayMacrosDates = {
  published: { iso: '2026-10-15', label: '15 October 2026' },
  updated: { iso: '2026-12-06', label: '6 December 2026' },
};

export const intradayMacrosSources: CurriculumSource[] = [
  {
    title: 'LearnSMC Chapter 50 — Intraday Macros: Short Time Windows Inside Sessions',
    url: 'https://learnsmc.xyz/learn/intraday-macro-windows/',
    scope:
      'Catalogs DST-aware America/New_York macro schedules (London, NY AM, Lunch, PM, Closing), XX:50–XX:10 anatomy, Expansion/Retracement/Consolidation modes, and bias-first guardrails.',
  },
  {
    title: 'LearnSMC Kill Zones Explained: Timing Market Liquidity',
    url: 'https://learnsmc.xyz/learn/kill-zones-explained/',
    scope:
      'Establishes the 2–3 hour session Killzones within which short 20–30 minute intraday macros operate.',
  },
  {
    title: 'LearnSMC Silver Bullet & 60-Minute Delivery Windows',
    url: 'https://learnsmc.xyz/learn/silver-bullet-model/',
    scope:
      'Connects the 10:00–11:00 ET and 14:00–15:00 ET Silver Bullet hours with adjacent 09:50–10:10 and 10:50–11:10 macro windows.',
  },
];

export const intradayMacrosQuizzes: Omit<ChapterQuizQuestion, 'id'>[] = [
  {
    question: 'How does an ICT Intraday Macro differ from a trading Killzone?',
    context: 'Review Section 1 distinction between session windows and macro sub-windows.',
    options: [
      'A Killzone spans 2–3 hours of peak session liquidity, whereas a Macro isolates a 20–30 minute sub-window (often XX:50–XX:10 ET) inside that session.',
      'A Macro lasts an entire week while a Killzone lasts 5 minutes.',
      'A Macro automatically predicts whether price will go up or down without higher-timeframe bias.',
      'Macros only exist in fixed UTC without Daylight Saving adjustment.',
    ],
    correctIndex: 0,
    explanation:
      'Killzones frame broad session participation; macros zoom into brief 20–30 minute windows in America/New_York time.',
  },
  {
    question: 'Which pair lists two core New York AM macro windows in America/New_York local time?',
    context: 'Check the macro schedule in Section 2.',
    options: [
      '09:50–10:10 ET and 10:50–11:10 ET (plus the 08:50–09:10 ET premarket transition).',
      '00:00–02:00 ET and 16:30–18:00 ET.',
      '06:15–06:20 ET and 21:00–23:00 ET.',
      '12:30–13:00 ET and 17:00–17:30 ET.',
    ],
    correctIndex: 0,
    explanation:
      'NY AM macros center on 08:50–09:10, 09:50–10:10 (straddling 10:00 AM data), and 10:50–11:10 ET.',
  },
  {
    question: 'What is the proper response when a 20-minute window prints tight overlapping candles with zero follow-through (a Consolidation Macro)?',
    context: 'Review Section 5 macro behavior classification.',
    options: [
      'Stand aside without forcing trades and wait for a subsequent window or clearer displacement.',
      'Double position size because every macro must eventually explode within 20 minutes.',
      'Buy and sell simultaneously at :55 to catch both directions.',
      'Delete higher-timeframe bias rules and trade 5-second noise.',
    ],
    correctIndex: 0,
    explanation:
      'Consolidation macros lack sweep and displacement structure; standing aside protects capital.',
  },
  {
    question: 'What must already be defined before a macro clock window opens?',
    context: 'Verify bias-first guardrails in Sections 1 and 7.',
    options: [
      'Higher-timeframe bias, dealing-range location, and the nearest buy-side or sell-side draw on liquidity.',
      'A random guess entered automatically at :50:00 regardless of chart structure.',
      'Only the previous week’s Sunday close without checking current price.',
      'Nothing—the macro clock itself determines market direction.',
    ],
    correctIndex: 0,
    explanation:
      'Time windows only indicate when to focus; direction and invalidation come from price structure and liquidity.',
  },
  {
    question: 'Why must all macro schedules be kept on DST-aware America/New_York local time?',
    context: 'Check Section 2 timezone hygiene.',
    options: [
      'US cash equity opens (09:30 ET), 10:00 AM data, and MOC settlement (15:15–15:45 ET) follow New York local clock shifts across Daylight Saving transitions.',
      'Because London exchanges close for all of July.',
      'Because fixed UTC shifts New York 09:30 automatically.',
      'Because macro windows only run on weekends.',
    ],
    correctIndex: 0,
    explanation:
      'Locking charts to America/New_York keeps 09:50–10:10, 10:50–11:10, and 15:15–15:45 synchronized with US market hours year-round.',
  },
];
