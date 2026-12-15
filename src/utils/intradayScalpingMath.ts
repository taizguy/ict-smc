export interface IntradayScalpInput {
  totalBudgetUsd: number;
  splitOrders: number;
  stopDistanceTicks: number;
  tickValueUsd: number;
  adrTotalPoints: number;
  adrUsedPoints: number;
}

export interface IntradayScalpResult {
  perOrderRiskUsd: number;
  maxContractsPerOrder: number;
  adrUsedPct: number;
  adrRemainingPoints: number;
  adrStretched: boolean;
}

export function evaluateIntradayScalp(input: IntradayScalpInput): IntradayScalpResult {
  const orders = Math.max(1, Math.round(input.splitOrders));
  const perOrderRiskUsd = input.totalBudgetUsd / orders;
  const riskPerContract = Math.max(0.01, input.stopDistanceTicks * input.tickValueUsd);
  const maxContractsPerOrder = Math.floor(perOrderRiskUsd / riskPerContract);
  const safeAdr = Math.max(1, input.adrTotalPoints);
  const adrUsedPct = (input.adrUsedPoints / safeAdr) * 100;
  const adrRemainingPoints = Math.max(0, safeAdr - input.adrUsedPoints);
  return {
    perOrderRiskUsd,
    maxContractsPerOrder,
    adrUsedPct,
    adrRemainingPoints,
    adrStretched: adrUsedPct >= 85,
  };
}
