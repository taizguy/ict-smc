export interface PremarketOctantResult {
  rangeWidth: number;
  octantStep: number;
  midpoint: number;
  q25: number;
  q75: number;
  octants: { pct: string; level: number }[];
  zoneLabel: string;
  cutoffNote: string;
}

export function evaluatePremarketRange(params: {
  high: number;
  low: number;
  probePrice: number;
  eventCutoff: 'standard-0900' | 'news-0830';
}): PremarketOctantResult {
  const { high, low, probePrice, eventCutoff } = params;
  const safeH = Math.max(high, low);
  const safeL = Math.min(high, low);
  const rangeWidth = Number((safeH - safeL).toFixed(2));
  const octantStep = Number((rangeWidth / 8).toFixed(2));
  const midpoint = Number((safeL + 0.5 * rangeWidth).toFixed(2));
  const q25 = Number((safeL + 0.25 * rangeWidth).toFixed(2));
  const q75 = Number((safeL + 0.75 * rangeWidth).toFixed(2));

  const octants = [1, 2, 3, 4, 5, 6, 7].map((idx) => ({
    pct: `${idx * 12.5}%`,
    level: Number((safeL + idx * octantStep).toFixed(2)),
  }));

  let zoneLabel = 'Equilibrium (Near 50%)';
  if (probePrice > safeH) zoneLabel = 'Above Pre-Market High (BSL Swept)';
  else if (probePrice < safeL) zoneLabel = 'Below Pre-Market Low (SSL Swept)';
  else if (probePrice >= q75) zoneLabel = 'Upper Premium Quarter (75%–100%)';
  else if (probePrice > midpoint) zoneLabel = 'Upper Equilibrium Quadrant (50%–75%)';
  else if (probePrice <= q25) zoneLabel = 'Lower Discount Quarter (0%–25%)';
  else if (probePrice < midpoint) zoneLabel = 'Lower Equilibrium Quadrant (25%–50%)';

  const cutoffNote =
    eventCutoff === 'news-0830'
      ? '08:30 ET event-day cutoff active: label this changed cutoff explicitly and keep its sample separate from standard 07:00–09:00 days.'
      : '09:00 ET standard cutoff: freeze L and H only after the 08:59 bar closes; a 09:00 bar belongs to the next interval.';

  return {
    rangeWidth,
    octantStep,
    midpoint,
    q25,
    q75,
    octants,
    zoneLabel,
    cutoffNote,
  };
}
