import type {
  PropChallengeArchetypeId,
  PropChallengeRulebook,
  PropChallengeState,
  PropInstrument,
  PropRuleEvent,
} from '../types.ts';

export const PROP_POINT_VALUE: Record<PropInstrument, number> = {
  MNQ: 2,
  NQ: 20,
  MES: 5,
  ES: 50,
};

export const PROP_CHALLENGE_RULEBOOKS: Record<PropChallengeArchetypeId, PropChallengeRulebook> = {
  'intraday-trailing-50k': {
    id: 'intraday-trailing-50k',
    name: '$50k Intraday Trailing Eval',
    firm: 'Apex-Style Intraday Trailing ($50k)',
    accountSizeUsd: 50_000,
    profitTargetPct: 6,
    profitTargetUsd: 3_000,
    drawdownMode: 'intraday_trailing',
    maxTotalDrawdownPct: 5,
    maxTotalDrawdownUsd: 2_500,
    trailingLockBalanceUsd: 50_100,
    maxDailyLossPct: 2,
    maxDailyLossUsd: 1_000,
    minTradingDays: 5,
    consistencyCapPct: 40,
    allowedInstruments: ['MNQ', 'NQ'],
    requireStopLoss: true,
    rules: [
      '$50,000 starting balance; $3,000 (6%) profit target.',
      '$2,500 intraday unrealized trailing drawdown; locks at $50,100 once HWM reaches $52,600.',
      '$1,000 daily loss limit triggers immediate session lockout.',
      'Minimum 5 trading days; 40% best-day consistency cap.',
    ],
  },
  'eod-trailing-50k': {
    id: 'eod-trailing-50k',
    name: '$50k EOD Trailing + Scaling Eval',
    firm: 'Topstep-Style EOD Trailing ($50k)',
    accountSizeUsd: 50_000,
    profitTargetPct: 6,
    profitTargetUsd: 3_000,
    drawdownMode: 'eod_trailing',
    maxTotalDrawdownPct: 4,
    maxTotalDrawdownUsd: 2_000,
    trailingLockBalanceUsd: 50_100,
    maxDailyLossPct: 2.2,
    maxDailyLossUsd: 1_100,
    minTradingDays: 5,
    allowedInstruments: ['MNQ', 'NQ'],
    scalingLadder: [
      { minProfitUsd: 0, maxContracts: 2 },
      { minProfitUsd: 1_500, maxContracts: 5 },
    ],
    mandatoryFlatMinuteEt: 16 * 60 + 50, // 16:50 ET
    requireStopLoss: true,
    rules: [
      '$50,000 starting balance; $3,000 (6%) profit target.',
      '$2,000 End-of-Day (EOD) trailing drawdown; intraday unrealized spikes do not trail floor.',
      '$1,100 daily loss limit.',
      'Scaling ladder: max 2 contracts until +$1,500 profit, then up to 5 contracts.',
      'Mandatory flat before 16:50 ET.',
    ],
  },
  'static-1step-100k': {
    id: 'static-1step-100k',
    name: '$100k Static 1-Step Eval',
    firm: 'Static 1-Step ($100k)',
    accountSizeUsd: 100_000,
    profitTargetPct: 10,
    profitTargetUsd: 10_000,
    drawdownMode: 'static',
    maxTotalDrawdownPct: 6,
    maxTotalDrawdownUsd: 6_000,
    maxDailyLossPct: 4,
    maxDailyLossUsd: 4_000,
    minTradingDays: 0,
    allowedInstruments: ['MNQ', 'NQ'],
    requireStopLoss: true,
    rules: [
      '$100,000 starting balance; $10,000 (10%) profit target.',
      '$6,000 fixed static max loss (floor stays permanently at $94,000).',
      '$4,000 (4%) daily loss limit.',
      'No consistency rule and no minimum trading days.',
    ],
  },
  'classic-2step-100k': {
    id: 'classic-2step-100k',
    name: '$100k Classic 2-Step Eval',
    firm: 'FTMO-Style 2-Step ($100k)',
    accountSizeUsd: 100_000,
    profitTargetPct: 8,
    profitTargetUsd: 8_000,
    phase2ProfitTargetPct: 5,
    phase2ProfitTargetUsd: 5_000,
    drawdownMode: 'static',
    maxTotalDrawdownPct: 10,
    maxTotalDrawdownUsd: 10_000,
    maxDailyLossPct: 5,
    maxDailyLossUsd: 5_000,
    minTradingDays: 4,
    allowedInstruments: ['MNQ', 'NQ'],
    requireStopLoss: true,
    rules: [
      'Phase 1: 8% ($8,000) target; resets to $100,000 for Phase 2: 5% ($5,000) target.',
      '10% static max loss ($10,000, floor $90,000).',
      '5% daily loss limit ($5,000).',
      'Minimum 4 trading days per phase; mandatory stop-loss on every order.',
    ],
  },
  'micro-consistency-25k': {
    id: 'micro-consistency-25k',
    name: '$25k Micro Consistency Eval',
    firm: 'Micro Consistency ($25k)',
    accountSizeUsd: 25_000,
    profitTargetPct: 6,
    profitTargetUsd: 1_500,
    drawdownMode: 'eod_trailing',
    maxTotalDrawdownPct: 4,
    maxTotalDrawdownUsd: 1_000,
    maxDailyLossPct: 2,
    maxDailyLossUsd: 500,
    minTradingDays: 5,
    consistencyCapPct: 25,
    allowedInstruments: ['MNQ', 'MES'],
    maxRiskPerTradeUsd: 150,
    requireStopLoss: true,
    rules: [
      '$25,000 starting balance; $1,500 (6%) profit target.',
      '$1,000 EOD trailing drawdown.',
      '25% best-day consistency cap (pass held until best-day share <= 25%).',
      'Micro-only: MNQ/MES allowed; NQ/ES rejected.',
      'Max risk per trade $150 (0.6%).',
    ],
  },
};

