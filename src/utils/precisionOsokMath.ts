export interface PrecisionOsokInput {
  accountEquityUsd: number;
  riskPct: number;
  stopPips: number;
  targetPips: number;
  pipValuePerLotUsd: number;
}

export interface PrecisionOsokResult {
  riskBudgetUsd: number;
  maxLots: number;
  grossRMultiple: number;
  projectedGrossUsd: number;
}

export function evaluatePrecisionOsok(input: PrecisionOsokInput): PrecisionOsokResult {
  const riskBudgetUsd = (input.accountEquityUsd * Math.max(0.1, input.riskPct)) / 100;
  const safeStop = Math.max(1, input.stopPips);
  const lossPerLot = safeStop * Math.max(0.1, input.pipValuePerLotUsd);
  const maxLots = riskBudgetUsd / lossPerLot;
  const grossRMultiple = input.targetPips / safeStop;
  const projectedGrossUsd = riskBudgetUsd * grossRMultiple;
  return { riskBudgetUsd, maxLots, grossRMultiple, projectedGrossUsd };
}
