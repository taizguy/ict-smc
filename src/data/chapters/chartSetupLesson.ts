import type { CurriculumSource } from '../curriculumReview';
import data from './chartSetupDocument.json';

export interface ChartSetupBlock {
  type: 'paragraph' | 'list' | 'table' | 'callout';
  text?: string;
  items?: string[];
  rows?: string[][];
}

export interface ChartSetupSection {
  number: number;
  icon: string;
  title: string;
  blocks: ChartSetupBlock[];
}

export const chartSetupDocument = data as {
  h1: string;
  seoTitle: string;
  metaDescription: string;
  quickAnswer: string;
  takeaways: string[];
  sections: ChartSetupSection[];
  faqs: { question: string; answer: string }[];
};

export const chartSetupPath = '/learn/chart-setup-new-york-time/';

export const chartSetupDates = {
  published: { iso: '2026-11-29', label: '29 November 2026' },
  updated: { iso: '2026-11-29', label: '29 November 2026' },
};

export const chartSetupSources: CurriculumSource[] = [
  {
    title: 'NIST — Daylight Saving Time Rules (America/New_York)',
    url: 'https://www.nist.gov/pml/time-and-frequency-division/popular-links/daylight-saving-time-dst',
    scope: 'Primary reference for U.S. EST (UTC-5) and EDT (UTC-4) clock transitions.',
  },
  {
    title: 'NYSE — Holidays and Trading Hours',
    url: 'https://www.nyse.com/trade/hours-calendars',
    scope: 'Primary reference for 09:30–16:00 New York core equity session.',
  },
];
