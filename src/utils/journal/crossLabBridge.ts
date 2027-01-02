import { normalizePlaybookName } from './journalStorage';
import type {
  DeliverySuitePlan,
  JournalKillzone,
  JournalMistakeTag,
  JournalPlaybook,
  JournalSetupQuality,
  JournalTrade,
} from './types';

export const BACKTEST_STORAGE_KEY = 'learnsmc_backtest_journal_v2';
export const DELIVERY_PLAN_STORAGE_KEY = 'learnsmc_delivery_plan_v1';

interface RawBacktestClosedTrade {
  id: string;
  direction: 'LONG' | 'SHORT';
  playbookId: string;
  instrument: string;
  contracts: number;
  entryPrice: number;
  exitPrice: number;
  entryEpoch: number;
  entryBarIdx: number;
  exitReason: 'TP' | 'SL' | 'Partial' | 'Manual';
  rMultiple: number;
  netR?: number;
  grossR?: number;
  timeframe?: string;
  netPnl: number;
  maeR?: number;
  mfeR?: number;
  quality?: JournalSetupQuality;
  mistake?: JournalMistakeTag;
}

const PLAYBOOK_MAP: Record<string, JournalPlaybook> = {
  'htf-bias-daily-dol': 'HTF Bias & Daily DOL',
  'opening-range-judas': 'Opening Range & Judas',
  'ict-2022-model': '2022 Mentorship Model',
  'silver-bullet': 'ICT Silver Bullet',
  'ote-pullback': 'OTE Pullback Continuation',
  'breaker-ifvg': 'Breaker & IFVG Reversal',
  'smt-multi-session': 'SMT & Session Sweep',
  'trade-management-partials': 'Trade Management & Partials',
  // Legacy playbook ID fallbacks
  'breaker-unicorn': 'Breaker & IFVG Reversal',
  'judas-venom-mmxm': 'Opening Range & Judas',
  'precision-osok-expansion': 'OTE Pullback Continuation',
  'risk-prop-journaling': 'Trade Management & Partials',
};

function formatNyDateAndTime(epochSec: number): { date: string; time: string; minutesOfDay: number } {
  const dt = new Date(epochSec * 1000);
  if (Number.isNaN(dt.getTime())) {
    return { date: '2026-01-01', time: '09:30 America/New_York', minutesOfDay: 570 };
  }
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/New_York',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(dt);

  const get = (type: Intl.DateTimeFormatPartTypes) => parts.find((p) => p.type === type)?.value ?? '00';
  const hour = Number(get('hour')) % 24;
  const minute = Number(get('minute'));
  const hh = String(hour).padStart(2, '0');
  const mm = String(minute).padStart(2, '0');
  return {
    date: `${get('year')}-${get('month')}-${get('day')}`,
    time: `${hh}:${mm} America/New_York`,
    minutesOfDay: hour * 60 + minute,
  };
}

export function classifyKillzoneEt(epochSec: number): JournalKillzone {
  const { minutesOfDay } = formatNyDateAndTime(epochSec);
  if (minutesOfDay >= 20 * 60) return 'Asia';
  if (minutesOfDay >= 2 * 60 && minutesOfDay < 5 * 60) return 'London';
  if (minutesOfDay >= 10 * 60 && minutesOfDay < 11 * 60) return 'NY Silver Bullet AM';
  if (minutesOfDay >= 8 * 60 + 30 && minutesOfDay < 11 * 60) return 'NY AM';
  if (minutesOfDay >= 12 * 60 && minutesOfDay < 13 * 60 + 30) return 'NY Lunch';
  if (minutesOfDay >= 14 * 60 && minutesOfDay < 15 * 60) return 'NY Silver Bullet PM';
  if (minutesOfDay >= 13 * 60 + 30 && minutesOfDay < 16 * 60) return 'NY PM';
  return 'Outside KZ';
}

function isBacktestTrade(v: unknown): v is RawBacktestClosedTrade {
  if (!v || typeof v !== 'object') return false;
  const t = v as Record<string, unknown>;
  return (
    typeof t.id === 'string' &&
    Boolean(t.id.trim()) &&
    (t.direction === 'LONG' || t.direction === 'SHORT') &&
    typeof t.instrument === 'string' &&
    typeof t.entryEpoch === 'number' &&
    Number.isFinite(t.entryEpoch) &&
    typeof t.rMultiple === 'number' &&
    Number.isFinite(t.rMultiple) &&
    typeof t.netPnl === 'number' &&
    Number.isFinite(t.netPnl)
  );
}

