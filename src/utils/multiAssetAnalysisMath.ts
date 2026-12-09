export interface MultiAssetRiskInput {
  accountEquity: number;
  maxFactorRiskPct: number;
  openCorrelatedPositions: number;
  estimatedCorrelation: number;
  specFieldsLocked: number;
}

export interface MultiAssetRiskResult {
  maxFactorBudgetDollars: number;
  perPositionCapPct: number;
  perPositionCapDollars: number;
  naiveCombinedRiskPct: number;
  factorAdjustedShockPct: number;
  specCompletenessPct: number;
  statusKey: string;
  guidanceKey: string;
}

export function evaluateMultiAssetRisk(input: MultiAssetRiskInput): MultiAssetRiskResult {
  const equity = Math.max(500, Math.min(5_000_000, Number(input.accountEquity) || 20000));
  const maxFactorPct = Math.max(0.5, Math.min(6, Number(input.maxFactorRiskPct) || 2));
  const positions = Math.max(1, Math.min(5, Math.round(Number(input.openCorrelatedPositions) || 3)));
  const corr = Math.max(0, Math.min(1, Number(input.estimatedCorrelation) || 0.8));
  const specFields = Math.max(1, Math.min(5, Math.round(Number(input.specFieldsLocked) || 5)));

  const maxFactorBudgetDollars = (equity * maxFactorPct) / 100;
  // Blend between uncorrelated sum (1/sqrt(n)) and fully correlated sum (1/n) using corr
  const effectiveDivider = 1 + (positions - 1) * corr;
  const perPositionCapPct = maxFactorPct / effectiveDivider;
  const perPositionCapDollars = (equity * perPositionCapPct) / 100;
  const naiveCombinedRiskPct = positions * 1.0;
  const factorAdjustedShockPct = effectiveDivider * 1.0;
  const specCompletenessPct = (specFields / 5) * 100;

  let statusKey = 'Factor-Balanced Spec';
  let guidanceKey =
    'Per-position risk scales down as correlation rises, and all five study specification gates are locked before execution.';

  if (specFields < 5) {
    statusKey = 'Incomplete Study Spec';
    guidanceKey =
      'Lock all 5 study fields (Feed/Clock, HTF Reference, LTF Event, Invalidation, and Expiry) before running cross-asset comparisons.';
  } else if (corr >= 0.7 && positions >= 3) {
    statusKey = 'High Macro Concentration';
    guidanceKey =
      'Three or more highly correlated trades share one USD or yield shock—cut per-trade risk to the cap above or pick only the single cleanest chart.';
  }

  return {
    maxFactorBudgetDollars: Number(maxFactorBudgetDollars.toFixed(2)),
    perPositionCapPct: Number(perPositionCapPct.toFixed(2)),
    perPositionCapDollars: Number(perPositionCapDollars.toFixed(2)),
    naiveCombinedRiskPct: Number(naiveCombinedRiskPct.toFixed(1)),
    factorAdjustedShockPct: Number(factorAdjustedShockPct.toFixed(2)),
    specCompletenessPct: Math.round(specCompletenessPct),
    statusKey,
    guidanceKey,
  };
}
