import assert from 'node:assert/strict';
import {
  canOpenOrder,
  closeTradingDay,
  createInitialPropState,
  evaluateIntraBarUnrealized,
  PROP_CHALLENGE_RULEBOOKS,
  recordClosedTrade,
} from './propRuleEngine.ts';

function testIntradayVsEodTrailing(): void {
  let intraday = createInitialPropState(PROP_CHALLENGE_RULEBOOKS['intraday-trailing-50k']);
  let eod = createInitialPropState(PROP_CHALLENGE_RULEBOOKS['eod-trailing-50k']);

  const pos = {
    instrument: 'NQ' as const,
    direction: 'LONG' as const,
    contracts: 1,
    entryPrice: 20_000,
  };

  // Bar 1: +100 pts ($2,000 unrealized) -> intraday trails HWM to $52,000, floor to $49,500
  const bar1 = {
    time: 1_790_600_400,
    date: '2026-09-28',
    timestamp: '2026-09-28T13:30:00Z',
    minuteEt: 9 * 60 + 30,
    open: 20_000,
    high: 20_100,
    low: 20_000,
    close: 20_080,
  };
  const r1Intraday = evaluateIntraBarUnrealized(intraday, bar1, pos);
  const r1Eod = evaluateIntraBarUnrealized(eod, bar1, pos);
  intraday = r1Intraday.state;
  eod = r1Eod.state;

  assert.equal(intraday.highWaterMarkUsd, 52_000);
  assert.equal(intraday.drawdownFloorUsd, 49_500);
  assert.equal(eod.highWaterMarkUsd, 50_000);
  assert.equal(eod.drawdownFloorUsd, 48_000);

  // Bar 2: drops to 19,975 (-$500 unrealized -> equity $49,500) -> intraday breaches, eod survives
  const bar2 = {
    time: 1_790_600_700,
    date: '2026-09-28',
    timestamp: '2026-09-28T13:35:00Z',
    minuteEt: 9 * 60 + 35,
    open: 20_080,
    high: 20_080,
    low: 19_975,
    close: 19_980,
  };
  const r2Intraday = evaluateIntraBarUnrealized(intraday, bar2, pos);
  const r2Eod = evaluateIntraBarUnrealized(eod, bar2, pos);

  assert.equal(r2Intraday.state.status, 'BREACHED');
  assert.equal(r2Intraday.mustForceFlatten, true);
  assert.equal(r2Eod.state.status, 'ACTIVE');
  assert.equal(r2Eod.mustForceFlatten, false);

  // Verify trailing floor locks at $50,100 once HWM passes $52,600
  let lockState = createInitialPropState(PROP_CHALLENGE_RULEBOOKS['intraday-trailing-50k']);
  const lockRes = evaluateIntraBarUnrealized(
    lockState,
    {
      time: 1_790_601_000,
      date: '2026-09-28',
      timestamp: '2026-09-28T13:40:00Z',
      minuteEt: 9 * 60 + 40,
      open: 20_000,
      high: 20_140, // +$2,800 -> HWM $52,800 -> raw floor $50,300 -> locked at $50,100
      low: 20_000,
      close: 20_120,
    },
    pos,
  );
  lockState = lockRes.state;
  assert.equal(lockState.drawdownFloorUsd, 50_100);
  assert.ok(lockState.events.some((e) => e.type === 'FLOOR_LOCKED'));
}

function testClassic2StepTransition(): void {
  let state = createInitialPropState(PROP_CHALLENGE_RULEBOOKS['classic-2step-100k']);

  // Mandatory SL check
  const noSl = canOpenOrder(state, {
    date: '2026-09-28',
    timestamp: '2026-09-28T14:00:00Z',
    instrument: 'NQ',
    contracts: 1,
    direction: 'LONG',
    entryPrice: 20_000,
    stopPrice: null,
  });
  assert.equal(noSl.allowed, false);

  // Phase 1: 4 trading days totaling +$8,000
  const p1Days = ['2026-09-28', '2026-09-29', '2026-09-30', '2026-10-01'];
  for (const d of p1Days) {
    state = recordClosedTrade(state, {
      date: d,
      timestamp: `${d}T15:00:00Z`,
      netPnlUsd: 2_000,
    });
    state = closeTradingDay(state, d);
  }

  assert.equal(state.status, 'PHASE_2');
  assert.equal(state.phase, 2);
  assert.equal(state.balanceUsd, 100_000);
  assert.equal(state.tradingDays.length, 0);

  // Phase 2: 3 days totaling +$5,000 -> still PHASE_2 due to 4 min trading days
  const p2Days = ['2026-10-02', '2026-10-05', '2026-10-06'];
  for (const d of p2Days) {
    state = recordClosedTrade(state, {
      date: d,
      timestamp: `${d}T15:00:00Z`,
      netPnlUsd: d === '2026-10-02' ? 2_000 : 1_500,
    });
    state = closeTradingDay(state, d);
  }
  assert.equal(state.status, 'PHASE_2');

  // 4th trading day -> PASSED
  state = recordClosedTrade(state, {
    date: '2026-10-07',
    timestamp: '2026-10-07T15:00:00Z',
    netPnlUsd: 100,
  });
  assert.equal(state.status, 'PASSED');
}

