import type { CurriculumSource } from '../curriculumReview';
import type { ChapterQuizQuestion } from './chapterQuizzes';
import data from './weeklyProfileDocument.json';

export interface WeeklyProfileBlock {
  type: 'paragraph' | 'list' | 'table' | 'callout' | 'definition' | 'formula';
  text?: string;
  items?: string[];
  rows?: string[][];
  name?: string;
  kind?: 'definition' | 'formula' | 'heuristic';
}

export interface WeeklyProfileSection {
  number: number;
  icon: string;
  title: string;
  blocks: WeeklyProfileBlock[];
}

export const weeklyProfileDocument = data as {
  h1: string;
  seoTitle: string;
  metaDescription: string;
  quickAnswer: string;
  takeaways: string[];
  sections: WeeklyProfileSection[];
  faqs: { question: string; answer: string }[];
};

export const weeklyProfilePath = '/learn/the-weekly-profile-and-five-day-delivery-model/';

export const weeklyProfileDates = {
  published: { iso: '2026-10-15', label: '15 October 2026' },
  updated: { iso: '2026-12-03', label: '3 December 2026' },
};

export const weeklyProfileSources: CurriculumSource[] = [
  {
    title: 'LearnSMC Chapter 45 — Weekly Profile: The Five-Day Range (Sections 20.1–20.2)',
    url: 'https://learnsmc.xyz/learn/the-weekly-profile-and-five-day-delivery-model/',
    scope:
      'Covers OHLC weekly anatomy, removal of unverified 70% Tuesday claims, timezone/holiday definitions, and look-ahead bias prevention.',
  },
  {
    title: 'CME Group Equity Index & FX Globex Sunday 18:00 ET Open Schedule',
    url: 'https://www.cmegroup.com/trading/equity-index/us-index/e-mini-nasdaq-100_contract_specifications.html',
    scope:
      'Documents weekly Globex reopen timing (Sunday 18:00 New York time), daily maintenance breaks, and Friday cash/futures settlement boundaries.',
  },
  {
    title: 'LearnSMC Opening Gaps: NDOG, NWOG and RTH',
    url: 'https://learnsmc.xyz/learn/opening-gap-matrices-ndog-nwog-csod/',
    scope:
      'Links the Friday-close-to-Sunday-open New Week Opening Gap (NWOG) reference directly into Monday–Friday weekly range framing.',
  },
];

export const weeklyProfileQuizzes: Omit<ChapterQuizQuestion, 'id'>[] = [
  {
    question: 'What information is missing from a completed weekly candlestick chart on its own?',
    context: 'Review Section 20.1 weekly candle anatomy.',
    options: [
      'Which weekday formed the High or Low of the Week without inspecting lower-timeframe daily or session data.',
      'The weekly opening price and weekly closing price.',
      'Whether the weekly high exceeded the weekly low.',
      'Which calendar year the weekly bar occurred in.',
    ],
    correctIndex: 0,
    explanation:
      'A completed weekly candle summarizes Open, High, Low, and Close, hiding weekday sequence until daily or intraday bars are inspected.',
  },
  {
    question: 'Why does filtering only completed bullish weeks to test "Tuesday sets the LOW" invalidate a backtest?',
    context: 'Avoid look-ahead selection bias described in Section 20.2.',
    options: [
      'Because whether the week ends bullish is future information unknown on Tuesday morning, excluding losing or reversal weeks.',
      'Because Tuesday candles do not have wicks on futures charts.',
      'Because the Sunday 18:00 ET open only exists during daylight saving time.',
      'Because bullish weeks never sweep Monday lows.',
    ],
    correctIndex: 0,
    explanation:
      'Using Friday’s closed candle color to filter Tuesday observations leaks future outcomes into the sample and overstates reliability.',
  },
  {
    question: 'During a week with a scheduled Wednesday 14:00 ET FOMC rate decision, which shift is most commonly tracked?',
    context: 'Match economic calendar windows to weekly profile archetypes.',
    options: [
      'Early Mon–Tue movement into a reference pool followed by a potential midweek reversal around Wednesday’s release.',
      'Guaranteed closure of all futures markets on Wednesday afternoon.',
      'Zero volatility on Wednesday with 100% of weekly range printed on Sunday night.',
      'Mandatory rejection of every Friday macro catalyst.',
    ],
    correctIndex: 0,
    explanation:
      'Midweek catalysts like FOMC or Wednesday CPI often act as the volatility pivot between early-week liquidity runs and late-week direction.',
  },
  {
    question: 'Why must holiday-shortened weeks be tagged separately in a weekly profile log?',
    context: 'Maintain clean empirical sampling under Section 20.2.',
    options: [
      'Compressed trading hours and missing cash sessions alter weekday liquidity patterns compared with standard five-day weeks.',
      'Weekly opens do not exist during holiday weeks.',
      'America/New_York timezone switches off automatically on federal holidays.',
      'Weekly profiles only apply to cryptocurrency markets.',
    ],
    correctIndex: 0,
    explanation:
      'Documenting market hours, holidays, and America/New_York timezone before measuring keeps the sample apples-to-apples.',
  },
  {
    question: 'In a Friday Non-Farm Payroll (NFP) week, what trap catches impatient profile traders between Monday and Thursday?',
    context: 'Identify consolidation vs. forced trend assumptions.',
    options: [
      'Assuming tight two-sided consolidation must expand immediately on Tuesday instead of staying range-bound until Friday 08:30 ET.',
      'Marking Sunday 18:00 ET on the daily chart.',
      'Keeping a separate out-of-sample evaluation period.',
      'Recording both continuation and reversal outcomes neutrally.',
    ],
    correctIndex: 0,
    explanation:
      'Pre-NFP consolidation frequently compresses Monday–Thursday before Friday morning news; treating every early move as a clean expansion leads to overtrading.',
  },
];
