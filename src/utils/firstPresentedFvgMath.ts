export interface FirstPresentedFvgCalcResult {
  fvgWidth: number;
  fvgCe: number;
  isValidBullishGap: boolean;
  rangeSpanD: number;
  rangeMidpoint: number;
  upperHalfProj: number;
  lowerHalfProj: number;
  upperFullProj: number;
  lowerFullProj: number;
  recognitionNote: string;
}

export function evaluateFirstPresentedFvgAndHour(params: {
  c1High: number;
  c3Low: number;
  firstHourHigh: number;
  firstHourLow: number;
  isAfter1030: boolean;
}): FirstPresentedFvgCalcResult {
  const { c1High, c3Low, firstHourHigh, firstHourLow, isAfter1030 } = params;
  const isValidBullishGap = c3Low > c1High;
  const fvgWidth = isValidBullishGap ? Number((c3Low - c1High).toFixed(2)) : 0;
  const fvgCe = Number(((c1High + c3Low) / 2).toFixed(2));

  const safeH = Math.max(firstHourHigh, firstHourLow);
  const safeL = Math.min(firstHourHigh, firstHourLow);
  const rangeSpanD = Number((safeH - safeL).toFixed(2));
  const rangeMidpoint = Number((safeL + 0.5 * rangeSpanD).toFixed(2));
  const upperHalfProj = Number((safeH + 0.5 * rangeSpanD).toFixed(2));
  const lowerHalfProj = Number((safeL - 0.5 * rangeSpanD).toFixed(2));
  const upperFullProj = Number((safeH + rangeSpanD).toFixed(2));
  const lowerFullProj = Number((safeL - rangeSpanD).toFixed(2));

  const recognitionNote = !isAfter1030
    ? 'Before 10:30 ET, first-hour high/low and ±0.5D/±1.0D projections remain running references—never credit a 09:50 plan with a 10:20 high.'
    : isValidBullishGap
      ? 'Both the 3-candle FVG interval (after C3 close) and the frozen 10:30 first-hour range are locked; keep Selection, Entry, and Invalidation distinct.'
      : 'C3 low is not above C1 high—no bullish 3-candle FVG interval exists for these bar inputs.';

  return {
    fvgWidth,
    fvgCe,
    isValidBullishGap,
    rangeSpanD,
    rangeMidpoint,
    upperHalfProj,
    lowerHalfProj,
    upperFullProj,
    lowerFullProj,
    recognitionNote,
  };
}
