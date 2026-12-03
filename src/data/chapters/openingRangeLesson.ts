import type { CurriculumSource } from '../curriculumReview';
import type { ChapterQuizQuestion } from './chapterQuizzes';
import data from './openingRangeDocument.json';

export interface OpeningRangeBlock {
  type: 'paragraph' | 'list' | 'table' | 'callout' | 'definition' | 'formula';
  text?: string;
  items?: string[];
  rows?: string[][];
  name?: string;
  kind?: 'definition' | 'formula' | 'heuristic';
}

export interface OpeningRangeSection {
  number: number;
  icon: string;
  title: string;
  blocks: OpeningRangeBlock[];
}

export const openingRangeDocument = data as {
  h1: string;
  seoTitle: string;
  metaDescription: string;
  quickAnswer: string;
  takeaways: string[];
  sections: OpeningRangeSection[];
  faqs: { question: string; answer: string }[];
};

export const openingRangePath = '/learn/0930-am-opening-range-theory/';

export const openingRangeDates = {
  published: { iso: '2026-10-15', label: '15 October 2026' },
  updated: { iso: '2026-12-03', label: '3 December 2026' },
};

export const openingRangeSources: CurriculumSource[] = [
  {
    title: 'LearnSMC Chapter 41 — ICT Opening Range: 9:30 to 10:00',
    url: 'https://learnsmc.xyz/learn/0930-am-opening-range-theory/',
    scope:
      'Covers developing vs. frozen 09:30–10:00 boundaries, the five New York clock windows, America/New_York DST/feed rules, and morning vs. afternoon comparison.',
  },
  {
    title: 'NYSE — Trading Hours & Exchange Calendars',
    url: 'https://www.nyse.com/trade/hours-calendars',
    scope:
      'Documents the standard 09:30–16:00 Eastern core equity session and calendar holiday/early-close exceptions.',
  },
  {
    title: 'LearnSMC — First Presented FVG & First-Hour Range',
    url: 'https://learnsmc.xyz/learn/the-1st-presented-fvg-the-0931-rule/',
    scope:
      'Pairs the 09:30–10:00 opening range with 09:31 FVG selection rules and the 09:30–10:30 first-hour dealing range.',
  },
];

export const openingRangeQuizzes: Omit<ChapterQuizQuestion, 'id'>[] = [
  {
    question: 'In the 09:30–10:00 opening range study, why can a level drawn at 09:35 NOT use a high printed at 09:52?',
    context: 'Check Section 24.1 look-ahead discipline.',
    options: [
      'Because the 09:30–10:00 range is still developing until 10:00 closes, and using 09:52 earlier creates look-ahead bias.',
      'Because 09:52 is outside regular New York trading hours.',
      'Because only the first 1-minute candle counts as the opening range.',
      'Because highs are always ignored in opening range studies.',
    ],
    correctIndex: 0,
    explanation:
      'Until 10:00 closes, only prices already observed can update the running box; locking 09:52 into a 09:35 plan uses future information.',
  },
  {
    question: 'With a 09:30 open at 100, 09:40 span 98–103, and 09:52 high at 106, what is the frozen 10:00 range and midpoint?',
    context: 'Verify Section 24.3 worked example arithmetic.',
    options: [
      'Frozen range 98–106 with midpoint 102.',
      'Frozen range 98–103 with midpoint 100.5.',
      'Frozen range 100–106 with midpoint 103.',
      'Frozen range 98–107 with midpoint 102.5.',
    ],
    correctIndex: 0,
    explanation:
      'By 10:00, the full 30-minute extremes are 98 and 106, giving midpoint (98 + 106) ÷ 2 = 102.',
  },
  {
    question: 'Which five New York clock references must be kept distinct rather than treated as interchangeable?',
    context: 'Review Section 24.2 clock architecture.',
    options: [
      'Midnight (00:00–00:30), Venom (08:00–09:30), Morning OR (09:30–10:00), Afternoon OR (13:30–14:00), and final-hour MOC context approaching 16:00.',
      'Only Asian open and London close.',
      'Fixed UTC+0 offsets that ignore U.S. daylight saving.',
      'Weekly NFP bars combined with 09:30 ETH/RTH highs from two different feeds.',
    ],
    correctIndex: 0,
    explanation:
      'Each window measures a distinct session phase in America/New_York local time and uses separate study rules.',
  },
  {
    question: 'How should you handle daylight saving, holidays, and ETH vs. RTH data feeds in an opening range study?',
    context: 'Review Section 24.4 data hygiene.',
    options: [
      'Use America/New_York timezone and exchange calendars, record contract/session/feed, and never mix ETH and RTH extremes unlabelled.',
      'Use a permanent EST offset year-round regardless of summer time.',
      'Combine ETH premarket highs from one broker with RTH lows from another silently.',
      'Adjust holiday plans only after seeing the day’s outcome.',
    ],
    correctIndex: 0,
    explanation:
      'Date-aware America/New_York timing and clean feed/session labelling prevent phantom levels and calendar mismatches.',
  },
  {
    question: 'Why must 09:30–10:00 and 13:30–14:00 opening ranges be evaluated in separate samples?',
    context: 'Review Section 24.6 fair comparison rules.',
    options: [
      'Because the afternoon begins with the morning’s realized path already known and often differs in range width and point/tick distance.',
      'Because afternoon sessions have no midpoint.',
      'Because 13:30–14:00 occurs before NYSE opens.',
      'Because monetary risk does not depend on points and ticks.',
    ],
    correctIndex: 0,
    explanation:
      'Keep morning and afternoon samples separate and report distances in points and ticks before translating to monetary risk.',
  },
];
