import { getNyDateIso, getNyMinutesOfDay } from './sessionWindows';
import { toOhlcvBars, type LsmcColumnarBars } from '../../lib/market-data/lsmcDecoder';
import type { PracticeDataRequest, PracticeDataResponse } from '../../lib/market-data/practiceData.worker';

export type OhlcvTuple = [number, number, number, number, number, number];

export interface OhlcvBar {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export type NdxTimeframe = '1m' | '5m' | '15m' | '1h' | '4h' | '1d';

export interface NdxMonthMeta {
  month: string;
  bars: number;
  low: number;
  high: number;
  firstEpoch: number;
  lastEpoch: number;
}

export interface SessionBookmark {
  dateIso: string;
  label: string;
  nyRangePoints: number;
  high: number;
  low: number;
  startEpoch: number;
  endEpoch: number;
}

export interface NdxManifest {
  symbol: string;
  feedSymbol: string;
  source: string;
  generatedAt: string;
  total1mBars: number;
  dateRange: { from: string; to: string };
  months: NdxMonthMeta[];
  quarters?: Array<{ quarter: string; bars: number; low: number; high: number; firstEpoch: number; lastEpoch: number }>;
  years?: Array<{ year: string; bars: number; low: number; high: number; firstEpoch: number; lastEpoch: number }>;
  bookmarks: SessionBookmark[];
}

const DB_NAME = 'learnsmc-ndx100-v1';
const DB_VERSION = 1;
const STORE_NAME = 'chunks';
const DATA_BASE_URL = '/data/ndx100';
const ENABLE_R2_NDX100 = import.meta.env?.VITE_ENABLE_R2_NDX100 === 'true';

const memoryCache = new Map<string, unknown>();
const inflightRequests = new Map<string, Promise<unknown>>();
let manifestCache: NdxManifest | null = null;
let dbPromise: Promise<IDBDatabase | null> | null = null;
let usingFallback = false;
const fallbackDatasets: Partial<Record<NdxTimeframe, OhlcvBar[]>> = {};
const columnarDatasets: Partial<Record<NdxTimeframe, LsmcColumnarBars>> = {};

let practiceWorker: Worker | null = null;
let nextWorkerReqId = 1;
const pendingWorkerReqs = new Map<
  number,
  { resolve: (res: PracticeDataResponse) => void; reject: (err: Error) => void }
>();

function getPracticeWorker(): Worker | null {
  if (
    typeof window === 'undefined' ||
    typeof Worker === 'undefined' ||
    typeof DecompressionStream === 'undefined'
  ) {
    return null;
  }
  if (!practiceWorker) {
    practiceWorker = new Worker(
      new URL('../../lib/market-data/practiceData.worker.ts', import.meta.url),
      { type: 'module' },
    );
    practiceWorker.onmessage = (ev: MessageEvent<PracticeDataResponse>) => {
      const msg = ev.data;
      const pending = pendingWorkerReqs.get(msg.id);
      if (!pending) return;
      pendingWorkerReqs.delete(msg.id);
      if (msg.ok) pending.resolve(msg);
      else pending.reject(new Error('error' in msg ? msg.error : 'Worker request failed'));
    };
    practiceWorker.onerror = (ev) => {
      const err = new Error(ev.message || 'Practice data worker error');
      for (const p of pendingWorkerReqs.values()) p.reject(err);
      pendingWorkerReqs.clear();
      practiceWorker = null;
    };
  }
  return practiceWorker;
}

function callPracticeWorker(req: { type: 'loadTimeframe'; tf: NdxTimeframe }): Promise<PracticeDataResponse> {
  const w = getPracticeWorker();
  if (!w) return Promise.reject(new Error('Practice worker unavailable'));
  const id = nextWorkerReqId++;
  return new Promise<PracticeDataResponse>((resolve, reject) => {
    pendingWorkerReqs.set(id, { resolve, reject });
    const payload: PracticeDataRequest = { id, ...req };
    w.postMessage(payload);
  });
}

export function getCachedNdxColumnar(tf: NdxTimeframe): LsmcColumnarBars | null {
  return columnarDatasets[tf] ?? null;
}

function openChunkDb(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null);
  if (dbPromise) return dbPromise;
  dbPromise = new Promise<IDBDatabase | null>((resolve) => {
    try {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
      req.onblocked = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
  return dbPromise;
}

async function idbGet<T>(key: string): Promise<T | null> {
  if (memoryCache.has(key)) return memoryCache.get(key) as T;
  const db = await openChunkDb();
  if (!db) return null;
  return new Promise<T | null>((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(key);
      req.onsuccess = () => {
        if (req.result !== undefined) {
          memoryCache.set(key, req.result);
          resolve(req.result as T);
        } else {
          resolve(null);
        }
      };
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function idbSet<T>(key: string, value: T): Promise<void> {
  memoryCache.set(key, value);
  const db = await openChunkDb();
  if (!db) return;
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.put(value, key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
      tx.onabort = () => resolve();
    } catch {
      resolve();
    }
  });
}

async function fetchJsonCached<T>(relPath: string, persistInIdb = true): Promise<T> {
  if (memoryCache.has(relPath)) return memoryCache.get(relPath) as T;
  const existing = inflightRequests.get(relPath);
  if (existing) return existing as Promise<T>;

  const task = (async (): Promise<T> => {
    if (persistInIdb) {
      const cached = await idbGet<T>(relPath);
      if (cached !== null) return cached;
    }
    const res = await fetch(`${DATA_BASE_URL}/${relPath}`);
    if (!res.ok) {
      throw new Error(`Failed to load ${DATA_BASE_URL}/${relPath} (${res.status})`);
    }
    const data = (await res.json()) as T;
    if (persistInIdb) {
      await idbSet(relPath, data);
    } else {
      memoryCache.set(relPath, data);
    }
    return data;
  })().finally(() => {
    inflightRequests.delete(relPath);
  });

  inflightRequests.set(relPath, task);
  return task;
}

function unpackTuples(tuples: readonly OhlcvTuple[]): OhlcvBar[] {
  const out = new Array<OhlcvBar>(tuples.length);
  for (let i = 0; i < tuples.length; i++) {
    const [time, open, high, low, close, volume] = tuples[i];
    out[i] = { time, open, high, low, close, volume };
  }
  return out;
}

function listMonthKeys(startEpoch: number, endEpoch: number): string[] {
  const start = new Date(startEpoch * 1000);
  const end = new Date(endEpoch * 1000);
  let y = start.getUTCFullYear();
  let m = start.getUTCMonth() + 1;
  const ey = end.getUTCFullYear();
  const em = end.getUTCMonth() + 1;
  const keys: string[] = [];
  while (y < ey || (y === ey && m <= em)) {
    keys.push(`${y}-${String(m).padStart(2, '0')}`);
    m += 1;
    if (m > 12) {
      m = 1;
      y += 1;
    }
  }
  return keys;
}

function listQuarterKeys(startEpoch: number, endEpoch: number): string[] {
  const start = new Date(startEpoch * 1000);
  const end = new Date(endEpoch * 1000);
  let y = start.getUTCFullYear();
  let q = Math.floor(start.getUTCMonth() / 3) + 1;
  const ey = end.getUTCFullYear();
  const eq = Math.floor(end.getUTCMonth() / 3) + 1;
  const keys: string[] = [];
  while (y < ey || (y === ey && q <= eq)) {
    keys.push(`${y}-Q${q}`);
    q += 1;
    if (q > 4) {
      q = 1;
      y += 1;
    }
  }
  return keys;
}

function listYearKeys(startEpoch: number, endEpoch: number): string[] {
  const sy = new Date(startEpoch * 1000).getUTCFullYear();
  const ey = new Date(endEpoch * 1000).getUTCFullYear();
  const keys: string[] = [];
  for (let y = sy; y <= ey; y++) keys.push(String(y));
  return keys;
}

function resolveChunkPaths(
  tf: NdxTimeframe,
  startEpoch: number,
  endEpoch: number,
  manifest: NdxManifest,
): string[] {
  if (tf === '1h' || tf === '4h' || tf === '1d') {
    return [`${tf}/all.json`];
  }
  if (tf === '1m') {
    const available = new Set(manifest.months.map((m) => m.month));
    return listMonthKeys(startEpoch, endEpoch)
      .filter((k) => available.has(k))
      .map((k) => `1m/${k}.json`);
  }
  if (tf === '5m') {
    const available = manifest.quarters ? new Set(manifest.quarters.map((q) => q.quarter)) : null;
    return listQuarterKeys(startEpoch, endEpoch)
      .filter((k) => !available || available.has(k))
      .map((k) => `5m/${k}.json`);
  }
  const availableYears = manifest.years ? new Set(manifest.years.map((y) => y.year)) : null;
  return listYearKeys(startEpoch, endEpoch)
    .filter((k) => !availableYears || availableYears.has(k))
    .map((k) => `15m/${k}.json`);
}

function nyLocalToEpochSec(dateIso: string, hhmm: string): number {
  const [y, m, d] = dateIso.split('-').map(Number);
  const [hh, mm] = hhmm.split(':').map(Number);
  const approxUtc = Date.UTC(y, m - 1, d, hh, mm, 0);
  const fmt = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/New_York',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  });
  const parts = fmt.formatToParts(new Date(approxUtc));
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value ?? 0);
  const nyRenderedUtc = Date.UTC(get('year'), get('month') - 1, get('day'), get('hour') % 24, get('minute'), 0);
  const offsetMs = approxUtc - nyRenderedUtc;
  return Math.floor((approxUtc + offsetMs) / 1000);
}

function prevUtcDateIso(dateIso: string): string {
  const [y, m, d] = dateIso.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d - 1)).toISOString().slice(0, 10);
}

interface PracticeDatasetJson {
  symbol?: string;
  source?: string;
  bars: Array<{ time: number; open: number; high: number; low: number; close: number; volume?: number }>;
}

export function sanitizeRollGapBars(
  bars: readonly OhlcvBar[],
  atrPeriod = 14,
  maxRangeAtrMult = 10,
): OhlcvBar[] {
  if (!bars.length) return [];
  const clean: OhlcvBar[] = [];
  const trWindow: number[] = [];
  let trSum = 0;

  for (let i = 0; i < bars.length; i++) {
    const b = bars[i];
    const range = b.high - b.low;
    const prevClose = clean.length > 0 ? clean[clean.length - 1].close : b.open;
    const tr = Math.max(range, Math.abs(b.high - prevClose), Math.abs(b.low - prevClose));

    if (trWindow.length >= atrPeriod) {
      const atr = trSum / trWindow.length;
      if (atr > 0 && range > maxRangeAtrMult * atr) {
        continue;
      }
    }

    clean.push(b);
    trWindow.push(tr);
    trSum += tr;
    if (trWindow.length > atrPeriod) {
      trSum -= trWindow.shift() ?? 0;
    }
  }

  return clean;
}

function normalizeDatasetBars(raw: PracticeDatasetJson['bars']): OhlcvBar[] {
  const out = raw
    .map((b) => ({
      time: b.time,
      open: b.open,
      high: b.high,
      low: b.low,
      close: b.close,
      volume: b.volume ?? 0,
    }))
    .sort((a, b) => a.time - b.time);
  const deduped: OhlcvBar[] = [];
  let last = -1;
  for (const b of out) {
    if (b.time > last) {
      deduped.push(b);
      last = b.time;
    }
  }
  return sanitizeRollGapBars(deduped);
}

function buildFallbackBookmarks(bars: readonly OhlcvBar[], limit = 12): SessionBookmark[] {
  const byNyDay = new Map<string, { high: number; low: number; startEpoch: number; endEpoch: number; nyBars: number }>();
  for (const b of bars) {
    const min = getNyMinutesOfDay(b.time);
    if (min < 510 || min >= 960) continue;
    const dateIso = getNyDateIso(b.time);
    let acc = byNyDay.get(dateIso);
    if (!acc) {
      acc = { high: b.high, low: b.low, startEpoch: b.time, endEpoch: b.time, nyBars: 1 };
      byNyDay.set(dateIso, acc);
    } else {
      if (b.high > acc.high) acc.high = b.high;
      if (b.low < acc.low) acc.low = b.low;
      if (b.time < acc.startEpoch) acc.startEpoch = b.time;
      if (b.time > acc.endEpoch) acc.endEpoch = b.time;
      acc.nyBars += 1;
    }
  }
  const list: SessionBookmark[] = [];
  for (const [dateIso, acc] of byNyDay.entries()) {
    if (acc.nyBars < 12) continue;
    const range = Math.round((acc.high - acc.low) * 100) / 100;
    list.push({
      dateIso,
      label: `NY Session · ${dateIso} (${range.toFixed(0)} pts)`,
      nyRangePoints: range,
      high: Math.round(acc.high * 100) / 100,
      low: Math.round(acc.low * 100) / 100,
      startEpoch: acc.startEpoch,
      endEpoch: acc.endEpoch,
    });
  }
  list.sort((a, b) => b.nyRangePoints - a.nyRangePoints);
  return list.slice(0, limit);
}

async function loadLsmcV2Datasets(): Promise<boolean> {
  if (!getPracticeWorker()) return false;
  try {
    const tfs: NdxTimeframe[] = ['1m', '5m', '15m', '1h', '4h', '1d'];
    const responses = await Promise.all(
      tfs.map((tf) => callPracticeWorker({ type: 'loadTimeframe', tf })),
    );
    for (let i = 0; i < tfs.length; i++) {
      const res = responses[i];
      if (!res.ok || res.type !== 'loadTimeframe' || res.data.barCount === 0) {
        return false;
      }
      columnarDatasets[tfs[i]] = res.data;
      fallbackDatasets[tfs[i]] = toOhlcvBars(res.data);
    }
    return true;
  } catch {
    return false;
  }
}

async function buildFallbackManifest(): Promise<NdxManifest> {
  let usedLsmcV2 = await loadLsmcV2Datasets();

  if (!usedLsmcV2) {
    const fetchDataset = async (url: string): Promise<OhlcvBar[]> => {
      try {
        const r = await fetch(url);
        if (!r.ok) return [];
        const json = (await r.json()) as PracticeDatasetJson;
        return normalizeDatasetBars(json.bars || []);
      } catch {
        return [];
      }
    };

    const [bars1m, bars5m, bars15m, bars1d4y] = await Promise.all([
      fetchDataset('/data/practice-v2/datasets/nq-1m-7d.json'),
      fetchDataset('/data/practice-v2/datasets/nq-5m-60d.json'),
      fetchDataset('/data/practice-v2/datasets/nq-15m-60d.json'),
      fetchDataset('/data/practice-v2/datasets/nq-1d-4y.json'),
    ]);

    const bars1h = aggregate1mBars(bars15m, 60);
    const bars4h = aggregate1mBars(bars15m, 240);
    const bars1d = bars1d4y.length ? bars1d4y : aggregate1mBars(bars15m, 1440);

    fallbackDatasets['1m'] = bars1m;
    fallbackDatasets['5m'] = bars5m;
    fallbackDatasets['15m'] = bars15m;
    fallbackDatasets['1h'] = bars1h;
    fallbackDatasets['4h'] = bars4h;
    fallbackDatasets['1d'] = bars1d;
  }

  usingFallback = true;
  const bars1m = fallbackDatasets['1m'] ?? [];
  const bars5m = fallbackDatasets['5m'] ?? [];
  const bars15m = fallbackDatasets['15m'] ?? [];

  const refBars = bars5m.length ? bars5m : bars15m.length ? bars15m : bars1m;
  const monthMap = new Map<string, { bars: number; low: number; high: number; firstEpoch: number; lastEpoch: number }>();
  for (const b of refBars) {
    const m = new Date(b.time * 1000).toISOString().slice(0, 7);
    const cur = monthMap.get(m);
    if (!cur) {
      monthMap.set(m, { bars: 1, low: b.low, high: b.high, firstEpoch: b.time, lastEpoch: b.time });
    } else {
      cur.bars += 1;
      if (b.low < cur.low) cur.low = b.low;
      if (b.high > cur.high) cur.high = b.high;
      if (b.time < cur.firstEpoch) cur.firstEpoch = b.time;
      if (b.time > cur.lastEpoch) cur.lastEpoch = b.time;
    }
  }
  const months: NdxMonthMeta[] = [...monthMap.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([month, st]) => ({ month, ...st }));

  const firstTime = refBars[0]?.time ?? 0;
  const lastTime = refBars[refBars.length - 1]?.time ?? 0;
  return {
    symbol: 'NQ=F',
    feedSymbol: usedLsmcV2 ? 'NQ=F (LSMC v2)' : 'NQ=F (Dev Seed)',
    source: usedLsmcV2
      ? 'LSMC v2 binary NQ=F practice-v2 datasets'
      : 'Yahoo Finance NQ=F practice-v2 datasets (dev fallback)',
    generatedAt: new Date().toISOString(),
    total1mBars: bars1m.length,
    dateRange: {
      from: firstTime ? new Date(firstTime * 1000).toISOString().slice(0, 10) : '',
      to: lastTime ? new Date(lastTime * 1000).toISOString().slice(0, 10) : '',
    },
    months,
    bookmarks: buildFallbackBookmarks(bars1m.length ? bars1m : bars5m, 12),
  };
}

export async function loadNdxManifest(): Promise<NdxManifest> {
  if (manifestCache) return manifestCache;
  if (ENABLE_R2_NDX100) {
    try {
      const res = await fetch(`${DATA_BASE_URL}/manifest.json`);
      if (res.ok) {
        const manifest = (await res.json()) as NdxManifest;
        manifestCache = manifest;
        memoryCache.set('manifest.json', manifest);
        return manifest;
      }
    } catch {
      // Fall through to practice-v2 real NQ=F dev fallback
    }
  }
  const fallback = await buildFallbackManifest();
  manifestCache = fallback;
  return fallback;
}

export async function loadNdxBars(
  tf: NdxTimeframe,
  startEpoch: number,
  endEpoch: number,
): Promise<OhlcvBar[]> {
  const manifest = await loadNdxManifest();
  if (usingFallback) {
    const list = fallbackDatasets[tf] ?? [];
    return list.filter((b) => b.time >= startEpoch && b.time <= endEpoch);
  }
  const paths = resolveChunkPaths(tf, startEpoch, endEpoch, manifest);
  if (!paths.length) return [];

  const chunkLists = await Promise.all(
    paths.map(async (p) => {
      try {
        return await fetchJsonCached<OhlcvTuple[]>(p, true);
      } catch {
        return [] as OhlcvTuple[];
      }
    }),
  );

  const filtered: OhlcvTuple[] = [];
  for (const tuples of chunkLists) {
    for (let i = 0; i < tuples.length; i++) {
      const t = tuples[i][0];
      if (t >= startEpoch && t <= endEpoch) {
        filtered.push(tuples[i]);
      }
    }
  }
  filtered.sort((a, b) => a[0] - b[0]);
  return sanitizeRollGapBars(unpackTuples(filtered));
}

export async function loadContinuousNdxHistory(tf: NdxTimeframe): Promise<{
  bars: OhlcvBar[];
  earliestLoadedEpoch: number;
  hasMoreEarlier: boolean;
  manifest: NdxManifest;
}> {
  const manifest = await loadNdxManifest();
  if (usingFallback) {
    const list = (fallbackDatasets[tf] ?? []).slice();
    return { bars: list, earliestLoadedEpoch: list[0]?.time ?? 0, hasMoreEarlier: false, manifest };
  }

  let chunkPaths: string[] = [];
  let hasMoreEarlier = false;
  if (tf === '1h' || tf === '4h' || tf === '1d') {
    chunkPaths = [`${tf}/all.json`];
  } else {
    const list =
      tf === '1m'
        ? manifest.months.map((m) => `1m/${m.month}.json`)
        : tf === '5m'
          ? (manifest.quarters ?? []).map((q) => `5m/${q.quarter}.json`)
          : (manifest.years ?? []).map((y) => `15m/${y.year}.json`);
    chunkPaths = list.slice(-2);
    hasMoreEarlier = list.length > chunkPaths.length;
  }

  const chunkLists = await Promise.all(
    chunkPaths.map((p) => fetchJsonCached<OhlcvTuple[]>(p, true).catch(() => [] as OhlcvTuple[])),
  );
  const merged = chunkLists.flat().sort((a, b) => a[0] - b[0]);
  const deduped: OhlcvTuple[] = [];
  let lastT = -1;
  for (const t of merged) {
    if (t[0] > lastT) {
      deduped.push(t);
      lastT = t[0];
    }
  }
  const bars = sanitizeRollGapBars(unpackTuples(deduped));
  return { bars, earliestLoadedEpoch: bars[0]?.time ?? 0, hasMoreEarlier, manifest };
}

/** Lazy-load the next earlier R2 shard prior to `beforeEpoch` when panning left. */
export async function loadEarlierNdxChunk(
  tf: NdxTimeframe,
  beforeEpoch: number,
): Promise<{ bars: OhlcvBar[]; hasMoreEarlier: boolean }> {
  const manifest = await loadNdxManifest();
  if (usingFallback || tf === '1h' || tf === '4h' || tf === '1d') {
    return { bars: [], hasMoreEarlier: false };
  }
  const items =
    tf === '1m'
      ? manifest.months.map((m) => ({ path: `1m/${m.month}.json`, firstEpoch: m.firstEpoch }))
      : tf === '5m'
        ? (manifest.quarters ?? []).map((q) => ({ path: `5m/${q.quarter}.json`, firstEpoch: q.firstEpoch }))
        : (manifest.years ?? []).map((y) => ({ path: `15m/${y.year}.json`, firstEpoch: y.firstEpoch }));
  const earlier = items.filter((x) => x.firstEpoch < beforeEpoch).sort((a, b) => a.firstEpoch - b.firstEpoch);
  if (!earlier.length) return { bars: [], hasMoreEarlier: false };
  try {
    const tuples = await fetchJsonCached<OhlcvTuple[]>(earlier[earlier.length - 1].path, true);
    return {
      bars: sanitizeRollGapBars(unpackTuples(tuples.filter((t) => t[0] < beforeEpoch).sort((a, b) => a[0] - b[0]))),
      hasMoreEarlier: earlier.length > 1,
    };
  } catch {
    return { bars: [], hasMoreEarlier: false };
  }
}

function shiftUtcDateIso(dateIso: string, deltaDays: number): string {
  const [y, m, d] = dateIso.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d + deltaDays)).toISOString().slice(0, 10);
}

