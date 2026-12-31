import { getNyDateIso, getNyMinutesOfDay } from '../../data/marketData/sessionWindows';

export type PropTrackId =
  | 'futures_eod_50k'
  | 'futures_intraday_50k'
  | 'fx_2step_100k'
  | 'funded_payout_sim';

export type PropMllType = 'EOD_TRAIL' | 'INTRADAY_TRAIL' | 'STATIC';
export type PropDllType = 'NONE' | 'SOFT' | 'HARD' | 'HYBRID_FUNDED';

export type PropAttemptStatus =
  | 'CONFIG'
  | 'ACTIVE_PHASE_1'
  | 'SOFT_LOCKED'
  | 'ACTIVE_PHASE_2'
  | 'FAILED'
  | 'PASSED_EVAL'
  | 'FUNDED_SIM'
  | 'PAYOUT_ELIGIBLE';

export type PropViolationType =
  | 'MLL_INTRADAY_TRAIL'
  | 'MLL_EOD_TRAIL'
  | 'MLL_STATIC'
  | 'DLL_HARD_BREACH'
  | 'MAX_CONTRACTS_EXCEEDED';

export type PropRootCauseTag =
  | 'GAVE_BACK_OPEN_PROFIT'
  | 'OVERSIZED_MINI_CONTRACTS'
  | 'SINGLE_DAY_TILT';

export interface PropChallengeTrack {
  id: PropTrackId;
  name: string;
  subtitle: string;
  startBalance: number;
  phase1Target: number;
  phase2Target: number | null;
  mllAmount: number;
  mllType: PropMllType;
  mllLockAt: number | null;
  dllAmount: number | null;
  dllType: PropDllType;
  optionalSoftDll: boolean;
  consistencyCap: number | null;
  minTradingDays: number;
  maxMinis: number;
  maxMicros: number;
  autoFlattenMinEt: number | null;
  autoFlattenLabel: string;
  winningDayThresholdUsd: number;
  winningDaysForPayout: number;
}

export const PROP_CHALLENGE_TRACKS: readonly PropChallengeTrack[] = [
  {
    id: 'futures_eod_50k',
    name: '$50K Futures EOD Combine',
    subtitle: 'Topstep / MFFU Flex style · EOD trailing MLL & 55% consistency cap',
    startBalance: 50000,
    phase1Target: 3000,
    phase2Target: null,
    mllAmount: 2000,
    mllType: 'EOD_TRAIL',
    mllLockAt: 50000,
    dllAmount: 1000,
    dllType: 'SOFT',
    optionalSoftDll: true,
    consistencyCap: 0.55,
    minTradingDays: 2,
    maxMinis: 5,
    maxMicros: 50,
    autoFlattenMinEt: 16 * 60 + 10,
    autoFlattenLabel: '16:10 ET',
    winningDayThresholdUsd: 150,
    winningDaysForPayout: 0,
  },
  {
    id: 'futures_intraday_50k',
    name: '$50K Intraday Trailing Stress Test',
    subtitle: 'Apex / TPT Intraday style · Real-time peak equity trailing MLL',
    startBalance: 50000,
    phase1Target: 3000,
    phase2Target: null,
    mllAmount: 2000,
    mllType: 'INTRADAY_TRAIL',
    mllLockAt: 50100,
    dllAmount: null,
    dllType: 'NONE',
    optionalSoftDll: false,
    consistencyCap: null,
    minTradingDays: 3,
    maxMinis: 6,
    maxMicros: 60,
    autoFlattenMinEt: 16 * 60 + 55,
    autoFlattenLabel: '16:55 ET',
    winningDayThresholdUsd: 150,
    winningDaysForPayout: 0,
  },
  {
    id: 'fx_2step_100k',
    name: '$100K 2-Step Evaluation',
    subtitle: 'FTMO style · 10% Phase 1 → 5% Phase 2, static $90k floor & 5% Hard DLL',
    startBalance: 100000,
    phase1Target: 10000,
    phase2Target: 5000,
    mllAmount: 10000,
    mllType: 'STATIC',
    mllLockAt: null,
    dllAmount: 5000,
    dllType: 'HARD',
    optionalSoftDll: false,
    consistencyCap: null,
    minTradingDays: 4,
    maxMinis: 10,
    maxMicros: 100,
    autoFlattenMinEt: null,
    autoFlattenLabel: 'None',
    winningDayThresholdUsd: 0,
    winningDaysForPayout: 0,
  },
  {
    id: 'funded_payout_sim',
    name: '$50K Funded Payout Survival Sim',
    subtitle: 'XFA / PRO style · $0 start, scaling ladder & 5× $150+ winning days',
    startBalance: 0,
    phase1Target: 2000,
    phase2Target: null,
    mllAmount: 2000,
    mllType: 'EOD_TRAIL',
    mllLockAt: 0,
    dllAmount: 1000,
    dllType: 'HYBRID_FUNDED',
    optionalSoftDll: false,
    consistencyCap: null,
    minTradingDays: 5,
    maxMinis: 3,
    maxMicros: 30,
    autoFlattenMinEt: 16 * 60 + 10,
    autoFlattenLabel: '16:10 ET',
    winningDayThresholdUsd: 150,
    winningDaysForPayout: 5,
  },
] as const;

