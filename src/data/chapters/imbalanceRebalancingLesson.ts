import type { CurriculumSource } from '../curriculumReview';
import data from './imbalanceRebalancingDocument.json';

export interface ImbalanceRebalancingBlock {
  type: 'paragraph' | 'list' | 'table' | 'callout';
  text?: string;
  items?: string[];
  rows?: string[][];
}

export interface ImbalanceRebalancingSection {
  number: number;
  icon: string;
  title: string;
  blocks: ImbalanceRebalancingBlock[];
}

export const imbalanceRebalancingDocument = data as {
  h1: string;
  seoTitle: string;
  metaDescription: string;
  quickAnswer: string;
  takeaways: string[];
  sections: ImbalanceRebalancingSection[];
  faqs: { question: string; answer: string }[];
};

export const imbalanceRebalancingPath = '/learn/imbalance-and-rebalancing/';

export const imbalanceRebalancingDates = {
  published: { iso: '2026-11-29', label: '29 November 2026' },
  updated: { iso: '2026-11-29', label: '29 November 2026' },
};

export const imbalanceRebalancingSources: CurriculumSource[] = [
  {
    title: 'CME Group — Introduction to Futures & Continuous Auction Price Discovery',
    url: 'https://www.cmegroup.com/education/courses/introduction-to-futures',
    scope: 'Consulted for continuous two-way auction principles, balance vs. directional price discovery, and market facilitation; does not use ICT-specific gap labels (BISI, SIBI, CE, BPR).',
  },
  {
    title: 'CME Group — Market Profile & Value Area Conventions',
    url: 'https://www.cmegroup.com/education/articles-and-reports',
    scope: 'Reference for Value Area rotation, thin-volume single prints, and fair-value migration concepts contrasted with three-candle OHLC imbalances.',
  },
  {
    title: 'ICT Gap & Imbalance Study Taxonomy (BISI, SIBI, Consequent Encroachment & BPR)',
    url: 'https://learnsmc.xyz/learn/fair-value-gaps-fvg-and-consequent-encroachment/',
    scope: 'Internal curriculum reference documenting three-candle wick measurements, 50% CE midpoints, opposing BPR overlaps, and IFVG invalidation boundaries.',
  },
];
