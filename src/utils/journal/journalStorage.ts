import { useCallback, useEffect, useRef, useState } from 'react';
import type { JournalEntry } from '../../types';
import type { StorageStatus } from '../../hooks/useToolStorage';
import { downloadJson } from '../../hooks/useToolStorage';
import type { JournalTrade, JournalV2Envelope } from './types';

export const JOURNAL_V2_KEY = 'learnsmc_journal_v2';
export const JOURNAL_V1_KEY = 'learnsmc_journal_v1';
export const JOURNAL_DRAFT_KEY_PREFIX = 'learnsmc_journal_draft_v1';

const VALID_ACCOUNT_TYPES = new Set(['live', 'prop50k', 'backtest']);
const VALID_SOURCES = new Set(['manual', 'backtest_sync', 'delivery_prefill', 'csv_import']);
const VALID_KILLZONES = new Set([
  'Asia',
  'London',
  'NY AM',
  'NY Silver Bullet AM',
  'NY Lunch',
  'NY PM',
  'NY Silver Bullet PM',
  'Outside KZ',
]);
const VALID_QUALITIES = new Set(['A+', 'B', 'C']);
const VALID_MISTAKES = new Set([
  'None',
  'Early Entry',
  'Chased',
  'Moved SL',
  'Overtraded',
  'FOMO',
  'Revenge',
  'Rule Break: Unchecked',
]);

export function isJournalTrade(v: unknown): v is JournalTrade {
  if (!v || typeof v !== 'object') return false;
  const e = v as Record<string, unknown>;
  if (typeof e.id !== 'string' || !e.id.trim()) return false;
  if (typeof e.asset !== 'string' || !e.asset.trim()) return false;
  if (typeof e.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(e.date)) return false;
  if (typeof e.timeframe !== 'string') return false;
  if (e.direction !== 'LONG' && e.direction !== 'SHORT') return false;
  if (e.result !== 'WIN' && e.result !== 'LOSS' && e.result !== 'BE') return false;
  if (typeof e.rRealized !== 'number' || !Number.isFinite(e.rRealized)) return false;
  if (e.result === 'WIN' && e.rRealized <= 0) return false;
  if (e.result === 'LOSS' && e.rRealized >= 0) return false;
  if (e.result === 'BE' && e.rRealized !== 0) return false;
  if (e.pnl !== undefined && (typeof e.pnl !== 'number' || !Number.isFinite(e.pnl))) return false;
  if (typeof e.checklistScore !== 'number' || !Number.isInteger(e.checklistScore) || e.checklistScore < 0 || e.checklistScore > 7) {
    return false;
  }
  if (
    e.checklistPassed !== undefined &&
    (!Array.isArray(e.checklistPassed) ||
      e.checklistPassed.length > 7 ||
      !e.checklistPassed.every((c) => typeof c === 'string'))
  ) {
    return false;
  }
  if (e.accountType !== undefined && (typeof e.accountType !== 'string' || !VALID_ACCOUNT_TYPES.has(e.accountType))) {
    return false;
  }
  if (e.source !== undefined && (typeof e.source !== 'string' || !VALID_SOURCES.has(e.source))) {
    return false;
  }
  if (e.sourceRefId !== undefined && typeof e.sourceRefId !== 'string') return false;
  if (e.playbook !== undefined && typeof e.playbook !== 'string') return false;
  if (e.killzone !== undefined && (typeof e.killzone !== 'string' || !VALID_KILLZONES.has(e.killzone))) return false;
  if (e.maeR !== undefined && (typeof e.maeR !== 'number' || !Number.isFinite(e.maeR))) return false;
  if (e.mfeR !== undefined && (typeof e.mfeR !== 'number' || !Number.isFinite(e.mfeR))) return false;
  if (e.entryEpoch !== undefined && (typeof e.entryEpoch !== 'number' || !Number.isFinite(e.entryEpoch))) return false;
  if (e.exitPrice !== undefined && (typeof e.exitPrice !== 'number' || !Number.isFinite(e.exitPrice))) return false;
  if (e.setupQuality !== undefined && (typeof e.setupQuality !== 'string' || !VALID_QUALITIES.has(e.setupQuality))) {
    return false;
  }
  if (e.mistakeTag !== undefined && (typeof e.mistakeTag !== 'string' || !VALID_MISTAKES.has(e.mistakeTag))) {
    return false;
  }
  if (
    e.screenshotIds !== undefined &&
    (!Array.isArray(e.screenshotIds) || !e.screenshotIds.every((id) => typeof id === 'string'))
  ) {
    return false;
  }
  return true;
}

