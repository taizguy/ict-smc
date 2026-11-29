import type { CurriculumSource } from '../curriculumReview';
import data from './inverseFvgDocument.json';

export interface InverseFvgBlock {
  type: 'paragraph' | 'list' | 'table' | 'callout';
  text?: string;
  items?: string[];
  rows?: string[][];
}

export interface InverseFvgSection {
  number: number;
  icon: string;
  title: string;
  blocks: InverseFvgBlock[];
}

export const inverseFvgDocument = data as {
  h1: string;
  seoTitle: string;
  metaDescription: string;
  quickAnswer: string;
  takeaways: string[];
  sections: InverseFvgSection[];
  faqs: { question: string; answer: string }[];
};

export const inverseFvgPath = '/learn/inverse-fair-value-gaps-ifvg-role-reversal-imbalances/';

export const inverseFvgDates = {
  published: { iso: '2026-10-19', label: '19 October 2026' },
  updated: { iso: '2026-11-29', label: '29 November 2026' },
};

export const inverseFvgSources: CurriculumSource[] = [
  {
    title: 'LearnSMC Curriculum Baseline — Chapter 14: Inverse Fair Value Gaps (IFVG)',
    url: 'https://learnsmc.xyz/learn/inverse-fair-value-gaps-ifvg-role-reversal-imbalances/',
    scope: 'Core three-candle boundary preservation, close-through confirmation, four-stage lifecycle, and stop-vs-invalidation separation.',
  },
  {
    title: 'LearnSMC Chapter 28 Google & YouTube Research Synthesis (2026-11-29)',
    url: 'https://learnsmc.xyz/learn/fair-value-gaps-fvg-and-consequent-encroachment/',
    scope: 'Benchmarking beginner-to-advanced IFVG mechanics, bullish/bearish role reversal, liquidity sweep + MSS + Killzone confluence, and PD array comparison.',
  },
];
