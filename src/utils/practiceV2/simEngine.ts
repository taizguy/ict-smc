import type { Pair } from '../../data/bilingual';
import type { OhlcBar } from '../../types/practiceV2';

export type SimDirection = 'LONG' | 'SHORT';
export type SimInstrument = 'NQ' | 'MNQ';
export type SimOrderType = 'LIMIT' | 'MARKET';

export interface HtfContext {
  dailyBias: Pair;
  biasTone: 'bullish' | 'bearish' | 'neutral';
  htfDraw: Pair;
  htfNarrative: Pair;
}

export interface SetupGeometry {
  direction: SimDirection | 'NONE';
  liquidityStartTime: number;
  liquidityEndTime: number;
  liquidityPrice: number;
  liquidityLabel: Pair;
  sweepTime: number;
  sweepPrice: number;
  sweepIsHigh: boolean;
  sweepLabel: Pair;
  mssStartTime: number;
  mssEndTime: number;
  mssPrice: number;
  mssLabel: Pair;
  arrayStartTime: number;
  arrayEndTime: number;
  arrayTop: number;
  arrayBottom: number;
  arrayLabel: Pair;
  entryTime?: number;
  endTime?: number;
  entryPrice?: number;
  stopPrice?: number;
  targetPrice?: number;
}

export interface WalkthroughStep {
  step: 1 | 2 | 3 | 4;
  title: Pair;
  description: Pair;
  lookFor?: Pair;
  whyItMatters?: Pair;
  avoidMistake?: Pair;
  revealBarIndex: number;
  showLiquidity?: boolean;
  showSweep?: boolean;
  showMss?: boolean;
  showArrayZone?: boolean;
  showPositionBox?: boolean;
}

export interface SimReplayPack {
  slug: string;
  symbol: string;
  timeframe: 'M1' | 'M5';
  tickSize: number;
  pointValueNq: number;
  pointValueMnq: number;
  date: string;
  startIso: string;
  endIso: string;
  revealStartIndex: number;
  focusedRange?: [number, number];
  killzoneWindow: {
    startMinute: number;
    endMinute: number;
    label: Pair;
  };
  isNoTradeTrap: boolean;
  htfContext?: HtfContext;
  setupGeometry?: SetupGeometry;
  walkthroughSteps?: WalkthroughStep[];
  title: Pair;
  subtitle: Pair;
  source: string;
  sourceUrl: string;
  bars: OhlcBar[];
}

export interface SimOrderDraft {
  direction: SimDirection;
  orderType: SimOrderType;
  instrument: SimInstrument;
  riskPercent: number;
  balanceUsd: number;
  entry: number;
  stop: number;
  tp1: number;
  tp2: number | null;
}

export interface SimPositionState {
  id: string;
  status: 'pending' | 'open' | 'closed';
  direction: SimDirection;
  orderType: SimOrderType;
  instrument: SimInstrument;
  contracts: number;
  riskBudgetUsd: number;
  riskPoints: number;
  entry: number;
  initialStop: number;
  stop: number;
  tp1: number;
  tp2: number | null;
  placedAtBar: number;
  placedAtTime: number;
  placedInKillzone: boolean;
  filledAtBar: number | null;
  filledAtTime: number | null;
  filledInKillzone: boolean;
  closedAtBar: number | null;
  closedAtTime: number | null;
  remainingFraction: number;
  realizedGrossR: number;
  movedToBe: boolean;
  partialTaken: boolean;
  tp1Hit: boolean;
  mfeR: number;
  maeR: number;
  ambiguousIntrabar: boolean;
  exitReason:
    | 'tp1'
    | 'tp2'
    | 'stop'
    | 'breakeven'
    | 'manual_close'
    | 'session_end'
    | 'cancelled'
    | null;
  costR: number;
}

export interface SimScorecard {
  stoodAside: boolean;
  netR: number;
  grossR: number;
  costR: number;
  mfeR: number;
  maeR: number;
  checks: Array<{
    id: string;
    passed: boolean;
    label: Pair;
    detail: Pair;
  }>;
  summary: Pair;
}

export const SIM_DEFAULT_COST_R = 0.05;

