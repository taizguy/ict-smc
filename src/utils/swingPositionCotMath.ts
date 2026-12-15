export interface SwingCotInput {
  accountEquityUsd: number;
  riskPct: number;
  stopDistancePips: number;
  pipValuePerLotUsd: number;
  cotCommercialLongs: number;
  cotCommercialShorts: number;
}

export interface SwingCotResult {
  riskBudgetUsd: number;
  positionLots: number;
  cotNetContracts: number;
  cotBiasLabel: 'Net Long' | 'Net Short' | 'Neutral';
}

export function evaluateSwingCot(input: SwingCotInput): SwingCotResult {
  const riskBudgetUsd = (input.accountEquityUsd * Math.max(0.1, input.riskPct)) / 100;
  const lossPerLot = Math.max(0.01, input.stopDistancePips * input.pipValuePerLotUsd);
  const positionLots = riskBudgetUsd / lossPerLot;
  const cotNetContracts = input.cotCommercialLongs - input.cotCommercialShorts;
  const cotBiasLabel = cotNetContracts > 0 ? 'Net Long' : cotNetContracts < 0 ? 'Net Short' : 'Neutral';
  return { riskBudgetUsd, positionLots, cotNetContracts, cotBiasLabel };
}
