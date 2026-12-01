export type BiasStructureState = 'bullish-bos' | 'bearish-bos' | 'consolidation';
export type PdhPdlInteraction =
  | 'swept-pdl-reclaimed'
  | 'swept-pdh-rejected'
  | 'closed-above-pdh'
  | 'closed-below-pdl'
  | 'inside-range';

export interface DailyBiasAssessment {
  verdict: 'Bullish Conditional Bias' | 'Bearish Conditional Bias' | 'Neutral / Stand Aside';
  tone: 'bull' | 'bear' | 'neutral';
  confidenceScore: number;
  targetObjective: string;
  invalidationRule: string;
  sessionGuidance: string;
}

/**
 * Evaluates a pre-session daily bias study from structure, PDH/PDL interaction,
 * weekly profile phase, and nearest draw on liquidity without forcing a trade.
 */
export function evaluateDailyBias(params: {
  structure: BiasStructureState;
  pdInteraction: PdhPdlInteraction;
  dolLocation: 'above-pdh' | 'below-pdl' | 'balanced-eq';
  weeklyDay: 'mon-tue' | 'wed-thu' | 'fri';
}): DailyBiasAssessment {
  let bullPts = 0;
  let bearPts = 0;

  if (params.structure === 'bullish-bos') bullPts += 2;
  if (params.structure === 'bearish-bos') bearPts += 2;

  if (params.pdInteraction === 'swept-pdl-reclaimed' || params.pdInteraction === 'closed-above-pdh') {
    bullPts += 2;
  } else if (params.pdInteraction === 'swept-pdh-rejected' || params.pdInteraction === 'closed-below-pdl') {
    bearPts += 2;
  }

  if (params.dolLocation === 'above-pdh') bullPts += 1;
  if (params.dolLocation === 'below-pdl') bearPts += 1;

  const net = bullPts - bearPts;
  const earlyWeekNote =
    params.weeklyDay === 'mon-tue'
      ? 'Early-week window: watch for London or NY AM manipulation sweeps against the larger weekly objective before accepting direction.'
      : params.weeklyDay === 'wed-thu'
        ? 'Mid-week expansion window: check whether Tuesday already formed the weekly extreme before chasing extended moves.'
        : 'Friday window: watch for partial profit-taking or weekly range completion rather than assuming a fresh multi-day trend.';

  if (
    params.pdInteraction === 'inside-range' &&
    params.structure === 'consolidation'
  ) {
    return {
      verdict: 'Neutral / Stand Aside',
      tone: 'neutral',
      confidenceScore: 25,
      targetObjective: 'Wait for a clean displacement close outside PDH/PDL or an unmitigated Daily FVG touch.',
      invalidationRule: 'No active directional thesis until an external boundary is swept or displaced.',
      sessionGuidance: `Inside-range consolidation with mixed structure. ${earlyWeekNote}`,
    };
  }

  if (net >= 2) {
    return {
      verdict: 'Bullish Conditional Bias',
      tone: 'bull',
      confidenceScore: Math.min(95, 55 + net * 8),
      targetObjective:
        params.dolLocation === 'above-pdh'
          ? 'Previous Day High (PDH) / overhead Daily Buy-Side Liquidity'
          : 'Nearest opposing Premium PD array or range midpoint',
      invalidationRule:
        'Invalidated if price closes decisively below the sweep low (PDL) or breaks the intraday MSS low with bearish displacement.',
      sessionGuidance: earlyWeekNote,
    };
  }

  if (net <= -2) {
    return {
      verdict: 'Bearish Conditional Bias',
      tone: 'bear',
      confidenceScore: Math.min(95, 55 + Math.abs(net) * 8),
      targetObjective:
        params.dolLocation === 'below-pdl'
          ? 'Previous Day Low (PDL) / underlying Daily Sell-Side Liquidity'
          : 'Nearest opposing Discount PD array or range midpoint',
      invalidationRule:
        'Invalidated if price closes decisively above the sweep high (PDH) or breaks the intraday MSS high with bullish displacement.',
      sessionGuidance: earlyWeekNote,
    };
  }

  return {
    verdict: 'Neutral / Stand Aside',
    tone: 'neutral',
    confidenceScore: 40,
    targetObjective: 'Conflicting HTF structure, PDH/PDL signal, and Draw on Liquidity — define both boundaries first.',
    invalidationRule: 'Stand aside until London/NY Kill Zone resolves the conflict with a verified structure shift.',
    sessionGuidance: `Conflicting inputs lower directional clarity. ${earlyWeekNote}`,
  };
}
