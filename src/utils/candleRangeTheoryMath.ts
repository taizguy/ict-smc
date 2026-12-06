export interface CrtInput {
  c1High: number;
  c1Low: number;
  c2High: number;
  c2Low: number;
  c2Close: number;
  currentPrice: number;
}

export interface CrtAnalysis {
  valid: boolean;
  midpoint: number;
  span: number;
  rangePct: number;
  branchKey: string;
  objectiveKey: string;
  cautionKey: string;
}

const round2 = (n: number) => Math.round(n * 100) / 100;

export function analyzeCrtSetup(input: CrtInput): CrtAnalysis {
  const { c1High, c1Low, c2High, c2Low, c2Close, currentPrice } = input;
  const valid =
    Number.isFinite(c1High) &&
    Number.isFinite(c1Low) &&
    Number.isFinite(c2High) &&
    Number.isFinite(c2Low) &&
    Number.isFinite(c2Close) &&
    Number.isFinite(currentPrice) &&
    c1High > c1Low &&
    c2High >= c2Low;

  if (!valid) {
    return {
      valid: false,
      midpoint: 0,
      span: 0,
      rangePct: 50,
      branchKey: 'Check inputs: C1 High must exceed C1 Low',
      objectiveKey: 'Verify candle extremes before evaluating CRT location.',
      cautionKey: 'Always lock completed C1 boundaries prior to testing Candle 2 outcomes.',
    };
  }

  const span = round2(c1High - c1Low);
  const midpoint = round2(c1Low + span * 0.5);
  const rangePct = round2(((currentPrice - c1Low) / span) * 100);

  const sweptLow = c2Low < c1Low;
  const sweptHigh = c2High > c1High;

  if (c2Close < c1Low) {
    return {
      valid: true,
      midpoint,
      span,
      rangePct,
      branchKey: 'Outside Close Below C1 Low (Bearish Continuation)',
      objectiveKey: 'C2 closed outside the lower bound—do not force a bullish inside-range mean reversion.',
      cautionKey: 'Retain outside-close breakouts as non-sweep days in your sample denominator.',
    };
  }

  if (c2Close > c1High) {
    return {
      valid: true,
      midpoint,
      span,
      rangePct,
      branchKey: 'Outside Close Above C1 High (Bullish Continuation)',
      objectiveKey: 'C2 accepted above C1 High—calling this a bearish trap contradicts close evidence.',
      cautionKey: 'Wait for separate trend continuation criteria rather than fading an expanding bar.',
    };
  }

  if (sweptLow && !sweptHigh) {
    return {
      valid: true,
      midpoint,
      span,
      rangePct,
      branchKey: 'Low-Sweep & Inside-Close CRT (Bullish Candidate)',
      objectiveKey: `Midpoint checkpoint ${midpoint}; hypothetical opposing bound ${c1High} if LTF MSS confirms.`,
      cautionKey: 'Set stop beyond C2 low wick; opposing boundary is conditional, not compulsory.',
    };
  }

  if (sweptHigh && !sweptLow) {
    return {
      valid: true,
      midpoint,
      span,
      rangePct,
      branchKey: 'High-Sweep & Inside-Close CRT (Bearish Candidate)',
      objectiveKey: `Midpoint checkpoint ${midpoint}; hypothetical opposing bound ${c1Low} if LTF MSS confirms.`,
      cautionKey: 'Set stop beyond C2 high wick; define expiry if Candle 3 consolidates.',
    };
  }

  if (sweptHigh && sweptLow) {
    return {
      valid: true,
      midpoint,
      span,
      rangePct,
      branchKey: 'Two-Sided Outside Bar Inside Close (Dual Purge)',
      objectiveKey: 'Both C1 High and C1 Low swept in one bar—verify intrabar sequence on lower timeframes before acting.',
      cautionKey: 'Higher-timeframe wicks conceal which side swept first; avoid guessing without LTF logs.',
    };
  }

  return {
    valid: true,
    midpoint,
    span,
    rangePct,
    branchKey: 'Inside Bar Compression (No Boundary Swept Yet)',
    objectiveKey: 'C2 stayed completely inside C1 range—wait for a clean boundary test or stand aside.',
    cautionKey: 'Equilibrium sits at 50% midpoint; avoid forcing signals inside compressed middle-range noise.',
  };
}
