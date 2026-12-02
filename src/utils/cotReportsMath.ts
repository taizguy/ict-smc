export type PriceDirection = 'rising' | 'falling' | 'flat';
export type OiDirection = 'rising' | 'falling';

export interface CotAnalysisResult {
  commNet: number;
  nonCommNet: number;
  spreadGap: number;
  commSkewLabel: string;
  oiFact: string;
  oiCommonInterpretation: string;
  evidenceCaveat: string;
}

export function analyzeCotSnapshot(params: {
  commLong: number;
  commShort: number;
  nonCommLong: number;
  nonCommShort: number;
  priceDirection: PriceDirection;
  oiDirection: OiDirection;
}): CotAnalysisResult {
  const { commLong, commShort, nonCommLong, nonCommShort, priceDirection, oiDirection } = params;
  const commNet = Math.round(commLong - commShort);
  const nonCommNet = Math.round(nonCommLong - nonCommShort);
  const spreadGap = commNet - nonCommNet;

  let commSkewLabel = 'Balanced Commercial Positioning';
  if (commNet > 15000) commSkewLabel = 'Net-Long Commercial Skew';
  else if (commNet < -15000) commSkewLabel = 'Net-Short Commercial Skew';

  const oiFact =
    oiDirection === 'rising'
      ? 'Measured Fact: Total outstanding contracts increased (each added contract has both a long holder and a short holder).'
      : 'Measured Fact: Total outstanding contracts decreased (existing longs and shorts closed or offset positions).';

  let oiCommonInterpretation = 'Consolidation / neutral contract turnover.';
  if (priceDirection === 'rising' && oiDirection === 'rising') {
    oiCommonInterpretation = 'Traditional reading: rising price with rising OI is often paired with new participation during an advance.';
  } else if (priceDirection === 'rising' && oiDirection === 'falling') {
    oiCommonInterpretation = 'Traditional reading: rising price with falling OI is frequently studied as short covering / position liquidation.';
  } else if (priceDirection === 'falling' && oiDirection === 'rising') {
    oiCommonInterpretation = 'Traditional reading: falling price with rising OI is often paired with expanding bearish positioning.';
  } else if (priceDirection === 'falling' && oiDirection === 'falling') {
    oiCommonInterpretation = 'Traditional reading: falling price with falling OI is frequently studied as long liquidation.';
  }

  return {
    commNet,
    nonCommNet,
    spreadGap,
    commSkewLabel,
    oiFact,
    oiCommonInterpretation,
    evidenceCaveat:
      'Remember the Tuesday-to-Friday 15:30 ET publication lag and contract-roll effects: COT & OI measure aggregate futures positioning, not spot-FX order books or immediate entry timing.',
  };
}
