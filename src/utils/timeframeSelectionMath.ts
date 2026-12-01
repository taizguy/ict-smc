export type TradingHorizon = 'position-swing' | 'day-trade' | 'intraday-scalp';

export interface TimeframeAlignmentResult {
  horizonLabel: string;
  htfChart: string;
  intermediateChart: string;
  ltfChart: string;
  ratioSpread: string;
  displacementRatio: number;
  sponsorshipStatus: 'Strong Displacement' | 'Moderate Expansion' | 'Lethargic / Chop';
  trapRisk: 'Low (Aligned)' | 'Elevated (Counter-HTF)' | 'High Trap Risk';
  guidance: string;
}

/**
 * Evaluates ICT timeframe pairing, sample-relative displacement ratio,
 * and counter-HTF retail trap risk for educational study design.
 */
export function evaluateTimeframeAlignment(params: {
  horizon: TradingHorizon;
  htfBias: 'bullish' | 'bearish' | 'neutral';
  ltfSetup: 'bullish' | 'bearish';
  signalCandleBody: number;
  avgSampleBody: number;
  atRetailPattern: boolean;
}): TimeframeAlignmentResult {
  const map: Record<TradingHorizon, { label: string; htf: string; mid: string; ltf: string; ratio: string }> = {
    'position-swing': { label: 'Swing / Position Study', htf: 'Weekly / Daily', mid: '4H', ltf: '1H', ratio: '1D → 1H (24x)' },
    'day-trade': { label: 'Intraday Day-Trade Study', htf: 'Daily / 4H', mid: '1H', ltf: '15m', ratio: '4H → 15m (16x)' },
    'intraday-scalp': { label: 'Session Scalp Study', htf: '1H / 15m', mid: '15m', ltf: '5m / 1m', ratio: '1H → 5m (12x)' },
  };
  const cfg = map[params.horizon];

  const avg = Math.max(0.0001, params.avgSampleBody);
  const displacementRatio = Math.max(0, params.signalCandleBody) / avg;

  let sponsorshipStatus: TimeframeAlignmentResult['sponsorshipStatus'] = 'Lethargic / Chop';
  if (displacementRatio >= 1.8) sponsorshipStatus = 'Strong Displacement';
  else if (displacementRatio >= 1.2) sponsorshipStatus = 'Moderate Expansion';

  const aligned = params.htfBias === params.ltfSetup;
  let trapRisk: TimeframeAlignmentResult['trapRisk'] = 'Low (Aligned)';
  let guidance =
    'Higher-timeframe context and lower-timeframe trigger share the same directional thesis; verify objective stop distance on the execution chart.';

  if (params.htfBias === 'neutral') {
    trapRisk = 'Elevated (Counter-HTF)';
    guidance =
      'Higher-timeframe bias is neutral or conflicted. Avoid switching down to smaller charts purely to manufacture directional conviction.';
  } else if (!aligned) {
    trapRisk = params.atRetailPattern ? 'High Trap Risk' : 'Elevated (Counter-HTF)';
    guidance =
      'Lower-timeframe signal opposes the higher-timeframe context. Treat this as a potential liquidity sweep or counter-trend retracement with a nearby HTF boundary.';
  } else if (sponsorshipStatus === 'Lethargic / Chop') {
    trapRisk = 'Elevated (Counter-HTF)';
    guidance =
      'Direction aligns, but candle displacement is weak relative to the prior sample. Wait for clear expansion before treating the move as active sponsorship.';
  }

  return {
    horizonLabel: cfg.label,
    htfChart: cfg.htf,
    intermediateChart: cfg.mid,
    ltfChart: cfg.ltf,
    ratioSpread: cfg.ratio,
    displacementRatio,
    sponsorshipStatus,
    trapRisk,
    guidance,
  };
}
