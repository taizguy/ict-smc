import type { OhlcvBar } from '../marketData/ndx100Store';
import type { ChartOverlay, PositionBracket } from '../../components/studioChart/types';

export type StoryboardModelId =
  | 'ict-2022'
  | 'silver-bullet'
  | 'unicorn'
  | 'ote-continuation'
  | 'judas-swing'
  | 'mmxm';

export type StoryboardVariant = 'A' | 'B';

export interface StoryboardStepMeta {
  step: 1 | 2 | 3 | 4 | 5;
  title: string;
  detail: string;
}

export interface StoryboardModelMeta {
  id: StoryboardModelId;
  title: string;
  direction: 'LONG' | 'SHORT';
  timeframeLabel: string;
  stepsA: readonly StoryboardStepMeta[];
  stepsB: readonly StoryboardStepMeta[];
  basePrice: number;
  deltasA: readonly number[];
  deltasB: readonly number[];
}

// 48 bars total per storyboard: bars 0..27 = setup context, bars 28..47 = 20 outcome bars
const BULL_SETUP_DELTAS: readonly number[] = [
  4, -3, 5, 2, -4, 6, -2, 3, -5, -4, 2, -3, 1, -2, // 0..13 build SSL around idx 8..13
  -8, -6, 12, 14, 10, 6, -5, -6, -4, 5, 9, 8, 7, 11, // 14..15 sweep, 16..18 displacement+MSS+FVG, 20..22 retrace into FVG CE, 23..27 start expansion
  8, 10, 6, -4, 9, 12, 7, -3, 8, 11, 6, 9, -2, 7, 10, 8, 5, -3, 7, 9, // 28..47 outcome
];

const BEAR_SETUP_DELTAS: readonly number[] = BULL_SETUP_DELTAS.map((d) => -d);

const TRAP_SETUP_DELTAS: readonly number[] = [
  3, -4, 2, -3, 4, -2, 3, -4, 2, -3, 4, -2, 3, -4,
  2, -3, 3, -4, 2, -2, 3, -3, 2, -2, 3, -3, 2, -2,
  -4, 3, -5, 4, -3, 2, -4, 3, -3, 4, -4, 3, -2, 4, -3, 2, -4, 3, -3, 2,
];

function buildBarsFromDeltas(startEpoch: number, tfSec: number, basePrice: number, deltas: readonly number[]): OhlcvBar[] {
  const bars: OhlcvBar[] = [];
  let price = basePrice;
  for (let i = 0; i < deltas.length; i++) {
    const d = deltas[i];
    const open = Math.round(price * 100) / 100;
    const close = Math.round((open + d) * 100) / 100;
    const wickUp = Math.abs(d) * 0.35 + 1.5;
    const wickDn = Math.abs(d) * 0.35 + 1.5;
    const high = Math.round((Math.max(open, close) + wickUp) * 100) / 100;
    const low = Math.round((Math.min(open, close) - wickDn) * 100) / 100;
    bars.push({
      time: startEpoch + i * tfSec,
      open,
      high,
      low,
      close,
      volume: Math.round((120 + Math.abs(d) * 18) * 100) / 100,
    });
    price = close;
  }
  return bars;
}

