import assert from 'node:assert/strict';
import fs from 'node:fs';
import { aggregate1mBars, type NdxTimeframe, type OhlcvBar } from '../src/data/marketData/ndx100Store';
import type { DrawingObject } from '../src/components/studioChart/types';
import {
  CHART_LAB_DRILLS,
  findVerifiedAnchorWindow,
  gradeUserDrawing,
} from '../src/utils/studioChart/smcRuleEngine';

function loadRealBars(filePath: string): OhlcvBar[] {
  const raw = JSON.parse(fs.readFileSync(filePath, 'utf8')) as {
    bars: Array<{ time: number; open: number; high: number; low: number; close: number; volume?: number }>;
  };
  return raw.bars
    .map((b) => ({
      time: b.time,
      open: b.open,
      high: b.high,
      low: b.low,
      close: b.close,
      volume: b.volume ?? 0,
    }))
    .sort((a, b) => a.time - b.time);
}

const bars1m = loadRealBars('public/data/practice-v2/datasets/nq-1m-7d.json');
const bars5m = loadRealBars('public/data/practice-v2/datasets/nq-5m-60d.json');
const bars15m = loadRealBars('public/data/practice-v2/datasets/nq-15m-60d.json');
const bars1h = aggregate1mBars(bars15m, 60);

const BY_TF: Record<NdxTimeframe, OhlcvBar[]> = {
  '1m': bars1m,
  '5m': bars5m,
  '15m': bars15m,
  '1h': bars1h,
  '4h': aggregate1mBars(bars15m, 240),
  '1d': aggregate1mBars(bars15m, 1440),
};

const report: Array<{
  slug: string;
  tf: string;
  targets: number;
  humanStatus: string;
  offTargetStatus: string;
}> = [];

for (const drill of CHART_LAB_DRILLS) {
  const pool = BY_TF[drill.recommendedTf];
  const win = findVerifiedAnchorWindow(drill.slug, pool, 110, 0);
  assert.ok(win.bars.length > 0, `${drill.slug}: window bars empty`);

  if (drill.isTrapDrill) {
    assert.equal(win.isNoTradeSession, true, `${drill.slug}: expected verified No-Trade slice`);
    const badMark: DrawingObject = {
      id: 'test_bad',
      tool: 'rect',
      points: [
        { epoch: win.bars[10].time, price: win.bars[10].high },
        { epoch: win.bars[20].time, price: win.bars[20].low },
      ],
      fillColor: '#2563eb',
      fillOpacity: 0.14,
      borderColor: '#2563eb',
      lineWidth: 1,
      lineStyle: 'solid',
    };
    const fb = gradeUserDrawing(drill.slug, badMark, win.detected, win.bars);
    assert.notEqual(fb.status, 'EXACT_MATCH', `${drill.slug}: trap drill must not accept drawing`);
    assert.ok(fb.reason.length > 0, `${drill.slug}: missing diagnostic reason`);
    report.push({
      slug: drill.slug,
      tf: drill.recommendedTf,
      targets: 0,
      humanStatus: 'NO_TRADE_PASS',
      offTargetStatus: fb.status,
    });
    continue;
  }

  assert.ok(win.detected.length >= 1, `${drill.slug}: found 0 targets on real ${drill.recommendedTf} data`);
  const target = win.detected[0];
  const spanP = Math.max(1, target.high - target.low);

  // Simulated human-jittered mark: extended rightward + slight edge offset (within tolerance)
  const jitterMark: DrawingObject = {
    id: 'test_human',
    tool: target.kind === 'box' ? 'rect' : target.kind === 'fib' ? 'fib' : 'hline',
    points:
      target.kind === 'level'
        ? [{ epoch: target.startEpoch, price: target.price + 0.5 }]
        : [
            { epoch: target.startEpoch, price: target.high + spanP * 0.04 },
            { epoch: target.endEpoch + 600, price: target.low - spanP * 0.04 },
          ],
    fillColor: '#2563eb',
    fillOpacity: 0.14,
    borderColor: '#2563eb',
    lineWidth: 1,
    lineStyle: 'solid',
  };
  const humanFb = gradeUserDrawing(drill.slug, jitterMark, win.detected, win.bars);
  assert.ok(
    humanFb.status === 'EXACT_MATCH' || humanFb.status === 'CLOSE_EDGES',
    `${drill.slug}: human-jittered mark failed (${humanFb.status}: ${humanFb.reason})`,
  );

  // Deliberate off-target mark (+500 pts away)
  const offMark: DrawingObject = {
    ...jitterMark,
    id: 'test_off',
    points: jitterMark.points.map((p) => ({ ...p, price: p.price + 500 })),
  };
  const offFb = gradeUserDrawing(drill.slug, offMark, win.detected, win.bars);
  assert.notEqual(offFb.status, 'EXACT_MATCH', `${drill.slug}: off-target mark unexpectedly passed`);
  assert.ok(offFb.reason.length > 0, `${drill.slug}: off-target missing diagnostic reason`);

  report.push({
    slug: drill.slug,
    tf: drill.recommendedTf,
    targets: win.detected.length,
    humanStatus: humanFb.status,
    offTargetStatus: offFb.status,
  });
}

console.table(report);
console.log(`All ${report.length} Chart Lab drills verified against real NQ=F datasets.`);
