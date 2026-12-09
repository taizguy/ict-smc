import type { CurriculumSource } from '../curriculumReview';
import type { ChapterQuizQuestion } from './chapterQuizzes';
import data from './cryptoBtcApplicationDocument.json';

export interface CryptoBtcApplicationBlock {
  type: 'paragraph' | 'list' | 'table' | 'callout' | 'definition' | 'formula';
  text?: string;
  tone?: 'key' | 'level' | 'confirm' | 'warn';
  items?: string[];
  rows?: string[][];
  name?: string;
  kind?: 'definition' | 'formula' | 'heuristic';
}

export interface CryptoBtcApplicationSection {
  number: number;
  icon: string;
  title: string;
  blocks: CryptoBtcApplicationBlock[];
}

export const cryptoBtcApplicationDocument = data as {
  h1: string;
  seoTitle: string;
  metaDescription: string;
  quickAnswer: string;
  takeaways: string[];
  sections: CryptoBtcApplicationSection[];
  faqs: { question: string; answer: string }[];
};

export const cryptoBtcApplicationPath = '/learn/crypto-btc-application/';

export const cryptoBtcApplicationDates = {
  published: { iso: '2026-12-09', label: '9 December 2026' },
  updated: { iso: '2026-12-09', label: '9 December 2026' },
};

export const cryptoBtcApplicationSources: CurriculumSource[] = [
  {
    title: 'LearnSMC Chapter 96 — Crypto: Applying These Ideas to Bitcoin',
    url: 'https://learnsmc.xyz/learn/crypto-btc-application/',
    scope:
      'Covers adapting SMC/ICT to 24/7 BTC markets, London and NY equity/ETF volume windows, spot vs perpetual funding/OI feeds, CME gap evolution, and dollar-risk BTC sizing.',
  },
  {
    title: 'LearnSMC Chapter 8 — Chart Setup: New York Time, Sessions and Data Feeds',
    url: 'https://learnsmc.xyz/learn/chart-setup-new-york-time/',
    scope:
      'Explains feed consistency, candle reset timestamps, and timezone alignment.',
  },
  {
    title: 'LearnSMC Chapter 80 — Risk Management: Sizing & Drawdown Limits',
    url: 'https://learnsmc.xyz/learn/risk-management-basics/',
    scope:
      'Details position sizing from dollar risk and invalidation distance.',
  },
];

export const cryptoBtcApplicationQuizzes: Omit<ChapterQuizQuestion, 'id'>[] = [
  {
    question: 'On a $10,000 account risking 1% ($100) with a BTC entry at $91,000 and structural stop at $89,500 ($1,500 distance), what BTC quantity keeps risk at $100?',
    context: 'Review the Bitcoin Dollar-Risk Position Sizing formula in Section 5.',
    options: [
      '0.0667 BTC ($100 ÷ $1,500).',
      '1.0000 BTC ($91,000 notional).',
      '0.6670 BTC ($60,697 notional).',
      '0.0067 BTC ($10 risk).',
    ],
    correctIndex: 0,
    explanation: 'BTC quantity equals dollar risk ($100) divided by price stop distance ($1,500), giving 0.0667 BTC before taker fees.',
  },
  {
    question: 'Which intraday window typically brings the deepest institutional volume overlap to Bitcoin?',
    context: 'Check Section 2 on 24/7 BTC session liquidity cycles.',
    options: [
      'The US Equity & Spot ETF window (09:30–11:30 America/New_York) alongside US 08:30 macro releases.',
      'Saturday afternoon between 14:00 and 16:00 UTC.',
      'Sunday midnight immediately before Asian banks open.',
      'Volume is perfectly uniform across every hour of the week.',
    ],
    correctIndex: 0,
    explanation: 'Institutional US equity and ETF order flows concentrate during the New York morning overlap, whereas weekends carry thinner depth.',
  },
  {
    question: 'Why can a perpetual futures chart print a slightly deeper wick than a spot Bitcoin chart during rapid volatility?',
    context: 'Review Section 3 on spot vs. perpetual futures feeds.',
    options: [
      'Forced margin liquidations on leveraged perpetual contracts temporarily push perp order books past spot prices.',
      'Spot exchanges freeze trading during New York hours.',
      'Perpetual futures automatically double every candle wick.',
      'Bitcoin spot prices cannot move on weekends.',
    ],
    correctIndex: 0,
    explanation: 'Cascading perp liquidations can overshoot spot extremes briefly before funding and arbitrage pull prices back in line.',
  },
  {
    question: 'What is the most accurate statement about CME Bitcoin futures gaps today?',
    context: 'Check Section 4 on the evolution of CME gaps.',
    options: [
      'CME’s move toward continuous 24/7 trading reduces regular weekend gaps to brief maintenance windows, and gaps never guaranteed a fill.',
      'Every historical CME gap is mathematically required to fill within 48 hours.',
      'CME gaps only appear on Ethereum spot charts.',
      'CME gaps force Bitcoin to reverse at 17:00 NY daily.',
    ],
    correctIndex: 0,
    explanation: 'Continuous CME trading shrinks regular weekend discontinuities, and historical gaps were strictly price references rather than guaranteed fills.',
  },
  {
    question: 'If you keep your BTC notional size fixed at 0.0667 BTC with a $1,500 stop, does changing margin leverage from 5x to 20x change your dollar stop-loss risk?',
    context: 'Review Section 6 on margin leverage vs. dollar risk.',
    options: [
      'No—stop-loss dollar risk equals BTC quantity × stop distance ($100), while the leverage slider only alters posted margin collateral.',
      'Yes—20x multiplies your stop-loss by 4× even at the same BTC quantity.',
      'Yes—higher leverage eliminates exchange taker fees.',
      'No—because leverage sliders disable stop orders.',
    ],
    correctIndex: 0,
    explanation: 'Dollar risk is determined by position size and stop distance; leverage only controls required margin (though very high leverage risks early liquidation if stops fail).',
  },
];
