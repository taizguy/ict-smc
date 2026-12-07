export interface ExpectancyInput {
  winRatePct: number;
  avgWinR: number;
  avgLossR: number;
  costPerTradeR: number;
  riskDollars: number;
}

export interface ExpectancyResult {
  breakEvenGrossPct: number;
  breakEvenNetPct: number;
  grossExpectancyR: number;
  netExpectancyR: number;
  profitFactor: number;
  sample50NetR: number;
  sample50Dollars: number;
  assessmentKey: string;
  varianceNoteKey: string;
}

const round2 = (n: number) => Math.round(n * 100) / 100;
const round1 = (n: number) => Math.round(n * 10) / 10;

export function evaluateSetupExpectancy(input: ExpectancyInput): ExpectancyResult {
  const winRatePct = Math.min(95, Math.max(5, Number.isFinite(input.winRatePct) ? input.winRatePct : 40));
  const avgWinR = Math.min(10, Math.max(0.2, Number.isFinite(input.avgWinR) ? input.avgWinR : 2.5));
  const avgLossR = Math.min(5, Math.max(0.2, Number.isFinite(input.avgLossR) ? input.avgLossR : 1));
  const costPerTradeR = Math.min(0.5, Math.max(0, Number.isFinite(input.costPerTradeR) ? input.costPerTradeR : 0.06));
  const riskDollars = Math.max(10, Number.isFinite(input.riskDollars) ? input.riskDollars : 100);

  const w = winRatePct / 100;
  const l = 1 - w;

  const breakEvenGrossPct = round1((avgLossR / (avgWinR + avgLossR)) * 100);
  const netWinR = Math.max(0.05, avgWinR - costPerTradeR);
  const netLossR = avgLossR + costPerTradeR;
  const breakEvenNetPct = round1((netLossR / (netWinR + netLossR)) * 100);

  const grossExpectancyR = round2(w * avgWinR - l * avgLossR);
  const netExpectancyR = round2(w * avgWinR - l * avgLossR - costPerTradeR);

  const grossWins = w * avgWinR;
  const grossLosses = l * netLossR;
  const profitFactor = grossLosses > 0 ? round2(Math.max(0, grossWins - w * costPerTradeR) / grossLosses) : 0;

  const sample50NetR = round1(netExpectancyR * 50);
  const sample50Dollars = Math.round(sample50NetR * riskDollars);

  const assessmentKey =
    netExpectancyR > 0.15
      ? 'Positive Cost-Adjusted Expectancy in This Assumed Sample'
      : netExpectancyR > 0
        ? 'Thin Marginal Edge — Vulnerable to Slippage & Early Exits'
        : 'Negative Expectancy After Costs — Do Not Scale';

  const varianceNoteKey =
    winRatePct < 40
      ? 'Low-frequency profiles rely on full R-multiples; cutting winners early pushes realized win rate below cost-adjusted break-even.'
      : 'Even positive hypothetical expectancy faces multi-loss streaks; verify across 50 to 100 logged trades before sizing up.';

  return {
    breakEvenGrossPct,
    breakEvenNetPct,
    grossExpectancyR,
    netExpectancyR,
    profitFactor,
    sample50NetR,
    sample50Dollars,
    assessmentKey,
    varianceNoteKey,
  };
}