export const ENTRY_MODEL_STORYBOARDS: readonly StoryboardModelMeta[] = [
  {
    id: 'ict-2022',
    title: 'ICT 2022 Model',
    direction: 'LONG',
    timeframeLabel: '5m · NY AM',
    basePrice: 21000,
    deltasA: BULL_SETUP_DELTAS,
    deltasB: TRAP_SETUP_DELTAS,
    stepsA: [
      { step: 1, title: '1. HTF Liquidity Frame', detail: 'Mark resting Sellside Liquidity (SSL) below prior session lows and opposing Buyside target.' },
      { step: 2, title: '2. Valid Execution Time Window', detail: 'Confirm price is inside the NY AM Killzone (08:30-11:00 ET) before evaluating triggers.' },
      { step: 3, title: '3. Liquidity Sweep / Stop Raid', detail: 'Wick pierces below SSL to purge stops without sustaining lower closes.' },
      { step: 4, title: '4. Displacement + MSS + FVG (50% CE)', detail: 'Energetic bullish displacement closes above the opposing swing (MSS) leaving a 3-candle BISI FVG.' },
      { step: 5, title: '5. Execution Bracket & Outcome', detail: 'Enter at FVG 50% CE with stop below the sweep low and target >= 2.0R; click Play Outcome.' },
    ],
    stepsB: [
      { step: 1, title: '1. Trap Context', detail: 'Price oscillates inside a narrow midday equilibrium range with no clean external draw.' },
      { step: 2, title: '2. Outside Killzone Window', detail: 'No valid NY AM displacement occurs; candles overlap inside NY Lunch.' },
      { step: 3, title: '3. Unconfirmed Poke', detail: 'Minor wick pokes do not sweep a significant HTF liquidity pool.' },
      { step: 4, title: '4. Missing MSS & FVG', detail: 'Zero displacement body-close through an opposing swing and no clean FVG.' },
      { step: 5, title: '5. Correct Decision: No Trade', detail: 'Standing aside preserves capital and avoids whipsaw losses.' },
    ],
  },
  {
    id: 'silver-bullet',
    title: 'AM Silver Bullet (10-11 ET)',
    direction: 'SHORT',
    timeframeLabel: '1m · 10:00-11:00 ET',
    basePrice: 21240,
    deltasA: BEAR_SETUP_DELTAS,
    deltasB: TRAP_SETUP_DELTAS,
    stepsA: [
      { step: 1, title: '1. Morning BSL Liquidity Frame', detail: 'Identify untouched 09:30-10:00 ET Opening Range high as Buyside Liquidity.' },
      { step: 2, title: '2. Silver Bullet Window (10:00-11:00 ET)', detail: 'Wait strictly for the 10:00 ET clock boundary before hunting an entry FVG.' },
      { step: 3, title: '3. BSL Sweep', detail: 'Morning high is swept early in the 10:00 AM hour.' },
      { step: 4, title: '4. Bearish MSS + SIBI FVG (50% CE)', detail: 'Sharp downward displacement closes below the prior swing and prints a clean Bearish FVG.' },
      { step: 5, title: '5. Short Bracket & Outcome', detail: 'Short at 50% CE of the Silver Bullet FVG with stop above the sweep high.' },
    ],
    stepsB: [
      { step: 1, title: '1. Trap Context', detail: '09:30-10:00 ET range remains intact with overlapping chop.' },
      { step: 2, title: '2. Premature Entry Outside 10-11 ET', detail: 'An FVG formed at 09:42 ET does not qualify for the 10:00-11:00 ET Silver Bullet.' },
      { step: 3, title: '3. No Clean Sweep', detail: 'Neither morning high nor low is decisively purged.' },
      { step: 4, title: '4. Weak Overlap', detail: 'Candles overlap inside equilibrium with no displacement.' },
      { step: 5, title: '5. Correct Decision: No Trade', detail: 'Wait for the 10:00 ET window and verified sweep + FVG.' },
    ],
  },
  {
    id: 'unicorn',
    title: 'ICT Unicorn Model',
    direction: 'LONG',
    timeframeLabel: '5m · Breaker + FVG',
    basePrice: 20950,
    deltasA: BULL_SETUP_DELTAS,
    deltasB: TRAP_SETUP_DELTAS,
    stepsA: [
      { step: 1, title: '1. Resting SSL Pool', detail: 'Price drops toward a clean Sellside Liquidity pool below prior swings.' },
      { step: 2, title: '2. NY AM Session Timing', detail: 'Setup unfolds inside the 08:30-11:00 ET Indices Killzone.' },
      { step: 3, title: '3. Failed Bearish OB -> Breaker', detail: 'A sweep low forms, then price breaks sharply upward through the last up-close candle.' },
      { step: 4, title: '4. Overlapping FVG + Breaker (Unicorn)', detail: 'A 3-candle BISI FVG overlaps directly with the Breaker Block body.' },
      { step: 5, title: '5. Execution Bracket & Outcome', detail: 'Enter on retest of the Unicorn overlap with stop below the Breaker low.' },
    ],
    stepsB: [
      { step: 1, title: '1. Trap Context', detail: 'Sideways range with multiple small overlapping candles.' },
      { step: 2, title: '2. Low Participation Window', detail: 'No institutional session impulse present.' },
      { step: 3, title: '3. No Failed Order Block', detail: 'Prior candle highs are never closed through with displacement.' },
      { step: 4, title: '4. No FVG Overlap', detail: 'Without an overlapping FVG, the zone lacks Unicorn confluence.' },
      { step: 5, title: '5. Correct Decision: No Trade', detail: 'Skip non-overlapping chop setups.' },
    ],
  },
  {
    id: 'ote-continuation',
    title: 'OTE Continuation (0.62-0.79)',
    direction: 'LONG',
    timeframeLabel: '15m · Trend Pullback',
    basePrice: 20880,
    deltasA: BULL_SETUP_DELTAS,
    deltasB: TRAP_SETUP_DELTAS,
    stepsA: [
      { step: 1, title: '1. External Draw on Liquidity', detail: 'Higher timeframe bias points toward untouched Buyside Liquidity above.' },
      { step: 2, title: '2. Killzone Continuation Window', detail: 'Pullback unfolds during London or NY AM session.' },
      { step: 3, title: '3. Impulse Leg & BOS', detail: 'Anchor Fib from impulse origin low to swing high after BOS.' },
      { step: 4, title: '4. Retrace into 0.705 OTE + FVG', detail: 'Price pulls back into the 0.62-0.79 Discount OTE zone overlapping an FVG.' },
      { step: 5, title: '5. Continuation Bracket & Outcome', detail: 'Enter at 0.705 sweet spot targeting -0.27 / opposing BSL.' },
    ],
    stepsB: [
      { step: 1, title: '1. Trap Context', detail: 'No clear higher-timeframe directional draw.' },
      { step: 2, title: '2. Midday Consolidation', detail: 'Price drifts sideways inside equilibrium.' },
      { step: 3, title: '3. No Impulse BOS', detail: 'Fib anchored on a choppy non-impulse leg.' },
      { step: 4, title: '4. Shallow Premium Pullback', detail: 'Pullback fails to reach 50% Equilibrium / Discount OTE.' },
      { step: 5, title: '5. Correct Decision: No Trade', detail: 'Never buy in Premium without displacement.' },
    ],
  },
  {
    id: 'judas-swing',
    title: 'Judas Swing',
    direction: 'SHORT',
    timeframeLabel: '5m · Session Open Raid',
    basePrice: 21150,
    deltasA: BEAR_SETUP_DELTAS,
    deltasB: TRAP_SETUP_DELTAS,
    stepsA: [
      { step: 1, title: '1. Overnight Asia / Pre-Market Range', detail: 'Mark the Asia High and Low liquidity boundaries before the open.' },
      { step: 2, title: '2. London / NY Open Window', detail: 'Watch the opening manipulation run against the higher-timeframe bias.' },
      { step: 3, title: '3. False Breakout (Judas Raid)', detail: 'Price spikes above the overnight high to trigger buy stops.' },
      { step: 4, title: '4. Reversal MSS + FVG', detail: 'Displacement snaps back inside the range and closes below the swing low.' },
      { step: 5, title: '5. Short Bracket & Outcome', detail: 'Short the retest targeting the opposite Asia Low.' },
    ],
    stepsB: [
      { step: 1, title: '1. Trap Context', detail: 'Overnight range is wide and already balanced.' },
      { step: 2, title: '2. Mid-Session Drift', detail: 'Move occurs outside opening manipulation hours.' },
      { step: 3, title: '3. Genuine Breakout Risk', detail: 'Price accepts above the high without snapping back inside.' },
      { step: 4, title: '4. No Opposing MSS', detail: 'Trying to fade without an MSS catches a runaway trend.' },
      { step: 5, title: '5. Correct Decision: No Trade', detail: 'Wait for MSS confirmation before fading any raid.' },
    ],
  },
  {
    id: 'mmxm',
    title: 'MMXM Smart Money Reversal',
    direction: 'LONG',
    timeframeLabel: '15m · Full Curve',
    basePrice: 20750,
    deltasA: BULL_SETUP_DELTAS,
    deltasB: TRAP_SETUP_DELTAS,
    stepsA: [
      { step: 1, title: '1. Original Consolidation & Sell Curve', detail: 'Price distributes lower from original consolidation toward HTF SSL.' },
      { step: 2, title: '2. Killzone Reversal Timing', detail: 'Terminal sweep arrives inside NY AM Killzone (08:30-11:00 ET).' },
      { step: 3, title: '3. Smart Money Reversal (SMR)', detail: 'Terminal SSL is purged at the low of the curve.' },
      { step: 4, title: '4. Low-Risk Re-Accumulation FVG', detail: 'MSS breaks structure higher; first FVG marks low-risk re-accumulation.' },
      { step: 5, title: '5. Buy Curve Target & Outcome', detail: 'Target the original consolidation high at the top of the MMBM curve.' },
    ],
    stepsB: [
      { step: 1, title: '1. Trap Context', detail: 'No clear original consolidation or HTF SSL target.' },
      { step: 2, title: '2. Off-Hours Chop', detail: 'Price stalls in tight equilibrium.' },
      { step: 3, title: '3. No Terminal Sweep', detail: 'Price fails to purge a meaningful HTF pool.' },
      { step: 4, title: '4. No Re-Accumulation FVG', detail: 'No energetic buy-curve displacement forms.' },
      { step: 5, title: '5. Correct Decision: No Trade', detail: 'Wait for the full MMXM curve alignment.' },
    ],
  },
];

