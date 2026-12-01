export interface IpdaWindowMetrics {
  high20: number;
  low20: number;
  eq20: number;
  pct20: number;
  zone20: 'Premium' | 'Discount' | 'Equilibrium';
  high40: number;
  low40: number;
  eq40: number;
  pct40: number;
  zone40: 'Premium' | 'Discount' | 'Equilibrium';
  high60: number;
  low60: number;
  eq60: number;
  pct60: number;
  zone60: 'Premium' | 'Discount' | 'Equilibrium';
  allocatedCapital: number;
  cashRisk: number;
  trueAccountRiskPct: number;
  sleeveNote: string;
}

function classifyWindow(low: number, high: number, price: number) {
  const lo = Math.min(low, high);
  const hi = Math.max(low, high);
  const span = Math.max(0.0001, hi - lo);
  const eq = (lo + hi) / 2;
  const pct = ((price - lo) / span) * 100;
  const zone: 'Premium' | 'Discount' | 'Equilibrium' =
    pct > 52 ? 'Premium' : pct < 48 ? 'Discount' : 'Equilibrium';
  return { high: hi, low: lo, eq, pct, zone };
}

/**
 * Computes nested 20-, 40-, and 60-trading-day IPDA equilibrium levels
 * alongside Month 5 sleeve-vs-whole-account capital risk arithmetic.
 */
export function calculateIpdaMetrics(params: {
  high20: number;
  low20: number;
  high40: number;
  low40: number;
  high60: number;
  low60: number;
  currentPrice: number;
  accountEquity: number;
  allocatedSleevePct: number;
  riskOnSleevePct: number;
}): IpdaWindowMetrics {
  const w20 = classifyWindow(params.low20, params.high20, params.currentPrice);
  const w40 = classifyWindow(params.low40, params.high40, params.currentPrice);
  const w60 = classifyWindow(params.low60, params.high60, params.currentPrice);

  const equity = Math.max(0, params.accountEquity);
  const sleevePct = Math.max(0, Math.min(100, params.allocatedSleevePct));
  const riskSleevePct = Math.max(0, Math.min(100, params.riskOnSleevePct));

  const allocatedCapital = equity * (sleevePct / 100);
  const cashRisk = allocatedCapital * (riskSleevePct / 100);
  const trueAccountRiskPct = equity > 0 ? (cashRisk / equity) * 100 : 0;

  const sleeveNote =
    sleevePct < 100
      ? `${riskSleevePct.toFixed(1)}% of a ${sleevePct.toFixed(0)}% allocated sleeve equals ${trueAccountRiskPct.toFixed(2)}% of total account equity ($${cashRisk.toFixed(2)}).`
      : `With 100% of equity as the denominator, sleeve risk equals total account risk (${trueAccountRiskPct.toFixed(2)}%).`;

  return {
    high20: w20.high,
    low20: w20.low,
    eq20: w20.eq,
    pct20: w20.pct,
    zone20: w20.zone,
    high40: w40.high,
    low40: w40.low,
    eq40: w40.eq,
    pct40: w40.pct,
    zone40: w40.zone,
    high60: w60.high,
    low60: w60.low,
    eq60: w60.eq,
    pct60: w60.pct,
    zone60: w60.zone,
    allocatedCapital,
    cashRisk,
    trueAccountRiskPct,
    sleeveNote,
  };
}
