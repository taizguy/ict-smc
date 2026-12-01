import type { CurriculumSource } from '../curriculumReview';
import type { ChapterQuizQuestion } from './chapterQuizzes';
import data from './dailyBiasDocument.json';

export interface DailyBiasBlock {
  type: 'paragraph' | 'list' | 'table' | 'callout' | 'definition' | 'formula';
  text?: string;
  items?: string[];
  rows?: string[][];
  name?: string;
  kind?: 'definition' | 'formula' | 'heuristic';
}

export interface DailyBiasSection {
  number: number;
  icon: string;
  title: string;
  blocks: DailyBiasBlock[];
}

export const dailyBiasDocument = data as {
  h1: string;
  seoTitle: string;
  metaDescription: string;
  quickAnswer: string;
  takeaways: string[];
  sections: DailyBiasSection[];
  faqs: { question: string; answer: string }[];
};

export const dailyBiasPath = '/learn/daily-bias/';

export const dailyBiasDates = {
  published: { iso: '2026-12-01', label: '1 December 2026' },
  updated: { iso: '2026-12-01', label: '1 December 2026' },
};

export const dailyBiasSources: CurriculumSource[] = [
  {
    title: 'LearnSMC Draw on Liquidity & HTF Liquidity Maps',
    url: 'https://learnsmc.xyz/learn/draw-on-liquidity/',
    scope:
      'Defines Buy-Side and Sell-Side Liquidity targets, Previous Day/Week extremes, and unmitigated Daily FVG magnets used to anchor daily bias.',
  },
  {
    title: 'LearnSMC Weekly Profile & Daily Power of Three Studies',
    url: 'https://learnsmc.xyz/learn/daily-profiles-and-intraday-power-of-three-po3/',
    scope:
      'Frames Monday–Friday range development and intraday accumulation/manipulation/expansion phases without requiring every day to trend.',
  },
  {
    title: 'CME Group & NYSE Session Rollover Standards',
    url: 'https://www.cmegroup.com/trading-hours.html',
    scope:
      'Establishes why Futures Globex (18:00 ET), NYSE Cash RTH (09:30–16:00 ET), and Spot FX (17:00 ET) produce distinct Previous Day High/Low levels.',
  },
  {
    title: 'CFTC — Retail FX & Futures Risk Advisories',
    url: 'https://www.cftc.gov/LearnAndProtect/AdvisoriesAndArticles/index.htm',
    scope:
      'Confirms why conditional directional plans require pre-defined invalidation and why Neutral / Stand Aside regimes protect capital.',
  },
];

export const dailyBiasQuizzes: Omit<ChapterQuizQuestion, 'id'>[] = [
  {
    question: 'What is the most accurate description of Daily Bias in ICT/SMC trading?',
    context: 'Separate directional context from predictions and entry triggers.',
    options: [
      'A conditional directional hypothesis naming which liquidity pool or PD array is more likely next, paired with an explicit invalidation level.',
      'A certainty that today’s daily candlestick will close in one predetermined color.',
      'A standalone buy or sell market order placed at 00:00 midnight without confirmation.',
      'A rule forcing traders to pick either Bullish or Bearish even during inside-day chop.',
    ],
    correctIndex: 0,
    explanation:
      'Daily bias is a conditional roadmap anchored to a Draw on Liquidity and invalidation rule—never a guaranteed close color or standalone entry trigger.',
  },
  {
    question: 'How does a PDH sweep & rejection differ from PDH displacement & body-close acceptance?',
    context: 'Interpret reactions at Previous Day High (PDH) carefully.',
    options: [
      'A wick sweep that snaps back inside PDH with an LTF MSS favors reversal toward PDL, whereas strong body closes holding above PDH favor continuation.',
      'Both mean price must immediately reverse 100% back to the Weekly Low.',
      'Wick sweeps above PDH always mean bullish continuation regardless of close location.',
      'Body closes above PDH guarantee zero pullbacks for the rest of the week.',
    ],
    correctIndex: 0,
    explanation:
      'Sweeping an extreme and rejecting back inside points to a failed breakout/reversal, while sustained body-close acceptance outside points to continuation.',
  },
  {
    question: 'When should a trader deliberately assign a "Neutral / Stand Aside" daily bias?',
    context: 'Recognize low-clarity market regimes.',
    options: [
      'When price sits compressed inside yesterday’s range with conflicting HTF swings or immediately ahead of major scheduled releases like CPI/FOMC.',
      'Whenever Monday opens with a clean sweep of Friday’s low into a Daily FVG.',
      'Only on the first Friday of every year.',
      'Never—every session must be traded aggressively to build sample size.',
    ],
    correctIndex: 0,
    explanation:
      'Accepting Neutral / Stand Aside during inside-range chop or major pre-news compression avoids forcing low-probability setups.',
  },
  {
    question: 'In a bullish daily bias setup, how do you separate an early-session Judas sweep from true bias invalidation?',
    context: 'Review the synthetic EUR/USD PDL example.',
    options: [
      'An expected Judas sweep briefly wicks below PDL and reclaims with LTF displacement, whereas a sustained HTF body close below the deeper structural swing invalidates the bullish thesis.',
      'Any 1-pip dip below PDL automatically flips the bias bearish without waiting for candle closes.',
      'Ignore all downward moves forever as long as the Monthly chart is green.',
      'Delete your stop loss during London Open so sweeps cannot trigger.',
    ],
    correctIndex: 0,
    explanation:
      'Pre-defining both the expected raid zone and the deeper structural close that cancels the thesis prevents premature panic while capping true directional failure.',
  },
  {
    question: 'Why might Previous Day High/Low differ slightly across Spot FX, Index Futures, and Cash Equities?',
    context: 'Account for instrument-specific daily close clocks.',
    options: [
      'Spot FX brokers roll at 17:00 ET (or midnight UTC), CME Globex runs 18:00–17:00 ET, and Cash Equities define RTH as 09:30–16:00 ET.',
      'Every global market shares one exact 15:00 GMT closing bell.',
      'Index futures delete overnight highs and lows every morning at 08:00 ET.',
      'TradingView generates random daily highs depending on theme color.',
    ],
    correctIndex: 0,
    explanation:
      'Session rollover and RTH boundaries vary by asset class and broker feed; always standardize and document the exact feed used.',
  },
];
