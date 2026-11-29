import type { CurriculumSource } from '../curriculumReview';
import data from './orderMatchingDocument.json';

export interface OrderMatchingBlock {
  type: 'paragraph' | 'list' | 'table' | 'callout';
  text?: string;
  items?: string[];
  rows?: string[][];
}

export interface OrderMatchingSection {
  number: number;
  icon: string;
  title: string;
  blocks: OrderMatchingBlock[];
}

export const orderMatchingDocument = data as {
  h1: string;
  seoTitle: string;
  metaDescription: string;
  quickAnswer: string;
  takeaways: string[];
  sections: OrderMatchingSection[];
  faqs: { question: string; answer: string }[];
};

export const orderMatchingPath = '/learn/how-an-exchange-matches-orders/';

export const orderMatchingDates = {
  published: { iso: '2026-10-19', label: '19 October 2026' },
  updated: { iso: '2026-11-29', label: '29 November 2026' },
};

export const orderMatchingSources: CurriculumSource[] = [
  {
    title: 'CME Group — How Agricultural Markets Operate (FIFO & Pro-Rata Allocation)',
    url: 'https://www.cmegroup.com/education/articles-and-reports/overview-what-makes-ags-markets-work',
    scope: 'Consulted for exchange matching conventions, FIFO vs. pro-rata allocation, and venue-specific queue rules.',
  },
  {
    title: 'CME Group — Matching Algorithm Overview',
    url: 'https://www.cmegroup.com/confluence/display/EPICSANDBOX/Matching+Algorithms',
    scope: 'Reference for price-time priority, pro-rata, and hybrid Lead Market Maker (LMM) matching models.',
  },
];
