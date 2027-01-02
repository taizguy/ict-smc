export const BLUNDER_RETRIES_STORAGE_KEY = 'learnsmc_blunder_retries_v1';

export interface BlunderRetryRecord {
  id: string;
  originalTradeId: string;
  entryEpoch: number;
  playbookId: string;
  originalR: number;
  alternateR: number;
  deltaR: number;
  attemptedAt: number;
}

export interface BlunderRetryStoreState {
  version: 1;
  records: BlunderRetryRecord[];
}

function isValidRetry(v: unknown): v is BlunderRetryRecord {
  if (!v || typeof v !== 'object') return false;
  const r = v as Record<string, unknown>;
  return (
    typeof r.id === 'string' &&
    typeof r.originalTradeId === 'string' &&
    typeof r.entryEpoch === 'number' &&
    Number.isFinite(r.entryEpoch) &&
    typeof r.playbookId === 'string' &&
    typeof r.originalR === 'number' &&
    Number.isFinite(r.originalR) &&
    typeof r.alternateR === 'number' &&
    Number.isFinite(r.alternateR) &&
    typeof r.deltaR === 'number' &&
    Number.isFinite(r.deltaR) &&
    typeof r.attemptedAt === 'number' &&
    Number.isFinite(r.attemptedAt)
  );
}

/** Read-only loader: never writes to localStorage on read and never touches Backtest/Journal keys. */
export function loadBlunderRetries(): BlunderRetryStoreState {
  if (typeof window === 'undefined') {
    return { version: 1, records: [] };
  }
  try {
    const raw = window.localStorage.getItem(BLUNDER_RETRIES_STORAGE_KEY);
    if (!raw) return { version: 1, records: [] };
    const parsed = JSON.parse(raw) as Partial<BlunderRetryStoreState>;
    const records = Array.isArray(parsed.records) ? parsed.records.filter(isValidRetry).slice(0, 200) : [];
    return { version: 1, records };
  } catch {
    return { version: 1, records: [] };
  }
}

export function recordBlunderRetry(input: {
  originalTradeId: string;
  entryEpoch: number;
  playbookId: string;
  originalR: number;
  alternateR: number;
  attemptedAt?: number;
}): BlunderRetryStoreState {
  const current = loadBlunderRetries();
  const originalR = Math.round(input.originalR * 100) / 100;
  const alternateR = Math.round(input.alternateR * 100) / 100;
  const deltaR = Math.round((alternateR - originalR) * 100) / 100;
  const nextRecord: BlunderRetryRecord = {
    id: `retry_${input.originalTradeId}_${input.attemptedAt ?? Date.now()}`,
    originalTradeId: input.originalTradeId,
    entryEpoch: input.entryEpoch,
    playbookId: input.playbookId,
    originalR,
    alternateR,
    deltaR,
    attemptedAt: input.attemptedAt ?? Date.now(),
  };
  const next: BlunderRetryStoreState = {
    version: 1,
    records: [nextRecord, ...current.records].slice(0, 200),
  };
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(BLUNDER_RETRIES_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore quota / private mode errors
    }
  }
  return next;
}

export function getRetriesForTrade(
  records: readonly BlunderRetryRecord[],
  originalTradeId: string,
): BlunderRetryRecord[] {
  return records.filter((r) => r.originalTradeId === originalTradeId);
}

export function summarizeBlunderRetries(records: readonly BlunderRetryRecord[]): {
  attempts: number;
  avgDeltaR: number;
  improvedCount: number;
} {
  if (!records.length) return { attempts: 0, avgDeltaR: 0, improvedCount: 0 };
  let sumDelta = 0;
  let improvedCount = 0;
  for (const r of records) {
    sumDelta += r.deltaR;
    if (r.deltaR > 0) improvedCount += 1;
  }
  return {
    attempts: records.length,
    avgDeltaR: Math.round((sumDelta / records.length) * 100) / 100,
    improvedCount,
  };
}
