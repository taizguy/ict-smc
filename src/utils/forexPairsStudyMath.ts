export type ForexPair = 'EURUSD' | 'GBPUSD';

export interface ForexRiskInput {
  pair: ForexPair;
  accountEquity: number;
  riskPct: number;
  stopPips: number;
  spreadAndCommPips: number;
}

export interface ForexRiskResult {
  pipValuePerStdLot: number;
  maxRiskDollars: number;
  effectiveStopPips: number;
  recommendedLots: number;
  recommendedMicroLots: number;
  actualRiskDollars: number;
  spreadDragPct: number;
  statusKey: string;
  guidanceKey: string;
}

export function evaluateForexRisk(input: ForexRiskInput): ForexRiskResult {
  const equity = Math.max(100, Math.min(2_000_000, Number(input.accountEquity) || 5000));
  const riskPct = Math.max(0.25, Math.min(5, Number(input.riskPct) || 1));
  const stopPips = Math.max(2, Math.min(150, Number(input.stopPips) || 12));
  const spreadPips = Math.max(0, Math.min(10, Number(input.spreadAndCommPips) || 1));

  const pipValuePerStdLot = 10;
  const maxRiskDollars = (equity * riskPct) / 100;
  const effectiveStopPips = stopPips + spreadPips;
  const rawLots = maxRiskDollars / (effectiveStopPips * pipValuePerStdLot);
  const recommendedLots = Math.max(0, Math.floor(rawLots * 100) / 100);
  const recommendedMicroLots = Math.round(recommendedLots * 100);
  const actualRiskDollars = recommendedLots * effectiveStopPips * pipValuePerStdLot;
  const spreadDragPct = (spreadPips / effectiveStopPips) * 100;

  let statusKey = 'Clean Pip Sizing';
  let guidanceKey =
    'Lot size fits inside your risk allowance with spread included. Check DXY context, EUR/GBP filter, and 17:00 NY rollover before placing orders.';

  if (recommendedLots < 0.01) {
    statusKey = 'Micro Lot Exceeds Budget';
    guidanceKey =
      'Even 0.01 micro lot ($0.10/pip) exceeds your dollar risk budget at this stop width. Increase equity or wait for a tighter structural swing.';
  } else if (spreadDragPct >= 15) {
    statusKey = 'Heavy Spread Drag';
    guidanceKey =
      'Spread and commission consume 15% or more of your total stop distance—avoid ultra-tight scalps during off-hours or 17:00 NY rollover.';
  } else if (input.pair === 'GBPUSD' && stopPips < 10) {
    statusKey = 'Tight Cable Stop Warning';
    guidanceKey =
      'GBP/USD frequently prints deeper sweep wicks than EUR/USD; verify your <10 pip stop sits beyond a genuine structural swing.';
  }

  return {
    pipValuePerStdLot,
    maxRiskDollars: Number(maxRiskDollars.toFixed(2)),
    effectiveStopPips: Number(effectiveStopPips.toFixed(1)),
    recommendedLots: Number(recommendedLots.toFixed(2)),
    recommendedMicroLots,
    actualRiskDollars: Number(actualRiskDollars.toFixed(2)),
    spreadDragPct: Number(spreadDragPct.toFixed(1)),
    statusKey,
    guidanceKey,
  };
}
