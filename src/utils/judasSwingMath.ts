export type JudasSessionType = 'london' | 'ny-am' | 'lunch-off';

export interface JudasSwingInput {
  midnightOpen: number;
  asianHigh: number;
  asianLow: number;
  excursionPrice: number;
  mssReclaimed: boolean;
  session: JudasSessionType;
}

export interface JudasSwingAnalysis {
  valid: boolean;
  excursionTypeKey: string;
  classificationKey: string;
  targetNoteKey: string;
  riskNoteKey: string;
  asianWidth: number;
}

const round2 = (n: number) => Math.round(n * 100) / 100;

export function analyzeJudasSwing(input: JudasSwingInput): JudasSwingAnalysis {
  const { midnightOpen, asianHigh, asianLow, excursionPrice, mssReclaimed, session } = input;
  const valid =
    Number.isFinite(midnightOpen) &&
    Number.isFinite(asianHigh) &&
    Number.isFinite(asianLow) &&
    Number.isFinite(excursionPrice) &&
    asianHigh > asianLow;

  if (!valid) {
    return {
      valid: false,
      excursionTypeKey: 'Invalid Asian Range',
      classificationKey: 'Check Inputs: Asian High Must Exceed Asian Low',
      targetNoteKey: 'Lock completed 00:00 Midnight Open and Asian boundaries first.',
      riskNoteKey: 'Never evaluate a Judas excursion on inverted boundaries.',
      asianWidth: 0,
    };
  }

  const asianWidth = round2(asianHigh - asianLow);
  const sweptLow = excursionPrice < asianLow && excursionPrice < midnightOpen;
  const sweptHigh = excursionPrice > asianHigh && excursionPrice > midnightOpen;

  if (session === 'lunch-off') {
    return {
      valid: true,
      asianWidth,
      excursionTypeKey: 'Off-Window Excursion',
      classificationKey: 'Outside Authorized London/NY Judas Windows — Stand Aside',
      targetNoteKey: 'Lunch or dead-hour probes lack opening session stop-clearing energy.',
      riskNoteKey: 'Wait for London Open (02:00–05:00 ET) or NY AM (08:30–10:00 ET).',
    };
  }

  if (sweptLow && mssReclaimed) {
    return {
      valid: true,
      asianWidth,
      excursionTypeKey: 'Bullish Sell-Stop Sweep Below Asian Low & Midnight Open',
      classificationKey: 'Confirmed Bullish Judas Reversal Candidate',
      targetNoteKey: 'Reclaimed Midnight Open + MSS verified; inspect discount FVG targeting opposing Asian High.',
      riskNoteKey: 'Place structural invalidation strictly below the excursion low wick.',
    };
  }

  if (sweptHigh && mssReclaimed) {
    return {
      valid: true,
      asianWidth,
      excursionTypeKey: 'Bearish Buy-Stop Sweep Above Asian High & Midnight Open',
      classificationKey: 'Confirmed Bearish Judas Reversal Candidate',
      targetNoteKey: 'Cracked back below Midnight Open + MSS verified; inspect premium FVG targeting Asian Low.',
      riskNoteKey: 'Place structural invalidation strictly above the excursion high wick.',
    };
  }

  if (sweptLow || sweptHigh) {
    return {
      valid: true,
      asianWidth,
      excursionTypeKey: sweptLow ? 'Unconfirmed Downside Probe' : 'Unconfirmed Upside Probe',
      classificationKey: 'Potential Real Trend Breakout — Do Not Fade Blindly',
      targetNoteKey: 'Price broke Asian bounds without Midnight Open reclaim or MSS displacement.',
      riskNoteKey: 'Fading an unshifted breakout risks getting run over on a No-Return trend session.',
    };
  }

  return {
    valid: true,
    asianWidth,
    excursionTypeKey: 'Inside Asian Consolidation',
    classificationKey: 'No Liquidity Excursion Yet — Wait for Opening Raid',
    targetNoteKey: 'Price still oscillates inside pre-open Accumulation.',
    riskNoteKey: 'Avoid anticipating breaks inside tight overnight balance.',
  };
}
