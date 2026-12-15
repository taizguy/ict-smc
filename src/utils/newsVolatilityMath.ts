export interface NewsVolatilityInput {
  contract: 'NQ' | 'MNQ' | 'ES' | 'MES';
  contracts: number;
  plannedStopPoints: number;
  slippagePoints: number;
}

export interface NewsVolatilityResult {
  pointValue: number;
  totalAdversePoints: number;
  realisedR: number;
  plannedRiskUsd: number;
  realisedRiskUsd: number;
  ticksTotal: number;
}

const MULTIPLIERS: Record<NewsVolatilityInput['contract'], number> = {
  NQ: 20,
  MNQ: 2,
  ES: 50,
  MES: 5,
};

export function evaluateNewsVolatility(input: NewsVolatilityInput): NewsVolatilityResult {
  const pointValue = MULTIPLIERS[input.contract];
  const qty = Math.max(1, Math.round(input.contracts));
  const planned = Math.max(0.25, input.plannedStopPoints);
  const slip = Math.max(0, input.slippagePoints);
  const totalAdversePoints = planned + slip;
  const realisedR = -(totalAdversePoints / planned);
  return {
    pointValue,
    totalAdversePoints,
    realisedR,
    plannedRiskUsd: planned * pointValue * qty,
    realisedRiskUsd: totalAdversePoints * pointValue * qty,
    ticksTotal: Math.round(totalAdversePoints / 0.25),
  };
}
