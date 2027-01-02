import type { JournalEntry } from '../../types';

export type JournalAccountType = 'live' | 'prop50k' | 'backtest';
export type JournalSource = 'manual' | 'backtest_sync' | 'delivery_prefill' | 'csv_import';
export type JournalPlaybook =
  | '2022 Model'
  | 'Silver Bullet'
  | 'Breaker & Unicorn'
  | 'Judas & MMXM'
  | 'OSOK & Expansion'
  | 'Prop Risk & Log'
  | (string & {});

export type JournalKillzone =
  | 'Asia'
  | 'London'
  | 'NY AM'
  | 'NY Silver Bullet AM'
  | 'NY Lunch'
  | 'NY PM'
  | 'NY Silver Bullet PM'
  | 'Outside KZ';

export type JournalSetupQuality = 'A+' | 'B' | 'C';
export type JournalMistakeTag =
  | 'None'
  | 'Early Entry'
  | 'Chased'
  | 'Moved SL'
  | 'Overtraded'
  | 'FOMO'
  | 'Revenge'
  | 'Rule Break: Unchecked';

export interface JournalTrade extends JournalEntry {
  accountType?: JournalAccountType;
  source?: JournalSource;
  sourceRefId?: string;
  playbook?: JournalPlaybook;
  killzone?: JournalKillzone;
  htfBiasDir?: 'Bullish' | 'Bearish' | 'Neutral';
  dol?: string;
  weeklyProfile?: string;
  oteLevel?: string;
  maeR?: number;
  mfeR?: number;
  entryEpoch?: number;
  setupQuality?: JournalSetupQuality;
  mistakeTag?: JournalMistakeTag;
  screenshotIds?: string[];
}

export interface JournalV2Envelope {
  version: 2;
  updatedAt: string;
  migratedFromV1?: boolean;
  entries: JournalTrade[];
}

export interface DeliverySuitePlan {
  version: 1;
  updatedAt: string;
  sessionDate: string;
  htfBias: 'Bullish' | 'Bearish' | 'Neutral';
  dol: string;
  weeklyProfile: string;
  newsRisk: string;
  oteLevel: string;
  killzone: JournalKillzone;
  pdZone?: string;
}

export function formatTradeCount(count: number): string {
  return `${count} ${count === 1 ? 'trade' : 'trades'}`;
}
