export interface EnigmaProjectionInput {
  anchorLow: number;
  wickHigh: number;
  bodyHigh: number;
  multiple: number;
  tickSize: number;
}

export interface EnigmaProjectionResult {
  ceMidpoint: number;
  wickRange: number;
  bodyRange: number;
  wickTargetRaw: number;
  bodyTargetRaw: number;
  wickTargetRounded: number;
  bodyTargetRounded: number;
  divergencePoints: number;
  validFvgGeometry: boolean;
}

export function evaluateEnigmaProjection(input: EnigmaProjectionInput): EnigmaProjectionResult {
  const safeTick = input.tickSize > 0 ? input.tickSize : 0.25;
  const roundTick = (v: number) => Math.round(v / safeTick) * safeTick;
  const wickRange = Math.max(0, input.wickHigh - input.anchorLow);
  const bodyRange = Math.max(0, input.bodyHigh - input.anchorLow);
  const multOffset = Math.max(0, input.multiple - 1);
  const wickTargetRaw = input.wickHigh + multOffset * wickRange;
  const bodyTargetRaw = input.bodyHigh + multOffset * bodyRange;
  const ceMidpoint = (input.anchorLow + input.wickHigh) / 2;
  return {
    ceMidpoint,
    wickRange,
    bodyRange,
    wickTargetRaw,
    bodyTargetRaw,
    wickTargetRounded: roundTick(wickTargetRaw),
    bodyTargetRounded: roundTick(bodyTargetRaw),
    divergencePoints: Math.abs(wickTargetRaw - bodyTargetRaw),
    validFvgGeometry: input.wickHigh > input.anchorLow && input.bodyHigh > input.anchorLow,
  };
}
