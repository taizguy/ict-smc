import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { getNyDateIso, getNyMinutesOfDay } from '../src/data/marketData/sessionWindows.ts';

type OhlcvTuple = [number, number, number, number, number, number];

interface MonthMeta {
  month: string;
  bars: number;
  low: number;
  high: number;
  firstEpoch: number;
  lastEpoch: number;
}

interface QuarterMeta {
  quarter: string;
  bars: number;
  low: number;
  high: number;
  firstEpoch: number;
  lastEpoch: number;
}

interface YearMeta {
  year: string;
  bars: number;
  low: number;
  high: number;
  firstEpoch: number;
  lastEpoch: number;
}

interface SessionBookmark {
  dateIso: string;
  label: string;
  nyRangePoints: number;
  high: number;
  low: number;
  startEpoch: number;
  endEpoch: number;
}

interface NdxManifest {
  symbol: string;
  feedSymbol: string;
  source: string;
  generatedAt: string;
  total1mBars: number;
  dateRange: { from: string; to: string };
  months: MonthMeta[];
  quarters: QuarterMeta[];
  years: YearMeta[];
  bookmarks: SessionBookmark[];
}

const ARCHIVE_ROOT = path.resolve('data-archive/ndx100');
const SEED_ROOT = path.resolve('public/data/ndx100');
const DUKASCOPY_BASE = 'https://datafeed.dukascopy.com/datafeed/USATECHIDXUSD';

const PYTHON_LZMA_BATCH = `
import sys, lzma, struct
data = sys.stdin.buffer.read()
pos = 0
out = bytearray()
n = len(data)
while pos + 4 <= n:
    (blen,) = struct.unpack('>I', data[pos:pos+4])
    pos += 4
    chunk = data[pos:pos+blen]
    pos += blen
    try:
        dec = lzma.decompress(chunk) if blen > 0 else b''
    except Exception:
        dec = b''
    out.extend(struct.pack('>I', len(dec)))
    out.extend(dec)
sys.stdout.buffer.write(out)
`.trim();

function parseArgs(argv: string[]) {
  const opts = {
    from: '2023-01-01',
    to: new Date().toISOString().slice(0, 10),
    csv: '',
    concurrency: 3,
    seedMonths: 2,
    force: false,
    fetchDaily: false,
  };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg.startsWith('--from=')) opts.from = arg.slice(7);
    else if (arg.startsWith('--to=')) opts.to = arg.slice(5);
    else if (arg === '--csv' && argv[i + 1]) opts.csv = argv[++i];
    else if (arg.startsWith('--csv=')) opts.csv = arg.slice(6);
    else if (arg.startsWith('--concurrency=')) opts.concurrency = Math.max(1, Math.min(16, Number(arg.slice(14)) || 6));
    else if (arg.startsWith('--seed-months=')) opts.seedMonths = Math.max(1, Number(arg.slice(14)) || 2);
    else if (arg === '--force') opts.force = true;
    else if (arg === '--fetch-daily') opts.fetchDaily = true;
  }
  return opts;
}

function roundPrice(v: number): number {
  return Math.round(v * 100) / 100;
}

function roundVol(v: number): number {
  return Math.round(v * 10000) / 10000;
}

function monthKeyFromEpoch(epochSec: number): string {
  return new Date(epochSec * 1000).toISOString().slice(0, 7);
}

function quarterKeyFromEpoch(epochSec: number): string {
  const d = new Date(epochSec * 1000);
  const q = Math.floor(d.getUTCMonth() / 3) + 1;
  return `${d.getUTCFullYear()}-Q${q}`;
}

function yearKeyFromEpoch(epochSec: number): string {
  return String(new Date(epochSec * 1000).getUTCFullYear());
}

function listMonthsInRange(fromIso: string, toIso: string): string[] {
  const [fy, fm] = fromIso.split('-').map(Number);
  const [ty, tm] = toIso.split('-').map(Number);
  const out: string[] = [];
  let y = fy;
  let m = fm;
  while (y < ty || (y === ty && m <= tm)) {
    out.push(`${y}-${String(m).padStart(2, '0')}`);
    m += 1;
    if (m > 12) {
      m = 1;
      y += 1;
    }
  }
  return out;
}

