import type { CurriculumSource } from '../curriculumReview';
import data from './nyLunchAfternoonDocument.json';

export interface NyLunchAfternoonBlock {
  type: 'paragraph' | 'list' | 'table' | 'callout';
  text?: string;
  items?: string[];
  rows?: string[][];
}

export interface NyLunchAfternoonSection {
  number: number;
  omitNumber?: boolean;
  anchorId?: string;
  icon: string;
  title: string;
  blocks: NyLunchAfternoonBlock[];
}

export const nyLunchAfternoonDocument = data as {
  h1: string;
  seoTitle: string;
  metaDescription: string;
  quickAnswer: string;
  takeaways: string[];
  sections: NyLunchAfternoonSection[];
  faqs: { question: string; answer: string }[];
};

export const nyLunchAfternoonPath = '/learn/ict-lunch-afternoon-session-models/';

export const nyLunchAfternoonDates = {
  published: { iso: '2026-11-30', label: '30 November 2026' },
  updated: { iso: '2026-11-30', label: '30 November 2026' },
};

export const nyLunchAfternoonSources: CurriculumSource[] = [
  {
    title: 'NYSE — Holidays and Trading Hours',
    url: 'https://www.nyse.com/trade/hours-calendars',
    scope: 'Primary reference for standard 09:30–16:00 ET U.S. equity core trading hours, early-close schedules (13:00 ET), and exchange holiday calendars.',
  },
  {
    title: 'NYSE — Closing Auctions (15:50 ET MOC/LOC Cutoff)',
    url: 'https://www.nyse.com/markets/nyse/trading-info',
    scope: 'Exchange documentation detailing NYSE Closing Auction rules, the 15:50 ET MOC/LOC order entry cutoff, and closing imbalance publication.',
  },
  {
    title: 'CME Group — E-mini & Micro E-mini Equity Index Futures Hours',
    url: 'https://www.cmegroup.com/markets/equities/nasdaq/micro-e-mini-nasdaq-100.contractSpecs.html',
    scope: 'Confirms CME Globex trading hours (18:00–17:00 ET with a daily 17:00–18:00 ET break), establishing why futures continue trading after the 16:00 ET cash equity close.',
  },
  {
    title: 'NIST — Daylight Saving Time Rules',
    url: 'https://www.nist.gov/pml/time-and-frequency-division/popular-links/daylight-saving-time-dst',
    scope: 'Reference for U.S. EST/EDT seasonal transitions so all session boundaries stay anchored to America/New_York local time.',
  },
  {
    title: 'LearnSMC — Chapter 40 Synthesis (ICT Lunch, Afternoon Macros & Tape Reading)',
    url: 'https://learnsmc.xyz/learn/ict-lunch-afternoon-session-models/',
    scope: 'Synthesizes retained M25 post-10:00 swing and 13:30–14:00 opening-range studies with M26 midday balance, AM-objective verification, and intraday expiry rules.',
  },
];
