export interface OpeningRangeCalcResult {
  rangeWidth: number;
  midpoint: number;
  upperHalfExtension: number;
  lowerHalfExtension: number;
  excursionFromBoundary: number;
  statusLabel: string;
  clockDisciplineNote: string;
}

export function evaluateOpeningRange(params: {
  high: number;
  low: number;
  currentPrice: number;
  isFrozen: boolean;
  windowType: 'morning-0930' | 'afternoon-1330';
}): OpeningRangeCalcResult {
  const { high, low, currentPrice, isFrozen, windowType } = params;
  const safeHigh = Math.max(high, low);
  const safeLow = Math.min(high, low);
  const rangeWidth = Number((safeHigh - safeLow).toFixed(2));
  const midpoint = Number((safeLow + 0.5 * rangeWidth).toFixed(2));
  const upperHalfExtension = Number((safeHigh + 0.5 * rangeWidth).toFixed(2));
  const lowerHalfExtension = Number((safeLow - 0.5 * rangeWidth).toFixed(2));

  let excursionFromBoundary = 0;
  let statusLabel = 'Inside Range';
  if (currentPrice > safeHigh) {
    excursionFromBoundary = Number((currentPrice - safeHigh).toFixed(2));
    statusLabel = isFrozen ? 'Above Frozen Range High' : 'Expanding Running High';
  } else if (currentPrice < safeLow) {
    excursionFromBoundary = Number((safeLow - currentPrice).toFixed(2));
    statusLabel = isFrozen ? 'Below Frozen Range Low' : 'Expanding Running Low';
  } else if (currentPrice >= midpoint) {
    statusLabel = 'Upper Half (Above Midpoint)';
  } else {
    statusLabel = 'Lower Half (Below Midpoint)';
  }

  const clockDisciplineNote = !isFrozen
    ? 'Window still developing: current high/low may expand before the 30-minute cutoff; never backdate later extremes.'
    : windowType === 'morning-0930'
      ? '10:00 ET reached: 09:30–10:00 range is frozen. Classify post-10:00 response as acceptance, rejection, or unresolved.'
      : '14:00 ET reached: 13:30–14:00 afternoon range is frozen; evaluate separately from the morning range sample.';

  return {
    rangeWidth,
    midpoint,
    upperHalfExtension,
    lowerHalfExtension,
    excursionFromBoundary,
    statusLabel,
    clockDisciplineNote,
  };
}
