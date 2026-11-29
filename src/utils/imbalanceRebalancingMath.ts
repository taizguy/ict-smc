export interface ImbalanceMetrics {
  gapLow: number;
  gapHigh: number;
  gapWidth: number;
  q25: number;
  ce50: number;
  q75: number;
  penetrationPct: number;
  penetrationZone: 'untested' | 'shallow' | 'ce-zone' | 'deep' | 'invalidated';
  bprLow: number | null;
  bprHigh: number | null;
  bprWidth: number;
  bprMidpoint: number | null;
}

function roundTo(val: number, decimals: number): number {
  const factor = 10 ** decimals;
  return Math.round(val * factor) / factor;
}

/**
 * Computes Fair Value Gap levels, Consequent Encroachment (50% CE),
 * test-price penetration percentage, and Balanced Price Range (BPR) overlap.
 */
export function calculateImbalanceMetrics(
  rawLow: number,
  rawHigh: number,
  direction: 'bisi' | 'sibi',
  testPrice: number,
  oppRawLow?: number,
  oppRawHigh?: number,
  decimals = 2,
): ImbalanceMetrics {
  const gapLow = Math.min(rawLow, rawHigh);
  const gapHigh = Math.max(rawLow, rawHigh);
  const gapWidth = Math.max(0, gapHigh - gapLow);

  const q25 = gapLow + gapWidth * 0.25;
  const ce50 = gapLow + gapWidth * 0.5;
  const q75 = gapLow + gapWidth * 0.75;

  // For a bullish BISI, price enters from the top (gapHigh) down toward gapLow.
  // For a bearish SIBI, price enters from the bottom (gapLow) up toward gapHigh.
  let rawPct = 0;
  if (gapWidth > 0) {
    rawPct =
      direction === 'bisi'
        ? ((gapHigh - testPrice) / gapWidth) * 100
        : ((testPrice - gapLow) / gapWidth) * 100;
  }

  let penetrationZone: ImbalanceMetrics['penetrationZone'] = 'untested';
  if (rawPct <= 0) penetrationZone = 'untested';
  else if (rawPct < 45) penetrationZone = 'shallow';
  else if (rawPct <= 55) penetrationZone = 'ce-zone';
  else if (rawPct <= 100) penetrationZone = 'deep';
  else penetrationZone = 'invalidated';

  let bprLow: number | null = null;
  let bprHigh: number | null = null;
  let bprWidth = 0;
  let bprMidpoint: number | null = null;

  if (
    typeof oppRawLow === 'number' &&
    typeof oppRawHigh === 'number' &&
    Number.isFinite(oppRawLow) &&
    Number.isFinite(oppRawHigh)
  ) {
    const oppLow = Math.min(oppRawLow, oppRawHigh);
    const oppHigh = Math.max(oppRawLow, oppRawHigh);
    const overlapLow = Math.max(gapLow, oppLow);
    const overlapHigh = Math.min(gapHigh, oppHigh);
    if (overlapHigh > overlapLow) {
      bprLow = roundTo(overlapLow, decimals);
      bprHigh = roundTo(overlapHigh, decimals);
      bprWidth = roundTo(overlapHigh - overlapLow, decimals);
      bprMidpoint = roundTo((overlapLow + overlapHigh) / 2, decimals);
    }
  }

  return {
    gapLow: roundTo(gapLow, decimals),
    gapHigh: roundTo(gapHigh, decimals),
    gapWidth: roundTo(gapWidth, decimals),
    q25: roundTo(q25, decimals),
    ce50: roundTo(ce50, decimals),
    q75: roundTo(q75, decimals),
    penetrationPct: roundTo(Math.max(0, rawPct), 1),
    penetrationZone,
    bprLow,
    bprHigh,
    bprWidth,
    bprMidpoint,
  };
}
