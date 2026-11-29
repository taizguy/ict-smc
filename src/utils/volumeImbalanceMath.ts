export interface CandleOhlc {
  open: number;
  high: number;
  low: number;
  close: number;
}

export interface CandleBounds {
  high: number;
  low: number;
}

export type TwoCandleGapKind =
  | 'bullish-true-gap'
  | 'bearish-true-gap'
  | 'bullish-vi'
  | 'bearish-vi'
  | 'overlapping-bodies';

export type ExtendedGapKind =
  | TwoCandleGapKind
  | 'bullish-fvg'
  | 'bearish-fvg';

export interface TwoCandleGapResult {
  kind: TwoCandleGapKind;
  label: string;
  direction: 'bullish' | 'bearish' | 'neutral';
  wicksOverlap: boolean;
  bodiesOverlap: boolean;
  bodyGapLow: number | null;
  bodyGapHigh: number | null;
  activeGapLow: number | null;
  activeGapHigh: number | null;
  width: number;
  bodyWidth: number;
  midpointCE: number | null;
}

export interface ExtendedGapResult extends TwoCandleGapResult {
  extendedKind: ExtendedGapKind;
  extendedLabel: string;
  fvgLow: number | null;
  fvgHigh: number | null;
  fvgWidth: number;
  fvgMidpointCE: number | null;
}

function round4(n: number): number {
  return Number(n.toFixed(4));
}

function normalizeCandle(c: CandleOhlc): CandleOhlc {
  const top = Math.max(c.high, c.open, c.close, c.low);
  const bottom = Math.min(c.low, c.open, c.close, c.high);
  return { open: c.open, high: top, low: bottom, close: c.close };
}

/**
 * Classifies a 2-candle transition (C1 -> C2) into True Opening Gap,
 * Volume Imbalance (separated bodies with overlapping wicks), or Overlapping Bodies,
 * and computes exact body/active gap boundaries, width, and 50% CE midpoint.
 */
export function classifyTwoCandleGap(rawC1: CandleOhlc, rawC2: CandleOhlc): TwoCandleGapResult {
  const c1 = normalizeCandle(rawC1);
  const c2 = normalizeCandle(rawC2);

  const c1BodyLow = Math.min(c1.open, c1.close);
  const c1BodyHigh = Math.max(c1.open, c1.close);
  const c2BodyLow = Math.min(c2.open, c2.close);
  const c2BodyHigh = Math.max(c2.open, c2.close);

  const wicksOverlap = !(c2.low > c1.high || c2.high < c1.low);

  // Bullish True Opening Gap: C2 entire range sits strictly above C1 high
  if (c2.low > c1.high) {
    const activeLow = round4(c1.high);
    const activeHigh = round4(c2.low);
    const bodyLow = round4(c1BodyHigh);
    const bodyHigh = round4(c2BodyLow);
    return {
      kind: 'bullish-true-gap',
      label: 'Bullish True Opening Gap',
      direction: 'bullish',
      wicksOverlap: false,
      bodiesOverlap: false,
      bodyGapLow: bodyLow,
      bodyGapHigh: bodyHigh,
      activeGapLow: activeLow,
      activeGapHigh: activeHigh,
      width: round4(activeHigh - activeLow),
      bodyWidth: round4(bodyHigh - bodyLow),
      midpointCE: round4((activeLow + activeHigh) / 2),
    };
  }

  // Bearish True Opening Gap: C2 entire range sits strictly below C1 low
  if (c2.high < c1.low) {
    const activeLow = round4(c2.high);
    const activeHigh = round4(c1.low);
    const bodyLow = round4(c2BodyHigh);
    const bodyHigh = round4(c1BodyLow);
    return {
      kind: 'bearish-true-gap',
      label: 'Bearish True Opening Gap',
      direction: 'bearish',
      wicksOverlap: false,
      bodiesOverlap: false,
      bodyGapLow: bodyLow,
      bodyGapHigh: bodyHigh,
      activeGapLow: activeLow,
      activeGapHigh: activeHigh,
      width: round4(activeHigh - activeLow),
      bodyWidth: round4(bodyHigh - bodyLow),
      midpointCE: round4((activeLow + activeHigh) / 2),
    };
  }

  // Bullish Volume Imbalance: C2 body sits strictly above C1 body while wicks overlap
  if (c2BodyLow > c1BodyHigh) {
    const bodyLow = round4(c1BodyHigh);
    const bodyHigh = round4(c2BodyLow);
    const width = round4(bodyHigh - bodyLow);
    return {
      kind: 'bullish-vi',
      label: 'Bullish Volume Imbalance',
      direction: 'bullish',
      wicksOverlap,
      bodiesOverlap: false,
      bodyGapLow: bodyLow,
      bodyGapHigh: bodyHigh,
      activeGapLow: bodyLow,
      activeGapHigh: bodyHigh,
      width,
      bodyWidth: width,
      midpointCE: round4((bodyLow + bodyHigh) / 2),
    };
  }

  // Bearish Volume Imbalance: C2 body sits strictly below C1 body while wicks overlap
  if (c2BodyHigh < c1BodyLow) {
    const bodyLow = round4(c2BodyHigh);
    const bodyHigh = round4(c1BodyLow);
    const width = round4(bodyHigh - bodyLow);
    return {
      kind: 'bearish-vi',
      label: 'Bearish Volume Imbalance',
      direction: 'bearish',
      wicksOverlap,
      bodiesOverlap: false,
      bodyGapLow: bodyLow,
      bodyGapHigh: bodyHigh,
      activeGapLow: bodyLow,
      activeGapHigh: bodyHigh,
      width,
      bodyWidth: width,
      midpointCE: round4((bodyLow + bodyHigh) / 2),
    };
  }

  return {
    kind: 'overlapping-bodies',
    label: 'Overlapping Bodies (No VI or True Gap)',
    direction: 'neutral',
    wicksOverlap,
    bodiesOverlap: true,
    bodyGapLow: null,
    bodyGapHigh: null,
    activeGapLow: null,
    activeGapHigh: null,
    width: 0,
    bodyWidth: 0,
    midpointCE: null,
  };
}