/**
 * Load a complete NY trading session for `dateIso` (YYYY-MM-DD):
 * - 1m / 5m / 15m: `dateIso - 1d 18:00 ET` through `dateIso 17:00 ET`
 * - 1h / 4h / 1d: expanded multi-day/multi-month lookback so HTF candles have context
 */
export async function loadNdxSession(dateIso: string, tf: NdxTimeframe): Promise<OhlcvBar[]> {
  if (tf === '1d') {
    const startEpoch = nyLocalToEpochSec(shiftUtcDateIso(dateIso, -180), '00:00');
    const endEpoch = nyLocalToEpochSec(shiftUtcDateIso(dateIso, 2), '23:59');
    return loadNdxBars(tf, startEpoch, endEpoch);
  }
  if (tf === '4h') {
    const startEpoch = nyLocalToEpochSec(shiftUtcDateIso(dateIso, -21), '00:00');
    const endEpoch = nyLocalToEpochSec(shiftUtcDateIso(dateIso, 1), '23:59');
    return loadNdxBars(tf, startEpoch, endEpoch);
  }
  if (tf === '1h') {
    const startEpoch = nyLocalToEpochSec(shiftUtcDateIso(dateIso, -7), '00:00');
    const endEpoch = nyLocalToEpochSec(shiftUtcDateIso(dateIso, 1), '23:59');
    return loadNdxBars(tf, startEpoch, endEpoch);
  }
  const startEpoch = nyLocalToEpochSec(prevUtcDateIso(dateIso), '18:00');
  const endEpoch = nyLocalToEpochSec(dateIso, '17:00');
  return loadNdxBars(tf, startEpoch, endEpoch);
}

