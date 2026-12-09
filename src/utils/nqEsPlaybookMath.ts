export type FuturesContract = 'NQ' | 'MNQ' | 'ES' | 'MES';

export interface FuturesRiskInput {
  contract: FuturesContract;
  accountEquity: number;
  riskPct: number;
  stopPoints: number;
  roundTripFeePerContract: number;
}

export interface FuturesRiskResult {
  dollarPerPoint: number;
  dollarPerTick: number;
  stopTicks: number;
  maxRiskDollars: number;
  recommendedContracts: number;
  actualRiskDollars: number;
  feeSharePct: number;
  statusKey: string;
  guidanceKey: string;
}

const CONTRACT_SPEC: Record<FuturesContract, { perPoint: number; perTick: number }> = {
  NQ: { perPoint: 20, perTick: 5 },
  MNQ: { perPoint: 2, perTick: 0.5 },
  ES: { perPoint: 50, perTick: 12.5 },
  MES: { perPoint: 5, perTick: 1.25 },
};

export function evaluateFuturesRisk(input: FuturesRiskInput): FuturesRiskResult {
  const spec = CONTRACT_SPEC[input.contract] || CONTRACT_SPEC.MNQ;
  const equity = Math.max(500, Math.min(2_000_000, Number(input.accountEquity) || 10000));
  const riskPct = Math.max(0.25, Math.min(5, Number(input.riskPct) || 1));
  const stopPoints = Math.max(1, Math.min(150, Number(input.stopPoints) || 20));
  const fee = Math.max(0, Math.min(25, Number(input.roundTripFeePerContract) || 1.25));

  const stopTicks = Math.round(stopPoints / 0.25);
  const maxRiskDollars = (equity * riskPct) / 100;
  const riskPerContract = stopPoints * spec.perPoint + fee;
  const recommendedContracts = Math.max(0, Math.floor(maxRiskDollars / riskPerContract));
  const actualRiskDollars = recommendedContracts * riskPerContract;
  const feeSharePct = riskPerContract > 0 ? (fee / riskPerContract) * 100 : 0;

  let statusKey = 'Aligned Micro/Mini Size';
  let guidanceKey =
    'Contract count fits inside your dollar risk cap including round-trip fees. Verify 08:30 macro releases and 09:30 opening spreads before entry.';

  if (recommendedContracts === 0) {
    statusKey = '1 Contract Exceeds Budget';
    guidanceKey =
      'One full contract exceeds your risk ceiling at this structural stop width. Step down from E-mini (NQ/ES) to Micro (MNQ/MES) or stand aside.';
  } else if (feeSharePct >= 10) {
    statusKey = 'High Commission Drag';
    guidanceKey =
      'Commissions take 10% or more of your stop budget—typical of ultra-tight scalping stops. Confirm net R:R after fees.';
  }

  return {
    dollarPerPoint: spec.perPoint,
    dollarPerTick: spec.perTick,
    stopTicks,
    maxRiskDollars: Number(maxRiskDollars.toFixed(2)),
    recommendedContracts,
    actualRiskDollars: Number(actualRiskDollars.toFixed(2)),
    feeSharePct: Number(feeSharePct.toFixed(1)),
    statusKey,
    guidanceKey,
  };
}
