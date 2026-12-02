export interface AlchemyLevel {
  ratio: number;
  label: string;
  exactPrice: number;
  displayQuarterTick: number;
  note: string;
}

export interface AlchemyGapSummary {
  priorClose0: number;
  rthOpen1: number;
  gapWidth: number;
  gapCe: number;
  wrongStartAtOpenMinus8: number;
  levels: AlchemyLevel[];
  nearLowA: number;
  nearLowB: number;
  eventHorizon: number;
  deepLow: number;
}

function roundToQuarterTick(val: number): number {
  return Math.round(val * 4) / 4;
}

export function calculateMarketAlchemyLevels(
  priorClose0 = 29510.0,
  rthOpen1 = 29476.25,
  nearLowA = 29692.25,
  nearLowB = 29664.5,
  deepLow = 29595.5,
): AlchemyGapSummary {
  const gapWidth = Number((priorClose0 - rthOpen1).toFixed(4));
  const gapCe = Number(((priorClose0 + rthOpen1) / 2).toFixed(4));
  const ratios: Array<{ ratio: number; label: string; note: string }> = [
    { ratio: 1, label: '1.0 (09:30 Open)', note: 'Lower gap boundary (current session RTH open)' },
    { ratio: 0.5, label: '0.5 (Gap CE)', note: 'Midpoint of the RTH opening gap' },
    { ratio: 0, label: '0.0 (16:14 Prior Close)', note: 'Upper gap boundary (anchor zero)' },
    { ratio: -6.5, label: '-6.5', note: 'Early morning level; pre-11:30 hits fall outside lunch study' },
    { ratio: -7, label: '-7.0', note: 'Matches 29,476.25 + 8 × gap if zero is wrongly placed at open' },
    { ratio: -7.5, label: '-7.5', note: 'First active lunch-window arithmetic checkpoint' },
    { ratio: -8, label: '-8.0', note: 'Primary lunch projection (29,780.00 in 14 May NQ study)' },
  ];

  const levels: AlchemyLevel[] = ratios.map((r) => {
    const exactPrice = Number((priorClose0 - r.ratio * gapWidth).toFixed(3));
    return {
      ratio: r.ratio,
      label: r.label,
      exactPrice,
      displayQuarterTick: roundToQuarterTick(exactPrice),
      note: r.note,
    };
  });

  const wrongStartAtOpenMinus8 = Number((rthOpen1 + 8 * gapWidth).toFixed(2));
  const eventHorizon = Number(((nearLowA + nearLowB) / 2).toFixed(3));

  return {
    priorClose0,
    rthOpen1,
    gapWidth,
    gapCe,
    wrongStartAtOpenMinus8,
    levels,
    nearLowA,
    nearLowB,
    eventHorizon,
    deepLow,
  };
}
