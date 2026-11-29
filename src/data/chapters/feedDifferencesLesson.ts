import type { CurriculumSource } from '../curriculumReview';
import data from './feedDifferencesDocument.json';

export interface FeedDifferencesBlock {
  type: 'paragraph' | 'list' | 'table' | 'callout';
  text?: string;
  items?: string[];
  rows?: string[][];
}

export interface FeedDifferencesSection {
  number: number;
  icon: string;
  title: string;
  blocks: FeedDifferencesBlock[];
}

export const feedDifferencesDocument = data as {
  h1: string;
  seoTitle: string;
  metaDescription: string;
  quickAnswer: string;
  takeaways: string[];
  sections: FeedDifferencesSection[];
  faqs: { question: string; answer: string }[];
};

export const feedDifferencesPath = '/learn/forex-futures-cfd-chart-differences/';

export const feedDifferencesDates = {
  published: { iso: '2026-11-29', label: '29 November 2026' },
  updated: { iso: '2026-11-29', label: '29 November 2026' },
};

export const feedDifferencesSources: CurriculumSource[] = [
  {
    title: 'CME Group — Micro E-mini Nasdaq-100 & Futures Specifications',
    url: 'https://www.cmegroup.com/markets/equities/nasdaq/micro-e-mini-nasdaq-100.contractSpecs.html',
    scope: 'Reference for centralized exchange specifications, tick sizes, and quarterly contract cycles.',
  },
  {
    title: 'TradingView — Continuous Futures Contracts (1! & Back-Adjustment)',
    url: 'https://www.tradingview.com/support/solutions/43000682590-what-are-continuous-futures-and-how-are-they-constructed/',
    scope: 'Reference for continuous 1! chart stitching and back-adjustment behavior.',
  },
];
