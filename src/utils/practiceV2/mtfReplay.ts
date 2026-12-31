import type { NdxTimeframe, OhlcvBar } from '../../data/marketData/ndx100Store';

export interface SyntheticOhlcvBar extends OhlcvBar {
  isForming?: boolean;
}

export type BaseTimeframe = NdxTimeframe;
export type ReplayStepMode = 'base' | 'active-tf';

export const NQ_TICK_SIZE = 0.25;
export const DEFAULT_COMMISSION_RT: Record<'MNQ' | 'NQ', number> = {
  MNQ: 1.24,
  NQ: 4.5,
};
export const DEFAULT_SLIPPAGE_TICKS = 1;

export const TF_SECONDS: Record<NdxTimeframe, number> = {
  '1m': 60,
  '5m': 300,
  '15m': 900,
  '1h': 3600,
  '4h': 14400,
  '1d': 86400,
};

export function getBucketStartEpoch(ts: number, tf: NdxTimeframe): number {
  const sec = TF_SECONDS[tf];
  return Math.floor(ts / sec) * sec;
}

export function applyAdverseSlippage(
  price: number,
  side: 'BUY' | 'SELL',
  slippageTicks: number,
  tickSize: number = NQ_TICK_SIZE,
): number {
  const delta = Math.max(0, slippageTicks) * tickSize;
  return side === 'BUY' ? price + delta : price - delta;
}

export function buildLookaheadSafeBars(
  baseBars: readonly OhlcvBar[],
  targetTf: NdxTimeframe,
  cursorTs: number,
  baseTf: BaseTimeframe = '1m',
  htfPrefixBars: readonly OhlcvBar[] = [],
): { bars: SyntheticOhlcvBar[]; effectiveTf: NdxTimeframe; isClampedToBase: boolean } {
  const revealedBase = baseBars.filter((b) => b.time <= cursorTs);
  if (!revealedBase.length) {
    return { bars: [], effectiveTf: targetTf, isClampedToBase: false };
  }

  if (TF_SECONDS[targetTf] < TF_SECONDS[baseTf]) {
    return {
      bars: revealedBase.map((b, i) => ({
        ...b,
        isForming: i === revealedBase.length - 1,
      })),
      effectiveTf: baseTf,
      isClampedToBase: true,
    };
  }

  const isHtf = targetTf === '1h' || targetTf === '4h' || targetTf === '1d';
  const sessionStart = baseBars[0].time;
  const prefix = isHtf ? htfPrefixBars.filter((b) => b.time < sessionStart) : [];

  if (targetTf === baseTf && prefix.length === 0) {
    return {
      bars: revealedBase.map((b, i) => ({
        ...b,
        isForming: i === revealedBase.length - 1,
      })),
      effectiveTf: targetTf,
      isClampedToBase: false,
    };
  }

  const sourceBars = prefix.length > 0 ? [...prefix, ...revealedBase] : revealedBase;
  const activeBucketStart = getBucketStartEpoch(cursorTs, targetTf);
  const aggregated: SyntheticOhlcvBar[] = [];

  let curBucket = -1;
  let curBar: SyntheticOhlcvBar | null = null;

  for (let i = 0; i < sourceBars.length; i++) {
    const b = sourceBars[i];
    const bucket = getBucketStartEpoch(b.time, targetTf);
    if (bucket !== curBucket) {
      if (curBar) aggregated.push(curBar);
      curBucket = bucket;
      curBar = {
        time: bucket,
        open: b.open,
        high: b.high,
        low: b.low,
        close: b.close,
        volume: b.volume,
        isForming: bucket === activeBucketStart,
      };
    } else if (curBar) {
      if (b.high > curBar.high) curBar.high = b.high;
      if (b.low < curBar.low) curBar.low = b.low;
      curBar.close = b.close;
      curBar.volume = Math.round((curBar.volume + b.volume) * 10000) / 10000;
    }
  }
  if (curBar) aggregated.push(curBar);

  return {
    bars: aggregated,
    effectiveTf: targetTf,
    isClampedToBase: false,
  };
}

export function getBaseBarsInWindow(
  baseBars: readonly OhlcvBar[],
  prevCursorTs: number,
  newCursorTs: number,
): OhlcvBar[] {
  if (!baseBars.length || newCursorTs <= prevCursorTs) return [];
  const out: OhlcvBar[] = [];
  for (let i = 0; i < baseBars.length; i++) {
    const b = baseBars[i];
    if (b.time > prevCursorTs && b.time <= newCursorTs) {
      out.push(b);
    } else if (b.time > newCursorTs) {
      break;
    }
  }
  return out;
}

export function findCursorIndexAtOrBefore(baseBars: readonly OhlcvBar[], ts: number): number {
  if (!baseBars.length) return -1;
  let lo = 0;
  let hi = baseBars.length - 1;
  if (ts < baseBars[0].time) return 0;
  if (ts >= baseBars[hi].time) return hi;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (baseBars[mid].time <= ts) {
      lo = mid + 1;
    } else {
      hi = mid - 1;
    }
  }
  return Math.max(0, hi);
}

export function computeNextCursorTs(
  baseBars: readonly OhlcvBar[],
  currentCursorTs: number,
  stepMode: ReplayStepMode,
  activeTf: NdxTimeframe,
  steps: number,
  baseTf: BaseTimeframe,
): number {
  if (!baseBars.length) return currentCursorTs;
  const curIdx = findCursorIndexAtOrBefore(baseBars, currentCursorTs);
  if (curIdx < 0) return currentCursorTs;

  const count = Math.max(1, steps);
  if (stepMode === 'base' || TF_SECONDS[activeTf] <= TF_SECONDS[baseTf]) {
    return baseBars[Math.min(baseBars.length - 1, curIdx + count)].time;
  }

  let idx = curIdx;
  for (let s = 0; s < count && idx < baseBars.length - 1; s++) {
    const curBucket = getBucketStartEpoch(baseBars[idx].time, activeTf);
    const nextBarBucket = getBucketStartEpoch(baseBars[idx + 1].time, activeTf);
    const targetBucket = nextBarBucket === curBucket ? curBucket : nextBarBucket;
    while (
      idx + 1 < baseBars.length &&
      getBucketStartEpoch(baseBars[idx + 1].time, activeTf) === targetBucket
    ) {
      idx += 1;
    }
  }
  return baseBars[idx].time;
}
