export type OrderBlockBranch = 'opening-bounce' | 'mean-threshold' | 'closing-failure';
export type OrderBlockCameraMode = 'cinema' | 'ruler';

export interface ObSceneCandle {
  index: number;
  time: string;
  open: number;
  high: number;
  low: number;
  close: number;
  role: 'approach' | 'ob-run' | 'departure' | 'return' | 'outcome';
}

export interface ObSceneLabels {
  obOpen: string;
  mt50: string;
  distalLow: string;
  swingRef: string;
}

export interface ObSceneConfig {
  branch: OrderBlockBranch;
  stepIndex: number;
  cameraMode: OrderBlockCameraMode;
  darkTheme: boolean;
  reducedMotion: boolean;
  labels?: ObSceneLabels;
}

const OB_SCENE_BASE_CANDLES: ObSceneCandle[] = [
  { index: 0, time: '09:15', open: 108.0, high: 109.0, low: 105.6, close: 106.0, role: 'approach' },
  { index: 1, time: '09:20', open: 106.0, high: 107.0, low: 103.6, close: 104.0, role: 'ob-run' },
  { index: 2, time: '09:25', open: 104.0, high: 104.6, low: 101.6, close: 102.0, role: 'ob-run' },
  { index: 3, time: '09:30', open: 102.0, high: 102.5, low: 99.0, close: 101.0, role: 'ob-run' },
  { index: 4, time: '09:35', open: 101.0, high: 108.6, low: 100.8, close: 108.0, role: 'departure' },
  { index: 5, time: '09:40', open: 108.0, high: 112.0, low: 107.5, close: 111.0, role: 'departure' },
  { index: 6, time: '09:45', open: 111.0, high: 111.4, low: 107.8, close: 108.4, role: 'return' },
];

const OB_SCENE_BRANCH_TAILS: Record<OrderBlockBranch, ObSceneCandle[]> = {
  'opening-bounce': [
    { index: 7, time: '09:50', open: 108.4, high: 108.6, low: 105.8, close: 107.4, role: 'return' },
    { index: 8, time: '09:55', open: 107.4, high: 112.6, low: 107.1, close: 112.2, role: 'outcome' },
    { index: 9, time: '10:00', open: 112.2, high: 115.6, low: 111.8, close: 115.0, role: 'outcome' },
  ],
  'mean-threshold': [
    { index: 7, time: '09:50', open: 108.4, high: 108.5, low: 103.5, close: 105.6, role: 'return' },
    { index: 8, time: '09:55', open: 105.6, high: 111.5, low: 105.0, close: 110.8, role: 'outcome' },
    { index: 9, time: '10:00', open: 110.8, high: 115.2, low: 110.4, close: 114.6, role: 'outcome' },
  ],
  'closing-failure': [
    { index: 7, time: '09:50', open: 108.4, high: 108.5, low: 102.2, close: 102.8, role: 'return' },
    { index: 8, time: '09:55', open: 102.8, high: 103.2, low: 97.8, close: 98.4, role: 'outcome' },
    { index: 9, time: '10:00', open: 98.4, high: 101.2, low: 95.8, close: 96.2, role: 'outcome' },
  ],
};

export function getObSceneCandles(branch: OrderBlockBranch): ObSceneCandle[] {
  return [...OB_SCENE_BASE_CANDLES, ...OB_SCENE_BRANCH_TAILS[branch]];
}

export interface OrderBlockCandle {
  id: string;
  open: number;
  high: number;
  low: number;
  close: number;
}

export interface OrderBlockBoundaries {
  direction: 'bullish' | 'bearish';
  openingRef: number;
  bodyLow: number;
  bodyHigh: number;
  fullLow: number;
  fullHigh: number;
  bodyMeanThreshold: number;
  fullMeanThreshold: number;
  bodySpan: number;
  fullSpan: number;
}

export interface OverlapResult {
  low: number;
  high: number;
  width: number;
  midpoint: number | null;
  status: 'overlap' | 'touching' | 'disjoint';
}

export interface PaperRiskMetrics {
  riskPoints: number;
  rewardPoints: number;
  rrRatio: number;
  breakEvenPctBeforeCosts: number;
}

