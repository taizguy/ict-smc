import { getNyMinutesOfDay } from '../../data/marketData/sessionWindows';

export interface AnalyticsTrade {
  id: string;
  direction: 'LONG' | 'SHORT';
  playbookId: string;
  entryEpoch: number;
  rMultiple: number;
  netR?: number;
  netPnl: number;
  maeR?: number;
  mfeR?: number;
  quality?: string;
  mistake?: string;
  oos?: boolean;
}

export function getTradeNetR(trade: AnalyticsTrade): number {
  return typeof trade.netR === 'number' && Number.isFinite(trade.netR)
    ? trade.netR
    : Number.isFinite(trade.rMultiple)
      ? trade.rMultiple
      : 0;
}

/** Deterministic 32-bit PRNG (Mulberry32) for reproducible Monte Carlo runs. */
export function mulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface MonteCarloOptions {
  runs?: number;
  horizon?: number;
  seed?: number;
  startBalance?: number;
  riskPct?: number;
  mllDrawdownPct?: number;
}

export interface MonteCarloResult {
  runs: number;
  horizon: number;
  startBalance: number;
  riskPct: number;
  mllDrawdownPct: number;
  p5: number[];
  p25: number[];
  p50: number[];
  p75: number[];
  p95: number[];
  medianFinalEquity: number;
  p5FinalEquity: number;
  p95FinalEquity: number;
  p95MaxDrawdownPct: number;
  ruinProbPct: number;
  p95WorstLosingStreak: number;
  maxWorstLosingStreak: number;
  propPassOddsPct: number;
}

function quantileSorted(sorted: number[], q: number): number {
  if (!sorted.length) return 0;
  const idx = (sorted.length - 1) * q;
  const lo = Math.floor(idx);
  const hi = Math.ceil(idx);
  if (lo === hi) return sorted[lo];
  return sorted[lo] + (sorted[hi] - sorted[lo]) * (idx - lo);
}