export async function listValidIntradaySessionDates(): Promise<string[]> {
  const manifest = await loadNdxManifest();
  let bars5m: readonly OhlcvBar[] = [];
  if (usingFallback) {
    bars5m = fallbackDatasets['5m'] ?? fallbackDatasets['15m'] ?? [];
  } else if (manifest.months.length > 0) {
    const first = manifest.months[0].firstEpoch;
    const last = manifest.months[manifest.months.length - 1].lastEpoch;
    bars5m = await loadNdxBars('5m', first, last);
  }

  const nyCounts = new Map<string, number>();
  for (let i = 0; i < bars5m.length; i++) {
    const b = bars5m[i];
    const min = getNyMinutesOfDay(b.time);
    if (min < 8 * 60 + 30 || min >= 16 * 60) continue;
    const dateIso = getNyDateIso(b.time);
    const [y, m, d] = dateIso.split('-').map(Number);
    const dow = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
    if (dow === 0 || dow === 6) continue;
    nyCounts.set(dateIso, (nyCounts.get(dateIso) ?? 0) + 1);
  }

  const valid = Array.from(nyCounts.entries())
    .filter(([, count]) => count >= 24)
    .map(([dateIso]) => dateIso)
    .sort();

  if (valid.length > 0) return valid;
  return manifest.bookmarks.map((b) => b.dateIso).filter(Boolean).sort();
}

