export type SmallAccountVehicle = 'fx-micro' | 'mes-futures' | 'mnq-futures' | 'fractional-shares';

export interface SmallAccountInput {
  balance: number;
  riskPercent: number;
  stopDistance: number;
  vehicle: SmallAccountVehicle;
  consecutiveLosses: number;
}

export interface SmallAccountResult {
  plannedRiskDollars: number;
  minimumUnitRiskDollars: number;
  minimumUnitActualPct: number;
  fitsBudget: boolean;
  stepDownRiskPct: number;
  verdictKey: string;
  stepDownNoteKey: string;
}

const round2 = (n: number) => Math.round(n * 100) / 100;

export function analyzeSmallAccountFloor(input: SmallAccountInput): SmallAccountResult {
  const balance = Math.max(100, Number.isFinite(input.balance) ? input.balance : 1000);
  const riskPercent = Math.min(10, Math.max(0.25, Number.isFinite(input.riskPercent) ? input.riskPercent : 1));
  const stopDistance = Math.max(1, Number.isFinite(input.stopDistance) ? input.stopDistance : 20);
  const consecutiveLosses = Math.min(10, Math.max(0, Number.isFinite(input.consecutiveLosses) ? input.consecutiveLosses : 0));

  const plannedRiskDollars = round2((balance * riskPercent) / 100);

  let minimumUnitRiskDollars = 0;
  if (input.vehicle === 'fx-micro') {
    // 0.01 lot ≈ $0.10/pip
    minimumUnitRiskDollars = round2(stopDistance * 0.1);
  } else if (input.vehicle === 'mes-futures') {
    // 1 MES = $5/point
    minimumUnitRiskDollars = round2(stopDistance * 5);
  } else if (input.vehicle === 'mnq-futures') {
    // 1 MNQ = $2/point
    minimumUnitRiskDollars = round2(stopDistance * 2);
  } else {
    // Fractional shares can scale down to ~$1 risk increments
    minimumUnitRiskDollars = round2(Math.min(plannedRiskDollars, 1));
  }

  const minimumUnitActualPct = round2((minimumUnitRiskDollars / balance) * 100);
  const fitsBudget = minimumUnitRiskDollars <= plannedRiskDollars;

  const stepDownRiskPct =
    consecutiveLosses >= 5 ? round2(riskPercent * 0.25) : consecutiveLosses >= 3 ? round2(riskPercent * 0.5) : riskPercent;

  const verdictKey = fitsBudget
    ? 'Minimum Increment Fits Inside Planned Risk Budget'
    : 'Minimum Increment Exceeds Risk Budget — Stand Aside or Use Smaller Vehicle';

  const stepDownNoteKey =
    consecutiveLosses >= 5
      ? 'Five or more consecutive losses: drop to 0.25x risk or pause in paper/replay mode until review completes.'
      : consecutiveLosses >= 3
        ? 'Three-loss sequence reached: halve planned risk budget rather than increasing size to force recovery.'
        : 'Keep flat or fractional planned sizing consistent across normal execution without leverage spikes.';

  return {
    plannedRiskDollars,
    minimumUnitRiskDollars,
    minimumUnitActualPct,
    fitsBudget,
    stepDownRiskPct,
    verdictKey,
    stepDownNoteKey,
  };
}
