import type { Pair } from '../../data/bilingual';
import { INDICES_SESSION_WINDOWS, isMinuteInRange } from '../../data/marketData/sessionWindows';
import type { OhlcBar } from '../../types/practiceV2';

export type BtSessionFilter = 'all' | 'london' | 'ny-am' | 'silver-bullet';
export type BtStructureTrigger = 'mss' | 'cisd' | 'either';
export type BtEntryArray = 'first-fvg' | 'ce-fvg' | 'order-block' | 'ote';

export interface BacktestRuleConfig {
  sessionFilter: BtSessionFilter;
  requireSweep: boolean;
  structureTrigger: BtStructureTrigger;
  entryArray: BtEntryArray;
  targetR: 1.5 | 2 | 2.5 | 3;
  partialAt1RMoveBe: boolean;
  maxTradesPerDay: 1 | 2 | 3 | 5;
  costR: number;
}

export interface BacktestPreset {
  slug: string;
  name: Pair;
  summary: Pair;
  rules: BacktestRuleConfig;
}

export interface BacktestDataset {
  id: string;
  symbol: string;
  timeframe: string;
  tickSize: number;
  source: string;
  sourceUrl: string;
  label: Pair;
  startIso: string;
  endIso: string;
  defaultSplitIndex: number;
  bars: OhlcBar[];
}

export interface BacktestTrade {
  id: string;
  index: number;
  direction: 'LONG' | 'SHORT';
  day: string;
  isOutOfSample: boolean;
  liquidityStartTime?: number;
  liquidityPrice?: number;
  sweepIdx: number;
  sweepTime: number;
  sweepPrice: number;
  triggerIdx: number;
  triggerStartTime: number;
  triggerTime: number;
  triggerPrice: number;
  triggerKind: 'MSS' | 'CISD';
  zoneStartIdx: number;
  zoneEndIdx: number;
  zoneStartTime: number;
  zoneEndTime: number;
  zoneTop: number;
  zoneBottom: number;
  zoneLabel: string;
  entryBarIdx: number;
  entryTime: number;
  entryPrice: number;
  stopPrice: number;
  targetPrice: number;
  exitBarIdx: number;
  exitTime: number;
  exitPrice: number;
  exitReason: 'tp' | 'sl' | 'be' | 'eod';
  partialTaken?: boolean;
  grossR: number;
  netR: number;
  ambiguousIntrabar: boolean;
}

export interface BacktestMetrics {
  trades: number;
  unfilledLimits: number;
  wins: number;
  losses: number;
  winRatePct: number;
  expectancyR: number;
  profitFactor: number | null;
  maxDrawdownR: number;
  netR: number;
}

export interface BacktestRunResult {
  trades: BacktestTrade[];
  unfilledLimits: number;
  overall: BacktestMetrics;
  inSample: BacktestMetrics;
  outOfSample: BacktestMetrics;
  equityCurve: Array<{ time: number; value: number; isOutOfSample: boolean }>;
}