export function nyMinutesFromSec(tsSeconds: number): number {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/New_York',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(new Date(tsSeconds * 1000));
  const h = Number(parts.find((p) => p.type === 'hour')?.value ?? 0);
  const m = Number(parts.find((p) => p.type === 'minute')?.value ?? 0);
  return h * 60 + m;
}

export function nyClockFromSec(tsSeconds: number): string {
  return new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/New_York',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).format(new Date(tsSeconds * 1000));
}

export function isBarInKillzone(bar: OhlcBar, kz: SimReplayPack['killzoneWindow']): boolean {
  const m = nyMinutesFromSec(bar.time);
  return m >= kz.startMinute && m <= kz.endMinute;
}

export function roundNqTick(price: number): number {
  return Number((Math.round(price / 0.25) * 0.25).toFixed(2));
}

export function calculateSimContracts(
  instrument: SimInstrument,
  balanceUsd: number,
  riskPercent: number,
  entry: number,
  stop: number,
): { contracts: number; riskPoints: number; riskBudgetUsd: number } {
  const pointValue = instrument === 'NQ' ? 20 : 2;
  const riskPoints = Math.abs(entry - stop);
  const riskBudgetUsd = (balanceUsd * riskPercent) / 100;
  if (!Number.isFinite(riskPoints) || riskPoints <= 0 || riskBudgetUsd <= 0) {
    return { contracts: 0, riskPoints: 0, riskBudgetUsd: 0 };
  }
  const contracts = Math.floor(riskBudgetUsd / (riskPoints * pointValue) + 1e-9);
  return { contracts, riskPoints, riskBudgetUsd };
}

export function validateOrderDraft(draft: SimOrderDraft, currentClose: number): string | null {
  const { direction, orderType, entry, stop, tp1, tp2 } = draft;
  const refEntry = orderType === 'MARKET' ? currentClose : entry;
  if (![refEntry, stop, tp1].every(Number.isFinite)) {
    return 'Enter valid finite prices for Entry, Stop Loss, and TP1.';
  }
  if (Math.abs(refEntry - stop) < 0.5) {
    return 'Stop Loss must be at least 0.50 points away from Entry.';
  }
  if (direction === 'LONG') {
    if (stop >= refEntry) return 'For a LONG order, Stop Loss must sit below Entry.';
    if (tp1 <= refEntry) return 'For a LONG order, TP1 must sit above Entry.';
    if (tp2 !== null && Number.isFinite(tp2) && tp2 <= tp1) {
      return 'TP2 must sit above TP1 for a LONG order.';
    }
  } else {
    if (stop <= refEntry) return 'For a SHORT order, Stop Loss must sit above Entry.';
    if (tp1 >= refEntry) return 'For a SHORT order, TP1 must sit below Entry.';
    if (tp2 !== null && Number.isFinite(tp2) && tp2 >= tp1) {
      return 'TP2 must sit below TP1 for a SHORT order.';
    }
  }
  return null;
}

export function createSimPosition(
  draft: SimOrderDraft,
  barIndex: number,
  bar: OhlcBar,
  pack: SimReplayPack,
): SimPositionState {
  const entry = draft.orderType === 'MARKET' ? bar.close : roundNqTick(draft.entry);
  const stop = roundNqTick(draft.stop);
  const tp1 = roundNqTick(draft.tp1);
  const tp2 = draft.tp2 !== null && Number.isFinite(draft.tp2) ? roundNqTick(draft.tp2) : null;
  const { contracts, riskPoints, riskBudgetUsd } = calculateSimContracts(
    draft.instrument,
    draft.balanceUsd,
    draft.riskPercent,
    entry,
    stop,
  );
  const inKz = isBarInKillzone(bar, pack.killzoneWindow);
  const isMarket = draft.orderType === 'MARKET';
  return {
    id: `pos-${Date.now().toString(36)}`,
    status: isMarket ? 'open' : 'pending',
    direction: draft.direction,
    orderType: draft.orderType,
    instrument: draft.instrument,
    contracts: Math.max(1, contracts),
    riskBudgetUsd,
    riskPoints,
    entry,
    initialStop: stop,
    stop,
    tp1,
    tp2,
    placedAtBar: barIndex,
    placedAtTime: bar.time,
    placedInKillzone: inKz,
    filledAtBar: isMarket ? barIndex : null,
    filledAtTime: isMarket ? bar.time : null,
    filledInKillzone: isMarket ? inKz : false,
    closedAtBar: null,
    closedAtTime: null,
    remainingFraction: 1,
    realizedGrossR: 0,
    movedToBe: false,
    partialTaken: false,
    tp1Hit: false,
    mfeR: 0,
    maeR: 0,
    ambiguousIntrabar: false,
    exitReason: null,
    costR: SIM_DEFAULT_COST_R,
  };
}

