import type { NdxTimeframe, OhlcvBar, OhlcvTuple } from '../../data/marketData/ndx100Store';
import { getNyDateIso } from '../../data/marketData/sessionWindows';

export const CUSTOM_OHLCV_DB_NAME = 'learnsmc_custom_ohlcv_v1';
export const CUSTOM_OHLCV_STORE_NAME = 'datasets';
export const MAX_CUSTOM_BARS = 250_000;

export type CustomInstrumentPresetId = 'MNQ' | 'NQ' | 'MES' | 'ES' | 'MGC' | 'CUSTOM';

export interface CustomInstrumentPreset {
  id: CustomInstrumentPresetId;
  label: string;
  symbol: string;
  pointValue: number;
  rtCommission: number;
  tickSize: number;
}

export const CUSTOM_INSTRUMENT_PRESETS: readonly CustomInstrumentPreset[] = [
  { id: 'MNQ', label: 'MNQ ($2/pt · $1.24 RT)', symbol: 'MNQ', pointValue: 2, rtCommission: 1.24, tickSize: 0.25 },
  { id: 'NQ', label: 'NQ ($20/pt · $4.50 RT)', symbol: 'NQ', pointValue: 20, rtCommission: 4.5, tickSize: 0.25 },
  { id: 'MES', label: 'MES ($5/pt · $1.24 RT)', symbol: 'MES', pointValue: 5, rtCommission: 1.24, tickSize: 0.25 },
  { id: 'ES', label: 'ES ($50/pt · $4.50 RT)', symbol: 'ES', pointValue: 50, rtCommission: 4.5, tickSize: 0.25 },
  { id: 'MGC', label: 'MGC ($10/pt · $1.60 RT)', symbol: 'MGC', pointValue: 10, rtCommission: 1.6, tickSize: 0.1 },
  { id: 'CUSTOM', label: 'Custom', symbol: 'CUSTOM', pointValue: 1, rtCommission: 0, tickSize: 0.01 },
];

export interface CustomDatasetMeta {
  id: string;
  name: string;
  symbol: string;
  baseTf: NdxTimeframe;
  barCount: number;
  startTs: number;
  endTs: number;
  pointValue: number;
  rtCommission: number;
  tickSize: number;
  createdAt: number;
}

export interface StoredCustomDataset extends CustomDatasetMeta {
  tuples: OhlcvTuple[];
}

export interface ParsedOhlcvResult {
  bars: OhlcvBar[];
  baseTf: NdxTimeframe;
  symbolGuess: string;
  skippedRows: number;
  startTs: number;
  endTs: number;
  error?: string;
}

