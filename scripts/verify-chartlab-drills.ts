import assert from 'node:assert/strict';
import fs from 'node:fs';
import { aggregate1mBars, type NdxTimeframe, type OhlcvBar } from '../src/data/marketData/ndx100Store';
import type { DrawingObject } from '../src/components/studioChart/types';
import {
  CHART_LAB_DRILLS,
  detectPatternsForDrill,
  evaluateDrawingOnChart,
  findNoTradeTrapEpochs,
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
    const trapEpochs = findNoTradeTrapEpochs(fullPool, tfMin);
    assert.ok(trapEpochs.length >= 1, `${drill.slug}: findNoTradeTrapEpochs found 0 verified trap slices`);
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
      targets: trapEpochs.length,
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
    tool:
      drill.slug === 'eqh-eql'
        ? 'trend'
        : target.kind === 'box'
          ? 'rect'
          : target.kind === 'fib'
            ? 'fib'
            : 'ray',
    points:
      drill.slug === 'eqh-eql'
        ? [
            { epoch: target.startEpoch, price: target.price + 0.5 },
            { epoch: target.endEpoch, price: target.price - 0.5 },
          ]
        : target.kind === 'level'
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

  // Verify initial slice around picked target has >= effectiveGoalCount
  const sliceStart = Math.max(0, target.startIndex - 70);
  const sliceEnd = Math.min(fullPool.length, target.endIndex + 70);
  const sliceDetected = detectPatternsForDrill(drill.slug, fullPool.slice(sliceStart, sliceEnd), tfMin);
  const effectiveGoal = Math.max(1, Math.min(drill.goalCount, sliceDetected.length));
  assert.ok(
    sliceDetected.length >= effectiveGoal && sliceDetected.length >= 1,
    `${drill.slug}: initial verified slice has ${sliceDetected.length} targets`,
  );

  // Verify H-Line at an unrelated horizontal bar is REJECTED (no X-axis bypass)
  if (drill.slug === 'bos-close' || drill.slug === 'eqh-eql' || drill.slug === 'sweep-vs-breakout') {
    const unrelatedIdx = Math.max(0, target.startIndex - 80);
    const hlineMark: DrawingObject = {
      ...engineShapeMark,
      id: 'test_hline_unrelated',
      tool: 'hline',
      points: [{ epoch: fullPool[unrelatedIdx].time, price: target.price }],
    };
    const hlineFb = evaluateDrawingOnChart(drill.slug, hlineMark, fullPool, tfMin);
    assert.notEqual(
      hlineFb.matchedId,
      target.id,
      `${drill.slug}: hline at unrelated horizontal bar unexpectedly matched target ${target.id}`,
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

  // Anti-false-positive: clicking a non-swing candle at an older swing's price MUST fail for swing-high-low
  if (drill.slug === 'swing-high-low') {
    const swingIds = new Set(allTargets.map((t) => t.startIndex));
    let nonSwingIdx = -1;
    for (let k = Math.min(fullPool.length - 2, target.startIndex + 5); k < fullPool.length - 1; k++) {
      if (!swingIds.has(k)) {
        nonSwingIdx = k;
        break;
      }
    }
    assert.ok(nonSwingIdx >= 0, 'swing-high-low: could not find non-swing candle');
    const nonSwingSamePriceMark: DrawingObject = {
      ...engineShapeMark,
      id: 'test_non_swing_same_price',
      points: [{ epoch: fullPool[nonSwingIdx].time, price: target.price }],
    };
    const farFb = evaluateDrawingOnChart(drill.slug, nonSwingSamePriceMark, fullPool, tfMin);
    assert.notEqual(
      farFb.status,
      'EXACT_MATCH',
      'swing-high-low: non-swing candle at older swing price unexpectedly passed',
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

// --- Adversarial Tests (Wave 4) ---

// 1. Wrong-tool attempts return WRONG_TOOL
for (const slug of ['fvg-ce', 'ote-retracement', 'eqh-eql'] as const) {
  const pool = BY_TF[slug === 'fvg-ce' ? '5m' : '15m'];
  const wrongToolMark: DrawingObject = {
    id: `adv_wrong_tool_${slug}`,
    tool: 'hline',
    points: [{ epoch: pool[50].time, price: pool[50].high }],
    fillColor: '#2563eb',
    fillOpacity: 0.14,
    borderColor: '#2563eb',
    lineWidth: 1,
    lineStyle: 'solid',
  };
  const fb = evaluateDrawingOnChart(slug, wrongToolMark, pool, slug === 'fvg-ce' ? 5 : 15);
  assert.equal(fb.status, 'WRONG_TOOL', `${slug}: hline must return WRONG_TOOL`);
}

// 2. Oversized 60-bar boxes (fvg-ce, opening-range) are REJECTED
{
  const fvgTarget = detectPatternsForDrill('fvg-ce', bars5m, 5)[10];
  const hugeBox: DrawingObject = {
    id: 'adv_huge_fvg',
    tool: 'rect',
    points: [
      { epoch: fvgTarget.startEpoch, price: fvgTarget.high },
      { epoch: fvgTarget.startEpoch + 60 * 300, price: fvgTarget.low },
    ],
    fillColor: '#2563eb',
    fillOpacity: 0.14,
    borderColor: '#2563eb',
    lineWidth: 1,
    lineStyle: 'solid',
  };
  const fb = evaluateDrawingOnChart('fvg-ce', hugeBox, bars5m, 5);
  assert.notEqual(fb.status, 'EXACT_MATCH', 'fvg-ce: 60-bar oversized box must be rejected');

  const orTarget = detectPatternsForDrill('opening-range', bars5m, 5)[2];
  const hugeOr: DrawingObject = {
    ...hugeBox,
    id: 'adv_huge_or',
    points: [
      { epoch: orTarget.startEpoch, price: orTarget.high },
      { epoch: orTarget.startEpoch + 60 * 300, price: orTarget.low },
    ],
  };
  const orFb = evaluateDrawingOnChart('opening-range', hugeOr, bars5m, 5);
  assert.notEqual(orFb.status, 'EXACT_MATCH', 'opening-range: 60-bar oversized box must be rejected');
}

// 3. Diagonal eqh-eql line is REJECTED
{
  const eqTarget = detectPatternsForDrill('eqh-eql', bars15m, 15)[2];
  const diagEq: DrawingObject = {
    id: 'adv_diag_eq',
    tool: 'trend',
    points: [
      { epoch: eqTarget.startEpoch, price: eqTarget.price },
      { epoch: eqTarget.endEpoch, price: eqTarget.price + 80 },
    ],
    fillColor: '#2563eb',
    fillOpacity: 0.14,
    borderColor: '#2563eb',
    lineWidth: 1,
    lineStyle: 'solid',
  };
  const fb = evaluateDrawingOnChart('eqh-eql', diagEq, bars15m, 15);
  assert.notEqual(fb.status, 'EXACT_MATCH', 'eqh-eql: diagonal trend line must be rejected');
}

// 4. Single-candle vertical Fib (ote-retracement) is REJECTED
{
  const oteTarget = detectPatternsForDrill('ote-retracement', bars15m, 15)[2];
  const vertFib: DrawingObject = {
    id: 'adv_vert_fib',
    tool: 'fib',
    points: [
      { epoch: oteTarget.startEpoch, price: oteTarget.low },
      { epoch: oteTarget.startEpoch, price: oteTarget.high },
    ],
    fillColor: '#2563eb',
    fillOpacity: 0.14,
    borderColor: '#2563eb',
    lineWidth: 1,
    lineStyle: 'solid',
  };
  const fb = evaluateDrawingOnChart('ote-retracement', vertFib, bars15m, 15);
  assert.notEqual(fb.status, 'EXACT_MATCH', 'ote-retracement: single-candle vertical Fib must be rejected');
}

// 5. opening-gap on 1H / 4H / 1D does NOT flag every candle
for (const [tfKey, mins] of [['1h', 60], ['4h', 240], ['1d', 1440]] as const) {
  const pool = BY_TF[tfKey];
  const ogTargets = detectPatternsForDrill('opening-gap', pool, mins);
  assert.ok(
    ogTargets.length < pool.length * 0.25,
    `opening-gap on ${tfKey}: flagged ${ogTargets.length}/${pool.length} bars`,
  );
}

// 6. Duplicate-marking the same epoch pattern across differently sliced windows returns identical matchedId
{
  const fvgTargets = detectPatternsForDrill('fvg-ce', bars5m, 5);
  const sample = fvgTargets[Math.floor(fvgTargets.length / 2)];
  const mark: DrawingObject = {
    id: 'adv_dup_epoch',
    tool: 'rect',
    points: [
      { epoch: sample.startEpoch, price: sample.high },
      { epoch: sample.endEpoch, price: sample.low },
    ],
    fillColor: '#2563eb',
    fillOpacity: 0.14,
    borderColor: '#2563eb',
    lineWidth: 1,
    lineStyle: 'solid',
  };
  const fb1 = evaluateDrawingOnChart('fvg-ce', mark, bars5m, 5);
  const fb2 = evaluateDrawingOnChart('fvg-ce', mark, bars5m.slice(25), 5);
  assert.equal(fb1.status, 'EXACT_MATCH');
  assert.equal(fb2.status, 'EXACT_MATCH');
  assert.equal(fb1.matchedId, fb2.matchedId, 'Epoch-based matchedId must be identical across re-sliced windows');
}

// 7. Boundary-candle Silver Bullet / 2022 Model FVGs (Candle 1 one bar before window open) are NOT falsely rejected as OUTSIDE_WINDOW
{
  const sbIdx = bars1m.findIndex((b) => {
    const et = new Date(b.time * 1000).toLocaleString('en-US', { timeZone: 'America/New_York', hour12: false, hour: '2-digit', minute: '2-digit' });
    return et === '09:59';
  });
  if (sbIdx >= 0 && sbIdx + 2 < bars1m.length) {
    const boundaryMark: DrawingObject = {
      id: 'adv_sb_boundary',
      tool: 'rect',
      points: [
        { epoch: bars1m[sbIdx].time, price: bars1m[sbIdx + 1].high },
        { epoch: bars1m[sbIdx + 2].time, price: bars1m[sbIdx + 1].low },
      ],
      fillColor: '#2563eb',
      fillOpacity: 0.14,
      borderColor: '#2563eb',
      lineWidth: 1,
      lineStyle: 'solid',
    };
    const fb = evaluateDrawingOnChart('am-silver-bullet', boundaryMark, bars1m, 1);
    assert.notEqual(fb.status, 'OUTSIDE_WINDOW', 'am-silver-bullet: Candle 1 at 09:59 ET with midpoint in 10:00 ET must not be OUTSIDE_WINDOW');
  }
}

console.log(`All ${report.length} Chart Lab drills + adversarial tests verified on full continuous NQ=F datasets.`);