export function markToMarketR(pos: SimPositionState, price: number): number {
  if (pos.riskPoints <= 0) return 0;
  const sign = pos.direction === 'LONG' ? 1 : -1;
  return ((price - pos.entry) * sign) / pos.riskPoints;
}

export function stepSimPosition(
  pos: SimPositionState,
  barIndex: number,
  bar: OhlcBar,
  pack: SimReplayPack,
): SimPositionState {
  if (pos.status === 'closed') return pos;
  let next = { ...pos };

  // 1. Check limit fill on this bar (if pending)
  if (next.status === 'pending') {
    const touched = bar.low <= next.entry && bar.high >= next.entry;
    if (!touched) return next;
    next.status = 'open';
    next.filledAtBar = barIndex;
    next.filledAtTime = bar.time;
    next.filledInKillzone = isBarInKillzone(bar, pack.killzoneWindow);
  }

  if (next.status !== 'open') return next;

  const isLong = next.direction === 'LONG';
  const hitSl = isLong ? bar.low <= next.stop : bar.high >= next.stop;
  const hitTp1 = !next.tp1Hit && (isLong ? bar.high >= next.tp1 : bar.low <= next.tp1);
  const hitTp2 = next.tp2 !== null && (isLong ? bar.high >= next.tp2 : bar.low <= next.tp2);

  // Update MFE/MAE from bar extremes
  const favPrice = isLong ? bar.high : bar.low;
  const advPrice = isLong ? bar.low : bar.high;
  next.mfeR = Math.max(next.mfeR, markToMarketR(next, favPrice));
  next.maeR = Math.min(next.maeR, markToMarketR(next, advPrice));

  // Conservative OHLC ambiguity rule: if SL and TP are both inside the same bar, assume SL hit first
  if (hitSl && (hitTp1 || hitTp2)) {
    next.ambiguousIntrabar = true;
    const exitR = markToMarketR(next, next.stop);
    next.realizedGrossR += exitR * next.remainingFraction;
    next.remainingFraction = 0;
    next.status = 'closed';
    next.closedAtBar = barIndex;
    next.closedAtTime = bar.time;
    next.exitReason = next.movedToBe ? 'breakeven' : 'stop';
    return next;
  }

  if (hitSl) {
    const exitR = markToMarketR(next, next.stop);
    next.realizedGrossR += exitR * next.remainingFraction;
    next.remainingFraction = 0;
    next.status = 'closed';
    next.closedAtBar = barIndex;
    next.closedAtTime = bar.time;
    next.exitReason = next.movedToBe ? 'breakeven' : 'stop';
    return next;
  }

  if (hitTp1) {
    const r1 = markToMarketR(next, next.tp1);
    if (next.tp2 !== null && !hitTp2) {
      // Take 50% at TP1 and let runner aim for TP2
      const portion = Math.min(0.5, next.remainingFraction);
      next.realizedGrossR += r1 * portion;
      next.remainingFraction = Math.max(0, next.remainingFraction - portion);
      next.tp1Hit = true;
      next.partialTaken = true;
      if (next.remainingFraction <= 0.001) {
        next.status = 'closed';
        next.closedAtBar = barIndex;
        next.closedAtTime = bar.time;
        next.exitReason = 'tp1';
      }
      return next;
    }
    // Single TP1 or TP2 also hit on clean bar
    next.realizedGrossR += r1 * next.remainingFraction;
    next.remainingFraction = 0;
    next.status = 'closed';
    next.closedAtBar = barIndex;
    next.closedAtTime = bar.time;
    next.exitReason = 'tp1';
    return next;
  }

  if (hitTp2 && next.tp2 !== null) {
    const r2 = markToMarketR(next, next.tp2);
    next.realizedGrossR += r2 * next.remainingFraction;
    next.remainingFraction = 0;
    next.status = 'closed';
    next.closedAtBar = barIndex;
    next.closedAtTime = bar.time;
    next.exitReason = 'tp2';
    return next;
  }

  return next;
}

