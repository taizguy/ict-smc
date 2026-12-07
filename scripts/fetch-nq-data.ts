import fs from 'node:fs';
import path from 'node:path';

export interface OhlcBar {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
}

export interface NqSessionSlice {
  id: string;
  timeframe: 'M1' | 'M5';
  sessionType: 'london' | 'ny-am' | 'london-ny';
  label: [string, string];
  startIso: string;
  endIso: string;
  startNy: string;
  endNy: string;
  barCount: number;
  bars: OhlcBar[];
}

export interface NqWave2Pool {
  fetchedAt: string;
  source: string;
  symbol: string;
  tickSize: number;
  raw1mCount: number;
  raw5mCount: number;
  raw1mRange: { startIso: string; endIso: string } | null;
  raw5mRange: { startIso: string; endIso: string } | null;
  bars1m: OhlcBar[];
  bars5m: OhlcBar[];
  sessions: NqSessionSlice[];
}

const YAHOO_BASE = 'https://query1.finance.yahoo.com/v8/finance/chart/NQ%3DF';
const HEADERS = {
  'User-Agent':
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  Accept: 'application/json',
};

function roundTick(v: number, tick = 0.25): number {
  return Number((Math.round(v / tick) * tick).toFixed(2));
}

export function validateBars(bars: OhlcBar[], intervalSeconds = 60): OhlcBar[] {
  const sorted = [...bars].sort((a, b) => a.time - b.time);
  const out: OhlcBar[] = [];
  for (const raw of sorted) {
    const time = Math.floor(raw.time);
    if (intervalSeconds > 0 && time % intervalSeconds !== 0) continue;
    const open = roundTick(raw.open);
    const high = roundTick(raw.high);
    const low = roundTick(raw.low);
    const close = roundTick(raw.close);
    if (![time, open, high, low, close].every(Number.isFinite)) continue;
    if (open <= 0 || high <= 0 || low <= 0 || close <= 0) continue;
    const adjHigh = Math.max(high, open, close);
    const adjLow = Math.min(low, open, close);
    if (adjLow > Math.min(open, close) || adjHigh < Math.max(open, close)) continue;
    if (out.length > 0 && time <= out[out.length - 1].time) continue;
    out.push({ time, open, high: adjHigh, low: adjLow, close });
  }
  return out;
}

export function formatNyParts(tsSeconds: number) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/New_York',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(new Date(tsSeconds * 1000));
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? '';
  const date = `${get('year')}-${get('month')}-${get('day')}`;
  const hour = Number(get('hour'));
  const minute = Number(get('minute'));
  return {
    date,
    hour,
    minute,
    minutesOfDay: hour * 60 + minute,
    clock: `${get('hour')}:${get('minute')}`,
  };
}

async function fetchYahooChart(interval: '1m' | '5m' | '15m', range: string): Promise<OhlcBar[]> {
  const url = `${YAHOO_BASE}?interval=${interval}&range=${range}&includePrePost=true`;
  const res = await fetch(url, { headers: HEADERS });
  if (!res.ok) {
    throw new Error(`Yahoo Finance ${interval} HTTP ${res.status}: ${res.statusText}`);
  }
  const json = (await res.json()) as any;
  const result = json?.chart?.result?.[0];
  if (!result || !Array.isArray(result.timestamp)) {
    throw new Error(`Yahoo Finance ${interval} returned empty result`);
  }
  const timestamps: number[] = result.timestamp;
  const quote = result.indicators?.quote?.[0] || {};
  const opens: (number | null)[] = quote.open || [];
  const highs: (number | null)[] = quote.high || [];
  const lows: (number | null)[] = quote.low || [];
  const closes: (number | null)[] = quote.close || [];

  const rawBars: OhlcBar[] = [];
  for (let i = 0; i < timestamps.length; i++) {
    const t = timestamps[i];
    const o = opens[i];
    const h = highs[i];
    const l = lows[i];
    const c = closes[i];
    if (
      typeof t === 'number' &&
      typeof o === 'number' &&
      typeof h === 'number' &&
      typeof l === 'number' &&
      typeof c === 'number'
    ) {
      rawBars.push({ time: t, open: o, high: h, low: l, close: c });
    }
  }
  const stepSec = interval === '1m' ? 60 : interval === '5m' ? 300 : 900;
  return validateBars(rawBars, stepSec);
}

function parseCsvBars(csvPath: string): OhlcBar[] {
  const text = fs.readFileSync(csvPath, 'utf8').trim();
  const lines = text.split(/\r?\n/).filter(Boolean);
  if (lines.length < 2) throw new Error(`CSV ${csvPath} has no data rows`);
  const headers = lines[0].split(',').map((h) => h.trim().toLowerCase());
  const idx = {
    time: headers.findIndex((h) => ['ts_event', 'timestamp', 'time', 'date', 'datetime'].includes(h)),
    open: headers.indexOf('open'),
    high: headers.indexOf('high'),
    low: headers.indexOf('low'),
    close: headers.indexOf('close'),
  };
  if (Object.values(idx).some((v) => v < 0)) {
    throw new Error(`CSV missing required OHLC/time columns: found ${headers.join(', ')}`);
  }

  const raw: OhlcBar[] = [];
  for (let i = 1; i < lines.length; i++) {
    const cols = lines[i].split(',').map((s) => s.trim());
    const rawT = cols[idx.time];
    let time: number;
    if (/^\d{13,}$/.test(rawT)) {
      // Databento nanoseconds or ms
      time = rawT.length >= 16 ? Math.floor(Number(rawT) / 1e9) : Math.floor(Number(rawT) / 1000);
    } else if (/^\d{9,11}$/.test(rawT)) {
      time = Number(rawT);
    } else {
      const ms = Date.parse(rawT);
      if (!Number.isFinite(ms)) continue;
      time = Math.floor(ms / 1000);
    }
    raw.push({
      time,
      open: Number(cols[idx.open]),
      high: Number(cols[idx.high]),
      low: Number(cols[idx.low]),
      close: Number(cols[idx.close]),
    });
  }
  return validateBars(raw);
}

function aggregateTo5m(bars1m: OhlcBar[]): OhlcBar[] {
  const buckets = new Map<number, OhlcBar>();
  for (const b of bars1m) {
    const bucket = Math.floor(b.time / 300) * 300;
    const prev = buckets.get(bucket);
    if (!prev) {
      buckets.set(bucket, { ...b, time: bucket });
    } else {
      prev.high = Math.max(prev.high, b.high);
      prev.low = Math.min(prev.low, b.low);
      prev.close = b.close;
    }
  }
  return validateBars([...buckets.values()]);
}

function slice1mSessions(bars1m: OhlcBar[]): NqSessionSlice[] {
  const byDate = new Map<string, OhlcBar[]>();
  for (const b of bars1m) {
    const p = formatNyParts(b.time);
    const list = byDate.get(p.date) ?? [];
    list.push(b);
    byDate.set(p.date, list);
  }

  const slices: NqSessionSlice[] = [];
  const usedRanges: Array<[number, number]> = [];
  const overlaps = (s: number, e: number) =>
    usedRanges.some(([us, ue]) => Math.max(s, us) <= Math.min(e, ue));

  for (const [date, dayBars] of [...byDate.entries()].sort((a, b) => a[0].localeCompare(b[0]))) {
    // London 02:00 - 04:30 NY (up to 150 bars)
    const london = dayBars.filter((b) => {
      const m = formatNyParts(b.time).minutesOfDay;
      return m >= 120 && m < 270;
    });
    if (london.length >= 100 && london.length <= 180) {
      const s = london[0].time;
      const e = london[london.length - 1].time;
      if (!overlaps(s, e)) {
        usedRanges.push([s, e]);
        slices.push({
          id: `nq-m1-${date}-london`,
          timeframe: 'M1',
          sessionType: 'london',
          label: [`NQ=F M1 · ${date} London (NY)`, `NQ=F M1 · ${date} لندن (نیویارک)`],
          startIso: new Date(s * 1000).toISOString(),
          endIso: new Date(e * 1000).toISOString(),
          startNy: `${date} ${formatNyParts(s).clock}`,
          endNy: `${date} ${formatNyParts(e).clock}`,
          barCount: london.length,
          bars: london,
        });
      }
    }

    // NY AM 08:30 - 11:00 NY (up to 150 bars)
    const nyAm = dayBars.filter((b) => {
      const m = formatNyParts(b.time).minutesOfDay;
      return m >= 510 && m < 660;
    });
    if (nyAm.length >= 100 && nyAm.length <= 180) {
      const s = nyAm[0].time;
      const e = nyAm[nyAm.length - 1].time;
      if (!overlaps(s, e)) {
        usedRanges.push([s, e]);
        slices.push({
          id: `nq-m1-${date}-ny-am`,
          timeframe: 'M1',
          sessionType: 'ny-am',
          label: [`NQ=F M1 · ${date} NY AM (NY)`, `NQ=F M1 · ${date} نیویارک AM`],
          startIso: new Date(s * 1000).toISOString(),
          endIso: new Date(e * 1000).toISOString(),
          startNy: `${date} ${formatNyParts(s).clock}`,
          endNy: `${date} ${formatNyParts(e).clock}`,
          barCount: nyAm.length,
          bars: nyAm,
        });
      }
    }
  }
  return slices;
}