export function isJournalTrades(v: unknown): v is JournalTrade[] {
  if (!Array.isArray(v)) return false;
  const ids = new Set<string>();
  for (const item of v) {
    if (!isJournalTrade(item)) return false;
    if (ids.has(item.id)) return false;
    ids.add(item.id);
  }
  return true;
}

export function sanitizeJournalTrade(v: unknown): JournalTrade | null {
  if (!v || typeof v !== 'object') return null;
  const e = v as Record<string, unknown>;
  if (typeof e.id !== 'string' || !e.id.trim()) return null;
  if (typeof e.asset !== 'string' || !e.asset.trim()) return null;
  if (typeof e.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(e.date)) return null;
  if (e.direction !== 'LONG' && e.direction !== 'SHORT') return null;

  const rawR =
    typeof e.rRealized === 'number' && Number.isFinite(e.rRealized)
      ? e.rRealized
      : typeof e.rMultiple === 'number' && Number.isFinite(e.rMultiple)
        ? e.rMultiple
        : null;
  if (rawR === null) return null;

  const rRealized = Math.round(rawR * 100) / 100;
  const result: 'WIN' | 'LOSS' | 'BE' = rRealized > 0 ? 'WIN' : rRealized < 0 ? 'LOSS' : 'BE';
  const playbook = normalizePlaybookName(
    (typeof e.playbook === 'string' ? e.playbook : undefined) ||
      (typeof e.modelUsed === 'string' ? e.modelUsed : undefined),
  );
  const rawScore = typeof e.checklistScore === 'number' && Number.isFinite(e.checklistScore) ? Math.round(e.checklistScore) : 0;
  const checklistScore = Math.max(0, Math.min(7, rawScore));
  const checklistPassed = Array.isArray(e.checklistPassed)
    ? e.checklistPassed.filter((c): c is string => typeof c === 'string').slice(0, 7)
    : [];

  return {
    ...(e as unknown as JournalTrade),
    id: e.id.trim(),
    asset: e.asset.trim(),
    date: e.date,
    timeframe: typeof e.timeframe === 'string' && e.timeframe.trim() ? e.timeframe : '5m',
    direction: e.direction,
    result,
    rRealized,
    rMultiple: rRealized,
    playbook,
    modelUsed: playbook,
    pnl: typeof e.pnl === 'number' && Number.isFinite(e.pnl) ? e.pnl : undefined,
    entryPrice: typeof e.entryPrice === 'number' && Number.isFinite(e.entryPrice) ? e.entryPrice : undefined,
    exitPrice: typeof e.exitPrice === 'number' && Number.isFinite(e.exitPrice) ? e.exitPrice : undefined,
    stopPrice: typeof e.stopPrice === 'number' && Number.isFinite(e.stopPrice) ? e.stopPrice : undefined,
    maeR: typeof e.maeR === 'number' && Number.isFinite(e.maeR) ? e.maeR : undefined,
    mfeR: typeof e.mfeR === 'number' && Number.isFinite(e.mfeR) ? e.mfeR : undefined,
    entryEpoch: typeof e.entryEpoch === 'number' && Number.isFinite(e.entryEpoch) ? e.entryEpoch : undefined,
    checklistScore,
    checklistPassed,
    accountType:
      typeof e.accountType === 'string' && VALID_ACCOUNT_TYPES.has(e.accountType)
        ? (e.accountType as JournalTrade['accountType'])
        : undefined,
    source:
      typeof e.source === 'string' && VALID_SOURCES.has(e.source)
        ? (e.source as JournalTrade['source'])
        : undefined,
    sourceRefId: typeof e.sourceRefId === 'string' ? e.sourceRefId : undefined,
    killzone:
      typeof e.killzone === 'string' && VALID_KILLZONES.has(e.killzone)
        ? (e.killzone as JournalTrade['killzone'])
        : undefined,
    setupQuality:
      typeof e.setupQuality === 'string' && VALID_QUALITIES.has(e.setupQuality)
        ? (e.setupQuality as JournalTrade['setupQuality'])
        : undefined,
    mistakeTag:
      typeof e.mistakeTag === 'string' && VALID_MISTAKES.has(e.mistakeTag)
        ? (e.mistakeTag as JournalTrade['mistakeTag'])
        : undefined,
    screenshotIds: Array.isArray(e.screenshotIds)
      ? e.screenshotIds.filter((s): s is string => typeof s === 'string')
      : undefined,
    htfBias: typeof e.htfBias === 'string' ? e.htfBias : '',
    liquiditySwept: typeof e.liquiditySwept === 'string' ? e.liquiditySwept : '',
    entryArray: typeof e.entryArray === 'string' ? e.entryArray : '',
  };
}

