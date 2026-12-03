export interface OpeningGapCalcResult {
  lowEdge: number;
  highEdge: number;
  gapSize: number;
  q25: number;
  ce50: number;
  q75: number;
  orientation: string;
  traversalStatus: string;
  note: string;
}

export function evaluateOpeningGap(params: {
  priorClose: number;
  newOpen: number;
  retraceExtreme: number;
}): OpeningGapCalcResult {
  const { priorClose, newOpen, retraceExtreme } = params;
  const lowEdge = Number(Math.min(priorClose, newOpen).toFixed(2));
  const highEdge = Number(Math.max(priorClose, newOpen).toFixed(2));
  const gapSize = Number((highEdge - lowEdge).toFixed(2));
  const q25 = Number((lowEdge + 0.25 * gapSize).toFixed(2));
  const ce50 = Number((lowEdge + 0.5 * gapSize).toFixed(2));
  const q75 = Number((lowEdge + 0.75 * gapSize).toFixed(2));

  let orientation = 'Flat / Zero Gap';
  if (newOpen < priorClose) {
    orientation = 'Discount Opening Gap (Opens Below Prior Close)';
  } else if (newOpen > priorClose) {
    orientation = 'Premium Opening Gap (Opens Above Prior Close)';
  }

  let traversalStatus = 'Untouched (No Return Into Gap)';
  if (gapSize === 0) {
    traversalStatus = 'No Gap Interval';
  } else if (newOpen < priorClose) {
    if (retraceExtreme >= priorClose) traversalStatus = 'Fully Traversed (100% Far Edge Reached)';
    else if (retraceExtreme >= ce50) traversalStatus = 'Midpoint Reached (50% CE, Not Full Fill)';
    else if (retraceExtreme > newOpen) traversalStatus = 'Partial Return (Opening-Side Quarter)';
  } else {
    if (retraceExtreme <= priorClose) traversalStatus = 'Fully Traversed (100% Far Edge Reached)';
    else if (retraceExtreme <= ce50) traversalStatus = 'Midpoint Reached (50% CE, Not Full Fill)';
    else if (retraceExtreme < newOpen) traversalStatus = 'Partial Return (Opening-Side Quarter)';
  }

  const note =
    'A half-gap touch at 50% CE is NOT a full fill; full traversal requires reaching the prior closing reference edge.';

  return {
    lowEdge,
    highEdge,
    gapSize,
    q25,
    ce50,
    q75,
    orientation,
    traversalStatus,
    note,
  };
}
