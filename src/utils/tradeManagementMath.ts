export interface TradeManagementInput {
  partialPct: number;
  partialR: number;
  runnerTargetR: number;
  beScratchRatePct: number;
  riskDollars: number;
}

export interface TradeManagementResult {
  blendedFullWinR: number;
  fullHoldR: number;
  partialCostR: number;
  effectiveBlendedDollars: number;
  postureKey: string;
  guidanceKey: string;
}

const round2 = (n: number) => Math.round(n * 100) / 100;

export function evaluateTradeManagement(input: TradeManagementInput): TradeManagementResult {
  const partialPct = Math.min(90, Math.max(0, Number.isFinite(input.partialPct) ? input.partialPct : 50));
  const partialR = Math.min(5, Math.max(0.5, Number.isFinite(input.partialR) ? input.partialR : 1));
  const runnerTargetR = Math.min(8, Math.max(1, Number.isFinite(input.runnerTargetR) ? input.runnerTargetR : 3));
  const beScratchRatePct = Math.min(80, Math.max(0, Number.isFinite(input.beScratchRatePct) ? input.beScratchRatePct : 25));
  const riskDollars = Math.max(10, Number.isFinite(input.riskDollars) ? input.riskDollars : 100);

  const wPartial = partialPct / 100;
  const wRunner = 1 - wPartial;
  const blendedFullWinR = round2(wPartial * partialR + wRunner * runnerTargetR);
  const fullHoldR = round2(runnerTargetR);
  const partialCostR = round2(fullHoldR - blendedFullWinR);

  // Expected value when some runner legs scratch at 0R break-even after partial
  const runnerSuccessProb = 1 - beScratchRatePct / 100;
  const expectedWinnerAfterBeR = round2(wPartial * partialR + wRunner * runnerTargetR * runnerSuccessProb);
  const effectiveBlendedDollars = Math.round(expectedWinnerAfterBeR * riskDollars);

  const postureKey =
    partialPct === 0
      ? 'Pure All-or-Nothing Target Exit (Maximum Winner Payoff)'
      : partialPct <= 50 && partialR >= 1.5
        ? 'Balanced Milestone Partial + Protected Runner'
        : 'Heavy Early Trim — Sharp Payoff Compression';

  const guidanceKey =
    beScratchRatePct >= 40
      ? 'High break-even scratch rate indicates moving stops to entry too early before intermediate structure clears.'
      : 'Scaling out reduces realized runner R on full targets in exchange for smoother equity variance—track both in journal.';

  return {
    blendedFullWinR,
    fullHoldR,
    partialCostR,
    effectiveBlendedDollars,
    postureKey,
    guidanceKey,
  };
}