function sanitizeJournalTrades(raw: unknown): JournalTrade[] | null {
  if (!Array.isArray(raw)) return null;
  const out: JournalTrade[] = [];
  const seen = new Set<string>();
  for (const item of raw) {
    const clean = sanitizeJournalTrade(item);
    if (!clean || seen.has(clean.id)) continue;
    seen.add(clean.id);
    out.push(clean);
  }
  return out;
}

const CANONICAL_PLAYBOOK_MAP: Record<string, string> = {
  'htf-bias-daily-dol': 'HTF Bias & Daily DOL',
  'htf bias & dol': 'HTF Bias & Daily DOL',
  'htf bias & daily dol': 'HTF Bias & Daily DOL',
  'opening-range-judas': 'Opening Range & Judas',
  'or & judas swing': 'Opening Range & Judas',
  'opening range & judas': 'Opening Range & Judas',
  'judas & mmxm': 'Opening Range & Judas',
  'judas-venom-mmxm': 'Opening Range & Judas',
  'london judas swing': 'Opening Range & Judas',
  'ict-2022-model': '2022 Mentorship Model',
  '2022 model': '2022 Mentorship Model',
  'ict 2022 model': '2022 Mentorship Model',
  'ict 2022 mentorship model': '2022 Mentorship Model',
  '2022 mentorship model': '2022 Mentorship Model',
  'silver-bullet': 'ICT Silver Bullet',
  'silver bullet': 'ICT Silver Bullet',
  'silver bullet short': 'ICT Silver Bullet',
  'ict silver bullet': 'ICT Silver Bullet',
  'ote-pullback': 'OTE Pullback Continuation',
  'ote pullback continuation': 'OTE Pullback Continuation',
  'osok & expansion': 'OTE Pullback Continuation',
  'precision-osok-expansion': 'OTE Pullback Continuation',
  'optimal trade entry (ote)': 'OTE Pullback Continuation',
  'breaker-ifvg': 'Breaker & IFVG Reversal',
  'breaker & ifvg reversal': 'Breaker & IFVG Reversal',
  'breaker & unicorn': 'Breaker & IFVG Reversal',
  'breaker-unicorn': 'Breaker & IFVG Reversal',
  'failed order block & breaker': 'Breaker & IFVG Reversal',
  'smt-multi-session': 'SMT & Session Sweep',
  'smt & session sweep': 'SMT & Session Sweep',
  'trade-management-partials': 'Trade Management & Partials',
  'trade management & partials': 'Trade Management & Partials',
  'prop risk & log': 'Trade Management & Partials',
  'risk-prop-journaling': 'Trade Management & Partials',
  'discretionary': 'Discretionary / Other',
  'discretionary / other': 'Discretionary / Other',
};

export function normalizePlaybookName(name?: string): string {
  const trimmed = (name || '').trim();
  if (!trimmed) return '2022 Mentorship Model';
  return CANONICAL_PLAYBOOK_MAP[trimmed.toLowerCase()] ?? trimmed;
}

export function migrateV1EntryToV2(entry: JournalEntry): JournalTrade {
  const playbook = normalizePlaybookName(entry.modelUsed);
  return {
    ...entry,
    modelUsed: playbook,
    accountType: 'live',
    source: 'manual',
    playbook,
  };
}

export function parseBackupJson(text: string): JournalTrade[] {
  const data = JSON.parse(text) as Record<string, unknown> | null;
  if (!data || typeof data !== 'object') throw new Error('Invalid backup object');
  const rawEntries = data.entries;
  if (!Array.isArray(rawEntries)) throw new Error('Missing entries array');
  if (!isJournalTrades(rawEntries)) throw new Error('Invalid trade entries');

  const isV2 = data.schemaVersion === 2 || data.version === 2;
  return isV2 ? rawEntries : rawEntries.map((entry) => migrateV1EntryToV2(entry));
}

