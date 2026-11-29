export type SickSisterBranch = 'catch-up-long' | 'double-purge' | 'decoupling-failure';

export interface SickSisterCandle {
  index: number;
  time: string;
  open: number;
  high: number;
  low: number;
  close: number;
  role: 'range' | 'leader-lead' | 'sweep' | 'discount' | 'displacement' | 'outcome';
}

export interface TrioMarketSnapshot {
  symbol: 'YM' | 'ES' | 'NQ';
  name: string;
  highsCleared: number;
  totalHighs: number;
  discountPct: number;
  role: 'leader' | 'mid' | 'sick-sister';
}

export interface SickSisterRiskInput {
  accountSize: number;
  riskPct: number;
  entry: number;
  stop: number;
  target: number;
  slippagePoints: number;
  pointValue: number;
}

export interface SickSisterRiskResult {
  grossRiskPts: number;
  grossRewardPts: number;
  netRiskPts: number;
  netRewardPts: number;
  grossR: number;
  netR: number;
  breakEvenGrossPct: number;
  breakEvenNetPct: number;
  dollarRiskBudget: number;
  contracts: number;
  actualDollarRisk: number;
  actualDollarReward: number;
}

const r2 = (n: number) => Math.round(n * 100) / 100;

export function computeSickSisterRisk(input: SickSisterRiskInput): SickSisterRiskResult {
  const grossRiskPts = Math.max(0.25, Math.abs(input.entry - input.stop));
  const grossRewardPts = Math.max(0, Math.abs(input.target - input.entry));
  const slip = Math.max(0, input.slippagePoints);
  const netRiskPts = grossRiskPts + slip;
  const netRewardPts = Math.max(0, grossRewardPts - slip);

  const grossR = grossRiskPts > 0 ? grossRewardPts / grossRiskPts : 0;
  const netR = netRiskPts > 0 ? netRewardPts / netRiskPts : 0;

  const breakEvenGrossPct = grossR > 0 ? (1 / (1 + grossR)) * 100 : 100;
  const breakEvenNetPct = netR > 0 ? (1 / (1 + netR)) * 100 : 100;

  const dollarRiskBudget = Math.max(0, input.accountSize * (input.riskPct / 100));
  const perContractRisk = netRiskPts * Math.max(0.1, input.pointValue);
  const contracts = perContractRisk > 0 ? Math.max(0, Math.floor(dollarRiskBudget / perContractRisk)) : 0;

  const actualDollarRisk = contracts * perContractRisk;
  const actualDollarReward = contracts * netRewardPts * Math.max(0.1, input.pointValue);

  return {
    grossRiskPts: r2(grossRiskPts),
    grossRewardPts: r2(grossRewardPts),
    netRiskPts: r2(netRiskPts),
    netRewardPts: r2(netRewardPts),
    grossR: r2(grossR),
    netR: r2(netR),
    breakEvenGrossPct: r2(breakEvenGrossPct),
    breakEvenNetPct: r2(breakEvenNetPct),
    dollarRiskBudget: r2(dollarRiskBudget),
    contracts,
    actualDollarRisk: r2(actualDollarRisk),
    actualDollarReward: r2(actualDollarReward),
  };
}

export function classifyRangeSweep(
  rangeHigh: number,
  rangeLow: number,
  highExcursion: number,
  lowExcursion: number,
): 'inside-range' | 'single-bsl' | 'single-ssl' | 'double-purge' {
  const brokeHigh = highExcursion > rangeHigh;
  const brokeLow = lowExcursion < rangeLow;
  if (brokeHigh && brokeLow) return 'double-purge';
  if (brokeHigh) return 'single-bsl';
  if (brokeLow) return 'single-ssl';
  return 'inside-range';
}