export function runMonteCarloSimulation(
  trades: readonly AnalyticsTrade[],
  opts: MonteCarloOptions = {},
): MonteCarloResult {
  const runs = Math.max(100, Math.min(5000, Math.round(opts.runs ?? 1000)));
  const horizon = Math.max(10, Math.min(250, Math.round(opts.horizon ?? 50)));
  const seed = opts.seed ?? 202604;
  const startBalance = Math.max(1000, opts.startBalance ?? 50000);
  const riskPct = Math.max(0.1, Math.min(10, opts.riskPct ?? 0.5));
  const mllDrawdownPct = Math.max(0.5, Math.min(50, opts.mllDrawdownPct ?? 4.0));

  const netRs = trades.map(getTradeNetR);
  if (!netRs.length) {
    const flat = Array.from({ length: horizon + 1 }, () => startBalance);
    return {
      runs,
      horizon,
      startBalance,
      riskPct,
      mllDrawdownPct,
      p5: flat,
      p25: flat,
      p50: flat,
      p75: flat,
      p95: flat,
      medianFinalEquity: startBalance,
      p5FinalEquity: startBalance,
      p95FinalEquity: startBalance,
      p95MaxDrawdownPct: 0,
      ruinProbPct: 0,
      p95WorstLosingStreak: 0,
      maxWorstLosingStreak: 0,
      propPassOddsPct: 0,
    };
  }

  const rng = mulberry32(seed);
  const stepBuckets: number[][] = Array.from({ length: horizon + 1 }, () => new Array(runs));
  const maxDrawdowns = new Array<number>(runs);
  const losingStreaks = new Array<number>(runs);
  const propTargetEquity = startBalance * 1.06;
  let ruinCount = 0;
  let propPassCount = 0;
  let maxWorstLosingStreak = 0;

  for (let r = 0; r < runs; r++) {
    let eq = startBalance;
    let peak = startBalance;
    let maxDdPct = 0;
    let breached = false;
    let curLoseStreak = 0;
    let maxLoseStreak = 0;
    let passedPropBeforeBreach = false;
    stepBuckets[0][r] = eq;

    for (let step = 1; step <= horizon; step++) {
      const pick = netRs[Math.floor(rng() * netRs.length)];
      if (pick < 0) {
        curLoseStreak += 1;
        if (curLoseStreak > maxLoseStreak) maxLoseStreak = curLoseStreak;
      } else {
        curLoseStreak = 0;
      }
      const riskUsd = eq * (riskPct / 100);
      eq = Math.max(0, eq + riskUsd * pick);
      if (eq > peak) peak = eq;
      const ddPct = peak > 0 ? ((peak - eq) / peak) * 100 : 0;
      if (ddPct > maxDdPct) maxDdPct = ddPct;
      if (ddPct >= mllDrawdownPct || eq <= 0) breached = true;
      if (!breached && !passedPropBeforeBreach && eq >= propTargetEquity) {
        passedPropBeforeBreach = true;
      }
      stepBuckets[step][r] = eq;
    }

    maxDrawdowns[r] = maxDdPct;
    losingStreaks[r] = maxLoseStreak;
    if (maxLoseStreak > maxWorstLosingStreak) maxWorstLosingStreak = maxLoseStreak;
    if (breached) ruinCount += 1;
    if (passedPropBeforeBreach) propPassCount += 1;
  }

  const p5 = new Array<number>(horizon + 1);
  const p25 = new Array<number>(horizon + 1);
  const p50 = new Array<number>(horizon + 1);
  const p75 = new Array<number>(horizon + 1);
  const p95 = new Array<number>(horizon + 1);

  for (let step = 0; step <= horizon; step++) {
    const sorted = stepBuckets[step].slice().sort((a, b) => a - b);
    p5[step] = Math.round(quantileSorted(sorted, 0.05));
    p25[step] = Math.round(quantileSorted(sorted, 0.25));
    p50[step] = Math.round(quantileSorted(sorted, 0.5));
    p75[step] = Math.round(quantileSorted(sorted, 0.75));
    p95[step] = Math.round(quantileSorted(sorted, 0.95));
  }

  maxDrawdowns.sort((a, b) => a - b);
  const p95MaxDrawdownPct = Math.round(quantileSorted(maxDrawdowns, 0.95) * 10) / 10;
  losingStreaks.sort((a, b) => a - b);
  const p95WorstLosingStreak = Math.round(quantileSorted(losingStreaks, 0.95));

  return {
    runs,
    horizon,
    startBalance,
    riskPct,
    mllDrawdownPct,
    p5,
    p25,
    p50,
    p75,
    p95,
    medianFinalEquity: p50[horizon],
    p5FinalEquity: p5[horizon],
    p95FinalEquity: p95[horizon],
    p95MaxDrawdownPct,
    ruinProbPct: Math.round((ruinCount / runs) * 1000) / 10,
    p95WorstLosingStreak,
    maxWorstLosingStreak,
    propPassOddsPct: Math.round((propPassCount / runs) * 1000) / 10,
  };
}

export const STOP_R_LEVELS = [0.5, 0.75, 1.0] as const;
export const TARGET_R_LEVELS = [1.5, 2.0, 2.5, 3.0] as const;

export interface MaeMfeScatterPoint {
  id: string;
  entryEpoch?: number;
  maeR: number;
  mfeR: number;
  netR: number;
  isWin: boolean;
}

export interface CounterfactualCombo {
  stopR: number;
  targetR: number;
  expectancyR: number;
  winRatePct: number;
  totalNetR: number;
  isBest: boolean;
}

export interface AutoBeRow {
  targetR: number;
  expectancyR: number;
  winRatePct: number;
  totalNetR: number;
}

export interface MaeMfeOptimizerResult {
  points: MaeMfeScatterPoint[];
  avgMaeR: number;
  avgMfeR: number;
  avgLeftOnTableR: number;
  actualExpectancyR: number;
  combos: CounterfactualCombo[];
  bestCombo: CounterfactualCombo | null;
  autoBeRows: AutoBeRow[];
}