/** Read-only bridge from Backtest Lab localStorage; never mutates Backtest Lab storage. */
export function syncFromBacktestLab(existingEntries: JournalTrade[]): {
  importedEntries: JournalTrade[];
  importedCount: number;
  skippedCount: number;
} {
  if (typeof window === 'undefined') {
    return { importedEntries: [], importedCount: 0, skippedCount: 0 };
  }

  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(BACKTEST_STORAGE_KEY);
  } catch {
    return { importedEntries: [], importedCount: 0, skippedCount: 0 };
  }
  if (!raw) {
    return { importedEntries: [], importedCount: 0, skippedCount: 0 };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { importedEntries: [], importedCount: 0, skippedCount: 0 };
  }
  if (!Array.isArray(parsed)) {
    return { importedEntries: [], importedCount: 0, skippedCount: 0 };
  }

  const existingIds = new Set(existingEntries.map((e) => e.id));
  const existingRefs = new Set(
    existingEntries.map((e) => e.sourceRefId).filter((ref): ref is string => Boolean(ref)),
  );

  const importedEntries: JournalTrade[] = [];
  let skippedCount = 0;

  for (const item of parsed) {
    if (!isBacktestTrade(item)) continue;
    const sourceRefId = `backtest:${item.id}`;
    const mappedId = `bt_${item.id}`;
    if (existingIds.has(mappedId) || existingRefs.has(sourceRefId)) {
      skippedCount += 1;
      continue;
    }

    const { date, time } = formatNyDateAndTime(item.entryEpoch);
    const playbook = normalizePlaybookName(PLAYBOOK_MAP[item.playbookId] || item.playbookId);
    const rawR =
      typeof item.netR === 'number' && Number.isFinite(item.netR) ? item.netR : item.rMultiple;
    const rRounded = Math.round(rawR * 100) / 100;
    const result: 'WIN' | 'LOSS' | 'BE' = rRounded > 0 ? 'WIN' : rRounded < 0 ? 'LOSS' : 'BE';
    const killzone = classifyKillzoneEt(item.entryEpoch);

    const mapped: JournalTrade = {
      id: mappedId,
      sourceRefId,
      accountType: 'backtest',
      source: 'backtest_sync',
      date,
      time,
      asset: item.instrument,
      timeframe: typeof item.timeframe === 'string' && item.timeframe.trim() ? item.timeframe : '5m',
      direction: item.direction,
      modelUsed: playbook,
      playbook,
      killzone,
      result,
      rRealized: rRounded,
      rMultiple: rRounded,
      pnl: Math.round(item.netPnl * 100) / 100,
      entryPrice: item.entryPrice,
      exitPrice:
        typeof item.exitPrice === 'number' && Number.isFinite(item.exitPrice)
          ? item.exitPrice
          : undefined,
      maeR: item.maeR,
      mfeR: item.mfeR,
      entryEpoch: item.entryEpoch,
      setupQuality: item.quality,
      mistakeTag: item.mistake,
      checklistScore: 0,
      checklistPassed: [],
      htfBias: '',
      liquiditySwept: '',
      entryArray: '',
      psychologyNotes: `Synced from Backtest Lab (${item.contracts} ${item.instrument}, exit: ${item.exitReason}).`,
    };

    existingIds.add(mappedId);
    existingRefs.add(sourceRefId);
    importedEntries.push(mapped);
  }

  return {
    importedEntries,
    importedCount: importedEntries.length,
    skippedCount,
  };
}

/** Read-only reader for the Delivery Suite pre-session plan snapshot. */
export function readDeliverySuitePlan(): DeliverySuitePlan | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(DELIVERY_PLAN_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<DeliverySuitePlan>;
    if (
      parsed?.version !== 1 ||
      (parsed.htfBias !== 'Bullish' && parsed.htfBias !== 'Bearish' && parsed.htfBias !== 'Neutral') ||
      typeof parsed.dol !== 'string' ||
      typeof parsed.weeklyProfile !== 'string' ||
      typeof parsed.oteLevel !== 'string' ||
      typeof parsed.killzone !== 'string'
    ) {
      return null;
    }
    return parsed as DeliverySuitePlan;
  } catch {
    return null;
  }
}

export function writeDeliverySuitePlan(plan: DeliverySuitePlan): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(DELIVERY_PLAN_STORAGE_KEY, JSON.stringify(plan));
  } catch {
    // Ignore storage quota / private mode failures
  }
}