export const BACKTEST_PRESETS: readonly BacktestPreset[] = [
  {
    slug: '2022-mentorship-model',
    name: ['2022 Mentorship Model', '2022 مینٹرشپ ماڈل'],
    summary: [
      'NY AM KZ · Sweep + MSS · First FVG · 2.0R + Partial BE',
      'نیویارک AM · سویپ + MSS · پہلا FVG · 2.0R + جزوی BE',
    ],
    rules: {
      sessionFilter: 'ny-am',
      requireSweep: true,
      structureTrigger: 'mss',
      entryArray: 'first-fvg',
      targetR: 2,
      partialAt1RMoveBe: true,
      maxTradesPerDay: 2,
      costR: 0.05,
    },
  },
  {
    slug: 'silver-bullet',
    name: ['Silver Bullet (10–11 ET)', 'سلور بُلٹ (10–11 ET)'],
    summary: [
      '10:00–11:00 ET · Sweep + MSS/CISD · 50% CE FVG · 2.0R',
      '10:00–11:00 ET · سویپ + MSS/CISD · 50% CE FVG · 2.0R',
    ],
    rules: {
      sessionFilter: 'silver-bullet',
      requireSweep: true,
      structureTrigger: 'either',
      entryArray: 'ce-fvg',
      targetR: 2,
      partialAt1RMoveBe: false,
      maxTradesPerDay: 1,
      costR: 0.05,
    },
  },
  {
    slug: 'breaker-reversal',
    name: ['Breaker / OB Reversal', 'بریکر / آرڈر بلاک ریورسل'],
    summary: [
      'London KZ · Sweep + MSS · Order Block · 2.0R + Partial BE',
      'لندن کل زون · سویپ + MSS · آرڈر بلاک · 2.0R + جزوی BE',
    ],
    rules: {
      sessionFilter: 'london',
      requireSweep: true,
      structureTrigger: 'mss',
      entryArray: 'order-block',
      targetR: 2,
      partialAt1RMoveBe: true,
      maxTradesPerDay: 2,
      costR: 0.05,
    },
  },
  {
    slug: 'charter-model-1',
    name: ['Charter Model 1 (Intraday)', 'چارٹر ماڈل 1 (انٹرا ڈے)'],
    summary: [
      'NY AM KZ · Sweep + CISD · First FVG · 1.5R',
      'نیویارک AM · سویپ + CISD · پہلا FVG · 1.5R',
    ],
    rules: {
      sessionFilter: 'ny-am',
      requireSweep: true,
      structureTrigger: 'cisd',
      entryArray: 'first-fvg',
      targetR: 1.5,
      partialAt1RMoveBe: false,
      maxTradesPerDay: 3,
      costR: 0.05,
    },
  },
  {
    slug: 'charter-model-8',
    name: ['Charter Model 8 (OTE Range)', 'چارٹر ماڈل 8 (OTE رینج)'],
    summary: [
      'All Sessions · Sweep + Either · OTE 70.5% · 2.5R + Partial BE',
      'تمام سیشنز · سویپ + MSS/CISD · OTE 70.5% · 2.5R + جزوی BE',
    ],
    rules: {
      sessionFilter: 'all',
      requireSweep: true,
      structureTrigger: 'either',
      entryArray: 'ote',
      targetR: 2.5,
      partialAt1RMoveBe: true,
      maxTradesPerDay: 2,
      costR: 0.05,
    },
  },
  {
    slug: 'charter-model-9',
    name: ['Charter Model 9 (Trend Swing)', 'چارٹر ماڈل 9 (ٹرینڈ سوئنگ)'],
    summary: [
      'All Sessions · Structure MSS · OTE 70.5% · 3.0R + Partial BE',
      'تمام سیشنز · MSS ڈھانچہ · OTE 70.5% · 3.0R + جزوی BE',
    ],
    rules: {
      sessionFilter: 'all',
      requireSweep: false,
      structureTrigger: 'mss',
      entryArray: 'ote',
      targetR: 3,
      partialAt1RMoveBe: true,
      maxTradesPerDay: 1,
      costR: 0.05,
    },
  },
];

function findLastItem<T>(arr: readonly T[], pred: (item: T) => boolean): T | undefined {
  for (let idx = arr.length - 1; idx >= 0; idx--) {
    if (pred(arr[idx])) return arr[idx];
  }
  return undefined;
}

function nyDateAndMin(tsSeconds: number): { day: string; min: number } {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/New_York',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(new Date(tsSeconds * 1000));
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? '00';
  return {
    day: `${get('year')}-${get('month')}-${get('day')}`,
    min: Number(get('hour')) * 60 + Number(get('minute')),
  };
}

const LONDON_WIN = INDICES_SESSION_WINDOWS.find((w) => w.id === 'london')!;
const NY_AM_WIN = INDICES_SESSION_WINDOWS.find((w) => w.id === 'ny-am')!;
const SB_AM_WIN = INDICES_SESSION_WINDOWS.find((w) => w.id === 'ny-sb-am')!;

