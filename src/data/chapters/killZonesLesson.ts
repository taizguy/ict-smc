import type { CurriculumSource } from '../curriculumReview';
import type { ChapterQuizQuestion } from './chapterQuizzes';
import data from './killZonesDocument.json';

export interface KillZonesBlock {
  type: 'paragraph' | 'list' | 'table' | 'callout';
  text?: string;
  items?: string[];
  rows?: string[][];
}

export interface KillZonesSection {
  number: number;
  icon: string;
  title: string;
  blocks: KillZonesBlock[];
}

export const killZonesDocument = data as {
  h1: string;
  seoTitle: string;
  metaDescription: string;
  quickAnswer: string;
  takeaways: string[];
  sections: KillZonesSection[];
  faqs: { question: string; answer: string }[];
};

export const killZonesPath = '/learn/kill-zones-explained/';

export const killZonesDates = {
  published: { iso: '2026-11-30', label: '30 November 2026' },
  updated: { iso: '2026-11-30', label: '30 November 2026' },
};

export const killZonesSources: CurriculumSource[] = [
  {
    title: 'CME Group — Equity Index & FX Globex Trading Hours and Maintenance Calendar',
    url: 'https://www.cmegroup.com/trading-hours.html',
    scope:
      'Primary exchange schedule reference for electronic index futures (NQ/ES), 17:00–18:00 ET daily maintenance breaks, and date-aware U.S. Central/Eastern session alignment.',
  },
  {
    title: 'NYSE — Core Trading Session & Holiday Calendar (09:30–16:00 ET)',
    url: 'https://www.nyse.com/markets/hours-calendars',
    scope:
      'Primary equity market calendar grounding the 09:30 ET U.S. cash open, midday lunch lull context, and 16:00 ET equity close.',
  },
  {
    title: 'ICT 2022 Mentorship — Session Windows, Silver Bullet & Time/Price Context',
    url: 'https://learnsmc.xyz/learn/time-and-session-liquidity-the-global-clock/',
    scope:
      'Internal LearnSMC curriculum synthesis distinguishing Forex (07:00–10:00 ET) from Index Futures (08:30–11:00 ET) and framing Kill Zones as probabilistic observation filters.',
  },
  {
    title: 'CFTC — Retail Forex & Futures Trading Risk Advisories',
    url: 'https://www.cftc.gov/LearnAndProtect/AdvisoriesAndArticles/index.htm',
    scope:
      'Regulatory risk framework clarifying why leveraged spot FX and futures carry substantial risk of loss and why session timing filters never ensure future trading outcomes.',
  },
];