export const PROP_CHALLENGE_LIST: readonly PropChallengeRulebook[] = Object.values(
  PROP_CHALLENGE_RULEBOOKS,
);

export interface PropOrderRequest {
  date: string;
  timestamp: string;
  minuteEt?: number;
  instrument: PropInstrument;
  contracts: number;
  direction: 'LONG' | 'SHORT';
  entryPrice: number;
  stopPrice?: number | null;
  riskUsd?: number;
}

export interface PropOrderCheckResult {
  allowed: boolean;
  reason?: string;
}

export interface PropBarInput {
  time: number;
  date: string;
  timestamp: string;
  minuteEt?: number;
  open: number;
  high: number;
  low: number;
  close: number;
}

export interface PropOpenPosition {
  instrument: PropInstrument;
  direction: 'LONG' | 'SHORT';
  contracts: number;
  entryPrice: number;
}

export interface IntraBarEvalResult {
  state: PropChallengeState;
  mustForceFlatten: boolean;
  forceFlattenReason?: string;
  favorableUnrealizedUsd: number;
  adverseUnrealizedUsd: number;
}

export interface PropClosedTradeInput {
  date: string;
  timestamp: string;
  netPnlUsd: number;
}

function roundUsd(val: number): number {
  return Math.round(val * 100) / 100;
}

function appendEvent(
  events: readonly PropRuleEvent[],
  event: PropRuleEvent,
): PropRuleEvent[] {
  return [...events, event];
}

function rollSessionIfNeeded(state: PropChallengeState, dateStr: string): PropChallengeState {
  if (!dateStr || state.currentDate === dateStr) return state;
  return {
    ...state,
    currentDate: dateStr,
    dailyStartBalanceUsd: state.balanceUsd,
    dailyRealizedPnlUsd: 0,
    dailyLockedOut: false,
    dailyLockoutDate: undefined,
  };
}

