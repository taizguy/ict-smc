export interface FeedComparisonMetrics {
  basisOffset: number;
  effectiveCfdAsk: number;
  effectiveCfdBid: number;
  spreadPctOfStop: number;
}

export function calculateFeedMetrics(
  futuresPrice: number,
  cashCfdMid: number,
  cfdSpreadPoints: number,
  stopDistancePoints: number,
): FeedComparisonMetrics {
  const basisOffset = Number((futuresPrice - cashCfdMid).toFixed(2));
  const halfSpread = Math.max(0, cfdSpreadPoints) / 2;
  const effectiveCfdAsk = Number((cashCfdMid + halfSpread).toFixed(2));
  const effectiveCfdBid = Number((cashCfdMid - halfSpread).toFixed(2));
  const spreadPctOfStop = Number(((Math.max(0, cfdSpreadPoints) / Math.max(0.1, stopDistancePoints)) * 100).toFixed(1));
  return { basisOffset, effectiveCfdAsk, effectiveCfdBid, spreadPctOfStop };
}
