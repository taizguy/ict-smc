import type { NdxTimeframe } from '../../data/marketData/ndx100Store';
import { decodeLsmcV2, type LsmcColumnarBars } from './lsmcDecoder';

export interface LsmcDatasetMetaV2 {
  url: string;
  tickScale: number;
  startTs: number;
  endTs: number;
  barCount: number;
  rawBytes: number;
  gzBytes: number;
  sha256: string;
}

export interface LsmcManifestV2 {
  version: number;
  tickScale: number;
  generatedAt?: string;
  datasets: Record<string, LsmcDatasetMetaV2>;
}

export interface OhlcM4Result {
  bucketCount: number;
  tickScale: number;
  firstTs: Uint32Array;
  firstOpen: Int32Array;
  maxHigh: Int32Array;
  minLow: Int32Array;
  lastClose: Int32Array;
  sumVol: Float64Array;
  startIdx: Uint32Array;
  endIdx: Uint32Array;
}

export type PracticeDataRequest =
  | { id: number; type: 'loadManifest' }
  | { id: number; type: 'loadTimeframe'; tf: NdxTimeframe }
  | {
      id: number;
      type: 'decimateM4';
      ts: Uint32Array;
      open: Int32Array;
      high: Int32Array;
      low: Int32Array;
      close: Int32Array;
      volume: Float64Array;
      tickScale: number;
      startIdx: number;
      endIdx: number;
      plotWidthPx: number;
    };

export type PracticeDataResponse =
  | { id: number; ok: true; type: 'loadManifest'; manifest: LsmcManifestV2 }
  | { id: number; ok: true; type: 'loadTimeframe'; data: LsmcColumnarBars }
  | { id: number; ok: true; type: 'decimateM4'; m4: OhlcM4Result }
  | { id: number; ok: false; error: string };

const TF_TO_DATASET: Record<NdxTimeframe, { id: string; aggMins: number }> = {
  '1m': { id: 'nq-1m-7d', aggMins: 1 },
  '5m': { id: 'nq-5m-60d', aggMins: 5 },
  '15m': { id: 'nq-15m-60d', aggMins: 15 },
  '1h': { id: 'nq-15m-60d', aggMins: 60 },
  '4h': { id: 'nq-15m-60d', aggMins: 240 },
  '1d': { id: 'nq-1d-4y', aggMins: 1440 },
};

export function dedupeAndSanitizeColumnar(
  col: LsmcColumnarBars,
  atrPeriod = 14,
  maxRangeAtrMult = 10,
): LsmcColumnarBars {
  const n = col.barCount;
  if (n === 0) return col;

  const keepIdx = new Int32Array(n);
  let kept = 0;
  let lastTs = -1;
  const trWindow = new Float64Array(atrPeriod);
  let trCount = 0;
  let trHead = 0;
  let trSum = 0;
  let prevClose = 0;

  for (let i = 0; i < n; i++) {
    const t = col.ts[i];
    if (t <= lastTs) continue;
    lastTs = t;

    const o = col.open[i];
    const h = col.high[i];
    const l = col.low[i];
    const c = col.close[i];
    const range = h - l;
    const pc = kept > 0 ? prevClose : o;
    const d1 = Math.abs(h - pc);
    const d2 = Math.abs(l - pc);
    const tr = range >= d1 ? (range >= d2 ? range : d2) : d1 >= d2 ? d1 : d2;

    if (trCount >= atrPeriod) {
      const atr = trSum / trCount;
      if (atr > 0 && range > maxRangeAtrMult * atr) {
        continue;
      }
    }

    keepIdx[kept++] = i;
    prevClose = c;
    if (trCount < atrPeriod) {
      trWindow[trCount++] = tr;
      trSum += tr;
    } else {
      trSum -= trWindow[trHead];
      trWindow[trHead] = tr;
      trSum += tr;
      trHead = (trHead + 1) % atrPeriod;
    }
  }

  const ts = new Uint32Array(kept);
  const open = new Int32Array(kept);
  const high = new Int32Array(kept);
  const low = new Int32Array(kept);
  const close = new Int32Array(kept);
  const volume = new Float64Array(kept);

  for (let i = 0; i < kept; i++) {
    const src = keepIdx[i];
    ts[i] = col.ts[src];
    open[i] = col.open[src];
    high[i] = col.high[src];
    low[i] = col.low[src];
    close[i] = col.close[src];
    volume[i] = col.volume[src];
  }

  return {
    version: col.version,
    tickScale: col.tickScale,
    barCount: kept,
    baseTs: kept > 0 ? ts[0] : col.baseTs,
    ts,
    open,
    high,
    low,
    close,
    volume,
  };
}

