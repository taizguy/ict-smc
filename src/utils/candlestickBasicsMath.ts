export interface CandleAnatomyResult {
  range: number;
  body: number;
  upperWick: number;
  lowerWick: number;
  bodyPct: number;
  upperWickPct: number;
  lowerWickPct: number;
  bias: 'Bullish' | 'Bearish' | 'Doji';
}

export function analyzeCandleAnatomy(open: number, high: number, low: number, close: number): CandleAnatomyResult {
  const hi = Math.max(high, open, close, low);
  const lo = Math.min(low, open, close, high);
  const range = Math.max(0.0001, hi - lo);
  const body = Math.abs(close - open);
  const upperWick = Math.max(0, hi - Math.max(open, close));
  const lowerWick = Math.max(0, Math.min(open, close) - lo);
  return {
    range: Number(range.toFixed(4)),
    body: Number(body.toFixed(4)),
    upperWick: Number(upperWick.toFixed(4)),
    lowerWick: Number(lowerWick.toFixed(4)),
    bodyPct: Math.round((body / range) * 100),
    upperWickPct: Math.round((upperWick / range) * 100),
    lowerWickPct: Math.round((lowerWick / range) * 100),
    bias: close > open ? 'Bullish' : close < open ? 'Bearish' : 'Doji',
  };
}
