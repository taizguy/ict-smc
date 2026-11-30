export type PipScale = 0.0001 | 0.01 | 1;
export type RangeBoundaryBasis = 'body' | 'wick';
export type PipFilterStatus = 'tight' | 'optimal' | 'wide-caution' | 'oversized';

export interface LinearMultipleLevel {
  multiple: 1 | 1.5 | 2 | 2.5;
  label: string;
  price: number;
}

export interface AsianLondonRangeAnalysis {
  isValid: boolean;
  validationMessage: string | null;
  rangeHigh: number;
  rangeLow: number;
  pipSize: PipScale;
  basis: RangeBoundaryBasis;
  decimals: number;
  heightRaw: number;
  heightPips: number;
  midpoint: number;
  pipFilterStatus: PipFilterStatus;
  statusHeadline: string;
  guidanceNote: string;
  upperProjections: LinearMultipleLevel[];
  lowerProjections: LinearMultipleLevel[];
}

const PROJECTION_MULTIPLES: ReadonlyArray<1 | 1.5 | 2 | 2.5> = [1, 1.5, 2, 2.5];

function decimalsForPipSize(pipSize: PipScale): number {
  if (pipSize === 0.0001) return 5;
  if (pipSize === 0.01) return 3;
  return 2;
}

function roundToDecimals(value: number, decimals: number): number {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

/**
 * Classifies Asian Range / CBDR pip width into four analytical regimes.
 * Note: 20-30 pips is the classic compact sweet spot for major FX pairs;
 * above 40 pips consumes daily ATR early and raises Judas failure risk.
 */
export function classifyRangeWidth(heightPips: number): {
  status: PipFilterStatus;
  headline: string;
  guidance: string;
} {
  if (heightPips < 20) {
    return {
      status: 'tight',
      headline: 'Tight Compression (< 20 pips)',
      guidance:
        'Compact liquidity box leaves ample daily ATR for London/NY expansion, though very narrow ranges can suffer spread drag or multiple whipsaws before direction commits.',
    };
  }
  if (heightPips <= 30) {
    return {
      status: 'optimal',
      headline: 'Optimal Sweet Spot (20–30 pips)',
      guidance:
        'Balanced consolidation footprint on major FX pairs: wide enough for clean sweep detection and tight enough to preserve daily expansion capacity into London Open.',
    };
  }
  if (heightPips <= 40) {
    return {
      status: 'wide-caution',
      headline: 'Wide Caution Zone (30–40 pips)',
      guidance:
        'Approaching the upper threshold. Demand a decisive liquidity sweep plus clean 1m/5m MSS + FVG confirmation rather than fading the first boundary touch.',
    };
  }
  return {
    status: 'oversized',
    headline: 'Oversized Range (> 40 pips — High Failure Risk)',
    guidance:
      'Asia or CBDR already consumed a large share of daily ATR. London Open Judas sweeps fail frequently here; favor stand-aside discipline or continuation after clear HTF acceptance.',
  };
}

/**
 * Pure analytical calculator for Asian Range, CBDR, and Flout geometry.
 * Computes range height, 50% equilibrium midpoint, pip-filter regime, and exact
 * linear box-multiple projections (Edge ± k × Height), distinct from Gaussian σ.
 */
export function analyzeAsianLondonRange(
  rangeHighInput: number,
  rangeLowInput: number,
  pipSize: PipScale = 0.0001,
  basis: RangeBoundaryBasis = 'wick',
): AsianLondonRangeAnalysis {
  const decimals = decimalsForPipSize(pipSize);

  if (
    !Number.isFinite(rangeHighInput) ||
    !Number.isFinite(rangeLowInput) ||
    rangeHighInput <= rangeLowInput
  ) {
    const safeLow = Number.isFinite(rangeLowInput) ? roundToDecimals(rangeLowInput, decimals) : 0;
    const safeHigh = Number.isFinite(rangeHighInput) ? roundToDecimals(rangeHighInput, decimals) : 0;
    return {
      isValid: false,
      validationMessage: 'Range High must be strictly greater than Range Low to compute projections.',
      rangeHigh: safeHigh,
      rangeLow: safeLow,
      pipSize,
      basis,
      decimals,
      heightRaw: 0,
      heightPips: 0,
      midpoint: roundToDecimals((safeHigh + safeLow) / 2, decimals),
      pipFilterStatus: 'tight',
      statusHeadline: 'Invalid Range Bounds (High <= Low)',
      guidanceNote:
        'Enter a Range High strictly above Range Low so box height and linear multiples can be calculated safely.',
      upperProjections: PROJECTION_MULTIPLES.map((multiple) => ({
        multiple,
        label: `+${multiple.toFixed(1)}x`,
        price: safeHigh,
      })),
      lowerProjections: PROJECTION_MULTIPLES.map((multiple) => ({
        multiple,
        label: `-${multiple.toFixed(1)}x`,
        price: safeLow,
      })),
    };
  }

  const heightRaw = roundToDecimals(rangeHighInput - rangeLowInput, decimals);
  const heightPips = Math.round(((rangeHighInput - rangeLowInput) / pipSize) * 10) / 10;
  const midpoint = roundToDecimals((rangeHighInput + rangeLowInput) / 2, decimals);
  const { status, headline, guidance } = classifyRangeWidth(heightPips);

  const upperProjections: LinearMultipleLevel[] = PROJECTION_MULTIPLES.map((multiple) => ({
    multiple,
    label: `+${multiple.toFixed(1)}x`,
    price: roundToDecimals(rangeHighInput + multiple * (rangeHighInput - rangeLowInput), decimals),
  }));

  const lowerProjections: LinearMultipleLevel[] = PROJECTION_MULTIPLES.map((multiple) => ({
    multiple,
    label: `-${multiple.toFixed(1)}x`,
    price: roundToDecimals(rangeLowInput - multiple * (rangeHighInput - rangeLowInput), decimals),
  }));

  return {
    isValid: true,
    validationMessage: null,
    rangeHigh: roundToDecimals(rangeHighInput, decimals),
    rangeLow: roundToDecimals(rangeLowInput, decimals),
    pipSize,
    basis,
    decimals,
    heightRaw,
    heightPips,
    midpoint,
    pipFilterStatus: status,
    statusHeadline: headline,
    guidanceNote:
      basis === 'body'
        ? `${guidance} (Body-anchored boundaries exclude extreme outlier wicks.)`
        : `${guidance} (Wick-anchored boundaries capture the outer stop-sweep extremes.)`,
    upperProjections,
    lowerProjections,
  };
}