/**
 * Extends 2-candle classification with optional Candle 3 outer bounds (high, low)
 * to detect a 3-candle Fair Value Gap (FVG) when C1 and C3 wicks do not overlap.
 */
export function classifyGapWithContext(
  rawC1: CandleOhlc,
  rawC2: CandleOhlc,
  c3?: CandleBounds,
): ExtendedGapResult {
  const two = classifyTwoCandleGap(rawC1, rawC2);
  const c1 = normalizeCandle(rawC1);

  if (c3) {
    const c3Low = Math.min(c3.low, c3.high);
    const c3High = Math.max(c3.low, c3.high);

    if (c3Low > c1.high) {
      const fvgLow = round4(c1.high);
      const fvgHigh = round4(c3Low);
      return {
        ...two,
        extendedKind: two.kind === 'bullish-true-gap' ? 'bullish-true-gap' : 'bullish-fvg',
        extendedLabel: two.kind === 'bullish-true-gap' ? 'Bullish True Opening Gap' : 'Bullish Fair Value Gap (FVG)',
        fvgLow,
        fvgHigh,
        fvgWidth: round4(fvgHigh - fvgLow),
        fvgMidpointCE: round4((fvgLow + fvgHigh) / 2),
      };
    }

    if (c3High < c1.low) {
      const fvgLow = round4(c3High);
      const fvgHigh = round4(c1.low);
      return {
        ...two,
        extendedKind: two.kind === 'bearish-true-gap' ? 'bearish-true-gap' : 'bearish-fvg',
        extendedLabel: two.kind === 'bearish-true-gap' ? 'Bearish True Opening Gap' : 'Bearish Fair Value Gap (FVG)',
        fvgLow,
        fvgHigh,
        fvgWidth: round4(fvgHigh - fvgLow),
        fvgMidpointCE: round4((fvgLow + fvgHigh) / 2),
      };
    }
  }

  return {
    ...two,
    extendedKind: two.kind,
    extendedLabel: two.label,
    fvgLow: two.activeGapLow,
    fvgHigh: two.activeGapHigh,
    fvgWidth: two.width,
    fvgMidpointCE: two.midpointCE,
  };
}
