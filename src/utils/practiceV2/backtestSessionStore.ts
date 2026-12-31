import { getNyDateIso } from '../../data/marketData/sessionWindows';

export const BACKTEST_SESSIONS_STORAGE_KEY = 'learnsmc_backtest_sessions_v1';

export type SkipReasonTag =
  | 'Chop / No Setup'
  | 'Hesitation'
  | 'Late to Screen'
  | 'HTF Conflict'
  | 'News Window';

export const SKIP_REASON_TAGS: readonly SkipReasonTag[] = [
  'Chop / No Setup',
  'Hesitation',
  'Late to Screen',
  'HTF Conflict',
  'News Window',
];

export interface SkippedSetupEntry {
  id: string;
  sessionDate: string;
  timestamp: number;
  playbookId: string;
  reason: SkipReasonTag;
  isNoTradeDay: boolean;
}

export interface BacktestSessionStoreData {
  version: 1;
  blindSessionCount: number;
  skippedSetups: SkippedSetupEntry[];
  rulesFrozenAt?: number | null;
}

export interface ProcessTradeInput {
  entryEpoch: number;
  netPnl: number;
  quality?: string;
  mistake?: string;
}

const DEFAULT_STORE: BacktestSessionStoreData = {
  version: 1,
  blindSessionCount: 1,
  skippedSetups: [],
  rulesFrozenAt: null,
};

export function loadBacktestSessionStore(): BacktestSessionStoreData {
  if (typeof window === 'undefined') return { ...DEFAULT_STORE };
  try {
    const raw = window.localStorage.getItem(BACKTEST_SESSIONS_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_STORE };
    const parsed = JSON.parse(raw) as Partial<BacktestSessionStoreData>;
    return {
      version: 1,
      blindSessionCount:
        typeof parsed.blindSessionCount === 'number' && parsed.blindSessionCount >= 1
          ? Math.floor(parsed.blindSessionCount)
          : 1,
      skippedSetups: Array.isArray(parsed.skippedSetups) ? parsed.skippedSetups.slice(0, 200) : [],
      rulesFrozenAt:
        typeof parsed.rulesFrozenAt === 'number' && Number.isFinite(parsed.rulesFrozenAt) && parsed.rulesFrozenAt > 0
          ? parsed.rulesFrozenAt
          : null,
    };
  } catch {
    return { ...DEFAULT_STORE };
  }
}

export function saveBacktestSessionStore(data: BacktestSessionStoreData): void {
  if (typeof window === 'undefined') return;
  try {
    const trimmed: BacktestSessionStoreData = {
      version: 1,
      blindSessionCount: Math.max(1, Math.floor(data.blindSessionCount)),
      skippedSetups: data.skippedSetups.slice(0, 200),
      rulesFrozenAt:
        typeof data.rulesFrozenAt === 'number' && Number.isFinite(data.rulesFrozenAt) && data.rulesFrozenAt > 0
          ? data.rulesFrozenAt
          : null,
    };
    window.localStorage.setItem(BACKTEST_SESSIONS_STORAGE_KEY, JSON.stringify(trimmed));
  } catch {
    // Ignore storage quota / private mode failures
  }
}

const DISCIPLINED_SKIP_REASONS = new Set<SkipReasonTag>([
  'Chop / No Setup',
  'HTF Conflict',
  'News Window',
]);

export function computeProcessScore(
  closedTrades: readonly ProcessTradeInput[],
  skippedSetups: readonly SkippedSetupEntry[],
  oneTradePerSession: boolean,
): { score: number; label: string } {
  if (!closedTrades.length && !skippedSetups.length) {
    return { score: 100, label: 'Ready' };
  }

  let totalScore = 0;
  let count = 0;

  const tradesByDay = new Map<string, ProcessTradeInput[]>();
  for (const t of closedTrades) {
    let tradeScore = 100;
    if (t.mistake === 'Rule Break: Unchecked') {
      tradeScore -= 25;
    } else if (
      t.mistake === 'Early Entry' ||
      t.mistake === 'Chased' ||
      t.mistake === 'Moved SL' ||
      t.mistake === 'Overtraded'
    ) {
      tradeScore -= 20;
    }
    if (t.quality === 'C') tradeScore -= 10;
    else if (t.quality === 'B') tradeScore -= 4;

    totalScore += Math.max(0, tradeScore);
    count += 1;

    const day = getNyDateIso(t.entryEpoch);
    const list = tradesByDay.get(day);
    if (list) list.push(t);
    else tradesByDay.set(day, [t]);
  }

  for (const s of skippedSetups) {
    totalScore += DISCIPLINED_SKIP_REASONS.has(s.reason) ? 100 : 75;
    count += 1;
  }

  let avg = count > 0 ? totalScore / count : 100;

  if (oneTradePerSession) {
    avg += 3;
  } else {
    let hasOvertradeDay = false;
    for (const dayTrades of tradesByDay.values()) {
      if (
        dayTrades.length > 1 &&
        dayTrades.some(
          (t) =>
            t.netPnl < 0 ||
            (t.mistake && t.mistake !== 'None'),
        )
      ) {
        hasOvertradeDay = true;
        break;
      }
    }
    if (hasOvertradeDay) avg -= 5;
  }

  const score = Math.max(0, Math.min(100, Math.round(avg)));
  const label = score >= 85 ? 'Disciplined' : score >= 65 ? 'Mixed' : 'Drift';
  return { score, label };
}

