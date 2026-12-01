export type CustodyBiasRule = 'bearish-upper-wick' | 'bullish-lower-wick';

export interface ChainOfCustodyEvaluation {
  lowEdge: number;
  highEdge: number;
  midpointCE: number;
  span: number;
  touchedArray: boolean;
  qualifiedClose: boolean;
  statusLabel: 'Qualified Handoff' | 'Close Failed (Hold Invalid)' | 'Unreached Reference';
  threeLineNote: [string, string, string];
}

/**
 * Evaluates a pre-session Daily wick/array interval and intraday candle close
 * against its 50% Consequent Encroachment midpoint, generating an audit-ready 3-line note.
 */
export function evaluateChainOfCustody(params: {
  rule: CustodyBiasRule;
  arrayLow: number;
  arrayHigh: number;
  intradayExtreme: number;
  intradayClose: number;
  fvgLow: number;
  fvgHigh: number;
  dateLabel: string;
}): ChainOfCustodyEvaluation {
  const lowEdge = Math.min(params.arrayLow, params.arrayHigh);
  const highEdge = Math.max(params.arrayLow, params.arrayHigh);
  const span = Math.max(0.0001, highEdge - lowEdge);
  const midpointCE = (lowEdge + highEdge) / 2;

  const isBearish = params.rule === 'bearish-upper-wick';
  const touchedArray = isBearish
    ? params.intradayExtreme >= lowEdge
    : params.intradayExtreme <= highEdge;

  const qualifiedClose = isBearish
    ? touchedArray && params.intradayClose < midpointCE
    : touchedArray && params.intradayClose > midpointCE;

  let statusLabel: ChainOfCustodyEvaluation['statusLabel'] = 'Unreached Reference';
  if (touchedArray && qualifiedClose) statusLabel = 'Qualified Handoff';
  else if (touchedArray && !qualifiedClose) statusLabel = 'Close Failed (Hold Invalid)';

  const fvgLo = Math.min(params.fvgLow, params.fvgHigh);
  const fvgHi = Math.max(params.fvgLow, params.fvgHigh);

  const line1 = isBearish
    ? `1. Pre-session Daily upper wick (${params.dateLabel}): ${lowEdge}–${highEdge}, CE midpoint ${midpointCE.toFixed(2)}.`
    : `1. Pre-session Daily lower wick (${params.dateLabel}): ${lowEdge}–${highEdge}, CE midpoint ${midpointCE.toFixed(2)}.`;

  const line2 = !touchedArray
    ? `2. Intraday extreme ${params.intradayExtreme} has not reached the ${lowEdge}–${highEdge} interval yet.`
    : qualifiedClose
      ? `2. Intraday candle reached ${params.intradayExtreme} and closed at ${params.intradayClose} (${isBearish ? 'below' : 'above'} ${midpointCE.toFixed(2)} CE).`
      : `2. Intraday candle reached ${params.intradayExtreme} but closed at ${params.intradayClose} (failed to close ${isBearish ? 'below' : 'above'} ${midpointCE.toFixed(2)} CE).`;

  const line3 = qualifiedClose
    ? `3. Observe follow-on ${isBearish ? 'bearish' : 'bullish'} FVG at ${fvgLo}–${fvgHi} and test nearer waypoint ${isBearish ? lowEdge : highEdge} one event at a time.`
    : `3. Handoff condition absent; do not force a ${isBearish ? 'bearish' : 'bullish'} FVG entry or add extra rectangles in hindsight.`;

  return {
    lowEdge,
    highEdge,
    midpointCE,
    span,
    touchedArray,
    qualifiedClose,
    statusLabel,
    threeLineNote: [line1, line2, line3],
  };
}
