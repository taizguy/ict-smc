export type NarrativeBias = 'bullish' | 'bearish' | 'neutral';
export type LiquidityEvent = 'erl-swept' | 'irl-rebalanced' | 'none';
export type TimeWindowState = 'killzone-macro' | 'killzone-open' | 'off-hours';
export type LtfTriggerState = 'mss-fvg-confirmed' | 'touch-only' | 'invalidated';

export interface NarrativeAssessment {
  readiness: 'aligned' | 'wait' | 'stand-aside';
  score: number;
  maxScore: number;
  targetCycle: string;
  actionSummary: string;
  invalidationNote: string;
}

export function evaluateMarketNarrative(params: {
  htfBias: NarrativeBias;
  liquidityEvent: LiquidityEvent;
  timeWindow: TimeWindowState;
  ltfTrigger: LtfTriggerState;
  majorNewsPending: boolean;
}): NarrativeAssessment {
  const { htfBias, liquidityEvent, timeWindow, ltfTrigger, majorNewsPending } = params;

  if (ltfTrigger === 'invalidated' || htfBias === 'neutral') {
    return {
      readiness: 'stand-aside',
      score: 0,
      maxScore: 4,
      targetCycle: 'Thesis Suspended / Unclear Draw',
      actionSummary:
        ltfTrigger === 'invalidated'
          ? 'The stated invalidation level was breached. Record the failure and stand aside rather than forcing an immediate flip.'
          : 'Higher-timeframe bias is neutral or conflicted; wait for a clear external or internal liquidity draw.',
      invalidationNote: 'No-trade is a valid disciplined outcome when context or invalidation fails.',
    };
  }

  let score = 1; // Clear HTF bias
  if (liquidityEvent !== 'none') score += 1;
  if (timeWindow !== 'off-hours') score += 1;
  if (ltfTrigger === 'mss-fvg-confirmed') score += 1;

  const targetCycle =
    liquidityEvent === 'erl-swept'
      ? 'ERL Swept -> Look toward Internal Range Liquidity (IRL / FVG) or Opposing ERL'
      : liquidityEvent === 'irl-rebalanced'
        ? 'IRL Rebalanced -> Look toward Opposing External Range Liquidity (ERL)'
        : 'No Liquidity Triggered -> Wait for Sweep or Rebalance';

  if (majorNewsPending) {
    return {
      readiness: 'wait',
      score,
      maxScore: 4,
      targetCycle,
      actionSummary:
        'High-impact scheduled release pending: allow the release window to establish post-news structure before committing to an intraday narrative.',
      invalidationNote: 'Scheduled macro releases can re-anchor weekly profiles and widen spreads.',
    };
  }

  if (score === 4 && timeWindow === 'killzone-macro') {
    return {
      readiness: 'aligned',
      score,
      maxScore: 4,
      targetCycle,
      actionSummary:
        'All four narrative gates align (HTF Draw + Liquidity Event + Active Killzone/Macro + LTF MSS/FVG). Log entry, stop invalidation, and target before execution.',
      invalidationNote: 'Even a 4/4 narrative checklist filters study quality; it never predicts a winning outcome.',
    };
  }

  if (score >= 3 && timeWindow !== 'off-hours' && ltfTrigger === 'mss-fvg-confirmed') {
    return {
      readiness: 'aligned',
      score,
      maxScore: 4,
      targetCycle,
      actionSummary:
        'Core narrative alignment reached inside a liquid session window. Confirm no opposing HTF array sits immediately in the path.',
      invalidationNote: 'Verify spreads, session boundaries, and pre-defined invalidation before acting.',
    };
  }

  return {
    readiness: 'wait',
    score,
    maxScore: 4,
    targetCycle,
    actionSummary:
      timeWindow === 'off-hours'
        ? 'Outside active Killzone/Macro liquidity: postpone execution until the next scheduled institutional session window.'
        : 'Missing liquidity sweep or LTF structural confirmation (MSS + FVG). Touch alone is not a narrative trigger.',
    invalidationNote: 'Patience prevents mid-range overtrading before Time and Liquidity converge.',
  };
}