export const killZonesQuizzes: Omit<ChapterQuizQuestion, 'id'>[] = [
  {
    question: 'Which set of America/New_York time ranges accurately lists the four primary ICT Kill Zones?',
    context: 'Check Asia, London Open, New York AM (Forex vs. Indices), and London Close.',
    options: [
      'Asia 20:00–00:00, London 02:00–05:00, NY AM 07:00–10:00 (FX) / 08:30–11:00 (Indices), and London Close 10:00–12:00 ET.',
      'Asia 16:00–19:00, London 00:00–02:00, NY AM 12:00–15:00, and London Close 15:00–17:00 ET.',
      'Asia 22:00–04:00, London 05:00–09:00, NY AM 11:00–14:00, and London Close 16:00–18:00 ET.',
      'Asia 18:00–20:00, London 01:00–03:00, NY AM 09:30–16:00, and London Close 13:00–15:00 ET.',
    ],
    correctIndex: 0,
    explanation:
      'In America/New_York time, Asia spans 20:00–00:00, London Open spans 02:00–05:00, NY AM spans 07:00–10:00 (FX) or 08:30–11:00 (Indices), and London Close spans 10:00–12:00 ET.',
  },
  {
    question: 'Which three exact 1-hour windows define the ICT Silver Bullet model in New York time?',
    context: 'Distinguish the strict 60-minute Silver Bullet windows from broader 2–4 hour Kill Zones.',
    options: [
      '03:00–04:00 ET (London), 10:00–11:00 ET (NY AM), and 14:00–15:00 ET (NY PM).',
      '02:00–03:00 ET (London), 08:30–09:30 ET (NY AM), and 12:00–13:00 ET (NY Lunch).',
      '04:00–05:00 ET (London), 09:00–10:00 ET (NY AM), and 15:00–16:00 ET (NY Close).',
      '20:00–21:00 ET (Asia), 01:00–02:00 ET (Pre-London), and 11:00–12:00 ET (Noon).',
    ],
    correctIndex: 0,
    explanation:
      'The three 1-hour ICT Silver Bullet windows are 03:00–04:00 ET (London), 10:00–11:00 ET (NY AM), and 14:00–15:00 ET (NY PM).',
  },
  {
    question: 'How does typical NQ/ES index futures focus differ from EUR/USD Forex focus during morning Kill Zones?',
    context: 'Think about banking desk opens versus U.S. macro releases and the NYSE cash equity bell.',
    options: [
      'EUR/USD peaks early in London (02:00–05:00 ET) and early NY overlap (07:00–10:00 ET), whereas NQ/ES center on 08:30 macro releases, the 09:30 ET NYSE cash open, and 10:00–11:00 ET.',
      'NQ/ES experience their highest daily equity volume at 02:30 ET during Frankfurt open while EUR/USD sits dormant until 13:30 ET.',
      'Both Forex and Index Futures share identical volume peaks between 12:00 and 13:30 ET NY Lunch.',
      'Index futures ignore the 09:30 ET NYSE bell and trade exclusively during the 20:00–00:00 ET Asian session.',
    ],
    correctIndex: 0,
    explanation:
      'Spot FX majors ignite at London Open (02:00–05:00 ET) and NY FX Overlap (07:00–10:00 ET), while NQ and ES futures wait for 08:30 ET U.S. data and the 09:30 ET NYSE cash open.',
  },
  {
    question: 'Why should TradingView be set to America/New_York rather than a fixed UTC-5 or Pakistan PKT offset?',
    context: 'Consider Daylight Saving Time (DST) transitions in the U.S., U.K., and non-DST regions like Pakistan.',
    options: [
      'America/New_York updates EST/EDT shifts automatically by date, preventing your Kill Zone boxes from drifting by 1 hour—and avoiding confusion during the 1–3 week UK/US DST gap.',
      'America/New_York freezes global exchange clocks so London and Pakistan never change relative offsets.',
      'Fixed UTC offsets automatically pause trading during 12:00–13:30 ET NY Lunch chop.',
      'Pakistan Standard Time (PKT) observes Daylight Saving Time twice a year on the same Sunday as New York.',
    ],
    correctIndex: 0,
    explanation:
      'Using America/New_York handles U.S. EST (UTC-5) and EDT (UTC-4) transitions automatically; Pakistan (PKT UTC+5) has no DST, so NY-to-PKT shifts between +9h and +10h.',
  },
  {
    question: 'Why should a trader avoid treating a Kill Zone clock timestamp (such as 03:00 ET or 10:00 ET) as a standalone entry signal?',
    context: 'Separate timing filters from structural validation and risk management.',
    options: [
      'A Kill Zone only marks a probabilistic window of elevated volume and liquidity; you still need a sweep, structure shift (MSS), and valid PD array—and setups can still fail.',
      'Because entering during a Kill Zone always triggers automatic broker rollover widening.',
      'Because Fair Value Gaps only form outside Kill Zones during midday consolidation.',
      'Because Kill Zones legally restrict retail orders from filling at market prices.',
    ],
    correctIndex: 0,
    explanation:
      'Kill Zones are timing filters, not standalone triggers or assured outcomes. Structural confirmation and clear invalidation remain essential, and losing trades still occur inside peak hours.',
  },
];
