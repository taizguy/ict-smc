export type WeeklyNewsSchedule = 'early-week' | 'wed-fomc' | 'fri-nfp';

export interface WeeklyProfileInput {
  weeklyOpen: number;
  monWedHigh: number;
  monWedLow: number;
  currentPrice: number;
  newsSchedule: WeeklyNewsSchedule;
}

export interface WeeklyProfileAnalysis {
  valid: boolean;
  rangeSpan: number;
  midpoint: number;
  upperQuarter: number;
  lowerQuarter: number;
  rangePercent: number;
  openGapVsRangePct: number;
  zoneLabel: string;
  activeArchetype: string;
  keyCheck: string;
}

const round2 = (n: number) => Math.round(n * 100) / 100;

export function analyzeWeeklyProfile(input: WeeklyProfileInput): WeeklyProfileAnalysis {
  const { weeklyOpen, monWedHigh, monWedLow, currentPrice, newsSchedule } = input;
  const valid =
    Number.isFinite(weeklyOpen) &&
    Number.isFinite(monWedHigh) &&
    Number.isFinite(monWedLow) &&
    Number.isFinite(currentPrice) &&
    monWedHigh > monWedLow;

  if (!valid) {
    return {
      valid: false,
      rangeSpan: 0,
      midpoint: 0,
      upperQuarter: 0,
      lowerQuarter: 0,
      rangePercent: 50,
      openGapVsRangePct: 0,
      zoneLabel: 'Check inputs: High must exceed Low',
      activeArchetype: 'Invalid range definition',
      keyCheck: 'Record the exact Sunday/Monday Open, High, Low, and timezone before testing any profile.',
    };
  }

  const span = round2(monWedHigh - monWedLow);
  const midpoint = round2(monWedLow + span * 0.5);
  const upperQuarter = round2(monWedLow + span * 0.75);
  const lowerQuarter = round2(monWedLow + span * 0.25);
  const rangePercent = round2(((currentPrice - monWedLow) / span) * 100);
  const openGapVsRangePct = round2(((weeklyOpen - monWedLow) / span) * 100);

  let zoneLabel = 'Mid-range equilibrium (near 50%)';
  if (currentPrice > monWedHigh) {
    zoneLabel = 'Expansion above developing high';
  } else if (currentPrice < monWedLow) {
    zoneLabel = 'Expansion below developing low';
  } else if (currentPrice >= upperQuarter) {
    zoneLabel = 'Upper quartile premium (75%–100%)';
  } else if (currentPrice <= lowerQuarter) {
    zoneLabel = 'Lower quartile discount (0%–25%)';
  }

  let activeArchetype = 'Early-Week Expansion / Consolidation Hypothesis';
  let keyCheck =
    'Compare whether Tuesday already swept Monday and whether Thursday breaks or rejects the developing Mon–Wed boundary.';

  if (newsSchedule === 'wed-fomc') {
    activeArchetype = 'Midweek Catalyst Window (Wednesday Pivot Hypothesis)';
    keyCheck =
      'Wait for Wednesday afternoon release settlement before assuming Mon–Tue direction will reverse or continue.';
  } else if (newsSchedule === 'fri-nfp') {
    activeArchetype = 'Friday Macro Expansion (Compression into Friday NFP)';
    keyCheck =
      'Mon–Thu often stays balanced inside prior extremes; avoid treating early tight chop as a failed trend.';
  } else if (currentPrice > monWedHigh || currentPrice < monWedLow) {
    activeArchetype = 'Active Range Break (Expansion or Failed-Breakout Test)';
    keyCheck =
      'Verify body closes outside the Mon–Wed boundary rather than assuming every early breakout snaps back.';
  }

  return {
    valid: true,
    rangeSpan: span,
    midpoint,
    upperQuarter,
    lowerQuarter,
    rangePercent,
    openGapVsRangePct,
    zoneLabel,
    activeArchetype,
    keyCheck,
  };
}
