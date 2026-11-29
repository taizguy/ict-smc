import type { CurriculumSource } from '../curriculumReview';
import data from './volumeImbalanceDocument.json';

export interface VolumeImbalanceBlock {
  type: 'paragraph' | 'list' | 'table' | 'callout';
  text?: string;
  items?: string[];
  rows?: string[][];
}

export interface VolumeImbalanceSection {
  number: number;
  icon: string;
  title: string;
  blocks: VolumeImbalanceBlock[];
}

export const volumeImbalanceDocument = data as {
  h1: string;
  seoTitle: string;
  metaDescription: string;
  quickAnswer: string;
  takeaways: string[];
  sections: VolumeImbalanceSection[];
  faqs: { question: string; answer: string }[];
};

export const volumeImbalancePath = '/learn/volume-imbalance-liquidity-void/';

export const volumeImbalanceDates = {
  published: { iso: '2026-11-29', label: '29 November 2026' },
  updated: { iso: '2026-11-29', label: '29 November 2026' },
};

export const volumeImbalanceSources: CurriculumSource[] = [
  {
    title: 'CME Group — Equity Index Futures Trading Hours & Globex Schedule',
    url: 'https://www.cmegroup.com/markets/equities/nasdaq/e-mini-nasdaq-100.contractSpecs.html',
    scope:
      'Reference for CME Globex Sunday-to-Friday Electronic Trading Hours (ETH), daily maintenance break, and Regular Trading Hours (RTH) conventions underlying NWOG and NDOG comparisons. Verify active contract calendars before marking historical gaps.',
  },
  {
    title: 'CME Group — Matching Engine & Order Book Mechanics',
    url: 'https://www.cmegroup.com/education/articles-and-reports/overview-what-makes-ags-markets-work',
    scope:
      'Clarifies why OHLC candlestick body gaps and wicks do not disclose resting limit-order queue depth or prove institutional sponsorship.',
  },
  {
    title: 'Investor.gov (SEC) — Stop & Limit Order Execution Mechanics',
    url: 'https://www.investor.gov/introduction-investing/investing-basics/how-stock-markets-work/types-orders',
    scope:
      'Regulatory explanation of why stop orders convert to market orders with potential slippage across price gaps, whereas limit orders control price at the risk of non-execution.',
  },
];
