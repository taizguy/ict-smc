export type StopDirection = 'long' | 'short';

export interface StopPlacementInput {
  direction: StopDirection;
  entryPrice: number;
  structuralInvalidation: number;
  spreadTicks: number;
  atrBufferTicks: number;
  tickSize: number;
  targetPrice: number;
  riskDollars: number;
}

export interface StopPlacementResult {
  bufferedStopPrice: number;
  structuralDistanceTicks: number;
  totalStopTicks: number;
  rewardTicks: number;
  effectiveRR: number;
  dollarPerTickBudget: number;
  validityKey: string;
  guidanceKey: string;
}

const round2 = (n: number) => Math.round(n * 100) / 100;
const round4 = (n: number) => Math.round(n * 10000) / 10000;

export function calculateStopInvalidation(input: StopPlacementInput): StopPlacementResult {
  const tickSize = Math.max(0.0001, Number.isFinite(input.tickSize) ? input.tickSize : 0.0001);
  const entry = Number.isFinite(input.entryPrice) ? input.entryPrice : 1.085;
  const rawStruct = Number.isFinite(input.structuralInvalidation) ? input.structuralInvalidation : 1.0835;
  const target = Number.isFinite(input.targetPrice) ? input.targetPrice : 1.0895;
  const spreadTicks = Math.max(0, Number.isFinite(input.spreadTicks) ? input.spreadTicks : 1);
  const atrBufferTicks = Math.max(0, Number.isFinite(input.atrBufferTicks) ? input.atrBufferTicks : 2);
  const riskDollars = Math.max(10, Number.isFinite(input.riskDollars) ? input.riskDollars : 100);

  const bufferPrice = (spreadTicks + atrBufferTicks) * tickSize;
  const isLong = input.direction === 'long';

  const validStructure = isLong ? rawStruct < entry && target > entry : rawStruct > entry && target < entry;
  const bufferedStopPrice = round4(isLong ? rawStruct - bufferPrice : rawStruct + bufferPrice);

  const structuralDistanceTicks = Math.max(1, Math.round(Math.abs(entry - rawStruct) / tickSize));
  const totalStopTicks = Math.max(1, Math.round(Math.abs(entry - bufferedStopPrice) / tickSize));
  const rewardTicks = Math.max(0, Math.round(Math.abs(target - entry) / tickSize));
  const effectiveRR = totalStopTicks > 0 ? round2(rewardTicks / totalStopTicks) : 0;
  const dollarPerTickBudget = round2(riskDollars / totalStopTicks);

  const validityKey = !validStructure
    ? 'Invalid Geometry: Check Entry, Invalidation & Target Order'
    : effectiveRR >= 2
      ? 'Clean Structural Invalidation With >= 1:2.0 Effective R:R'
      : 'Tight Effective R:R — Verify Target Liquidity Distance Before Entry';

  const guidanceKey =
    spreadTicks === 0 && atrBufferTicks === 0
      ? 'Zero buffer leaves your stop exposed to normal bid/ask spread ticks right at the sweep extreme.'
      : 'Position size adjusts downward when adding a spread/ATR buffer so dollar risk remains locked at 1R.';

  return {
    bufferedStopPrice,
    structuralDistanceTicks,
    totalStopTicks,
    rewardTicks,
    effectiveRR,
    dollarPerTickBudget,
    validityKey,
    guidanceKey,
  };
}
