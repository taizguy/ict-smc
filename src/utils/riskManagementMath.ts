export type RiskAssetClass = 'forex' | 'futures-mes' | 'stocks' | 'crypto';

export interface RiskSizingInput {
  balance: number;
  riskPercent: number;
  stopDistance: number;
  assetClass: RiskAssetClass;
}

export interface RiskSizingResult {
  riskDollars: number;
  positionUnitsLabel: string;
  exactUnits: number;
  tenLossRemaining: number;
  tenLossDrawdownPct: number;
  recoveryNeededPct: number;
  postureKey: string;
  warningKey: string;
}

const round2 = (n: number) => Math.round(n * 100) / 100;

export function calculatePositionRisk(input: RiskSizingInput): RiskSizingResult {
  const balance = Math.max(100, Number.isFinite(input.balance) ? input.balance : 10000);
  const riskPercent = Math.min(25, Math.max(0.1, Number.isFinite(input.riskPercent) ? input.riskPercent : 1));
  const stopDistance = Math.max(0.1, Number.isFinite(input.stopDistance) ? input.stopDistance : 20);

  const riskDollars = round2((balance * riskPercent) / 100);

  let exactUnits = 0;
  let positionUnitsLabel = '';

  if (input.assetClass === 'forex') {
    // 1 standard lot (100,000 units) ≈ $10/pip on USD-quoted pairs
    exactUnits = Math.floor((riskDollars / (stopDistance * 10)) * 100) / 100;
    positionUnitsLabel = `${exactUnits.toFixed(2)} lots`;
  } else if (input.assetClass === 'futures-mes') {
    // MES = $5 per point
    exactUnits = Math.floor(riskDollars / (stopDistance * 5));
    positionUnitsLabel = `${exactUnits} MES`;
  } else if (input.assetClass === 'stocks') {
    exactUnits = Math.floor(riskDollars / stopDistance);
    positionUnitsLabel = `${exactUnits} shares`;
  } else {
    exactUnits = Math.floor((riskDollars / stopDistance) * 1000) / 1000;
    positionUnitsLabel = `${exactUnits.toFixed(3)} units`;
  }

  const tenLossRemaining = round2(balance * Math.pow(1 - riskPercent / 100, 10));
  const tenLossDrawdownPct = round2(((balance - tenLossRemaining) / balance) * 100);
  const ddFraction = tenLossDrawdownPct / 100;
  const recoveryNeededPct = ddFraction >= 0.99 ? 9900 : round2((ddFraction / (1 - ddFraction)) * 100);

  const postureKey =
    riskPercent <= 1
      ? 'Conservative Capital Preservation (0.5%–1.0% Band)'
      : riskPercent <= 2
        ? 'Moderate Discretionary Band (1.1%–2.0%)'
        : 'Elevated Drawdown Risk (>2.0% Per Trade)';

  const warningKey =
    exactUnits <= 0
      ? 'Minimum contract or lot increment exceeds this dollar budget—stand aside or reduce stop distance without forcing structure.'
      : riskPercent > 2
        ? 'Risking above 2% per trade accelerates geometric equity decay during normal 6-to-10-trade losing streaks.'
        : 'Confirm correlated open positions do not stack multiple 1% bets onto the same USD or index driver.';

  return {
    riskDollars,
    positionUnitsLabel,
    exactUnits,
    tenLossRemaining,
    tenLossDrawdownPct,
    recoveryNeededPct,
    postureKey,
    warningKey,
  };
}
