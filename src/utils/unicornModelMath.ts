export interface UnicornInput {
  breakerLow: number;
  breakerHigh: number;
  fvgLow: number;
  fvgHigh: number;
  stopPrice: number;
  targetPrice: number;
}

export interface UnicornAnalysis {
  validZones: boolean;
  hasOverlap: boolean;
  overlapLow: number;
  overlapHigh: number;
  overlapWidth: number;
  overlapCe: number;
  risk: number;
  reward: number;
  rr: number;
  statusKey: string;
  guidanceKey: string;
}

const round2 = (n: number) => Math.round(n * 100) / 100;

export function analyzeUnicornOverlap(input: UnicornInput): UnicornAnalysis {
  const { breakerLow, breakerHigh, fvgLow, fvgHigh, stopPrice, targetPrice } = input;
  const validZones =
    Number.isFinite(breakerLow) &&
    Number.isFinite(breakerHigh) &&
    Number.isFinite(fvgLow) &&
    Number.isFinite(fvgHigh) &&
    Number.isFinite(stopPrice) &&
    Number.isFinite(targetPrice) &&
    breakerHigh > breakerLow &&
    fvgHigh > fvgLow;

  if (!validZones) {
    return {
      validZones: false,
      hasOverlap: false,
      overlapLow: 0,
      overlapHigh: 0,
      overlapWidth: 0,
      overlapCe: 0,
      risk: 0,
      reward: 0,
      rr: 0,
      statusKey: 'Check Bounds: High Must Exceed Low on Both Zones',
      guidanceKey: 'Verify Breaker and Fair Value Gap upper/lower prices before computing overlap.',
    };
  }

  const overlapLow = round2(Math.max(breakerLow, fvgLow));
  const overlapHigh = round2(Math.min(breakerHigh, fvgHigh));
  const hasOverlap = overlapLow < overlapHigh;

  if (!hasOverlap) {
    return {
      validZones: true,
      hasOverlap: false,
      overlapLow: 0,
      overlapHigh: 0,
      overlapWidth: 0,
      overlapCe: 0,
      risk: 0,
      reward: 0,
      rr: 0,
      statusKey: 'Zero Intersection — Not a Unicorn Setup',
      guidanceKey:
        'Breaker and FVG sit in disjoint price ranges; evaluate each PD array separately or wait for aligned displacement.',
    };
  }

  const overlapWidth = round2(overlapHigh - overlapLow);
  const overlapCe = round2(overlapLow + overlapWidth * 0.5);
  const risk = round2(Math.abs(overlapCe - stopPrice));
  const reward = round2(Math.abs(targetPrice - overlapCe));
  const validRr = risk > 0 && ((targetPrice > overlapCe && stopPrice < overlapCe) || (targetPrice < overlapCe && stopPrice > overlapCe));
  const rr = validRr ? round2(reward / risk) : 0;

  return {
    validZones: true,
    hasOverlap: true,
    overlapLow,
    overlapHigh,
    overlapWidth,
    overlapCe,
    risk,
    reward,
    rr,
    statusKey: rr >= 2
      ? 'Valid Unicorn Intersection With >= 2.0R Geometry'
      : 'Valid Intersection — Check Tight Target / Wide Stop Payoff',
    guidanceKey:
      rr >= 2
        ? 'Check Killzone/Macro timing and HTF Draw on Liquidity before bidding inside the shared band.'
        : 'Ensure Target and Stop sit on opposing sides of Overlap 50% CE with >= 2.0R reward after spread.',
  };
}