export function computeMaeMfeOptimizer(
  trades: readonly AnalyticsTrade[],
): MaeMfeOptimizerResult {
  if (!trades.length) {
    return {
      points: [],
      avgMaeR: 0,
      avgMfeR: 0,
      avgLeftOnTableR: 0,
      actualExpectancyR: 0,
      combos: [],
      bestCombo: null,
      autoBeRows: [],
    };
  }

  let sumMae = 0;
  let sumMfe = 0;
  let sumNetR = 0;
  let sumLeftOnTable = 0;
  let leftCount = 0;

  const points: MaeMfeScatterPoint[] = trades.map((t) => {
    const netR = getTradeNetR(t);
    const maeR = Math.max(0, typeof t.maeR === 'number' && Number.isFinite(t.maeR) ? t.maeR : netR < 0 ? Math.abs(netR) : 0.25);
    const mfeR = Math.max(0, typeof t.mfeR === 'number' && Number.isFinite(t.mfeR) ? t.mfeR : netR > 0 ? netR : 0.2);
    sumMae += maeR;
    sumMfe += mfeR;
    sumNetR += netR;
    if (mfeR > 0) {
      sumLeftOnTable += Math.max(0, mfeR - Math.max(0, netR));
      leftCount += 1;
    }
    return {
      id: t.id,
      entryEpoch: t.entryEpoch,
      maeR: Math.round(maeR * 100) / 100,
      mfeR: Math.round(mfeR * 100) / 100,
      netR: Math.round(netR * 100) / 100,
      isWin: netR > 0,
    };
  });

  const combos: CounterfactualCombo[] = [];
  for (const stopR of STOP_R_LEVELS) {
    for (const targetR of TARGET_R_LEVELS) {
      let totalR = 0;
      let wins = 0;
      for (const p of points) {
        let simulatedR: number;
        // Conservative: if adverse excursion reached the tighter stopR, assume stopped out
        if (p.maeR >= stopR) {
          simulatedR = -stopR;
        } else if (p.mfeR >= targetR) {
          simulatedR = targetR;
          wins += 1;
        } else {
          simulatedR = Math.max(-stopR, Math.min(targetR, p.netR));
          if (simulatedR > 0) wins += 1;
        }
        totalR += simulatedR;
      }
      const expectancyR = totalR / points.length;
      combos.push({
        stopR,
        targetR,
        expectancyR: Math.round(expectancyR * 100) / 100,
        winRatePct: Math.round((wins / points.length) * 1000) / 10,
        totalNetR: Math.round(totalR * 100) / 100,
        isBest: false,
      });
    }
  }

  let bestIdx = 0;
  for (let i = 1; i < combos.length; i++) {
    if (combos[i].expectancyR > combos[bestIdx].expectancyR) {
      bestIdx = i;
    }
  }
  if (combos.length) combos[bestIdx].isBest = true;

  const autoBeRows: AutoBeRow[] = [2.0, 2.5].map((targetR) => {
    let totalR = 0;
    let wins = 0;
    for (const p of points) {
      let simulatedR: number;
      if (p.mfeR >= 1) {
        if (p.mfeR >= targetR) {
          simulatedR = targetR;
          wins += 1;
        } else {
          simulatedR = Math.max(0, Math.min(targetR, p.netR));
          if (simulatedR > 0) wins += 1;
        }
      } else {
        if (p.maeR >= 1.0) {
          simulatedR = -1.0;
        } else {
          simulatedR = Math.max(-1.0, Math.min(targetR, p.netR));
          if (simulatedR > 0) wins += 1;
        }
      }
      totalR += simulatedR;
    }
    return {
      targetR,
      expectancyR: Math.round((totalR / points.length) * 100) / 100,
      winRatePct: Math.round((wins / points.length) * 1000) / 10,
      totalNetR: Math.round(totalR * 100) / 100,
    };
  });

  return {
    points,
    avgMaeR: Math.round((sumMae / points.length) * 100) / 100,
    avgMfeR: Math.round((sumMfe / points.length) * 100) / 100,
    avgLeftOnTableR: leftCount > 0 ? Math.round((sumLeftOnTable / leftCount) * 100) / 100 : 0,
    actualExpectancyR: Math.round((sumNetR / points.length) * 100) / 100,
    combos,
    bestCombo: combos[bestIdx] ?? null,
    autoBeRows,
  };
}