function parseTimestamp(raw: unknown): number {
  if (typeof raw === 'number') {
    if (!Number.isFinite(raw) || raw <= 0) return NaN;
    return raw > 1e11 ? Math.floor(raw / 1000) : Math.floor(raw);
  }
  if (typeof raw !== 'string') return NaN;
  const trimmed = raw.trim().replace(/^["']|["']$/g, '');
  if (!trimmed) return NaN;
  if (/^\d+(?:\.\d+)?$/.test(trimmed)) {
    const num = Number(trimmed);
    if (!Number.isFinite(num) || num <= 0) return NaN;
    return num > 1e11 ? Math.floor(num / 1000) : Math.floor(num);
  }
  const ms = Date.parse(trimmed);
  return Number.isFinite(ms) && ms > 0 ? Math.floor(ms / 1000) : NaN;
}

function parsePositiveNum(raw: unknown): number {
  if (typeof raw === 'number') return Number.isFinite(raw) && raw > 0 ? raw : NaN;
  if (typeof raw === 'string') {
    const cleaned = raw.trim().replace(/^["']|["']$/g, '');
    if (!cleaned) return NaN;
    const n = Number(cleaned);
    return Number.isFinite(n) && n > 0 ? n : NaN;
  }
  return NaN;
}

function parseNonNegNum(raw: unknown): number {
  if (typeof raw === 'number') return Number.isFinite(raw) && raw >= 0 ? raw : 0;
  if (typeof raw === 'string') {
    const n = Number(raw.trim().replace(/^["']|["']$/g, ''));
    return Number.isFinite(n) && n >= 0 ? n : 0;
  }
  return 0;
}

function detectBaseTimeframe(bars: readonly OhlcvBar[]): NdxTimeframe {
  if (bars.length < 2) return '1m';
  const sampleCount = Math.min(bars.length - 1, 200);
  const deltas: number[] = [];
  for (let i = 1; i <= sampleCount; i++) {
    const d = bars[i].time - bars[i - 1].time;
    if (d > 0) deltas.push(d);
  }
  if (!deltas.length) return '1m';
  deltas.sort((a, b) => a - b);
  const median = deltas[Math.floor(deltas.length / 2)];
  if (median <= 90) return '1m';
  if (median <= 450) return '5m';
  if (median <= 1800) return '15m';
  if (median <= 7200) return '1h';
  if (median <= 28800) return '4h';
  return '1d';
}

function guessSymbolFromFilename(fileName?: string): string {
  if (!fileName) return 'CUSTOM';
  const base = fileName.replace(/\.[^.]+$/, '').toUpperCase();
  const match = base.match(/\b(MNQ|NQ|MES|ES|MGC|GC|YM|MYM|RTY|CL|EURUSD|GBPUSD|XAUUSD|BTCUSD)\b/);
  if (match) return match[1];
  const clean = base.replace(/[^A-Z0-9=._-]/g, '').slice(0, 12);
  return clean || 'CUSTOM';
}

export function parseCustomOhlcvFile(rawText: string, fileName?: string): ParsedOhlcvResult {
  const cleanedText = rawText.replace(/^\uFEFF/, '').trim();
  const symbolGuess = guessSymbolFromFilename(fileName);
  if (!cleanedText) {
    return {
      bars: [],
      baseTf: '1m',
      symbolGuess,
      skippedRows: 0,
      startTs: 0,
      endTs: 0,
      error: 'File is empty.',
    };
  }

  const rawBars: OhlcvBar[] = [];
  let skippedRows = 0;

  if (cleanedText.startsWith('[') || cleanedText.startsWith('{')) {
    let parsed: unknown;
    try {
      parsed = JSON.parse(cleanedText);
    } catch {
      return {
        bars: [],
        baseTf: '1m',
        symbolGuess,
        skippedRows: 0,
        startTs: 0,
        endTs: 0,
        error: 'Invalid JSON syntax.',
      };
    }

    const items = Array.isArray(parsed)
      ? parsed
      : parsed && typeof parsed === 'object' && Array.isArray((parsed as { bars?: unknown[] }).bars)
        ? (parsed as { bars: unknown[] }).bars
        : null;

    if (!items) {
      return {
        bars: [],
        baseTf: '1m',
        symbolGuess,
        skippedRows: 0,
        startTs: 0,
        endTs: 0,
        error: 'JSON must be an array of OHLCV objects or tuples.',
      };
    }

    if (items.length > MAX_CUSTOM_BARS) {
      return {
        bars: [],
        baseTf: '1m',
        symbolGuess,
        skippedRows: 0,
        startTs: 0,
        endTs: 0,
        error: `Dataset exceeds the ${MAX_CUSTOM_BARS.toLocaleString('en-US')}-bar safety cap.`,
      };
    }

    for (const item of items) {
      let time = NaN;
      let open = NaN;
      let high = NaN;
      let low = NaN;
      let close = NaN;
      let volume = 0;

      if (Array.isArray(item) && item.length >= 5) {
        time = parseTimestamp(item[0]);
        open = parsePositiveNum(item[1]);
        high = parsePositiveNum(item[2]);
        low = parsePositiveNum(item[3]);
        close = parsePositiveNum(item[4]);
        volume = item.length >= 6 ? parseNonNegNum(item[5]) : 0;
      } else if (item && typeof item === 'object') {
        const obj = item as Record<string, unknown>;
        time = parseTimestamp(obj.time ?? obj.timestamp ?? obj.date ?? obj.datetime ?? obj.t);
        open = parsePositiveNum(obj.open ?? obj.o);
        high = parsePositiveNum(obj.high ?? obj.h);
        low = parsePositiveNum(obj.low ?? obj.l);
        close = parsePositiveNum(obj.close ?? obj.c);
        volume = parseNonNegNum(obj.volume ?? obj.vol ?? obj.v);
      }

      if (
        !Number.isFinite(time) ||
        !Number.isFinite(open) ||
        !Number.isFinite(high) ||
        !Number.isFinite(low) ||
        !Number.isFinite(close) ||
        high < low
      ) {
        skippedRows += 1;
        continue;
      }
      rawBars.push({ time, open, high, low, close, volume });
    }
  } else {
    const lines = cleanedText.split(/\r?\n/).filter((l) => l.trim().length > 0);
    if (!lines.length) {
      return {
        bars: [],
        baseTf: '1m',
        symbolGuess,
        skippedRows: 0,
        startTs: 0,
        endTs: 0,
        error: 'CSV contains no data rows.',
      };
    }

    const firstCols = lines[0].split(',').map((s) => s.trim().replace(/^["']|["']$/g, '').toLowerCase());
    const hasHeader = firstCols.some((c) =>
      ['time', 'timestamp', 'date', 'datetime', 'open', 'o', 'high', 'h', 'low', 'l', 'close', 'c'].includes(c),
    );

    const findCol = (aliases: string[], fallbackIdx: number) => {
      if (!hasHeader) return fallbackIdx;
      const idx = firstCols.findIndex((c) => aliases.includes(c));
      return idx >= 0 ? idx : -1;
    };

    const idxTime = findCol(['time', 'timestamp', 'date', 'datetime', 't'], 0);
    const idxOpen = findCol(['open', 'o'], 1);
    const idxHigh = findCol(['high', 'h'], 2);
    const idxLow = findCol(['low', 'l'], 3);
    const idxClose = findCol(['close', 'c'], 4);
    const idxVol = findCol(['volume', 'vol', 'v'], 5);

    if (idxTime < 0 || idxOpen < 0 || idxHigh < 0 || idxLow < 0 || idxClose < 0) {
      return {
        bars: [],
        baseTf: '1m',
        symbolGuess,
        skippedRows: 0,
        startTs: 0,
        endTs: 0,
        error: 'CSV header must include time/date, open, high, low, and close columns.',
      };
    }

    const startRow = hasHeader ? 1 : 0;
    if (lines.length - startRow > MAX_CUSTOM_BARS) {
      return {
        bars: [],
        baseTf: '1m',
        symbolGuess,
        skippedRows: 0,
        startTs: 0,
        endTs: 0,
        error: `Dataset exceeds the ${MAX_CUSTOM_BARS.toLocaleString('en-US')}-bar safety cap.`,
      };
    }

    for (let i = startRow; i < lines.length; i++) {
      const cols = lines[i].split(',');
      if (cols.length < 5) {
        skippedRows += 1;
        continue;
      }
      const time = parseTimestamp(cols[idxTime]);
      const open = parsePositiveNum(cols[idxOpen]);
      const high = parsePositiveNum(cols[idxHigh]);
      const low = parsePositiveNum(cols[idxLow]);
      const close = parsePositiveNum(cols[idxClose]);
      const volume = idxVol >= 0 && idxVol < cols.length ? parseNonNegNum(cols[idxVol]) : 0;

      if (
        !Number.isFinite(time) ||
        !Number.isFinite(open) ||
        !Number.isFinite(high) ||
        !Number.isFinite(low) ||
        !Number.isFinite(close) ||
        high < low
      ) {
        skippedRows += 1;
        continue;
      }
      rawBars.push({ time, open, high, low, close, volume });
    }
  }

  if (!rawBars.length) {
    return {
      bars: [],
      baseTf: '1m',
      symbolGuess,
      skippedRows,
      startTs: 0,
      endTs: 0,
      error: 'No valid OHLCV bars found in file.',
    };
  }

  rawBars.sort((a, b) => a.time - b.time);
  const deduped: OhlcvBar[] = [];
  for (let i = 0; i < rawBars.length; i++) {
    if (deduped.length && deduped[deduped.length - 1].time === rawBars[i].time) {
      deduped[deduped.length - 1] = rawBars[i];
    } else {
      deduped.push(rawBars[i]);
    }
  }

  const baseTf = detectBaseTimeframe(deduped);
  return {
    bars: deduped,
    baseTf,
    symbolGuess,
    skippedRows,
    startTs: deduped[0].time,
    endTs: deduped[deduped.length - 1].time,
  };
}

export function barsToTuples(bars: readonly OhlcvBar[]): OhlcvTuple[] {
  return bars.map((b) => [b.time, b.open, b.high, b.low, b.close, b.volume]);
}

export function tuplesToBars(tuples: readonly OhlcvTuple[]): OhlcvBar[] {
  return tuples.map((t) => ({
    time: t[0],
    open: t[1],
    high: t[2],
    low: t[3],
    close: t[4],
    volume: t[5],
  }));
}

export function extractCustomSessionDates(bars: readonly OhlcvBar[]): string[] {
  const seen = new Set<string>();
  const dates: string[] = [];
  for (let i = 0; i < bars.length; i++) {
    const d = getNyDateIso(bars[i].time);
    if (!seen.has(d)) {
      seen.add(d);
      dates.push(d);
    }
  }
  return dates;
}

function openCustomDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB is unavailable in this browser context.'));
      return;
    }
    try {
      const req = indexedDB.open(CUSTOM_OHLCV_DB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(CUSTOM_OHLCV_STORE_NAME)) {
          db.createObjectStore(CUSTOM_OHLCV_STORE_NAME, { keyPath: 'id' });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error ?? new Error('Failed to open IndexedDB.'));
      req.onblocked = () => reject(new Error('IndexedDB access is blocked.'));
    } catch (err) {
      reject(err instanceof Error ? err : new Error('IndexedDB unavailable.'));
    }
  });
}

export async function listCustomDatasets(): Promise<CustomDatasetMeta[]> {
  const db = await openCustomDb();
  try {
    return await new Promise<CustomDatasetMeta[]>((resolve, reject) => {
      const tx = db.transaction(CUSTOM_OHLCV_STORE_NAME, 'readonly');
      const store = tx.objectStore(CUSTOM_OHLCV_STORE_NAME);
      const req = store.getAll();
      req.onsuccess = () => {
        const rows = Array.isArray(req.result) ? (req.result as StoredCustomDataset[]) : [];
        const metas: CustomDatasetMeta[] = rows
          .map(({ tuples: _tuples, ...meta }) => meta)
          .sort((a, b) => b.createdAt - a.createdAt);
        resolve(metas);
      };
      req.onerror = () => reject(req.error ?? new Error('Failed to list datasets.'));
    });
  } finally {
    db.close();
  }
}

export async function saveCustomDataset(dataset: StoredCustomDataset): Promise<void> {
  const db = await openCustomDb();
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(CUSTOM_OHLCV_STORE_NAME, 'readwrite');
      const store = tx.objectStore(CUSTOM_OHLCV_STORE_NAME);
      store.put(dataset);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error('Failed to save dataset.'));
      tx.onabort = () => reject(tx.error ?? new Error('Dataset save aborted.'));
    });
  } finally {
    db.close();
  }
}

export async function loadCustomDataset(id: string): Promise<StoredCustomDataset | null> {
  const db = await openCustomDb();
  try {
    return await new Promise<StoredCustomDataset | null>((resolve, reject) => {
      const tx = db.transaction(CUSTOM_OHLCV_STORE_NAME, 'readonly');
      const store = tx.objectStore(CUSTOM_OHLCV_STORE_NAME);
      const req = store.get(id);
      req.onsuccess = () => resolve((req.result as StoredCustomDataset | undefined) ?? null);
      req.onerror = () => reject(req.error ?? new Error('Failed to load dataset.'));
    });
  } finally {
    db.close();
  }
}

export async function deleteCustomDataset(id: string): Promise<void> {
  const db = await openCustomDb();
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(CUSTOM_OHLCV_STORE_NAME, 'readwrite');
      const store = tx.objectStore(CUSTOM_OHLCV_STORE_NAME);
      store.delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error('Failed to delete dataset.'));
      tx.onabort = () => reject(tx.error ?? new Error('Dataset delete aborted.'));
    });
  } finally {
    db.close();
  }
}
