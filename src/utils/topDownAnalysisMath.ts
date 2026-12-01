export type TopDownStyle = 'swing' | 'day' | 'scalp';
export type EntryVariant = 'fvg-retrace' | 'stop-break';

export interface TopDownPlanMetrics {
  styleLabel: string;
  htfAnchor: string;
  intermediateTf: string;
  executionTf: string;
  rangeWidth: number;
  midpoint: number;
  entryZoneLocation: 'Discount' | 'Equilibrium' | 'Premium';
  rangePositionPct: number;
  grossRisk: number;
  grossReward: number;
  effectiveRisk: number;
  effectiveReward: number;
  grossRR: number;
  netRR: number;
  breakEvenWinRatePct: number;
  alignmentWarning: string | null;
}

/**
 * Computes deterministic top-down dealing-range location, timeframe pairing,
 * and cost-adjusted risk/reward metrics for educational chart planning.
 */
export function evaluateTopDownPlan(params: {
  style: TopDownStyle;
  direction: 'long' | 'short';
  variant: EntryVariant;
  rangeLow: number;
  rangeHigh: number;
  entryPrice: number;
  stopPrice: number;
  targetPrice: number;
  costPoints: number;
}): TopDownPlanMetrics {
  const low = Math.min(params.rangeLow, params.rangeHigh);
  const high = Math.max(params.rangeLow, params.rangeHigh);
  const rangeWidth = Math.max(0.0001, high - low);
  const midpoint = (low + high) / 2;
  const rangePositionPct = ((params.entryPrice - low) / rangeWidth) * 100;

  let entryZoneLocation: TopDownPlanMetrics['entryZoneLocation'] = 'Equilibrium';
  if (rangePositionPct < 48) entryZoneLocation = 'Discount';
  else if (rangePositionPct > 52) entryZoneLocation = 'Premium';

  const grossRisk =
    params.direction === 'long'
      ? Math.max(0.0001, params.entryPrice - params.stopPrice)
      : Math.max(0.0001, params.stopPrice - params.entryPrice);
  const grossReward =
    params.direction === 'long'
      ? Math.max(0, params.targetPrice - params.entryPrice)
      : Math.max(0, params.entryPrice - params.targetPrice);

  const cost = Math.max(0, params.costPoints);
  const effectiveRisk = grossRisk + cost;
  const effectiveReward = Math.max(0, grossReward - cost);
  const grossRR = grossReward / grossRisk;
  const netRR = effectiveReward / effectiveRisk;
  const breakEvenWinRatePct = netRR > 0 ? (1 / (1 + netRR)) * 100 : 100;

  const pairingMap: Record<TopDownStyle, { label: string; htf: string; mid: string; exec: string }> = {
    swing: { label: 'Swing Study', htf: 'Weekly / Daily', mid: '4H', exec: '1H' },
    day: { label: 'Intraday Study', htf: 'Daily / 4H', mid: '1H', exec: '15m / 5m' },
    scalp: { label: 'Session Scalp Study', htf: '4H / 1H', mid: '15m', exec: '5m / 1m' },
  };
  const pair = pairingMap[params.style];

  let alignmentWarning: string | null = null;
  if (params.direction === 'long' && entryZoneLocation === 'Premium') {
    alignmentWarning =
      'Long entry sits in Premium (>50% of selected range). Confirm whether this is a deliberate continuation model or an overextended fill.';
  } else if (params.direction === 'short' && entryZoneLocation === 'Discount') {
    alignmentWarning =
      'Short entry sits in Discount (<50% of selected range). Confirm whether this is a continuation breakdown or selling directly into support.';
  } else if (params.variant === 'fvg-retrace' && netRR < 1.5) {
    alignmentWarning =
      'Net reward-to-risk after spread/slippage is below 1.5R; check whether the target or stop boundary belongs to a mismatched timeframe.';
  }

  return {
    styleLabel: pair.label,
    htfAnchor: pair.htf,
    intermediateTf: pair.mid,
    executionTf: pair.exec,
    rangeWidth,
    midpoint,
    entryZoneLocation,
    rangePositionPct,
    grossRisk,
    grossReward,
    effectiveRisk,
    effectiveReward,
    grossRR,
    netRR,
    breakEvenWinRatePct,
    alignmentWarning,
  };
}
