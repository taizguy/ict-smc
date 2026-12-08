export interface BacktestPartialInput {
  entry: number;
  stop: number;
  target1: number;
  target2: number;
  firstExitPct: number;
  winnerSharePct: number;
  costR: number;
}

export interface BacktestPartialResult {
  riskPoints: number;
  weightedRewardPts: number;
  weightedRewardR: number;
  beRemainderR: number;
  netExpectancyR: number;
  postureKey: string;
  warningKey: string;
}

const round2 = (n: number) => Math.round(n * 100) / 100;

export function calculateBacktestPartials(input: BacktestPartialInput): BacktestPartialResult {
  const entry = Number.isFinite(input.entry) ? input.entry : 102;
  const stop = Number.isFinite(input.stop) ? input.stop : 98;
  const riskPoints = Math.max(0.25, Math.abs(entry - stop));
  const dir = entry >= stop ? 1 : -1;

  const target1 = Number.isFinite(input.target1) ? input.target1 : 106;
  const target2 = Number.isFinite(input.target2) ? input.target2 : 110;

  const r1Pts = (target1 - entry) * dir;
  const r2Pts = (target2 - entry) * dir;

  const firstExitPct = Math.max(0, Math.min(100, Number.isFinite(input.firstExitPct) ? input.firstExitPct : 50));
  const w1 = firstExitPct / 100;
  const w2 = 1 - w1;

  const weightedRewardPts = round2(w1 * r1Pts + w2 * r2Pts);
  const weightedRewardR = round2(weightedRewardPts / riskPoints);
  const beRemainderR = round2((w1 * r1Pts) / riskPoints);

  const winShare = Math.max(5, Math.min(95, Number.isFinite(input.winnerSharePct) ? input.winnerSharePct : 40)) / 100;
  const costR = Math.max(0, Math.min(0.5, Number.isFinite(input.costR) ? input.costR : 0.1));
  const netExpectancyR = round2(winShare * weightedRewardR - (1 - winShare) * 1 - costR);

  const postureKey =
    netExpectancyR > 0.15
      ? 'Positive Cost-Adjusted Sample Arithmetic — Validate Out-of-Sample Next'
      : netExpectancyR > 0
        ? 'Thin Marginal Arithmetic — Sensitive to Slippage & Costs'
        : 'Negative Cost-Adjusted Arithmetic — Management or Payoff Fails';

  const warningKey =
    firstExitPct > 0 && beRemainderR > 0
      ? `Scaling ${firstExitPct}% at Target 1 locks +${beRemainderR.toFixed(2)}R even if the remainder returns to entry (${entry}), reducing full-target upside to +${weightedRewardR.toFixed(2)}R.`
      : 'Single-target exits preserve full +R upside without partial weighting; log both rules in separate samples.';

  return {
    riskPoints: round2(riskPoints),
    weightedRewardPts,
    weightedRewardR,
    beRemainderR,
    netExpectancyR,
    postureKey,
    warningKey,
  };
}