export function aggregateColumnarBars(col: LsmcColumnarBars, tfMins: number): LsmcColumnarBars {
  const n = col.barCount;
  if (n === 0 || tfMins <= 1) return col;
  const bucketSec = tfMins * 60;

  // Count distinct buckets in pass 1
  let bucketCount = 0;
  let curBucket = -1;
  for (let i = 0; i < n; i++) {
    const b = Math.floor(col.ts[i] / bucketSec) * bucketSec;
    if (b !== curBucket) {
      bucketCount++;
      curBucket = b;
    }
  }

  const ts = new Uint32Array(bucketCount);
  const open = new Int32Array(bucketCount);
  const high = new Int32Array(bucketCount);
  const low = new Int32Array(bucketCount);
  const close = new Int32Array(bucketCount);
  const volume = new Float64Array(bucketCount);

  let outIdx = -1;
  curBucket = -1;
  for (let i = 0; i < n; i++) {
    const b = Math.floor(col.ts[i] / bucketSec) * bucketSec;
    if (b !== curBucket) {
      curBucket = b;
      outIdx++;
      ts[outIdx] = b;
      open[outIdx] = col.open[i];
      high[outIdx] = col.high[i];
      low[outIdx] = col.low[i];
      close[outIdx] = col.close[i];
      volume[outIdx] = col.volume[i];
    } else {
      if (col.high[i] > high[outIdx]) high[outIdx] = col.high[i];
      if (col.low[i] < low[outIdx]) low[outIdx] = col.low[i];
      close[outIdx] = col.close[i];
      volume[outIdx] = Math.round((volume[outIdx] + col.volume[i]) * 10000) / 10000;
    }
  }

  return {
    version: col.version,
    tickScale: col.tickScale,
    barCount: bucketCount,
    baseTs: bucketCount > 0 ? ts[0] : col.baseTs,
    ts,
    open,
    high,
    low,
    close,
    volume,
  };
}

export function decimateOhlcM4(
  col: Pick<LsmcColumnarBars, 'ts' | 'open' | 'high' | 'low' | 'close' | 'volume' | 'tickScale'>,
  rawStartIdx: number,
  rawEndIdx: number,
  plotWidthPx: number,
): OhlcM4Result {
  const n = col.ts.length;
  if (n === 0) {
    return {
      bucketCount: 0,
      tickScale: col.tickScale,
      firstTs: new Uint32Array(0),
      firstOpen: new Int32Array(0),
      maxHigh: new Int32Array(0),
      minLow: new Int32Array(0),
      lastClose: new Int32Array(0),
      sumVol: new Float64Array(0),
      startIdx: new Uint32Array(0),
      endIdx: new Uint32Array(0),
    };
  }

  const sIdx = Math.max(0, Math.min(n - 1, Math.floor(rawStartIdx)));
  const eIdx = Math.max(sIdx, Math.min(n - 1, Math.floor(rawEndIdx)));
  const visibleCount = eIdx - sIdx + 1;
  const maxBuckets = Math.max(1, Math.floor(plotWidthPx));
  const bucketCount = visibleCount <= maxBuckets ? visibleCount : maxBuckets;

  const firstTs = new Uint32Array(bucketCount);
  const firstOpen = new Int32Array(bucketCount);
  const maxHigh = new Int32Array(bucketCount);
  const minLow = new Int32Array(bucketCount);
  const lastClose = new Int32Array(bucketCount);
  const sumVol = new Float64Array(bucketCount);
  const startIdxArr = new Uint32Array(bucketCount);
  const endIdxArr = new Uint32Array(bucketCount);

  if (visibleCount <= maxBuckets) {
    for (let b = 0; b < visibleCount; b++) {
      const i = sIdx + b;
      firstTs[b] = col.ts[i];
      firstOpen[b] = col.open[i];
      maxHigh[b] = col.high[i];
      minLow[b] = col.low[i];
      lastClose[b] = col.close[i];
      sumVol[b] = col.volume[i];
      startIdxArr[b] = i;
      endIdxArr[b] = i;
    }
  } else {
    for (let b = 0; b < bucketCount; b++) {
      const bStart = sIdx + Math.floor((b * visibleCount) / bucketCount);
      const bEnd = sIdx + Math.floor(((b + 1) * visibleCount) / bucketCount) - 1;
      let hi = col.high[bStart];
      let lo = col.low[bStart];
      let vol = col.volume[bStart];
      for (let i = bStart + 1; i <= bEnd; i++) {
        if (col.high[i] > hi) hi = col.high[i];
        if (col.low[i] < lo) lo = col.low[i];
        vol += col.volume[i];
      }
      firstTs[b] = col.ts[bStart];
      firstOpen[b] = col.open[bStart];
      maxHigh[b] = hi;
      minLow[b] = lo;
      lastClose[b] = col.close[bEnd];
      sumVol[b] = vol;
      startIdxArr[b] = bStart;
      endIdxArr[b] = bEnd;
    }
  }

  return {
    bucketCount,
    tickScale: col.tickScale,
    firstTs,
    firstOpen,
    maxHigh,
    minLow,
    lastClose,
    sumVol,
    startIdx: startIdxArr,
    endIdx: endIdxArr,
  };
}