function slice5mSessions(bars5m: OhlcBar[]): NqSessionSlice[] {
  // Group contiguous trading sessions (split on gaps > 90 minutes)
  const sessions: OhlcBar[][] = [];
  let cur: OhlcBar[] = [];
  for (const b of bars5m) {
    if (cur.length && b.time - cur[cur.length - 1].time > 5400) {
      sessions.push(cur);
      cur = [];
    }
    cur.push(b);
  }
  if (cur.length) sessions.push(cur);

  const slices: NqSessionSlice[] = [];
  let idx = 0;
  for (const seg of sessions) {
    // Walk non-overlapping 120-165 bar windows across London/NY sessions
    let pos = 0;
    while (pos + 120 <= seg.length) {
      const windowLen = Math.min(160, seg.length - pos);
      const sub = seg.slice(pos, pos + windowLen);
      // Prefer slices that cover London (02:00-05:00) or NY AM (08:00-12:00)
      const hasSession = sub.some((b) => {
        const m = formatNyParts(b.time).minutesOfDay;
        return (m >= 120 && m <= 300) || (m >= 480 && m <= 720);
      });
      if (hasSession && sub.length >= 100) {
        idx += 1;
        const s = sub[0].time;
        const e = sub[sub.length - 1].time;
        const sp = formatNyParts(s);
        const ep = formatNyParts(e);
        slices.push({
          id: `nq-m5-${sp.date}-w${idx}`,
          timeframe: 'M5',
          sessionType: 'london-ny',
          label: [`NQ=F M5 · ${sp.date} (${sp.clock}–${ep.clock} NY)`, `NQ=F M5 · ${sp.date} (${sp.clock}–${ep.clock} NY)`],
          startIso: new Date(s * 1000).toISOString(),
          endIso: new Date(e * 1000).toISOString(),
          startNy: `${sp.date} ${sp.clock}`,
          endNy: `${ep.date} ${ep.clock}`,
          barCount: sub.length,
          bars: sub,
        });
      }
      pos += windowLen;
    }
  }
  return slices;
}

function aggregateBars(bars: OhlcBar[], intervalSec: number): OhlcBar[] {
  const buckets = new Map<number, OhlcBar>();
  for (const b of bars) {
    const bucket = Math.floor(b.time / intervalSec) * intervalSec;
    const prev = buckets.get(bucket);
    if (!prev) {
      buckets.set(bucket, { ...b, time: bucket });
    } else {
      prev.high = Math.max(prev.high, b.high);
      prev.low = Math.min(prev.low, b.low);
      prev.close = b.close;
    }
  }
  return validateBars([...buckets.values()], intervalSec);
}

