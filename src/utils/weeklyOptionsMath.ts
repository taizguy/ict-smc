export interface WeeklyOptionsInput {
  shortStrike: number;
  longStrike: number;
  netCredit: number;
  settlementPrice: number;
  multiplier: number;
}

export interface WeeklyOptionsResult {
  spreadWidth: number;
  maxGainUsd: number;
  maxLossUsd: number;
  spreadBreakEven: number;
  spreadPayoffUsd: number;
  uncoveredPayoffUsd: number;
}

export function evaluateWeeklyOptions(input: WeeklyOptionsInput): WeeklyOptionsResult {
  const mult = Math.max(1, input.multiplier);
  const width = Math.max(1, input.longStrike - input.shortStrike);
  const credit = Math.max(0.05, input.netCredit);
  const shortIntrinsic = Math.max(0, input.settlementPrice - input.shortStrike);
  const longIntrinsic = Math.max(0, input.settlementPrice - input.longStrike);
  const spreadPayoffPts = credit - (shortIntrinsic - longIntrinsic);
  const uncoveredPayoffPts = credit - shortIntrinsic;
  return {
    spreadWidth: width,
    maxGainUsd: credit * mult,
    maxLossUsd: Math.max(0, (width - credit) * mult),
    spreadBreakEven: input.shortStrike + credit,
    spreadPayoffUsd: spreadPayoffPts * mult,
    uncoveredPayoffUsd: uncoveredPayoffPts * mult,
  };
}
