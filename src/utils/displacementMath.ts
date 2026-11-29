export interface DisplacementMetrics {
  totalRange: number;
  bodySize: number;
  bodyPct: number;
  wickPct: number;
  expansionMultiple: number;
  direction: 'Bullish' | 'Bearish' | 'Doji';
  classification: 'Strong Displacement' | 'Moderate Expansion' | 'Wicky / Weak Drift';
}

export function analyzeDisplacementCandle(
  open: number,
  high: number,
  low: number,
  close: number,
  priorAvgRange: number,
): DisplacementMetrics {
  const safeHigh = Math.max(high, open, close, low);
  const safeLow = Math.min(low, open, close, high);
  const totalRange = Math.max(0.0001, safeHigh - safeLow);
  const bodySize = Math.abs(close - open);
  const bodyPct = Math.round((bodySize / totalRange) * 100);
  const wickPct = Math.max(0, 100 - bodyPct);
  const expansionMultiple = Number((totalRange / Math.max(0.0001, priorAvgRange)).toFixed(2));
  const direction = close > open ? 'Bullish' : close < open ? 'Bearish' : 'Doji';

  let classification: DisplacementMetrics['classification'] = 'Wicky / Weak Drift';
  if (bodyPct >= 65 && expansionMultiple >= 1.4) {
    classification = 'Strong Displacement';
  } else if (bodyPct >= 50 && expansionMultiple >= 1.0) {
    classification = 'Moderate Expansion';
  }

  return {
    totalRange: Number(totalRange.toFixed(4)),
    bodySize: Number(bodySize.toFixed(4)),
    bodyPct,
    wickPct,
    expansionMultiple,
    direction,
    classification,
  };
}