export function useJournalStore() {
  const [status, setStatus] = useState<StorageStatus>('hydrating');
  const [entries, setEntries] = useState<JournalTrade[]>([]);
  const [error, setError] = useState('');
  const lastRaw = useRef<string | null>(null);
  const corruptKey = useRef<string | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    let rawV2: string | null = null;
    try {
      rawV2 = window.localStorage.getItem(JOURNAL_V2_KEY);
    } catch {
      setEntries([]);
      setError('');
      lastRaw.current = null;
      setStatus('ready');
      return;
    }

    if (rawV2 && rawV2.trim()) {
      try {
        const envelope = JSON.parse(rawV2) as Partial<JournalV2Envelope>;
        const sanitized = envelope?.version === 2 ? sanitizeJournalTrades(envelope.entries) : null;
        if (!sanitized) {
          throw new Error('invalid v2');
        }
        setEntries(sanitized);
        setError('');
        lastRaw.current = rawV2;
        corruptKey.current = null;
        setStatus('ready');
      } catch {
        setEntries([]);
        setError('Saved data could not be read. It has not been overwritten. Export a backup before resetting this browser’s data.');
        lastRaw.current = null;
        corruptKey.current = JOURNAL_V2_KEY;
        setStatus('corrupt');
      }
      return;
    }

    let rawV1: string | null = null;
    try {
      rawV1 = window.localStorage.getItem(JOURNAL_V1_KEY);
    } catch {
      setEntries([]);
      setError('');
      lastRaw.current = null;
      setStatus('ready');
      return;
    }

    if (!rawV1 || !rawV1.trim()) {
      setEntries([]);
      setError('');
      lastRaw.current = null;
      corruptKey.current = null;
      setStatus('ready');
      return;
    }

    try {
      const envelopeV1 = JSON.parse(rawV1) as { version?: unknown; value?: unknown };
      const sanitizedV1 = envelopeV1?.version === 1 ? sanitizeJournalTrades(envelopeV1.value) : null;
      if (!sanitizedV1) {
        throw new Error('invalid v1');
      }
      const migrated = sanitizedV1.map(migrateV1EntryToV2);
      const nextEnvelope: JournalV2Envelope = {
        version: 2,
        updatedAt: new Date().toISOString(),
        migratedFromV1: true,
        entries: migrated,
      };
      const serialized = JSON.stringify(nextEnvelope);
      try {
        window.localStorage.setItem(JOURNAL_V2_KEY, serialized);
        lastRaw.current = serialized;
      } catch {
        lastRaw.current = null;
      }
      setEntries(migrated);
      setError('');
      corruptKey.current = null;
      setStatus('ready');
    } catch {
      setEntries([]);
      setError('Saved data could not be read. It has not been overwritten. Export a backup before resetting this browser’s data.');
      lastRaw.current = null;
      corruptKey.current = JOURNAL_V1_KEY;
      setStatus('corrupt');
    }
  }, []);

  const saveEntries = useCallback((next: JournalTrade[]): boolean => {
    if (status === 'corrupt' || typeof window === 'undefined') return false;
    try {
      const currentRaw = window.localStorage.getItem(JOURNAL_V2_KEY);
      if (currentRaw !== lastRaw.current) {
        setError('Saved data changed in another tab. Export your current work, then reload to use the latest copy. No stored data was overwritten.');
        setEntries(next);
        return false;
      }
      const envelope: JournalV2Envelope = {
        version: 2,
        updatedAt: new Date().toISOString(),
        entries: next,
      };
      const serialized = JSON.stringify(envelope);
      window.localStorage.setItem(JOURNAL_V2_KEY, serialized);
      lastRaw.current = serialized;
      setEntries(next);
      setError('');
      setStatus('ready');
      return true;
    } catch {
      setError('This browser could not save your changes. Keep this page open and export a backup before leaving.');
      setEntries(next);
      return false;
    }
  }, [status]);

  const mergeEntries = useCallback(
    (incoming: JournalTrade[]): { ok: boolean; importedCount: number; skippedCount: number } => {
      const existingIds = new Set(entries.map((e) => e.id));
      const existingRefs = new Set(
        entries.map((e) => e.sourceRefId).filter((ref): ref is string => Boolean(ref)),
      );
      const toAdd: JournalTrade[] = [];
      let skippedCount = 0;

      for (const item of incoming) {
        if (existingIds.has(item.id) || (item.sourceRefId && existingRefs.has(item.sourceRefId))) {
          skippedCount += 1;
          continue;
        }
        existingIds.add(item.id);
        if (item.sourceRefId) existingRefs.add(item.sourceRefId);
        toAdd.push(item);
      }

      if (toAdd.length === 0) {
        return { ok: true, importedCount: 0, skippedCount };
      }

      const ok = saveEntries([...toAdd, ...entries]);
      return { ok, importedCount: ok ? toAdd.length : 0, skippedCount };
    },
    [entries, saveEntries],
  );

  const exportBackup = useCallback(
    (draft?: unknown, draftKey?: string) => {
      let rawV2Copy: string | null = null;
      let rawV1Copy: string | null = null;
      let rawDraftCopy: string | null = null;
      if (typeof window !== 'undefined') {
        try {
          rawV2Copy = window.localStorage.getItem(JOURNAL_V2_KEY);
          rawV1Copy = window.localStorage.getItem(JOURNAL_V1_KEY);
          if (draftKey) rawDraftCopy = window.localStorage.getItem(draftKey);
        } catch {
          // Ignore restricted storage access
        }
      }
      const stamp = new Date().toISOString();
      downloadJson(`learnsmc-journal-backup-${stamp.slice(0, 10)}.json`, {
        schemaVersion: 2,
        exportedAt: stamp,
        entries,
        draft,
        rawV2Copy,
        rawV1Copy,
        rawDraftCopy,
      });
    },
    [entries],
  );

  const resetCorruptStorage = useCallback(() => {
    if (typeof window === 'undefined') return;
    try {
      if (corruptKey.current === JOURNAL_V1_KEY) {
        window.localStorage.removeItem(JOURNAL_V1_KEY);
      } else {
        window.localStorage.removeItem(JOURNAL_V2_KEY);
      }
    } catch {
      // Ignore restricted storage access
    }
    window.location.reload();
  }, []);

  return {
    status,
    entries,
    error,
    unreadable: status === 'corrupt',
    saveEntries,
    mergeEntries,
    exportBackup,
    resetCorruptStorage,
  };
}

