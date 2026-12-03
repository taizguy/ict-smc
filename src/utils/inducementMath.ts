export type InducementScenario = 'bullish-idm-ob' | 'bearish-idm-fvg' | 'failed-idm-run';

export interface InducementEvalResult {
  sweepDistancePts: number;
  deepPoiGapPts: number;
  setupGrade: string;
  qualificationNote: string;
  riskWarning: string;
}

export function evaluateInducementSetup(params: {
  idmLevel: number;
  extremePoi: number;
  sweepWick: number;
  closePrice: number;
  direction: 'bullish' | 'bearish';
  candleSweptPrevBar: boolean;
}): InducementEvalResult {
  const { idmLevel, extremePoi, sweepWick, closePrice, direction, candleSweptPrevBar } = params;
  const sweepDistancePts =
    direction === 'bullish'
      ? Number((idmLevel - sweepWick).toFixed(2))
      : Number((sweepWick - idmLevel).toFixed(2));
  const deepPoiGapPts = Number(Math.abs(idmLevel - extremePoi).toFixed(2));
  const closedBackInside =
    direction === 'bullish' ? closePrice > idmLevel : closePrice < idmLevel;

  let setupGrade = 'Invalidated / Unconfirmed';
  let qualificationNote =
    'A minor inside-bar pullback without sweeping the preceding bar is noise rather than a structural inducement shelf.';

  if (!candleSweptPrevBar) {
    setupGrade = 'Weak Pullback (Inside-Bar Noise)';
  } else if (sweepDistancePts <= 0) {
    setupGrade = 'Inducement Untapped';
    qualificationNote =
      'Price has not yet crossed the inducement shelf; early entries ahead of the deeper zone carry stop-sweep exposure.';
  } else if (closedBackInside) {
    setupGrade = 'Inducement Swept + Wick Rejection';
    qualificationNote =
      'Price probed past the inducement shelf into the deeper reference and closed back inside; wait for a structural shift before committing.';
  } else {
    setupGrade = 'Body Acceptance Past Shelf';
    qualificationNote =
      'Candle closed beyond the inducement level without immediate snapback—do not assume reversal while acceptance holds.';
  }

  return {
    sweepDistancePts,
    deepPoiGapPts,
    setupGrade,
    qualificationNote,
    riskWarning:
      'Candlestick sweeps show price crossing a level and reversing or continuing; they never reveal stop quantities or institutional intent.',
  };
}