function computeBestDaySharePct(
  balanceUsd: number,
  accountSizeUsd: number,
  dailyPnlByDate: Record<string, number>,
): number {
  const netProfit = balanceUsd - accountSizeUsd;
  const bestDay = Math.max(0, ...Object.values(dailyPnlByDate));
  if (bestDay <= 0) return 0;
  if (netProfit <= 0) return 100;
  return Math.round((bestDay / netProfit) * 10_000) / 100;
}

function getActiveProfitTargetUsd(state: PropChallengeState): number {
  if (state.phase === 2 && state.rulebook.phase2ProfitTargetUsd !== undefined) {
    return state.rulebook.phase2ProfitTargetUsd;
  }
  return state.rulebook.profitTargetUsd;
}

function getMaxAllowedContracts(state: PropChallengeState): number | null {
  const ladder = state.rulebook.scalingLadder;
  if (!ladder || ladder.length === 0) return null;
  const profit = state.balanceUsd - state.rulebook.accountSizeUsd;
  let allowed = ladder[0].maxContracts;
  for (const tier of ladder) {
    if (profit >= tier.minProfitUsd) {
      allowed = tier.maxContracts;
    }
  }
  return allowed;
}

function computeTrailedFloor(
  rulebook: PropChallengeRulebook,
  currentFloor: number,
  hwm: number,
): { nextFloor: number; lockedNow: boolean } {
  const rawFloor = hwm - rulebook.maxTotalDrawdownUsd;
  const capped =
    rulebook.trailingLockBalanceUsd !== undefined
      ? Math.min(rulebook.trailingLockBalanceUsd, rawFloor)
      : rawFloor;
  const nextFloor = roundUsd(Math.max(currentFloor, capped));
  const lockedNow =
    rulebook.trailingLockBalanceUsd !== undefined &&
    currentFloor < rulebook.trailingLockBalanceUsd &&
    nextFloor >= rulebook.trailingLockBalanceUsd;
  return { nextFloor, lockedNow };
}

export function createInitialPropState(rulebook: PropChallengeRulebook): PropChallengeState {
  const start = rulebook.accountSizeUsd;
  const floor = roundUsd(start - rulebook.maxTotalDrawdownUsd);
  return {
    rulebook,
    phase: 1,
    status: 'ACTIVE',
    balanceUsd: start,
    equityUsd: start,
    highWaterMarkUsd: start,
    drawdownFloorUsd: floor,
    remainingDrawdownUsd: roundUsd(start - floor),
    currentDate: '',
    dailyStartBalanceUsd: start,
    dailyRealizedPnlUsd: 0,
    dailyLockedOut: false,
    tradingDays: [],
    dailyPnlByDate: {},
    bestDaySharePct: 0,
    totalTrades: 0,
    events: [],
  };
}