function buildWave3ReplaysAndDatasets(
  bars1m: OhlcBar[],
  bars5m: OhlcBar[],
  bars15m: OhlcBar[],
  fetchedAt: string,
  writeDatasets = true,
) {
  const used: Array<[number, number]> = [];
  const isFree = (sub: OhlcBar[]) => {
    if (!sub.length) return false;
    const s = sub[0].time;
    const e = sub[sub.length - 1].time;
    return !used.some(([us, ue]) => Math.max(s, us) <= Math.min(e, ue));
  };
  const claim = (sub: OhlcBar[]) => {
    used.push([sub[0].time, sub[sub.length - 1].time]);
  };

  const fmtP = (p: number) => p.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  const groupByDate = (bars: OhlcBar[]) => {
    const map = new Map<string, OhlcBar[]>();
    for (const b of bars) {
      const d = formatNyParts(b.time).date;
      const list = map.get(d) ?? [];
      list.push(b);
      map.set(d, list);
    }
    return [...map.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  };

  const days5m = groupByDate(bars5m);
  const days1m = groupByDate(bars1m);

  // Derive prior-session / H1 context from the multi-day 5m pool ahead of any slice start
  const getHtfStats = (firstTime: number) => {
    const prior = bars5m.filter((b) => b.time < firstTime);
    const lookback = prior.slice(-288); // ~24h of 5m trading
    const older = prior.slice(-576, -288);
    if (lookback.length < 24) {
      return {
        priorHigh: 0,
        priorLow: 0,
        mid: 0,
        trendUp: true,
        drawHigh: 0,
        drawLow: 0,
      };
    }
    let priorHigh = -Infinity;
    let priorLow = Infinity;
    for (const b of lookback) {
      if (b.high > priorHigh) priorHigh = b.high;
      if (b.low < priorLow) priorLow = b.low;
    }
    const mid = roundTick((priorHigh + priorLow) / 2);
    const prevClose = older.length ? older[older.length - 1].close : lookback[0].open;
    const lastClose = lookback[lookback.length - 1].close;
    const trendUp = lastClose >= prevClose;
    return {
      priorHigh: roundTick(priorHigh),
      priorLow: roundTick(priorLow),
      mid,
      trendUp,
      drawHigh: roundTick(priorHigh),
      drawLow: roundTick(priorLow),
    };
  };

  interface DetectedSetup {
    bars: OhlcBar[];
    revealStartIndex: number;
    date: string;
    direction: 'LONG' | 'SHORT';
    score: number;
    liqIdx: number;
    liqPrice: number;
    sweepIdx: number;
    sweepPrice: number;
    mssStartIdx: number;
    mssIdx: number;
    mssPrice: number;
    arrayStartIdx: number;
    arrayTop: number;
    arrayBottom: number;
    arrayKind: 'FVG' | 'BREAKER' | 'OTE';
    entryIdx: number;
    entryPrice: number;
    stopPrice: number;
    targetPrice: number;
    exitIdx: number;
    rr: number;
  }

  const scanSliceForSetup = (
    sub: OhlcBar[],
    revealIdx: number,
    kzStartMin: number,
    kzEndMin: number,
    date: string,
    preferredDir: 'LONG' | 'SHORT' | 'EITHER',
    mode: 'fvg' | 'breaker' | 'ote',
  ): DetectedSetup | null => {
    const ranges = sub.map((b) => b.high - b.low).sort((a, b) => a - b);
    const medRange = Math.max(0.5, ranges[Math.floor(ranges.length / 2)] || 2);

    let best: DetectedSetup | null = null;
    const dirs: Array<'LONG' | 'SHORT'> = preferredDir === 'EITHER' ? ['SHORT', 'LONG'] : [preferredDir];

    for (const dir of dirs) {
      for (let s = Math.max(revealIdx, 18); s < sub.length - 16; s++) {
        const minOfDay = formatNyParts(sub[s].time).minutesOfDay;
        if (minOfDay < kzStartMin - 20 || minOfDay > kzEndMin + 10) continue;

        // Pre-sweep untouched liquidity pool in [s - 28 .. s - 4]
        const poolStart = Math.max(2, s - 28);
        const poolEnd = s - 4;
        if (poolEnd <= poolStart) continue;

        let liqIdx = poolStart;
        let liqPrice = dir === 'SHORT' ? sub[poolStart].high : sub[poolStart].low;
        for (let i = poolStart + 1; i <= poolEnd; i++) {
          if (dir === 'SHORT' && sub[i].high > liqPrice) {
            liqPrice = sub[i].high;
            liqIdx = i;
          } else if (dir === 'LONG' && sub[i].low < liqPrice) {
            liqPrice = sub[i].low;
            liqIdx = i;
          }
        }
        if (s - liqIdx < 4) continue;

        // Verify ZERO bars between liqIdx and sweep bar s already pierced liqPrice
        let poolBrokenEarly = false;
        for (let i = liqIdx + 1; i < s; i++) {
          if (dir === 'SHORT' && sub[i].high >= liqPrice) {
            poolBrokenEarly = true;
            break;
          }
          if (dir === 'LONG' && sub[i].low <= liqPrice) {
            poolBrokenEarly = true;
            break;
          }
        }
        if (poolBrokenEarly) continue;

        // Check liquidity sweep at s (with reclaim within s or s+1)
        const swept =
          dir === 'SHORT'
            ? sub[s].high > liqPrice && (sub[s].close < liqPrice || sub[s + 1].close < liqPrice)
            : sub[s].low < liqPrice && (sub[s].close > liqPrice || sub[s + 1].close > liqPrice);
        if (!swept) continue;

        const sweepExtreme =
          dir === 'SHORT'
            ? Math.max(sub[s].high, sub[s + 1]?.high ?? sub[s].high)
            : Math.min(sub[s].low, sub[s + 1]?.low ?? sub[s].low);

        // Find protected swing for MSS between [s - 8 .. s]
        let mssStartIdx = s - 2;
        let mssPrice = sub[mssStartIdx].low;
        if (dir === 'SHORT') {
          mssPrice = Infinity;
          for (let i = Math.max(poolStart, s - 8); i <= s; i++) {
            if (sub[i].low < mssPrice) {
              mssPrice = sub[i].low;
              mssStartIdx = i;
            }
          }
        } else {
          mssPrice = -Infinity;
          for (let i = Math.max(poolStart, s - 8); i <= s; i++) {
            if (sub[i].high > mssPrice) {
              mssPrice = sub[i].high;
              mssStartIdx = i;
            }
          }
        }

        // Look forward 1..10 bars for displacement MSS close
        let mssIdx = -1;
        for (let k = s + 1; k <= Math.min(sub.length - 10, s + 10); k++) {
          const body = Math.abs(sub[k].close - sub[k].open);
          const broke =
            dir === 'SHORT'
              ? sub[k].close < mssPrice - medRange * 0.15 && sub[k].close < sub[k].open
              : sub[k].close > mssPrice + medRange * 0.15 && sub[k].close > sub[k].open;
          if (broke && body >= medRange * 0.55) {
            mssIdx = k;
            break;
          }
        }
        if (mssIdx === -1) continue;

        // Determine Entry Array (FVG / Breaker / OTE)
        let arrayStartIdx = Math.max(s, mssIdx - 1);
        let arrayTop = 0;
        let arrayBottom = 0;
        let arrayKind: 'FVG' | 'BREAKER' | 'OTE' = mode === 'breaker' ? 'BREAKER' : mode === 'ote' ? 'OTE' : 'FVG';
        let foundFvg = false;

        for (let k = Math.max(s, 1); k <= Math.min(sub.length - 4, mssIdx + 2); k++) {
          if (dir === 'SHORT' && sub[k - 1].low > sub[k + 1].high + 0.25) {
            arrayStartIdx = k - 1;
            arrayTop = roundTick(sub[k - 1].low);
            arrayBottom = roundTick(sub[k + 1].high);
            foundFvg = true;
            break;
          }
          if (dir === 'LONG' && sub[k - 1].high + 0.25 < sub[k + 1].low) {
            arrayStartIdx = k - 1;
            arrayTop = roundTick(sub[k + 1].low);
            arrayBottom = roundTick(sub[k - 1].high);
            foundFvg = true;
            break;
          }
        }

        if (mode === 'fvg' && !foundFvg) continue;

        if (mode === 'breaker') {
          // Last opposing candle near the swept swing that price closed cleanly through
          let oppIdx = -1;
          for (let k = s - 1; k >= Math.max(poolStart, s - 6); k--) {
            if (dir === 'SHORT' && sub[k].close > sub[k].open) {
              oppIdx = k;
              break;
            }
            if (dir === 'LONG' && sub[k].close < sub[k].open) {
              oppIdx = k;
              break;
            }
          }
          if (oppIdx !== -1) {
            arrayStartIdx = oppIdx;
            arrayTop = roundTick(sub[oppIdx].high);
            arrayBottom = roundTick(sub[oppIdx].low);
          } else if (!foundFvg) {
            continue;
          }
        }

        if (mode === 'ote') {
          let legExtreme = dir === 'LONG' ? sub[mssIdx].high : sub[mssIdx].low;
          for (let k = mssIdx; k <= Math.min(sub.length - 5, mssIdx + 3); k++) {
            legExtreme = dir === 'LONG' ? Math.max(legExtreme, sub[k].high) : Math.min(legExtreme, sub[k].low);
          }
          const span = Math.abs(legExtreme - sweepExtreme);
          if (span < medRange * 2.5) continue;
          arrayStartIdx = s;
          if (dir === 'LONG') {
            arrayTop = roundTick(sweepExtreme + span * (1 - 0.618));
            arrayBottom = roundTick(sweepExtreme + span * (1 - 0.79));
          } else {
            arrayBottom = roundTick(sweepExtreme - span * (1 - 0.618));
            arrayTop = roundTick(sweepExtreme - span * (1 - 0.79));
          }
        }

        const zoneHeight = Math.abs(arrayTop - arrayBottom);
        if (zoneHeight <= 0.25) continue;

        const entryPrice = roundTick((arrayTop + arrayBottom) / 2);
        const stopBuffer = Math.max(1.5, roundTick(medRange * 0.35));
        const stopPrice =
          dir === 'SHORT'
            ? roundTick(Math.max(sweepExtreme, arrayTop) + stopBuffer)
            : roundTick(Math.min(sweepExtreme, arrayBottom) - stopBuffer);
        const riskPts = Math.abs(entryPrice - stopPrice);
        if (riskPts < 2.5 || riskPts > Math.max(180, medRange * 25)) continue;

        const targetPrice =
          dir === 'SHORT' ? roundTick(entryPrice - riskPts * 1.9) : roundTick(entryPrice + riskPts * 1.9);

        // Verify pullback fill inside 1..18 bars after mssIdx and clean target hit before stop
        let entryIdx = -1;
        for (let k = mssIdx + 1; k <= Math.min(sub.length - 5, mssIdx + 18); k++) {
          const touched =
            dir === 'SHORT'
              ? sub[k].high >= arrayBottom && sub[k].high < stopPrice
              : sub[k].low <= arrayTop && sub[k].low > stopPrice;
          if (touched) {
            entryIdx = k;
            break;
          }
          // Invalidated if stop hit before entry or ran away > 1.8R before pullback
          if (dir === 'SHORT' && sub[k].high >= stopPrice) break;
          if (dir === 'LONG' && sub[k].low <= stopPrice) break;
        }
        if (entryIdx === -1) continue;

        let exitIdx = -1;
        let stoppedOut = false;
        for (let k = entryIdx + 1; k < sub.length; k++) {
          if (dir === 'SHORT') {
            if (sub[k].high >= stopPrice) {
              stoppedOut = true;
              break;
            }
            if (sub[k].low <= targetPrice) {
              exitIdx = k;
              break;
            }
          } else {
            if (sub[k].low <= stopPrice) {
              stoppedOut = true;
              break;
            }
            if (sub[k].high >= targetPrice) {
              exitIdx = k;
              break;
            }
          }
        }
        if (stoppedOut || exitIdx === -1 || exitIdx - entryIdx < 4) continue;

        const rr = Number((Math.abs(targetPrice - entryPrice) / riskPts).toFixed(2));
        const sweepWick =
          dir === 'SHORT'
            ? (sweepExtreme - Math.max(sub[s].open, sub[s].close)) / medRange
            : (Math.min(sub[s].open, sub[s].close) - sweepExtreme) / medRange;
        const speedBonus = Math.max(0, 12 - (exitIdx - entryIdx)) * 0.4;
        const fvgBonus = foundFvg ? 2.5 : 0;
        const score = sweepWick * 2 + speedBonus + fvgBonus + Math.min(3, riskPts / medRange);

        if (!best || score > best.score) {
          best = {
            bars: sub,
            revealStartIndex: revealIdx,
            date,
            direction: dir,
            score,
            liqIdx,
            liqPrice: roundTick(liqPrice),
            sweepIdx: s,
            sweepPrice: roundTick(sweepExtreme),
            mssStartIdx,
            mssIdx,
            mssPrice: roundTick(mssPrice),
            arrayStartIdx,
            arrayTop: roundTick(arrayTop),
            arrayBottom: roundTick(arrayBottom),
            arrayKind,
            entryIdx,
            entryPrice,
            stopPrice,
            targetPrice,
            exitIdx,
            rr,
          };
        }
      }
    }
    return best;
  };

  const findBestModelSession = (
    poolDays: Array<[string, OhlcBar[]]>,
    startMin: number,
    endMin: number,
    kzStartMin: number,
    kzEndMin: number,
    minBars: number,
    maxBars: number,
    preferredDir: 'LONG' | 'SHORT' | 'EITHER',
    mode: 'fvg' | 'breaker' | 'ote',
  ): DetectedSetup | null => {
    const candidates: DetectedSetup[] = [];
    for (const [date, dayBars] of poolDays) {
      const sub = dayBars.filter((b) => {
        const m = formatNyParts(b.time).minutesOfDay;
        return m >= startMin && m <= endMin;
      });
      if (sub.length < minBars || sub.length > maxBars || !isFree(sub)) continue;
      let maxGap = 0;
      for (let i = 1; i < sub.length; i++) maxGap = Math.max(maxGap, sub[i].time - sub[i - 1].time);
      if (maxGap > 1800) continue;
      const revealIdx = sub.findIndex((b) => formatNyParts(b.time).minutesOfDay >= kzStartMin);
      if (revealIdx < 16 || revealIdx > sub.length - 28) continue;
      const setup = scanSliceForSetup(sub, revealIdx, kzStartMin, kzEndMin, date, preferredDir, mode);
      if (setup) candidates.push(setup);
    }
    candidates.sort((a, b) => b.score - a.score);
    const chosen = candidates[0] ?? null;
    if (chosen) claim(chosen.bars);
    return chosen;
  };

  const findVolatileTrapSession = (
    poolDays: Array<[string, OhlcBar[]]>,
    startMin: number,
    endMin: number,
    kzStartMin: number,
  ) => {
    const scored: Array<{ bars: OhlcBar[]; revealStartIndex: number; date: string; score: number; spikeIdx: number; med: number }> = [];
    for (const [date, dayBars] of poolDays) {
      const sub = dayBars.filter((b) => {
        const m = formatNyParts(b.time).minutesOfDay;
        return m >= startMin && m <= endMin;
      });
      if (sub.length < 85 || sub.length > 135 || !isFree(sub)) continue;
      let maxGap = 0;
      for (let i = 1; i < sub.length; i++) maxGap = Math.max(maxGap, sub[i].time - sub[i - 1].time);
      if (maxGap > 1800) continue;
      const revealIdx = sub.findIndex((b) => formatNyParts(b.time).minutesOfDay >= kzStartMin);
      if (revealIdx < 18 || revealIdx > sub.length - 30) continue;
      const ranges = sub.map((b) => b.high - b.low).sort((a, b) => a - b);
      const med = Math.max(0.5, ranges[Math.floor(ranges.length / 2)] || 2);
      let spikeIdx = revealIdx;
      let maxR = -1;
      for (let i = revealIdx; i < sub.length - 10; i++) {
        const r = sub[i].high - sub[i].low;
        if (r > maxR) {
          maxR = r;
          spikeIdx = i;
        }
      }
      scored.push({ bars: sub, revealStartIndex: revealIdx, date, score: maxR / med, spikeIdx, med });
    }
    scored.sort((a, b) => b.score - a.score);
    const chosen = scored[0] ?? null;
    if (chosen) claim(chosen.bars);
    return chosen;
  };

  const computeFocusedRange = (totalBars: number, anchorStart: number, anchorEnd: number): [number, number] => {
    const spanNeeded = anchorEnd - anchorStart + 10;
    const targetSpan = Math.max(36, Math.min(50, spanNeeded));
    const center = Math.floor((anchorStart + anchorEnd) / 2);
    let start = Math.max(0, center - Math.floor(targetSpan * 0.45));
    let end = start + targetSpan;
    if (end > totalBars - 1) {
      end = totalBars - 1;
      start = Math.max(0, end - targetSpan);
    }
    return [start, end];
  };

  const buildStandardPackFields = (
    slug: string,
    kzLabel: [string, string],
    modelNameEn: string,
    modelNameUr: string,
    arrayWordEn: string,
    arrayWordUr: string,
    setup: DetectedSetup,
  ) => {
    const bars = setup.bars;
    const htf = getHtfStats(bars[0].time);
    const isShort = setup.direction === 'SHORT';
    const liqPoolType = isShort ? 'BSL' : 'SSL';
    const drawType = isShort ? 'SSL' : 'BSL';
    const drawPrice = isShort ? htf.drawLow || roundTick(setup.targetPrice) : htf.drawHigh || roundTick(setup.targetPrice);

    const sweepClock = formatNyParts(bars[setup.sweepIdx].time).clock;
    const mssClock = formatNyParts(bars[setup.mssIdx].time).clock;
    const entryClock = formatNyParts(bars[setup.entryIdx].time).clock;

    const liqStartTime = bars[Math.max(0, setup.liqIdx - 2)].time;
    const liqEndTime = bars[Math.min(bars.length - 1, setup.sweepIdx + 2)].time;
    const mssEndTime = bars[Math.min(bars.length - 1, setup.mssIdx + 2)].time;
    const arrayEndTime = bars[Math.min(bars.length - 1, Math.max(setup.entryIdx + 4, setup.mssIdx + 8))].time;
    const boxEndTime = bars[Math.min(bars.length - 1, setup.exitIdx + 3)].time;

    const focusedRange = computeFocusedRange(
      bars.length,
      Math.max(0, setup.liqIdx - 4),
      Math.min(bars.length - 1, Math.max(setup.exitIdx + 2, setup.entryIdx + 10)),
    );

    const htfContext = {
      dailyBias: isShort ? (['Bearish', 'بیئرش'] as [string, string]) : (['Bullish', 'بلش'] as [string, string]),
      biasTone: isShort ? ('bearish' as const) : ('bullish' as const),
      htfDraw: [
        `H1 Draw: ${fmtP(drawPrice)} ${drawType}`,
        `H1 ہدف: ${fmtP(drawPrice)} ${drawType}`,
      ] as [string, string],
      htfNarrative: isShort
        ? ([
            `Prior-session external liquidity spans ${fmtP(htf.priorLow)} to ${fmtP(htf.priorHigh)} (midpoint ${fmtP(htf.mid)}). Look for price to run above short-term ${liqPoolType} at ${fmtP(setup.liqPrice)} inside ${kzLabel[0]}, reject, and expand toward ${fmtP(drawPrice)} ${drawType}.`,
            `پچھلے سیشن کی بیرونی لیکویڈیٹی ${fmtP(htf.priorLow)} سے ${fmtP(htf.priorHigh)} (وسط ${fmtP(htf.mid)}) کے درمیان ہے۔ ${kzLabel[1]} میں ${fmtP(setup.liqPrice)} پر قریبی ${liqPoolType} سویپ اور ریجیکشن کے بعد ${fmtP(drawPrice)} ${drawType} کی طرف توسیع دیکھیں۔`,
          ] as [string, string])
        : ([
            `Prior-session range sits between ${fmtP(htf.priorLow)} and ${fmtP(htf.priorHigh)} (midpoint ${fmtP(htf.mid)}). Inside ${kzLabel[0]}, look for stops below ${fmtP(setup.liqPrice)} ${liqPoolType} to be purged before expanding higher toward ${fmtP(drawPrice)} ${drawType}.`,
            `پچھلے سیشن کی حد ${fmtP(htf.priorLow)} اور ${fmtP(htf.priorHigh)} (وسط ${fmtP(htf.mid)}) کے درمیان ہے۔ ${kzLabel[1]} میں ${fmtP(setup.liqPrice)} ${liqPoolType} کے نیچے سویپ کے بعد ${fmtP(drawPrice)} ${drawType} کی طرف تیزی کی توسیع دیکھیں۔`,
          ] as [string, string]),
    };

    const setupGeometry = {
      direction: setup.direction,
      liquidityStartTime: liqStartTime,
      liquidityEndTime: liqEndTime,
      liquidityPrice: setup.liqPrice,
      liquidityLabel: [`① ${liqPoolType} ${fmtP(setup.liqPrice)}`, `① ${liqPoolType} ${fmtP(setup.liqPrice)}`] as [string, string],
      sweepTime: bars[setup.sweepIdx].time,
      sweepPrice: setup.sweepPrice,
      sweepIsHigh: isShort,
      sweepLabel: [`② Sweep ✕ ${fmtP(setup.sweepPrice)}`, `② سویپ ✕ ${fmtP(setup.sweepPrice)}`] as [string, string],
      mssStartTime: bars[setup.mssStartIdx].time,
      mssEndTime,
      mssPrice: setup.mssPrice,
      mssLabel: [`③ MSS ${fmtP(setup.mssPrice)}`, `③ MSS ${fmtP(setup.mssPrice)}`] as [string, string],
      arrayStartTime: bars[setup.arrayStartIdx].time,
      arrayEndTime,
      arrayTop: setup.arrayTop,
      arrayBottom: setup.arrayBottom,
      arrayLabel: [`④ ${arrayWordEn}`, `④ ${arrayWordUr}`] as [string, string],
      entryTime: bars[setup.entryIdx].time,
      endTime: boxEndTime,
      entryPrice: setup.entryPrice,
      stopPrice: setup.stopPrice,
      targetPrice: setup.targetPrice,
    };

    const walkthroughSteps = [
      {
        step: 1 as const,
        title: [`① Spot ${liqPoolType} Liquidity`, `① ${liqPoolType} لیکویڈیٹی تلاش کریں`] as [string, string],
        description: [
          `Before the ${modelNameEn} setup triggers, stop orders accumulate ${isShort ? 'above' : 'below'} a clear untouched swing ${isShort ? 'high' : 'low'} at ${fmtP(setup.liqPrice)}. Mark this resting pool on your chart and stay patient.`,
          `${modelNameUr} ٹرگر سے پہلے ${fmtP(setup.liqPrice)} کی غیر چھوئی گئی سطح کے ${isShort ? 'اوپر' : 'نیچے'} اسٹاپ آرڈرز جمع ہوتے ہیں۔ اس پول کو نشان زد کریں اور صبر کریں۔`,
        ] as [string, string],
        lookFor: [
          `An untouched amber dashed swing ${isShort ? 'high' : 'low'} (${liqPoolType}) sitting clearly in ${kzLabel[0].split('(')[0].trim()} preparation.`,
          `تیاری کے دوران واضح امبر ڈیشڈ سوئنگ ${isShort ? 'ہائی' : 'لو'} (${liqPoolType}) جو ابھی تک نہیں ٹوٹی۔`,
        ] as [string, string],
        whyItMatters: [
          `Clustered stop orders act like a magnet for short-term price probes before a true directional move develops.`,
          `جمع شدہ اسٹاپ آرڈرز اصل سمت میں حرکت سے پہلے مختصر سویپ کے لیے مقناطیس کا کام کرتے ہیں۔`,
        ] as [string, string],
        avoidMistake: [
          `Never guess a reversal before the liquidity pool is actually swept—wait for the trap to spring first.`,
          `لیکویڈیٹی سویپ ہونے سے پہلے ہرگز اندازے سے ریورسل ٹریڈ نہ لیں۔`,
        ] as [string, string],
        revealBarIndex: Math.min(bars.length - 1, Math.max(setup.revealStartIndex + 2, setup.sweepIdx - 1)),
        showLiquidity: true,
      },
      {
        step: 2 as const,
        title: [`② ${liqPoolType} Sweep (${sweepClock} ET)`, `② ${liqPoolType} سویپ (${sweepClock} ET)`] as [string, string],
        description: [
          `At ${sweepClock} ET, price wicks ${isShort ? 'above' : 'below'} ${fmtP(setup.liqPrice)} to ${fmtP(setup.sweepPrice)} and immediately snaps back across the level, trapping breakout traders on the wrong side.`,
          `${sweepClock} ET پر قیمت ${fmtP(setup.liqPrice)} سے نکل کر ${fmtP(setup.sweepPrice)} تک جاتی ہے اور فوراً واپس اندر بند ہو کر بریک آؤٹ ٹریڈرز کو پھنسا دیتی ہے۔`,
        ] as [string, string],
        lookFor: [
          `The rose spotlight candle probing past ${fmtP(setup.liqPrice)} without holding sustained closes beyond it.`,
          `گلاب رنگ کی اسپاٹ لائٹ کینڈل جو ${fmtP(setup.liqPrice)} سے باہر جا کر فوراً واپس اندر بند ہوتی ہے۔`,
        ] as [string, string],
        whyItMatters: [
          `Breakout buyers/sellers trigger stops and get caught offside, providing fuel for the opposite direction toward ${fmtP(drawPrice)}.`,
          `غلط سمت کے بریک آؤٹ آرڈرز پکڑے جانے سے ${fmtP(drawPrice)} کی مخالف سمت حرکت کو ایندھن ملتا ہے۔`,
        ] as [string, string],
        avoidMistake: [
          `Do not chase the sweep wick blindly—a sweep alone does not confirm a reversal without structure shifting next.`,
          `صرف سویپ وک دیکھ کر فوراً انٹری نہ لیں؛ ڈھانچے کی تبدیلی کی تصدیق کا انتظار کریں۔`,
        ] as [string, string],
        revealBarIndex: setup.sweepIdx,
        showLiquidity: true,
        showSweep: true,
      },
      {
        step: 3 as const,
        title: [`③ Displacement & MSS (${mssClock} ET)`, `③ ڈسپلیسمنٹ اور MSS (${mssClock} ET)`] as [string, string],
        description: [
          `Strong energetic candles close cleanly ${isShort ? 'below' : 'above'} the protected swing at ${fmtP(setup.mssPrice)} (${mssClock} ET). This Market Structure Shift confirms sellers/buyers have taken control.`,
          `مضبوط کینڈلز ${mssClock} ET پر ${fmtP(setup.mssPrice)} کے محفوظ سوئنگ کے ${isShort ? 'نیچے' : 'اوپر'} کلوز دیتی ہیں۔ یہ MSS سمت کی تبدیلی کی تصدیق کرتا ہے۔`,
        ] as [string, string],
        lookFor: [
          `A clean candle body closing through the violet MSS line at ${fmtP(setup.mssPrice)} with momentum—not a weak hesitant wick.`,
          `واضح کینڈل باڈی جو جامنی MSS لائن (${fmtP(setup.mssPrice)}) کے پار رفتار کے ساتھ کلوز ہو، نہ کہ صرف کمزور وک۔`,
        ] as [string, string],
        whyItMatters: [
          `The MSS separates true institutional displacement from a simple pause and establishes a clear ${isShort ? 'bearish' : 'bullish'} invalidation point.`,
          `MSS حقیقی ڈسپلیسمنٹ کو عام وقفے سے الگ کرتا ہے اور واضح ${isShort ? 'بیئرش' : 'بلش'} حد قائم کرتا ہے۔`,
        ] as [string, string],
        avoidMistake: [
          `Avoid entering on slow sideways drift—look for clear body displacement leaving behind an entry zone.`,
          `سست یا افقی حرکت پر ٹریڈ نہ کریں؛ واضح رفتار کا انتظار کریں۔`,
        ] as [string, string],
        revealBarIndex: setup.mssIdx,
        showLiquidity: true,
        showSweep: true,
        showMss: true,
      },
      {
        step: 4 as const,
        title: [`④ ${arrayWordEn} Entry & +${setup.rr.toFixed(1)}R Target`, `④ ${arrayWordUr} انٹری اور +${setup.rr.toFixed(1)}R ہدف`] as [string, string],
        description: [
          `Price pulls back into the sky ${arrayWordEn} zone (${fmtP(setup.arrayBottom)}–${fmtP(setup.arrayTop)}) near ${entryClock} ET. Entering at ${fmtP(setup.entryPrice)} with stop at ${fmtP(setup.stopPrice)} captures +${setup.rr.toFixed(1)}R toward ${fmtP(setup.targetPrice)}.`,
          `قیمت ${entryClock} ET کے قریب آسمانی ${arrayWordUr} زون (${fmtP(setup.arrayBottom)}–${fmtP(setup.arrayTop)}) میں واپس آتی ہے۔ ${fmtP(setup.entryPrice)} پر انٹری اور ${fmtP(setup.stopPrice)} پر اسٹاپ ${fmtP(setup.targetPrice)} تک +${setup.rr.toFixed(1)}R دیتا ہے۔`,
        ] as [string, string],
        lookFor: [
          `A controlled retest tapping the sky ${arrayWordEn} box inside the emerald/rose Risk-Reward zone.`,
          `آسمانی ${arrayWordUr} زون میں منظم پل بیک جہاں سبز/سرخ رسک ریوارڈ باکس شروع ہوتا ہے۔`,
        ] as [string, string],
        whyItMatters: [
          `Waiting for the pullback improves your stop placement and expands your reward-to-risk ratio (+${setup.rr.toFixed(1)}R).`,
          `پل بیک کا انتظار بہتر اسٹاپ اور مضبوط رسک ریوارڈ تناسب (+${setup.rr.toFixed(1)}R) فراہم کرتا ہے۔`,
        ] as [string, string],
        avoidMistake: [
          `Never widen the stop above ${fmtP(setup.stopPrice)} once filled—if the sweep extreme fails, the trade idea is invalidated.`,
          `انٹری کے بعد اسٹاپ ہرگز وسیع نہ کریں؛ اگر سویپ حد ٹوٹ جائے تو سیٹ اپ غلط ہو جاتا ہے۔`,
        ] as [string, string],
        revealBarIndex: Math.min(bars.length - 1, Math.max(setup.exitIdx + 2, setup.mssIdx + 12)),
        showLiquidity: true,
        showSweep: true,
        showMss: true,
        showArrayZone: true,
        showPositionBox: true,
      },
    ];

    return {
      slug,
      focusedRange,
      htfContext,
      setupGeometry,
      walkthroughSteps,
    };
  };

  // Pick and build all 6 distinct non-overlapping setups (run s2 1m Silver Bullet first before claiming 5m days)
  const s2m1 = findBestModelSession(days1m, 540, 780, 600, 660, 80, 245, 'SHORT', 'fvg');
  const s1 = findBestModelSession(days5m, 390, 840, 510, 660, 80, 140, 'EITHER', 'fvg');
  const s2 = s2m1 ?? findBestModelSession(days5m, 360, 960, 575, 675, 70, 145, 'SHORT', 'fvg');
  const s3 = findBestModelSession(days5m, 360, 840, 510, 660, 80, 140, 'EITHER', 'breaker');
  const s4 = findBestModelSession(days5m, 330, 840, 510, 660, 80, 140, 'LONG', 'ote');
  const s5 = findBestModelSession(days5m, 0, 540, 120, 300, 80, 140, 'EITHER', 'fvg');
  const s6 = findVolatileTrapSession(days5m, 390, 840, 510);

  if (!s1 || !s2 || !s3 || !s4 || !s5 || !s6) {
    throw new Error(
      `Missing textbook setup slice: s1=${!!s1}, s2=${!!s2}, s3=${!!s3}, s4=${!!s4}, s5=${!!s5}, s6=${!!s6}`,
    );
  }

  // Build trap pack walkthrough & geometry for news-driver-reversal
  const s6Bars = s6.bars;
  const s6PreSlice = s6Bars.slice(Math.max(0, s6.revealStartIndex - 18), s6.revealStartIndex);
  const s6PreHigh = roundTick(Math.max(...s6PreSlice.map((b) => b.high)));
  const s6PreLow = roundTick(Math.min(...s6PreSlice.map((b) => b.low)));
  const s6SpikeBar = s6Bars[s6.spikeIdx];
  const s6SpikeClock = formatNyParts(s6SpikeBar.time).clock;
  const s6WhipsawIdx = Math.min(s6Bars.length - 3, s6.spikeIdx + 2);
  const s6Focus = computeFocusedRange(s6Bars.length, Math.max(0, s6.revealStartIndex - 8), Math.min(s6Bars.length - 1, s6WhipsawIdx + 14));

  const s6Fields = {
    focusedRange: s6Focus,
    htfContext: {
      dailyBias: ['Neutral — Release Risk', 'غیر جانبدار — ریلیز رسک'] as [string, string],
      biasTone: 'neutral' as const,
      htfDraw: [`Pre-Release Range: ${fmtP(s6PreLow)}–${fmtP(s6PreHigh)}`, `ریلیز سے قبل کی حد: ${fmtP(s6PreLow)}–${fmtP(s6PreHigh)}`] as [string, string],
      htfNarrative: [
        `Prior to the 08:30 ET release, NQ=F compressed between ${fmtP(s6PreLow)} and ${fmtP(s6PreHigh)}. Sudden range expansion of ${(s6SpikeBar.high - s6SpikeBar.low).toFixed(2)} pts in one candle invalidates tight stops and makes Stand Aside the disciplined decision.`,
        `08:30 ET ریلیز سے قبل NQ=F ${fmtP(s6PreLow)} اور ${fmtP(s6PreHigh)} کے درمیان محدود رہا۔ ایک ہی کینڈل میں ${(s6SpikeBar.high - s6SpikeBar.low).toFixed(2)} پوائنٹس کا اچانک پھیلاؤ تنگ اسٹاپ کو غیر محفوظ بنا دیتا ہے اور ٹریڈ سے باہر رہنا ہی نظم و ضبط ہے۔`,
      ] as [string, string],
    },
    setupGeometry: {
      direction: 'NONE' as const,
      liquidityStartTime: s6PreSlice[0]?.time ?? s6Bars[0].time,
      liquidityEndTime: s6Bars[Math.min(s6Bars.length - 1, s6.spikeIdx + 2)].time,
      liquidityPrice: s6PreHigh,
      liquidityLabel: [`① Pre-News Range High ${fmtP(s6PreHigh)}`, `① پری نیوز ہائی ${fmtP(s6PreHigh)}`] as [string, string],
      sweepTime: s6SpikeBar.time,
      sweepPrice: s6SpikeBar.high,
      sweepIsHigh: true,
      sweepLabel: [`② Release Spike ${(s6SpikeBar.high - s6SpikeBar.low).toFixed(0)} pts`, `② ریلیز اسپائک ${(s6SpikeBar.high - s6SpikeBar.low).toFixed(0)} پوائنٹس`] as [string, string],
      mssStartTime: s6SpikeBar.time,
      mssEndTime: s6Bars[s6WhipsawIdx].time,
      mssPrice: s6PreLow,
      mssLabel: [`③ Two-Sided Whipsaw`, `③ دو طرفہ جھٹکا`] as [string, string],
      arrayStartTime: s6SpikeBar.time,
      arrayEndTime: s6Bars[Math.min(s6Bars.length - 1, s6WhipsawIdx + 6)].time,
      arrayTop: roundTick(Math.max(s6SpikeBar.open, s6SpikeBar.close)),
      arrayBottom: roundTick(Math.min(s6SpikeBar.open, s6SpikeBar.close)),
      arrayLabel: [`④ Spread & Slippage Zone`, `④ اسپریڈ اور سلپیج زون`] as [string, string],
    },
    walkthroughSteps: [
      {
        step: 1 as const,
        title: ['① Tight Pre-News Compression', '① ریلیز سے قبل محدود رینج'] as [string, string],
        description: [
          `Inside the 08:30 ET countdown, price coils between ${fmtP(s6PreLow)} and ${fmtP(s6PreHigh)}. Placing resting limit orders before the release exposes stops to sudden expansion.`,
          `08:30 ET سے قبل قیمت ${fmtP(s6PreLow)} اور ${fmtP(s6PreHigh)} کے درمیان سمٹتی ہے۔ ریلیز سے پہلے آرڈر لگانا اسٹاپ کو شدید رسک میں ڈالتا ہے۔`,
        ] as [string, string],
        lookFor: [
          `Narrow pre-release range highs (${fmtP(s6PreHigh)}) and lows (${fmtP(s6PreLow)}) before scheduled macro data.`,
          `اہم نیوز ریلیز سے قبل تنگ حد (${fmtP(s6PreLow)}–${fmtP(s6PreHigh)})۔`,
        ] as [string, string],
        whyItMatters: [
          `Thin pre-news order books frequently whip both sides of the compression range the moment data drops.`,
          `نیوز سے قبل کم لیکویڈیٹی کی وجہ سے ریلیز کے وقت قیمت دونوں طرف تیز جھٹکے دیتی ہے۔`,
        ] as [string, string],
        avoidMistake: [
          `Do not treat pre-news compression like a quiet Killzone consolidation—never place blind limits ahead of scheduled releases.`,
          `نیوز سے قبل کی تنگ حد کو عام کل زون نہ سمجھیں اور پیشگی آرڈرز نہ لگائیں۔`,
        ] as [string, string],
        revealBarIndex: s6.revealStartIndex,
        showLiquidity: true,
      },
      {
        step: 2 as const,
        title: [`② Sudden ${s6SpikeClock} ET Release Spike`, `② ${s6SpikeClock} ET اچانک ریلیز اسپائک`] as [string, string],
        description: [
          `At ${s6SpikeClock} ET, a single ${(s6SpikeBar.high - s6SpikeBar.low).toFixed(2)}-pt candle prints over ${s6.score.toFixed(1)}× median bar range, sweeping stops in seconds.`,
          `${s6SpikeClock} ET پر ایک کینڈل اوسط سے ${s6.score.toFixed(1)} گنا بڑی (${(s6SpikeBar.high - s6SpikeBar.low).toFixed(2)} پوائنٹس) بنتی ہے اور لمحوں میں اسٹاپ صاف کر دیتی ہے۔`,
        ] as [string, string],
        lookFor: [
          `An oversized rose spike candle dwarfing every surrounding 5-minute candle.`,
          `غیر معمولی طور پر بڑی گلاب رنگ کی کینڈل جو آس پاس کی تمام کینڈلز سے کئی گنا بڑی ہو۔`,
        ] as [string, string],
        whyItMatters: [
          `Giant release candles widen bid-ask spreads and cause slippage past normal stop distances.`,
          `بڑی نیوز کینڈلز اسپریڈ اور سلپیج بڑھا دیتی ہیں جس سے عام اسٹاپ غیر مؤثر ہو جاتے ہیں۔`,
        ] as [string, string],
        avoidMistake: [
          `Never jump into the middle of a spike candle out of fear of missing out—slippage often turns a 1R stop into a 2R loss.`,
          `تیز کینڈل کے درمیان FOMO میں آ کر ہرگز انٹری نہ لیں۔`,
        ] as [string, string],
        revealBarIndex: s6.spikeIdx,
        showLiquidity: true,
        showSweep: true,
      },
      {
        step: 3 as const,
        title: ['③ Two-Sided Whipsaw Break', '③ دو طرفہ اتار چڑھاؤ'] as [string, string],
        description: [
          `Following the initial spike, opposing bars whipsaw across ${fmtP(s6PreLow)} without clean displacement balance—chasing either side invites immediate stop-outs.`,
          `پہلے اسپائک کے بعد مخالف کینڈلز ${fmtP(s6PreLow)} کے گرد جھٹکے دیتی ہیں؛ کسی بھی سمت پیچھا کرنا فوری نقصان کا باعث بنتا ہے۔`,
        ] as [string, string],
        lookFor: [
          `Large opposing green and red candles snapping back through the pre-news midpoint.`,
          `بڑی سبز اور سرخ کینڈلز جو تیزی سے ایک دوسرے کے الٹ چلتی ہیں۔`,
        ] as [string, string],
        whyItMatters: [
          `Two-sided whipsaws erase both early longs and early shorts before true post-news structure settles.`,
          `دو طرفہ جھٹکے ابتدائی خریداروں اور بیچنے والوں دونوں کے اسٹاپ کھا جاتے ہیں۔`,
        ] as [string, string],
        avoidMistake: [
          `Do not try to revenge-trade a whipsaw reversal until spreads normalize and clean structure forms.`,
          `جھٹکوں کے دوران بدلے کی ٹریڈ لینے سے گریز کریں۔`,
        ] as [string, string],
        revealBarIndex: s6WhipsawIdx,
        showLiquidity: true,
        showSweep: true,
        showMss: true,
      },
      {
        step: 4 as const,
        title: ['④ Disciplined Stand-Aside Decision', '④ نظم و ضبط کے ساتھ ٹریڈ سے اجتناب'] as [string, string],
        description: [
          `Because volatility distortion widens slippage risk past normal R:R boundaries, choosing "Stand Aside (No Trade)" in Replay is the highest-discipline play here.`,
          `شدید اتار چڑھاؤ عام رسک ریوارڈ کو غیر متوازن کر دیتا ہے، اس لیے ری پلے میں "Stand Aside (No Trade)" کا انتخاب بہترین نظم و ضبط ہے۔`,
        ] as [string, string],
        lookFor: [
          `Erratic overlapping wicks inside the sky slippage zone with no clean R:R framing.`,
          `آسمانی سلپیج زون میں غیر مستحکم وکس اور غیر واضح رسک ریوارڈ۔`,
        ] as [string, string],
        whyItMatters: [
          `Capital preservation during chaotic release windows keeps your account intact for clean setups.`,
          `مشکل مارکیٹ میں سرمایہ بچانا صاف سیٹ اپس کے لیے اکاؤنٹ محفوظ رکھتا ہے۔`,
        ] as [string, string],
        avoidMistake: [
          `Avoid forcing a trade just because the chart is moving fast—staying flat is an active risk-management decision.`,
          `صرف تیز حرکت دیکھ کر زبردستی ٹریڈ نہ لیں؛ باہر رہنا بھی ایک پیشہ ورانہ فیصلہ ہے۔`,
        ] as [string, string],
        revealBarIndex: Math.min(s6Bars.length - 1, s6WhipsawIdx + 10),
        showLiquidity: true,
        showSweep: true,
        showMss: true,
        showArrayZone: true,
        showPositionBox: false,
      },
    ],
  };

  const replaySpecs = [
    {
      slug: 'ict-2022-model',
      title: ['ICT 2022 Model Replay (NQ=F)', 'ICT 2022 ماڈل ری پلے (NQ=F)'] as [string, string],
      subtitle: [
        'Pre-market context into the NY AM Killzone: wait for a sweep, displacement + MSS, and FVG retracement before entering.',
        'نیویارک AM کل زون سے پہلے کا پس منظر: انٹری سے پہلے سویپ، ڈسپلیسمنٹ + MSS اور FVG پل بیک کا انتظار کریں۔',
      ] as [string, string],
      timeframe: 'M5' as const,
      kzStart: 510,
      kzEnd: 660,
      kzLabel: ['NY AM Killzone (08:30–11:00 ET)', 'نیویارک AM کل زون (08:30–11:00 ET)'] as [string, string],
      isNoTradeTrap: false,
      bars: s1.bars,
      revealStartIndex: s1.revealStartIndex,
      date: s1.date,
      ...buildStandardPackFields(
        'ict-2022-model',
        ['NY AM Killzone (08:30–11:00 ET)', 'نیویارک AM کل زون (08:30–11:00 ET)'],
        'ICT 2022 Model',
        'ICT 2022 ماڈل',
        'FVG',
        'FVG',
        s1,
      ),
    },
    {
      slug: 'silver-bullet-short',
      title: [`Silver Bullet Window Replay (NQ=F ${s2m1 ? 'M1' : 'M5'})`, `سلور بُلٹ ونڈو ری پلے (NQ=F ${s2m1 ? 'M1' : 'M5'})`] as [string, string],
      subtitle: [
        'Starts ahead of the 10:00–11:00 ET Silver Bullet hour. Time your short entry inside the hour after displacement creates a Fair Value Gap.',
        '10:00–11:00 ET سلور بُلٹ گھنٹے سے پہلے آغاز۔ ڈسپلیسمنٹ کے بعد FVG میں شارٹ انٹری لیں۔',
      ] as [string, string],
      timeframe: (s2m1 ? 'M1' : 'M5') as 'M1' | 'M5',
      kzStart: 600,
      kzEnd: 660,
      kzLabel: ['Silver Bullet (10:00–11:00 ET)', 'سلور بُلٹ (10:00–11:00 ET)'] as [string, string],
      isNoTradeTrap: false,
      bars: s2.bars,
      revealStartIndex: s2.revealStartIndex,
      date: s2.date,
      ...buildStandardPackFields(
        'silver-bullet-short',
        ['Silver Bullet (10:00–11:00 ET)', 'سلور بُلٹ (10:00–11:00 ET)'],
        'Silver Bullet',
        'سلور بُلٹ',
        'FVG',
        'FVG',
        s2,
      ),
    },
    {
      slug: 'failed-ob-breaker',
      title: ['Failed Order Block & Breaker Replay (NQ=F)', 'ناکام آرڈر بلاک اور بریکر ری پلے (NQ=F)'] as [string, string],
      subtitle: [
        'Read early NY structure around the cash open: watch an opposing block fail into a Breaker Block after a liquidity sweep.',
        'نیویارک اوپن کے گرد ڈھانچہ پڑھیں: دیکھیں کس طرح مخالف بلاک سویپ کے بعد ناکام ہو کر بریکر بلاک بنتا ہے۔',
      ] as [string, string],
      timeframe: 'M5' as const,
      kzStart: 510,
      kzEnd: 660,
      kzLabel: ['NY AM Killzone (08:30–11:00 ET)', 'نیویارک AM کل زون (08:30–11:00 ET)'] as [string, string],
      isNoTradeTrap: false,
      bars: s3.bars,
      revealStartIndex: s3.revealStartIndex,
      date: s3.date,
      ...buildStandardPackFields(
        'failed-ob-breaker',
        ['NY AM Killzone (08:30–11:00 ET)', 'نیویارک AM کل زون (08:30–11:00 ET)'],
        'Breaker Block',
        'بریکر بلاک',
        'Breaker',
        'بریکر',
        s3,
      ),
    },
    {
      slug: 'ote-expansion-long',
      title: ['OTE Retracement & Expansion Replay (NQ=F)', 'OTE پل بیک اور توسیع ری پلے (NQ=F)'] as [string, string],
      subtitle: [
        'Observe the sweep and displacement impulse leg, wait for a retracement into the 61.8%–79% OTE pocket, and ride expansion higher.',
        'سویپ اور ڈسپلیسمنٹ لیگ دیکھیں، 61.8%–79% OTE زون میں واپسی پر انٹری لیں اور توسیع حاصل کریں۔',
      ] as [string, string],
      timeframe: 'M5' as const,
      kzStart: 510,
      kzEnd: 660,
      kzLabel: ['NY AM Killzone (08:30–11:00 ET)', 'نیویارک AM کل زون (08:30–11:00 ET)'] as [string, string],
      isNoTradeTrap: false,
      bars: s4.bars,
      revealStartIndex: s4.revealStartIndex,
      date: s4.date,
      ...buildStandardPackFields(
        'ote-expansion-long',
        ['NY AM Killzone (08:30–11:00 ET)', 'نیویارک AM کل زون (08:30–11:00 ET)'],
        'OTE Expansion',
        'OTE توسیع',
        'OTE (62–79%)',
        'OTE (62–79%)',
        s4,
      ),
    },
    {
      slug: 'london-judas-swing',
      title: ['London Killzone Judas Swing Replay (NQ=F)', 'لندن کل زون جوڈاس سوئنگ ری پلے (NQ=F)'] as [string, string],
      subtitle: [
        'Starts during late Asia consolidation ahead of the 02:00–05:00 ET London Killzone to frame the false manipulation leg.',
        '02:00–05:00 ET لندن کل زون سے پہلے ایشیا کنسولیڈیشن سے آغاز تاکہ جعلی جوڈاس حرکت پہچانی جا سکے۔',
      ] as [string, string],
      timeframe: 'M5' as const,
      kzStart: 120,
      kzEnd: 300,
      kzLabel: ['London Killzone (02:00–05:00 ET)', 'لندن کل زون (02:00–05:00 ET)'] as [string, string],
      isNoTradeTrap: false,
      bars: s5.bars,
      revealStartIndex: s5.revealStartIndex,
      date: s5.date,
      ...buildStandardPackFields(
        'london-judas-swing',
        ['London Killzone (02:00–05:00 ET)', 'لندن کل زون (02:00–05:00 ET)'],
        'London Judas Swing',
        'لندن جوڈاس سوئنگ',
        'FVG',
        'FVG',
        s5,
      ),
    },
    {
      slug: 'news-driver-reversal',
      title: ['High-Volatility Release Trap Replay (NQ=F)', 'تیز اتار چڑھاؤ نیوز ٹریپ ری پلے (NQ=F)'] as [string, string],
      subtitle: [
        'High-volatility whipsaw session around the NY release window. Recognise erratic spread spikes where Stand Aside (No Trade) is the disciplined call.',
        'نیویارک ریلیز ونڈو کے گرد شدید اتار چڑھاؤ والا سیشن۔ غیر مستحکم اسپائکس پہچانیں جہاں ٹریڈ نہ کرنا بہترین نظم و ضبط ہے۔',
      ] as [string, string],
      timeframe: 'M5' as const,
      kzStart: 510,
      kzEnd: 660,
      kzLabel: ['NY Volatile Release Window (08:30–11:00 ET)', 'نیویارک تیز اتار چڑھاؤ ونڈو (08:30–11:00 ET)'] as [string, string],
      isNoTradeTrap: true,
      bars: s6.bars,
      revealStartIndex: s6.revealStartIndex,
      date: s6.date,
      ...s6Fields,
    },
  ];

  const replaysDir = 'public/data/practice-v2/replays';
  fs.mkdirSync(replaysDir, { recursive: true });
  const replayMeta: Array<{ slug: string; bars: number; date: string; dir: string; tf: string }> = [];

  for (const spec of replaySpecs) {
    const bars = spec.bars;
    const pack = {
      slug: spec.slug,
      symbol: 'NQ=F',
      timeframe: spec.timeframe,
      tickSize: 0.25,
      pointValueNq: 20,
      pointValueMnq: 2,
      date: spec.date,
      startIso: new Date(bars[0].time * 1000).toISOString(),
      endIso: new Date(bars[bars.length - 1].time * 1000).toISOString(),
      revealStartIndex: spec.revealStartIndex,
      focusedRange: spec.focusedRange,
      killzoneWindow: {
        startMinute: spec.kzStart,
        endMinute: spec.kzEnd,
        label: spec.kzLabel,
      },
      isNoTradeTrap: spec.isNoTradeTrap,
      htfContext: spec.htfContext,
      setupGeometry: spec.setupGeometry,
      walkthroughSteps: spec.walkthroughSteps,
      title: spec.title,
      subtitle: spec.subtitle,
      source: 'Yahoo Finance · NQ=F',
      sourceUrl: 'https://finance.yahoo.com/quote/NQ%3DF/',
      bars,
    };
    fs.writeFileSync(`${replaysDir}/${spec.slug}.json`, JSON.stringify(pack));
    replayMeta.push({
      slug: spec.slug,
      bars: bars.length,
      date: spec.date,
      dir: spec.setupGeometry.direction,
      tf: spec.timeframe,
    });
  }

  console.log('Wave 3 Replays (Redesigned):', replayMeta);
  if (!writeDatasets) return;

  const datasetsDir = 'public/data/practice-v2/datasets';
  fs.mkdirSync(datasetsDir, { recursive: true });
  const datasetSpecs = [
    {
      id: 'nq-5m-60d',
      timeframe: 'M5',
      label: ['NQ=F · 5m (60-Day Pool)', 'NQ=F · 5 منٹ (60 دن کا ڈیٹا)'] as [string, string],
      bars: bars5m,
    },
    {
      id: 'nq-15m-60d',
      timeframe: 'M15',
      label: ['NQ=F · 15m (60-Day Pool)', 'NQ=F · 15 منٹ (60 دن کا ڈیٹا)'] as [string, string],
      bars: bars15m,
    },
    {
      id: 'nq-1m-7d',
      timeframe: 'M1',
      label: ['NQ=F · 1m (7-Day Pool)', 'NQ=F · 1 منٹ (7 دن کا ڈیٹا)'] as [string, string],
      bars: bars1m,
    },
  ];
  const datasetMeta: Array<{ id: string; bars: number; start: string; end: string; splitIndex: number }> = [];
  for (const ds of datasetSpecs) {
    const splitIndex = Math.floor(ds.bars.length * 0.65);
    const out = {
      id: ds.id,
      symbol: 'NQ=F',
      timeframe: ds.timeframe,
      tickSize: 0.25,
      fetchedAt,
      source: 'Yahoo Finance · NQ=F',
      sourceUrl: 'https://finance.yahoo.com/quote/NQ%3DF/',
      label: ds.label,
      startIso: new Date(ds.bars[0].time * 1000).toISOString(),
      endIso: new Date(ds.bars[ds.bars.length - 1].time * 1000).toISOString(),
      defaultSplitIndex: splitIndex,
      bars: ds.bars,
    };
    fs.writeFileSync(`${datasetsDir}/${ds.id}.json`, JSON.stringify(out));
    datasetMeta.push({
      id: ds.id,
      bars: ds.bars.length,
      start: out.startIso.slice(0, 16),
      end: out.endIso.slice(0, 16),
      splitIndex,
    });
  }

  console.log('Wave 3 Replays:', replayMeta);
  console.log('Wave 3 Datasets:', datasetMeta);
}

async function main() {
  const args = process.argv.slice(2);
  if (args.includes('--replays-only') && fs.existsSync('outputs/nq-wave2-pools.json')) {
    const pool = JSON.parse(fs.readFileSync('outputs/nq-wave2-pools.json', 'utf8')) as NqWave2Pool;
    const bars15m = aggregateBars(pool.bars5m, 900);
    buildWave3ReplaysAndDatasets(pool.bars1m, pool.bars5m, bars15m, pool.fetchedAt, false);
    return;
  }
  const csvIdx = args.indexOf('--from-csv');
  let bars1m: OhlcBar[] = [];
  let bars5m: OhlcBar[] = [];
  let bars15m: OhlcBar[] = [];
  let sourceLabel = 'Yahoo Finance · NQ=F';

  if (csvIdx !== -1 && args[csvIdx + 1]) {
    const csvPath = path.resolve(args[csvIdx + 1]);
    sourceLabel = `Databento CSV · ${path.basename(csvPath)}`;
    const parsed = parseCsvBars(csvPath);
    const diffs = parsed.slice(1).map((b, i) => b.time - parsed[i].time);
    const medianStep = diffs.sort((a, b) => a - b)[Math.floor(diffs.length / 2)] ?? 60;
    if (medianStep <= 90) {
      bars1m = parsed;
      bars5m = aggregateBars(parsed, 300);
      bars15m = aggregateBars(parsed, 900);
    } else {
      bars5m = parsed;
      bars15m = aggregateBars(parsed, 900);
    }
  } else {
    console.log('Fetching fresh NQ=F 1m (7d), 5m (60d), and 15m (60d) OHLC data from Yahoo Finance...');
    const [m1, m5, m15] = await Promise.all([
      fetchYahooChart('1m', '7d'),
      fetchYahooChart('5m', '60d'),
      fetchYahooChart('15m', '60d').catch(() => [] as OhlcBar[]),
    ]);
    bars1m = m1;
    bars5m = m5;
    bars15m = m15.length > 0 ? m15 : aggregateBars(m5, 900);
  }

  const sessions1m = slice1mSessions(bars1m);
  const sessions5m = slice5mSessions(bars5m);
  const sessions = [...sessions1m, ...sessions5m];

  const pool: NqWave2Pool = {
    fetchedAt: new Date().toISOString(),
    source: sourceLabel,
    symbol: 'NQ=F',
    tickSize: 0.25,
    raw1mCount: bars1m.length,
    raw5mCount: bars5m.length,
    raw1mRange: bars1m.length
      ? {
          startIso: new Date(bars1m[0].time * 1000).toISOString(),
          endIso: new Date(bars1m[bars1m.length - 1].time * 1000).toISOString(),
        }
      : null,
    raw5mRange: bars5m.length
      ? {
          startIso: new Date(bars5m[0].time * 1000).toISOString(),
          endIso: new Date(bars5m[bars5m.length - 1].time * 1000).toISOString(),
        }
      : null,
    bars1m,
    bars5m,
    sessions,
  };

  fs.mkdirSync('outputs', { recursive: true });
  fs.writeFileSync('outputs/nq-wave2-pools.json', JSON.stringify(pool));

  // Write 3 clean verified sessions for Delivery Suite interactive chart
  const deliveryChoices = [
    ...sessions1m.filter((s) => s.sessionType === 'ny-am').slice(-2),
    ...sessions5m.slice(-2),
  ].slice(0, 3);

  fs.mkdirSync('public/data/practice-v2', { recursive: true });
  fs.writeFileSync(
    'public/data/practice-v2/delivery-sessions.json',
    JSON.stringify({
      fetchedAt: pool.fetchedAt,
      source: 'Yahoo Finance · NQ=F',
      sourceUrl: 'https://finance.yahoo.com/quote/NQ%3DF/',
      symbol: 'NQ=F',
      tickSize: 0.25,
      sessions: deliveryChoices,
    }),
  );

  buildWave3ReplaysAndDatasets(bars1m, bars5m, bars15m, pool.fetchedAt);

  console.log(`Fetched NQ=F pools: 1m=${bars1m.length} bars (${pool.raw1mRange?.startIso} to ${pool.raw1mRange?.endIso})`);
  console.log(`Fetched NQ=F pools: 5m=${bars5m.length} bars (${pool.raw5mRange?.startIso} to ${pool.raw5mRange?.endIso})`);
  console.log(`Fetched NQ=F pools: 15m=${bars15m.length} bars`);
  console.log(`Sliced ${sessions1m.length} 1m sessions and ${sessions5m.length} 5m sessions.`);
  console.log(`Saved delivery-sessions.json with ${deliveryChoices.length} sessions.`);
}

const isMain = process.argv[1]?.replace(/\\/g, '/').endsWith('scripts/fetch-nq-data.ts');
if (isMain) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
