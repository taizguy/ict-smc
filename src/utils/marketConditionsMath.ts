export type MarketRegimeState = 'clean-expansion' | 'tight-chop' | 'mid-range' | 'pre-news' | 'two-whipsaws';

export interface MarketConditionInput {
  rangeHigh: number;
  rangeLow: number;
  currentPrice: number;
  regime: MarketRegimeState;
  htfConfirmed: boolean;
}

export interface MarketConditionResult {
  midpoint: number;
  zonePositionPct: number;
  zoneLabelKey: string;
  actionDecisionKey: string;
  rationaleKey: string;
}

const round4 = (n: number) => Math.round(n * 10000) / 10000;
const round1 = (n: number) => Math.round(n * 10) / 10;

export function evaluateMarketCondition(input: MarketConditionInput): MarketConditionResult {
  const high = Number.isFinite(input.rangeHigh) ? input.rangeHigh : 1.09;
  const low = Number.isFinite(input.rangeLow) && input.rangeLow < high ? input.rangeLow : high - 0.01;
  const current = Number.isFinite(input.currentPrice) ? input.currentPrice : (high + low) / 2;

  const midpoint = round4((high + low) / 2);
  const span = Math.max(0.0001, high - low);
  const zonePositionPct = round1(((current - low) / span) * 100);

  const zoneLabelKey =
    Math.abs(zonePositionPct - 50) <= 5
      ? 'Near Equilibrium (~50% Midpoint)'
      : zonePositionPct > 50
        ? 'Premium Half (>50% of Dealing Range)'
        : 'Discount Half (<50% of Dealing Range)';

  if (input.regime !== 'clean-expansion') {
    const rationaleMap: Record<Exclude<MarketRegimeState, 'clean-expansion'>, string> = {
      'tight-chop': 'Overlapping wicks and compressed bodies signal consolidation chop—standing aside preserves capital.',
      'mid-range': 'Middle-of-range equilibrium lacks clean liquidity sweep or asymmetric stop placement.',
      'pre-news': 'Imminent high-impact macro releases introduce spread widening and two-sided whipsaws.',
      'two-whipsaws': 'Two consecutive whipsaw losses in the same range trigger a mandatory session stand-aside.',
    };
    return {
      midpoint,
      zonePositionPct,
      zoneLabelKey,
      actionDecisionKey: 'STAND ASIDE — No-Trade Market Condition',
      rationaleKey: rationaleMap[input.regime],
    };
  }

  if (!input.htfConfirmed) {
    return {
      midpoint,
      zonePositionPct,
      zoneLabelKey,
      actionDecisionKey: 'WAIT — Require Higher-Timeframe & Structural Confirmation',
      rationaleKey:
        'A single impulsive candle without defined dealing-range boundaries or structural confirmation risks chasing mid-expansion.',
    };
  }

  return {
    midpoint,
    zonePositionPct,
    zoneLabelKey,
    actionDecisionKey: 'OBSERVABLE SETUP CONTEXT — Apply Entry & 1R Rules',
    rationaleKey:
      'Directional expansion plus higher-timeframe alignment supports studying Discount longs or Premium shorts after defined retracement.',
  };
}
