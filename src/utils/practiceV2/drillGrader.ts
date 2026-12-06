import type { Pair } from '../../data/bilingual';
import type {
  DrillBoard,
  DrillTarget,
  GradeResult,
  NearMissRule,
  OhlcBar,
  TargetMatchResult,
  UserMark,
} from '../../types/practiceV2';

export function timeToBarIndex(bars: readonly OhlcBar[], time: number): number {
  if (!bars.length) return 0;
  let lo = 0;
  let hi = bars.length - 1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (bars[mid].time < time) lo = mid + 1;
    else hi = mid;
  }
  if (lo > 0 && Math.abs(bars[lo - 1].time - time) < Math.abs(bars[lo].time - time)) {
    return lo - 1;
  }
  return lo;
}

function inRange(val: number, range: readonly [number, number] | undefined): boolean {
  if (!range) return true;
  const lo = Math.min(range[0], range[1]);
  const hi = Math.max(range[0], range[1]);
  return val >= lo && val <= hi;
}

function normalizeBox(mark: Extract<UserMark, { tool: 'box' }>) {
  return {
    s: Math.min(mark.startTime, mark.endTime),
    e: Math.max(mark.startTime, mark.endTime),
    top: Math.max(mark.topPrice, mark.bottomPrice),
    bot: Math.min(mark.topPrice, mark.bottomPrice),
  };
}

function matchesNearMissRule(mark: UserMark, rule: NearMissRule): boolean {
  const m = rule.match;
  if (m.tool && mark.tool !== m.tool) return false;
  if (mark.tool === 'point') {
    return inRange(mark.time, m.timeRange) && inRange(mark.price, m.priceRange);
  }
  if (mark.tool === 'ray') {
    return (
      inRange(mark.startTime, m.startTimeRange ?? m.timeRange) &&
      inRange(mark.price, m.priceRange)
    );
  }
  const { s, e, top, bot } = normalizeBox(mark);
  return (
    inRange(s, m.startTimeRange) &&
    inRange(e, m.endTimeRange) &&
    inRange(top, m.topPriceRange) &&
    inRange(bot, m.bottomPriceRange)
  );
}

interface CandidateMatch {
  exact: boolean;
  nearMiss: boolean;
  deltaTicks: number;
  barDelta: number;
  score: number;
}

