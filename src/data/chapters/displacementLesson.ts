import type { CurriculumSource } from '../curriculumReview';
import data from './displacementDocument.json';

export interface DisplacementBlock {
  type: 'paragraph' | 'list' | 'table' | 'callout';
  text?: string;
  items?: string[];
  rows?: string[][];
}

export interface DisplacementSection {
  number: number;
  icon: string;
  title: string;
  blocks: DisplacementBlock[];
}

export const displacementDocument = data as {
  h1: string;
  seoTitle: string;
  metaDescription: string;
  quickAnswer: string;
  takeaways: string[];
  sections: DisplacementSection[];
  faqs: { question: string; answer: string }[];
};

export const displacementPath = '/learn/why-candles-form-and-how-displacement-arises/';

export const displacementDates = {
  published: { iso: '2026-10-19', label: '19 October 2026' },
  updated: { iso: '2026-11-29', label: '29 November 2026' },
};

export const displacementSources: CurriculumSource[] = [
  {
    title: 'ICT 2022 Mentorship — Episode 3 (Internal Liquidity & Displacement Context)',
    url: 'https://www.youtube.com/watch?v=nQfHZ2DEJ8c',
    scope: 'Consulted for displacement, FVG, and initial swing-crossing conventions.',
  },
];
