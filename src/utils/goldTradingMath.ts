export type GoldProductType = 'xauusd-std' | 'xauusd-mini' | 'gc-futures' | 'mgc-futures';

export interface GoldRiskInput {
  accountEquity: number;
  riskPct: number;
  stopDollars: number;
  spreadDollars: number;
  product: GoldProductType;
}

export interface GoldRiskResult {
  dollarPerMovePerUnit: number;
  unitLabelKey: string;
  maxRiskDollars: number;
  effectiveStopDollars: number;
  recommendedUnits: number;
  actualRiskDollars: number;
  spreadSharePct: number;
  statusKey: string;
  guidanceKey: string;
}

const PRODUCT_META: Record<GoldProductType, { dollarPerMove: number; step: number; unitKey: string }> = {
  'xauusd-std': { dollarPerMove: 100, step: 0.01, unitKey: 'lots (100 oz/lot)' },
  'xauusd-mini': { dollarPerMove: 10, step: 0.1, unitKey: 'mini lots (10 oz)' },
  'gc-futures': { dollarPerMove: 100, step: 1, unitKey: 'GC contracts (100 oz)' },
  'mgc-futures': { dollarPerMove: 10, step: 1, unitKey: 'MGC contracts (10 oz)' },
};

export function evaluateGoldRisk(input: GoldRiskInput): GoldRiskResult {
  const equity = Math.max(200, Math.min(1_000_000, Number(input.accountEquity) || 5000));
  const riskPct = Math.max(0.25, Math.min(5, Number(input.riskPct) || 1));
  const stopDollars = Math.max(1, Math.min(80, Number(input.stopDollars) || 6));
  const spreadDollars = Math.max(0, Math.min(10, Number(input.spreadDollars) || 0.35));
  const meta = PRODUCT_META[input.product] || PRODUCT_META['xauusd-std'];

  const maxRiskDollars = (equity * riskPct) / 100;
  const effectiveStopDollars = stopDollars + spreadDollars;
  const rawUnits = maxRiskDollars / (effectiveStopDollars * meta.dollarPerMove);
  const roundedUnits = Math.max(0, Math.floor(rawUnits / meta.step) * meta.step);
  const actualRiskDollars = roundedUnits * effectiveStopDollars * meta.dollarPerMove;
  const spreadSharePct = (spreadDollars / effectiveStopDollars) * 100;

  let statusKey = 'Aligned Within Budget';
  let guidanceKey =
    'Selected contract size stays inside your risk ceiling after adding spread buffer. Record exact symbol increment and slippage separately.';

  if (roundedUnits === 0) {
    statusKey = 'Minimum Unit Exceeds Budget';
    guidanceKey =
      'Even 1 minimum contract or 0.01 lot exceeds your dollar risk budget at this stop width. Switch to MGC/micro sizing or stand aside.';
  } else if (spreadSharePct >= 15) {
    statusKey = 'High Spread Drag';
    guidanceKey =
      'Spread consumes 15% or more of your total stop distance—typical around 08:30 NY news or rollover. Wait for normal liquidity or widen structural invalidation.';
  }

  return {
    dollarPerMovePerUnit: meta.dollarPerMove,
    unitLabelKey: meta.unitKey,
    maxRiskDollars: Number(maxRiskDollars.toFixed(2)),
    effectiveStopDollars: Number(effectiveStopDollars.toFixed(2)),
    recommendedUnits: Number(roundedUnits.toFixed(2)),
    actualRiskDollars: Number(actualRiskDollars.toFixed(2)),
    spreadSharePct: Number(spreadSharePct.toFixed(1)),
    statusKey,
    guidanceKey,
  };
}