export function takePartial50(pos: SimPositionState, currentPrice: number): SimPositionState {
  if (pos.status !== 'open' || pos.remainingFraction <= 0.25) return pos;
  const portion = Number((pos.remainingFraction * 0.5).toFixed(4));
  const rNow = markToMarketR(pos, currentPrice);
  return {
    ...pos,
    realizedGrossR: pos.realizedGrossR + rNow * portion,
    remainingFraction: Number((pos.remainingFraction - portion).toFixed(4)),
    partialTaken: true,
  };
}

export function moveSlToBreakeven(pos: SimPositionState): SimPositionState {
  if (pos.status !== 'open') return pos;
  return {
    ...pos,
    stop: pos.entry,
    movedToBe: true,
  };
}

export function closeSimPosition(
  pos: SimPositionState,
  barIndex: number,
  bar: OhlcBar,
  reason: 'manual_close' | 'session_end' = 'manual_close',
): SimPositionState {
  if (pos.status === 'closed') return pos;
  if (pos.status === 'pending') {
    return {
      ...pos,
      status: 'closed',
      closedAtBar: barIndex,
      closedAtTime: bar.time,
      remainingFraction: 0,
      costR: 0,
      exitReason: 'cancelled',
    };
  }
  const rNow = markToMarketR(pos, bar.close);
  return {
    ...pos,
    realizedGrossR: pos.realizedGrossR + rNow * pos.remainingFraction,
    remainingFraction: 0,
    status: 'closed',
    closedAtBar: barIndex,
    closedAtTime: bar.time,
    exitReason: reason,
  };
}