function inSession(min: number, filter: BtSessionFilter): boolean {
  if (filter === 'all') return true;
  if (filter === 'london') return isMinuteInRange(min, LONDON_WIN.startMin, LONDON_WIN.endMin);
  if (filter === 'ny-am') return isMinuteInRange(min, NY_AM_WIN.startMin, NY_AM_WIN.endMin);
  return isMinuteInRange(min, SB_AM_WIN.startMin, SB_AM_WIN.endMin);
}

function computeMetrics(trades: readonly BacktestTrade[], unfilledLimits: number): BacktestMetrics {
  const n = trades.length;
  if (n === 0) {
    return {
      trades: 0,
      unfilledLimits,
      wins: 0,
      losses: 0,
      winRatePct: 0,
      expectancyR: 0,
      profitFactor: null,
      maxDrawdownR: 0,
      netR: 0,
    };
  }
  let wins = 0;
  let losses = 0;
  let grossProfits = 0;
  let grossLosses = 0;
  let equity = 0;
  let peak = 0;
  let maxDd = 0;
  for (const t of trades) {
    if (t.netR > 0) {
      wins++;
      grossProfits += t.netR;
    } else if (t.netR < 0) {
      losses++;
      grossLosses += Math.abs(t.netR);
    }
    equity += t.netR;
    peak = Math.max(peak, equity);
    maxDd = Math.max(maxDd, peak - equity);
  }
  return {
    trades: n,
    unfilledLimits,
    wins,
    losses,
    winRatePct: (wins / n) * 100,
    expectancyR: equity / n,
    profitFactor: grossLosses > 0 ? grossProfits / grossLosses : null,
    maxDrawdownR: maxDd,
    netR: equity,
  };
}