const round4 = (n: number) => Math.round(n * 10000) / 10000;

export function computeOrderBlockBoundaries(
  candles: OrderBlockCandle[],
  direction: 'bullish' | 'bearish',
): OrderBlockBoundaries {
  if (candles.length === 0) {
    throw new Error('At least one candle is required to compute order-block boundaries.');
  }
  const openingRef = candles[0].open;
  const bodyLow = Math.min(...candles.map((c) => Math.min(c.open, c.close)));
  const bodyHigh = Math.max(...candles.map((c) => Math.max(c.open, c.close)));
  const fullLow = Math.min(...candles.map((c) => c.low));
  const fullHigh = Math.max(...candles.map((c) => c.high));

  return {
    direction,
    openingRef: round4(openingRef),
    bodyLow: round4(bodyLow),
    bodyHigh: round4(bodyHigh),
    fullLow: round4(fullLow),
    fullHigh: round4(fullHigh),
    bodyMeanThreshold: round4((bodyLow + bodyHigh) / 2),
    fullMeanThreshold: round4((fullLow + fullHigh) / 2),
    bodySpan: round4(bodyHigh - bodyLow),
    fullSpan: round4(fullHigh - fullLow),
  };
}

export function computeObFvgOverlap(
  obLow: number,
  obHigh: number,
  fvgLow: number,
  fvgHigh: number,
): OverlapResult {
  const normObLow = Math.min(obLow, obHigh);
  const normObHigh = Math.max(obLow, obHigh);
  const normFvgLow = Math.min(fvgLow, fvgHigh);
  const normFvgHigh = Math.max(fvgLow, fvgHigh);

  const low = round4(Math.max(normObLow, normFvgLow));
  const high = round4(Math.min(normObHigh, normFvgHigh));
  const width = round4(high - low);

  if (width > 0) {
    return {
      low,
      high,
      width,
      midpoint: round4((low + high) / 2),
      status: 'overlap',
    };
  }
  if (width === 0) {
    return {
      low,
      high,
      width: 0,
      midpoint: low,
      status: 'touching',
    };
  }
  return {
    low,
    high,
    width: 0,
    midpoint: null,
    status: 'disjoint',
  };
}

export function computePaperRisk(
  entry: number,
  stop: number,
  target: number,
): PaperRiskMetrics {
  const riskPoints = round4(Math.abs(entry - stop));
  const rewardPoints = round4(Math.abs(target - entry));
  const rrRatio = riskPoints > 0 ? round4(rewardPoints / riskPoints) : 0;
  const breakEvenPctBeforeCosts =
    rrRatio > 0 ? round4((1 / (1 + rrRatio)) * 100) : 0;

  return {
    riskPoints,
    rewardPoints,
    rrRatio,
    breakEvenPctBeforeCosts,
  };
}

export function classifyMitigationDepth(
  retestExtreme: number,
  retestClose: number,
  boundaries: OrderBlockBoundaries,
): 'unmitigated' | 'opening-touch' | 'mean-threshold' | 'deep-wick' | 'closing-failure' {
  if (boundaries.direction === 'bullish') {
    if (retestClose < boundaries.fullLow) return 'closing-failure';
    if (retestExtreme > boundaries.openingRef) return 'unmitigated';
    if (retestExtreme <= boundaries.bodyMeanThreshold && retestExtreme >= boundaries.fullLow) {
      return retestExtreme < boundaries.bodyLow ? 'deep-wick' : 'mean-threshold';
    }
    if (retestExtreme < boundaries.fullLow) return 'deep-wick';
    return 'opening-touch';
  }
  if (retestClose > boundaries.fullHigh) return 'closing-failure';
  if (retestExtreme < boundaries.openingRef) return 'unmitigated';
  if (retestExtreme >= boundaries.bodyMeanThreshold && retestExtreme <= boundaries.fullHigh) {
    return retestExtreme > boundaries.bodyHigh ? 'deep-wick' : 'mean-threshold';
  }
  if (retestExtreme > boundaries.fullHigh) return 'deep-wick';
  return 'opening-touch';
}
