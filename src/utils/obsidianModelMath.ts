export interface ObsidianRangeInput {
  anchorLow: number;
  provisionalHigh: number;
  revisedHigh: number;
  dailyCe: number;
  returnLimit: number;
}

export interface ObsidianRangeResult {
  v1Width: number;
  v1Midpoint: number;
  v2Width: number;
  v2Midpoint: number;
  midpointShift: number;
  aboveCeInvalidation: boolean;
}

export function evaluateObsidianRange(input: ObsidianRangeInput): ObsidianRangeResult {
  const v1Width = Math.max(0, input.provisionalHigh - input.anchorLow);
  const v2Width = Math.max(0, input.revisedHigh - input.anchorLow);
  const v1Midpoint = (input.anchorLow + input.provisionalHigh) / 2;
  const v2Midpoint = (input.anchorLow + input.revisedHigh) / 2;
  return {
    v1Width,
    v1Midpoint,
    v2Width,
    v2Midpoint,
    midpointShift: v2Midpoint - v1Midpoint,
    aboveCeInvalidation: input.revisedHigh > input.dailyCe,
  };
}
