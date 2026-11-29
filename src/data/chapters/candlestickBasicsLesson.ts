import type { CurriculumSource } from '../curriculumReview';
import data from './candlestickBasicsDocument.json';

export interface CandlestickBasicsBlock {
  type: 'paragraph' | 'list' | 'table' | 'callout';
  text?: string;
  items?: string[];
  rows?: string[][];
}

export interface CandlestickBasicsSection {
  number: number;
  icon: string;
  title: string;
  blocks: CandlestickBasicsBlock[];
}

export const candlestickBasicsDocument = data as {
  h1: string;
  seoTitle: string;
  metaDescription: string;
  quickAnswer: string;
  takeaways: string[];
  sections: CandlestickBasicsSection[];
  faqs: { question: string; answer: string }[];
};

export const candlestickBasicsPath = '/learn/candlestick-basics-for-smc/';

export const candlestickBasicsDates = {
  published: { iso: '2026-11-29', label: '29 November 2026' },
  updated: { iso: '2026-11-29', label: '29 November 2026' },
};

export const candlestickBasicsSources: CurriculumSource[] = [
  {
    title: 'CME Group — Understanding Candlestick Charts & OHLC',
    url: 'https://www.cmegroup.com/education/courses/technical-analysis/understanding-candlestick-charts.html',
    scope: 'Reference for OHLC construction and timeframe aggregation.',
  },
];