export const HEATMAP_SESSIONS = [
  'Asia',
  'London',
  'NY AM',
  'Silver Bullet AM',
  'NY Lunch',
  'NY PM',
  'Other',
] as const;

export type HeatmapSessionKey = (typeof HEATMAP_SESSIONS)[number];

export const HEATMAP_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'] as const;
export type HeatmapDayKey = (typeof HEATMAP_DAYS)[number];

const nyWeekdayFmt = new Intl.DateTimeFormat('en-US', {
  timeZone: 'America/New_York',
  weekday: 'short',
});

export function classifyNySession(epochSec: number): HeatmapSessionKey {
  const min = getNyMinutesOfDay(epochSec);
  if (min >= 20 * 60) return 'Asia';
  if (min >= 2 * 60 && min < 5 * 60) return 'London';
  if (min >= 10 * 60 && min < 11 * 60) return 'Silver Bullet AM';
  if (min >= 8 * 60 + 30 && min < 10 * 60) return 'NY AM';
  if (min >= 12 * 60 && min < 13 * 60 + 30) return 'NY Lunch';
  if (min >= 13 * 60 + 30 && min < 16 * 60) return 'NY PM';
  return 'Other';
}

export function classifyNyWeekday(epochSec: number): HeatmapDayKey | null {
  const wd = nyWeekdayFmt.format(new Date(epochSec * 1000));
  if (wd === 'Mon' || wd === 'Tue' || wd === 'Wed' || wd === 'Thu' || wd === 'Fri') {
    return wd;
  }
  return null;
}

export interface HeatmapCell {
  session: HeatmapSessionKey;
  day: HeatmapDayKey;
  count: number;
  wins: number;
  winRatePct: number;
  netExpectancyR: number;
  totalNetR: number;
}

export interface HeatmapRowSummary {
  session: HeatmapSessionKey;
  count: number;
  winRatePct: number;
  netExpectancyR: number;
}

export interface SessionHeatmapResult {
  cells: Record<HeatmapSessionKey, Record<HeatmapDayKey, HeatmapCell>>;
  rowSummaries: HeatmapRowSummary[];
  strongestCell: HeatmapCell | null;
  weakestCell: HeatmapCell | null;
}

export function computeSessionHeatmap(
  trades: readonly AnalyticsTrade[],
): SessionHeatmapResult {
  const cells = {} as Record<HeatmapSessionKey, Record<HeatmapDayKey, HeatmapCell>>;
  const rowTotals = new Map<HeatmapSessionKey, { count: number; wins: number; sumR: number }>();

  for (const session of HEATMAP_SESSIONS) {
    cells[session] = {} as Record<HeatmapDayKey, HeatmapCell>;
    rowTotals.set(session, { count: 0, wins: 0, sumR: 0 });
    for (const day of HEATMAP_DAYS) {
      cells[session][day] = {
        session,
        day,
        count: 0,
        wins: 0,
        winRatePct: 0,
        netExpectancyR: 0,
        totalNetR: 0,
      };
    }
  }

  for (const t of trades) {
    const session = classifyNySession(t.entryEpoch);
    const day = classifyNyWeekday(t.entryEpoch);
    const netR = getTradeNetR(t);
    const isWin = netR > 0 ? 1 : 0;

    const rt = rowTotals.get(session)!;
    rt.count += 1;
    rt.wins += isWin;
    rt.sumR += netR;

    if (!day) continue;
    const cell = cells[session][day];
    cell.count += 1;
    cell.wins += isWin;
    cell.totalNetR += netR;
  }

  let strongestCell: HeatmapCell | null = null;
  let weakestCell: HeatmapCell | null = null;

  for (const session of HEATMAP_SESSIONS) {
    for (const day of HEATMAP_DAYS) {
      const cell = cells[session][day];
      if (cell.count > 0) {
        cell.winRatePct = Math.round((cell.wins / cell.count) * 1000) / 10;
        cell.netExpectancyR = Math.round((cell.totalNetR / cell.count) * 100) / 100;
        cell.totalNetR = Math.round(cell.totalNetR * 100) / 100;
        if (!strongestCell || cell.netExpectancyR > strongestCell.netExpectancyR) {
          strongestCell = cell;
        }
        if (!weakestCell || cell.netExpectancyR < weakestCell.netExpectancyR) {
          weakestCell = cell;
        }
      }
    }
  }

  const rowSummaries: HeatmapRowSummary[] = HEATMAP_SESSIONS.map((session) => {
    const rt = rowTotals.get(session)!;
    return {
      session,
      count: rt.count,
      winRatePct: rt.count > 0 ? Math.round((rt.wins / rt.count) * 1000) / 10 : 0,
      netExpectancyR: rt.count > 0 ? Math.round((rt.sumR / rt.count) * 100) / 100 : 0,
    };
  });

  return {
    cells,
    rowSummaries,
    strongestCell,
    weakestCell,
  };
}