export function buildStoryboardVisuals(
  modelId: StoryboardModelId,
  variant: StoryboardVariant,
  activeStep: 1 | 2 | 3 | 4 | 5,
  outcomeBarsRevealed: number,
): {
  bars: OhlcvBar[];
  overlays: ChartOverlay[];
  brackets: PositionBracket[];
  stepTitle: string;
  stepDetail: string;
  isTrap: boolean;
} {
  const model = ENTRY_MODEL_STORYBOARDS.find((m) => m.id === modelId) ?? ENTRY_MODEL_STORYBOARDS[0];
  // Base start at 08:00 ET on a clean session (1796043600 = 2026-12-01 08:00 ET approx, deterministic)
  const startEpoch = 1796043600;
  const tfSec = modelId === 'silver-bullet' ? 60 : modelId === 'mmxm' || modelId === 'ote-continuation' ? 900 : 300;
  const fullDeltas = variant === 'A' ? model.deltasA : model.deltasB;
  const allBars = buildBarsFromDeltas(startEpoch, tfSec, model.basePrice, fullDeltas);
  const setupCount = 28;
  const revealCount = Math.min(allBars.length, setupCount + Math.max(0, outcomeBarsRevealed));
  const bars = allBars.slice(0, revealCount);

  const steps = variant === 'A' ? model.stepsA : model.stepsB;
  const curStep = steps.find((s) => s.step === activeStep) ?? steps[0];

  if (variant === 'B') {
    const hi = Math.max(...bars.slice(0, 28).map((b) => b.high));
    const lo = Math.min(...bars.slice(0, 28).map((b) => b.low));
    return {
      bars,
      overlays: [
        {
          id: 'sb_trap_box',
          kind: 'box',
          startEpoch: bars[4].time,
          endEpoch: bars[25].time,
          high: hi,
          low: lo,
          label: 'Equilibrium Chop (No-Trade Trap)',
          color: '#dc2626',
          fill: 'rgba(220, 38, 38, 0.08)',
          dashed: true,
          opacity: activeStep >= 4 ? 1 : 0.45,
        },
      ],
      brackets: [],
      stepTitle: curStep.title,
      stepDetail: curStep.detail,
      isTrap: true,
    };
  }

  const isLong = model.direction === 'LONG';
  const liqPrice = isLong ? bars[11].low : bars[11].high;
  const sweepBar = bars[15];
  const mssLevel = isLong ? bars[13].high : bars[13].low;
  const fvgHigh = isLong ? bars[18].low : bars[16].low;
  const fvgLow = isLong ? bars[16].high : bars[18].high;
  const cePrice = (fvgHigh + fvgLow) / 2;
  const slPrice = isLong ? sweepBar.low - 2 : sweepBar.high + 2;
  const riskDist = Math.max(5, Math.abs(cePrice - slPrice));
  const tpPrice = isLong ? cePrice + riskDist * 2.5 : cePrice - riskDist * 2.5;

  const overlays: ChartOverlay[] = [];
  if (activeStep >= 1) {
    overlays.push({
      id: 'sb_step1_liq',
      kind: 'hline',
      price: liqPrice,
      label: isLong ? 'SSL Liquidity Pool' : 'BSL Liquidity Pool',
      color: '#d97706',
      dashed: true,
      opacity: activeStep === 1 ? 1 : 0.35,
    });
  }
  if (activeStep >= 2) {
    overlays.push({
      id: 'sb_step2_win',
      kind: 'box',
      startEpoch: bars[12].time,
      endEpoch: bars[26].time,
      high: Math.max(...bars.slice(12, 27).map((b) => b.high)) + 4,
      low: Math.min(...bars.slice(12, 27).map((b) => b.low)) - 4,
      label: `Valid Window (${model.timeframeLabel})`,
      color: '#2563eb',
      fill: 'rgba(37, 99, 235, 0.05)',
      dashed: true,
      opacity: activeStep === 2 ? 1 : 0.35,
    });
  }
  if (activeStep >= 3) {
    overlays.push({
      id: 'sb_step3_sweep',
      kind: 'marker',
      epoch: sweepBar.time,
      price: isLong ? sweepBar.low : sweepBar.high,
      label: 'Stop Raid Sweep',
      color: '#dc2626',
      opacity: activeStep === 3 ? 1 : 0.35,
    });
  }
  if (activeStep >= 4) {
    overlays.push({
      id: 'sb_step4_mss',
      kind: 'hline',
      price: mssLevel,
      label: 'MSS Body Close',
      color: '#111827',
      dashed: false,
      opacity: activeStep === 4 ? 1 : 0.35,
    });
    overlays.push({
      id: 'sb_step4_fvg',
      kind: 'box',
      startEpoch: bars[16].time,
      endEpoch: bars[26].time,
      high: Math.max(fvgHigh, fvgLow),
      low: Math.min(fvgHigh, fvgLow),
      label: 'Entry PD Array (50% CE)',
      color: '#16a34a',
      fill: 'rgba(22, 163, 74, 0.12)',
      showMidline: true,
      opacity: activeStep === 4 ? 1 : 0.35,
    });
  }

  const brackets: PositionBracket[] =
    activeStep === 5
      ? [
          {
            id: 'sb_step5_bracket',
            direction: model.direction,
            entryPrice: cePrice,
            stopPrice: slPrice,
            targetPrice: tpPrice,
            entryEpoch: bars[21].time,
            label: `${model.title} (2.5R)`,
          },
        ]
      : [];

  return {
    bars,
    overlays,
    brackets,
    stepTitle: curStep.title,
    stepDetail: curStep.detail,
    isTrap: false,
  };
}