function listDaysInMonth(monthStr: string, fromIso: string, toIso: string): Array<{ y: number; m0: number; d: number; iso: string; dayStartEpoch: number }> {
  const [y, m] = monthStr.split('-').map(Number);
  const daysInMonth = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const out: Array<{ y: number; m0: number; d: number; iso: string; dayStartEpoch: number }> = [];
  for (let d = 1; d <= daysInMonth; d++) {
    const iso = `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    if (iso < fromIso || iso > toIso) continue;
    const dayStartEpoch = Math.floor(Date.UTC(y, m - 1, d, 0, 0, 0) / 1000);
    out.push({ y, m0: m - 1, d, iso, dayStartEpoch });
  }
  return out;
}

async function fetchDayBi5(y: number, m0: number, d: number): Promise<{ status: number; buf: Buffer }> {
  const mm = String(m0).padStart(2, '0');
  const dd = String(d).padStart(2, '0');
  const url = `${DUKASCOPY_BASE}/${y}/${mm}/${dd}/BID_candles_min_1.bi5`;
  const maxAttempts = 5;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const res = await fetch(url, {
        headers: { 'User-Agent': 'LearnSMC-DataBuilder/1.0' },
      });
      if (res.status === 404) {
        return { status: 404, buf: Buffer.alloc(0) };
      }
      if (res.status === 429 || res.status >= 500) {
        if (attempt === maxAttempts) return { status: res.status, buf: Buffer.alloc(0) };
        await new Promise((r) => setTimeout(r, 800 * Math.pow(2, attempt - 1)));
        continue;
      }
      if (!res.ok) {
        return { status: res.status, buf: Buffer.alloc(0) };
      }
      const arr = await res.arrayBuffer();
      await new Promise((r) => setTimeout(r, 60));
      return { status: res.status, buf: Buffer.from(arr) };
    } catch (err) {
      if (attempt === maxAttempts) {
        throw err;
      }
      await new Promise((r) => setTimeout(r, 800 * Math.pow(2, attempt - 1)));
    }
  }
  return { status: 0, buf: Buffer.alloc(0) };
}

async function mapPool<T, R>(items: readonly T[], concurrency: number, fn: (item: T) => Promise<R>): Promise<R[]> {
  const results = new Array<R>(items.length);
  let idx = 0;
  async function worker() {
    while (idx < items.length) {
      const i = idx++;
      results[i] = await fn(items[i]);
    }
  }
  await Promise.all(Array.from({ length: Math.min(concurrency, items.length) }, () => worker()));
  return results;
}

function decompressBatch(buffers: readonly Buffer[]): Buffer[] {
  const parts: Buffer[] = [];
  for (const b of buffers) {
    const lenBuf = Buffer.alloc(4);
    lenBuf.writeUInt32BE(b.length, 0);
    parts.push(lenBuf, b);
  }
  const input = Buffer.concat(parts);
  const res = spawnSync('python', ['-c', PYTHON_LZMA_BATCH], {
    input,
    maxBuffer: 128 * 1024 * 1024,
  });
  if (res.status !== 0) {
    throw new Error(`Python lzma batch failed: ${res.stderr?.toString() || 'unknown error'}`);
  }
  const outBuf = res.stdout as Buffer;
  const out: Buffer[] = [];
  let pos = 0;
  while (pos + 4 <= outBuf.length) {
    const len = outBuf.readUInt32BE(pos);
    pos += 4;
    out.push(outBuf.subarray(pos, pos + len));
    pos += len;
  }
  return out;
}

function decodeBi5Day(decompressed: Buffer, dayStartEpoch: number): OhlcvTuple[] {
  const bars: OhlcvTuple[] = [];
  const count = Math.floor(decompressed.length / 24);
  for (let i = 0; i < count; i++) {
    const off = i * 24;
    const dt = decompressed.readUInt32BE(off);
    const o = roundPrice(decompressed.readUInt32BE(off + 4) / 1000);
    const c = roundPrice(decompressed.readUInt32BE(off + 8) / 1000);
    const l = roundPrice(decompressed.readUInt32BE(off + 12) / 1000);
    const h = roundPrice(decompressed.readUInt32BE(off + 16) / 1000);
    const v = roundVol(decompressed.readFloatBE(off + 20));
    // Skip flat zero-volume placeholder bars when the market is closed
    if (v === 0 && o === h && h === l && l === c) continue;
    bars.push([dayStartEpoch + dt, o, h, l, c, v]);
  }
  return bars;
}

function parseCsvTimestamp(rawTs: string): number {
  const s = rawTs.trim();
  if (!s) return NaN;
  const numTs = Number(s);
  if (Number.isFinite(numTs)) {
    return numTs > 1e12 ? Math.floor(numTs / 1000) : Math.floor(numTs);
  }
  // Normalize naive "YYYY-MM-DD HH:MM(:SS)" strings to UTC ISO so host TZ never shifts candles
  const isoSpace = s.match(/^(\d{4}-\d{2}-\d{2})[ T](\d{2}:\d{2}(?::\d{2})?)$/);
  if (isoSpace) {
    const ms = Date.parse(`${isoSpace[1]}T${isoSpace[2]}Z`);
    return Number.isFinite(ms) ? Math.floor(ms / 1000) : NaN;
  }
  // Support "MM/DD/YYYY HH:MM(:SS)"
  const usMatch = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})[ T](\d{1,2}:\d{2}(?::\d{2})?)$/);
  if (usMatch) {
    const iso = `${usMatch[3]}-${usMatch[1].padStart(2, '0')}-${usMatch[2].padStart(2, '0')}T${usMatch[4].padStart(5, '0')}Z`;
    const ms = Date.parse(iso);
    return Number.isFinite(ms) ? Math.floor(ms / 1000) : NaN;
  }
  const ms = Date.parse(s);
  return Number.isFinite(ms) ? Math.floor(ms / 1000) : NaN;
}

function parseCsvFile(csvPath: string): OhlcvTuple[] {
  const raw = fs.readFileSync(csvPath, 'utf8').replace(/^\uFEFF/, '');
  const lines = raw.split(/\r?\n/);
  const bars: OhlcvTuple[] = [];
  let delim: ',' | ';' | '\t' = ',';
  let idxTs = 0;
  let idxDate = -1;
  let idxTime = -1;
  let idxOpen = 1;
  let idxHigh = 2;
  let idxLow = 3;
  let idxClose = 4;
  let idxVol = 5;
  let startRow = 0;
  let skipped = 0;

  // Detect header row & delimiter from first non-empty line
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;
    if (line.includes('\t')) delim = '\t';
    else if (line.includes(';') && !line.includes(',')) delim = ';';
    const cols = line.split(delim).map((c) => c.replace(/^["']|["']$/g, '').trim().toLowerCase());
    if (cols.some((c) => /open|high|low|close|time|date|ts_event/.test(c))) {
      startRow = i + 1;
      const findCol = (names: string[]) => cols.findIndex((c) => names.includes(c));
      const tsCandidate = findCol(['timestamp', 'datetime', 'time', 'ts_event', 'utc', 'date_time']);
      const dateCol = findCol(['date', 'session_date']);
      const timeCol = findCol(['time', 'bar_time']);
      if (dateCol >= 0 && timeCol >= 0 && dateCol !== timeCol) {
        idxDate = dateCol;
        idxTime = timeCol;
      } else if (tsCandidate >= 0) {
        idxTs = tsCandidate;
      } else if (dateCol >= 0) {
        idxTs = dateCol;
      }
      const o = findCol(['open', 'o', 'open_price']);
      const h = findCol(['high', 'h', 'high_price']);
      const l = findCol(['low', 'l', 'low_price']);
      const c = findCol(['close', 'c', 'close_price', 'last']);
      const v = findCol(['volume', 'vol', 'v']);
      if (o >= 0) idxOpen = o;
      if (h >= 0) idxHigh = h;
      if (l >= 0) idxLow = l;
      if (c >= 0) idxClose = c;
      idxVol = v;
    }
    break;
  }

  for (let i = startRow; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;
    const cols = line.split(delim).map((s) => s.replace(/^["']|["']$/g, '').trim());
    const tsRaw = idxDate >= 0 && idxTime >= 0 ? `${cols[idxDate] ?? ''} ${cols[idxTime] ?? ''}` : (cols[idxTs] ?? '');
    const epochSec = parseCsvTimestamp(tsRaw);
    const o = roundPrice(Number(cols[idxOpen]));
    const h = roundPrice(Number(cols[idxHigh]));
    const l = roundPrice(Number(cols[idxLow]));
    const c = roundPrice(Number(cols[idxClose]));
    const v = idxVol >= 0 && cols[idxVol] !== undefined && cols[idxVol] !== '' ? roundVol(Number(cols[idxVol])) : 0;
    if (!Number.isFinite(epochSec) || !Number.isFinite(o) || !Number.isFinite(h) || !Number.isFinite(l) || !Number.isFinite(c)) {
      skipped += 1;
      continue;
    }
    bars.push([epochSec, o, h, l, c, Number.isFinite(v) ? v : 0]);
  }
  console.log(`  Parsed ${bars.length.toLocaleString()} CSV rows (${skipped.toLocaleString()} malformed skipped).`);
  return bars;
}

function validateAndCleanBars(rawBars: OhlcvTuple[]): { bars: OhlcvTuple[]; rejected: number } {
  const sorted = [...rawBars].sort((a, b) => a[0] - b[0]);
  const clean: OhlcvTuple[] = [];
  let rejected = 0;
  let lastEpoch = -1;
  for (const bar of sorted) {
    const [t, o, h, l, c, v] = bar;
    if (
      !Number.isFinite(t) ||
      !Number.isFinite(o) ||
      !Number.isFinite(h) ||
      !Number.isFinite(l) ||
      !Number.isFinite(c) ||
      !Number.isFinite(v) ||
      o <= 0 ||
      h <= 0 ||
      l <= 0 ||
      c <= 0 ||
      l > Math.min(o, c) ||
      h < Math.max(o, c) ||
      t <= lastEpoch
    ) {
      rejected += 1;
      continue;
    }
    lastEpoch = t;
    clean.push([t, o, h, l, c, v]);
  }
  return { bars: clean, rejected };
}

function aggregateBars(bars1m: readonly OhlcvTuple[], bucketSec: number): OhlcvTuple[] {
  if (!bars1m.length) return [];
  const out: OhlcvTuple[] = [];
  let curBucket = -1;
  let cur: OhlcvTuple | null = null;
  for (const [t, o, h, l, c, v] of bars1m) {
    const b = Math.floor(t / bucketSec) * bucketSec;
    if (b !== curBucket) {
      if (cur) out.push(cur);
      curBucket = b;
      cur = [b, o, h, l, c, v];
    } else if (cur) {
      if (h > cur[2]) cur[2] = h;
      if (l < cur[3]) cur[3] = l;
      cur[4] = c;
      cur[5] = roundVol(cur[5] + v);
    }
  }
  if (cur) out.push(cur);
  return out;
}

function groupByKey<T>(items: readonly T[], getKey: (item: T) => string): Map<string, T[]> {
  const map = new Map<string, T[]>();
  for (const item of items) {
    const k = getKey(item);
    let arr = map.get(k);
    if (!arr) {
      arr = [];
      map.set(k, arr);
    }
    arr.push(item);
  }
  return map;
}

function computeStats(bars: readonly OhlcvTuple[]): { bars: number; low: number; high: number; firstEpoch: number; lastEpoch: number } {
  let low = Infinity;
  let high = -Infinity;
  for (const b of bars) {
    if (b[3] < low) low = b[3];
    if (b[2] > high) high = b[2];
  }
  return {
    bars: bars.length,
    low: roundPrice(low),
    high: roundPrice(high),
    firstEpoch: bars[0][0],
    lastEpoch: bars[bars.length - 1][0],
  };
}

function buildBookmarks(bars1m: readonly OhlcvTuple[], limit = 12): SessionBookmark[] {
  const byNyDay = new Map<string, { high: number; low: number; startEpoch: number; endEpoch: number; nyBars: number }>();
  for (const [t, , h, l] of bars1m) {
    const min = getNyMinutesOfDay(t);
    if (min < 510 || min >= 960) continue; // 08:30–16:00 ET regular + AM/PM killzones
    const dateIso = getNyDateIso(t);
    let acc = byNyDay.get(dateIso);
    if (!acc) {
      acc = { high: h, low: l, startEpoch: t, endEpoch: t, nyBars: 1 };
      byNyDay.set(dateIso, acc);
    } else {
      if (h > acc.high) acc.high = h;
      if (l < acc.low) acc.low = l;
      if (t < acc.startEpoch) acc.startEpoch = t;
      if (t > acc.endEpoch) acc.endEpoch = t;
      acc.nyBars += 1;
    }
  }

  const list: SessionBookmark[] = [];
  for (const [dateIso, acc] of byNyDay.entries()) {
    if (acc.nyBars < 180) continue; // require substantial NY session coverage
    const range = roundPrice(acc.high - acc.low);
    list.push({
      dateIso,
      label: `NY Session · ${dateIso} (${range.toFixed(0)} pts)`,
      nyRangePoints: range,
      high: roundPrice(acc.high),
      low: roundPrice(acc.low),
      startEpoch: acc.startEpoch,
      endEpoch: acc.endEpoch,
    });
  }
  list.sort((a, b) => b.nyRangePoints - a.nyRangePoints);
  return list.slice(0, limit);
}

function writeJson(filePath: string, data: unknown) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, JSON.stringify(data));
}

async function fetchDaily4yDataset(fromIso: string, toIso: string): Promise<void> {
  const p1 = Math.floor(Date.parse(`${fromIso}T00:00:00Z`) / 1000);
  const p2 = Math.floor(Date.parse(`${toIso}T23:59:59Z`) / 1000);
  let rawTuples: OhlcvTuple[] = [];
  let source = '';

  // Primary: Yahoo Finance v8 chart API (^NDX 1d)
  try {
    const url = `https://query1.finance.yahoo.com/v8/finance/chart/%5ENDX?period1=${p1}&period2=${p2}&interval=1d`;
    const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0 LearnSMC-DataBuilder/1.0' } });
    if (res.ok) {
      const json = (await res.json()) as {
        chart?: {
          result?: Array<{
            timestamp?: number[];
            indicators?: {
              quote?: Array<{
                open?: Array<number | null>;
                high?: Array<number | null>;
                low?: Array<number | null>;
                close?: Array<number | null>;
                volume?: Array<number | null>;
              }>;
            };
          }>;
        };
      };
      const r0 = json.chart?.result?.[0];
      const ts = r0?.timestamp ?? [];
      const q = r0?.indicators?.quote?.[0];
      if (ts.length && q) {
        for (let i = 0; i < ts.length; i++) {
          const o = roundPrice(Number(q.open?.[i]));
          const h = roundPrice(Number(q.high?.[i]));
          const l = roundPrice(Number(q.low?.[i]));
          const c = roundPrice(Number(q.close?.[i]));
          const v = roundVol(Number(q.volume?.[i] ?? 0));
          if (Number.isFinite(ts[i]) && Number.isFinite(o) && Number.isFinite(h) && Number.isFinite(l) && Number.isFinite(c)) {
            rawTuples.push([ts[i], o, h, l, c, Number.isFinite(v) ? v : 0]);
          }
        }
        source = 'Yahoo Finance ^NDX 1D (2022-2025)';
      }
    }
  } catch {
    // Fall through to Stooq
  }

  // Fallback: Stooq ^ndq daily CSV
  if (!rawTuples.length) {
    const d1 = fromIso.replace(/-/g, '');
    const d2 = toIso.replace(/-/g, '');
    const stooqUrl = `https://stooq.com/q/d/l/?s=%5Endq&d1=${d1}&d2=${d2}&i=d`;
    const res = await fetch(stooqUrl, { headers: { 'User-Agent': 'LearnSMC-DataBuilder/1.0' } });
    if (res.ok) {
      const csv = await res.text();
      const lines = csv.trim().split(/\r?\n/);
      for (let i = 1; i < lines.length; i++) {
        const [dt, oS, hS, lS, cS, vS] = lines[i].split(',');
        const t = parseCsvTimestamp(`${dt} 14:30:00`);
        const o = roundPrice(Number(oS));
        const h = roundPrice(Number(hS));
        const l = roundPrice(Number(lS));
        const c = roundPrice(Number(cS));
        const v = roundVol(Number(vS ?? 0));
        if (Number.isFinite(t) && Number.isFinite(o) && Number.isFinite(h) && Number.isFinite(l) && Number.isFinite(c)) {
          rawTuples.push([t, o, h, l, c, Number.isFinite(v) ? v : 0]);
        }
      }
      source = 'Stooq ^NDQ 1D (2022-2025)';
    }
  }

  const { bars: clean, rejected } = validateAndCleanBars(rawTuples);
  if (!clean.length) {
    throw new Error('Failed to fetch 4-year daily Nasdaq-100 dataset from Yahoo/Stooq.');
  }
  const outPath = path.resolve('public/data/practice-v2/datasets/nq-1d-4y.json');
  writeJson(outPath, {
    symbol: 'NDX100',
    source,
    bars: clean.map(([time, open, high, low, close, volume]) => ({
      time,
      open,
      high,
      low,
      close,
      volume,
    })),
  });
  console.log(`Wrote ${clean.length} daily bars (${fromIso}..${toIso}, ${rejected} rejected) to ${outPath}`);
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.fetchDaily) {
    const fromIso = opts.from === '2023-01-01' ? '2022-01-01' : opts.from;
    const toIso = opts.to > '2025-12-31' ? '2025-12-31' : opts.to;
    await fetchDaily4yDataset(fromIso, toIso);
    return;
  }
  let all1mRaw: OhlcvTuple[] = [];
  let sourceLabel = '';

  if (opts.csv) {
    const csvAbs = path.resolve(opts.csv);
    if (!fs.existsSync(csvAbs)) {
      throw new Error(`CSV file not found: ${csvAbs}`);
    }
    console.log(`Importing 1m bars from CSV: ${csvAbs}`);
    all1mRaw = parseCsvFile(csvAbs);
    sourceLabel = `Local CSV (${path.basename(csvAbs)})`;
  } else {
    const months = listMonthsInRange(opts.from, opts.to);
    sourceLabel = 'Dukascopy Historical Datafeed (USATECHIDXUSD 1m BID)';
    console.log(`Building NDX100 1m archive from ${opts.from} to ${opts.to} (${months.length} month(s))...`);

    for (const monthStr of months) {
      const monthFile = path.join(ARCHIVE_ROOT, '1m', `${monthStr}.json`);
      if (!opts.force && fs.existsSync(monthFile)) {
        const existing = JSON.parse(fs.readFileSync(monthFile, 'utf8')) as OhlcvTuple[];
        console.log(`  [resume] ${monthStr}: ${existing.length.toLocaleString()} bars`);
        all1mRaw.push(...existing);
        continue;
      }

      const days = listDaysInMonth(monthStr, opts.from, opts.to);
      const fetched = await mapPool(days, opts.concurrency, async (day) => {
        const res = await fetchDayBi5(day.y, day.m0, day.d);
        if (res.status >= 400 && res.status !== 404) {
          throw new Error(`Dukascopy HTTP ${res.status} on ${day.iso}`);
        }
        return { day, ...res };
      });

      const nonEmpty = fetched.filter((f) => f.status === 200 && f.buf.length > 0);
      if (!nonEmpty.length) {
        console.log(`  [skip]   ${monthStr}: 0 bars (no available data)`);
        continue;
      }

      const decompressedList = decompressBatch(nonEmpty.map((f) => f.buf));
      const monthBarsRaw: OhlcvTuple[] = [];
      for (let i = 0; i < nonEmpty.length; i++) {
        monthBarsRaw.push(...decodeBi5Day(decompressedList[i], nonEmpty[i].day.dayStartEpoch));
      }

      const { bars: monthClean, rejected } = validateAndCleanBars(monthBarsRaw);
      if (monthClean.length > 0) {
        writeJson(monthFile, monthClean);
        all1mRaw.push(...monthClean);
      }
      console.log(
        `  [fetch]  ${monthStr}: ${monthClean.length.toLocaleString()} bars (${nonEmpty.length} trading days, ${rejected} rejected)`,
      );
    }
  }

  const { bars: clean1m, rejected: totalRejected } = validateAndCleanBars(all1mRaw);
  if (!clean1m.length) {
    throw new Error('No valid 1-minute bars available after validation.');
  }

  // Group and write 1m monthly chunks
  const byMonth = groupByKey(clean1m, (b) => monthKeyFromEpoch(b[0]));
  const monthMetas: MonthMeta[] = [];
  for (const [month, bars] of [...byMonth.entries()].sort((a, b) => a[0].localeCompare(b[0]))) {
    writeJson(path.join(ARCHIVE_ROOT, '1m', `${month}.json`), bars);
    monthMetas.push({ month, ...computeStats(bars) });
  }

  // Compute and write deterministic HTF rollups from exact same 1m bars
  const bars5m = aggregateBars(clean1m, 5 * 60);
  const byQuarter = groupByKey(bars5m, (b) => quarterKeyFromEpoch(b[0]));
  const quarterMetas: QuarterMeta[] = [];
  for (const [quarter, bars] of [...byQuarter.entries()].sort((a, b) => a[0].localeCompare(b[0]))) {
    writeJson(path.join(ARCHIVE_ROOT, '5m', `${quarter}.json`), bars);
    quarterMetas.push({ quarter, ...computeStats(bars) });
  }

  const bars15m = aggregateBars(clean1m, 15 * 60);
  const byYear15m = groupByKey(bars15m, (b) => yearKeyFromEpoch(b[0]));
  const yearMetas: YearMeta[] = [];
  for (const [year, bars] of [...byYear15m.entries()].sort((a, b) => a[0].localeCompare(b[0]))) {
    writeJson(path.join(ARCHIVE_ROOT, '15m', `${year}.json`), bars);
    yearMetas.push({ year, ...computeStats(bars) });
  }

  const bars1h = aggregateBars(clean1m, 60 * 60);
  const bars4h = aggregateBars(clean1m, 4 * 60 * 60);
  const bars1d = aggregateBars(clean1m, 24 * 60 * 60);
  writeJson(path.join(ARCHIVE_ROOT, '1h', 'all.json'), bars1h);
  writeJson(path.join(ARCHIVE_ROOT, '4h', 'all.json'), bars4h);
  writeJson(path.join(ARCHIVE_ROOT, '1d', 'all.json'), bars1d);

  const fullManifest: NdxManifest = {
    symbol: 'NDX100',
    feedSymbol: 'USATECHIDXUSD',
    source: sourceLabel,
    generatedAt: new Date().toISOString(),
    total1mBars: clean1m.length,
    dateRange: {
      from: new Date(clean1m[0][0] * 1000).toISOString().slice(0, 10),
      to: new Date(clean1m[clean1m.length - 1][0] * 1000).toISOString().slice(0, 10),
    },
    months: monthMetas,
    quarters: quarterMetas,
    years: yearMetas,
    bookmarks: buildBookmarks(clean1m, 12),
  };
  writeJson(path.join(ARCHIVE_ROOT, 'manifest.json'), fullManifest);

  // Per-year summary table
  const byYear1m = groupByKey(clean1m, (b) => yearKeyFromEpoch(b[0]));
  console.log('\n=== NDX100 Archive Summary ===');
  console.table(
    [...byYear1m.entries()]
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([yr, bars]) => {
        const st = computeStats(bars);
        return {
          year: yr,
          months: monthMetas.filter((m) => m.month.startsWith(yr)).length,
          bars1m: st.bars,
          minPrice: st.low,
          maxPrice: st.high,
          from: new Date(st.firstEpoch * 1000).toISOString().slice(0, 10),
          to: new Date(st.lastEpoch * 1000).toISOString().slice(0, 10),
        };
      }),
  );
  console.log(
    `Total 1m bars: ${clean1m.length.toLocaleString()} | 5m: ${bars5m.length.toLocaleString()} | 15m: ${bars15m.length.toLocaleString()} | 1h: ${bars1h.length.toLocaleString()} | 4h: ${bars4h.length.toLocaleString()} | 1d: ${bars1d.length.toLocaleString()} | Rejected: ${totalRejected}`,
  );

  // Local dev seed in public/data/ndx100/
  fs.rmSync(SEED_ROOT, { recursive: true, force: true });
  fs.mkdirSync(SEED_ROOT, { recursive: true });
  fs.copyFileSync(path.join(ARCHIVE_ROOT, '1h', 'all.json'), ensureDir(path.join(SEED_ROOT, '1h', 'all.json')));
  fs.copyFileSync(path.join(ARCHIVE_ROOT, '4h', 'all.json'), ensureDir(path.join(SEED_ROOT, '4h', 'all.json')));
  fs.copyFileSync(path.join(ARCHIVE_ROOT, '1d', 'all.json'), ensureDir(path.join(SEED_ROOT, '1d', 'all.json')));

  const seededMonths = monthMetas.slice(-opts.seedMonths);
  const seededMonthSet = new Set(seededMonths.map((m) => m.month));
  const seededQuarterSet = new Set<string>();
  const seededYearSet = new Set<string>();

  for (const m of seededMonths) {
    fs.copyFileSync(
      path.join(ARCHIVE_ROOT, '1m', `${m.month}.json`),
      ensureDir(path.join(SEED_ROOT, '1m', `${m.month}.json`)),
    );
    const [yr, mo] = m.month.split('-').map(Number);
    seededQuarterSet.add(`${yr}-Q${Math.floor((mo - 1) / 3) + 1}`);
    seededYearSet.add(String(yr));
  }
  for (const q of seededQuarterSet) {
    const src = path.join(ARCHIVE_ROOT, '5m', `${q}.json`);
    if (fs.existsSync(src)) fs.copyFileSync(src, ensureDir(path.join(SEED_ROOT, '5m', `${q}.json`)));
  }
  for (const y of seededYearSet) {
    const src = path.join(ARCHIVE_ROOT, '15m', `${y}.json`);
    if (fs.existsSync(src)) fs.copyFileSync(src, ensureDir(path.join(SEED_ROOT, '15m', `${y}.json`)));
  }

  const seeded1mBars = clean1m.filter((b) => seededMonthSet.has(monthKeyFromEpoch(b[0])));
  const seedManifest: NdxManifest = {
    ...fullManifest,
    total1mBars: seeded1mBars.length,
    dateRange: {
      from: new Date(seeded1mBars[0][0] * 1000).toISOString().slice(0, 10),
      to: new Date(seeded1mBars[seeded1mBars.length - 1][0] * 1000).toISOString().slice(0, 10),
    },
    months: seededMonths,
    quarters: quarterMetas.filter((q) => seededQuarterSet.has(q.quarter)),
    years: yearMetas.filter((y) => seededYearSet.has(y.year)),
    bookmarks: buildBookmarks(seeded1mBars, 12),
  };
  writeJson(path.join(SEED_ROOT, 'manifest.json'), seedManifest);
  console.log(`Seeded public/data/ndx100/ with ${seededMonths.map((m) => m.month).join(', ')} + 1h/4h/1d rollups.`);
}

function ensureDir(filePath: string): string {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  return filePath;
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