export async function pickRandomNdxSession(
  tf: NdxTimeframe,
  excludeDate?: string,
): Promise<{ dateIso: string; bars: OhlcvBar[] }> {
  const manifest = await loadNdxManifest();
  const candidates = manifest.bookmarks
    .map((b) => b.dateIso)
    .filter((d) => d !== excludeDate);

  const pool = candidates.length
    ? candidates
    : manifest.bookmarks.map((b) => b.dateIso);

  if (pool.length > 0) {
    const picked = pool[Math.floor(Math.random() * pool.length)];
    const bars = await loadNdxSession(picked, tf);
    if (bars.length > 0) {
      return { dateIso: picked, bars };
    }
  }

  // Fallback to scanning the latest available month
  const latest = manifest.months[manifest.months.length - 1];
  if (!latest) return { dateIso: manifest.dateRange.to, bars: [] };
  const barsInMonth = await loadNdxBars(tf, latest.firstEpoch, latest.lastEpoch);
  const days = Array.from(
    new Set(barsInMonth.map((b) => new Date(b.time * 1000).toISOString().slice(0, 10))),
  ).filter((d) => d !== excludeDate);
  const chosenDay = days[Math.floor(Math.random() * days.length)] ?? latest.month + '-15';
  return { dateIso: chosenDay, bars: await loadNdxSession(chosenDay, tf) };
}

/** Deterministically aggregate 1-minute bars into `tfMins`-minute buckets. */
export function aggregate1mBars(bars1m: readonly OhlcvBar[], tfMins: number): OhlcvBar[] {
  if (!bars1m.length || tfMins <= 1) return bars1m.slice();
  const bucketSec = tfMins * 60;
  const out: OhlcvBar[] = [];
  let curBucket = -1;
  let cur: OhlcvBar | null = null;

  for (let i = 0; i < bars1m.length; i++) {
    const b = bars1m[i];
    const bucket = Math.floor(b.time / bucketSec) * bucketSec;
    if (bucket !== curBucket) {
      if (cur) out.push(cur);
      curBucket = bucket;
      cur = {
        time: bucket,
        open: b.open,
        high: b.high,
        low: b.low,
        close: b.close,
        volume: b.volume,
      };
    } else if (cur) {
      if (b.high > cur.high) cur.high = b.high;
      if (b.low < cur.low) cur.low = b.low;
      cur.close = b.close;
      cur.volume = Math.round((cur.volume + b.volume) * 10000) / 10000;
    }
  }
  if (cur) out.push(cur);
  return out;
}
