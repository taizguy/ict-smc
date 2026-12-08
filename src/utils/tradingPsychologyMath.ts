export interface PsychologyDragInput {
  tradesPerMonth: number;
  baseExpectancyR: number;
  impulseTrades: number;
  earlyCutLossR: number;
  revengeTrades: number;
}

export interface PsychologyDragResult {
  cleanNetR: number;
  actualNetR: number;
  emotionalLeakR: number;
  leakPctOfEdge: number;
  postureKey: string;
  warningKey: string;
}

const round2 = (n: number) => Math.round(n * 100) / 100;

export function calculatePsychologyDrag(input: PsychologyDragInput): PsychologyDragResult {
  const trades = Math.max(10, Math.min(200, Math.round(Number.isFinite(input.tradesPerMonth) ? input.tradesPerMonth : 30)));
  const baseR = Math.max(-0.5, Math.min(1.5, Number.isFinite(input.baseExpectancyR) ? input.baseExpectancyR : 0.3));
  const impulse = Math.max(0, Math.min(20, Math.round(Number.isFinite(input.impulseTrades) ? input.impulseTrades : 4)));
  const earlyCut = Math.max(0, Math.min(10, Number.isFinite(input.earlyCutLossR) ? input.earlyCutLossR : 1.5));
  const revenge = Math.max(0, Math.min(10, Math.round(Number.isFinite(input.revengeTrades) ? input.revengeTrades : 2)));

  const cleanNetR = round2(trades * baseR);
  // Synthetic model: each FOMO/impulse entry averages -0.65R net after slippage/poor R:R; each revenge trade averages -1.8R oversizing cost.
  const emotionalLeakR = round2(impulse * 0.65 + earlyCut + revenge * 1.8);
  const actualNetR = round2(cleanNetR - emotionalLeakR);
  const leakPctOfEdge = cleanNetR > 0 ? round2((emotionalLeakR / cleanNetR) * 100) : 100;

  const postureKey =
    emotionalLeakR === 0
      ? 'Zero Emotional Leakage — Pure Rule-Compliant Sample'
      : actualNetR > 0 && leakPctOfEdge <= 35
        ? 'Manageable Friction — Tighten Pre-Entry Cooldowns'
        : actualNetR > 0
          ? 'Severe Edge Erosion — Most Plan Expectancy Lost to Impulse'
          : 'Negative Net Expectancy — Emotional Leaks Erase Positive Edge';

  const warningKey =
    revenge > 0
      ? 'Even one oversized revenge trade (-1.8R average impact) can wipe out six disciplined setups. Lock the platform immediately after hitting your daily stop cap.'
      : impulse > 0 || earlyCut > 0
        ? 'Cutting valid winners early out of fear and chasing late FOMO entries quietly flips positive expectancy toward breakeven or negative.'
        : 'Maintain pre-committed bracket orders and a mandatory 30-minute post-loss reset to keep execution aligned with your written model.';

  return {
    cleanNetR,
    actualNetR,
    emotionalLeakR,
    leakPctOfEdge,
    postureKey,
    warningKey,
  };
}
