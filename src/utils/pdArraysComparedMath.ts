export type PdArrayType = 'FVG' | 'OB' | 'Breaker' | 'IFVG';
export type DealingDirection = 'bullish' | 'bearish';
export type MarketRegime = 'trend-continuation' | 'sweep-reversal' | 'range-chop';

export interface DealingRangeLocationResult {
  rangeLow: number;
  rangeHigh: number;
  equilibrium: number;
  zoneLow: number;
  zoneHigh: number;
  zoneMid: number;
  rangePct: number;
  half: 'Discount' | 'Premium' | 'Equilibrium';
  locationAligned: boolean;
}

export interface ArrayOverlapResult {
  hasOverlap: boolean;
  overlapLow: number | null;
  overlapHigh: number | null;
  overlapMid: number | null;
  overlapWidth: number;
  sharedHeightPctOfPrimary: number;
  sharedHeightPctOfSecondary: number;
}

export interface RegimeSuitabilityResult {
  primaryArray: string;
  secondaryArray: string;
  avoidNote: string;
  hygieneRule: string;
}

/**
 * Evaluates a candidate PD array against a dealing range's 50% equilibrium.
 * Returns midpoint location percentage, Discount/Premium half, and directional alignment.
 */
export function evaluateDealingRangeLocation(
  rangeLowInput: number,
  rangeHighInput: number,
  zoneLowInput: number,
  zoneHighInput: number,
  direction: DealingDirection,
): DealingRangeLocationResult {
  const rangeLow = Math.min(rangeLowInput, rangeHighInput);
  const rangeHigh = Math.max(rangeLowInput, rangeHighInput);
  const safeSpan = Math.max(rangeHigh - rangeLow, 1e-6);

  const zoneLow = Math.min(zoneLowInput, zoneHighInput);
  const zoneHigh = Math.max(zoneLowInput, zoneHighInput);
  const equilibrium = Number(((rangeLow + rangeHigh) / 2).toFixed(4));
  const zoneMid = Number(((zoneLow + zoneHigh) / 2).toFixed(4));
  const rawPct = ((zoneMid - rangeLow) / safeSpan) * 100;
  const rangePct = Number(Math.max(0, Math.min(100, rawPct)).toFixed(1));

  let half: 'Discount' | 'Premium' | 'Equilibrium' = 'Equilibrium';
  if (zoneMid < equilibrium - 1e-6) half = 'Discount';
  else if (zoneMid > equilibrium + 1e-6) half = 'Premium';

  const locationAligned =
    (direction === 'bullish' && half === 'Discount') ||
    (direction === 'bearish' && half === 'Premium');

  return {
    rangeLow: Number(rangeLow.toFixed(4)),
    rangeHigh: Number(rangeHigh.toFixed(4)),
    equilibrium,
    zoneLow: Number(zoneLow.toFixed(4)),
    zoneHigh: Number(zoneHigh.toFixed(4)),
    zoneMid,
    rangePct,
    half,
    locationAligned,
  };
}

/**
 * Computes the intersecting price interval [max(lowA, lowB), min(highA, highB)]
 * between two candidate PD arrays and its share of each array's height.
 */
export function calculateArrayOverlap(
  lowAInput: number,
  highAInput: number,
  lowBInput: number,
  highBInput: number,
): ArrayOverlapResult {
  const lowA = Math.min(lowAInput, highAInput);
  const highA = Math.max(lowAInput, highAInput);
  const lowB = Math.min(lowBInput, highBInput);
  const highB = Math.max(lowBInput, highBInput);

  const heightA = Math.max(highA - lowA, 1e-6);
  const heightB = Math.max(highB - lowB, 1e-6);

  const overlapLowRaw = Math.max(lowA, lowB);
  const overlapHighRaw = Math.min(highA, highB);
  const hasOverlap = overlapHighRaw > overlapLowRaw + 1e-6;

  if (!hasOverlap) {
    return {
      hasOverlap: false,
      overlapLow: null,
      overlapHigh: null,
      overlapMid: null,
      overlapWidth: 0,
      sharedHeightPctOfPrimary: 0,
      sharedHeightPctOfSecondary: 0,
    };
  }

  const overlapWidth = Number((overlapHighRaw - overlapLowRaw).toFixed(4));
  return {
    hasOverlap: true,
    overlapLow: Number(overlapLowRaw.toFixed(4)),
    overlapHigh: Number(overlapHighRaw.toFixed(4)),
    overlapMid: Number(((overlapLowRaw + overlapHighRaw) / 2).toFixed(4)),
    overlapWidth,
    sharedHeightPctOfPrimary: Number(Math.min(100, (overlapWidth / heightA) * 100).toFixed(1)),
    sharedHeightPctOfSecondary: Number(Math.min(100, (overlapWidth / heightB) * 100).toFixed(1)),
  };
}

/**
 * Maps current market regime, dealing-range location, and higher-timeframe bias
 * to an ordered PD array selection note without promising outcomes.
 */
export function recommendPdArraysForRegime(
  regime: MarketRegime,
  direction: DealingDirection,
  locationAligned: boolean,
  htfAligned: boolean,
): RegimeSuitabilityResult {
  if (!htfAligned) {
    return {
      primaryArray: 'Stand aside / Wait for HTF alignment',
      secondaryArray: 'Mark opposing HTF PD arrays first',
      avoidNote: 'Counter-HTF LTF arrays frequently fail on first contact.',
      hygieneRule: 'Never promote an LTF array while price is inside an opposing unmitigated HTF zone.',
    };
  }

  if (!locationAligned) {
    return {
      primaryArray: 'Wait for retracement across 50% Equilibrium',
      secondaryArray: direction === 'bullish' ? 'Seek Discount FVG or OB' : 'Seek Premium FVG or OB',
      avoidNote:
        direction === 'bullish'
          ? 'Avoid chasing bullish arrays inside the Premium half.'
          : 'Avoid chasing bearish arrays inside the Discount half.',
      hygieneRule: 'Location filters the array; an array in the wrong half of the dealing range is skipped.',
    };
  }

  if (regime === 'trend-continuation') {
    return {
      primaryArray: 'Fresh FVG (50% CE) or Fresh Origin OB',
      secondaryArray: 'OB + nested FVG on the impulse leg',
      avoidNote: 'Avoid forcing reversal Breakers or IFVGs against an intact trend leg.',
      hygieneRule: 'Treat OB + nested FVG from the same leg as one refined zone, not two independent votes.',
    };
  }

  if (regime === 'sweep-reversal') {
    return {
      primaryArray: 'Breaker Block (or Unicorn: Breaker + FVG)',
      secondaryArray: 'IFVG after body close through opposing gap',
      avoidNote: 'Avoid trading unconfirmed wick-only sweeps without a candle-body break.',
      hygieneRule: 'Confirm the sweep and body-close violation before treating an OB or FVG as flipped.',
    };
  }

  return {
    primaryArray: 'No execution array inside tight consolidation',
    secondaryArray: 'Map range highs/lows as external liquidity targets',
    avoidNote: 'Interior mid-range FVGs and OBs chop repeatedly during sideways compression.',
    hygieneRule: 'Wait for a clean range sweep and displacement leg before selecting a PD array.',
  };
}