export interface JournalReadinessSummary {
  totalExecutions: number;
  onPlanRatePct: number;
  liveExpectancyR: number;
  lastLoggedAt: string | null;
}

/** Read-only Mastery Profile bridge: reads journal storage without importing journal UI code. */
export function getJournalReadinessSummary(): JournalReadinessSummary {
  const empty: JournalReadinessSummary = {
    totalExecutions: 0,
    onPlanRatePct: 0,
    liveExpectancyR: 0,
    lastLoggedAt: null,
  };
  if (typeof window === 'undefined') return empty;

  let entries: JournalTrade[] = [];
  let updatedAt: string | null = null;

  try {
    const rawV2 = window.localStorage.getItem(JOURNAL_V2_KEY);
    if (rawV2 && rawV2.trim()) {
      const env = JSON.parse(rawV2) as Partial<JournalV2Envelope>;
      const sanitized = env?.version === 2 ? sanitizeJournalTrades(env.entries) : null;
      if (sanitized) {
        entries = sanitized;
        updatedAt = typeof env.updatedAt === 'string' ? env.updatedAt : null;
      }
    } else {
      const rawV1 = window.localStorage.getItem(JOURNAL_V1_KEY);
      if (rawV1 && rawV1.trim()) {
        const envV1 = JSON.parse(rawV1) as { version?: unknown; value?: unknown };
        const sanitizedV1 = envV1?.version === 1 ? sanitizeJournalTrades(envV1.value) : null;
        if (sanitizedV1) {
          entries = sanitizedV1.map(migrateV1EntryToV2);
        }
      }
    }
  } catch {
    return empty;
  }

  const totalExecutions = entries.length;
  if (totalExecutions === 0) return empty;

  const onPlanCount = entries.filter(
    (e) => e.checklistScore >= 5 && (!e.mistakeTag || e.mistakeTag === 'None'),
  ).length;
  const liveEntries = entries.filter((e) => (e.accountType || 'live') === 'live');
  const expPool = liveEntries.length > 0 ? liveEntries : entries;
  const liveExpectancyR =
    Math.round((expPool.reduce((acc, e) => acc + e.rRealized, 0) / expPool.length) * 100) / 100;

  const latestDate = [...entries]
    .map((e) => e.date)
    .sort((a, b) => b.localeCompare(a))[0] ?? null;

  return {
    totalExecutions,
    onPlanRatePct: Math.round((onPlanCount / totalExecutions) * 1000) / 10,
    liveExpectancyR,
    lastLoggedAt: updatedAt || latestDate,
  };
}
