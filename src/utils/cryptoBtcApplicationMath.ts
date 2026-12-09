export interface BtcRiskInput {
  accountEquity: number;
  riskPct: number;
  entryPrice: number;
  stopPrice: number;
  roundTripFeePct: number;
}

export interface BtcRiskResult {
  stopDollars: number;
  stopPct: number;
  maxRiskDollars: number;
  btcQuantity: number;
  notionalDollars: number;
  effectiveLeverage: number;
  estimatedFeeDollars: number;
  feeShareOfRiskPct: number;
  statusKey: string;
  guidanceKey: string;
}

export function evaluateBtcRisk(input: BtcRiskInput): BtcRiskResult {
  const equity = Math.max(100, Math.min(5_000_000, Number(input.accountEquity) || 10000));
  const riskPct = Math.max(0.25, Math.min(5, Number(input.riskPct) || 1));
  const entry = Math.max(1000, Math.min(500_000, Number(input.entryPrice) || 91000));
  const rawStop = Math.max(500, Math.min(500_000, Number(input.stopPrice) || 89500));
  const stopDollars = Math.max(100, Math.abs(entry - rawStop));
  const feePct = Math.max(0, Math.min(0.5, Number(input.roundTripFeePct) || 0.1));

  const stopPct = (stopDollars / entry) * 100;
  const maxRiskDollars = (equity * riskPct) / 100;
  const feePerBtc = entry * (feePct / 100);
  const btcQuantity = maxRiskDollars / (stopDollars + feePerBtc);
  const notionalDollars = btcQuantity * entry;
  const effectiveLeverage = notionalDollars / equity;
  const estimatedFeeDollars = notionalDollars * (feePct / 100);
  const feeShareOfRiskPct = maxRiskDollars > 0 ? (estimatedFeeDollars / maxRiskDollars) * 100 : 0;

  let statusKey = 'Controlled Dollar Risk';
  let guidanceKey =
    'BTC quantity is anchored to your dollar risk ceiling after taker fees. Use one consistent spot feed for structure and monitor 8-hour perp funding.';

  if (stopPct < 0.4) {
    statusKey = 'Noise-Sensitive Tight Stop';
    guidanceKey =
      'A stop tighter than 0.4% on Bitcoin frequently gets clipped by normal perpetual liquidation wicks. Confirm structural swing placement.';
  } else if (effectiveLeverage > 5) {
    statusKey = 'High Notional Leverage';
    guidanceKey =
      'Effective account leverage exceeds 5x due to a tight stop distance—watch liquidation thresholds and exchange slippage on fast cascades.';
  } else if (feeShareOfRiskPct >= 12) {
    statusKey = 'High Taker Fee Drag';
    guidanceKey =
      'Taker fees consume 12% or more of your risk budget. Prefer maker limit orders or avoid cramped sub-0.8% stops.';
  }

  return {
    stopDollars: Number(stopDollars.toFixed(2)),
    stopPct: Number(stopPct.toFixed(2)),
    maxRiskDollars: Number(maxRiskDollars.toFixed(2)),
    btcQuantity: Number(btcQuantity.toFixed(4)),
    notionalDollars: Number(notionalDollars.toFixed(2)),
    effectiveLeverage: Number(effectiveLeverage.toFixed(2)),
    estimatedFeeDollars: Number(estimatedFeeDollars.toFixed(2)),
    feeShareOfRiskPct: Number(feeShareOfRiskPct.toFixed(1)),
    statusKey,
    guidanceKey,
  };
}
