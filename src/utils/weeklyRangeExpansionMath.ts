export interface WeeklyRangeInput {
  earlyWeekLow: number;
  earlyWeekHigh: number;
  entryPrice: number;
  stopPrice: number;
  targetPrice: number;
}

export interface WeeklyRangeResult {
  rangeWidth: number;
  midpoint: number;
  riskDistance: number;
  rewardDistance: number;
  rMultiple: number;
}

export function evaluateWeeklyRange(input: WeeklyRangeInput): WeeklyRangeResult {
  const rangeWidth = Math.max(0, input.earlyWeekHigh - input.earlyWeekLow);
  const midpoint = (input.earlyWeekLow + input.earlyWeekHigh) / 2;
  const riskDistance = Math.abs(input.entryPrice - input.stopPrice);
  const rewardDistance = Math.abs(input.targetPrice - input.entryPrice);
  const rMultiple = riskDistance > 0 ? rewardDistance / riskDistance : 0;
  return { rangeWidth, midpoint, riskDistance, rewardDistance, rMultiple };
}