function evaluatePair(
  mark: UserMark,
  target: DrillTarget,
  bars: readonly OhlcBar[],
  tickSize: number,
): CandidateMatch | null {
  if (mark.tool !== target.tool) return null;
  const safeTick = tickSize > 0 ? tickSize : 0.0001;

  if (mark.tool === 'point' && target.tool === 'point') {
    const barTol = target.barTolerance ?? 1;
    const priceTol = target.priceTolerance ?? safeTick * 4;
    const mBar = timeToBarIndex(bars, mark.time);
    const tBar = timeToBarIndex(bars, target.time ?? mark.time);
    const tPrice = target.price ?? 0;
    const barDelta = Math.abs(mBar - tBar);
    const priceDiff = Math.abs(mark.price - tPrice);
    const exact = barDelta <= barTol && priceDiff <= priceTol + 1e-9;
    const nearMiss =
      !exact &&
      barDelta <= Math.max(3, barTol + 2) &&
      priceDiff <= priceTol * 3 + 1e-9;
    return {
      exact,
      nearMiss,
      deltaTicks: Math.round(priceDiff / safeTick),
      barDelta,
      score: barDelta * 10 + priceDiff / safeTick,
    };
  }

  if (mark.tool === 'ray' && target.tool === 'ray') {
    const barTol = target.barTolerance ?? 4;
    const priceTol = target.priceTolerance ?? safeTick * 4;
    const tPrice = target.price ?? 0;
    const priceDiff = Math.abs(mark.price - tPrice);
    const barDelta =
      target.startTime != null
        ? Math.abs(timeToBarIndex(bars, mark.startTime) - timeToBarIndex(bars, target.startTime))
        : 0;
    const exact = barDelta <= barTol && priceDiff <= priceTol + 1e-9;
    const nearMiss =
      !exact &&
      barDelta <= Math.max(6, barTol + 3) &&
      priceDiff <= priceTol * 3 + 1e-9;
    return {
      exact,
      nearMiss,
      deltaTicks: Math.round(priceDiff / safeTick),
      barDelta,
      score: barDelta * 2 + priceDiff / safeTick,
    };
  }

  if (mark.tool === 'box' && target.tool === 'box') {
    const { s, e, top, bot } = normalizeBox(mark);
    const barTol = target.barTolerance ?? 2;
    const mStart = timeToBarIndex(bars, s);
    const mEnd = timeToBarIndex(bars, e);
    const tStart = timeToBarIndex(bars, target.startTime ?? s);
    const tEnd = timeToBarIndex(bars, target.endTime ?? e);
    const tTop = target.topPrice ?? 0;
    const tBot = target.bottomPrice ?? 0;
    const targetHeight = Math.max(safeTick, tTop - tBot);
    const effectivePriceTol = Math.max(
      target.priceTolerance ?? safeTick * 4,
      targetHeight * 0.28,
    );

    const ds = Math.abs(mStart - tStart);
    const startOk = ds <= Math.max(2, barTol);
    // Allow extending an FVG zone box rightward in time past Candle 3
    const endOk = mEnd >= tEnd - 1;
    const dTop = Math.abs(top - tTop);
    const dBot = Math.abs(bot - tBot);
    const maxPriceDiff = Math.max(dTop, dBot);

    const overlapHeight = Math.max(0, Math.min(top, tTop) - Math.max(bot, tBot));
    const unionHeight = Math.max(safeTick, Math.max(top, tTop) - Math.min(bot, tBot));
    const vIoU = overlapHeight / unionHeight;

    const exact =
      startOk &&
      endOk &&
      ((dTop <= effectivePriceTol + 1e-9 && dBot <= effectivePriceTol + 1e-9) ||
        vIoU >= 0.62);
    const nearMiss =
      !exact &&
      ds <= Math.max(4, barTol + 2) &&
      mEnd >= tEnd - 2 &&
      (vIoU >= 0.35 ||
        (dTop <= effectivePriceTol * 2.5 + 1e-9 &&
          dBot <= effectivePriceTol * 2.5 + 1e-9));
    return {
      exact,
      nearMiss,
      deltaTicks: Math.round(maxPriceDiff / safeTick),
      barDelta: endOk ? ds : Math.max(ds, tEnd - mEnd),
      score: ds * 5 + (dTop + dBot) / safeTick,
    };
  }

  return null;
}

function tickDeltaPair(deltaTicks: number, barDelta: number): Pair {
  if (deltaTicks > 0 && barDelta > 0) {
    return [
      `Close, but your mark is ${deltaTicks} tick${deltaTicks === 1 ? '' : 's'} and ${barDelta} bar${barDelta === 1 ? '' : 's'} off the reference.`,
      `قریب ہیں، لیکن آپ کا نشان اصل حوالے سے ${deltaTicks} ٹِک اور ${barDelta} کینڈل دور ہے۔`,
    ];
  }
  if (deltaTicks > 0) {
    return [
      `Close, but your price level is ${deltaTicks} tick${deltaTicks === 1 ? '' : 's'} from the exact anchor.`,
      `قریب ہیں، لیکن آپ کی قیمت اصل نقطے سے ${deltaTicks} ٹِک دور ہے۔`,
    ];
  }
  return [
    `Right price zone, but ${barDelta} bar${barDelta === 1 ? '' : 's'} off the anchor candle.`,
    `قیمت کا زون درست ہے، مگر اصل کینڈل سے ${barDelta} کینڈل کا فرق ہے۔`,
  ];
}