export interface MistakeCostRow {
  mistakeTag: string;
  trades: number;
  wins: number;
  winRatePct: number;
  netR: number;
  netPnl: number;
}

export function computeMistakeCostBreakdown(
  trades: readonly AnalyticsTrade[],
): MistakeCostRow[] {
  const buckets = new Map<string, { trades: number; wins: number; sumR: number; sumPnl: number }>();

  for (const t of trades) {
    const tag = t.mistake && t.mistake.trim() ? t.mistake.trim() : 'None';
    const cur = buckets.get(tag) ?? { trades: 0, wins: 0, sumR: 0, sumPnl: 0 };
    const netR = getTradeNetR(t);
    cur.trades += 1;
    if (netR > 0) cur.wins += 1;
    cur.sumR += netR;
    cur.sumPnl += Number.isFinite(t.netPnl) ? t.netPnl : 0;
    buckets.set(tag, cur);
  }

  return Array.from(buckets.entries())
    .map(([mistakeTag, b]) => ({
      mistakeTag,
      trades: b.trades,
      wins: b.wins,
      winRatePct: b.trades > 0 ? Math.round((b.wins / b.trades) * 1000) / 10 : 0,
      netR: Math.round(b.sumR * 100) / 100,
      netPnl: Math.round(b.sumPnl * 100) / 100,
    }))
    .sort((a, b) => a.netR - b.netR || a.netPnl - b.netPnl);
}

export interface SplitBucketStats {
  trades: number;
  winRatePct: number;
  netExpectancyR: number;
  profitFactor: number;
  avgProcessScore: number;
}

export interface OosSplitResult {
  isFrozen: boolean;
  rulesFrozenAt: number | null;
  inSample: SplitBucketStats;
  outOfSample: SplitBucketStats;
  decayStatus: 'insufficient' | 'healthy' | 'warning';
  expectancyDeltaR: number;
}

function scoreSingleTrade(t: AnalyticsTrade): number {
  let score = 100;
  if (t.mistake === 'Rule Break: Unchecked') score -= 25;
  else if (
    t.mistake === 'Early Entry' ||
    t.mistake === 'Chased' ||
    t.mistake === 'Moved SL' ||
    t.mistake === 'Overtraded'
  ) {
    score -= 20;
  }
  if (t.quality === 'C') score -= 10;
  else if (t.quality === 'B') score -= 4;
  return Math.max(0, score);
}

function computeBucketStats(trades: readonly AnalyticsTrade[]): SplitBucketStats {
  if (!trades.length) {
    return {
      trades: 0,
      winRatePct: 0,
      netExpectancyR: 0,
      profitFactor: 0,
      avgProcessScore: 0,
    };
  }
  let wins = 0;
  let sumR = 0;
  let grossWinR = 0;
  let grossLossR = 0;
  let sumProcess = 0;

  for (const t of trades) {
    const netR = getTradeNetR(t);
    sumR += netR;
    if (netR > 0) {
      wins += 1;
      grossWinR += netR;
    } else if (netR < 0) {
      grossLossR += Math.abs(netR);
    }
    sumProcess += scoreSingleTrade(t);
  }

  return {
    trades: trades.length,
    winRatePct: Math.round((wins / trades.length) * 1000) / 10,
    netExpectancyR: Math.round((sumR / trades.length) * 100) / 100,
    profitFactor:
      grossLossR > 0
        ? Math.round((grossWinR / grossLossR) * 100) / 100
        : grossWinR > 0
          ? 99
          : 0,
    avgProcessScore: Math.round(sumProcess / trades.length),
  };
}