export function canOpenOrder(
  state: PropChallengeState,
  order: PropOrderRequest,
): PropOrderCheckResult {
  if (state.status === 'BREACHED') {
    return { allowed: false, reason: `Account breached: ${state.breachReason ?? 'Rule violation'}` };
  }
  if (state.status === 'PASSED') {
    return { allowed: false, reason: 'Challenge already passed.' };
  }

  if (state.dailyLockedOut && state.dailyLockoutDate === order.date) {
    return {
      allowed: false,
      reason: `Daily loss limit ($${state.rulebook.maxDailyLossUsd}) reached for ${order.date}.`,
    };
  }

  if (!state.rulebook.allowedInstruments.includes(order.instrument)) {
    return {
      allowed: false,
      reason: `Instrument ${order.instrument} is not allowed; permitted: ${state.rulebook.allowedInstruments.join(', ')}.`,
    };
  }

  if (
    state.rulebook.requireStopLoss &&
    (order.stopPrice === undefined || order.stopPrice === null || !Number.isFinite(order.stopPrice))
  ) {
    return {
      allowed: false,
      reason: 'Mandatory stop-loss is required for this prop firm rulebook.',
    };
  }

  if (order.contracts <= 0 || !Number.isInteger(order.contracts)) {
    return { allowed: false, reason: 'Contracts must be a positive integer.' };
  }

  const maxContracts = getMaxAllowedContracts(state);
  if (maxContracts !== null && order.contracts > maxContracts) {
    return {
      allowed: false,
      reason: `Scaling ladder limits size to ${maxContracts} contracts at current profit (requested ${order.contracts}).`,
    };
  }

  if (state.rulebook.maxRiskPerTradeUsd !== undefined) {
    const pv = PROP_POINT_VALUE[order.instrument];
    const computedRisk =
      order.riskUsd ??
      (order.stopPrice !== undefined && order.stopPrice !== null
        ? Math.abs(order.entryPrice - order.stopPrice) * pv * order.contracts
        : 0);
    if (computedRisk > state.rulebook.maxRiskPerTradeUsd + 1e-6) {
      return {
        allowed: false,
        reason: `Per-trade risk $${roundUsd(computedRisk)} exceeds $${state.rulebook.maxRiskPerTradeUsd} cap.`,
      };
    }
  }

  if (
    order.minuteEt !== undefined &&
    state.rulebook.mandatoryFlatMinuteEt !== undefined &&
    order.minuteEt >= state.rulebook.mandatoryFlatMinuteEt
  ) {
    return {
      allowed: false,
      reason: 'Past mandatory flat cutoff (16:50 ET); new entries blocked.',
    };
  }

  return { allowed: true };
}