export function gradeDrillBoard(
  board: DrillBoard,
  marks: readonly UserMark[],
  claimedNoSetup: boolean,
): GradeResult {
  const requiredCount = board.targets.length;

  // Trap / no-setup boards
  if (requiredCount === 0) {
    if (claimedNoSetup && marks.length === 0) {
      return {
        tier: 'pass',
        matchedCount: 0,
        requiredCount: 0,
        headline: ['Correct — No Valid Setup', 'درست — کوئی موزوں سیٹ اپ نہیں'],
        detail: board.passFeedback,
        targetResults: [],
        matchedMarkIds: [],
        nearMissMarkIds: [],
        wrongMarkIds: [],
        isNoSetupCorrect: true,
      };
    }

    if (claimedNoSetup && marks.length > 0) {
      return {
        tier: 'near_miss',
        matchedCount: 0,
        requiredCount: 0,
        headline: ['Clear Marks to Confirm', 'تصدیق کے لیے نشانات صاف کریں'],
        detail: [
          'You selected No Valid Setup while marks remain on the chart. Reset or remove your marks and check again.',
          'آپ نے "کوئی موزوں سیٹ اپ نہیں" چنا ہے جبکہ چارٹ پر نشانات موجود ہیں۔ نشانات ہٹا کر دوبارہ جانچیں۔',
        ],
        targetResults: [],
        matchedMarkIds: [],
        nearMissMarkIds: marks.map((m) => m.id),
        wrongMarkIds: [],
      };
    }

    const matchedRuleMarkIds: string[] = [];
    let matchedRule: NearMissRule | undefined;
    for (const mark of marks) {
      const rule = board.nearMissRules?.find((r) => matchesNearMissRule(mark, r));
      if (rule) {
        matchedRuleMarkIds.push(mark.id);
        if (!matchedRule) matchedRule = rule;
      }
    }

    if (matchedRule) {
      return {
        tier: 'near_miss',
        matchedCount: 0,
        requiredCount: 0,
        headline: ['Watch the Trap Condition', 'جال کی شرط پر غور کریں'],
        detail: matchedRule.feedback,
        targetResults: [],
        matchedMarkIds: [],
        nearMissMarkIds: matchedRuleMarkIds,
        wrongMarkIds: marks
          .filter((m) => !matchedRuleMarkIds.includes(m.id))
          .map((m) => m.id),
      };
    }

    return {
      tier: 'wrong',
      matchedCount: 0,
      requiredCount: 0,
      headline: ['Not Quite — Re-check the Rule', 'درست نہیں — شرط دوبارہ جانچیں'],
      detail: board.wrongFeedback,
      targetResults: [],
      matchedMarkIds: [],
      nearMissMarkIds: [],
      wrongMarkIds: marks.map((m) => m.id),
    };
  }

  // Standard target boards
  if (claimedNoSetup) {
    return {
      tier: 'wrong',
      matchedCount: 0,
      requiredCount,
      headline: ['A Valid Setup Is Present', 'موزوں سیٹ اپ موجود ہے'],
      detail: board.wrongFeedback,
      targetResults: board.targets.map((t) => ({
        targetId: t.id,
        status: 'missing',
      })),
      matchedMarkIds: [],
      nearMissMarkIds: [],
      wrongMarkIds: marks.map((m) => m.id),
    };
  }

  const exactPairs: {
    tIdx: number;
    mIdx: number;
    evalRes: CandidateMatch;
  }[] = [];

  for (let tIdx = 0; tIdx < board.targets.length; tIdx++) {
    for (let mIdx = 0; mIdx < marks.length; mIdx++) {
      const evalRes = evaluatePair(
        marks[mIdx],
        board.targets[tIdx],
        board.bars,
        board.tickSize,
      );
      if (evalRes?.exact) {
        exactPairs.push({ tIdx, mIdx, evalRes });
      }
    }
  }
  exactPairs.sort((a, b) => a.evalRes.score - b.evalRes.score);

  const matchedTargets = new Map<number, number>();
  const usedMarks = new Set<number>();

  for (const pair of exactPairs) {
    if (!matchedTargets.has(pair.tIdx) && !usedMarks.has(pair.mIdx)) {
      matchedTargets.set(pair.tIdx, pair.mIdx);
      usedMarks.add(pair.mIdx);
    }
  }

  const matchedMarkIds = [...usedMarks].map((idx) => marks[idx].id);
  const matchedCount = matchedTargets.size;

  if (matchedCount === requiredCount && marks.length === requiredCount) {
    return {
      tier: 'pass',
      matchedCount,
      requiredCount,
      headline: ['Rule Verified', 'شرط کی تصدیق ہو گئی'],
      detail: board.passFeedback,
      targetResults: board.targets.map((t, tIdx) => ({
        targetId: t.id,
        markId: marks[matchedTargets.get(tIdx)!].id,
        status: 'matched',
      })),
      matchedMarkIds,
      nearMissMarkIds: [],
      wrongMarkIds: [],
    };
  }

  const nearMissMarkIds: string[] = [];
  const wrongMarkIds: string[] = [];
  let firstRuleFeedback: Pair | undefined;
  let bestProximity: { deltaTicks: number; barDelta: number; targetId: string; markId: string } | undefined;

  const targetResults: TargetMatchResult[] = board.targets.map((t, tIdx) => {
    const mIdx = matchedTargets.get(tIdx);
    if (mIdx !== undefined) {
      return { targetId: t.id, markId: marks[mIdx].id, status: 'matched' };
    }
    return { targetId: t.id, status: 'missing' };
  });

  for (let mIdx = 0; mIdx < marks.length; mIdx++) {
    if (usedMarks.has(mIdx)) continue;
    const mark = marks[mIdx];

    const rule = board.nearMissRules?.find((r) => matchesNearMissRule(mark, r));
    if (rule) {
      nearMissMarkIds.push(mark.id);
      if (!firstRuleFeedback) firstRuleFeedback = rule.feedback;
      continue;
    }

    let bestNear: { tIdx: number; evalRes: CandidateMatch } | undefined;
    for (let tIdx = 0; tIdx < board.targets.length; tIdx++) {
      if (matchedTargets.has(tIdx)) continue;
      const evalRes = evaluatePair(
        mark,
        board.targets[tIdx],
        board.bars,
        board.tickSize,
      );
      if (evalRes?.nearMiss) {
        if (!bestNear || evalRes.score < bestNear.evalRes.score) {
          bestNear = { tIdx, evalRes };
        }
      }
    }

    if (bestNear) {
      nearMissMarkIds.push(mark.id);
      const tResult = targetResults[bestNear.tIdx];
      if (tResult.status === 'missing') {
        tResult.status = 'near_miss';
        tResult.markId = mark.id;
        tResult.deltaTicks = bestNear.evalRes.deltaTicks;
      }
      if (!bestProximity) {
        bestProximity = {
          deltaTicks: bestNear.evalRes.deltaTicks,
          barDelta: bestNear.evalRes.barDelta,
          targetId: board.targets[bestNear.tIdx].id,
          markId: mark.id,
        };
      }
    } else {
      wrongMarkIds.push(mark.id);
    }
  }

  if (firstRuleFeedback) {
    return {
      tier: 'near_miss',
      matchedCount,
      requiredCount,
      headline: ['Close — Check the Nuance', 'قریب ہیں — باریکی جانچیں'],
      detail: firstRuleFeedback,
      targetResults,
      matchedMarkIds,
      nearMissMarkIds,
      wrongMarkIds,
    };
  }

  if (matchedCount === requiredCount && marks.length > requiredCount) {
    const extra = marks.length - requiredCount;
    return {
      tier: 'near_miss',
      matchedCount,
      requiredCount,
      headline: ['Target Found — Extra Mark Placed', 'ہدف مل گیا — اضافی نشان ہٹائیں'],
      detail: [
        `You found all ${requiredCount} required target${requiredCount === 1 ? '' : 's'}, plus ${extra} extra mark${extra === 1 ? '' : 's'}. Remove the extra mark${extra === 1 ? '' : 's'} to pass.`,
        `آپ نے تمام ${requiredCount} مطلوبہ اہداف درست لگائے، مگر ${extra} اضافی نشان موجود ہے۔ مکمل کامیابی کے لیے اضافی نشان ہٹائیں۔`,
      ],
      targetResults,
      matchedMarkIds,
      nearMissMarkIds,
      wrongMarkIds,
    };
  }

  if (bestProximity) {
    return {
      tier: 'near_miss',
      matchedCount,
      requiredCount,
      headline: ['Close — Refine Precision', 'قریب ہیں — درستگی بہتر بنائیں'],
      detail: tickDeltaPair(bestProximity.deltaTicks, bestProximity.barDelta),
      targetResults,
      matchedMarkIds,
      nearMissMarkIds,
      wrongMarkIds,
    };
  }

  if (matchedCount > 0 && matchedCount < requiredCount) {
    const remaining = requiredCount - matchedCount;
    return {
      tier: 'near_miss',
      matchedCount,
      requiredCount,
      headline: [
        `${matchedCount} of ${requiredCount} Verified`,
        `${requiredCount} میں سے ${matchedCount} کی تصدیق ہو گئی`,
      ],
      detail: [
        `Keep the verified mark and locate the remaining ${remaining} target${remaining === 1 ? '' : 's'}.`,
        `درست نشان برقرار رکھیں اور باقی ${remaining} ہدف تلاش کریں۔`,
      ],
      targetResults,
      matchedMarkIds,
      nearMissMarkIds,
      wrongMarkIds,
    };
  }

  return {
    tier: 'wrong',
    matchedCount,
    requiredCount,
    headline: ['Not Quite — Inspect the Structure', 'درست نہیں — ڈھانچہ دوبارہ دیکھیں'],
    detail: board.wrongFeedback,
    targetResults,
    matchedMarkIds,
    nearMissMarkIds,
    wrongMarkIds,
  };
}
