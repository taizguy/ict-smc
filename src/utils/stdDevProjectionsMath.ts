export type ProjectionDirection = 'bullish' | 'bearish';

export interface StdDevLevelRow {
  ratio: number;
  label: string;
  price: number;
  role: string;
}

export interface StdDevCalculation {
  direction: ProjectionDirection;
  rangeWidth: number;
  validOrientation: boolean;
  midpoint: number;
  levels: StdDevLevelRow[];
  orientationWarning: string;
}

const STANDARD_RATIOS: Array<{ ratio: number; label: string; role: string }> = [
  { ratio: 1, label: '1.0 (Origin Sweep)', role: 'Manipulation origin extreme (invalidation boundary)' },
  { ratio: 0.5, label: '0.5 (Equilibrium)', role: 'Midpoint of the reference manipulation leg' },
  { ratio: 0, label: '0.0 (Projection Start)', role: 'Inner pivot where linear projection begins' },
  { ratio: -1, label: '-1.0 (Initial Symmetry)', role: '1x range symmetry / first scaling checkpoint' },
  { ratio: -1.5, label: '-1.5 (Intermediate)', role: 'Secondary measured checkpoint between -1 and -2' },
  { ratio: -2, label: '-2.0 (Core Zone Start)', role: 'Lower bound of the primary -2.0 to -2.5 reaction zone' },
  { ratio: -2.5, label: '-2.5 (Core Zone End)', role: 'Upper bound of the primary -2.0 to -2.5 reaction zone' },
  { ratio: -3, label: '-3.0 (Extended)', role: 'Extended expansion step if -2.5 fails to hold' },
  { ratio: -4, label: '-4.0 (Max Expansion)', role: 'Deep trend-day linear projection ceiling/floor' },
];

export function calculateStdDevLevels(
  direction: ProjectionDirection,
  p1Origin: number,
  p0Inner: number,
  decimals = 2,
): StdDevCalculation {
  const validOrientation =
    direction === 'bullish' ? p0Inner > p1Origin : p0Inner < p1Origin;
  const rangeWidth = Math.abs(p0Inner - p1Origin);
  const midpoint = (p0Inner + p1Origin) / 2;

  const levels = STANDARD_RATIOS.map((item) => {
    const rawPrice = p0Inner + item.ratio * (p1Origin - p0Inner);
    return {
      ratio: item.ratio,
      label: item.label,
      price: Number(rawPrice.toFixed(decimals)),
      role: item.role,
    };
  });

  const orientationWarning = validOrientation
    ? 'Anchor orientation verified: negative ratios project forward in the expansion direction.'
    : direction === 'bullish'
      ? 'Orientation inverted: for bullish projections, Fib 0 must sit ABOVE Fib 1 (origin sweep low).'
      : 'Orientation inverted: for bearish projections, Fib 0 must sit BELOW Fib 1 (origin sweep high).';

  return {
    direction,
    rangeWidth: Number(rangeWidth.toFixed(decimals)),
    validOrientation,
    midpoint: Number(midpoint.toFixed(decimals)),
    levels,
    orientationWarning,
  };
}

export const SYNTHETIC_MANIPULATION_LEG_NQ = {
  p1Origin: 20100.0,
  p0Inner: 20140.0,
  rangeWidth: 40.0,
};
