import assert from 'node:assert/strict';
import fs from 'node:fs';
import { aggregate1mBars, type NdxTimeframe, type OhlcvBar } from '../src/data/marketData/ndx100Store';
import type { DrawingObject } from '../src/components/studioChart/types';
import {
  CHART_LAB_DRILLS,
  detectPatternsForDrill,
  evaluateDrawingOnChart,
  resolveDrillSlug,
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

const bars1d4y = fs.existsSync('public/data/practice-v2/datasets/nq-1d-4y.json')
  ? loadRealBars('public/data/practice-v2/datasets/nq-1d-4y.json')
  : aggregate1mBars(bars15m, 1440);

const BY_TF: Record<NdxTimeframe, OhlcvBar[]> = {
  '1m': bars1m,
  '5m': bars5m,
  '15m': bars15m,
  '1h': bars1h,
  '4h': aggregate1mBars(bars15m, 240),
  '1d': bars1d4y,
};

const TF_MINS: Record<NdxTimeframe, number> = {
  '1m': 1,
  '5m': 5,
  '15m': 15,
  '1h': 60,
  '4h': 240,
  '1d': 1440,
};

const report: Array<{
  slug: string;
  tf: string;
  targets: number;
  humanStatus: string;
  offTargetStatus: string;
}> = [];

for (const drill of CHART_LAB_DRILLS) {
  assert.equal(
    resolveDrillSlug(drill.slug),
    drill.slug,
    `${drill.slug}: resolveDrillSlug fell back to ${resolveDrillSlug(drill.slug)}`,
  );
  const fullPool = BY_TF[drill.recommendedTf];
  const tfMin = TF_MINS[drill.recommendedTf];
  assert.ok(fullPool.length > 0, `${drill.slug}: full dataset empty`);

  if (drill.isTrapDrill) {
    const midIdx = Math.floor(fullPool.length / 2);
    const badMark: DrawingObject = {
      id: 'test_bad',
      tool: 'rect',
      points: [
        { epoch: fullPool[midIdx].time, price: fullPool[midIdx].high },
        { epoch: fullPool[midIdx + 5].time, price: fullPool[midIdx + 5].low },
      ],
      fillColor: '#2563eb',
      fillOpacity: 0.14,
      borderColor: '#2563eb',
      lineWidth: 1,
      lineStyle: 'solid',
    };
    const fb = evaluateDrawingOnChart(drill.slug, badMark, fullPool, tfMin);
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

  const allTargets = detectPatternsForDrill(drill.slug, fullPool, tfMin);
  assert.ok(allTargets.length >= 1, `${drill.slug}: found 0 targets on full continuous ${drill.recommendedTf} data`);

  // Pick a target from the middle of the continuous history to verify arbitrary-coordinate evaluation
  const target = allTargets[Math.floor(allTargets.length / 2)];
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
  const humanFb = evaluateDrawingOnChart(drill.slug, jitterMark, fullPool, tfMin);
  assert.ok(
    humanFb.status === 'EXACT_MATCH' || humanFb.status === 'CLOSE_EDGES',
    `${drill.slug}: human-jittered mark failed (${humanFb.status}: ${humanFb.reason})`,
  );

  // Realistic CanvasChartEngine drawing using the drill's recommendedTool directly
  const recTool: DrawingObject['tool'] =
    drill.recommendedTool === 'cursor' || drill.recommendedTool === 'measure'
      ? 'rect'
      : drill.recommendedTool;
  const isOnePointTool =
    recTool === 'hline' || recTool === 'ray' || recTool === 'vline' || recTool === 'crossline' || recTool === 'text' || recTool === 'pricelabel';
  const engineShapeMark: DrawingObject = {
    id: 'test_engine_shape',
    tool: recTool,
    points: isOnePointTool
      ? [{ epoch: target.startEpoch, price: target.price }]
      : [
          { epoch: target.startEpoch, price: target.kind === 'level' ? target.price : target.high },
          { epoch: target.endEpoch, price: target.kind === 'level' ? target.price : target.low },
        ],
    fillColor: '#2563eb',
    fillOpacity: 0.14,
    borderColor: '#2563eb',
    lineWidth: 1,
    lineStyle: 'solid',
  };
  const engineFb = evaluateDrawingOnChart(drill.slug, engineShapeMark, fullPool, tfMin);
  assert.equal(
    engineFb.status,
    'EXACT_MATCH',
    `${drill.slug}: recommendedTool (${recTool}) mark failed (${engineFb.status}: ${engineFb.reason})`,
  );

  // Verify H-Line (Alt+H) passes by price anywhere in visibleRange on bos-close, eqh-eql, sweep-vs-breakout
  if (drill.slug === 'bos-close' || drill.slug === 'eqh-eql' || drill.slug === 'sweep-vs-breakout') {
    const startIndex = Math.max(0, target.startIndex - 20);
    const endIndex = Math.min(fullPool.length - 1, target.endIndex + 20);
    const unrelatedIdx = Math.min(fullPool.length - 1, startIndex + 2);
    const hlineMark: DrawingObject = {
      ...engineShapeMark,
      id: 'test_hline_viewport',
      tool: 'hline',
      points: [{ epoch: fullPool[unrelatedIdx].time, price: target.price }],
    };
    const hlineFb = evaluateDrawingOnChart(drill.slug, hlineMark, fullPool, tfMin, {
      startIndex,
      endIndex,
    });
    assert.equal(
      hlineFb.status,
      'EXACT_MATCH',
      `${drill.slug}: hline at unrelated horizontal bar failed (${hlineFb.status}: ${hlineFb.reason})`,
    );
  }

  // Verify Fib (Alt+F) passes in both Low->High and High->Low drag directions
  if (drill.slug === 'pd-array-matrix' || drill.slug === 'ote-retracement') {
    const revFibMark: DrawingObject = {
      ...engineShapeMark,
      id: 'test_fib_rev',
      tool: 'fib',
      points: [
        { epoch: target.startEpoch, price: target.low },
        { epoch: target.endEpoch, price: target.high },
      ],
    };
    const revFb = evaluateDrawingOnChart(drill.slug, revFibMark, fullPool, tfMin);
    assert.equal(
      revFb.status,
      'EXACT_MATCH',
      `${drill.slug}: reversed Low->High Fib failed (${revFb.status}: ${revFb.reason})`,
    );
  }

  // Anti-false-positive: same-price line clicked 30 bars away from target MUST fail for swing-high-low
  if (drill.slug === 'swing-high-low') {
    const farEpoch = target.startEpoch + 30 * tfMin * 60;
    const farSamePriceMark: DrawingObject = {
      ...engineShapeMark,
      id: 'test_far_same_price',
      points: [{ epoch: farEpoch, price: target.price }],
    };
    const farFb = evaluateDrawingOnChart(drill.slug, farSamePriceMark, fullPool, tfMin);
    assert.notEqual(
      farFb.status,
      'EXACT_MATCH',
      'swing-high-low: same-price mark 30 bars away unexpectedly passed',
    );
  }

  // Deliberate off-target / rule-violating mark (+500 pts away)
  const offMark: DrawingObject = {
    ...jitterMark,
    id: 'test_off',
    points: jitterMark.points.map((p) => ({ ...p, price: p.price + 500 })),
  };
  const offFb = evaluateDrawingOnChart(drill.slug, offMark, fullPool, tfMin);
  assert.notEqual(offFb.status, 'EXACT_MATCH', `${drill.slug}: off-target mark unexpectedly passed`);
  assert.ok(offFb.reason.length > 0, `${drill.slug}: off-target missing diagnostic reason`);

  report.push({
    slug: drill.slug,
    tf: drill.recommendedTf,
    targets: allTargets.length,
    humanStatus: humanFb.status,
    offTargetStatus: offFb.status,
  });
}

console.table(report);
console.log(`All ${report.length} Chart Lab drills verified on full continuous NQ=F datasets.`);
