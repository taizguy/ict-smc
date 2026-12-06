export type DailyBiasFilter = 'bullish' | 'bearish';

export interface DailyProfilesInput {
  midnightOpen: number;
  ny0830Open: number;
  sessionHigh: number;
  sessionLow: number;
  currentPrice: number;
  plannedBias: DailyBiasFilter;
}

export interface DailyProfilesAnalysis {
  valid: boolean;
  rangePct: number;
  midpoint: number;
  midDiff: number;
  nyDiff: number;
  vsMidnight: string;
  vs0830: string;
  filterStatus: string;
  guidance: string;
}

const round2 = (n: number) => Math.round(n * 100) / 100;

export function analyzeDailyPo3(input: DailyProfilesInput): DailyProfilesAnalysis {
  const { midnightOpen, ny0830Open, sessionHigh, sessionLow, currentPrice, plannedBias } = input;
  const valid =
    Number.isFinite(midnightOpen) &&
    Number.isFinite(ny0830Open) &&
    Number.isFinite(sessionHigh) &&
    Number.isFinite(sessionLow) &&
    Number.isFinite(currentPrice) &&
    sessionHigh > sessionLow;

  if (!valid) {
    return {
      valid: false,
      rangePct: 50,
      midpoint: 0,
      midDiff: 0,
      nyDiff: 0,
      vsMidnight: '—',
      vs0830: '—',
      filterStatus: 'Check inputs: Session High must exceed Session Low',
      guidance: 'Record 00:00 ET Midnight Open, 08:30 ET Open, and developing range boundaries first.',
    };
  }

  const span = sessionHigh - sessionLow;
  const midpoint = round2(sessionLow + span * 0.5);
  const rangePct = round2(((currentPrice - sessionLow) / span) * 100);
  const midDiff = round2(currentPrice - midnightOpen);
  const nyDiff = round2(currentPrice - ny0830Open);

  const vsMidnight =
    midDiff === 0
      ? 'At 00:00 Midnight Open (0.00)'
      : midDiff > 0
        ? `+${midDiff} above 00:00 Open`
        : `${midDiff} below 00:00 Open`;

  const vs0830 =
    nyDiff === 0
      ? 'At 08:30 ET Open (0.00)'
      : nyDiff > 0
        ? `+${nyDiff} above 08:30 Open`
        : `${nyDiff} below 08:30 Open`;

  let filterStatus = 'Stand Aside / No-Return Alert';
  let guidance =
    'Price is on the wrong side of your Midnight Open filter. Wait for a retest or accept a missed trend without chasing.';

  if (plannedBias === 'bullish') {
    if (currentPrice <= midnightOpen && currentPrice <= ny0830Open) {
      filterStatus = 'Passes Both 00:00 & 08:30 Bullish Filters (Below Opens)';
      guidance =
        'Price trades below both opening anchors—check for London/NY liquidity sweep and MSS displacement rather than buying blindly.';
    } else if (currentPrice <= midnightOpen) {
      filterStatus = 'Passes 00:00 Midnight Filter Only (Above 08:30 Open)';
      guidance =
        'Below Midnight Open but above 08:30 Open; verify which opening filter your documented playbook requires.';
    } else {
      filterStatus = 'Above 00:00 Midnight Open — Potential No-Return Expansion';
      guidance =
        'Bullish day running above 00:00 Open: do not force a buy above the open if your model strictly requires a discount dip below midnight.';
    }
  } else {
    if (currentPrice >= midnightOpen && currentPrice >= ny0830Open) {
      filterStatus = 'Passes Both 00:00 & 08:30 Bearish Filters (Above Opens)';
      guidance =
        'Price trades above both opening anchors—look for Judas sweep rejection and displacement before committing short.';
    } else if (currentPrice >= midnightOpen) {
      filterStatus = 'Passes 00:00 Midnight Filter Only (Below 08:30 Open)';
      guidance =
        'Above Midnight Open yet below 08:30 Open; apply the exact opening rule defined before the session began.';
    } else {
      filterStatus = 'Below 00:00 Midnight Open — Potential No-Return Selloff';
      guidance =
        'Bearish move already beneath 00:00 Open: avoid chasing lower or silently dropping your open filter mid-session.';
    }
  }

  return {
    valid: true,
    rangePct,
    midpoint,
    midDiff,
    nyDiff,
    vsMidnight,
    vs0830,
    filterStatus,
    guidance,
  };
}
