export interface WeeklyPrepAuditInput {
  watchlistCount: number;
  prepMinutes: number;
  checkedCalendar: boolean;
  mappedTwoSided: boolean;
}

export interface WeeklyPrepAuditResult {
  minutesPerInstrument: number;
  prepQualityScore: number;
  postureKey: string;
  warningKey: string;
}

const round1 = (n: number) => Math.round(n * 10) / 10;

export function auditWeeklyPrep(input: WeeklyPrepAuditInput): WeeklyPrepAuditResult {
  const instruments = Math.max(1, Math.min(20, Math.round(Number.isFinite(input.watchlistCount) ? input.watchlistCount : 3)));
  const minutes = Math.max(10, Math.min(240, Math.round(Number.isFinite(input.prepMinutes) ? input.prepMinutes : 45)));

  const minutesPerInstrument = round1(minutes / instruments);
  let score = 100;
  if (instruments > 4) score -= (instruments - 4) * 7;
  if (minutes < 25) score -= 15;
  if (!input.checkedCalendar) score -= 25;
  if (!input.mappedTwoSided) score -= 25;
  const prepQualityScore = Math.max(10, score);

  const postureKey =
    prepQualityScore >= 90
      ? 'Focused Sunday Readiness (2–4 Instruments, Two-Sided & Calendar Checked)'
      : prepQualityScore >= 65
        ? 'Partial Preparation — Tighten Watchlist or Add Missing Scenarios'
        : 'Unfocused Routine — High Clutter or Blind to Scheduled Event Risk';

  const warningKey =
    instruments > 4
      ? 'Watching more than 4 instruments scatters attention and spreads correlation risk; prune down to 2–4 top candidates.'
      : !input.checkedCalendar || !input.mappedTwoSided
        ? 'Every weekend markup requires both an economic calendar check (holidays/red-folder news) and two-sided If-Then invalidation paths.'
        : 'Save a timestamped Sunday snapshot of your context chart before Monday opens so mid-week updates stay auditable.';

  return {
    minutesPerInstrument,
    prepQualityScore,
    postureKey,
    warningKey,
  };
}
