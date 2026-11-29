export type IfvgDirection = 'bearish' | 'bullish';
export type IfvgBreachStatus = 'wick-only' | 'close-through' | 'full-body-outside';
export type IfvgEntryMode = 'edge' | 'ce' | 'custom';

export interface InverseFvgCalcInput {
  direction: IfvgDirection;
  gapLow: number;
  gapHigh: number;
  breachOpen: number;
  breachClose: number;
  entryMode: IfvgEntryMode;
  customEntry: number;
  stopPrice: number;
  targetPrice: number;
}

export interface InverseFvgCalcResult {
  low: number;
  high: number;
  ce: number;
  width: number;
  breachStatus: IfvgBreachStatus;
  breachConfirmed: boolean;
  assumedEntry: number;
  riskPoints: number;
  rewardPoints: number;
  rMultiple: number | null;
  invalidationPrice: number;
  stopOutsideInvalidation: boolean;
  validGeometry: boolean;
}

const round2 = (n: number) => Math.round(n * 100) / 100;

/**
 * Pure calculation helper for Inverse Fair Value Gap (IFVG) boundaries, breach classification,
 * hypothetical entry/risk/reward geometry, and pattern-invalidation vs. protective-stop separation.
 */
export function calculateInverseFvgMetrics(input: InverseFvgCalcInput): InverseFvgCalcResult {
  const low = round2(Math.min(input.gapLow, input.gapHigh));
  const high = round2(Math.max(input.gapLow, input.gapHigh));
  const width = round2(Math.max(0.01, high - low));
  const ce = round2(low + width / 2);

  let breachStatus: IfvgBreachStatus = 'wick-only';
  if (input.direction === 'bearish') {
    if (input.breachClose < low && input.breachOpen < low) {
      breachStatus = 'full-body-outside';
    } else if (input.breachClose < low) {
      breachStatus = 'close-through';
    }
  } else {
    if (input.breachClose > high && input.breachOpen > high) {
      breachStatus = 'full-body-outside';
    } else if (input.breachClose > high) {
      breachStatus = 'close-through';
    }
  }

  const breachConfirmed = breachStatus !== 'wick-only';

  let assumedEntry = input.customEntry;
  if (input.entryMode === 'edge') {
    assumedEntry = input.direction === 'bearish' ? low : high;
  } else if (input.entryMode === 'ce') {
    assumedEntry = ce;
  }
  assumedEntry = round2(assumedEntry);

  const invalidationPrice = input.direction === 'bearish' ? high : low;

  const riskPoints =
    input.direction === 'bearish'
      ? round2(input.stopPrice - assumedEntry)
      : round2(assumedEntry - input.stopPrice);

  const rewardPoints =
    input.direction === 'bearish'
      ? round2(assumedEntry - input.targetPrice)
      : round2(input.targetPrice - assumedEntry);

  const validGeometry = riskPoints > 0 && rewardPoints > 0;
  const rMultiple = validGeometry ? round2(rewardPoints / riskPoints) : null;

  const stopOutsideInvalidation =
    input.direction === 'bearish'
      ? input.stopPrice > invalidationPrice
      : input.stopPrice < invalidationPrice;

  return {
    low,
    high,
    ce,
    width,
    breachStatus,
    breachConfirmed,
    assumedEntry,
    riskPoints,
    rewardPoints,
    rMultiple,
    invalidationPrice,
    stopOutsideInvalidation,
    validGeometry,
  };
}