export function getPropTrack(id: PropTrackId): PropChallengeTrack {
  return PROP_CHALLENGE_TRACKS.find((t) => t.id === id) ?? PROP_CHALLENGE_TRACKS[0];
}

export interface PropViolationAutopsy {
  violationType: PropViolationType;
  triggerTs: number;
  triggerPrice: number;
  balanceAtBreach: number;
  equityAtBreach: number;
  drawdownFloorAtBreach: number;
  peakEquity: number;
  rootCauseTags: PropRootCauseTag[];
}

export interface PropReplayEvent {
  seq: number;
  ts: number;
  type:
    | 'START'
    | 'TRADE_CLOSE'
    | 'EOD_ROLLOVER'
    | 'SOFT_LOCK'
    | 'BREACH'
    | 'PASS_PHASE'
    | 'PAYOUT';
  note: string;
  equity: number;
  hash: string;
}

export interface PropAttemptState {
  id: string;
  trackId: PropTrackId;
  status: PropAttemptStatus;
  phase: 1 | 2;
  createdAt: number;
  softDllEnabled: boolean;
  blindMode: boolean;
  closedBalance: number;
  peakEquity: number;
  eodPeakBalance: number;
  drawdownFloor: number;
  mllLocked: boolean;
  payoutClaimedCount: number;
  currentDayIso: string;
  dayStartBalance: number;
  dailyPnlByDate: Record<string, number>;
  tradeCount: number;
  maxDrawdownSeenUsd: number;
  rewindCount: number;
  lastEventHash: string;
  events: PropReplayEvent[];
  autopsy: PropViolationAutopsy | null;
  abandoned?: boolean;
}

