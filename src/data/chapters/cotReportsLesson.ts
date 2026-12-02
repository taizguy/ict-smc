import type { CurriculumSource } from '../curriculumReview';
import type { ChapterQuizQuestion } from './chapterQuizzes';
import data from './cotReportsDocument.json';

export interface CotReportsBlock {
  type: 'paragraph' | 'list' | 'table' | 'callout' | 'definition' | 'formula';
  text?: string;
  items?: string[];
  rows?: string[][];
  name?: string;
  kind?: 'definition' | 'formula' | 'heuristic';
}

export interface CotReportsSection {
  number: number;
  icon: string;
  title: string;
  blocks: CotReportsBlock[];
}

export const cotReportsDocument = data as {
  h1: string;
  seoTitle: string;
  metaDescription: string;
  quickAnswer: string;
  takeaways: string[];
  sections: CotReportsSection[];
  faqs: { question: string; answer: string }[];
};

export const cotReportsPath = '/learn/core-content-month-6-swing-trading-mastery/';

export const cotReportsDates = {
  published: { iso: '2026-10-15', label: '15 October 2026' },
  updated: { iso: '2026-12-02', label: '2 December 2026' },
};

export const cotReportsSources: CurriculumSource[] = [
  {
    title: 'LearnSMC Chapter 60 — COT Reports, Open Interest & Seasonality (Sections 42.1–42.4)',
    url: 'https://learnsmc.xyz/learn/core-content-month-6-swing-trading-mastery/',
    scope:
      'Covers higher-timeframe swing framing, optional COT filters, Friday 15:30 ET publication delay, Open Interest measurement vs. inference, and falsifiable swing journaling.',
  },
  {
    title: 'U.S. Commodity Futures Trading Commission (CFTC) — Commitments of Traders Explanatory Notes',
    url: 'https://www.cftc.gov/MarketReports/CommitmentsofTraders/index.htm',
    scope:
      'Documents Tuesday data cutoffs, Friday 15:30 ET release schedules, Legacy/Disaggregated/TFF classifications, and Futures-Only vs. Combined files.',
  },
  {
    title: 'LearnSMC IPDA Lookbacks: 20, 40 and 60 Days',
    url: 'https://learnsmc.xyz/learn/core-content-month-5-quarterly-shifts-and-position-trading/',
    scope:
      'Connects multi-month rolling lookbacks and quarterly swing framing to optional macro COT context.',
  },
];

export const cotReportsQuizzes: Omit<ChapterQuizQuestion, 'id'>[] = [
  {
    question: 'Within higher-timeframe ICT swing framing, how are COT confirmation and seasonal tendencies treated?',
    context: 'Verify Section 42.1 framework rules.',
    options: [
      'Strictly optional filters rather than mandatory entry triggers or independently verified accuracy guarantees.',
      'Mandatory triggers required before every 100–300 pip swing entry.',
      'Real-time spot-FX order-book depth feeds.',
      'Guaranteed predictors of 3-to-10-day reversals.',
    ],
    correctIndex: 0,
    explanation:
      'COT and seasonal tendencies act strictly as optional higher-timeframe filters; fixed pip/day targets and rigid scaling recipes are never universal rules.',
  },
  {
    question: 'When does the CFTC collect COT snapshot data and when is it normally published?',
    context: 'Avoid look-ahead bias in historical replay.',
    options: [
      'Collected as of Tuesday close of business and normally published Friday at 15:30 Eastern Time.',
      'Collected Friday morning and published live at Friday 09:30 ET.',
      'Published continuously at the close of every 1-hour candle.',
      'Collected Monday open and published Tuesday morning.',
    ],
    correctIndex: 0,
    explanation:
      'Because Tuesday data is released Friday at 15:30 ET (unless shifted by holidays), historical testing must wait until Friday release time.',
  },
  {
    question: 'What does rising Open Interest directly measure on a futures contract?',
    context: 'Separate direct measurement from inference in Section 42.3.',
    options: [
      'More outstanding contracts exist—with both a long and a short side—without proving who initiated or revealing participant motives.',
      'Proof that Commercial hedgers are aggressively buying.',
      'A guarantee that the current trend cannot reverse.',
      'Total spot-FX retail broker volume worldwide.',
    ],
    correctIndex: 0,
    explanation:
      'Every open contract pairs a buyer and a seller; rising OI measures contract count, not directional intent.',
  },
  {
    question: 'Why must you record whether you used Legacy, Disaggregated, or Traders in Financial Futures (TFF) data?',
    context: 'Review Section 42.2 classification boundaries.',
    options: [
      'Their participant groupings are not interchangeable (e.g., Legacy combines swap dealers and physical hedgers inside Commercials, whereas Disaggregated/TFF separate them).',
      'Only TFF includes Friday closing prices.',
      'Legacy reports are updated hourly while TFF is annual.',
      'Disaggregated reports exclude Open Interest.',
    ],
    correctIndex: 0,
    explanation:
      'Mixing Legacy, Disaggregated, and TFF series—or Futures-Only vs. Combined reports—corrupts historical comparisons.',
  },
  {
    question: 'What belongs in a falsifiable swing journal before revealing later candles?',
    context: 'Review Section 42.4 discipline.',
    options: [
      'Instrument/contract, data available at the time, selected range, direction, invalidation, horizon, transaction costs, and permission for a no-trade outcome.',
      'Only winning screenshots using a mandatory 50/25/25 exit split.',
      'Tuesday COT figures applied retroactively on Wednesday morning.',
      'Claims that lower screen time makes swing trading automatically safer.',
    ],
    correctIndex: 0,
    explanation:
      'Recording available data, invalidation, costs, and no-trade eligibility keeps swing studies testable and unbiased.',
  },
];