export function computeOosSplit(
  trades: readonly AnalyticsTrade[],
  rulesFrozenAt: number | null,
): OosSplitResult {
  const isTrades = trades.filter((t) => !t.oos);
  const oosTrades = trades.filter((t) => Boolean(t.oos));
  const inSample = computeBucketStats(isTrades);
  const outOfSample = computeBucketStats(oosTrades);
  const expectancyDeltaR =
    Math.round((outOfSample.netExpectancyR - inSample.netExpectancyR) * 100) / 100;

  let decayStatus: 'insufficient' | 'healthy' | 'warning' = 'insufficient';
  if (inSample.trades >= 5 && outOfSample.trades >= 5) {
    const sharpDrop =
      (inSample.netExpectancyR > 0 &&
        outOfSample.netExpectancyR < inSample.netExpectancyR * 0.5) ||
      inSample.netExpectancyR - outOfSample.netExpectancyR >= 0.35;
    decayStatus = sharpDrop ? 'warning' : 'healthy';
  }

  return {
    isFrozen: Boolean(rulesFrozenAt),
    rulesFrozenAt,
    inSample,
    outOfSample,
    decayStatus,
    expectancyDeltaR,
  };
}

/** Deterministic 48-trade sample dataset for low-sample preview mode. */
export function generateSampleAnalyticsTrades(): AnalyticsTrade[] {
  const rng = mulberry32(133742);
  // Base Monday 2026-01-05 in America/New_York
  const baseMondayUtc = Date.UTC(2026, 0, 5, 5, 0, 0) / 1000;
  const sessionOffsetsMin = [
    21 * 60 + 15, // Asia
    3 * 60 + 10, // London
    9 * 60 + 15, // NY AM
    10 * 60 + 20, // Silver Bullet AM
    12 * 60 + 30, // NY Lunch
    14 * 60 + 15, // NY PM
  ];
  const rPool = [1.85, 2.0, -1.0, 2.35, -1.0, 1.45, 2.1, -0.85, 1.9, -1.0, 2.6, 0.7];
  const out: AnalyticsTrade[] = [];

  for (let i = 0; i < 48; i++) {
    const week = Math.floor(i / 10);
    const dayIdx = i % 5; // Mon..Fri
    const sessMin = sessionOffsetsMin[i % sessionOffsetsMin.length];
    const entryEpoch = baseMondayUtc + (week * 7 + dayIdx) * 86400 + sessMin * 60;
    const baseR = rPool[i % rPool.length];
    const jitter = (rng() - 0.5) * 0.25;
    const netR = Math.round((baseR + jitter) * 100) / 100;
    const isWin = netR > 0;
    const maeR = isWin
      ? Math.round((0.15 + rng() * 0.55) * 100) / 100
      : Math.round((0.85 + rng() * 0.2) * 100) / 100;
    const mfeR = isWin
      ? Math.round((netR + 0.2 + rng() * 0.9) * 100) / 100
      : Math.round((0.15 + rng() * 0.7) * 100) / 100;
    const oos = i >= 32;
    const mistakePool = ['Early Entry', 'Chased', 'Moved SL', 'Overtraded'] as const;
    const mistake = !isWin
      ? mistakePool[i % mistakePool.length]
      : i % 11 === 0
        ? 'Early Entry'
        : 'None';

    out.push({
      id: `sample_${i + 1}`,
      direction: i % 2 === 0 ? 'LONG' : 'SHORT',
      playbookId: 'ict-2022-model',
      entryEpoch,
      rMultiple: netR,
      netR,
      netPnl: Math.round(netR * 250),
      maeR,
      mfeR,
      quality: i % 7 === 0 ? 'B' : 'A+',
      mistake,
      oos,
    });
  }
  return out;
}