export function computeSimScorecard(
  trades: readonly SimPositionState[],
  stoodAside: boolean,
  pack: SimReplayPack,
): SimScorecard {
  const filledTrades = trades.filter((t) => t.filledAtBar !== null);
  if (stoodAside && filledTrades.length === 0) {
    return {
      stoodAside: true,
      netR: 0,
      grossR: 0,
      costR: 0,
      mfeR: 0,
      maeR: 0,
      checks: [
        {
          id: 'stand-aside',
          passed: pack.isNoTradeTrap,
          label: ['Stand Aside Discipline', 'ٹریڈ نہ کرنے کا نظم و ضبط'],
          detail: pack.isNoTradeTrap
            ? [
                'Disciplined skip: you avoided trading an erratic high-volatility trap session.',
                'بہترین نظم و ضبط: آپ نے غیر مستحکم تیز اتار چڑھاؤ والے جال سے پرہیز کیا۔',
              ]
            : [
                'You stayed flat (0.00R). Standing aside preserves capital when your rules are not clearly met.',
                'آپ نے کوئی ٹریڈ نہیں لی (0.00R)۔ جب شرائط واضح نہ ہوں تو باہر رہنا سرمایہ محفوظ رکھتا ہے۔',
              ],
        },
      ],
      summary: pack.isNoTradeTrap
        ? [
            'High-discipline result: passing on noisy release spikes protected your account.',
            'اعلیٰ نظم و ضبط: تیز نیوز اسپائکس چھوڑ کر آپ نے اپنا اکاؤنٹ محفوظ رکھا۔',
          ]
        : [
            'Session finished flat (0.00R). Review the revealed Killzone candles to check if an entry met your plan.',
            'سیشن بغیر ٹریڈ کے مکمل ہوا (0.00R)۔ دیکھیں کیا کل زون میں آپ کے منصوبے کے مطابق انٹری بنی تھی۔',
          ],
    };
  }

  const grossR = filledTrades.reduce((s, t) => s + t.realizedGrossR, 0);
  const costR = filledTrades.reduce((s, t) => s + t.costR, 0);
  const netR = grossR - costR;
  const mfeR = filledTrades.length ? Math.max(...filledTrades.map((t) => t.mfeR)) : 0;
  const maeR = filledTrades.length ? Math.min(...filledTrades.map((t) => t.maeR)) : 0;

  const first = filledTrades[0];
  const enteredInKz = filledTrades.every((t) => t.filledInKillzone);
  const waitedForConfirmation =
    filledTrades.length > 0 &&
    filledTrades.every((t) => t.placedAtBar >= pack.revealStartIndex + 2);
  const respectedStop = filledTrades.every(
    (t) =>
      t.direction === 'LONG'
        ? t.stop >= t.initialStop - 0.01
        : t.stop <= t.initialStop + 0.01,
  );
  const avoidedChasing = filledTrades.every(
    (t) => t.orderType === 'LIMIT' || Math.abs(t.maeR) <= 0.85,
  );

  const checks: SimScorecard['checks'] = [
    {
      id: 'kz',
      passed: enteredInKz,
      label: ['Entered inside Killzone', 'کل زون کے اندر انٹری'],
      detail: enteredInKz
        ? [
            `Filled inside ${pack.killzoneWindow.label[0]}.`,
            `${pack.killzoneWindow.label[1]} کے اندر انٹری ہوئی۔`,
          ]
        : [
            `At least one fill occurred outside ${pack.killzoneWindow.label[0]}.`,
            `کم از کم ایک انٹری ${pack.killzoneWindow.label[1]} سے باہر ہوئی۔`,
          ],
    },
    {
      id: 'confirm',
      passed: waitedForConfirmation,
      label: ['Waited for structure confirmation', 'ڈھانچے کی تصدیق کا انتظار'],
      detail: waitedForConfirmation
        ? [
            'Allowed Killzone candles to develop before committing risk.',
            'رسک لینے سے پہلے کل زون کینڈلز بننے کا انتظار کیا۔',
          ]
        : [
            'Entered immediately at session start before waiting for displacement/MSS.',
            'ڈسپلیسمنٹ یا MSS سے پہلے سیشن کے فوراً آغاز پر انٹری لی۔',
          ],
    },
    {
      id: 'stop',
      passed: respectedStop,
      label: ['Respected initial stop', 'ابتدائی اسٹاپ کا احترام'],
      detail: respectedStop
        ? [
            'Never widened your initial stop loss after entering.',
            'انٹری کے بعد ابتدائی اسٹاپ لاس کو کبھی وسیع نہیں کیا۔',
          ]
        : [
            'Stop loss was widened beyond initial invalidation.',
            'ابتدائی حد سے باہر اسٹاپ لاس بڑھایا گیا۔',
          ],
    },
    {
      id: 'chase',
      passed: avoidedChasing,
      label: ['Avoided chasing expansion', 'تیز حرکت کا تعاقب نہیں کیا'],
      detail: avoidedChasing
        ? [
            'Used disciplined limit pricing or tight excursion control.',
            'نظم و ضبط کے ساتھ لمٹ قیمت یا محدود ریٹریسمنٹ استعمال کی۔',
          ]
        : [
            'Market order suffered deep adverse drawdown (>0.85R MAE).',
            'مارکیٹ آرڈر میں گہرا منفی اتار چڑھاؤ (>0.85R MAE) آیا۔',
          ],
    },
  ];

  if (pack.isNoTradeTrap && first) {
    checks.push({
      id: 'trap',
      passed: false,
      label: ['High-volatility trap avoidance', 'تیز اتار چڑھاؤ جال سے بچاؤ'],
      detail: [
        'This session had erratic release spikes where Stand Aside was the intended discipline choice.',
        'اس سیشن میں غیر مستحکم اسپائکس تھے جہاں ٹریڈ نہ کرنا بہتر فیصلہ تھا۔',
      ],
    });
  }

  return {
    stoodAside: false,
    netR,
    grossR,
    costR,
    mfeR,
    maeR,
    checks,
    summary: [
      `Completed ${filledTrades.length} simulated trade${filledTrades.length === 1 ? '' : 's'}: net ${netR >= 0 ? '+' : ''}${netR.toFixed(2)}R after ${costR.toFixed(2)}R costs (MFE +${mfeR.toFixed(2)}R / MAE ${maeR.toFixed(2)}R).`,
      `${filledTrades.length} سمیولیٹڈ ٹریڈ مکمل: ${costR.toFixed(2)}R اخراجات کے بعد خالص ${netR >= 0 ? '+' : ''}${netR.toFixed(2)}R (MFE +${mfeR.toFixed(2)}R / MAE ${maeR.toFixed(2)}R)۔`,
    ],
  };
}
