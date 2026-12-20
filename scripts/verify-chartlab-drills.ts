import assert from 'node:assert/strict';
import fs from 'node:fs';
import { aggregate1mBars, sanitizeRollGapBars, type NdxTimeframe, type OhlcvBar } from '../src/data/marketData/ndx100Store';
import type { DrawingObject } from '../src/components/studioChart/types';
import {
  buildGhostExampleOverlay,
  buildXrayOverlays,
  CHART_LAB_DRILLS,
  detectPatternsForDrill,
  evaluateDrawingOnChart,
  findNoTradeTrapEpochs,
  resolveDrillSlug,
  type DrillSlug,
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

// --- Track 1 Deep Invariants, 100% Example/X-Ray Pass Rate & Trap Diagnostics ---
{
  const clean5m = sanitizeRollGapBars(bars5m);
  const clean15m = sanitizeRollGapBars(bars15m);
  const CLEAN_BY_TF: Record<'5m' | '15m', OhlcvBar[]> = { '5m': clean5m, '15m': clean15m };

  // Invariant: MSS count < BOS count on the same 5m window
  const bosCount5m = detectPatternsForDrill('bos-close', clean5m, 5).length;
  const mssCount5m = detectPatternsForDrill('mss-choch', clean5m, 5).length;
  assert.ok(
    mssCount5m > 0 && mssCount5m < bosCount5m,
    `Expected MSS count (${mssCount5m}) < BOS count (${bosCount5m}) on 5m`,
  );

  const checkNoRollGaps = (pool: readonly OhlcvBar[], idx: number, context: string) => {
    const start = Math.max(0, idx - 14);
    let trSum = 0;
    let count = 0;
    for (let k = start; k < idx; k++) {
      const pc = k > 0 ? pool[k - 1].close : pool[k].open;
      trSum += Math.max(pool[k].high - pool[k].low, Math.abs(pool[k].high - pc), Math.abs(pool[k].low - pc));
      count++;
    }
    if (count >= 14) {
      const atr = trSum / count;
      const rng = pool[idx].high - pool[idx].low;
      assert.ok(rng <= 10 * atr, `${context}: roll-gap spike detected at idx=${idx} (range=${rng.toFixed(2)}, atr=${atr.toFixed(2)})`);
    }
  };

  const TRACK1_SLUGS: readonly DrillSlug[] = [
    'swing-high-low',
    'bos-close',
    'mss-choch',
    'cisd-delivery',
    'eqh-eql',
    'sweep-vs-breakout',
  ];

  let overlayChecksPassed = 0;

  for (const slug of TRACK1_SLUGS) {
    const meta = CHART_LAB_DRILLS.find((d) => d.slug === slug)!;
    const tfKey = meta.recommendedTf as '5m' | '15m';
    const tfMin = TF_MINS[tfKey];
    const pool = CLEAN_BY_TF[tfKey];
    const allTargets = detectPatternsForDrill(slug, pool, tfMin);
    assert.ok(allTargets.length >= 3, `${slug}: expected >= 3 targets on sanitized ${tfKey}`);

    // Structural & visual-data invariants on all targets
    for (const t of allTargets) {
      assert.ok(t.originBarIndex !== undefined && t.triggerBarIndex !== undefined, `${slug}: missing originBarIndex/triggerBarIndex on ${t.id}`);
      if (slug !== 'swing-high-low') {
        assert.ok(t.originBarIndex! < t.triggerBarIndex!, `${slug}: originBarIndex (${t.originBarIndex}) must be < triggerBarIndex (${t.triggerBarIndex})`);
      }
      checkNoRollGaps(pool, t.originBarIndex!, `${slug} origin`);
      checkNoRollGaps(pool, t.triggerBarIndex!, `${slug} trigger`);
    }

    // Window around midpoint target
    const midTarget = allTargets[Math.floor(allTargets.length / 2)];
    const wStart = Math.max(0, midTarget.startIndex - 70);
    const wEnd = Math.min(pool.length, midTarget.endIndex + 70);
    const winBars = pool.slice(wStart, wEnd);
    const winTargets = detectPatternsForDrill(slug, winBars, tfMin);
    assert.ok(winTargets.length >= 1, `${slug}: window has 0 targets`);

    const ghost = buildGhostExampleOverlay(winTargets, new Set());
    assert.ok(ghost.overlay, `${slug}: 1 Example overlay is null`);
    assert.ok(ghost.overlay!.anatomySteps && ghost.overlay!.anatomySteps.length === 3, `${slug}: 1 Example must have 3 anatomySteps`);
    for (const st of ghost.overlay!.anatomySteps!) {
      assert.ok(st.text.trim().length > 0, `${slug}: empty anatomyStep text`);
      assert.ok(!/\bbar\s+\d+\b/i.test(st.text), `${slug}: raw bar index leaked into anatomyStep: ${st.text}`);
    }
    assert.ok(!/\bbar\s+\d+\b/i.test(ghost.note), `${slug}: raw bar index leaked into 1 Example note: ${ghost.note}`);
    assert.ok(!/\bbar\s+\d+\b/i.test(ghost.overlay!.label ?? ''), `${slug}: raw bar index leaked into 1 Example label: ${ghost.overlay!.label}`);

    const xray = buildXrayOverlays(slug, winTargets, new Set(), winBars[0].time, winBars[winBars.length - 1].time);
    assert.ok(xray.overlays.length >= 1, `${slug}: X-Ray returned 0 overlays`);

    // Simulate user drawing on EVERY 1 Example & X-Ray target (exact + ±0.5pt jitter)
    const overlaysToTest = [ghost.overlay!, ...xray.overlays];
    for (const ov of overlaysToTest) {
      assert.ok(ov.originBarIndex !== undefined && ov.triggerBarIndex !== undefined, `${slug}: overlay ${ov.id} missing bar indices`);
      const ep1 = winBars[ov.originBarIndex!].time;
      const ep2 = winBars[ov.triggerBarIndex!].time;
      const p1 = ov.price!;
      const p2 = ov.endPrice ?? p1;
      const tool: DrawingObject['tool'] = slug === 'eqh-eql' ? 'trend' : 'ray';

      const makeDraw = (id: string, pts: DrawingObject['points']): DrawingObject => ({
        id,
        tool,
        points: pts,
        fillColor: '#2563eb',
        fillOpacity: 0.14,
        borderColor: '#2563eb',
        lineWidth: 1,
        lineStyle: 'solid',
      });

      const exactPts = tool === 'trend' ? [{ epoch: ep1, price: p1 }, { epoch: ep2, price: p2 }] : [{ epoch: ep1, price: p1 }];
      const fbExact = evaluateDrawingOnChart(slug, makeDraw(`ex_${ov.id}`, exactPts), winBars, tfMin);
      assert.equal(fbExact.status, 'EXACT_MATCH', `${slug}: exact overlay ${ov.id} failed (${fbExact.status}: ${fbExact.reason})`);
      overlayChecksPassed++;

      for (const delta of [0.5, -0.5]) {
        const jitPts =
          tool === 'trend'
            ? [{ epoch: ep1, price: p1 + delta }, { epoch: ep2, price: p2 + delta }]
            : [{ epoch: ep1, price: p1 + delta }];
        const fbJit = evaluateDrawingOnChart(slug, makeDraw(`jit_${delta}_${ov.id}`, jitPts), winBars, tfMin);
        assert.ok(
          fbJit.status === 'EXACT_MATCH' || fbJit.status === 'CLOSE_EDGES',
          `${slug}: ±0.5pt jitter on ${ov.id} failed (${fbJit.status}: ${fbJit.reason})`,
        );
        overlayChecksPassed++;
      }

      if (slug === 'eqh-eql') {
        const rtlPts = [{ epoch: ep2, price: p2 }, { epoch: ep1, price: p1 }];
        const fbRtl = evaluateDrawingOnChart(slug, makeDraw(`rtl_${ov.id}`, rtlPts), winBars, tfMin);
        assert.equal(fbRtl.status, 'EXACT_MATCH', `eqh-eql: right-to-left Trend Line failed (${fbRtl.status}: ${fbRtl.reason})`);
        overlayChecksPassed++;
      }
    }
  }

  // Trap-specific diagnostic assertions
  const makeRay = (id: string, epoch: number, price: number): DrawingObject => ({
    id,
    tool: 'ray',
    points: [{ epoch, price }],
    fillColor: '#2563eb',
    fillOpacity: 0.14,
    borderColor: '#2563eb',
    lineWidth: 1,
    lineStyle: 'solid',
  });

  // 1. bos-close traps: unbroken swing + wick-only sweep
  {
    // Unbroken swing: last 3-bar swing high in clean5m that is never broken by close
    const bosTargets = detectPatternsForDrill('bos-close', clean5m, 5);
    const bosPrices = new Set(bosTargets.map((b) => `${b.startEpoch}_${b.price}`));
    const swings = detectPatternsForDrill('swing-high-low', clean5m, 5);
    const unbroken = [...swings].reverse().find(
      (s) =>
        s.startIndex < clean5m.length - 2 &&
        !bosPrices.has(`${s.startEpoch}_${s.price}`) &&
        !clean5m.slice(s.startIndex + 2).some((b) => (s.direction === 'bear' ? b.close > s.price : b.close < s.price)),
    );
    assert.ok(unbroken, 'bos-close trap test: could not find an unbroken 3-bar swing');
    const fbUnbroken = evaluateDrawingOnChart('bos-close', makeRay('trap_unbroken', unbroken!.startEpoch, unbroken!.price), clean5m, 5);
    assert.match(fbUnbroken.reason, /never broken/i, `bos-close unbroken swing returned: ${fbUnbroken.reason}`);

    const sweeps = detectPatternsForDrill('sweep-vs-breakout', clean5m, 5);
    const pureSweep = sweeps.find((sw) => !bosTargets.some((b) => Math.abs(b.price - sw.price) < 4 && Math.abs(b.startEpoch - sw.startEpoch) < 3600));
    assert.ok(pureSweep, 'bos-close trap test: could not find pure sweep');
    const fbSweep = evaluateDrawingOnChart('bos-close', makeRay('trap_sweep', pureSweep!.startEpoch, pureSweep!.price), clean5m, 5);
    assert.match(fbSweep.reason, /Liquidity Sweep/i, `bos-close sweep trap returned: ${fbSweep.reason}`);
  }

  // 2. mss-choch trap: same-direction BOS
  {
    const bosTargets = detectPatternsForDrill('bos-close', clean5m, 5);
    const mssTargets = detectPatternsForDrill('mss-choch', clean5m, 5);
    const pureBos = bosTargets.find((b) => !mssTargets.some((m) => Math.abs(m.price - b.price) < 4 && Math.abs(m.startEpoch - b.startEpoch) < 3600));
    assert.ok(pureBos, 'mss-choch trap test: could not find pure BOS');
    const fbBos = evaluateDrawingOnChart('mss-choch', makeRay('trap_bos_on_mss', pureBos!.startEpoch, pureBos!.price), clean5m, 5);
    assert.match(fbBos.reason, /trend-continuation BOS/i, `mss-choch BOS trap returned: ${fbBos.reason}`);
  }

  // 3. cisd-delivery trap: candle wick click instead of Open
  {
    const cisdTargets = detectPatternsForDrill('cisd-delivery', clean5m, 5);
    const cTarget = cisdTargets.find((c) => {
      const bar = clean5m[c.startIndex];
      const wick = c.direction === 'bull' ? bar.high : bar.low;
      return Math.abs(wick - c.price) > 4;
    });
    assert.ok(cTarget, 'cisd-delivery trap test: could not find CISD target with distinct wick');
    const bar = clean5m[cTarget!.startIndex];
    const wickPrice = cTarget!.direction === 'bull' ? bar.high : bar.low;
    const fbWick = evaluateDrawingOnChart('cisd-delivery', makeRay('trap_cisd_wick', cTarget!.startEpoch, wickPrice), clean5m, 5);
    assert.match(fbWick.reason, /candle wick/i, `cisd-delivery wick trap returned: ${fbWick.reason}`);
  }

  // 4. eqh-eql traps: steep diagonal AND < 2 bars apart
  {
    const eqTarget = detectPatternsForDrill('eqh-eql', clean15m, 15)[2];
    const diagMark: DrawingObject = {
      id: 'trap_eq_diag',
      tool: 'trend',
      points: [{ epoch: eqTarget.startEpoch, price: eqTarget.price }, { epoch: eqTarget.endEpoch, price: eqTarget.price + 80 }],
      fillColor: '#2563eb',
      fillOpacity: 0.14,
      borderColor: '#2563eb',
      lineWidth: 1,
      lineStyle: 'solid',
    };
    const fbDiag = evaluateDrawingOnChart('eqh-eql', diagMark, clean15m, 15);
    assert.match(fbDiag.reason, /steep\/diagonal/i, `eqh-eql diagonal trap returned: ${fbDiag.reason}`);

    const adjMark: DrawingObject = {
      ...diagMark,
      id: 'trap_eq_adj',
      points: [{ epoch: clean15m[50].time, price: clean15m[50].high }, { epoch: clean15m[51].time, price: clean15m[50].high }],
    };
    const fbAdj = evaluateDrawingOnChart('eqh-eql', adjMark, clean15m, 15);
    assert.match(fbAdj.reason, /< 2 bars apart/i, `eqh-eql < 2 bars trap returned: ${fbAdj.reason}`);
  }

  // 5. sweep-vs-breakout trap: body-close BOS
  {
    const bosTargets = detectPatternsForDrill('bos-close', clean5m, 5);
    const sweeps = detectPatternsForDrill('sweep-vs-breakout', clean5m, 5);
    const pureBos = bosTargets.find((b) => !sweeps.some((s) => Math.abs(s.price - b.price) < 4 && Math.abs(s.startEpoch - b.startEpoch) < 3600));
    assert.ok(pureBos, 'sweep-vs-breakout trap test: could not find pure BOS');
    const fbBosOnSweep = evaluateDrawingOnChart('sweep-vs-breakout', makeRay('trap_bos_on_sweep', pureBos!.startEpoch, pureBos!.price), clean5m, 5);
    assert.match(fbBosOnSweep.reason, /BOS breakout/i, `sweep-vs-breakout BOS trap returned: ${fbBosOnSweep.reason}`);
  }

  console.log(`Track 1 deep verification passed: ${overlayChecksPassed} Example/X-Ray overlay checks (100% pass), MSS (${mssCount5m}) < BOS (${bosCount5m}), all invariants & 7 trap diagnostics verified.`);
}
