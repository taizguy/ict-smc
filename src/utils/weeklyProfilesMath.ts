export type WedActionMode = 'accept-below-high' | 'hold-above-high' | 'inside-balance';

export interface WeeklyProfilesInput {
  priorHigh: number;
  priorLow: number;
  weeklyOpen: number;
  tueExt: number;
  currentPrice: number;
  wedAction: WedActionMode;
}

export interface WeeklyProfilesAnalysis {
  valid: boolean;
  priorMidpoint: number;
  openPct: number | null;
  openPositionKey: string;
  activeScenario: string;
  invalidationLevel: number;
  conflictWarning: string;
  nextRefMode: 'none' | 'reversal' | 'midpoint' | 'ext-up' | 'ext-down';
  nextRefValues: number[];
}

const round2 = (n: number) => Math.round(n * 100) / 100;

export function analyzeWeeklyProfilesScenario(input: WeeklyProfilesInput): WeeklyProfilesAnalysis {
  const { priorHigh, priorLow, weeklyOpen, tueExt, currentPrice, wedAction } = input;
  const valid =
    Number.isFinite(priorHigh) &&
    Number.isFinite(priorLow) &&
    Number.isFinite(weeklyOpen) &&
    Number.isFinite(tueExt) &&
    Number.isFinite(currentPrice) &&
    priorHigh > priorLow;

  if (!valid) {
    return {
      valid: false,
      priorMidpoint: 0,
      openPct: null,
      openPositionKey: 'Check prior range inputs (High must exceed Low)',
      activeScenario: 'Invalid range definition',
      invalidationLevel: 0,
      conflictWarning: 'Ensure Prior Week High > Prior Week Low before evaluating weekly scenarios.',
      nextRefMode: 'none',
      nextRefValues: [],
    };
  }

  const priorMidpoint = round2(priorLow + (priorHigh - priorLow) * 0.5);
  const openPct = round2(((weeklyOpen - priorLow) / (priorHigh - priorLow)) * 100);
  const openPositionKey =
    weeklyOpen >= priorHigh
      ? 'Opened above prior week high (ATH / gap-up discovery)'
      : weeklyOpen <= priorLow
        ? 'Opened below prior week low (gap-down discovery)'
        : weeklyOpen >= priorMidpoint
          ? 'Opened in prior upper half'
          : 'Opened in prior lower half';

  let activeScenario = 'Consolidation / Two-Sided Range (Watch Thu Breakout vs. Seek & Destroy)';
  let invalidationLevel = round2(tueExt);
  let conflictWarning =
    'A weekly target does not cancel opposing intraday bounces; enforce independent daily stops.';
  let nextRefMode: WeeklyProfilesAnalysis['nextRefMode'] = 'midpoint';
  let nextRefValues: number[] = [priorMidpoint];

  if (wedAction === 'accept-below-high' && tueExt > priorHigh && currentPrice < priorHigh) {
    activeScenario = 'Midweek Reversal Thesis (Sweep Above Prior High + Wed Acceptance Inside)';
    invalidationLevel = round2(tueExt);
    nextRefMode = 'reversal';
    nextRefValues = [round2(weeklyOpen), priorMidpoint, priorLow];
    if (currentPrice > weeklyOpen) {
      conflictWarning =
        'Price sits below prior high but still above Weekly Open; intraday pullbacks up remain possible.';
    } else {
      conflictWarning =
        'Reversal thesis active; watch for Thursday consolidation or Friday continuation limits.';
    }
  } else if (wedAction === 'hold-above-high' && currentPrice >= priorHigh) {
    activeScenario = 'Bullish Continuation / Price Discovery (Wed Holds Above Prior High)';
    invalidationLevel = round2(priorHigh);
    nextRefMode = 'ext-up';
    nextRefValues = [round2(priorHigh + (priorHigh - priorLow) * 0.25)];
    conflictWarning =
      'Do not call Tuesday the weekly high while Wednesday holds above prior high; bearish reversal thesis cancelled.';
  } else if (currentPrice < priorLow) {
    activeScenario = 'Bearish Expansion Below Prior Low (Watch Acceptance vs. Snapback)';
    invalidationLevel = round2(priorLow);
    nextRefMode = 'ext-down';
    nextRefValues = [round2(priorLow - (priorHigh - priorLow) * 0.25)];
    conflictWarning =
      'Verify body close below prior low before assuming multi-day breakdown; TGIF bounce requires completed leg first.';
  }

  return {
    valid: true,
    priorMidpoint,
    openPct: weeklyOpen > priorLow && weeklyOpen < priorHigh ? openPct : null,
    openPositionKey,
    activeScenario,
    invalidationLevel,
    conflictWarning,
    nextRefMode,
    nextRefValues,
  };
}
