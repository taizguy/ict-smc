import type { CurriculumSource } from '../curriculumReview';
import data from './tradingSessionsDocument.json';

export interface TradingSessionsBlock {
  type: 'paragraph' | 'list' | 'table' | 'callout';
  text?: string;
  items?: string[];
  rows?: string[][];
}

export interface TradingSessionsSection {
  number: number;
  icon: string;
  title: string;
  blocks: TradingSessionsBlock[];
}

export const tradingSessionsDocument = data as {
  h1: string;
  seoTitle: string;
  metaDescription: string;
  quickAnswer: string;
  takeaways: string[];
  sections: TradingSessionsSection[];
  faqs: { question: string; answer: string }[];
};

export const tradingSessionsPath = '/learn/time-and-session-liquidity-the-global-clock/';

export const tradingSessionsDates = {
  published: { iso: '2026-10-19', label: '19 October 2026' },
  updated: { iso: '2026-11-30', label: '30 November 2026' },
};

export const tradingSessionsSources: CurriculumSource[] = [
  {
    title: 'CME Group — Equity Index Globex Trading Hours & Maintenance Break',
    url: 'https://www.cmegroup.com/markets/equities/nasdaq/e-mini-nasdaq-100.contractSpecs.html',
    scope: 'Consulted for CME Globex electronic trading hours (18:00–17:00 ET Sun–Fri) and the daily 17:00–18:00 ET maintenance window.',
  },
  {
    title: 'NYSE — Trading Hours & Holiday Calendar',
    url: 'https://www.nyse.com/trade/hours-calendars',
    scope: 'Primary reference for U.S. equity Regular Trading Hours (09:30–16:00 ET) and exchange holiday schedules.',
  },
  {
    title: 'IANA Time Zone Database & NIST — America/New_York vs. Europe/London DST Transitions',
    url: 'https://www.nist.gov/pml/time-and-frequency-division/popular-links/daylight-saving-time-dst',
    scope: 'Reference for EST (UTC-5) vs. EDT (UTC-4) rules, UK GMT/BST transitions, and spring/autumn mismatch weeks.',
  },
  {
    title: 'LearnSMC Curriculum — Legacy Chapter 19 Session & Macro Study Notes',
    url: 'https://learnsmc.xyz/learn/time-and-session-liquidity-the-global-clock/',
    scope: 'Preserves all eleven baseline 19.1–19.4 paragraphs distinguishing ICT study windows, 20-minute macro references, and Forex vs. Index calendars.',
  },
];