export const SICK_SISTER_SCENE_CANDLES: Record<SickSisterBranch, SickSisterCandle[]> = {
  'catch-up-long': [
    { index: 0, time: '09:30', open: 103.5, high: 109.5, low: 102.8, close: 108.5, role: 'range' },
    { index: 1, time: '09:35', open: 108.5, high: 109.8, low: 104.2, close: 105.0, role: 'range' },
    { index: 2, time: '09:40', open: 105.0, high: 107.6, low: 103.5, close: 106.8, role: 'leader-lead' },
    { index: 3, time: '09:45', open: 106.8, high: 108.2, low: 104.8, close: 105.4, role: 'leader-lead' },
    { index: 4, time: '09:50', open: 105.4, high: 105.8, low: 102.4, close: 102.8, role: 'discount' },
    { index: 5, time: '09:55', open: 102.8, high: 103.2, low: 100.8, close: 102.0, role: 'discount' },
    { index: 6, time: '10:00', open: 102.0, high: 106.8, low: 101.6, close: 106.4, role: 'displacement' },
    { index: 7, time: '10:05', open: 106.4, high: 109.2, low: 105.8, close: 108.8, role: 'displacement' },
    { index: 8, time: '10:10', open: 108.8, high: 111.4, low: 108.4, close: 110.9, role: 'outcome' },
    { index: 9, time: '10:15', open: 110.9, high: 112.8, low: 110.2, close: 112.0, role: 'outcome' },
  ],
  'double-purge': [
    { index: 0, time: '09:30', open: 102.5, high: 109.6, low: 101.2, close: 108.4, role: 'range' },
    { index: 1, time: '09:35', open: 108.4, high: 109.8, low: 102.0, close: 103.2, role: 'range' },
    { index: 2, time: '09:40', open: 103.2, high: 112.6, low: 103.0, close: 109.0, role: 'sweep' },
    { index: 3, time: '09:45', open: 109.0, high: 109.4, low: 102.2, close: 102.8, role: 'sweep' },
    { index: 4, time: '09:50', open: 102.8, high: 103.4, low: 97.4, close: 100.6, role: 'sweep' },
    { index: 5, time: '09:55', open: 100.6, high: 106.2, low: 100.2, close: 105.6, role: 'displacement' },
    { index: 6, time: '10:00', open: 105.6, high: 106.0, low: 102.0, close: 103.4, role: 'discount' },
    { index: 7, time: '10:05', open: 103.4, high: 108.6, low: 103.1, close: 108.2, role: 'displacement' },
    { index: 8, time: '10:10', open: 108.2, high: 111.0, low: 107.6, close: 110.4, role: 'outcome' },
    { index: 9, time: '10:15', open: 110.4, high: 111.8, low: 109.4, close: 111.2, role: 'outcome' },
  ],
  'decoupling-failure': [
    { index: 0, time: '09:30', open: 103.5, high: 109.5, low: 102.8, close: 108.5, role: 'range' },
    { index: 1, time: '09:35', open: 108.5, high: 109.8, low: 104.2, close: 105.0, role: 'range' },
    { index: 2, time: '09:40', open: 105.0, high: 107.6, low: 103.5, close: 106.8, role: 'leader-lead' },
    { index: 3, time: '09:45', open: 106.8, high: 108.2, low: 104.8, close: 105.4, role: 'leader-lead' },
    { index: 4, time: '09:50', open: 105.4, high: 105.8, low: 102.4, close: 102.8, role: 'discount' },
    { index: 5, time: '09:55', open: 102.8, high: 103.2, low: 100.8, close: 102.0, role: 'discount' },
    { index: 6, time: '10:00', open: 102.0, high: 103.4, low: 99.6, close: 100.1, role: 'displacement' },
    { index: 7, time: '10:05', open: 100.1, high: 100.6, low: 97.6, close: 98.0, role: 'outcome' },
    { index: 8, time: '10:10', open: 98.0, high: 98.8, low: 95.8, close: 96.4, role: 'outcome' },
    { index: 9, time: '10:15', open: 96.4, high: 97.2, low: 94.8, close: 95.4, role: 'outcome' },
  ],
};

export function getSickSisterSceneCandles(branch: SickSisterBranch): SickSisterCandle[] {
  return SICK_SISTER_SCENE_CANDLES[branch];
}