export function createPropAttempt(
  trackId: PropTrackId,
  opts: {
    startEpoch: number;
    softDllEnabled?: boolean;
    blindMode?: boolean;
  },
): PropAttemptState {
  const track = getPropTrack(trackId);
  const startDay = getNyDateIso(opts.startEpoch);
  const initialFloor = track.startBalance - track.mllAmount;
  const status: PropAttemptStatus =
    trackId === 'funded_payout_sim' ? 'FUNDED_SIM' : 'ACTIVE_PHASE_1';

  return {
    id: `prop_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    trackId,
    status,
    phase: 1,
    createdAt: Date.now(),
    softDllEnabled: track.optionalSoftDll ? Boolean(opts.softDllEnabled) : track.dllType !== 'NONE',
    blindMode: Boolean(opts.blindMode),
    closedBalance: track.startBalance,
    peakEquity: track.startBalance,
    eodPeakBalance: track.startBalance,
    drawdownFloor: initialFloor,
    mllLocked: false,
    payoutClaimedCount: 0,
    currentDayIso: startDay,
    dayStartBalance: track.startBalance,
    dailyPnlByDate: {},
    tradeCount: 0,
    maxDrawdownSeenUsd: 0,
    rewindCount: 0,
    lastEventHash: '00000000',
    events: [],
    autopsy: null,
  };
}

export function getPropContractLimits(
  attempt: PropAttemptState,
): { maxMinis: number; maxMicros: number } {
  const track = getPropTrack(attempt.trackId);
  if (attempt.trackId !== 'funded_payout_sim') {
    return { maxMinis: track.maxMinis, maxMicros: track.maxMicros };
  }
  const bal = attempt.closedBalance;
  if (bal < 1500) return { maxMinis: 1, maxMicros: 10 };
  if (bal < 2000) return { maxMinis: 2, maxMicros: 20 };
  return { maxMinis: 3, maxMicros: 30 };
}

export interface PropComputedMetrics {
  netPnl: number;
  liveEquity: number;
  baseTarget: number;
  effectiveTarget: number;
  targetInflation: number;
  bestDayPnL: number;
  consistencyPct: number;
  projectedEodFloor: number;
  cushionUsd: number;
  cushionPct: number;
  dayPnl: number;
  dllRemainingUsd: number | null;
  tradingDays: number;
  winningDays: number;
  isVerifiedReplay: boolean;
}

export function computePropMetrics(
  attempt: PropAttemptState,
  unrealizedPnl: number,
): PropComputedMetrics {
  const track = getPropTrack(attempt.trackId);
  const liveEquity = Math.round((attempt.closedBalance + unrealizedPnl) * 100) / 100;
  const netPnl = Math.round((liveEquity - track.startBalance) * 100) / 100;
  const baseTarget =
    attempt.phase === 2 && track.phase2Target !== null
      ? track.phase2Target
      : track.phase1Target;

  const dayValues = Object.values(attempt.dailyPnlByDate);
  const tradingDays = dayValues.length;
  const winningDays = dayValues.filter((v) => v >= track.winningDayThresholdUsd).length;
  const bestDayPnL = dayValues.length ? Math.max(0, ...dayValues) : 0;

  let effectiveTarget = baseTarget;
  let consistencyPct = 0;
  if (track.consistencyCap && netPnl > 0) {
    consistencyPct = Math.round((bestDayPnL / netPnl) * 1000) / 10;
    effectiveTarget = Math.max(baseTarget, Math.ceil(bestDayPnL / track.consistencyCap));
  } else if (netPnl > 0 && bestDayPnL > 0) {
    consistencyPct = Math.round((bestDayPnL / netPnl) * 1000) / 10;
  }

  const targetInflation = Math.max(0, Math.round((effectiveTarget - baseTarget) * 100) / 100);

  let projectedEodFloor = attempt.drawdownFloor;
  if (track.mllType === 'EOD_TRAIL' && !attempt.mllLocked) {
    const projPeak = Math.max(attempt.eodPeakBalance, liveEquity);
    let candidate = projPeak - track.mllAmount;
    if (track.mllLockAt !== null && candidate > track.mllLockAt) {
      candidate = track.mllLockAt;
    }
    projectedEodFloor = Math.max(attempt.drawdownFloor, candidate);
  }

  const cushionUsd = Math.max(0, Math.round((liveEquity - attempt.drawdownFloor) * 100) / 100);
  const cushionPct =
    track.mllAmount > 0
      ? Math.max(0, Math.min(100, Math.round((cushionUsd / track.mllAmount) * 1000) / 10))
      : 100;

  const dayPnl = Math.round((liveEquity - attempt.dayStartBalance) * 100) / 100;
  const dllActive =
    track.dllAmount !== null &&
    (track.dllType !== 'SOFT' || attempt.softDllEnabled);
  const dllRemainingUsd =
    dllActive && track.dllAmount !== null
      ? Math.round((track.dllAmount + dayPnl) * 100) / 100
      : null;

  return {
    netPnl,
    liveEquity,
    baseTarget,
    effectiveTarget,
    targetInflation,
    bestDayPnL,
    consistencyPct,
    projectedEodFloor: Math.round(projectedEodFloor * 100) / 100,
    cushionUsd,
    cushionPct,
    dayPnl,
    dllRemainingUsd,
    tradingDays,
    winningDays,
    isVerifiedReplay: attempt.rewindCount === 0,
  };
}

function deriveRootCauseTags(
  attempt: PropAttemptState,
  violationType: PropViolationType,
  usedMinis: boolean,
): PropRootCauseTag[] {
  const tags: PropRootCauseTag[] = [];
  if (violationType === 'MLL_INTRADAY_TRAIL' && attempt.peakEquity > attempt.closedBalance + 300) {
    tags.push('GAVE_BACK_OPEN_PROFIT');
  }
  if (usedMinis || violationType === 'MAX_CONTRACTS_EXCEEDED') {
    tags.push('OVERSIZED_MINI_CONTRACTS');
  }
  const track = getPropTrack(attempt.trackId);
  const dayLoss = attempt.dayStartBalance - attempt.closedBalance;
  if (
    violationType === 'DLL_HARD_BREACH' ||
    (track.mllAmount > 0 && dayLoss >= track.mllAmount * 0.5)
  ) {
    tags.push('SINGLE_DAY_TILT');
  }
  if (!tags.length) tags.push('SINGLE_DAY_TILT');
  return tags;
}

export interface PropTickEvaluation {
  attempt: PropAttemptState;
  shouldAutoFlatten: boolean;
  reason?: string;
}

export function evaluatePropBarTick(
  attempt: PropAttemptState,
  opts: {
    barEpoch: number;
    barPrice: number;
    unrealizedPnl: number;
    hasOpenPosition: boolean;
    usedMinis?: boolean;
  },
): PropTickEvaluation {
  if (
    attempt.status === 'CONFIG' ||
    attempt.status === 'FAILED' ||
    attempt.status === 'PASSED_EVAL' ||
    attempt.status === 'PAYOUT_ELIGIBLE'
  ) {
    return { attempt, shouldAutoFlatten: false };
  }

  const track = getPropTrack(attempt.trackId);
  let next: PropAttemptState = {
    ...attempt,
    dailyPnlByDate: { ...attempt.dailyPnlByDate },
  };
  let shouldAutoFlatten = false;
  let flattenReason: string | undefined;

  const barDate = getNyDateIso(opts.barEpoch);
  const barMinEt = getNyMinutesOfDay(opts.barEpoch);

  // NY Session Day Rollover -> finalize EOD trailing floor & unlock Soft DLL
  if (barDate !== next.currentDayIso) {
    if (track.mllType === 'EOD_TRAIL' && !next.mllLocked) {
      if (next.closedBalance > next.eodPeakBalance) {
        next.eodPeakBalance = next.closedBalance;
      }
      let nextFloor = next.eodPeakBalance - track.mllAmount;
      if (track.mllLockAt !== null && nextFloor >= track.mllLockAt) {
        nextFloor = track.mllLockAt;
        next.mllLocked = true;
      }
      if (nextFloor > next.drawdownFloor) {
        next.drawdownFloor = Math.round(nextFloor * 100) / 100;
      }
    }
    next.currentDayIso = barDate;
    next.dayStartBalance = next.closedBalance;
    if (next.status === 'SOFT_LOCKED') {
      next.status = next.trackId === 'funded_payout_sim' ? 'FUNDED_SIM' : next.phase === 2 ? 'ACTIVE_PHASE_2' : 'ACTIVE_PHASE_1';
    }
  }

  const liveEquity = Math.round((next.closedBalance + opts.unrealizedPnl) * 100) / 100;

  // Intraday peak tracking & trailing MLL
  if (liveEquity > next.peakEquity) {
    next.peakEquity = liveEquity;
    if (track.mllType === 'INTRADAY_TRAIL' && !next.mllLocked) {
      let nextFloor = next.peakEquity - track.mllAmount;
      if (track.mllLockAt !== null && nextFloor >= track.mllLockAt) {
        nextFloor = track.mllLockAt;
        next.mllLocked = true;
      }
      if (nextFloor > next.drawdownFloor) {
        next.drawdownFloor = Math.round(nextFloor * 100) / 100;
      }
    }
  }

  const ddSeen = Math.max(0, next.peakEquity - liveEquity);
  if (ddSeen > next.maxDrawdownSeenUsd) {
    next.maxDrawdownSeenUsd = Math.round(ddSeen * 100) / 100;
  }

  // Check MLL breach on live equity
  if (liveEquity <= next.drawdownFloor) {
    const vType: PropViolationType =
      track.mllType === 'INTRADAY_TRAIL'
        ? 'MLL_INTRADAY_TRAIL'
        : track.mllType === 'EOD_TRAIL'
          ? 'MLL_EOD_TRAIL'
          : 'MLL_STATIC';
    next.status = 'FAILED';
    next.autopsy = {
      violationType: vType,
      triggerTs: opts.barEpoch,
      triggerPrice: opts.barPrice,
      balanceAtBreach: next.closedBalance,
      equityAtBreach: liveEquity,
      drawdownFloorAtBreach: next.drawdownFloor,
      peakEquity: next.peakEquity,
      rootCauseTags: deriveRootCauseTags(next, vType, Boolean(opts.usedMinis)),
    };
    return { attempt: next, shouldAutoFlatten: opts.hasOpenPosition, reason: vType };
  }

  // Check Daily Loss Limit (Soft / Hard / Hybrid)
  const dllActive =
    track.dllAmount !== null &&
    (track.dllType !== 'SOFT' || next.softDllEnabled);
  if (dllActive && track.dllAmount !== null) {
    const dayPnl = liveEquity - next.dayStartBalance;
    if (dayPnl <= -track.dllAmount) {
      const isHard =
        track.dllType === 'HARD' ||
        (track.dllType === 'HYBRID_FUNDED' && next.closedBalance < 0);
      if (isHard) {
        next.status = 'FAILED';
        next.autopsy = {
          violationType: 'DLL_HARD_BREACH',
          triggerTs: opts.barEpoch,
          triggerPrice: opts.barPrice,
          balanceAtBreach: next.closedBalance,
          equityAtBreach: liveEquity,
          drawdownFloorAtBreach: next.drawdownFloor,
          peakEquity: next.peakEquity,
          rootCauseTags: deriveRootCauseTags(next, 'DLL_HARD_BREACH', Boolean(opts.usedMinis)),
        };
        return { attempt: next, shouldAutoFlatten: opts.hasOpenPosition, reason: 'DLL_HARD_BREACH' };
      }
      if (next.status !== 'SOFT_LOCKED') {
        next.status = 'SOFT_LOCKED';
        shouldAutoFlatten = opts.hasOpenPosition;
        flattenReason = 'SOFT_DLL_LOCK';
      }
    }
  }

  // Auto-flatten at session close time (e.g. 16:10 ET / 16:55 ET)
  if (opts.hasOpenPosition && track.autoFlattenMinEt !== null && barMinEt >= track.autoFlattenMinEt) {
    shouldAutoFlatten = true;
    flattenReason = 'SESSION_CLOSE_FLATTEN';
  }

  return { attempt: next, shouldAutoFlatten, reason: flattenReason };
}

export function recordPropTradeClose(
  attempt: PropAttemptState,
  trade: {
    netPnl: number;
    entryEpoch: number;
  },
): PropAttemptState {
  if (attempt.status === 'FAILED' || attempt.status === 'PASSED_EVAL') {
    return attempt;
  }

  const track = getPropTrack(attempt.trackId);
  const tradeDay = getNyDateIso(trade.entryEpoch);
  const nextClosed = Math.round((attempt.closedBalance + trade.netPnl) * 100) / 100;
  const dailyMap = { ...attempt.dailyPnlByDate };
  dailyMap[tradeDay] = Math.round(((dailyMap[tradeDay] ?? 0) + trade.netPnl) * 100) / 100;

  const next: PropAttemptState = {
    ...attempt,
    closedBalance: nextClosed,
    dailyPnlByDate: dailyMap,
    tradeCount: attempt.tradeCount + 1,
    peakEquity: Math.max(attempt.peakEquity, nextClosed),
  };

  if (nextClosed <= next.drawdownFloor) {
    const vType: PropViolationType =
      track.mllType === 'INTRADAY_TRAIL'
        ? 'MLL_INTRADAY_TRAIL'
        : track.mllType === 'EOD_TRAIL'
          ? 'MLL_EOD_TRAIL'
          : 'MLL_STATIC';
    next.status = 'FAILED';
    next.autopsy = {
      violationType: vType,
      triggerTs: trade.entryEpoch,
      triggerPrice: 0,
      balanceAtBreach: nextClosed,
      equityAtBreach: nextClosed,
      drawdownFloorAtBreach: next.drawdownFloor,
      peakEquity: next.peakEquity,
      rootCauseTags: deriveRootCauseTags(next, vType, false),
    };
    return next;
  }

  const metrics = computePropMetrics(next, 0);
  if (attempt.trackId === 'funded_payout_sim') {
    if (metrics.winningDays >= track.winningDaysForPayout && nextClosed > 0) {
      next.status = 'PAYOUT_ELIGIBLE';
    }
    return next;
  }

  const targetMet = metrics.netPnl >= metrics.effectiveTarget;
  const daysMet = metrics.tradingDays >= track.minTradingDays;
  if (targetMet && daysMet) {
    next.status = 'PASSED_EVAL';
  }

  return next;
}

export function advanceToPhase2(attempt: PropAttemptState): PropAttemptState {
  const track = getPropTrack(attempt.trackId);
  if (attempt.trackId !== 'fx_2step_100k' || attempt.phase !== 1) return attempt;
  return {
    ...attempt,
    phase: 2,
    status: 'ACTIVE_PHASE_2',
    closedBalance: track.startBalance,
    peakEquity: track.startBalance,
    eodPeakBalance: track.startBalance,
    drawdownFloor: track.startBalance - track.mllAmount,
    dayStartBalance: track.startBalance,
    dailyPnlByDate: {},
    autopsy: null,
  };
}

export function claimSimulatedPayout(attempt: PropAttemptState): PropAttemptState {
  if (attempt.trackId !== 'funded_payout_sim' || attempt.status !== 'PAYOUT_ELIGIBLE') {
    return attempt;
  }
  const payoutUsd = Math.max(0, Math.round(attempt.closedBalance * 0.5));
  const nextBal = Math.max(0, attempt.closedBalance - payoutUsd);
  return {
    ...attempt,
    status: 'FUNDED_SIM',
    closedBalance: nextBal,
    drawdownFloor: 0,
    mllLocked: true,
    payoutClaimedCount: attempt.payoutClaimedCount + 1,
    dailyPnlByDate: {},
  };
}
