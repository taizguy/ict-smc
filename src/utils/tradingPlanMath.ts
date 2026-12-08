export interface TradingPlanAuditInput {
  riskPerTradePct: number;
  dailyCapR: number;
  maxOpenTrades: number;
  sampleLockTrades: number;
}

export interface TradingPlanAuditResult {
  worstCaseOpenRiskPct: number;
  dailyLossBudgetPct: number;
  readinessScore: number;
  postureKey: string;
  warningKey: string;
}

const round2 = (n: number) => Math.round(n * 100) / 100;

export function auditTradingPlan(input: TradingPlanAuditInput): TradingPlanAuditResult {
  const riskPct = Math.max(0.25, Math.min(10, Number.isFinite(input.riskPerTradePct) ? input.riskPerTradePct : 1));
  const dailyCapR = Math.max(1, Math.min(10, Number.isFinite(input.dailyCapR) ? input.dailyCapR : 2));
  const maxOpen = Math.max(1, Math.min(6, Math.round(Number.isFinite(input.maxOpenTrades) ? input.maxOpenTrades : 1)));
  const sampleLock = Math.max(5, Math.min(100, Math.round(Number.isFinite(input.sampleLockTrades) ? input.sampleLockTrades : 25)));

  const worstCaseOpenRiskPct = round2(riskPct * maxOpen);
  const dailyLossBudgetPct = round2(riskPct * dailyCapR);

  let score = 100;
  if (riskPct > 1.5) score -= 25;
  else if (riskPct > 1.0) score -= 10;
  if (dailyLossBudgetPct > 3.5) score -= 25;
  if (worstCaseOpenRiskPct > 2.5) score -= 20;
  if (sampleLock < 20) score -= 20;
  const readinessScore = Math.max(10, score);

  const postureKey =
    readinessScore >= 90
      ? 'Institutional-Grade One-Page Risk & Version Spec'
      : readinessScore >= 70
        ? 'Acceptable Plan — Minor Exposure or Sample Tightening Needed'
        : 'Fragile Plan — Over-Exposed or Sample Too Short for Audit';

  const warningKey =
    sampleLock < 20
      ? 'Lock written plan rules for at least 20 to 30 trades before changing parameters; shorter samples confuse random streaks with edge decay.'
      : worstCaseOpenRiskPct > 2.5
        ? 'Multiple concurrent open trades exceed 2.5% total heat—cap concurrent exposure or verify instruments are uncorrelated.'
        : dailyLossBudgetPct > 3.5
          ? 'Daily drawdown ceiling above 3.5% leaves room for tilt escalation; tighten the daily stop lock to 2R or 3R.'
          : 'Distill these locked caps onto a single one-page execution card beside your chart and log every trade under its version tag.';

  return {
    worstCaseOpenRiskPct,
    dailyLossBudgetPct,
    readinessScore,
    postureKey,
    warningKey,
  };
}