function testMicroConsistency25k(): void {
  let state = createInitialPropState(PROP_CHALLENGE_RULEBOOKS['micro-consistency-25k']);

  // Reject NQ & ES
  const nqCheck = canOpenOrder(state, {
    date: '2026-09-28',
    timestamp: '2026-09-28T14:00:00Z',
    instrument: 'NQ',
    contracts: 1,
    direction: 'LONG',
    entryPrice: 20_000,
    stopPrice: 19_995,
  });
  assert.equal(nqCheck.allowed, false);

  const esCheck = canOpenOrder(state, {
    date: '2026-09-28',
    timestamp: '2026-09-28T14:00:00Z',
    instrument: 'ES',
    contracts: 1,
    direction: 'LONG',
    entryPrice: 6_000,
    stopPrice: 5_998,
  });
  assert.equal(esCheck.allowed, false);

  // Reject MNQ risk > $150 (e.g. 20 pts * $2 * 4 contracts = $160)
  const overRiskCheck = canOpenOrder(state, {
    date: '2026-09-28',
    timestamp: '2026-09-28T14:00:00Z',
    instrument: 'MNQ',
    contracts: 4,
    direction: 'LONG',
    entryPrice: 20_000,
    stopPrice: 19_980,
  });
  assert.equal(overRiskCheck.allowed, false);

  // Allow MNQ risk <= $150 (20 pts * $2 * 3 = $120)
  const validMnq = canOpenOrder(state, {
    date: '2026-09-28',
    timestamp: '2026-09-28T14:00:00Z',
    instrument: 'MNQ',
    contracts: 3,
    direction: 'LONG',
    entryPrice: 20_000,
    stopPrice: 19_980,
  });
  assert.equal(validMnq.allowed, true);

  // Hit +$1,500 across 5 days, but Day 1 is $600 (40% > 25% consistency cap)
  const days1to5: Array<[string, number]> = [
    ['2026-09-28', 600],
    ['2026-09-29', 300],
    ['2026-09-30', 200],
    ['2026-10-01', 200],
    ['2026-10-02', 200],
  ];
  for (const [d, pnl] of days1to5) {
    state = recordClosedTrade(state, { date: d, timestamp: `${d}T15:00:00Z`, netPnlUsd: pnl });
    state = closeTradingDay(state, d);
  }
  assert.equal(state.status, 'ACTIVE');
  assert.equal(state.bestDaySharePct, 40);

  // Add Day 6 (+$450) & Day 7 (+$450) -> total +$2,400, best day = 600 / 2400 = 25% -> PASSED
  state = recordClosedTrade(state, {
    date: '2026-10-05',
    timestamp: '2026-10-05T15:00:00Z',
    netPnlUsd: 450,
  });
  state = closeTradingDay(state, '2026-10-05');
  assert.equal(state.status, 'ACTIVE');

  state = recordClosedTrade(state, {
    date: '2026-10-06',
    timestamp: '2026-10-06T15:00:00Z',
    netPnlUsd: 450,
  });
  assert.equal(state.bestDaySharePct, 25);
  assert.equal(state.status, 'PASSED');
}

function testDailyLossLockoutAndScaling(): void {
  // 1. Daily loss lockout + next-session reset
  let staticState = createInitialPropState(PROP_CHALLENGE_RULEBOOKS['static-1step-100k']);
  staticState = recordClosedTrade(staticState, {
    date: '2026-10-01',
    timestamp: '2026-10-01T14:30:00Z',
    netPnlUsd: -4_000,
  });
  assert.equal(staticState.dailyLockedOut, true);
  assert.equal(staticState.status, 'ACTIVE'); // static floor is $94,000, balance is $96,000

  const blockedSameDay = canOpenOrder(staticState, {
    date: '2026-10-01',
    timestamp: '2026-10-01T15:00:00Z',
    instrument: 'MNQ',
    contracts: 1,
    direction: 'LONG',
    entryPrice: 20_000,
    stopPrice: 19_980,
  });
  assert.equal(blockedSameDay.allowed, false);

  staticState = closeTradingDay(staticState, '2026-10-01');
  assert.equal(staticState.dailyLockedOut, false);

  const allowedNextDay = canOpenOrder(staticState, {
    date: '2026-10-02',
    timestamp: '2026-10-02T14:00:00Z',
    instrument: 'MNQ',
    contracts: 1,
    direction: 'LONG',
    entryPrice: 20_000,
    stopPrice: 19_980,
  });
  assert.equal(allowedNextDay.allowed, true);

  // 2. EOD scaling ladder + mandatory flat 16:50 ET
  let eod = createInitialPropState(PROP_CHALLENGE_RULEBOOKS['eod-trailing-50k']);
  const c3Early = canOpenOrder(eod, {
    date: '2026-10-01',
    timestamp: '2026-10-01T14:00:00Z',
    minuteEt: 10 * 60,
    instrument: 'MNQ',
    contracts: 3,
    direction: 'LONG',
    entryPrice: 20_000,
    stopPrice: 19_980,
  });
  assert.equal(c3Early.allowed, false);

  eod = recordClosedTrade(eod, {
    date: '2026-10-01',
    timestamp: '2026-10-01T15:00:00Z',
    netPnlUsd: 1_550,
  });
  const c5Scaled = canOpenOrder(eod, {
    date: '2026-10-02',
    timestamp: '2026-10-02T14:00:00Z',
    minuteEt: 10 * 60,
    instrument: 'MNQ',
    contracts: 5,
    direction: 'LONG',
    entryPrice: 20_000,
    stopPrice: 19_980,
  });
  assert.equal(c5Scaled.allowed, true);

  const afterCutoff = canOpenOrder(eod, {
    date: '2026-10-02',
    timestamp: '2026-10-02T20:50:00Z',
    minuteEt: 16 * 60 + 50,
    instrument: 'MNQ',
    contracts: 1,
    direction: 'LONG',
    entryPrice: 20_000,
    stopPrice: 19_980,
  });
  assert.equal(afterCutoff.allowed, false);
}

testIntradayVsEodTrailing();
testClassic2StepTransition();
testMicroConsistency25k();
testDailyLossLockoutAndScaling();
console.log('verify-prop-rules: ALL 4 PROP RULE SUITES PASSED');
