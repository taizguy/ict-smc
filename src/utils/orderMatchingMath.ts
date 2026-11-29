export interface MatchingAllocationResult {
  fifoA: number;
  fifoB: number;
  proRataA: number;
  proRataB: number;
  unfilledIncoming: number;
  netFeeA: number;
  netFeeB: number;
}

export function calculateMatchingAllocation(
  orderASize: number,
  orderBSize: number,
  incomingSize: number,
  makerFeePerLot: number = -0.2,
): MatchingAllocationResult {
  const a = Math.max(1, Math.round(orderASize));
  const b = Math.max(1, Math.round(orderBSize));
  const inc = Math.max(0, Math.round(incomingSize));
  const totalResting = a + b;
  const fillable = Math.min(inc, totalResting);

  // FIFO: A is ahead of B
  const fifoA = Math.min(a, fillable);
  const fifoB = Math.min(b, Math.max(0, fillable - fifoA));

  // Pro-Rata: proportional to resting size
  const rawA = Math.floor((fillable * a) / totalResting);
  const rawB = Math.floor((fillable * b) / totalResting);
  const remainder = fillable - (rawA + rawB);
  const proRataA = rawA + (a >= b ? remainder : 0);
  const proRataB = rawB + (a < b ? remainder : 0);

  return {
    fifoA,
    fifoB,
    proRataA,
    proRataB,
    unfilledIncoming: Math.max(0, inc - fillable),
    netFeeA: Number((fifoA * makerFeePerLot).toFixed(2)),
    netFeeB: Number((fifoB * makerFeePerLot).toFixed(2)),
  };
}
