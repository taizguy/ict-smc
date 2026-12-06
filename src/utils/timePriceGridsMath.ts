export interface GridLevelRow {
  fraction: number;
  label: string;
  kind: 'boundary' | 'quadrant' | 'octant' | 'midpoint';
  price: number;
}

export interface TimePriceGridAnalysis {
  valid: boolean;
  width: number;
  levels: GridLevelRow[];
  pricePct: number;
  zoneLabel: string;
  bodyMidpoint: number;
  upperWickMidpoint: number;
  lowerWickMidpoint: number;
  fullMidpoint: number;
  nearestLevel: GridLevelRow | null;
}

const round2 = (n: number) => Math.round(n * 100) / 100;

export function analyzeTimePriceGrid(input: {
  low: number;
  high: number;
  open: number;
  close: number;
  currentPrice: number;
}): TimePriceGridAnalysis {
  const { low, high, open, close, currentPrice } = input;
  const valid =
    Number.isFinite(low) &&
    Number.isFinite(high) &&
    Number.isFinite(open) &&
    Number.isFinite(close) &&
    Number.isFinite(currentPrice) &&
    high > low;

  if (!valid) {
    return {
      valid: false,
      width: 0,
      levels: [],
      pricePct: 50,
      zoneLabel: 'Check inputs: High must exceed Low',
      bodyMidpoint: 0,
      upperWickMidpoint: 0,
      lowerWickMidpoint: 0,
      fullMidpoint: 0,
      nearestLevel: null,
    };
  }

  const width = round2(high - low);
  const defs: Array<{ fraction: number; label: string; kind: GridLevelRow['kind'] }> = [
    { fraction: 0.0, label: '0.0% Low', kind: 'boundary' },
    { fraction: 0.125, label: '12.5% Octant 1', kind: 'octant' },
    { fraction: 0.25, label: '25.0% Lower Quadrant', kind: 'quadrant' },
    { fraction: 0.375, label: '37.5% Octant 3', kind: 'octant' },
    { fraction: 0.5, label: '50.0% Equilibrium', kind: 'midpoint' },
    { fraction: 0.625, label: '62.5% Octant 5', kind: 'octant' },
    { fraction: 0.75, label: '75.0% Upper Quadrant', kind: 'quadrant' },
    { fraction: 0.875, label: '87.5% Octant 7', kind: 'octant' },
    { fraction: 1.0, label: '100.0% High', kind: 'boundary' },
  ];

  const levels: GridLevelRow[] = defs.map((d) => ({
    fraction: d.fraction,
    label: d.label,
    kind: d.kind,
    price: round2(low + d.fraction * width),
  }));

  const pricePct = round2(((currentPrice - low) / width) * 100);
  let zoneLabel = 'Mid-range Discount/Premium Transition';
  if (currentPrice > high) zoneLabel = 'Above Range High (External Premium)';
  else if (currentPrice < low) zoneLabel = 'Below Range Low (External Discount)';
  else if (pricePct >= 75) zoneLabel = 'Upper Quarter (75%–100% Premium)';
  else if (pricePct >= 50) zoneLabel = 'Upper-Mid Quadrant (50%–75% Premium)';
  else if (pricePct >= 25) zoneLabel = 'Lower-Mid Quadrant (25%–50% Discount)';
  else zoneLabel = 'Lower Quarter (0%–25% Discount)';

  const bodyTop = Math.min(high, Math.max(open, close));
  const bodyBot = Math.max(low, Math.min(open, close));

  const bodyMidpoint = round2((bodyTop + bodyBot) / 2);
  const upperWickMidpoint = round2((bodyTop + high) / 2);
  const lowerWickMidpoint = round2((low + bodyBot) / 2);
  const fullMidpoint = round2((low + high) / 2);

  let nearestLevel = levels[0];
  for (const lv of levels) {
    if (Math.abs(lv.price - currentPrice) < Math.abs(nearestLevel.price - currentPrice)) {
      nearestLevel = lv;
    }
  }

  return {
    valid: true,
    width,
    levels,
    pricePct,
    zoneLabel,
    bodyMidpoint,
    upperWickMidpoint,
    lowerWickMidpoint,
    fullMidpoint,
    nearestLevel,
  };
}