// --- Worker runtime (no-op when imported in Node/SSR) ---

interface SyncAccessHandleLike {
  getSize(): number;
  read(buffer: ArrayBufferView, options?: { at?: number }): number;
  write(buffer: ArrayBufferView, options?: { at?: number }): number;
  truncate(newSize: number): void;
  flush(): void;
  close(): void;
}

interface WorkerGlobalLike {
  onmessage: ((ev: MessageEvent<PracticeDataRequest>) => void) | null;
  postMessage(message: PracticeDataResponse, transfer?: Transferable[]): void;
}

const OPFS_DIR = 'lsmc-v2-cache';
const IDB_NAME = 'learnsmc-lsmc-v2-cache';
const IDB_STORE = 'buffers';

const memBuffers = new Map<string, ArrayBuffer>();
const inflightBuffers = new Map<string, Promise<ArrayBuffer>>();
let manifestPromise: Promise<LsmcManifestV2> | null = null;
let idbPromise: Promise<IDBDatabase | null> | null = null;

function openCacheIdb(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null);
  if (idbPromise) return idbPromise;
  idbPromise = new Promise((resolve) => {
    try {
      const req = indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          db.createObjectStore(IDB_STORE);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
      req.onblocked = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
  return idbPromise;
}

async function idbGetBuffer(key: string): Promise<ArrayBuffer | null> {
  const db = await openCacheIdb();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const req = tx.objectStore(IDB_STORE).get(key);
      req.onsuccess = () => resolve(req.result instanceof ArrayBuffer ? req.result : null);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function idbPutBuffer(key: string, buf: ArrayBuffer): Promise<void> {
  const db = await openCacheIdb();
  if (!db) return;
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).put(buf, key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
      tx.onabort = () => resolve();
    } catch {
      resolve();
    }
  });
}

async function opfsReadBuffer(key: string): Promise<ArrayBuffer | null> {
  try {
    const storage = navigator.storage as StorageManager & {
      getDirectory?: () => Promise<FileSystemDirectoryHandle>;
    };
    if (!storage?.getDirectory) return null;
    const root = await storage.getDirectory();
    const dir = await root.getDirectoryHandle(OPFS_DIR, { create: true });
    const fh = (await dir.getFileHandle(key, { create: false })) as FileSystemFileHandle & {
      createSyncAccessHandle?: () => Promise<SyncAccessHandleLike>;
    };
    if (!fh.createSyncAccessHandle) return null;
    const handle = await fh.createSyncAccessHandle();
    try {
      const size = handle.getSize();
      if (size < 16) return null;
      const out = new Uint8Array(size);
      handle.read(out, { at: 0 });
      return out.buffer;
    } finally {
      handle.close();
    }
  } catch {
    return null;
  }
}

async function opfsWriteBuffer(key: string, buf: ArrayBuffer): Promise<boolean> {
  try {
    const storage = navigator.storage as StorageManager & {
      getDirectory?: () => Promise<FileSystemDirectoryHandle>;
    };
    if (!storage?.getDirectory) return false;
    const root = await storage.getDirectory();
    const dir = await root.getDirectoryHandle(OPFS_DIR, { create: true });
    const fh = (await dir.getFileHandle(key, { create: true })) as FileSystemFileHandle & {
      createSyncAccessHandle?: () => Promise<SyncAccessHandleLike>;
    };
    if (!fh.createSyncAccessHandle) return false;
    const handle = await fh.createSyncAccessHandle();
    try {
      const view = new Uint8Array(buf);
      handle.truncate(0);
      handle.write(view, { at: 0 });
      handle.flush();
      return true;
    } finally {
      handle.close();
    }
  } catch {
    return false;
  }
}