export function getSampleMaturity(tradeCount: number): {
  badgeText: string;
  tier: 'noise' | 'developing' | 'credible';
  color: string;
  bg: string;
  border: string;
} {
  if (tradeCount >= 100) {
    return {
      badgeText: `${tradeCount}/100 · Credible Floor`,
      tier: 'credible',
      color: '#166534',
      bg: '#dcfce7',
      border: '#bbf7d0',
    };
  }
  if (tradeCount >= 30) {
    return {
      badgeText: `${tradeCount}/100 · Developing`,
      tier: 'developing',
      color: '#1d4ed8',
      bg: '#dbeafe',
      border: '#bfdbfe',
    };
  }
  return {
    badgeText: `${tradeCount}/100 · High Noise`,
    tier: 'noise',
    color: '#92400e',
    bg: '#fef3c7',
    border: '#fde68a',
  };
}

export function buildBacktestExportJson(
  closedTrades: unknown[],
  sessionStore: BacktestSessionStoreData,
): string {
  return JSON.stringify(
    {
      version: 1,
      exportedAt: new Date().toISOString(),
      closedTrades,
      sessionStore,
    },
    null,
    2,
  );
}

const CSV_HEADERS = [
  'id',
  'direction',
  'playbookId',
  'instrument',
  'contracts',
  'entryPrice',
  'exitPrice',
  'entryEpoch',
  'exitReason',
  'rMultiple',
  'netR',
  'grossPnl',
  'commissionUsd',
  'slippageUsd',
  'netPnl',
  'tieBreaker',
  'maeR',
  'mfeR',
  'quality',
  'mistake',
  'oos',
] as const;

function csvEscape(val: unknown): string {
  if (val === undefined || val === null) return '';
  const s = String(val);
  if (/[",\r\n]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function buildBacktestExportCsv(
  closedTrades: readonly Record<string, unknown>[],
): string {
  const rows = [CSV_HEADERS.join(',')];
  for (const t of closedTrades) {
    rows.push(CSV_HEADERS.map((h) => csvEscape(t[h])).join(','));
  }
  return rows.join('\n');
}

function isValidImportedTrade(v: unknown): v is Record<string, unknown> {
  if (!v || typeof v !== 'object') return false;
  const t = v as Record<string, unknown>;
  return (
    typeof t.id === 'string' &&
    Boolean(t.id.trim()) &&
    (t.direction === 'LONG' || t.direction === 'SHORT') &&
    (t.instrument === 'MNQ' || t.instrument === 'NQ') &&
    typeof t.entryPrice === 'number' &&
    Number.isFinite(t.entryPrice) &&
    typeof t.exitPrice === 'number' &&
    Number.isFinite(t.exitPrice) &&
    typeof t.entryEpoch === 'number' &&
    Number.isFinite(t.entryEpoch) &&
    typeof t.rMultiple === 'number' &&
    Number.isFinite(t.rMultiple) &&
    typeof t.netPnl === 'number' &&
    Number.isFinite(t.netPnl)
  );
}

export function parseBacktestImportJson(
  rawText: string,
):
  | { closedTrades: Record<string, unknown>[]; sessionStore?: BacktestSessionStoreData }
  | { error: string } {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    return { error: 'Invalid JSON file.' };
  }

  let rawTrades: unknown[];
  let importedStore: BacktestSessionStoreData | undefined;

  if (Array.isArray(parsed)) {
    rawTrades = parsed;
  } else if (parsed && typeof parsed === 'object') {
    const obj = parsed as Record<string, unknown>;
    if (!Array.isArray(obj.closedTrades)) {
      return { error: 'JSON must be a trade array or contain closedTrades[].' };
    }
    rawTrades = obj.closedTrades;
    if (obj.sessionStore && typeof obj.sessionStore === 'object') {
      const st = obj.sessionStore as Partial<BacktestSessionStoreData>;
      importedStore = {
        version: 1,
        blindSessionCount:
          typeof st.blindSessionCount === 'number' && st.blindSessionCount >= 1
            ? Math.floor(st.blindSessionCount)
            : 1,
        skippedSetups: Array.isArray(st.skippedSetups) ? st.skippedSetups.slice(0, 200) : [],
        rulesFrozenAt:
          typeof st.rulesFrozenAt === 'number' && Number.isFinite(st.rulesFrozenAt) && st.rulesFrozenAt > 0
            ? st.rulesFrozenAt
            : null,
      };
    }
  } else {
    return { error: 'Unsupported JSON structure.' };
  }

  const validTrades = rawTrades.filter(isValidImportedTrade);
  if (rawTrades.length > 0 && validTrades.length === 0) {
    return { error: 'No valid trade records found in JSON.' };
  }

  return { closedTrades: validTrades, sessionStore: importedStore };
}

export function triggerFileDownload(
  filename: string,
  content: string,
  mimeType: string,
): void {
  if (typeof document === 'undefined') return;
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