export function runBacktestV2(
  bars: readonly OhlcBar[],
  rules: BacktestRuleConfig,
  splitIndex: number,
): BacktestRunResult {
  const trades: BacktestTrade[] = [];
  let unfilledLimits = 0;
  let unfilledIs = 0;
  let unfilledOos = 0;

  if (bars.length < 30) {
    const empty = computeMetrics([], 0);
    return {
      trades: [],
      unfilledLimits: 0,
      overall: empty,
      inSample: empty,
      outOfSample: empty,
      equityCurve: [],
    };
  }

  // Precompute NY day & minute for fast single-pass scanning
  const nyMeta = bars.map((b) => nyDateAndMin(b.time));

  // Track recent 3-bar swing highs & lows
  const swingHighs: Array<{ idx: number; price: number }> = [];
  const swingLows: Array<{ idx: number; price: number }> = [];
  const tradesPerDay = new Map<string, number>();

  let i = 6;
  while (i < bars.length - 8) {
    // Register any newly confirmed 3-bar swing at i - 2
    const sIdx = i - 2;
    if (sIdx >= 2) {
      if (bars[sIdx].high > bars[sIdx - 1].high && bars[sIdx].high > bars[sIdx + 1].high) {
        swingHighs.push({ idx: sIdx, price: bars[sIdx].high });
        if (swingHighs.length > 16) swingHighs.shift();
      }
      if (bars[sIdx].low < bars[sIdx - 1].low && bars[sIdx].low < bars[sIdx + 1].low) {
        swingLows.push({ idx: sIdx, price: bars[sIdx].low });
        if (swingLows.length > 16) swingLows.shift();
      }
    }

    const meta = nyMeta[i];
    if (!inSession(meta.min, rules.sessionFilter)) {
      i++;
      continue;
    }
    const dayCount = tradesPerDay.get(meta.day) ?? 0;
    if (dayCount >= rules.maxTradesPerDay) {
      i++;
      continue;
    }

    // 1. Detect Sweep (or Breakout if !requireSweep)
    let dir: 'LONG' | 'SHORT' | null = null;
    let sweepIdx = i;
    let sweepPrice = bars[i].close;
    let liquidityStartTime = bars[Math.max(0, i - 6)].time;
    let liquidityPrice = bars[i].close;
    let opposingRefIdx = -1;
    let opposingRefPrice = 0;

    const recentLow = findLastItem(swingLows, (s) => {
      if (s.idx >= i - 3 || i - s.idx > 36) return false;
      for (let k = s.idx + 1; k < i; k++) if (bars[k].low <= s.price) return false;
      return true;
    });
    const recentHigh = findLastItem(swingHighs, (s) => {
      if (s.idx >= i - 3 || i - s.idx > 36) return false;
      for (let k = s.idx + 1; k < i; k++) if (bars[k].high >= s.price) return false;
      return true;
    });

    if (rules.requireSweep) {
      if (recentLow && bars[i].low < recentLow.price && bars[i].close > recentLow.price) {
        dir = 'LONG';
        sweepIdx = i;
        sweepPrice = bars[i].low;
        liquidityStartTime = bars[recentLow.idx].time;
        liquidityPrice = recentLow.price;
        const opp = findLastItem(swingHighs, (s) => s.idx > recentLow.idx && s.idx < i);
        if (opp) {
          opposingRefIdx = opp.idx;
          opposingRefPrice = opp.price;
        }
      } else if (recentHigh && bars[i].high > recentHigh.price && bars[i].close < recentHigh.price) {
        dir = 'SHORT';
        sweepIdx = i;
        sweepPrice = bars[i].high;
        liquidityStartTime = bars[recentHigh.idx].time;
        liquidityPrice = recentHigh.price;
        const opp = findLastItem(swingLows, (s) => s.idx > recentHigh.idx && s.idx < i);
        if (opp) {
          opposingRefIdx = opp.idx;
          opposingRefPrice = opp.price;
        }
      }
    } else {
      if (recentHigh && bars[i].close > recentHigh.price && bars[i - 1].close <= recentHigh.price) {
        dir = 'LONG';
        sweepIdx = Math.max(0, recentHigh.idx);
        sweepPrice = recentHigh.price;
        liquidityStartTime = bars[recentHigh.idx].time;
        liquidityPrice = recentHigh.price;
        opposingRefIdx = recentHigh.idx;
        opposingRefPrice = recentHigh.price;
      } else if (recentLow && bars[i].close < recentLow.price && bars[i - 1].close >= recentLow.price) {
        dir = 'SHORT';
        sweepIdx = Math.max(0, recentLow.idx);
        sweepPrice = recentLow.price;
        liquidityStartTime = bars[recentLow.idx].time;
        liquidityPrice = recentLow.price;
        opposingRefIdx = recentLow.idx;
        opposingRefPrice = recentLow.price;
      }
    }

    if (!dir) {
      i++;
      continue;
    }

    // 2. Look forward up to 10 bars for MSS or CISD trigger
    let triggerIdx = -1;
    let triggerKind: 'MSS' | 'CISD' = 'MSS';
    let triggerPrice = 0;
    let triggerStartTime = bars[sweepIdx].time;

    // Opposing candle open for CISD
    let cisdLevel = bars[sweepIdx].open;
    for (let k = sweepIdx; k >= Math.max(0, sweepIdx - 3); k--) {
      if (dir === 'LONG' && bars[k].close < bars[k].open) {
        cisdLevel = bars[k].open;
        break;
      }
      if (dir === 'SHORT' && bars[k].close > bars[k].open) {
        cisdLevel = bars[k].open;
        break;
      }
    }

    for (let k = i + 1; k <= Math.min(bars.length - 6, i + 10); k++) {
      const mssOk =
        opposingRefIdx >= 0 &&
        (dir === 'LONG' ? bars[k].close > opposingRefPrice : bars[k].close < opposingRefPrice);
      const cisdOk = dir === 'LONG' ? bars[k].close > cisdLevel && bars[k].close > bars[k].open : bars[k].close < cisdLevel && bars[k].close < bars[k].open;

      if (rules.structureTrigger === 'mss' && mssOk) {
        triggerIdx = k;
        triggerKind = 'MSS';
        triggerPrice = opposingRefPrice;
        triggerStartTime = bars[opposingRefIdx].time;
        break;
      }
      if (rules.structureTrigger === 'cisd' && cisdOk) {
        triggerIdx = k;
        triggerKind = 'CISD';
        triggerPrice = cisdLevel;
        triggerStartTime = bars[sweepIdx].time;
        break;
      }
      if (rules.structureTrigger === 'either' && (mssOk || cisdOk)) {
        triggerIdx = k;
        triggerKind = mssOk ? 'MSS' : 'CISD';
        triggerPrice = mssOk ? opposingRefPrice : cisdLevel;
        triggerStartTime = mssOk && opposingRefIdx >= 0 ? bars[opposingRefIdx].time : bars[sweepIdx].time;
        break;
      }
    }

    if (triggerIdx < 0) {
      i++;
      continue;
    }

    // 3. Construct Entry Array from the sweep -> trigger leg
    let zoneStartIdx = Math.max(sweepIdx, triggerIdx - 2);
    let zoneEndIdx = triggerIdx;
    let zoneTop = 0;
    let zoneBottom = 0;
    let entryPrice = 0;
    let zoneLabel = 'FVG';

    if (rules.entryArray === 'first-fvg' || rules.entryArray === 'ce-fvg') {
      let foundFvg = false;
      for (let k = Math.max(2, sweepIdx + 2); k <= triggerIdx + 1 && k < bars.length - 3; k++) {
        if (dir === 'LONG' && bars[k].low > bars[k - 2].high) {
          zoneStartIdx = k - 2;
          zoneEndIdx = k;
          zoneBottom = bars[k - 2].high;
          zoneTop = bars[k].low;
          entryPrice = rules.entryArray === 'ce-fvg' ? (zoneTop + zoneBottom) / 2 : zoneTop;
          zoneLabel = rules.entryArray === 'ce-fvg' ? '50% CE FVG' : 'Bull FVG';
          foundFvg = true;
          break;
        }
        if (dir === 'SHORT' && bars[k].high < bars[k - 2].low) {
          zoneStartIdx = k - 2;
          zoneEndIdx = k;
          zoneTop = bars[k - 2].low;
          zoneBottom = bars[k].high;
          entryPrice = rules.entryArray === 'ce-fvg' ? (zoneTop + zoneBottom) / 2 : zoneBottom;
          zoneLabel = rules.entryArray === 'ce-fvg' ? '50% CE FVG' : 'Bear FVG';
          foundFvg = true;
          break;
        }
      }
      if (!foundFvg) {
        i = triggerIdx + 1;
        continue;
      }
    } else if (rules.entryArray === 'order-block') {
      let obIdx = -1;
      for (let k = triggerIdx - 1; k >= Math.max(0, sweepIdx - 2); k--) {
        if (dir === 'LONG' && bars[k].close < bars[k].open) {
          obIdx = k;
          break;
        }
        if (dir === 'SHORT' && bars[k].close > bars[k].open) {
          obIdx = k;
          break;
        }
      }
      if (obIdx < 0) obIdx = sweepIdx;
      zoneStartIdx = obIdx;
      zoneEndIdx = Math.min(bars.length - 1, obIdx + 3);
      zoneTop = bars[obIdx].high;
      zoneBottom = bars[obIdx].low;
      entryPrice = dir === 'LONG' ? zoneTop : zoneBottom;
      zoneLabel = dir === 'LONG' ? 'Bull OB' : 'Bear OB';
    } else {
      // OTE 70.5%
      const legHigh = Math.max(...bars.slice(sweepIdx, triggerIdx + 1).map((b) => b.high));
      const legLow = Math.min(...bars.slice(sweepIdx, triggerIdx + 1).map((b) => b.low));
      const legRange = legHigh - legLow;
      if (legRange <= 1) {
        i = triggerIdx + 1;
        continue;
      }
      zoneStartIdx = sweepIdx;
      zoneEndIdx = triggerIdx;
      if (dir === 'LONG') {
        entryPrice = legHigh - legRange * 0.705;
        zoneTop = legHigh - legRange * 0.618;
        zoneBottom = legHigh - legRange * 0.79;
      } else {
        entryPrice = legLow + legRange * 0.705;
        zoneTop = legLow + legRange * 0.79;
        zoneBottom = legLow + legRange * 0.618;
      }
      zoneLabel = 'OTE 61.8–79%';
    }

    const stopPrice =
      dir === 'LONG'
        ? Math.min(...bars.slice(sweepIdx, triggerIdx + 1).map((b) => b.low)) - 0.5
        : Math.max(...bars.slice(sweepIdx, triggerIdx + 1).map((b) => b.high)) + 0.5;

    const riskPts = Math.abs(entryPrice - stopPrice);
    if (!Number.isFinite(riskPts) || riskPts < 1) {
      i = triggerIdx + 1;
      continue;
    }
    const targetPrice =
      dir === 'LONG'
        ? entryPrice + riskPts * rules.targetR
        : entryPrice - riskPts * rules.targetR;

    // 4. Wait up to 12 bars for limit fill
    let entryBarIdx = -1;
    const scanStart = Math.max(triggerIdx + 1, zoneEndIdx + 1);
    for (let k = scanStart; k <= Math.min(bars.length - 2, scanStart + 12); k++) {
      // Invalidated before fill if stop reached first
      if (dir === 'LONG' && bars[k].low <= stopPrice) break;
      if (dir === 'SHORT' && bars[k].high >= stopPrice) break;
      if (bars[k].low <= entryPrice && bars[k].high >= entryPrice) {
        entryBarIdx = k;
        break;
      }
    }

    if (entryBarIdx < 0) {
      unfilledLimits++;
      if (scanStart < splitIndex) unfilledIs++;
      else unfilledOos++;
      i = triggerIdx + 2;
      continue;
    }

    // 5. Simulate open trade bar-by-bar from entryBarIdx
    let curStop = stopPrice;
    let movedBe = false;
    let partialDone = false;
    let grossR = 0;
    let remFrac = 1;
    let exitBarIdx = bars.length - 1;
    let exitPrice = bars[bars.length - 1].close;
    let exitReason: BacktestTrade['exitReason'] = 'eod';
    let ambiguousIntrabar = false;

    const oneRPrice = dir === 'LONG' ? entryPrice + riskPts : entryPrice - riskPts;

    for (let k = entryBarIdx; k < bars.length; k++) {
      const b = bars[k];
      const hitSl = dir === 'LONG' ? b.low <= curStop : b.high >= curStop;
      const hitTp = dir === 'LONG' ? b.high >= targetPrice : b.low <= targetPrice;

      // Check SL first if ambiguous intrabar
      if (hitSl && hitTp) {
        ambiguousIntrabar = true;
        grossR += (movedBe ? 0 : -1) * remFrac;
        exitBarIdx = k;
        exitPrice = curStop;
        exitReason = movedBe ? 'be' : 'sl';
        remFrac = 0;
        break;
      }
      if (hitSl) {
        grossR += (movedBe ? 0 : -1) * remFrac;
        exitBarIdx = k;
        exitPrice = curStop;
        exitReason = movedBe ? 'be' : 'sl';
        remFrac = 0;
        break;
      }
      if (hitTp) {
        grossR += rules.targetR * remFrac;
        exitBarIdx = k;
        exitPrice = targetPrice;
        exitReason = 'tp';
        remFrac = 0;
        break;
      }

      if (rules.partialAt1RMoveBe && !partialDone) {
        const hit1R = dir === 'LONG' ? b.high >= oneRPrice : b.low <= oneRPrice;
        if (hit1R) {
          grossR += 1.0 * 0.5;
          remFrac = 0.5;
          partialDone = true;
          curStop = entryPrice;
          movedBe = true;
        }
      }

      // Close at end of session / 48 bars max
      if (k - entryBarIdx >= 48 || k === bars.length - 1) {
        const markR =
          ((b.close - entryPrice) * (dir === 'LONG' ? 1 : -1)) / riskPts;
        grossR += markR * remFrac;
        exitBarIdx = k;
        exitPrice = b.close;
        exitReason = 'eod';
        remFrac = 0;
        break;
      }
    }

    const netR = grossR - rules.costR;
    const isOos = entryBarIdx >= splitIndex;
    tradesPerDay.set(meta.day, dayCount + 1);
    trades.push({
      id: `bt-${trades.length + 1}`,
      index: trades.length + 1,
      direction: dir,
      day: meta.day,
      isOutOfSample: isOos,
      liquidityStartTime,
      liquidityPrice: Number(liquidityPrice.toFixed(2)),
      sweepIdx,
      sweepTime: bars[sweepIdx].time,
      sweepPrice,
      triggerIdx,
      triggerStartTime,
      triggerTime: bars[triggerIdx].time,
      triggerPrice,
      triggerKind,
      zoneStartIdx,
      zoneEndIdx,
      zoneStartTime: bars[zoneStartIdx].time,
      zoneEndTime: bars[zoneEndIdx].time,
      zoneTop,
      zoneBottom,
      zoneLabel,
      entryBarIdx,
      entryTime: bars[entryBarIdx].time,
      entryPrice: Number(entryPrice.toFixed(2)),
      stopPrice: Number(stopPrice.toFixed(2)),
      targetPrice: Number(targetPrice.toFixed(2)),
      exitBarIdx,
      exitTime: bars[exitBarIdx].time,
      exitPrice: Number(exitPrice.toFixed(2)),
      exitReason,
      partialTaken: partialDone,
      grossR,
      netR,
      ambiguousIntrabar,
    });

    i = exitBarIdx + 1;
  }

  let running = 0;
  const equityCurve = trades.map((t) => {
    running += t.netR;
    return {
      time: t.exitTime,
      value: Number(running.toFixed(3)),
      isOutOfSample: t.isOutOfSample,
    };
  });

  const isTrades = trades.filter((t) => !t.isOutOfSample);
  const oosTrades = trades.filter((t) => t.isOutOfSample);

  return {
    trades,
    unfilledLimits,
    overall: computeMetrics(trades, unfilledLimits),
    inSample: computeMetrics(isTrades, unfilledIs),
    outOfSample: computeMetrics(oosTrades, unfilledOos),
    equityCurve,
  };
}

