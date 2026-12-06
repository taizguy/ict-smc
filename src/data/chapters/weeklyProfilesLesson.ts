import type { CurriculumSource } from '../curriculumReview';
import type { ChapterQuizQuestion } from './chapterQuizzes';
import data from './weeklyProfilesDocument.json';

export interface WeeklyProfilesBlock {
  type: 'paragraph' | 'list' | 'table' | 'callout' | 'definition' | 'formula';
  text?: string;
  items?: string[];
  rows?: string[][];
  name?: string;
  kind?: 'definition' | 'formula' | 'heuristic';
}

export interface WeeklyProfilesSection {
  number: number;
  icon: string;
  title: string;
  blocks: WeeklyProfilesBlock[];
}

export const weeklyProfilesDocument = data as {
  h1: string;
  seoTitle: string;
  metaDescription: string;
  quickAnswer: string;
  takeaways: string[];
  sections: WeeklyProfilesSection[];
  faqs: { question: string; answer: string }[];
};

export const weeklyProfilesPath = '/learn/the-12-weekly-profiles/';

export const weeklyProfilesDates = {
  published: { iso: '2026-10-15', label: '15 October 2026' },
  updated: { iso: '2026-12-06', label: '6 December 2026' },
};

export const weeklyProfilesSources: CurriculumSource[] = [
  {
    title: 'LearnSMC Chapter 46 — Weekly Profiles: Scenarios and Limits (Sections 27.1–27.5)',
    url: 'https://learnsmc.xyz/learn/the-12-weekly-profiles/',
    scope:
      'Frames the 12 weekly profiles as 6 bullish + 6 bearish mirror hypotheses updated as evidence arrives, covering ATH limits, conditional Friday pullbacks, and daily-vs-weekly separation.',
  },
  {
    title: 'LearnSMC Chapter 45 — Weekly Profile: The Five-Day Range',
    url: 'https://learnsmc.xyz/learn/the-weekly-profile-and-five-day-delivery-model/',
    scope:
      'Establishes Sunday 18:00 America/New_York weekly open conventions, look-ahead bias controls, and economic calendar effects.',
  },
  {
    title: 'LearnSMC PD Array Selection & Price Delivery Continuum',
    url: 'https://learnsmc.xyz/learn/ict-pd-array-selection-price-delivery-continuum/',
    scope:
      'Defines dealing ranges and premium/discount arrays used to anchor weekly liquidity objectives and invalidation levels.',
  },
];

export const weeklyProfilesQuizzes: Omit<ChapterQuizQuestion, 'id'>[] = [
  {
    question: 'In the worked 100–120 prior-week example, when does a bearish reversal toward 100 become plausible after Tuesday sweeps above 120?',
    context: 'Review Section 3 on updating a weekly thesis as Wednesday evidence arrives.',
    options: [
      'Only after Wednesday accepts back below 120, confirming failed continuation rather than assuming Tuesday must be the high.',
      'Immediately at Monday open 116 before Tuesday even trades.',
      'Automatically whenever Tuesday closes above 120 and Wednesday holds at 124.',
      'Only after Friday closes below 95.',
    ],
    correctIndex: 0,
    explanation:
      'Calling Tuesday the weekly high while Wednesday holds above 120 confuses a hypothesis with outcome knowledge; acceptance back below 120 is required to test the bearish branch.',
  },
  {
    question: 'How should the 12 ICT weekly profiles be organized in a realistic study playbook?',
    context: 'Compare deterministic scripts against paired scenario hypotheses.',
    options: [
      'As 6 bullish templates and 6 bearish mirror hypotheses evaluated conditionally as Mon–Thu evidence develops.',
      'As 12 guaranteed weekday timetables where every Tuesday prints the extreme.',
      'As an all-time-high ceiling predictor that stops upward trends.',
      'As a substitute for intraday stop-loss placement.',
    ],
    correctIndex: 0,
    explanation:
      'The 12 profiles represent 6 paired bullish/bearish market scenarios—none of which guarantee a fixed weekday outcome.',
  },
  {
    question: 'Why is an all-time high (ATH) dangerous for traders who force a bearish weekly reversal profile?',
    context: 'Review Section 5 on price discovery and ATH limits.',
    options: [
      'There is no left-side historical resistance above ATH to cap continuation, so price discovery can keep expanding upward.',
      'Exchanges halt all trading for the rest of the week whenever ATH is touched.',
      'All-time highs force mandatory 50% Friday retracements.',
      'Weekly opens disappear above prior all-time highs.',
    ],
    correctIndex: 0,
    explanation:
      'Lack of prior left-side price history creates neither an automatic ceiling nor a guarantee against multi-day continuation.',
  },
  {
    question: 'What mistake occurs when a trader refuses to exit an invalidated intraday short because the weekly profile points toward 100?',
    context: 'Separate daily draws from higher-timeframe weekly objectives (Section 6).',
    options: [
      'Using a distant weekly objective to rescue an invalidated intraday trade while price bounces counter-trend from 114 to 118.',
      'Logging the New Week Opening Gap alongside economic calendar dates.',
      'Waiting for lower-timeframe structure before shorting inside weekly premium.',
      'Separating trend weeks from Seek & Destroy weeks in a backtest.',
    ],
    correctIndex: 0,
    explanation:
      'A valid weekly objective never prevents a sharp intraday rally; each setup must obey its own timeframe-matched stop and invalidation.',
  },
  {
    question: 'Which environment typically signals a Seek & Destroy weekly profile where sitting out protects capital?',
    context: 'Identify two-sided liquidity sweeps in Section 2.',
    options: [
      'Repeated stop sweeps above and below early-week highs and lows without sustained directional acceptance, often ahead of late-week catalysts.',
      'Clean Tuesday displacement away from NWOG holding smoothly through Wednesday and Thursday.',
      'A textbook Wednesday midweek reversal with strong consecutive daily closes.',
      'Unbroken price discovery above an all-time high with rising daily closes.',
    ],
    correctIndex: 0,
    explanation:
      'Seek & Destroy weeks sweep resting stops on both sides of the developing range without trend follow-through.',
  },
];