async function gunzipResponse(res: Response): Promise<ArrayBuffer> {
  if (typeof DecompressionStream === 'undefined') {
    throw new Error('DecompressionStream unavailable');
  }
  const stream = res.body ?? (await res.blob()).stream();
  const decompressed = stream.pipeThrough(new DecompressionStream('gzip'));
  return new Response(decompressed).arrayBuffer();
}

async function fetchManifest(): Promise<LsmcManifestV2> {
  if (!manifestPromise) {
    manifestPromise = fetch('/data/practice-v2/v2/manifest.json').then(async (res) => {
      if (!res.ok) throw new Error(`Manifest fetch failed (${res.status})`);
      return (await res.json()) as LsmcManifestV2;
    }).catch((err) => {
      manifestPromise = null;
      throw err;
    });
  }
  return manifestPromise;
}

async function loadDatasetBuffer(datasetId: string): Promise<ArrayBuffer> {
  const manifest = await fetchManifest();
  const meta = manifest.datasets[datasetId];
  if (!meta) throw new Error(`Unknown LSMC v2 dataset: ${datasetId}`);

  const cacheKey = `${datasetId}_${meta.sha256.slice(0, 16)}.lsmc`;
  const mem = memBuffers.get(cacheKey);
  if (mem) return mem;

  const existing = inflightBuffers.get(cacheKey);
  if (existing) return existing;

  const task = (async (): Promise<ArrayBuffer> => {
    const opfsHit = await opfsReadBuffer(cacheKey);
    if (opfsHit) {
      memBuffers.set(cacheKey, opfsHit);
      return opfsHit;
    }

    const idbHit = await idbGetBuffer(cacheKey);
    if (idbHit) {
      memBuffers.set(cacheKey, idbHit);
      void opfsWriteBuffer(cacheKey, idbHit);
      return idbHit;
    }

    const res = await fetch(meta.url);
    if (!res.ok) throw new Error(`Dataset fetch failed (${res.status}): ${meta.url}`);
    const rawBuf = await gunzipResponse(res);
    memBuffers.set(cacheKey, rawBuf);

    const wroteOpfs = await opfsWriteBuffer(cacheKey, rawBuf);
    if (!wroteOpfs) {
      void idbPutBuffer(cacheKey, rawBuf);
    }
    return rawBuf;
  })().finally(() => {
    inflightBuffers.delete(cacheKey);
  });

  inflightBuffers.set(cacheKey, task);
  return task;
}

if (typeof self !== 'undefined' && typeof window === 'undefined') {
  const wSelf = self as unknown as WorkerGlobalLike;
  wSelf.onmessage = async (ev: MessageEvent<PracticeDataRequest>) => {
    const req = ev.data;
    try {
      if (req.type === 'loadManifest') {
        const manifest = await fetchManifest();
        wSelf.postMessage({ id: req.id, ok: true, type: 'loadManifest', manifest });
        return;
      }

      if (req.type === 'loadTimeframe') {
        const spec = TF_TO_DATASET[req.tf];
        const rawBuf = await loadDatasetBuffer(spec.id);
        let col = dedupeAndSanitizeColumnar(decodeLsmcV2(rawBuf));
        if (req.tf === '1h' || req.tf === '4h') {
          col = aggregateColumnarBars(col, spec.aggMins);
        }
        wSelf.postMessage(
          { id: req.id, ok: true, type: 'loadTimeframe', data: col },
          [col.ts.buffer, col.open.buffer, col.high.buffer, col.low.buffer, col.close.buffer, col.volume.buffer],
        );
        return;
      }

      if (req.type === 'decimateM4') {
        const m4 = decimateOhlcM4(
          {
            ts: req.ts,
            open: req.open,
            high: req.high,
            low: req.low,
            close: req.close,
            volume: req.volume,
            tickScale: req.tickScale,
          },
          req.startIdx,
          req.endIdx,
          req.plotWidthPx,
        );
        wSelf.postMessage(
          { id: req.id, ok: true, type: 'decimateM4', m4 },
          [
            m4.firstTs.buffer,
            m4.firstOpen.buffer,
            m4.maxHigh.buffer,
            m4.minLow.buffer,
            m4.lastClose.buffer,
            m4.sumVol.buffer,
            m4.startIdx.buffer,
            m4.endIdx.buffer,
          ],
        );
      }
    } catch (err) {
      wSelf.postMessage({
        id: req.id,
        ok: false,
        error: err instanceof Error ? err.message : String(err),
      });
    }
  };
}