export function evaluateIntraBarUnrealized(
  rawState: PropChallengeState,
  bar: PropBarInput,
  openPos: PropOpenPosition,
): IntraBarEvalResult {
  let state = rollSessionIfNeeded(rawState, bar.date);
  if (state.status === 'BREACHED' || state.status === 'PASSED') {
    return {
      state,
      mustForceFlatten: false,
      favorableUnrealizedUsd: 0,
      adverseUnrealizedUsd: 0,
    };
  }

  const pv = PROP_POINT_VALUE[openPos.instrument];
  const mult = pv * openPos.contracts;
  const favorableUnrealizedUsd = roundUsd(
    openPos.direction === 'LONG'
      ? (bar.high - openPos.entryPrice) * mult
      : (openPos.entryPrice - bar.low) * mult,
  );
  const adverseUnrealizedUsd = roundUsd(
    openPos.direction === 'LONG'
      ? (bar.low - openPos.entryPrice) * mult
      : (openPos.entryPrice - bar.high) * mult,
  );

  let nextHwm = state.highWaterMarkUsd;
  let nextFloor = state.drawdownFloorUsd;
  let events = state.events;

  if (state.rulebook.drawdownMode === 'intraday_trailing') {
    const peakEquity = roundUsd(state.balanceUsd + Math.max(0, favorableUnrealizedUsd));
    if (peakEquity > nextHwm) {
      nextHwm = peakEquity;
      const trailed = computeTrailedFloor(state.rulebook, nextFloor, nextHwm);
      nextFloor = trailed.nextFloor;
      if (trailed.lockedNow) {
        events = appendEvent(events, {
          timestamp: bar.timestamp,
          date: bar.date,
          type: 'FLOOR_LOCKED',
          reason: `Intraday trailing floor locked at $${nextFloor.toFixed(2)}.`,
          details: { highWaterMarkUsd: nextHwm, drawdownFloorUsd: nextFloor },
        });
      }
    }
  }

  const troughEquity = roundUsd(state.balanceUsd + adverseUnrealizedUsd);
  const remaining = roundUsd(troughEquity - nextFloor);

  if (troughEquity <= nextFloor + 1e-9) {
    const breachReason = `Intraday equity $${troughEquity.toFixed(2)} breached ${state.rulebook.drawdownMode} floor $${nextFloor.toFixed(2)}.`;
    state = {
      ...state,
      status: 'BREACHED',
      breachReason,
      breachedAt: bar.timestamp,
      equityUsd: troughEquity,
      highWaterMarkUsd: nextHwm,
      drawdownFloorUsd: nextFloor,
      remainingDrawdownUsd: remaining,
      events: appendEvent(events, {
        timestamp: bar.timestamp,
        date: bar.date,
        type: 'BREACHED',
        reason: breachReason,
        details: { troughEquity, drawdownFloorUsd: nextFloor },
      }),
    };
    return {
      state,
      mustForceFlatten: true,
      forceFlattenReason: breachReason,
      favorableUnrealizedUsd,
      adverseUnrealizedUsd,
    };
  }

  const intradayDailyPnl = roundUsd(state.dailyRealizedPnlUsd + adverseUnrealizedUsd);
  if (intradayDailyPnl <= -state.rulebook.maxDailyLossUsd + 1e-9) {
    const reason = `Intraday daily loss $${Math.abs(intradayDailyPnl).toFixed(2)} hit $${state.rulebook.maxDailyLossUsd} limit.`;
    state = {
      ...state,
      equityUsd: troughEquity,
      highWaterMarkUsd: nextHwm,
      drawdownFloorUsd: nextFloor,
      remainingDrawdownUsd: remaining,
      dailyLockedOut: true,
      dailyLockoutDate: bar.date,
      events: appendEvent(events, {
        timestamp: bar.timestamp,
        date: bar.date,
        type: 'DAILY_LOCKOUT',
        reason,
        details: { intradayDailyPnl },
      }),
    };
    return {
      state,
      mustForceFlatten: true,
      forceFlattenReason: reason,
      favorableUnrealizedUsd,
      adverseUnrealizedUsd,
    };
  }

  if (
    bar.minuteEt !== undefined &&
    state.rulebook.mandatoryFlatMinuteEt !== undefined &&
    bar.minuteEt >= state.rulebook.mandatoryFlatMinuteEt
  ) {
    const reason = 'Mandatory flat at 16:50 ET.';
    state = {
      ...state,
      equityUsd: roundUsd(state.balanceUsd + (openPos.direction === 'LONG' ? (bar.close - openPos.entryPrice) : (openPos.entryPrice - bar.close)) * mult),
      highWaterMarkUsd: nextHwm,
      drawdownFloorUsd: nextFloor,
      remainingDrawdownUsd: roundUsd(state.balanceUsd - nextFloor),
      events: appendEvent(events, {
        timestamp: bar.timestamp,
        date: bar.date,
        type: 'FORCE_FLATTEN',
        reason,
      }),
    };
    return {
      state,
      mustForceFlatten: true,
      forceFlattenReason: reason,
      favorableUnrealizedUsd,
      adverseUnrealizedUsd,
    };
  }

  state = {
    ...state,
    equityUsd: roundUsd(
      state.balanceUsd +
        (openPos.direction === 'LONG'
          ? bar.close - openPos.entryPrice
          : openPos.entryPrice - bar.close) *
          mult,
    ),
    highWaterMarkUsd: nextHwm,
    drawdownFloorUsd: nextFloor,
    remainingDrawdownUsd: roundUsd(state.balanceUsd - nextFloor),
    events,
  };

  return {
    state,
    mustForceFlatten: false,
    favorableUnrealizedUsd,
    adverseUnrealizedUsd,
  };
}

