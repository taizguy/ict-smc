export type SmtRelationship = 'direct' | 'inverse';
export type SmtCompareSide = 'highs' | 'lows';
export type SmtStatus = 'bearish-smt' | 'bullish-smt' | 'confirmed' | 'neutral' | 'erased';

export interface SmtEvaluation {
  status: SmtStatus;
  aBrokeAnchor: boolean;
  bBrokeAnchor: boolean;
  aDelta: number;
  bDelta: number;
  label: string;
  summary: string;
  caveat: string;
}

export function evaluateSmtComparison(params: {
  relationship: SmtRelationship;
  side: SmtCompareSide;
  aAnchor: number;
  aCurrent: number;
  bAnchor: number;
  bCurrent: number;
  bLaterCatchup?: number | null;
}): SmtEvaluation {
  const { relationship, side, aAnchor, aCurrent, bAnchor, bCurrent, bLaterCatchup } = params;
  const aDelta = Number((aCurrent - aAnchor).toFixed(4));
  const bDelta = Number((bCurrent - bAnchor).toFixed(4));

  if (relationship === 'direct') {
    const aBroke = side === 'highs' ? aCurrent > aAnchor : aCurrent < aAnchor;
    const bBroke = side === 'highs' ? bCurrent > bAnchor : bCurrent < bAnchor;
    const bCaughtUp =
      bLaterCatchup !== null &&
      bLaterCatchup !== undefined &&
      !Number.isNaN(bLaterCatchup) &&
      (side === 'highs' ? bLaterCatchup > bAnchor : bLaterCatchup < bAnchor);

    if (aBroke && bBroke) {
      return {
        status: 'confirmed',
        aBrokeAnchor: true,
        bBrokeAnchor: true,
        aDelta,
        bDelta,
        label: 'Synchronized Confirmation (No SMT)',
        summary: 'Both related series exceeded their respective anchor extremes inside the interval.',
        caveat: 'No non-confirmation is present when both instruments confirm.',
      };
    }

    if (aBroke !== bBroke) {
      if (bCaughtUp && aBroke) {
        return {
          status: 'erased',
          aBrokeAnchor: true,
          bBrokeAnchor: false,
          aDelta,
          bDelta,
          label: 'Initial Snapshot Erased by Catch-Up',
          summary: 'A non-confirmation existed at the first snapshot, but the lagging series later broke its anchor inside the same open window.',
          caveat: 'Retain both timestamps in your journal; do not back-date a continuous divergence.',
        };
      }
      if (side === 'highs') {
        return {
          status: 'bearish-smt',
          aBrokeAnchor: aBroke,
          bBrokeAnchor: bBroke,
          aDelta,
          bDelta,
          label: 'High-Based Non-Confirmation (Bearish SMT)',
          summary: 'One series printed a higher high above its anchor while the correlated partner printed a lower or equal high.',
          caveat: 'High-based SMT requires displacement, MSS, and feed alignment; it does not predict an automatic drop.',
        };
      }
      return {
        status: 'bullish-smt',
        aBrokeAnchor: aBroke,
        bBrokeAnchor: bBroke,
        aDelta,
        bDelta,
        label: 'Low-Based Non-Confirmation (Bullish SMT)',
        summary: 'One series swept below its anchor low while the correlated partner held a higher low.',
        caveat: 'Low-based SMT does not identify which market to buy or confirm intent without structural confirmation.',
      };
    }

    return {
      status: 'neutral',
      aBrokeAnchor: false,
      bBrokeAnchor: false,
      aDelta,
      bDelta,
      label: 'Neither Anchor Swept (Pending)',
      summary: 'Neither instrument broke its preselected anchor high or low during this window.',
      caveat: 'Wait until at least one preselected extreme is tested before evaluating SMT.',
    };
  }

  // Inverse correlation: comparing A's high against B's low (or A's low against B's high)
  const aBroke = side === 'highs' ? aCurrent > aAnchor : aCurrent < aAnchor;
  const bBrokeInverse = side === 'highs' ? bCurrent < bAnchor : bCurrent > bAnchor;

  if (aBroke && bBrokeInverse) {
    return {
      status: 'confirmed',
      aBrokeAnchor: true,
      bBrokeAnchor: true,
      aDelta,
      bDelta,
      label: 'Inverse Pair Confirmed (No SMT)',
      summary: 'Primary series broke its extreme while the inverse series broke its opposite extreme as expected.',
      caveat: 'Inverse movements matched; no structural divergence appeared.',
    };
  }

  if (aBroke !== bBrokeInverse) {
    return {
      status: side === 'highs' ? 'bearish-smt' : 'bullish-smt',
      aBrokeAnchor: aBroke,
      bBrokeAnchor: bBrokeInverse,
      aDelta,
      bDelta,
      label: side === 'highs' ? 'Inverse Bearish SMT (High vs. Opposite Low)' : 'Inverse Bullish SMT (Low vs. Opposite High)',
      summary: 'The inverse anchor pairing disagreed at the extreme. Confirm that both timestamps and session boundaries match.',
      caveat: 'Inverse correlations (such as DXY vs. EUR/USD) are conditional and can break during macro releases.',
    };
  }

  return {
    status: 'neutral',
    aBrokeAnchor: false,
    bBrokeAnchor: false,
    aDelta,
    bDelta,
    label: 'Neither Inverse Anchor Swept',
    summary: 'Neither the primary extreme nor the inverse opposite extreme was exceeded.',
    caveat: 'State your inverse anchor pairing before the candle closes.',
  };
}

export const SYNTHETIC_NQ_ES_BEARISH = [
  { label: '1', nq: [100.0, 100.4, 99.6, 100.1], es: [200.0, 200.5, 199.7, 200.2] },
  { label: '2', nq: [100.1, 100.0, 98.8, 99.1], es: [200.2, 200.1, 198.9, 199.2] },
  { label: '3', nq: [99.1, 102.0, 99.0, 101.6], es: [199.2, 199.0, 198.7, 198.9] },
  { label: '4', nq: [101.6, 101.7, 99.2, 99.4], es: [198.9, 199.0, 197.4, 197.6] },
];
