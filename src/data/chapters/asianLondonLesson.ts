import type { CurriculumSource } from '../curriculumReview';
import type { ChapterQuizQuestion } from './chapterQuizzes';
import data from './asianLondonDocument.json';

export interface AsianLondonBlock {
  type: 'paragraph' | 'list' | 'table' | 'callout';
  text?: string;
  items?: string[];
  rows?: string[][];
}

export interface AsianLondonSection {
  number: number;
  icon: string;
  title: string;
  blocks: AsianLondonBlock[];
}

export const asianLondonDocument = data as {
  h1: string;
  seoTitle: string;
  metaDescription: string;
  quickAnswer: string;
  takeaways: string[];
  sections: AsianLondonSection[];
  faqs: { question: string; answer: string }[];
};

export const asianLondonPath = '/learn/asian-range-london-open/';

export const asianLondonDates = {
  published: { iso: '2026-11-30', label: '30 November 2026' },
  updated: { iso: '2026-11-30', label: '30 November 2026' },
};

export const asianLondonSources: CurriculumSource[] = [
  {
    title: 'ICT Core Content Month 8 & Month 9 — Asian Range, CBDR & London Open Killzone',
    url: 'https://www.youtube.com/@InnerCircleTrader',
    scope:
      'Primary curriculum series introducing the 20:00–00:00 ET Asian Range, 14:00–20:00 ET Central Bank Dealers Range (CBDR), 20–30 pip consolidation filter, 02:00–05:00 ET London Open Judas Swing, and linear box-multiple projections. All prices, simulators, and 3D scenes in this chapter are synthetic LearnSMC examples.',
  },
  {
    title: 'ICT 2022 Mentorship — Episode 20 (London Session Example & Date-Aware New York Clock)',
    url: 'https://www.youtube.com/watch?v=yFpHbBnsK_c&t=1220s',
    scope:
      'Reference for observing 02:00–05:00 America/New_York London Open price action with date-aware DST handling, liquidity sweeps, and MSS confirmation rather than fixed UTC offsets.',
  },
  {
    title: 'SEC Investor.gov — Types of Orders (Market, Limit & Stop-Order Slippage Risk)',
    url: 'https://www.investor.gov/introduction-investing/investing-basics/how-stock-markets-work/types-orders',
    scope:
      'Primary regulatory reference explaining how triggered stop orders execute as market orders and can fill away from the trigger price during rapid session-open sweeps.',
  },
  {
    title: 'CFTC — Retail Forex & Futures Trading Risk Advisories',
    url: 'https://www.cftc.gov/LearnAndProtect/AdvisoriesAndArticles/index.htm',
    scope:
      'Regulatory risk advisory highlighting leveraged FX and futures loss exposure and explaining why time-of-day heuristics carry no assured future outcome.',
  },
];

export const asianLondonQuizzes: Omit<ChapterQuizQuestion, 'id'>[] = [
  {
    question: 'Which New York time windows correspond to CBDR, the classic Asian Range, and The Flout composite?',
    context: 'Compare the three pre-London consolidation windows using America/New_York local time.',
    options: [
      'CBDR is 14:00–20:00 ET, the classic Asian Range is 20:00–00:00 ET (with 20:00–02:00 ET as an alternate convention), and The Flout spans 14:00–00:00 ET.',
      'CBDR is 02:00–05:00 ET, the Asian Range is 09:30–12:00 ET, and The Flout is 12:00–13:30 ET.',
      'All three windows always measure the exact same 00:00–05:00 ET London session bars.',
      'CBDR measures only the first 15 minutes after 08:30 ET economic news releases.',
    ],
    correctIndex: 0,
    explanation:
      'CBDR covers 14:00–20:00 ET, the classic Asian Range runs 20:00–00:00 ET (or 20:00–02:00 ET under the extended convention), and The Flout merges 14:00–00:00 ET as a composite baseline.',
  },
  {
    question: 'Why does an oversized (>40 pip) EUR/USD Asian Range reduce the reliability of a London Open Judas Swing reversal?',
    context: 'Evaluate remaining Average Daily Range (ADR) capacity when overnight volatility is already expanded.',
    options: [
      'The pair has already consumed a large share of its daily ATR overnight, so London Open sweeps fail frequently and favor sideways chop or continuation.',
      'Because FX brokers close EUR/USD liquidity completely whenever the Asian Range exceeds 40 pips.',
      'Because any range above 40 pips automatically flips the 02:00–05:00 ET London Killzone into a New York Lunch session.',
      'Because >40 pip ranges ensure an immediate +4.0x expansion move in the opposite direction.',
    ],
    correctIndex: 0,
    explanation:
      'Compact 20–30 pip Asian boxes preserve daily ATR for London/NY expansion; >40 pip boxes consume daily range early and raise Judas failure risk.',
  },
  {
    question: 'What separates a confirmed London Open Judas Swing from blindly fading the first touch of the Asian High or Low?',
    context: 'Check the structural confirmation sequence inside the 02:00–05:00 ET Killzone.',
    options: [
      'Waiting for price to sweep the Asian boundary, snap back, and print a lower-timeframe (1m/5m) Market Structure Shift (MSS) with displacement and an FVG.',
      'Placing a blind market order the exact second price moves 1 pip beyond the Asian High or Low.',
      'Assuming every breakout outside the Asian Range between 02:00 and 05:00 ET will automatically reverse by 05:00 ET.',
      'Ignoring 5m candle closes and entering solely because the CBDR was under 30 pips.',
    ],
    correctIndex: 0,
    explanation:
      'Blindly fading a breakout gets run over on true trend days; a valid Judas Swing requires observable rejection via a 1m/5m MSS and displacement FVG.',
  },
  {
    question: 'Mathematically, what is ICT’s "Standard Deviation" projection from an Asian Range of 1.0840–1.0865 (height = 0.0025)?',
    context: 'Compare ICT box-multiple arithmetic with statistical Gaussian standard deviation (σ).',
    options: [
      'Linear range multiplication (Edge ± k × Height), placing +1.0x at 1.0890 and -1.0x at 1.0815—not statistical Gaussian σ.',
      'A 20-period Bollinger Band variance calculation computed on 1-minute tick returns.',
      'A fixed 100-pip offset added above and below Midnight Open regardless of Asian box width.',
      'A statistical proof that 68.2% of London sessions terminate exactly at 1.0890.',
    ],
    correctIndex: 0,
    explanation:
      'ICT SD levels scale the fixed box height (0.0025) linearly from Range High (1.0865 + 0.0025 = 1.0890) and Range Low (1.0840 - 0.0025 = 1.0815); they are geometric box multiples, not Gaussian σ.',
  },
  {
    question: 'Between 02:15 and 03:15 ET, EUR/USD breaks above an oversized 48-pip Asian High with consecutive full-bodied 5m closes holding above the edge and zero opposing MSS. How should an analyst classify this move?',
    context: 'Distinguish a Judas Swing trap from true breakout acceptance.',
    options: [
      'True London Breakout acceptance—do not fade the move without a confirmed opposing MSS.',
      'An automatic bearish Judas Swing that must return to the Asian Low before 05:00 ET.',
      'A Flout inversion that requires doubling short size at the +1.0x projection.',
      'An invalid chart feed because London Open cannot trend beyond an Asian High.',
    ],
    correctIndex: 0,
    explanation:
      'Consecutive body closes holding beyond the range with no opposing MSS—especially after an oversized >40 pip box—indicate breakout acceptance rather than a Judas Swing reversal.',
  },
];