export function parseBacktestCsv(csvText: string): { bars: OhlcBar[]; error?: string } {
  const lines = csvText.trim().split(/\r?\n/).filter(Boolean);
  if (lines.length < 31) {
    return { bars: [], error: 'CSV must contain a header row and at least 30 OHLC rows.' };
  }
  const headers = lines[0].split(',').map((h) => h.trim().toLowerCase());
  const idx = {
    time: headers.findIndex((h) => ['time', 'timestamp', 'ts_event', 'date', 'datetime'].includes(h)),
    open: headers.indexOf('open'),
    high: headers.indexOf('high'),
    low: headers.indexOf('low'),
    close: headers.indexOf('close'),
  };
  if (Object.values(idx).some((v) => v < 0)) {
    return {
      bars: [],
      error: 'CSV header must include time (or timestamp/date), open, high, low, close.',
    };
  }

  const parsed: OhlcBar[] = [];
  const limit = Math.min(lines.length, 20001);
  for (let i = 1; i < limit; i++) {
    const cols = lines[i].split(',').map((s) => s.trim());
    if (cols.length < 5) continue;
    const rawT = cols[idx.time];
    let time: number;
    if (/^\d{13,}$/.test(rawT)) {
      time = rawT.length >= 16 ? Math.floor(Number(rawT) / 1e9) : Math.floor(Number(rawT) / 1000);
    } else if (/^\d{9,11}$/.test(rawT)) {
      time = Number(rawT);
    } else {
      const ms = Date.parse(rawT);
      if (!Number.isFinite(ms)) continue;
      time = Math.floor(ms / 1000);
    }
    const open = Number(cols[idx.open]);
    const high = Number(cols[idx.high]);
    const low = Number(cols[idx.low]);
    const close = Number(cols[idx.close]);
    if (![time, open, high, low, close].every(Number.isFinite)) continue;
    if (low > Math.min(open, close) || high < Math.max(open, close)) continue;
    if (parsed.length > 0 && time <= parsed[parsed.length - 1].time) continue;
    parsed.push({ time, open, high, low, close });
  }

  if (parsed.length < 30) {
    return { bars: [], error: 'Fewer than 30 valid OHLC bars were parsed from this CSV.' };
  }
  return { bars: parsed };
}
