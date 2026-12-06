export interface EntryModelInput {
  hasHtfDraw: boolean;
  inTimeWindow: boolean;
  hasLiquiditySweep: boolean;
  hasMssDisplacement: boolean;
  hasPdTrigger: boolean;
  entry: number;
  stop: number;
  target: number;
}

export interface EntryModelAnalysis {
  validGeometry: boolean;
  score: number;
  risk: number;
  reward: number;
  rr: number;
  readinessKey: string;
  noteKey: string;
}

const round2 = (n: number) => Math.round(n * 100) / 100;

export function analyzeEntryModel(input: EntryModelInput): EntryModelAnalysis {
  const {
    hasHtfDraw,
    inTimeWindow,
    hasLiquiditySweep,
    hasMssDisplacement,
    hasPdTrigger,
    entry,
    stop,
    target,
  } = input;

  const isLong = target > entry && stop < entry;
  const isShort = target < entry && stop > entry;
  const validGeometry =
    Number.isFinite(entry) &&
    Number.isFinite(stop) &&
    Number.isFinite(target) &&
    (isLong || isShort);

  const risk = validGeometry ? round2(Math.abs(entry - stop)) : 0;
  const reward = validGeometry ? round2(Math.abs(target - entry)) : 0;
  const rr = validGeometry && risk > 0 ? round2(reward / risk) : 0;
  const goodRr = validGeometry && rr >= 2;

  const score =
    (hasHtfDraw ? 1 : 0) +
    (inTimeWindow ? 1 : 0) +
    (hasLiquiditySweep ? 1 : 0) +
    (hasMssDisplacement ? 1 : 0) +
    (hasPdTrigger ? 1 : 0) +
    (goodRr ? 1 : 0);

  if (!validGeometry) {
    return {
      validGeometry: false,
      score,
      risk: 0,
      reward: 0,
      rr: 0,
      readinessKey: 'Invalid Stop / Target Geometry',
      noteKey: 'Stop and Target must sit on opposite sides of Entry (e.g., Long: Stop < Entry < Target).',
    };
  }

  if (score === 6) {
    return {
      validGeometry: true,
      score,
      risk,
      reward,
      rr,
      readinessKey: 'Complete 6/6 Setup Checklist + >= 2R Geometry',
      noteKey: 'All context, timing, sweep, displacement, trigger, and R:R gates pass pre-trade inspection—execute according to fixed risk.',
    };
  }

  if (score >= 4) {
    return {
      validGeometry: true,
      score,
      risk,
      reward,
      rr,
      readinessKey: 'Partial Setup (Missing Critical Gate)',
      noteKey:
        !hasMssDisplacement || !hasLiquiditySweep
          ? 'Missing sweep or displacement MSS increases fake-breakout exposure—wait for confirmation before placing limit orders.'
          : !goodRr
            ? 'Payoff below 2.0R leaves slim margin after spreads and fees; check whether target liquidity justifies the risk.'
            : 'Missing HTF draw or authorized window weakens setup expectancy—verify whether passing is wiser.',
    };
  }

  return {
    validGeometry: true,
    score,
    risk,
    reward,
    rr,
    readinessKey: 'Incomplete Pattern — Stand Aside',
    noteKey: 'Isolated candles or FVGs without HTF context, Killzone timing, and structural displacement are high-noise trades.',
  };
}