export function recordClosedTrade(
  rawState: PropChallengeState,
  trade: PropClosedTradeInput,
): PropChallengeState {
  let state = rollSessionIfNeeded(rawState, trade.date);
  if (state.status === 'BREACHED' || state.status === 'PASSED') {
    return state;
  }

  const nextBalance = roundUsd(state.balanceUsd + trade.netPnlUsd);
  const nextDailyPnl = roundUsd(state.dailyRealizedPnlUsd + trade.netPnlUsd);
  const nextDailyMap = {
    ...state.dailyPnlByDate,
    [trade.date]: roundUsd((state.dailyPnlByDate[trade.date] ?? 0) + trade.netPnlUsd),
  };
  const nextTradingDays = state.tradingDays.includes(trade.date)
    ? state.tradingDays
    : [...state.tradingDays, trade.date];

  let nextHwm = state.highWaterMarkUsd;
  let nextFloor = state.drawdownFloorUsd;
  let events = state.events;

  if (state.rulebook.drawdownMode === 'intraday_trailing' && nextBalance > nextHwm) {
    nextHwm = nextBalance;
    const trailed = computeTrailedFloor(state.rulebook, nextFloor, nextHwm);
    nextFloor = trailed.nextFloor;
    if (trailed.lockedNow) {
      events = appendEvent(events, {
        timestamp: trade.timestamp,
        date: trade.date,
        type: 'FLOOR_LOCKED',
        reason: `Trailing floor locked at $${nextFloor.toFixed(2)}.`,
      });
    }
  }

  const remaining = roundUsd(nextBalance - nextFloor);
  const bestDaySharePct = computeBestDaySharePct(
    nextBalance,
    state.rulebook.accountSizeUsd,
    nextDailyMap,
  );

  // 1. Total Drawdown Breach check
  if (nextBalance <= nextFloor + 1e-9) {
    const reason = `Balance $${nextBalance.toFixed(2)} breached drawdown floor $${nextFloor.toFixed(2)}.`;
    return {
      ...state,
      status: 'BREACHED',
      breachReason: reason,
      breachedAt: trade.timestamp,
      balanceUsd: nextBalance,
      equityUsd: nextBalance,
      highWaterMarkUsd: nextHwm,
      drawdownFloorUsd: nextFloor,
      remainingDrawdownUsd: remaining,
      dailyRealizedPnlUsd: nextDailyPnl,
      dailyPnlByDate: nextDailyMap,
      tradingDays: nextTradingDays,
      bestDaySharePct,
      totalTrades: state.totalTrades + 1,
      events: appendEvent(events, {
        timestamp: trade.timestamp,
        date: trade.date,
        type: 'BREACHED',
        reason,
      }),
    };
  }

  // 2. Daily Loss Lockout check
  let dailyLockedOut = state.dailyLockedOut;
  let dailyLockoutDate = state.dailyLockoutDate;
  if (nextDailyPnl <= -state.rulebook.maxDailyLossUsd + 1e-9 && !dailyLockedOut) {
    dailyLockedOut = true;
    dailyLockoutDate = trade.date;
    events = appendEvent(events, {
      timestamp: trade.timestamp,
      date: trade.date,
      type: 'DAILY_LOCKOUT',
      reason: `Realized daily loss $${Math.abs(nextDailyPnl).toFixed(2)} reached $${state.rulebook.maxDailyLossUsd} limit.`,
    });
  }

  // 3. Target / Phase / Consistency completion check
  const netProfit = roundUsd(nextBalance - state.rulebook.accountSizeUsd);
  const targetUsd = getActiveProfitTargetUsd(state);
  const minDaysMet = nextTradingDays.length >= state.rulebook.minTradingDays;
  const consistencyMet =
    state.rulebook.consistencyCapPct === undefined ||
    bestDaySharePct <= state.rulebook.consistencyCapPct + 1e-9;

  if (netProfit >= targetUsd - 1e-9 && minDaysMet && consistencyMet) {
    if (state.phase === 1 && state.rulebook.phase2ProfitTargetUsd !== undefined) {
      const resetBalance = state.rulebook.accountSizeUsd;
      const resetFloor = roundUsd(resetBalance - state.rulebook.maxTotalDrawdownUsd);
      events = appendEvent(events, {
        timestamp: trade.timestamp,
        date: trade.date,
        type: 'PHASE_ADVANCED',
        reason: `Phase 1 target (+$${targetUsd}) reached across ${nextTradingDays.length} trading days; resetting to Phase 2.`,
      });
      return {
        ...state,
        phase: 2,
        status: 'PHASE_2',
        phase1CompletedAt: trade.timestamp,
        balanceUsd: resetBalance,
        equityUsd: resetBalance,
        highWaterMarkUsd: resetBalance,
        drawdownFloorUsd: resetFloor,
        remainingDrawdownUsd: roundUsd(resetBalance - resetFloor),
        dailyStartBalanceUsd: resetBalance,
        dailyRealizedPnlUsd: 0,
        dailyLockedOut: false,
        dailyLockoutDate: undefined,
        tradingDays: [],
        dailyPnlByDate: {},
        bestDaySharePct: 0,
        totalTrades: state.totalTrades + 1,
        events,
      };
    }

    events = appendEvent(events, {
      timestamp: trade.timestamp,
      date: trade.date,
      type: 'PASSED',
      reason: `Challenge passed in Phase ${state.phase} with +$${netProfit.toFixed(2)} across ${nextTradingDays.length} trading days.`,
    });
    return {
      ...state,
      status: 'PASSED',
      passedAt: trade.timestamp,
      balanceUsd: nextBalance,
      equityUsd: nextBalance,
      highWaterMarkUsd: nextHwm,
      drawdownFloorUsd: nextFloor,
      remainingDrawdownUsd: remaining,
      dailyRealizedPnlUsd: nextDailyPnl,
      dailyLockedOut,
      dailyLockoutDate,
      dailyPnlByDate: nextDailyMap,
      tradingDays: nextTradingDays,
      bestDaySharePct,
      totalTrades: state.totalTrades + 1,
      events,
    };
  }

  return {
    ...state,
    balanceUsd: nextBalance,
    equityUsd: nextBalance,
    highWaterMarkUsd: nextHwm,
    drawdownFloorUsd: nextFloor,
    remainingDrawdownUsd: remaining,
    dailyRealizedPnlUsd: nextDailyPnl,
    dailyLockedOut,
    dailyLockoutDate,
    dailyPnlByDate: nextDailyMap,
    tradingDays: nextTradingDays,
    bestDaySharePct,
    totalTrades: state.totalTrades + 1,
    events,
  };
}

export function closeTradingDay(
  state: PropChallengeState,
  dateStr: string,
): PropChallengeState {
  if (state.status === 'BREACHED' || state.status === 'PASSED') {
    return state;
  }

  let nextHwm = state.highWaterMarkUsd;
  let nextFloor = state.drawdownFloorUsd;
  let events = state.events;

  if (state.rulebook.drawdownMode === 'eod_trailing' && state.balanceUsd > nextHwm) {
    nextHwm = state.balanceUsd;
    const trailed = computeTrailedFloor(state.rulebook, nextFloor, nextHwm);
    nextFloor = trailed.nextFloor;
    if (trailed.lockedNow) {
      events = appendEvent(events, {
        timestamp: `${dateStr}T17:00:00Z`,
        date: dateStr,
        type: 'FLOOR_LOCKED',
        reason: `EOD trailing floor locked at $${nextFloor.toFixed(2)}.`,
      });
    }
  }

  const remaining = roundUsd(state.balanceUsd - nextFloor);
  if (state.balanceUsd <= nextFloor + 1e-9) {
    const reason = `EOD balance $${state.balanceUsd.toFixed(2)} breached trailing floor $${nextFloor.toFixed(2)}.`;
    return {
      ...state,
      status: 'BREACHED',
      breachReason: reason,
      breachedAt: `${dateStr}T17:00:00Z`,
      highWaterMarkUsd: nextHwm,
      drawdownFloorUsd: nextFloor,
      remainingDrawdownUsd: remaining,
      events: appendEvent(events, {
        timestamp: `${dateStr}T17:00:00Z`,
        date: dateStr,
        type: 'BREACHED',
        reason,
      }),
    };
  }

  return {
    ...state,
    highWaterMarkUsd: nextHwm,
    drawdownFloorUsd: nextFloor,
    remainingDrawdownUsd: remaining,
    dailyStartBalanceUsd: state.balanceUsd,
    dailyRealizedPnlUsd: 0,
    dailyLockedOut: false,
    dailyLockoutDate: undefined,
    events,
  };
}
