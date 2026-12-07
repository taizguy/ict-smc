import fs from 'node:fs';
import { formatNyParts, type NqWave2Pool, type OhlcBar } from './fetch-nq-data';
import { gradeDrillBoard } from '../src/utils/practiceV2/drillGrader';
import type {
  ChartDrillPack,
  ContextOverlay,
  DrillBoard,
  DrillTarget,
  NearMissRule,
  UserMark,
} from '../src/types/practiceV2';
import type { Pair } from '../src/data/bilingual';

const pool: NqWave2Pool = JSON.parse(fs.readFileSync('outputs/nq-wave2-pools.json', 'utf8'));

function validateOhlc(bars: readonly OhlcBar[], label: string) {
  if (bars.length < 100) throw new Error(`${label}: too few bars (${bars.length})`);
  for (let i = 0; i < bars.length; i++) {
    const b = bars[i];
    if (![b.time, b.open, b.high, b.low, b.close].every(Number.isFinite)) {
      throw new Error(`${label}: non-finite bar at ${i}`);
    }
    if (b.low > Math.min(b.open, b.close) || b.high < Math.max(b.open, b.close)) {
      throw new Error(`${label}: invalid OHLC bounds at ${i}`);
    }
    if (i > 0 && b.time <= bars[i - 1].time) {
      throw new Error(`${label}: non-increasing time at ${i}`);
    }
  }
}

interface Swing {
  idx: number;
  time: number;
  price: number;
  kind: 'high' | 'low';
}

function findSwings(bars: readonly OhlcBar[], left = 3, right = 3): Swing[] {
  const swings: Swing[] = [];
  for (let i = left; i < bars.length - right; i++) {
    let isHigh = true;
    let isLow = true;
    for (let j = i - left; j <= i + right; j++) {
      if (j === i) continue;
      if (bars[j].high >= bars[i].high) isHigh = false;
      if (bars[j].low <= bars[i].low) isLow = false;
    }
    if (isHigh) swings.push({ idx: i, time: bars[i].time, price: bars[i].high, kind: 'high' });
    if (isLow) swings.push({ idx: i, time: bars[i].time, price: bars[i].low, kind: 'low' });
  }
  return swings;
}

interface Fvg {
  c1Idx: number;
  c2Idx: number;
  c3Idx: number;
  dir: 'bull' | 'bear';
  top: number;
  bottom: number;
  size: number;
  mitigatedAt: number | null; // first bar index >= c3Idx+1 touching inside gap
  fullFilledAt: number | null; // first bar index reaching far boundary
  bodyInvertedAt: number | null; // first bar index closing body past far boundary
  wickOnlyBeyondAt: number | null; // bar wicking past far boundary without body closing past
}

function findFvgs(bars: readonly OhlcBar[], minSize = 2.5): Fvg[] {
  const out: Fvg[] = [];
  for (let i = 2; i < bars.length - 5; i++) {
    const c1 = bars[i - 2];
    const c2 = bars[i - 1];
    const c3 = bars[i];
    if (c3.low > c1.high + minSize && c2.close > c2.open) {
      const top = c3.low;
      const bottom = c1.high;
      let mitigatedAt: number | null = null;
      let fullFilledAt: number | null = null;
      let bodyInvertedAt: number | null = null;
      let wickOnlyBeyondAt: number | null = null;
      for (let k = i + 1; k < bars.length; k++) {
        if (mitigatedAt === null && bars[k].low <= top) mitigatedAt = k;
        if (fullFilledAt === null && bars[k].low <= bottom) fullFilledAt = k;
        if (bodyInvertedAt === null && bars[k].close < bottom) bodyInvertedAt = k;
        if (wickOnlyBeyondAt === null && bars[k].low < bottom && bars[k].close >= bottom) {
          wickOnlyBeyondAt = k;
        }
      }
      out.push({
        c1Idx: i - 2,
        c2Idx: i - 1,
        c3Idx: i,
        dir: 'bull',
        top,
        bottom,
        size: Number((top - bottom).toFixed(2)),
        mitigatedAt,
        fullFilledAt,
        bodyInvertedAt,
        wickOnlyBeyondAt,
      });
    } else if (c3.high < c1.low - minSize && c2.close < c2.open) {
      const top = c1.low;
      const bottom = c3.high;
      let mitigatedAt: number | null = null;
      let fullFilledAt: number | null = null;
      let bodyInvertedAt: number | null = null;
      let wickOnlyBeyondAt: number | null = null;
      for (let k = i + 1; k < bars.length; k++) {
        if (mitigatedAt === null && bars[k].high >= bottom) mitigatedAt = k;
        if (fullFilledAt === null && bars[k].high >= top) fullFilledAt = k;
        if (bodyInvertedAt === null && bars[k].close > top) bodyInvertedAt = k;
        if (wickOnlyBeyondAt === null && bars[k].high > top && bars[k].close <= top) {
          wickOnlyBeyondAt = k;
        }
      }
      out.push({
        c1Idx: i - 2,
        c2Idx: i - 1,
        c3Idx: i,
        dir: 'bear',
        top,
        bottom,
        size: Number((top - bottom).toFixed(2)),
        mitigatedAt,
        fullFilledAt,
        bodyInvertedAt,
        wickOnlyBeyondAt,
      });
    }
  }
  return out;
}

function buildSessionOverlays(bars: readonly OhlcBar[]): ContextOverlay[] {
  const ranges: Record<'asia' | 'london' | 'ny', { start?: number; end?: number }> = {
    asia: {},
    london: {},
    ny: {},
  };
  for (const b of bars) {
    const m = formatNyParts(b.time).minutesOfDay;
    if (m >= 1200 || m < 60) {
      ranges.asia.start ??= b.time;
      ranges.asia.end = b.time;
    } else if (m >= 120 && m < 300) {
      ranges.london.start ??= b.time;
      ranges.london.end = b.time;
    } else if (m >= 480 && m < 720) {
      ranges.ny.start ??= b.time;
      ranges.ny.end = b.time;
    }
  }
  const overlays: ContextOverlay[] = [];
  if (ranges.asia.start && ranges.asia.end && ranges.asia.end > ranges.asia.start) {
    overlays.push({
      kind: 'session',
      label: ['Asia Range', 'ایشیا رینج'],
      startTime: ranges.asia.start,
      endTime: ranges.asia.end,
      tone: 'asia',
    });
  }
  if (ranges.london.start && ranges.london.end && ranges.london.end > ranges.london.start) {
    overlays.push({
      kind: 'session',
      label: ['London Session', 'لندن سیشن'],
      startTime: ranges.london.start,
      endTime: ranges.london.end,
      tone: 'london',
    });
  }
  if (ranges.ny.start && ranges.ny.end && ranges.ny.end > ranges.ny.start) {
    overlays.push({
      kind: 'session',
      label: ['NY AM Session', 'نیویارک AM'],
      startTime: ranges.ny.start,
      endTime: ranges.ny.end,
      tone: 'ny',
    });
  }
  return overlays;
}

// Track used [startTime, endTime] across ALL 36 boards so zero sessions overlap
const usedIntervals: Array<[number, number]> = [];
function isFreeInterval(bars: readonly OhlcBar[]): boolean {
  const s = bars[0].time;
  const e = bars[bars.length - 1].time;
  return !usedIntervals.some(([us, ue]) => Math.max(s, us) <= Math.min(e, ue));
}
function claimInterval(bars: readonly OhlcBar[]) {
  usedIntervals.push([bars[0].time, bars[bars.length - 1].time]);
}

function makeWindows(sourceBars: readonly OhlcBar[], minLen: number, maxLen: number, step = 15): OhlcBar[][] {
  // Split on gaps > 90m first so each window is contiguous intraday price action
  const segs: OhlcBar[][] = [];
  let cur: OhlcBar[] = [];
  for (const b of sourceBars) {
    if (cur.length && b.time - cur[cur.length - 1].time > 5400) {
      segs.push(cur);
      cur = [];
    }
    cur.push(b);
  }
  if (cur.length) segs.push(cur);

  const windows: OhlcBar[][] = [];
  const targetLen = Math.round((minLen + maxLen) / 2);
  for (const seg of segs) {
    for (let i = 0; i + minLen <= seg.length; i += step) {
      const len = Math.min(targetLen, seg.length - i);
      if (len >= minLen && len <= maxLen) {
        windows.push(seg.slice(i, i + len));
      }
    }
  }
  return windows;
}

function fmtP(p: number): string {
  return p.toFixed(2);
}

function nyTag(ts: number): string {
  const p = formatNyParts(ts);
  return `${p.date} ${p.clock} NY`;
}

// Candidate windows from 5m (rich multi-session coverage) and 1m (granular NY/London)
const w5m_120 = makeWindows(pool.bars5m, 110, 138, 12);
const w5m_140 = makeWindows(pool.bars5m, 125, 155, 12);
const w5m_165 = makeWindows(pool.bars5m, 148, 178, 15);
const w1m_140 = makeWindows(pool.bars1m, 125, 155, 20);
const w1m_165 = makeWindows(pool.bars1m, 145, 175, 20);

const all100_140 = [...w5m_120, ...makeWindows(pool.bars1m, 110, 138, 20)];
const all120_160 = [...w5m_140, ...w1m_140];
const all140_180 = [...w5m_165, ...w1m_165];

function pickFree<T>(
  candidates: OhlcBar[][],
  detector: (bars: OhlcBar[]) => T | null,
  label = 'board',
): { bars: OhlcBar[]; match: T } {
  for (const bars of candidates) {
    if (!isFreeInterval(bars)) continue;
    const match = detector(bars);
    if (match) {
      claimInterval(bars);
      return { bars, match };
    }
  }
  throw new Error(`Could not find free matching NQ=F window for ${label}`);
}

function verifyBoard(board: DrillBoard) {
  validateOhlc(board.bars, board.id);
  const passMarks: UserMark[] = board.targets.map((t, i) => {
    if (t.tool === 'point') {
      return { id: `verify-p-${i}`, tool: 'point', time: t.time!, price: t.price! };
    }
    if (t.tool === 'ray') {
      return { id: `verify-r-${i}`, tool: 'ray', startTime: t.startTime!, price: t.price! };
    }
    return {
      id: `verify-b-${i}`,
      tool: 'box',
      startTime: t.startTime!,
      endTime: t.endTime!,
      topPrice: t.topPrice!,
      bottomPrice: t.bottomPrice!,
    };
  });
  const res = gradeDrillBoard(board, passMarks, board.targets.length === 0 && board.allowNoSetup);
  if (res.tier !== 'pass') {
    throw new Error(`Board ${board.id} failed self-grade verification: ${res.tier} — ${res.detail[0]}`);
  }
}

// =========================================================================
// DRILL 1: bsl-ssl-pools.json (100-140 bars, Asia/London/NY overlays)
// =========================================================================
function buildBslSslPack(): ChartDrillPack {
  const boards: DrillBoard[] = [];

  // B1: Clean external BSL
  {
    const { bars, match } = pickFree(all100_140, (b) => {
      const overlays = buildSessionOverlays(b);
      if (overlays.length < 2) return null;
      const swings = findSwings(b, 4, 4).filter((s) => s.kind === 'high' && s.idx >= 15 && s.idx <= b.length - 15);
      if (swings.length < 3) return null;
      const ext = swings.reduce((a, c) => (c.price > a.price ? c : a));
      // Ensure untouched after formation
      if (b.slice(ext.idx + 1).some((x) => x.high > ext.price)) return null;
      const internal = swings.find((s) => s.idx !== ext.idx && ext.price - s.price >= 12);
      if (!internal) return null;
      return { overlays, ext, internal };
    });
    const tol = 3.5;
    boards.push({
      id: 'bsl-b1-clean',
      kind: 'clean',
      dataSource: 'historical-nq',
      title: ['Board 1 · External Buyside Liquidity (BSL)', 'بورڈ 1 · بیرونی بائے سائیڈ لیکویڈیٹی (BSL)'],
      prompt: [
        `On this NQ=F session (${nyTag(bars[0].time)}), draw a Horizontal Ray across the untouched external Buyside Liquidity (BSL) swing high at ${fmtP(match.ext.price)}.`,
        `اس NQ=F سیشن (${nyTag(bars[0].time)}) میں ${fmtP(match.ext.price)} پر موجود غیر چھوئی بیرونی BSL سوئنگ ہائی پر افقی رے لگائیں۔`,
      ],
      instrument: 'NQ=F',
      timeframe: bars[1].time - bars[0].time === 60 ? 'M1' : 'M5',
      tickSize: 0.25,
      priceDecimals: 2,
      allowedTools: ['ray'],
      allowNoSetup: false,
      bars,
      contextOverlays: match.overlays,
      targets: [
        {
          id: 'ext-bsl',
          tool: 'ray',
          label: [`External BSL (${fmtP(match.ext.price)})`, `بیرونی BSL (${fmtP(match.ext.price)})`],
          startTime: match.ext.time,
          barTolerance: 24,
          price: match.ext.price,
          priceTolerance: tol,
        },
      ],
      nearMissRules: [
        {
          id: 'internal-high',
          match: { tool: 'ray', priceRange: [match.internal.price - 4, match.internal.price + 4] },
          feedback: [
            `That ${fmtP(match.internal.price)} peak is an internal swing high inside the range. External BSL sits higher at ${fmtP(match.ext.price)}.`,
            `${fmtP(match.internal.price)} اندرونی سوئنگ ہائی ہے۔ بیرونی BSL اوپر ${fmtP(match.ext.price)} پر موجود ہے۔`,
          ],
        },
      ],
      hint1: [
        'Look for the highest untouched swing high resting above the shaded session ranges.',
        'شیڈڈ سیشن رینج کے اوپر سب سے بلند غیر چھوئی سوئنگ ہائی تلاش کریں۔',
      ],
      hint2: [
        `Anchor the Horizontal Ray at ${fmtP(match.ext.price)}.`,
        `افقی رے کو ${fmtP(match.ext.price)} پر لگائیں۔`,
      ],
      spotlightRange: { startBar: Math.max(0, match.ext.idx - 8), endBar: Math.min(bars.length - 1, match.ext.idx + 8) },
      passFeedback: [
        `Verified: ${fmtP(match.ext.price)} is the untouched external Buyside Liquidity pool resting above the session.`,
        `تصدیق شدہ: ${fmtP(match.ext.price)} سیشن کے اوپر غیر چھوئی بیرونی BSL لیکویڈیٹی ہے۔`,
      ],
      wrongFeedback: [
        `Place the Horizontal Ray on the highest untouched swing high (${fmtP(match.ext.price)}), not an internal minor peak.`,
        `اندرونی چھوٹی چوٹی کے بجائے سب سے بلند غیر چھوئی سوئنگ ہائی (${fmtP(match.ext.price)}) پر رے لگائیں۔`,
      ],
      solutionSummary: [
        `External BSL rests at ${fmtP(match.ext.price)}.`,
        `بیرونی BSL سطح ${fmtP(match.ext.price)} پر ہے۔`,
      ],
    });
  }

  // B2: Clean external SSL
  {
    const { bars, match } = pickFree(all100_140, (b) => {
      const overlays = buildSessionOverlays(b);
      if (overlays.length < 2) return null;
      const swings = findSwings(b, 4, 4).filter((s) => s.kind === 'low' && s.idx >= 15 && s.idx <= b.length - 15);
      if (swings.length < 3) return null;
      const ext = swings.reduce((a, c) => (c.price < a.price ? c : a));
      if (b.slice(ext.idx + 1).some((x) => x.low < ext.price)) return null;
      const internal = swings.find((s) => s.idx !== ext.idx && s.price - ext.price >= 12);
      if (!internal) return null;
      return { overlays, ext, internal };
    });
    boards.push({
      id: 'bsl-b2-ssl',
      kind: 'clean',
      dataSource: 'historical-nq',
      title: ['Board 2 · External Sellside Liquidity (SSL)', 'بورڈ 2 · بیرونی سیل سائیڈ لیکویڈیٹی (SSL)'],
      prompt: [
        `Mark the untouched external Sellside Liquidity (SSL) swing low at ${fmtP(match.ext.price)} with a Horizontal Ray.`,
        `${fmtP(match.ext.price)} پر موجود غیر چھوئی بیرونی SSL سوئنگ لو کو افقی رے سے نشان زد کریں۔`,
      ],
      instrument: 'NQ=F',
      timeframe: bars[1].time - bars[0].time === 60 ? 'M1' : 'M5',
      tickSize: 0.25,
      priceDecimals: 2,
      allowedTools: ['ray'],
      allowNoSetup: false,
      bars,
      contextOverlays: match.overlays,
      targets: [
        {
          id: 'ext-ssl',
          tool: 'ray',
          label: [`External SSL (${fmtP(match.ext.price)})`, `بیرونی SSL (${fmtP(match.ext.price)})`],
          startTime: match.ext.time,
          barTolerance: 24,
          price: match.ext.price,
          priceTolerance: 3.5,
        },
      ],
      nearMissRules: [
        {
          id: 'internal-low',
          match: { tool: 'ray', priceRange: [match.internal.price - 4, match.internal.price + 4] },
          feedback: [
            `${fmtP(match.internal.price)} is an internal higher low. External SSL sits lower at ${fmtP(match.ext.price)}.`,
            `${fmtP(match.internal.price)} ایک اندرونی لو ہے۔ بیرونی SSL نیچے ${fmtP(match.ext.price)} پر ہے۔`,
          ],
        },
      ],
      hint1: [
        'Scan for the lowest untouched swing low beneath the session structure.',
        'سیشن ڈھانچے کے نیچے سب سے نچلی غیر چھوئی سوئنگ لو تلاش کریں۔',
      ],
      hint2: [
        `Anchor the Horizontal Ray at ${fmtP(match.ext.price)}.`,
        `افقی رے ${fmtP(match.ext.price)} پر لگائیں۔`,
      ],
      spotlightRange: { startBar: Math.max(0, match.ext.idx - 8), endBar: Math.min(bars.length - 1, match.ext.idx + 8) },
      passFeedback: [
        `Verified: ${fmtP(match.ext.price)} marks the untouched external Sellside Liquidity pool.`,
        `تصدیق شدہ: ${fmtP(match.ext.price)} غیر چھوئی بیرونی SSL لیکویڈیٹی کی سطح ہے۔`,
      ],
      wrongFeedback: [
        `Place the Horizontal Ray on the lowest untouched swing low (${fmtP(match.ext.price)}).`,
        `سب سے نچلی غیر چھوئی سوئنگ لو (${fmtP(match.ext.price)}) پر افقی رے لگائیں۔`,
      ],
      solutionSummary: [
        `External SSL rests at ${fmtP(match.ext.price)}.`,
        `بیرونی SSL سطح ${fmtP(match.ext.price)} پر ہے۔`,
      ],
    });
  }

  // B3: Dual External BSL + SSL
  {
    const { bars, match } = pickFree(all100_140, (b) => {
      const overlays = buildSessionOverlays(b);
      if (overlays.length < 2) return null;
      const highs = findSwings(b, 4, 4).filter((s) => s.kind === 'high' && s.idx >= 12 && s.idx <= b.length - 15);
      const lows = findSwings(b, 4, 4).filter((s) => s.kind === 'low' && s.idx >= 12 && s.idx <= b.length - 15);
      if (!highs.length || !lows.length) return null;
      const extH = highs.reduce((a, c) => (c.price > a.price ? c : a));
      const extL = lows.reduce((a, c) => (c.price < a.price ? c : a));
      if (b.slice(extH.idx + 1).some((x) => x.high > extH.price)) return null;
      if (b.slice(extL.idx + 1).some((x) => x.low < extL.price)) return null;
      if (extH.price - extL.price < 25) return null;
      return { overlays, extH, extL };
    });
    boards.push({
      id: 'bsl-b3-dual',
      kind: 'nuance',
      dataSource: 'historical-nq',
      title: ['Board 3 · Framing Both External Pools (BSL & SSL)', 'بورڈ 3 · دونوں بیرونی پولز (BSL اور SSL)'],
      prompt: [
        `Frame the session dealing perimeter by placing two Horizontal Rays: one at external BSL (${fmtP(match.extH.price)}) and one at external SSL (${fmtP(match.extL.price)}).`,
        `سیشن کی حدود متعین کرنے کے لیے دو افقی رے لگائیں: ایک بیرونی BSL (${fmtP(match.extH.price)}) اور ایک بیرونی SSL (${fmtP(match.extL.price)}) پر۔`,
      ],
      instrument: 'NQ=F',
      timeframe: bars[1].time - bars[0].time === 60 ? 'M1' : 'M5',
      tickSize: 0.25,
      priceDecimals: 2,
      allowedTools: ['ray'],
      allowNoSetup: false,
      bars,
      contextOverlays: match.overlays,
      targets: [
        {
          id: 'dual-bsl',
          tool: 'ray',
          label: [`External BSL (${fmtP(match.extH.price)})`, `بیرونی BSL (${fmtP(match.extH.price)})`],
          startTime: match.extH.time,
          barTolerance: 24,
          price: match.extH.price,
          priceTolerance: 4,
        },
        {
          id: 'dual-ssl',
          tool: 'ray',
          label: [`External SSL (${fmtP(match.extL.price)})`, `بیرونی SSL (${fmtP(match.extL.price)})`],
          startTime: match.extL.time,
          barTolerance: 24,
          price: match.extL.price,
          priceTolerance: 4,
        },
      ],
      hint1: [
        'Identify the extreme untouched ceiling and extreme untouched floor of the session.',
        'سیشن کی سب سے اوپری اور سب سے نچلی غیر چھوئی حد تلاش کریں۔',
      ],
      hint2: [
        `Place one Ray at ${fmtP(match.extH.price)} and the second Ray at ${fmtP(match.extL.price)}.`,
        `ایک رے ${fmtP(match.extH.price)} پر اور دوسری ${fmtP(match.extL.price)} پر لگائیں۔`,
      ],
      spotlightRange: {
        startBar: Math.min(match.extH.idx, match.extL.idx),
        endBar: Math.max(match.extH.idx, match.extL.idx),
      },
      passFeedback: [
        `Verified: ${fmtP(match.extH.price)} (BSL) and ${fmtP(match.extL.price)} (SSL) define the external liquidity perimeter.`,
        `تصدیق شدہ: ${fmtP(match.extH.price)} (BSL) اور ${fmtP(match.extL.price)} (SSL) بیرونی لیکویڈیٹی کی حدود ہیں۔`,
      ],
      wrongFeedback: [
        `Draw exactly two Rays at the extreme untouched BSL (${fmtP(match.extH.price)}) and SSL (${fmtP(match.extL.price)}).`,
        `عین دو افقی رے بیرونی BSL (${fmtP(match.extH.price)}) اور SSL (${fmtP(match.extL.price)}) پر لگائیں۔`,
      ],
      solutionSummary: [
        `BSL at ${fmtP(match.extH.price)} and SSL at ${fmtP(match.extL.price)}.`,
        `BSL ${fmtP(match.extH.price)} پر اور SSL ${fmtP(match.extL.price)} پر۔`,
      ],
    });
  }

  // B4: Selection — One side already swept, mark remaining untouched external pool
  {
    const { bars, match } = pickFree(all100_140, (b) => {
      const overlays = buildSessionOverlays(b);
      if (overlays.length < 2) return null;
      const highs = findSwings(b, 4, 4).filter((s) => s.kind === 'high' && s.idx >= 12 && s.idx <= b.length - 20);
      const lows = findSwings(b, 4, 4).filter((s) => s.kind === 'low' && s.idx >= 12 && s.idx <= b.length - 12);
      const sweptH = highs.find((h) => b.slice(h.idx + 1).some((x) => x.high > h.price + 2));
      const untouchedL = lows.reduce<Swing | null>((best, c) => (!best || c.price < best.price ? c : best), null);
      if (!sweptH || !untouchedL) return null;
      if (b.slice(untouchedL.idx + 1).some((x) => x.low < untouchedL.price)) return null;
      if (sweptH.price - untouchedL.price < 15) return null;
      return { overlays, sweptH, untouchedL };
    });
    boards.push({
      id: 'bsl-b4-selection',
      kind: 'selection',
      dataSource: 'historical-nq',
      title: ['Board 4 · Untouched Pool vs. Already-Swept High', 'بورڈ 4 · غیر چھوئے پول بمقابلہ سویپ شدہ ہائی'],
      prompt: [
        `The earlier swing high at ${fmtP(match.sweptH.price)} was already raided. Pin or Ray the remaining untouched external SSL at ${fmtP(match.untouchedL.price)}.`,
        `${fmtP(match.sweptH.price)} کی پچھلی سوئنگ ہائی پہلے ہی سویپ ہو چکی ہے۔ ${fmtP(match.untouchedL.price)} پر باقی غیر چھوئی بیرونی SSL پر رے لگائیں۔`,
      ],
      instrument: 'NQ=F',
      timeframe: bars[1].time - bars[0].time === 60 ? 'M1' : 'M5',
      tickSize: 0.25,
      priceDecimals: 2,
      allowedTools: ['ray', 'point'],
      allowNoSetup: false,
      bars,
      contextOverlays: [
        ...match.overlays,
        {
          kind: 'level',
          label: [`Swept High (${fmtP(match.sweptH.price)})`, `سویپ شدہ ہائی (${fmtP(match.sweptH.price)})`],
          price: match.sweptH.price,
          style: 'dashed',
        },
      ],
      targets: [
        {
          id: 'untouched-ssl',
          tool: 'ray',
          label: [`Remaining SSL (${fmtP(match.untouchedL.price)})`, `باقی SSL (${fmtP(match.untouchedL.price)})`],
          startTime: match.untouchedL.time,
          barTolerance: 24,
          price: match.untouchedL.price,
          priceTolerance: 3.5,
        },
      ],
      nearMissRules: [
        {
          id: 'marked-swept-high',
          match: { tool: 'ray', priceRange: [match.sweptH.price - 4, match.sweptH.price + 4] },
          feedback: [
            `${fmtP(match.sweptH.price)} was already swept later in the session, so those resting stops are gone. Mark the untouched SSL at ${fmtP(match.untouchedL.price)}.`,
            `${fmtP(match.sweptH.price)} پہلے ہی سویپ ہو چکی ہے، اس لیے وہ اسٹاپس نکل چکے ہیں۔ غیر چھوئی SSL ${fmtP(match.untouchedL.price)} پر رے لگائیں۔`,
          ],
        },
      ],
      hint1: [
        'Skip the dashed level that price already traded above; locate the lowest untouched swing low.',
        'جس سطح کے اوپر قیمت پہلے جا چکی اسے چھوڑیں؛ سب سے نچلی غیر چھوئی سوئنگ لو ڈھونڈیں۔',
      ],
      hint2: [
        `Draw a Horizontal Ray at ${fmtP(match.untouchedL.price)}.`,
        `${fmtP(match.untouchedL.price)} پر افقی رے لگائیں۔`,
      ],
      spotlightRange: {
        startBar: Math.max(0, match.untouchedL.idx - 8),
        endBar: Math.min(bars.length - 1, match.untouchedL.idx + 8),
      },
      passFeedback: [
        `Verified: ${fmtP(match.untouchedL.price)} remains untouched external SSL while the ${fmtP(match.sweptH.price)} pool is spent.`,
        `تصدیق شدہ: ${fmtP(match.untouchedL.price)} ابھی تک غیر چھوئی بیرونی SSL ہے۔`,
      ],
      wrongFeedback: [
        `Use Horizontal Ray on the untouched external SSL (${fmtP(match.untouchedL.price)}).`,
        `غیر چھوئی بیرونی SSL (${fmtP(match.untouchedL.price)}) پر افقی رے لگائیں۔`,
      ],
      solutionSummary: [
        `Untouched external SSL at ${fmtP(match.untouchedL.price)}.`,
        `غیر چھوئی بیرونی SSL سطح ${fmtP(match.untouchedL.price)} پر ہے۔`,
      ],
    });
  }

  // B5: Trap — Both old session highs & lows already swept inside session
  {
    const { bars, match } = pickFree(all100_140, (b) => {
      const overlays = buildSessionOverlays(b);
      if (overlays.length < 2) return null;
      const firstHalf = b.slice(0, Math.floor(b.length * 0.55));
      const secondHalf = b.slice(Math.floor(b.length * 0.55));
      const oldH = Math.max(...firstHalf.map((x) => x.high));
      const oldL = Math.min(...firstHalf.map((x) => x.low));
      const sweptH = secondHalf.some((x) => x.high > oldH + 2);
      const sweptL = secondHalf.some((x) => x.low < oldL - 2);
      if (!sweptH || !sweptL) return null;
      return { overlays, oldH, oldL };
    });
    boards.push({
      id: 'bsl-b5-trap',
      kind: 'trap',
      dataSource: 'historical-nq',
      title: ['Board 5 · Already-Cleared Pools Trap', 'بورڈ 5 · پہلے سے صاف پولز کا جال'],
      prompt: [
        `Check whether either initial half-session extreme (${fmtP(match.oldH)} high or ${fmtP(match.oldL)} low) remains untouched. If both were swept, choose No Valid Setup.`,
        `جانچیں کہ ابتدائی سیشن کی حدود (${fmtP(match.oldH)} ہائی یا ${fmtP(match.oldL)} لو) میں سے کوئی غیر چھوئی باقی ہے یا دونوں سویپ ہو گئیں۔`,
      ],
      instrument: 'NQ=F',
      timeframe: bars[1].time - bars[0].time === 60 ? 'M1' : 'M5',
      tickSize: 0.25,
      priceDecimals: 2,
      allowedTools: ['ray'],
      allowNoSetup: true,
      bars,
      contextOverlays: [
        ...match.overlays,
        { kind: 'level', label: [`Initial High (${fmtP(match.oldH)})`, `ابتدائی ہائی (${fmtP(match.oldH)})`], price: match.oldH, style: 'dashed' },
        { kind: 'level', label: [`Initial Low (${fmtP(match.oldL)})`, `ابتدائی لو (${fmtP(match.oldL)})`], price: match.oldL, style: 'dashed' },
      ],
      targets: [],
      nearMissRules: [
        {
          id: 'old-high-trap',
          match: { tool: 'ray', priceRange: [match.oldH - 4, match.oldH + 4] },
          feedback: [
            `Price already traded above ${fmtP(match.oldH)} in the second half — that BSL pool is cleared.`,
            `قیمت دوسرے حصے میں ${fmtP(match.oldH)} کے اوپر جا چکی ہے — وہ BSL صاف ہو چکی ہے۔`,
          ],
        },
        {
          id: 'old-low-trap',
          match: { tool: 'ray', priceRange: [match.oldL - 4, match.oldL + 4] },
          feedback: [
            `Price already traded below ${fmtP(match.oldL)} in the second half — that SSL pool is cleared.`,
            `قیمت دوسرے حصے میں ${fmtP(match.oldL)} کے نیچے جا چکی ہے — وہ SSL صاف ہو چکی ہے۔`,
          ],
        },
      ],
      hint1: [
        'Follow both dashed reference levels across the right half of the chart.',
        'چارٹ کے دائیں حصے میں دونوں ڈیشڈ سطحوں کو چیک کریں۔',
      ],
      hint2: [
        'Both the initial high and initial low were swept later in the session. Select No Valid Setup.',
        'ابتدائی ہائی اور لو دونوں بعد میں سویپ ہو چکیں۔ کوئی موزوں سیٹ اپ نہیں منتخب کریں۔',
      ],
      spotlightRange: { startBar: Math.floor(bars.length * 0.5), endBar: bars.length - 1 },
      passFeedback: [
        'Correct: both initial session extremes were already swept, leaving no untouched reference pool.',
        'درست: دونوں ابتدائی سیشن حدود پہلے ہی سویپ ہو چکی ہیں۔',
      ],
      wrongFeedback: [
        'Both initial session levels were already breached later in the chart. Choose No Valid Setup.',
        'دونوں ابتدائی سیشن سطحیں بعد میں ٹوٹ چکیں۔ کوئی موزوں سیٹ اپ نہیں چنیں۔',
      ],
      solutionSummary: [
        'No untouched initial pool remains; both extremes were cleared.',
        'کوئی غیر چھویا ابتدائی پول باقی نہیں؛ دونوں حدود صاف ہو گئیں۔',
      ],
    });
  }

  // B6: Historical NY AM Pin on extreme untouched BSL after London SSL sweep
  {
    const { bars, match } = pickFree(all100_140, (b) => {
      const overlays = buildSessionOverlays(b);
      if (overlays.length < 2) return null;
      const highs = findSwings(b, 4, 4).filter((s) => s.kind === 'high' && s.idx >= 15 && s.idx <= b.length - 15);
      if (!highs.length) return null;
      const ext = highs.reduce((a, c) => (c.price > a.price ? c : a));
      if (b.slice(ext.idx + 1).some((x) => x.high > ext.price)) return null;
      return { overlays, ext };
    });
    boards.push({
      id: 'bsl-b6-historical',
      kind: 'historical',
      dataSource: 'historical-nq',
      title: ['Board 6 · Pin & Ray Session External BSL', 'بورڈ 6 · سیشن بیرونی BSL پن کریں'],
      prompt: [
        `Pin the exact candle peak of the untouched external Buyside Liquidity swing high at ${fmtP(match.ext.price)}.`,
        `${fmtP(match.ext.price)} پر غیر چھوئی بیرونی BSL سوئنگ ہائی کی اصل کینڈل کی چوٹی پن کریں۔`,
      ],
      instrument: 'NQ=F',
      timeframe: bars[1].time - bars[0].time === 60 ? 'M1' : 'M5',
      tickSize: 0.25,
      priceDecimals: 2,
      allowedTools: ['point'],
      allowNoSetup: false,
      bars,
      contextOverlays: match.overlays,
      targets: [
        {
          id: 'pin-ext-bsl',
          tool: 'point',
          label: [`External BSL Peak (${fmtP(match.ext.price)})`, `بیرونی BSL چوٹی (${fmtP(match.ext.price)})`],
          time: match.ext.time,
          barTolerance: 2,
          price: match.ext.price,
          priceTolerance: 3.5,
        },
      ],
      hint1: [
        'Locate the single highest untouched swing high in this NQ=F session.',
        'اس NQ=F سیشن میں سب سے بلند غیر چھوئی سوئنگ ہائی تلاش کریں۔',
      ],
      hint2: [
        `Use Point Pin on the wick high at ${fmtP(match.ext.price)}.`,
        `${fmtP(match.ext.price)} کی وِک ہائی پر پوائنٹ پن لگائیں۔`,
      ],
      spotlightRange: { startBar: Math.max(0, match.ext.idx - 6), endBar: Math.min(bars.length - 1, match.ext.idx + 6) },
      passFeedback: [
        `Verified: ${fmtP(match.ext.price)} marks the untouched external BSL peak.`,
        `تصدیق شدہ: ${fmtP(match.ext.price)} غیر چھوئی بیرونی BSL چوٹی ہے۔`,
      ],
      wrongFeedback: [
        `Pin the highest untouched swing high candle peak at ${fmtP(match.ext.price)}.`,
        `سب سے بلند غیر چھوئی سوئنگ ہائی کینڈل (${fmtP(match.ext.price)}) پن کریں۔`,
      ],
      solutionSummary: [
        `External BSL peak pinned at ${fmtP(match.ext.price)}.`,
        `بیرونی BSL چوٹی ${fmtP(match.ext.price)} پر پن کی گئی۔`,
      ],
    });
  }

  boards.forEach(verifyBoard);
  return {
    slug: 'bsl-ssl-pools',
    title: ['BSL & SSL External Liquidity Pools', 'BSL اور SSL بیرونی لیکویڈیٹی پولز'],
    subtitle: [
      'Mark untouched external Buyside and Sellside Liquidity across real NQ=F Asia, London, and NY AM sessions.',
      'حقیقی NQ=F ایشیا، لندن اور نیویارک AM سیشنز میں غیر چھوئی بیرونی BSL اور SSL نشان زد کریں۔',
    ],
    chapterSlug: 'buyside-sellside-liquidity',
    chapterTitle: ['Buyside & Sellside Liquidity (BSL / SSL)', 'بائے سائیڈ اور سیل سائیڈ لیکویڈیٹی'],
    estimatedMinutes: 9,
    boards,
  };
}

// =========================================================================
// DRILL 2: eqh-eql.json (100-140 bars, Equal Highs / Equal Lows rays)
// =========================================================================
function findEqualPair(bars: readonly OhlcBar[], kind: 'high' | 'low', maxDiff = 2.5) {
  const swings = findSwings(bars, 3, 3).filter((s) => s.kind === kind && s.idx >= 8 && s.idx <= bars.length - 12);
  let best: { a: Swing; b: Swing; mid: number; diff: number } | null = null;
  for (let i = 0; i < swings.length; i++) {
    for (let j = i + 1; j < swings.length; j++) {
      const a = swings[i];
      const b = swings[j];
      if (b.idx - a.idx < 6) continue;
      const diff = Math.abs(a.price - b.price);
      if (diff > maxDiff) continue;
      // Ensure nothing between a and b broke beyond the level by > 1.5
      const between = bars.slice(a.idx + 1, b.idx);
      const top = Math.max(a.price, b.price);
      const bot = Math.min(a.price, b.price);
      const brokenBetween =
        kind === 'high'
          ? between.some((x) => x.high > top + 1.5)
          : between.some((x) => x.low < bot - 1.5);
      if (brokenBetween) continue;
      const mid = Number(((a.price + b.price) / 2).toFixed(2));
      if (!best || diff < best.diff) {
        best = { a, b, mid, diff };
      }
    }
  }
  return best;
}

function buildEqhEqlPack(): ChartDrillPack {
  const boards: DrillBoard[] = [];

  // B1: Clean EQH
  {
    const { bars, match } = pickFree(all100_140, (b) => {
      const pair = findEqualPair(b, 'high', 2.25);
      if (!pair) return null;
      const overlays = buildSessionOverlays(b);
      return { pair, overlays };
    });
    const p = match.pair;
    boards.push({
      id: 'eqh-b1-clean',
      kind: 'clean',
      dataSource: 'historical-nq',
      title: ['Board 1 · Equal Highs (EQH) Pool', 'بورڈ 1 · مساوی بلندیاں (EQH)'],
      prompt: [
        `Draw a Horizontal Ray connecting the Equal Highs (EQH) pair near ${fmtP(p.mid)} (${fmtP(p.a.price)} and ${fmtP(p.b.price)}).`,
        `${fmtP(p.mid)} کے قریب مساوی بلندیوں (${fmtP(p.a.price)} اور ${fmtP(p.b.price)}) کو ملاتی ہوئی افقی رے لگائیں۔`,
      ],
      instrument: 'NQ=F',
      timeframe: bars[1].time - bars[0].time === 60 ? 'M1' : 'M5',
      tickSize: 0.25,
      priceDecimals: 2,
      allowedTools: ['ray'],
      allowNoSetup: false,
      bars,
      contextOverlays: match.overlays,
      targets: [
        {
          id: 'eqh-1',
          tool: 'ray',
          label: [`EQH (${fmtP(p.mid)})`, `EQH (${fmtP(p.mid)})`],
          startTime: p.a.time,
          barTolerance: 24,
          price: p.mid,
          priceTolerance: 3.5,
        },
      ],
      hint1: [
        'Look for two distinct swing highs sitting within a couple of points of the exact same price.',
        'ایک ہی قیمت کے قریب دو واضح سوئنگ ہائیز تلاش کریں۔',
      ],
      hint2: [
        `Place the Horizontal Ray at ${fmtP(p.mid)} starting from the first swing high.`,
        `پہلی سوئنگ ہائی سے ${fmtP(p.mid)} پر افقی رے لگائیں۔`,
      ],
      spotlightRange: { startBar: Math.max(0, p.a.idx - 4), endBar: Math.min(bars.length - 1, p.b.idx + 4) },
      passFeedback: [
        `Verified: ${fmtP(p.a.price)} and ${fmtP(p.b.price)} form a clustered Equal Highs (EQH) liquidity pool near ${fmtP(p.mid)}.`,
        `تصدیق شدہ: ${fmtP(p.a.price)} اور ${fmtP(p.b.price)} مل کر ${fmtP(p.mid)} کے قریب EQH لیکویڈیٹی پول بناتی ہیں۔`,
      ],
      wrongFeedback: [
        `Draw a Horizontal Ray across the two matching swing highs near ${fmtP(p.mid)}.`,
        `${fmtP(p.mid)} کے قریب دو ہم سطح سوئنگ ہائیز پر افقی رے لگائیں۔`,
      ],
      solutionSummary: [
        `Equal Highs aligned near ${fmtP(p.mid)}.`,
        `مساوی بلندیاں ${fmtP(p.mid)} کے قریب ہیں۔`,
      ],
    });
  }

  // B2: Clean EQL
  {
    const { bars, match } = pickFree(all100_140, (b) => {
      const pair = findEqualPair(b, 'low', 2.25);
      if (!pair) return null;
      return { pair, overlays: buildSessionOverlays(b) };
    });
    const p = match.pair;
    boards.push({
      id: 'eqh-b2-eql',
      kind: 'clean',
      dataSource: 'historical-nq',
      title: ['Board 2 · Equal Lows (EQL) Pool', 'بورڈ 2 · مساوی پستیاں (EQL)'],
      prompt: [
        `Draw a Horizontal Ray across the Equal Lows (EQL) resting near ${fmtP(p.mid)} (${fmtP(p.a.price)} and ${fmtP(p.b.price)}).`,
        `${fmtP(p.mid)} کے قریب موجود مساوی پستیوں (${fmtP(p.a.price)} اور ${fmtP(p.b.price)}) پر افقی رے لگائیں۔`,
      ],
      instrument: 'NQ=F',
      timeframe: bars[1].time - bars[0].time === 60 ? 'M1' : 'M5',
      tickSize: 0.25,
      priceDecimals: 2,
      allowedTools: ['ray'],
      allowNoSetup: false,
      bars,
      contextOverlays: match.overlays,
      targets: [
        {
          id: 'eql-1',
          tool: 'ray',
          label: [`EQL (${fmtP(p.mid)})`, `EQL (${fmtP(p.mid)})`],
          startTime: p.a.time,
          barTolerance: 24,
          price: p.mid,
          priceTolerance: 3.5,
        },
      ],
      hint1: [
        'Find two swing lows testing the same horizontal support band within ~2 points.',
        'تقریباً 2 پوائنٹس کے اندر ایک ہی افقی سطح کو چھوتی دو سوئنگ لوز تلاش کریں۔',
      ],
      hint2: [
        `Place the Horizontal Ray at ${fmtP(p.mid)}.`,
        `${fmtP(p.mid)} پر افقی رے لگائیں۔`,
      ],
      spotlightRange: { startBar: Math.max(0, p.a.idx - 4), endBar: Math.min(bars.length - 1, p.b.idx + 4) },
      passFeedback: [
        `Verified: ${fmtP(p.a.price)} and ${fmtP(p.b.price)} form an Equal Lows (EQL) pool near ${fmtP(p.mid)}.`,
        `تصدیق شدہ: ${fmtP(p.a.price)} اور ${fmtP(p.b.price)} مل کر ${fmtP(p.mid)} پر EQL پول بناتی ہیں۔`,
      ],
      wrongFeedback: [
        `Draw a Horizontal Ray across the Equal Lows near ${fmtP(p.mid)}.`,
        `${fmtP(p.mid)} کے قریب مساوی پستیوں پر افقی رے لگائیں۔`,
      ],
      solutionSummary: [
        `Equal Lows aligned near ${fmtP(p.mid)}.`,
        `مساوی پستیاں ${fmtP(p.mid)} کے قریب ہیں۔`,
      ],
    });
  }

  // B3: Nuance — Tight EQH with distractor lower high
  {
    const { bars, match } = pickFree(all100_140, (b) => {
      const pair = findEqualPair(b, 'high', 2.5);
      if (!pair) return null;
      const otherH = findSwings(b, 3, 3).find(
        (s) => s.kind === 'high' && Math.abs(s.price - pair.mid) >= 12 && s.idx !== pair.a.idx && s.idx !== pair.b.idx,
      );
      if (!otherH) return null;
      return { pair, otherH, overlays: buildSessionOverlays(b) };
    });
    const p = match.pair;
    boards.push({
      id: 'eqh-b3-nuance',
      kind: 'nuance',
      dataSource: 'historical-nq',
      title: ['Board 3 · Relative Equal Highs vs. Single Swing', 'بورڈ 3 · نسبتی مساوی بلندیاں بمقابلہ تنہا سوئنگ'],
      prompt: [
        `Mark the Relative Equal Highs pair near ${fmtP(p.mid)} (${fmtP(p.a.price)} & ${fmtP(p.b.price)}), ignoring the isolated swing at ${fmtP(match.otherH.price)}.`,
        `${fmtP(p.mid)} کے قریب نسبتی مساوی بلندیوں (${fmtP(p.a.price)} اور ${fmtP(p.b.price)}) پر رے لگائیں؛ ${fmtP(match.otherH.price)} کی تنہا سوئنگ نظرانداز کریں۔`,
      ],
      instrument: 'NQ=F',
      timeframe: bars[1].time - bars[0].time === 60 ? 'M1' : 'M5',
      tickSize: 0.25,
      priceDecimals: 2,
      allowedTools: ['ray'],
      allowNoSetup: false,
      bars,
      contextOverlays: match.overlays,
      targets: [
        {
          id: 'rel-eqh',
          tool: 'ray',
          label: [`Relative EQH (${fmtP(p.mid)})`, `نسبتی EQH (${fmtP(p.mid)})`],
          startTime: p.a.time,
          barTolerance: 24,
          price: p.mid,
          priceTolerance: 3.75,
        },
      ],
      nearMissRules: [
        {
          id: 'single-swing-high',
          match: { tool: 'ray', priceRange: [match.otherH.price - 4, match.otherH.price + 4] },
          feedback: [
            `${fmtP(match.otherH.price)} is an isolated single swing high without a matching equal neighbor. Mark the paired highs near ${fmtP(p.mid)}.`,
            `${fmtP(match.otherH.price)} تنہا سوئنگ ہائی ہے جس کا جوڑا نہیں۔ ${fmtP(p.mid)} کے قریب جڑی ہوئی مساوی بلندیوں پر رے لگائیں۔`,
          ],
        },
      ],
      hint1: [
        'Relative Equal Highs do not have to match to the exact tick — look for two swing highs clustered within ~2.5 points.',
        'نسبتی EQH کا عین ایک ٹِک برابر ہونا ضروری نہیں — تقریباً 2.5 پوائنٹ کے اندر دو جڑی سوئنگ ہائیز تلاش کریں۔',
      ],
      hint2: [
        `Place the Ray at ${fmtP(p.mid)}.`,
        `رے کو ${fmtP(p.mid)} پر لگائیں۔`,
      ],
      spotlightRange: { startBar: Math.max(0, p.a.idx - 4), endBar: Math.min(bars.length - 1, p.b.idx + 4) },
      passFeedback: [
        `Verified: ${fmtP(p.a.price)} and ${fmtP(p.b.price)} form a relative Equal Highs cluster near ${fmtP(p.mid)}.`,
        `تصدیق شدہ: ${fmtP(p.a.price)} اور ${fmtP(p.b.price)} مل کر ${fmtP(p.mid)} پر نسبتی EQH بناتی ہیں۔`,
      ],
      wrongFeedback: [
        `Mark the two paired highs near ${fmtP(p.mid)} with a Horizontal Ray.`,
        `${fmtP(p.mid)} کے قریب جڑی دو بلندیوں پر افقی رے لگائیں۔`,
      ],
      solutionSummary: [
        `Relative EQH near ${fmtP(p.mid)}.`,
        `نسبتی EQH سطح ${fmtP(p.mid)} کے قریب۔`,
      ],
    });
  }

  // B4: Selection — Untouched EQL vs already-swept earlier EQL or sloped swing
  {
    const { bars, match } = pickFree(all100_140, (b) => {
      const pair = findEqualPair(b, 'low', 2.5);
      if (!pair) return null;
      // Ensure untouched after pair.b
      if (b.slice(pair.b.idx + 1).some((x) => x.low < Math.min(pair.a.price, pair.b.price) - 1)) return null;
      const otherL = findSwings(b, 3, 3).find(
        (s) => s.kind === 'low' && Math.abs(s.price - pair.mid) >= 12 && s.idx !== pair.a.idx && s.idx !== pair.b.idx,
      );
      if (!otherL) return null;
      return { pair, otherL, overlays: buildSessionOverlays(b) };
    });
    const p = match.pair;
    boards.push({
      id: 'eqh-b4-selection',
      kind: 'selection',
      dataSource: 'historical-nq',
      title: ['Board 4 · Untouched EQL Selection', 'بورڈ 4 · غیر چھوئی EQL کا انتخاب'],
      prompt: [
        `Locate and mark the untouched Equal Lows pool near ${fmtP(p.mid)} (${fmtP(p.a.price)} & ${fmtP(p.b.price)}).`,
        `${fmtP(p.mid)} کے قریب غیر چھوئی مساوی پستیوں (${fmtP(p.a.price)} اور ${fmtP(p.b.price)}) پر افقی رے لگائیں۔`,
      ],
      instrument: 'NQ=F',
      timeframe: bars[1].time - bars[0].time === 60 ? 'M1' : 'M5',
      tickSize: 0.25,
      priceDecimals: 2,
      allowedTools: ['ray'],
      allowNoSetup: false,
      bars,
      contextOverlays: match.overlays,
      targets: [
        {
          id: 'untouched-eql',
          tool: 'ray',
          label: [`Untouched EQL (${fmtP(p.mid)})`, `غیر چھوئی EQL (${fmtP(p.mid)})`],
          startTime: p.a.time,
          barTolerance: 24,
          price: p.mid,
          priceTolerance: 3.5,
        },
      ],
      nearMissRules: [
        {
          id: 'sloped-low',
          match: { tool: 'ray', priceRange: [match.otherL.price - 4, match.otherL.price + 4] },
          feedback: [
            `${fmtP(match.otherL.price)} is an isolated low, not an equal pair. Look for the twin lows near ${fmtP(p.mid)}.`,
            `${fmtP(match.otherL.price)} تنہا لو ہے، مساوی جوڑا نہیں۔ ${fmtP(p.mid)} کے قریب جڑواں پستیوں کو دیکھیں۔`,
          ],
        },
      ],
      hint1: [
        'Find the horizontal floor tested twice at nearly the same price and never broken afterward.',
        'وہ افقی فرش تلاش کریں جسے دو بار تقریباً ایک ہی قیمت پر چھوا گیا اور بعد میں ٹوٹا نہیں۔',
      ],
      hint2: [
        `Draw a Horizontal Ray at ${fmtP(p.mid)}.`,
        `${fmtP(p.mid)} پر افقی رے لگائیں۔`,
      ],
      spotlightRange: { startBar: Math.max(0, p.a.idx - 4), endBar: Math.min(bars.length - 1, p.b.idx + 4) },
      passFeedback: [
        `Verified: ${fmtP(p.a.price)} and ${fmtP(p.b.price)} remain an untouched Equal Lows pool near ${fmtP(p.mid)}.`,
        `تصدیق شدہ: ${fmtP(p.a.price)} اور ${fmtP(p.b.price)} ابھی تک غیر چھوئی EQL سطح ہیں۔`,
      ],
      wrongFeedback: [
        `Place the Horizontal Ray on the twin Equal Lows near ${fmtP(p.mid)}.`,
        `${fmtP(p.mid)} کے قریب جڑواں مساوی پستیوں پر افقی رے لگائیں۔`,
      ],
      solutionSummary: [
        `Untouched EQL near ${fmtP(p.mid)}.`,
        `غیر چھوئی EQL سطح ${fmtP(p.mid)} کے قریب۔`,
      ],
    });
  }

  // B5: Trap — Sloped highs / no equal highs within 2.5pt (allowNoSetup: true)
  {
    const { bars, match } = pickFree(all100_140, (b) => {
      if (findEqualPair(b, 'high', 4.0) || findEqualPair(b, 'low', 4.0)) return null;
      const highs = findSwings(b, 4, 4).filter((s) => s.kind === 'high');
      if (highs.length < 2) return null;
      return { highs, overlays: buildSessionOverlays(b) };
    });
    const h0 = match.highs[0];
    boards.push({
      id: 'eqh-b5-trap',
      kind: 'trap',
      dataSource: 'historical-nq',
      title: ['Board 5 · Sloped Swings Trap (No Equal Pool)', 'بورڈ 5 · ڈھلوان سوئنگز جال (کوئی مساوی پول نہیں)'],
      prompt: [
        'Inspect the swing highs and lows on this NQ=F session. If no pair aligns horizontally within 4.00 points, choose No Valid Setup.',
        'اس NQ=F سیشن میں سوئنگ ہائیز اور لوز جانچیں۔ اگر کوئی جوڑا 4.00 پوائنٹس کے اندر ہم سطح نہیں تو کوئی موزوں سیٹ اپ نہیں چنیں۔',
      ],
      instrument: 'NQ=F',
      timeframe: bars[1].time - bars[0].time === 60 ? 'M1' : 'M5',
      tickSize: 0.25,
      priceDecimals: 2,
      allowedTools: ['ray'],
      allowNoSetup: true,
      bars,
      contextOverlays: match.overlays,
      targets: [],
      nearMissRules: [
        {
          id: 'sloped-high-trap',
          match: { tool: 'ray', priceRange: [h0.price - 6, h0.price + 6] },
          feedback: [
            `Each swing peak sits > 4.00 points away from its neighbors — sloped trend swings are not horizontal Equal Highs.`,
            `ہر سوئنگ چوٹی اپنے پڑوسی سے 4.00 پوائنٹ سے زیادہ دور ہے — ڈھلوان سوئنگز افقی EQH نہیں ہوتیں۔`,
          ],
        },
      ],
      hint1: [
        'Compare the exact prices of neighboring swing highs and swing lows.',
        'پڑوسی سوئنگ ہائیز اور سوئنگ لوز کی عین قیمتوں کا موازنہ کریں۔',
      ],
      hint2: [
        'No two swings sit horizontally within 4.00 points of each other. Choose No Valid Setup.',
        'کوئی دو سوئنگز 4.00 پوائنٹ کے اندر افقی طور پر برابر نہیں۔ کوئی موزوں سیٹ اپ نہیں منتخب کریں۔',
      ],
      spotlightRange: { startBar: Math.max(0, h0.idx - 10), endBar: Math.min(bars.length - 1, h0.idx + 15) },
      passFeedback: [
        'Correct: all swings are staggered by more than 4.00 points, so there are no Equal Highs or Equal Lows.',
        'درست: تمام سوئنگز میں 4.00 پوائنٹ سے زیادہ فرق ہے، اس لیے کوئی EQH یا EQL نہیں۔',
      ],
      wrongFeedback: [
        'Do not force a horizontal ray onto diagonal or staggered swings. Choose No Valid Setup.',
        'ترچھی یا غیر مساوی سوئنگز پر زبردستی افقی رے نہ لگائیں۔ کوئی موزوں سیٹ اپ نہیں چنیں۔',
      ],
      solutionSummary: [
        'No horizontal EQH/EQL cluster exists within 4.00 points.',
        '4.00 پوائنٹس کے اندر کوئی افقی EQH/EQL موجود نہیں۔',
      ],
    });
  }

  // B6: Historical session with BOTH EQH and EQL
  {
    const { bars, match } = pickFree(all100_140, (b) => {
      const eqh = findEqualPair(b, 'high', 3.0);
      const eql = findEqualPair(b, 'low', 3.0);
      if (!eqh || !eql) return null;
      if (eqh.mid - eql.mid < 15) return null;
      return { eqh, eql, overlays: buildSessionOverlays(b) };
    });
    boards.push({
      id: 'eqh-b6-both',
      kind: 'historical',
      dataSource: 'historical-nq',
      title: ['Board 6 · Dual EQH & EQL Range', 'بورڈ 6 · دوہرا EQH اور EQL رینج'],
      prompt: [
        `Draw two Horizontal Rays: one across the Equal Highs near ${fmtP(match.eqh.mid)} and one across the Equal Lows near ${fmtP(match.eql.mid)}.`,
        `دو افقی رے لگائیں: ایک ${fmtP(match.eqh.mid)} کے قریب EQH پر اور ایک ${fmtP(match.eql.mid)} کے قریب EQL پر۔`,
      ],
      instrument: 'NQ=F',
      timeframe: bars[1].time - bars[0].time === 60 ? 'M1' : 'M5',
      tickSize: 0.25,
      priceDecimals: 2,
      allowedTools: ['ray'],
      allowNoSetup: false,
      bars,
      contextOverlays: match.overlays,
      targets: [
        {
          id: 'both-eqh',
          tool: 'ray',
          label: [`EQH (${fmtP(match.eqh.mid)})`, `EQH (${fmtP(match.eqh.mid)})`],
          startTime: match.eqh.a.time,
          barTolerance: 30,
          price: match.eqh.mid,
          priceTolerance: 4,
        },
        {
          id: 'both-eql',
          tool: 'ray',
          label: [`EQL (${fmtP(match.eql.mid)})`, `EQL (${fmtP(match.eql.mid)})`],
          startTime: match.eql.a.time,
          barTolerance: 30,
          price: match.eql.mid,
          priceTolerance: 4,
        },
      ],
      hint1: [
        'Locate both a matched ceiling pair and a matched floor pair inside this session.',
        'اس سیشن میں اوپری اور نچلی دونوں مساوی جوڑیاں تلاش کریں۔',
      ],
      hint2: [
        `Place Rays at ${fmtP(match.eqh.mid)} and ${fmtP(match.eql.mid)}.`,
        `${fmtP(match.eqh.mid)} اور ${fmtP(match.eql.mid)} پر رے لگائیں۔`,
      ],
      spotlightRange: {
        startBar: Math.min(match.eqh.a.idx, match.eql.a.idx),
        endBar: Math.max(match.eqh.b.idx, match.eql.b.idx),
      },
      passFeedback: [
        `Verified: EQH (${fmtP(match.eqh.mid)}) and EQL (${fmtP(match.eql.mid)}) frame the opposing liquidity pools.`,
        `تصدیق شدہ: EQH (${fmtP(match.eqh.mid)}) اور EQL (${fmtP(match.eql.mid)}) مخالف لیکویڈیٹی پولز ہیں۔`,
      ],
      wrongFeedback: [
        `Draw both Horizontal Rays at ${fmtP(match.eqh.mid)} and ${fmtP(match.eql.mid)}.`,
        `دونوں افقی رے ${fmtP(match.eqh.mid)} اور ${fmtP(match.eql.mid)} پر لگائیں۔`,
      ],
      solutionSummary: [
        `EQH at ${fmtP(match.eqh.mid)} and EQL at ${fmtP(match.eql.mid)}.`,
        `EQH ${fmtP(match.eqh.mid)} پر اور EQL ${fmtP(match.eql.mid)} پر۔`,
      ],
    });
  }

  boards.forEach(verifyBoard);
  return {
    slug: 'eqh-eql',
    title: ['Equal Highs (EQH) & Equal Lows (EQL)', 'مساوی بلندیاں (EQH) اور پستیاں (EQL)'],
    subtitle: [
      'Draw horizontal rays across clean and relative Equal Highs/Lows while rejecting sloped trend swings on NQ=F.',
      'NQ=F پر صاف اور نسبتی EQH/EQL پر افقی رے لگائیں اور ڈھلوان سوئنگز مسترد کریں۔',
    ],
    chapterSlug: 'equal-highs-equal-lows',
    chapterTitle: ['Equal Highs & Equal Lows', 'مساوی بلندیاں اور مساوی پستیاں'],
    estimatedMinutes: 9,
    boards,
  };
}

// =========================================================================
// DRILL 3: sweep-vs-breakout.json (120-160 bars, wick-sweep vs continuation close)
// =========================================================================
function findSweepEvent(bars: readonly OhlcBar[], dir: 'bsl' | 'ssl') {
  const swings = findSwings(bars, 4, 4).filter((s) => s.kind === (dir === 'bsl' ? 'high' : 'low') && s.idx >= 12 && s.idx <= bars.length - 25);
  for (const sw of swings) {
    for (let k = sw.idx + 4; k < bars.length - 5; k++) {
      const b = bars[k];
      if (dir === 'bsl') {
        if (b.high > sw.price + 1.25 && b.close < sw.price - 0.5) {
          // Ensure later bars don't immediately smash far above on the next candle
          if (bars[k + 1].close <= sw.price + 1) {
            return { swing: sw, raidIdx: k, raidBar: b };
          }
        }
        if (b.close > sw.price + 1) break; // became a breakout first
      } else {
        if (b.low < sw.price - 1.25 && b.close > sw.price + 0.5) {
          if (bars[k + 1].close >= sw.price - 1) {
            return { swing: sw, raidIdx: k, raidBar: b };
          }
        }
        if (b.close < sw.price - 1) break;
      }
    }
  }
  return null;
}

function findContinuationBreakout(bars: readonly OhlcBar[], dir: 'bull' | 'bear') {
  const swings = findSwings(bars, 4, 4).filter((s) => s.kind === (dir === 'bull' ? 'high' : 'low') && s.idx >= 15 && s.idx <= bars.length - 20);
  for (const sw of swings) {
    for (let k = sw.idx + 4; k < bars.length - 6; k++) {
      const b = bars[k];
      if (dir === 'bull') {
        if (b.high > sw.price && b.close <= sw.price) break; // had a sweep first
        if (b.close > sw.price + 6 && b.close > b.open && bars[k + 1].low > sw.price - 1) {
          return { swing: sw, breakIdx: k, breakBar: b };
        }
      } else {
        if (b.low < sw.price && b.close >= sw.price) break;
        if (b.close < sw.price - 6 && b.close < b.open && bars[k + 1].high < sw.price + 1) {
          return { swing: sw, breakIdx: k, breakBar: b };
        }
      }
    }
  }
  return null;
}

function buildSweepVsBreakoutPack(): ChartDrillPack {
  const boards: DrillBoard[] = [];

  // B1: Clean BSL wick-sweep + reclaim close
  {
    const { bars, match } = pickFree(all120_160, (b) => {
      const ev = findSweepEvent(b, 'bsl');
      if (!ev) return null;
      return { ev, overlays: buildSessionOverlays(b) };
    });
    const { swing, raidIdx, raidBar } = match.ev;
    boards.push({
      id: 'swp-b1-bsl',
      kind: 'clean',
      dataSource: 'historical-nq',
      title: ['Board 1 · BSL Wick Sweep & Reclaim Close', 'بورڈ 1 · BSL وِک سویپ اور ریکلیم کلوز'],
      prompt: [
        `Price raided the dashed BSL high (${fmtP(swing.price)}) and closed back below it. Pin the exact sweep candle high (${fmtP(raidBar.high)}).`,
        `قیمت نے ڈیشڈ BSL ہائی (${fmtP(swing.price)}) سویپ کر کے نیچے بندش دی۔ سویپ کینڈل کی چوٹی (${fmtP(raidBar.high)}) پن کریں۔`,
      ],
      instrument: 'NQ=F',
      timeframe: bars[1].time - bars[0].time === 60 ? 'M1' : 'M5',
      tickSize: 0.25,
      priceDecimals: 2,
      allowedTools: ['point'],
      allowNoSetup: false,
      bars,
      contextOverlays: [
        ...match.overlays,
        { kind: 'level', label: [`Prior BSL (${fmtP(swing.price)})`, `سابقہ BSL (${fmtP(swing.price)})`], price: swing.price, style: 'dashed' },
      ],
      targets: [
        {
          id: 'bsl-sweep-pin',
          tool: 'point',
          label: [`BSL Sweep (${fmtP(raidBar.high)})`, `BSL سویپ (${fmtP(raidBar.high)})`],
          time: raidBar.time,
          barTolerance: 2,
          price: raidBar.high,
          priceTolerance: 4,
        },
      ],
      nearMissRules: [
        {
          id: 'pinned-old-swing',
          match: { tool: 'point', timeRange: [swing.time - 120, swing.time + 120] },
          feedback: [
            `That is the earlier reference swing high (${fmtP(swing.price)}). Pin the later raid candle (${nyTag(raidBar.time)}) that swept above it and closed back below.`,
            `یہ پرانی حوالہ سوئنگ ہائی (${fmtP(swing.price)}) ہے۔ بعد والی سویپ کینڈل کو پن کریں جس نے اوپر وِک مار کر نیچے بندش دی۔`,
          ],
        },
      ],
      hint1: [
        'Follow the dashed BSL line rightward until a candle pierces above it with an upper wick yet closes below the line.',
        'ڈیشڈ BSL لکیر کے دائیں جانب وہ کینڈل دیکھیں جو وِک سے اوپر جا کر لکیر کے نیچے بند ہو۔',
      ],
      hint2: [
        `Pin the sweep candle high at ${fmtP(raidBar.high)} (${nyTag(raidBar.time)}).`,
        `${fmtP(raidBar.high)} (${nyTag(raidBar.time)}) پر سویپ کینڈل پن کریں۔`,
      ],
      spotlightRange: { startBar: Math.max(0, raidIdx - 6), endBar: Math.min(bars.length - 1, raidIdx + 6) },
      passFeedback: [
        `Verified: wick high ${fmtP(raidBar.high)} swept ${fmtP(swing.price)} while the body closed back below (${fmtP(raidBar.close)}).`,
        `تصدیق شدہ: وِک ${fmtP(raidBar.high)} نے ${fmtP(swing.price)} سویپ کیا اور کینڈل نیچے (${fmtP(raidBar.close)}) بند ہوئی۔`,
      ],
      wrongFeedback: [
        `Pin the candle whose wick pierced above ${fmtP(swing.price)} and closed back below the level.`,
        `وہ کینڈل پن کریں جس کی وِک ${fmtP(swing.price)} سے اوپر گئی مگر بندش نیچے ہوئی۔`,
      ],
      solutionSummary: [
        `BSL sweep candle at ${fmtP(raidBar.high)} (${nyTag(raidBar.time)}).`,
        `BSL سویپ کینڈل ${fmtP(raidBar.high)} (${nyTag(raidBar.time)}) پر ہے۔`,
      ],
    });
  }

  // B2: Clean SSL wick-sweep + reclaim close
  {
    const { bars, match } = pickFree(all120_160, (b) => {
      const ev = findSweepEvent(b, 'ssl');
      if (!ev) return null;
      return { ev, overlays: buildSessionOverlays(b) };
    });
    const { swing, raidIdx, raidBar } = match.ev;
    boards.push({
      id: 'swp-b2-ssl',
      kind: 'clean',
      dataSource: 'historical-nq',
      title: ['Board 2 · SSL Wick Sweep & Reclaim Close', 'بورڈ 2 · SSL وِک سویپ اور ریکلیم کلوز'],
      prompt: [
        `Pin the candle wick low (${fmtP(raidBar.low)}) that swept beneath the dashed SSL level (${fmtP(swing.price)}) and closed back above it.`,
        `اس کینڈل کی لو وِک (${fmtP(raidBar.low)}) پن کریں جس نے ڈیشڈ SSL (${fmtP(swing.price)}) کے نیچے سویپ کر کے اوپر بندش دی۔`,
      ],
      instrument: 'NQ=F',
      timeframe: bars[1].time - bars[0].time === 60 ? 'M1' : 'M5',
      tickSize: 0.25,
      priceDecimals: 2,
      allowedTools: ['point'],
      allowNoSetup: false,
      bars,
      contextOverlays: [
        ...match.overlays,
        { kind: 'level', label: [`Prior SSL (${fmtP(swing.price)})`, `سابقہ SSL (${fmtP(swing.price)})`], price: swing.price, style: 'dashed' },
      ],
      targets: [
        {
          id: 'ssl-sweep-pin',
          tool: 'point',
          label: [`SSL Sweep (${fmtP(raidBar.low)})`, `SSL سویپ (${fmtP(raidBar.low)})`],
          time: raidBar.time,
          barTolerance: 2,
          price: raidBar.low,
          priceTolerance: 4,
        },
      ],
      nearMissRules: [
        {
          id: 'pinned-old-ssl',
          match: { tool: 'point', timeRange: [swing.time - 120, swing.time + 120] },
          feedback: [
            `That is the original SSL swing low (${fmtP(swing.price)}). Pin the later sweep candle that pierced below it and reclaimed.`,
            `یہ اصل SSL سوئنگ لو (${fmtP(swing.price)}) ہے۔ بعد والی سویپ کینڈل پن کریں جس نے نیچے جا کر اوپر بندش دی۔`,
          ],
        },
      ],
      hint1: [
        'Look along the dashed SSL line for a lower wick spike that closes back above the level.',
        'ڈیشڈ SSL لکیر پر ایسی نچلی وِک دیکھیں جو اوپر واپس بند ہو۔',
      ],
      hint2: [
        `Pin the sweep wick low at ${fmtP(raidBar.low)} (${nyTag(raidBar.time)}).`,
        `${fmtP(raidBar.low)} (${nyTag(raidBar.time)}) پر سویپ وِک لو پن کریں۔`,
      ],
      spotlightRange: { startBar: Math.max(0, raidIdx - 6), endBar: Math.min(bars.length - 1, raidIdx + 6) },
      passFeedback: [
        `Verified: wick low ${fmtP(raidBar.low)} swept ${fmtP(swing.price)} and closed back above (${fmtP(raidBar.close)}).`,
        `تصدیق شدہ: وِک ${fmtP(raidBar.low)} نے ${fmtP(swing.price)} سویپ کیا اور کینڈل اوپر (${fmtP(raidBar.close)}) بند ہوئی۔`,
      ],
      wrongFeedback: [
        `Pin the raid candle that wicked below ${fmtP(swing.price)} and closed above it.`,
        `وہ کینڈل پن کریں جس کی وِک ${fmtP(swing.price)} سے نیچے گئی اور بندش اوپر ہوئی۔`,
      ],
      solutionSummary: [
        `SSL sweep candle at ${fmtP(raidBar.low)} (${nyTag(raidBar.time)}).`,
        `SSL سویپ کینڈل ${fmtP(raidBar.low)} (${nyTag(raidBar.time)}) پر ہے۔`,
      ],
    });
  }

  // B3: Trap — Bullish Continuation Breakout (Body Close Through, NOT a sweep)
  {
    const { bars, match } = pickFree(all120_160, (b) => {
      const brk = findContinuationBreakout(b, 'bull');
      if (!brk) return null;
      return { brk, overlays: buildSessionOverlays(b) };
    });
    const { swing, breakIdx, breakBar } = match.brk;
    boards.push({
      id: 'swp-b3-trap-bull',
      kind: 'trap',
      dataSource: 'historical-nq',
      title: ['Board 3 · Valid Continuation Breakout (No Sweep Trap)', 'بورڈ 3 · درست بریک آؤٹ تسلسل (سویپ جال نہیں)'],
      prompt: [
        `Inspect how price interacts with the dashed swing high (${fmtP(swing.price)}). Pin a BSL wick-sweep + reclaim close if one occurred, or choose No Valid Setup.`,
        `جانچیں کہ قیمت ڈیشڈ سوئنگ ہائی (${fmtP(swing.price)}) کے ساتھ کیسا برتاؤ کرتی ہے۔ اگر وِک سویپ + ریکلیم کلوز ہوا ہے تو پن کریں، ورنہ کوئی موزوں سیٹ اپ نہیں چنیں۔`,
      ],
      instrument: 'NQ=F',
      timeframe: bars[1].time - bars[0].time === 60 ? 'M1' : 'M5',
      tickSize: 0.25,
      priceDecimals: 2,
      allowedTools: ['point'],
      allowNoSetup: true,
      bars,
      contextOverlays: [
        ...match.overlays,
        { kind: 'level', label: [`Prior High (${fmtP(swing.price)})`, `سابقہ ہائی (${fmtP(swing.price)})`], price: swing.price, style: 'dashed' },
      ],
      targets: [],
      nearMissRules: [
        {
          id: 'breakout-mistaken-sweep',
          match: { tool: 'point', timeRange: [breakBar.time - 600, breakBar.time + 600] },
          feedback: [
            `That candle closed decisively above ${fmtP(swing.price)} (at ${fmtP(breakBar.close)}), confirming a continuation breakout rather than a wick sweep and reclaim.`,
            `یہ کینڈل ${fmtP(swing.price)} سے واضح طور پر اوپر (${fmtP(breakBar.close)}) بند ہوئی، جو وِک سویپ نہیں بلکہ تسلسل کا بریک آؤٹ ہے۔`,
          ],
        },
      ],
      hint1: [
        'Check whether the breakout candle closed back inside the range or closed decisively above the dashed line.',
        'دیکھیں کہ بریک آؤٹ کینڈل رینج کے اندر بند ہوئی یا ڈیشڈ لکیر کے اوپر مضبوطی سے بند ہوئی۔',
      ],
      hint2: [
        `Price closed above ${fmtP(swing.price)} at ${fmtP(breakBar.close)} and held — this is a continuation breakout, not a sweep. Choose No Valid Setup.`,
        `قیمت ${fmtP(swing.price)} سے اوپر ${fmtP(breakBar.close)} پر بند ہو کر برقرار رہی — یہ سویپ نہیں بلکہ بریک آؤٹ ہے۔ کوئی موزوں سیٹ اپ نہیں چنیں۔`,
      ],
      spotlightRange: { startBar: Math.max(0, breakIdx - 6), endBar: Math.min(bars.length - 1, breakIdx + 6) },
      passFeedback: [
        `Correct: the decisive body close above ${fmtP(swing.price)} (${fmtP(breakBar.close)}) is a valid continuation breakout, not a liquidity sweep trap.`,
        `درست: ${fmtP(swing.price)} کے اوپر مضبوط باڈی کلوز (${fmtP(breakBar.close)}) بریک آؤٹ تسلسل ہے، لیکویڈیٹی سویپ نہیں۔`,
      ],
      wrongFeedback: [
        `A candle closing firmly beyond ${fmtP(swing.price)} is a continuation break, not a reclaim sweep. Choose No Valid Setup.`,
        `${fmtP(swing.price)} کے پار مضبوط بندش تسلسل کا بریک آؤٹ ہے، سویپ نہیں۔ کوئی موزوں سیٹ اپ نہیں چنیں۔`,
      ],
      solutionSummary: [
        `Valid continuation breakout above ${fmtP(swing.price)} — no sweep setup.`,
        `${fmtP(swing.price)} کے اوپر درست بریک آؤٹ تسلسل — کوئی سویپ سیٹ اپ نہیں۔`,
      ],
    });
  }

  // B4: Nuance — Swept level with both Point + Ray
  {
    const { bars, match } = pickFree(all120_160, (b) => {
      const ev = findSweepEvent(b, 'bsl');
      if (!ev) return null;
      return { ev, overlays: buildSessionOverlays(b) };
    });
    const { swing, raidIdx, raidBar } = match.ev;
    boards.push({
      id: 'swp-b4-nuance',
      kind: 'nuance',
      dataSource: 'historical-nq',
      title: ['Board 4 · Sweep Level Ray + Raid Candle Pin', 'بورڈ 4 · سویپ سطح کی رے اور کینڈل پن'],
      prompt: [
        `Draw a Horizontal Ray across the swept swing high (${fmtP(swing.price)}) AND Pin the raid candle peak (${fmtP(raidBar.high)}) that reclaimed below it.`,
        `سویپ ہونے والی سوئنگ ہائی (${fmtP(swing.price)}) پر افقی رے لگائیں اور ریکلیم کرنے والی سویپ کینڈل کی چوٹی (${fmtP(raidBar.high)}) پن کریں۔`,
      ],
      instrument: 'NQ=F',
      timeframe: bars[1].time - bars[0].time === 60 ? 'M1' : 'M5',
      tickSize: 0.25,
      priceDecimals: 2,
      allowedTools: ['ray', 'point'],
      allowNoSetup: false,
      bars,
      contextOverlays: match.overlays,
      targets: [
        {
          id: 'swp-level-ray',
          tool: 'ray',
          label: [`Swept BSL (${fmtP(swing.price)})`, `سویپ شدہ BSL (${fmtP(swing.price)})`],
          startTime: swing.time,
          barTolerance: 20,
          price: swing.price,
          priceTolerance: 3.5,
        },
        {
          id: 'swp-raid-pin',
          tool: 'point',
          label: [`Raid Peak (${fmtP(raidBar.high)})`, `سویپ چوٹی (${fmtP(raidBar.high)})`],
          time: raidBar.time,
          barTolerance: 2,
          price: raidBar.high,
          priceTolerance: 4,
        },
      ],
      hint1: [
        'First anchor a Horizontal Ray on the prior swing high, then use Point Pin on the wick that swept above it and closed below.',
        'پہلے سابقہ سوئنگ ہائی پر افقی رے لگائیں، پھر اوپر جا کر نیچے بند ہونے والی سویپ وِک پن کریں۔',
      ],
      hint2: [
        `Ray at ${fmtP(swing.price)}, Point Pin at ${fmtP(raidBar.high)} (${nyTag(raidBar.time)}).`,
        `${fmtP(swing.price)} پر رے اور ${fmtP(raidBar.high)} (${nyTag(raidBar.time)}) پر پن لگائیں۔`,
      ],
      spotlightRange: { startBar: Math.max(0, swing.idx - 4), endBar: Math.min(bars.length - 1, raidIdx + 4) },
      passFeedback: [
        `Verified: Ray marks the ${fmtP(swing.price)} pool and Point Pin marks the ${fmtP(raidBar.high)} reclaim sweep.`,
        `تصدیق شدہ: رے نے ${fmtP(swing.price)} پول اور پن نے ${fmtP(raidBar.high)} ریکلیم سویپ کی نشاندہی کی۔`,
      ],
      wrongFeedback: [
        `Place one Ray at ${fmtP(swing.price)} and one Point Pin on the raid peak at ${fmtP(raidBar.high)}.`,
        `${fmtP(swing.price)} پر ایک رے اور ${fmtP(raidBar.high)} پر ایک پوائنٹ پن لگائیں۔`,
      ],
      solutionSummary: [
        `Swept BSL Ray at ${fmtP(swing.price)}; Raid Peak Pin at ${fmtP(raidBar.high)}.`,
        `سویپ شدہ BSL رے ${fmtP(swing.price)} اور سویپ چوٹی پن ${fmtP(raidBar.high)} پر۔`,
      ],
    });
  }

  // B5: Trap — Bearish Continuation Breakdown (No SSL sweep)
  {
    const { bars, match } = pickFree(all120_160, (b) => {
      const brk = findContinuationBreakout(b, 'bear');
      if (!brk) return null;
      return { brk, overlays: buildSessionOverlays(b) };
    });
    const { swing, breakIdx, breakBar } = match.brk;
    boards.push({
      id: 'swp-b5-trap-bear',
      kind: 'trap',
      dataSource: 'historical-nq',
      title: ['Board 5 · Bearish Breakdown Continuation (No Sweep)', 'بورڈ 5 · بیرش بریک ڈاؤن تسلسل (سویپ نہیں)'],
      prompt: [
        `Inspect price action crossing the dashed swing low (${fmtP(swing.price)}). Pin a valid SSL reclaim sweep if present, or choose No Valid Setup.`,
        `ڈیشڈ سوئنگ لو (${fmtP(swing.price)}) کو عبور کرنے والی قیمت دیکھیں۔ اگر درست SSL ریکلیم سویپ ہے تو پن کریں، ورنہ کوئی موزوں سیٹ اپ نہیں چنیں۔`,
      ],
      instrument: 'NQ=F',
      timeframe: bars[1].time - bars[0].time === 60 ? 'M1' : 'M5',
      tickSize: 0.25,
      priceDecimals: 2,
      allowedTools: ['point'],
      allowNoSetup: true,
      bars,
      contextOverlays: [
        ...match.overlays,
        { kind: 'level', label: [`Prior Low (${fmtP(swing.price)})`, `سابقہ لو (${fmtP(swing.price)})`], price: swing.price, style: 'dashed' },
      ],
      targets: [],
      nearMissRules: [
        {
          id: 'bear-breakout-trap',
          match: { tool: 'point', timeRange: [breakBar.time - 600, breakBar.time + 600] },
          feedback: [
            `That candle closed cleanly below ${fmtP(swing.price)} (at ${fmtP(breakBar.close)}) and continued downward — that is a bearish breakout, not an SSL sweep.`,
            `یہ کینڈل ${fmtP(swing.price)} کے نیچے (${fmtP(breakBar.close)}) بند ہو کر نیچے جاری رہی — یہ بیرش بریک آؤٹ ہے، SSL سویپ نہیں۔`,
          ],
        },
      ],
      hint1: [
        'Did the candle crossing the dashed low reclaim back above it on the close, or close cleanly below?',
        'کیا ڈیشڈ لو پار کرنے والی کینڈل کلوز پر اوپر واپس آئی یا صاف نیچے بند ہوئی؟',
      ],
      hint2: [
        `The body closed below ${fmtP(swing.price)} at ${fmtP(breakBar.close)} with continuation. Choose No Valid Setup.`,
        `کینڈل ${fmtP(swing.price)} کے نیچے ${fmtP(breakBar.close)} پر بند ہو کر نیچے بڑھی۔ کوئی موزوں سیٹ اپ نہیں چنیں۔`,
      ],
      spotlightRange: { startBar: Math.max(0, breakIdx - 6), endBar: Math.min(bars.length - 1, breakIdx + 6) },
      passFeedback: [
        `Correct: ${fmtP(breakBar.close)} closed decisively below ${fmtP(swing.price)} as a continuation breakdown.`,
        `درست: ${fmtP(breakBar.close)} کی بندش ${fmtP(swing.price)} کے نیچے تسلسل کا بریک ڈاؤن ہے۔`,
      ],
      wrongFeedback: [
        `This is a bearish body-close breakdown, not a reclaim sweep. Select No Valid Setup.`,
        `یہ باڈی کلوز بریک ڈاؤن ہے، ریکلیم سویپ نہیں۔ کوئی موزوں سیٹ اپ نہیں چنیں۔`,
      ],
      solutionSummary: [
        `Bearish continuation breakdown below ${fmtP(swing.price)} — no sweep setup.`,
        `${fmtP(swing.price)} کے نیچے بیرش بریک ڈاؤن — کوئی سویپ سیٹ اپ نہیں۔`,
      ],
    });
  }

  // B6: Selection — True SSL sweep vs earlier continuation breakout
  {
    const { bars, match } = pickFree(all120_160, (b) => {
      const ev = findSweepEvent(b, 'ssl');
      if (!ev) return null;
      const otherBrk = findContinuationBreakout(b, 'bull');
      if (!otherBrk || Math.abs(otherBrk.breakIdx - ev.raidIdx) < 12) return null;
      return { ev, otherBrk, overlays: buildSessionOverlays(b) };
    });
    const { swing, raidIdx, raidBar } = match.ev;
    boards.push({
      id: 'swp-b6-selection',
      kind: 'selection',
      dataSource: 'historical-nq',
      title: ['Board 6 · True Reclaim Sweep vs. Continuation Break', 'بورڈ 6 · حقیقی ریکلیم سویپ بمقابلہ بریک آؤٹ'],
      prompt: [
        `Two levels break on this NQ=F chart. Pin the true SSL wick-sweep + reclaim close (${fmtP(raidBar.low)}) beneath ${fmtP(swing.price)}, ignoring the continuation breakout.`,
        `اس NQ=F چارٹ پر دو سطحیں ٹوٹی ہیں۔ بریک آؤٹ کو نظرانداز کرتے ہوئے ${fmtP(swing.price)} کے نیچے حقیقی SSL وِک سویپ (${fmtP(raidBar.low)}) پن کریں۔`,
      ],
      instrument: 'NQ=F',
      timeframe: bars[1].time - bars[0].time === 60 ? 'M1' : 'M5',
      tickSize: 0.25,
      priceDecimals: 2,
      allowedTools: ['point'],
      allowNoSetup: false,
      bars,
      contextOverlays: [
        ...match.overlays,
        { kind: 'level', label: [`SSL Level (${fmtP(swing.price)})`, `SSL سطح (${fmtP(swing.price)})`], price: swing.price, style: 'dashed' },
      ],
      targets: [
        {
          id: 'true-ssl-sweep',
          tool: 'point',
          label: [`True SSL Sweep (${fmtP(raidBar.low)})`, `حقیقی SSL سویپ (${fmtP(raidBar.low)})`],
          time: raidBar.time,
          barTolerance: 2,
          price: raidBar.low,
          priceTolerance: 4,
        },
      ],
      nearMissRules: [
        {
          id: 'pinned-breakout',
          match: {
            tool: 'point',
            timeRange: [match.otherBrk.breakBar.time - 600, match.otherBrk.breakBar.time + 600],
          },
          feedback: [
            `That event was a decisive body-close continuation breakout. Pin the SSL wick-sweep below ${fmtP(swing.price)} that closed back above.`,
            `وہ باڈی کلوز بریک آؤٹ تھا۔ ${fmtP(swing.price)} کے نیچے وہ SSL وِک سویپ پن کریں جو اوپر واپس بند ہوئی۔`,
          ],
        },
      ],
      hint1: [
        'Compare closes: a sweep pierces the dashed SSL line with a lower wick and closes back above it.',
        'بندش موازنہ کریں: سویپ نچلی وِک سے ڈیشڈ SSL پار کر کے اوپر واپس بند ہوتا ہے۔',
      ],
      hint2: [
        `Pin the SSL sweep wick low at ${fmtP(raidBar.low)} (${nyTag(raidBar.time)}).`,
        `${fmtP(raidBar.low)} (${nyTag(raidBar.time)}) پر SSL سویپ وِک پن کریں۔`,
      ],
      spotlightRange: { startBar: Math.max(0, raidIdx - 6), endBar: Math.min(bars.length - 1, raidIdx + 6) },
      passFeedback: [
        `Verified: ${fmtP(raidBar.low)} swept ${fmtP(swing.price)} and reclaimed on the close, distinguishing it from the continuation break.`,
        `تصدیق شدہ: ${fmtP(raidBar.low)} نے ${fmtP(swing.price)} سویپ کر کے کلوز پر ریکلیم کیا۔`,
      ],
      wrongFeedback: [
        `Pin the SSL wick-sweep candle low at ${fmtP(raidBar.low)} below ${fmtP(swing.price)}.`,
        `${fmtP(swing.price)} کے نیچے ${fmtP(raidBar.low)} پر SSL سویپ کینڈل پن کریں۔`,
      ],
      solutionSummary: [
        `True SSL sweep at ${fmtP(raidBar.low)} (${nyTag(raidBar.time)}).`,
        `حقیقی SSL سویپ ${fmtP(raidBar.low)} (${nyTag(raidBar.time)}) پر ہے۔`,
      ],
    });
  }

  boards.forEach(verifyBoard);
  return {
    slug: 'sweep-vs-breakout',
    title: ['Liquidity Sweep vs. Valid Breakout', 'لیکویڈیٹی سویپ بمقابلہ درست بریک آؤٹ'],
    subtitle: [
      'Separate wick-sweep + reclaim closes from decisive body-close continuation breakouts across real NQ=F sessions.',
      'حقیقی NQ=F سیشنز پر وِک سویپ + ریکلیم کلوز کو مضبوط باڈی کلوز بریک آؤٹ سے الگ کریں۔',
    ],
    chapterSlug: 'liquidity-sweep-vs-stop-hunt',
    chapterTitle: ['Liquidity Sweep vs. Stop Hunt', 'لیکویڈیٹی سویپ بمقابلہ اسٹاپ ہنٹ'],
    estimatedMinutes: 9,
    boards,
  };
}

// =========================================================================
// DRILL 4: order-block.json (120-160 bars, Opposing Candle + Displacement + MSS/FVG)
// =========================================================================
interface ValidOb {
  obIdx: number;
  obBar: OhlcBar;
  dir: 'bull' | 'bear';
  fvg: Fvg;
  mssSwing: Swing;
  mitigatedLater: boolean;
}

function findValidObs(bars: readonly OhlcBar[], minFvgSize = 7.0): ValidOb[] {
  const fvgs = findFvgs(bars, minFvgSize);
  const swings = findSwings(bars, 3, 3);
  const results: ValidOb[] = [];

  for (const fvg of fvgs) {
    if (fvg.c1Idx < 12 || fvg.c3Idx > bars.length - 12) continue;
    if (fvg.dir === 'bull') {
      // Find last down-close candle within 3 bars before/at c1Idx
      let obIdx = -1;
      for (let k = fvg.c1Idx; k >= Math.max(2, fvg.c1Idx - 3); k--) {
        if (bars[k].close < bars[k].open) {
          obIdx = k;
          break;
        }
      }
      if (obIdx < 0) continue;
      const obBar = bars[obIdx];
      // Require MSS: leg breaks a prior swing high within 8 bars of c1Idx
      const priorHigh = [...swings]
        .reverse()
        .find((s) => s.kind === 'high' && s.idx < obIdx - 2 && s.idx >= obIdx - 35);
      if (!priorHigh) continue;
      const maxLegClose = Math.max(...bars.slice(fvg.c2Idx, Math.min(bars.length, fvg.c3Idx + 5)).map((x) => x.close));
      if (maxLegClose <= priorHigh.price) continue;
      const mitigatedLater = bars.slice(fvg.c3Idx + 1).some((x) => x.low <= obBar.high);
      results.push({ obIdx, obBar, dir: 'bull', fvg, mssSwing: priorHigh, mitigatedLater });
    } else {
      let obIdx = -1;
      for (let k = fvg.c1Idx; k >= Math.max(2, fvg.c1Idx - 3); k--) {
        if (bars[k].close > bars[k].open) {
          obIdx = k;
          break;
        }
      }
      if (obIdx < 0) continue;
      const obBar = bars[obIdx];
      const priorLow = [...swings]
        .reverse()
        .find((s) => s.kind === 'low' && s.idx < obIdx - 2 && s.idx >= obIdx - 35);
      if (!priorLow) continue;
      const minLegClose = Math.min(...bars.slice(fvg.c2Idx, Math.min(bars.length, fvg.c3Idx + 5)).map((x) => x.close));
      if (minLegClose >= priorLow.price) continue;
      const mitigatedLater = bars.slice(fvg.c3Idx + 1).some((x) => x.high >= obBar.low);
      results.push({ obIdx, obBar, dir: 'bear', fvg, mssSwing: priorLow, mitigatedLater });
    }
  }
  return results;
}

function buildOrderBlockPack(): ChartDrillPack {
  const boards: DrillBoard[] = [];

  // B1: Clean Bullish OB
  {
    const { bars, match } = pickFree(all120_160, (b) => {
      const obs = findValidObs(b).filter((o) => o.dir === 'bull' && !o.mitigatedLater && o.obBar.high - o.obBar.low >= 3);
      if (!obs.length) return null;
      return { ob: obs[0], overlays: buildSessionOverlays(b) };
    });
    const { ob } = match;
    boards.push({
      id: 'ob-b1-bull',
      kind: 'clean',
      dataSource: 'historical-nq',
      title: ['Board 1 · Valid Bullish Order Block (OB)', 'بورڈ 1 · درست بلش آرڈر بلاک (OB)'],
      prompt: [
        `Box the valid Bullish Order Block (last down-close candle ${fmtP(ob.obBar.low)}–${fmtP(ob.obBar.high)}) before the displacement + FVG that broke ${fmtP(ob.mssSwing.price)}.`,
        `${fmtP(ob.mssSwing.price)} توڑنے والی ڈسپلیسمنٹ + FVG سے پہلے آخری منفی کینڈل (${fmtP(ob.obBar.low)}–${fmtP(ob.obBar.high)}) بطور بلش آرڈر بلاک باکس کریں۔`,
      ],
      instrument: 'NQ=F',
      timeframe: bars[1].time - bars[0].time === 60 ? 'M1' : 'M5',
      tickSize: 0.25,
      priceDecimals: 2,
      allowedTools: ['box'],
      allowNoSetup: false,
      bars,
      contextOverlays: [
        ...match.overlays,
        { kind: 'level', label: [`Broken High (${fmtP(ob.mssSwing.price)})`, `ٹوٹا ہوا ہائی (${fmtP(ob.mssSwing.price)})`], price: ob.mssSwing.price, style: 'dashed' },
      ],
      targets: [
        {
          id: 'bull-ob-box',
          tool: 'box',
          label: [`Bullish OB (${fmtP(ob.obBar.low)}–${fmtP(ob.obBar.high)})`, `بلش OB (${fmtP(ob.obBar.low)}–${fmtP(ob.obBar.high)})`],
          startTime: ob.obBar.time,
          endTime: bars[Math.min(bars.length - 1, ob.obIdx + 4)].time,
          barTolerance: 3,
          topPrice: ob.obBar.high,
          bottomPrice: ob.obBar.low,
          priceTolerance: Math.max(3, (ob.obBar.high - ob.obBar.low) * 0.35),
        },
      ],
      nearMissRules: [
        {
          id: 'boxed-fvg-instead',
          match: {
            tool: 'box',
            topPriceRange: [ob.fvg.top - 5, ob.fvg.top + 5],
            bottomPriceRange: [ob.fvg.bottom - 5, ob.fvg.bottom + 5],
          },
          feedback: [
            `That is the Fair Value Gap (${fmtP(ob.fvg.bottom)}–${fmtP(ob.fvg.top)}) created by the displacement. Box the last opposing down-close candle (${fmtP(ob.obBar.low)}–${fmtP(ob.obBar.high)}) at the base of the move.`,
            `یہ ڈسپلیسمنٹ سے بننے والا FVG ہے۔ حرکت کی بنیاد پر آخری مخالف منفی کینڈل (${fmtP(ob.obBar.low)}–${fmtP(ob.obBar.high)}) باکس کریں۔`,
          ],
        },
      ],
      hint1: [
        'Find the strong up-move that breaks the dashed high with an FVG, then step back to the last red candle at its origin.',
        'ڈیشڈ ہائی توڑنے والی تیز اوپری حرکت ڈھونڈیں، پھر اس کی جڑ میں آخری سرخ کینڈل دیکھیں۔',
      ],
      hint2: [
        `Box the down-close candle spanning ${fmtP(ob.obBar.low)}–${fmtP(ob.obBar.high)} at ${nyTag(ob.obBar.time)}.`,
        `${nyTag(ob.obBar.time)} پر ${fmtP(ob.obBar.low)}–${fmtP(ob.obBar.high)} والی منفی کینڈل باکس کریں۔`,
      ],
      spotlightRange: { startBar: Math.max(0, ob.obIdx - 5), endBar: Math.min(bars.length - 1, ob.fvg.c3Idx + 5) },
      passFeedback: [
        `Verified: ${fmtP(ob.obBar.low)}–${fmtP(ob.obBar.high)} is the last down-close candle preceding real displacement, an FVG, and an MSS above ${fmtP(ob.mssSwing.price)}.`,
        `تصدیق شدہ: ${fmtP(ob.obBar.low)}–${fmtP(ob.obBar.high)} حقیقی ڈسپلیسمنٹ، FVG اور MSS سے پہلے آخری منفی کینڈل ہے۔`,
      ],
      wrongFeedback: [
        `Box the last down-close candle (${fmtP(ob.obBar.low)}–${fmtP(ob.obBar.high)}) at the base of the displacement leg.`,
        `ڈسپلیسمنٹ کی بنیاد پر آخری منفی کینڈل (${fmtP(ob.obBar.low)}–${fmtP(ob.obBar.high)}) باکس کریں۔`,
      ],
      solutionSummary: [
        `Bullish OB spans ${fmtP(ob.obBar.low)}–${fmtP(ob.obBar.high)}.`,
        `بلش OB کی حدود ${fmtP(ob.obBar.low)}–${fmtP(ob.obBar.high)} ہیں۔`,
      ],
    });
  }

  // B2: Clean Bearish OB
  {
    const { bars, match } = pickFree(all120_160, (b) => {
      const obs = findValidObs(b).filter((o) => o.dir === 'bear' && !o.mitigatedLater && o.obBar.high - o.obBar.low >= 3);
      if (!obs.length) return null;
      return { ob: obs[0], overlays: buildSessionOverlays(b) };
    });
    const { ob } = match;
    boards.push({
      id: 'ob-b2-bear',
      kind: 'clean',
      dataSource: 'historical-nq',
      title: ['Board 2 · Valid Bearish Order Block (OB)', 'بورڈ 2 · درست بیرش آرڈر بلاک (OB)'],
      prompt: [
        `Box the Bearish Order Block (last up-close candle ${fmtP(ob.obBar.low)}–${fmtP(ob.obBar.high)}) preceding the displacement + FVG below ${fmtP(ob.mssSwing.price)}.`,
        `${fmtP(ob.mssSwing.price)} سے نیچے ڈسپلیسمنٹ + FVG سے پہلے آخری مثبت کینڈل (${fmtP(ob.obBar.low)}–${fmtP(ob.obBar.high)}) بطور بیرش آرڈر بلاک باکس کریں۔`,
      ],
      instrument: 'NQ=F',
      timeframe: bars[1].time - bars[0].time === 60 ? 'M1' : 'M5',
      tickSize: 0.25,
      priceDecimals: 2,
      allowedTools: ['box'],
      allowNoSetup: false,
      bars,
      contextOverlays: [
        ...match.overlays,
        { kind: 'level', label: [`Broken Low (${fmtP(ob.mssSwing.price)})`, `ٹوٹا ہوا لو (${fmtP(ob.mssSwing.price)})`], price: ob.mssSwing.price, style: 'dashed' },
      ],
      targets: [
        {
          id: 'bear-ob-box',
          tool: 'box',
          label: [`Bearish OB (${fmtP(ob.obBar.low)}–${fmtP(ob.obBar.high)})`, `بیرش OB (${fmtP(ob.obBar.low)}–${fmtP(ob.obBar.high)})`],
          startTime: ob.obBar.time,
          endTime: bars[Math.min(bars.length - 1, ob.obIdx + 4)].time,
          barTolerance: 3,
          topPrice: ob.obBar.high,
          bottomPrice: ob.obBar.low,
          priceTolerance: Math.max(3, (ob.obBar.high - ob.obBar.low) * 0.35),
        },
      ],
      nearMissRules: [
        {
          id: 'boxed-bear-fvg',
          match: {
            tool: 'box',
            topPriceRange: [ob.fvg.top - 5, ob.fvg.top + 5],
            bottomPriceRange: [ob.fvg.bottom - 5, ob.fvg.bottom + 5],
          },
          feedback: [
            `That is the bearish FVG (${fmtP(ob.fvg.bottom)}–${fmtP(ob.fvg.top)}). Box the last green up-close candle (${fmtP(ob.obBar.low)}–${fmtP(ob.obBar.high)}) right above the drop.`,
            `یہ بیرش FVG ہے۔ گراوٹ سے عین اوپر آخری سبز کینڈل (${fmtP(ob.obBar.low)}–${fmtP(ob.obBar.high)}) باکس کریں۔`,
          ],
        },
      ],
      hint1: [
        'Locate the impulsive drop that leaves an FVG and closes below the dashed swing low; look at the last green candle right before it.',
        'ڈیشڈ لو توڑنے والی تیز گراوٹ اور FVG دیکھیں؛ اس سے عین پہلے آخری سبز کینڈل ڈھونڈیں۔',
      ],
      hint2: [
        `Box the up-close candle (${fmtP(ob.obBar.low)}–${fmtP(ob.obBar.high)}) at ${nyTag(ob.obBar.time)}.`,
        `${nyTag(ob.obBar.time)} پر مثبت کینڈل (${fmtP(ob.obBar.low)}–${fmtP(ob.obBar.high)}) باکس کریں۔`,
      ],
      spotlightRange: { startBar: Math.max(0, ob.obIdx - 5), endBar: Math.min(bars.length - 1, ob.fvg.c3Idx + 5) },
      passFeedback: [
        `Verified: ${fmtP(ob.obBar.low)}–${fmtP(ob.obBar.high)} is the unmitigated bearish OB before displacement, FVG, and MSS.`,
        `تصدیق شدہ: ${fmtP(ob.obBar.low)}–${fmtP(ob.obBar.high)} ڈسپلیسمنٹ، FVG اور MSS سے پہلے غیر مِٹیگیٹڈ بیرش OB ہے۔`,
      ],
      wrongFeedback: [
        `Box the last up-close candle (${fmtP(ob.obBar.low)}–${fmtP(ob.obBar.high)}) before the bearish displacement.`,
        `بیرش ڈسپلیسمنٹ سے پہلے آخری مثبت کینڈل (${fmtP(ob.obBar.low)}–${fmtP(ob.obBar.high)}) باکس کریں۔`,
      ],
      solutionSummary: [
        `Bearish OB spans ${fmtP(ob.obBar.low)}–${fmtP(ob.obBar.high)}.`,
        `بیرش OB کی حدود ${fmtP(ob.obBar.low)}–${fmtP(ob.obBar.high)} ہیں۔`,
      ],
    });
  }

  // B3: Selection — Mitigated OB vs Fresh Unmitigated OB
  {
    const { bars, match } = pickFree(all120_160, (b) => {
      const obs = findValidObs(b);
      const mitigated = obs.find((o) => o.mitigatedLater && o.obBar.high - o.obBar.low >= 2.5);
      const fresh = obs.find((o) => !o.mitigatedLater && o.obBar.high - o.obBar.low >= 2.5 && Math.abs(o.obIdx - (mitigated?.obIdx ?? 0)) >= 12);
      if (!mitigated || !fresh) return null;
      return { mitigated, fresh, overlays: buildSessionOverlays(b) };
    });
    const { mitigated, fresh } = match;
    boards.push({
      id: 'ob-b3-selection',
      kind: 'selection',
      dataSource: 'historical-nq',
      title: ['Board 3 · Fresh OB vs. Already-Mitigated OB', 'بورڈ 3 · تازہ OB بمقابلہ مِٹیگیٹڈ OB'],
      prompt: [
        `Two valid OBs formed in this session, but one was already mitigated. Box the fresh unmitigated ${fresh.dir === 'bull' ? 'Bullish' : 'Bearish'} OB (${fmtP(fresh.obBar.low)}–${fmtP(fresh.obBar.high)}).`,
        `اس سیشن میں دو درست OB بنے مگر ایک پہلے ہی مِٹیگیٹ ہو چکا ہے۔ تازہ غیر مِٹیگیٹڈ OB (${fmtP(fresh.obBar.low)}–${fmtP(fresh.obBar.high)}) باکس کریں۔`,
      ],
      instrument: 'NQ=F',
      timeframe: bars[1].time - bars[0].time === 60 ? 'M1' : 'M5',
      tickSize: 0.25,
      priceDecimals: 2,
      allowedTools: ['box'],
      allowNoSetup: false,
      bars,
      contextOverlays: match.overlays,
      targets: [
        {
          id: 'fresh-ob',
          tool: 'box',
          label: [`Fresh OB (${fmtP(fresh.obBar.low)}–${fmtP(fresh.obBar.high)})`, `تازہ OB (${fmtP(fresh.obBar.low)}–${fmtP(fresh.obBar.high)})`],
          startTime: fresh.obBar.time,
          endTime: bars[Math.min(bars.length - 1, fresh.obIdx + 4)].time,
          barTolerance: 3,
          topPrice: fresh.obBar.high,
          bottomPrice: fresh.obBar.low,
          priceTolerance: Math.max(3, (fresh.obBar.high - fresh.obBar.low) * 0.35),
        },
      ],
      nearMissRules: [
        {
          id: 'picked-mitigated-ob',
          match: {
            tool: 'box',
            startTimeRange: [mitigated.obBar.time - 300, mitigated.obBar.time + 300],
          },
          feedback: [
            `That earlier OB (${fmtP(mitigated.obBar.low)}–${fmtP(mitigated.obBar.high)}) was already revisited and mitigated. Box the untouched OB at ${fmtP(fresh.obBar.low)}–${fmtP(fresh.obBar.high)}.`,
            `پہلا OB (${fmtP(mitigated.obBar.low)}–${fmtP(mitigated.obBar.high)}) پہلے ہی مِٹیگیٹ ہو چکا ہے۔ ${fmtP(fresh.obBar.low)}–${fmtP(fresh.obBar.high)} پر غیر چھویا OB باکس کریں۔`,
          ],
        },
      ],
      hint1: [
        'Check whether price returned into an earlier OB afterward; choose the one never revisited.',
        'دیکھیں کیا قیمت بعد میں پچھلے OB میں واپس آئی؛ وہ چنیں جسے دوبارہ نہیں چھوا گیا۔',
      ],
      hint2: [
        `Box the fresh OB at ${fmtP(fresh.obBar.low)}–${fmtP(fresh.obBar.high)} (${nyTag(fresh.obBar.time)}).`,
        `${nyTag(fresh.obBar.time)} پر تازہ OB (${fmtP(fresh.obBar.low)}–${fmtP(fresh.obBar.high)}) باکس کریں۔`,
      ],
      spotlightRange: { startBar: Math.max(0, fresh.obIdx - 5), endBar: Math.min(bars.length - 1, fresh.fvg.c3Idx + 5) },
      passFeedback: [
        `Verified: ${fmtP(fresh.obBar.low)}–${fmtP(fresh.obBar.high)} remains completely unmitigated.`,
        `تصدیق شدہ: ${fmtP(fresh.obBar.low)}–${fmtP(fresh.obBar.high)} مکمل طور پر غیر مِٹیگیٹڈ ہے۔`,
      ],
      wrongFeedback: [
        `Box the unmitigated OB at ${fmtP(fresh.obBar.low)}–${fmtP(fresh.obBar.high)}.`,
        `${fmtP(fresh.obBar.low)}–${fmtP(fresh.obBar.high)} پر غیر مِٹیگیٹڈ OB باکس کریں۔`,
      ],
      solutionSummary: [
        `Fresh unmitigated OB spans ${fmtP(fresh.obBar.low)}–${fmtP(fresh.obBar.high)}.`,
        `تازہ غیر مِٹیگیٹڈ OB کی حدود ${fmtP(fresh.obBar.low)}–${fmtP(fresh.obBar.high)} ہیں۔`,
      ],
    });
  }

  // B4: Nuance — Weak opposing candle without displacement vs real OB with displacement + FVG
  {
    const { bars, match } = pickFree(all120_160, (b) => {
      const obs = findValidObs(b).filter((o) => !o.mitigatedLater && o.obBar.high - o.obBar.low >= 2.5);
      if (!obs.length) return null;
      const ob = obs[0];
      // Find an earlier opposing candle without any nearby FVG
      const fvgs = findFvgs(b, 2.0);
      const weak = b.findIndex(
        (c, idx) =>
          idx >= 10 &&
          idx < ob.obIdx - 10 &&
          (ob.dir === 'bull' ? c.close < c.open : c.close > c.open) &&
          !fvgs.some((f) => Math.abs(f.c1Idx - idx) <= 4),
      );
      if (weak < 0) return null;
      return { ob, weakIdx: weak, weakBar: b[weak], overlays: buildSessionOverlays(b) };
    });
    const { ob, weakBar } = match;
    boards.push({
      id: 'ob-b4-nuance',
      kind: 'nuance',
      dataSource: 'historical-nq',
      title: ['Board 4 · Displacement Requirement Check', 'بورڈ 4 · ڈسپلیسمنٹ کی شرط کی جانچ'],
      prompt: [
        `Only an opposing candle followed by real displacement + FVG + MSS qualifies as an Order Block. Box the true OB (${fmtP(ob.obBar.low)}–${fmtP(ob.obBar.high)}).`,
        `صرف وہ مخالف کینڈل آرڈر بلاک ہے جس کے بعد حقیقی ڈسپلیسمنٹ + FVG + MSS ہو۔ درست OB (${fmtP(ob.obBar.low)}–${fmtP(ob.obBar.high)}) باکس کریں۔`,
      ],
      instrument: 'NQ=F',
      timeframe: bars[1].time - bars[0].time === 60 ? 'M1' : 'M5',
      tickSize: 0.25,
      priceDecimals: 2,
      allowedTools: ['box'],
      allowNoSetup: false,
      bars,
      contextOverlays: match.overlays,
      targets: [
        {
          id: 'true-ob-disp',
          tool: 'box',
          label: [`Qualified OB (${fmtP(ob.obBar.low)}–${fmtP(ob.obBar.high)})`, `اہل OB (${fmtP(ob.obBar.low)}–${fmtP(ob.obBar.high)})`],
          startTime: ob.obBar.time,
          endTime: bars[Math.min(bars.length - 1, ob.obIdx + 4)].time,
          barTolerance: 3,
          topPrice: ob.obBar.high,
          bottomPrice: ob.obBar.low,
          priceTolerance: Math.max(3, (ob.obBar.high - ob.obBar.low) * 0.35),
        },
      ],
      nearMissRules: [
        {
          id: 'no-disp-candle',
          match: {
            tool: 'box',
            startTimeRange: [weakBar.time - 300, weakBar.time + 300],
          },
          feedback: [
            `That earlier candle at ${nyTag(weakBar.time)} produced no displacement FVG. Require an FVG + MSS impulse after the opposing candle.`,
            `${nyTag(weakBar.time)} والی کینڈل کے بعد کوئی ڈسپلیسمنٹ FVG نہیں بنی۔ مخالف کینڈل کے بعد FVG + MSS ضروری ہے۔`,
          ],
        },
      ],
      hint1: [
        'Verify an unmitigated 3-candle FVG and structural break immediately follow your chosen candle.',
        'تصدیق کریں کہ منتخب کینڈل کے فوراً بعد FVG اور ڈھانچے کا بریک موجود ہو۔',
      ],
      hint2: [
        `Box ${fmtP(ob.obBar.low)}–${fmtP(ob.obBar.high)} at ${nyTag(ob.obBar.time)}.`,
        `${nyTag(ob.obBar.time)} پر ${fmtP(ob.obBar.low)}–${fmtP(ob.obBar.high)} باکس کریں۔`,
      ],
      spotlightRange: { startBar: Math.max(0, ob.obIdx - 5), endBar: Math.min(bars.length - 1, ob.fvg.c3Idx + 5) },
      passFeedback: [
        `Verified: ${fmtP(ob.obBar.low)}–${fmtP(ob.obBar.high)} launched genuine displacement with both an FVG and MSS.`,
        `تصدیق شدہ: ${fmtP(ob.obBar.low)}–${fmtP(ob.obBar.high)} کے بعد FVG اور MSS دونوں موجود ہیں۔`,
      ],
      wrongFeedback: [
        `Box the opposing candle at ${fmtP(ob.obBar.low)}–${fmtP(ob.obBar.high)} backed by real displacement.`,
        `حقیقی ڈسپلیسمنٹ والی مخالف کینڈل (${fmtP(ob.obBar.low)}–${fmtP(ob.obBar.high)}) باکس کریں۔`,
      ],
      solutionSummary: [
        `Qualified OB at ${fmtP(ob.obBar.low)}–${fmtP(ob.obBar.high)}.`,
        `اہل OB سطح ${fmtP(ob.obBar.low)}–${fmtP(ob.obBar.high)} پر ہے۔`,
      ],
    });
  }

  // B5: Trap — No valid OB (no displacement FVG + MSS)
  {
    const { bars, match } = pickFree([...w1m_140, ...w5m_140], (b) => {
      if (findValidObs(b, 6.0).length > 0) return null;
      const midIdx = Math.floor(b.length / 2);
      return { midBar: b[midIdx], midIdx, overlays: buildSessionOverlays(b) };
    }, 'ob-b5-trap');
    boards.push({
      id: 'ob-b5-trap',
      kind: 'trap',
      dataSource: 'historical-nq',
      title: ['Board 5 · Choppy Pullback Trap (No Valid OB)', 'بورڈ 5 · بغیر ڈسپلیسمنٹ چوپ جال (OB نہیں)'],
      prompt: [
        'Inspect all opposing candles in this range-bound NQ=F slice. If none launches a qualifying displacement FVG + MSS, choose No Valid Setup.',
        'اس رینج میں موجود تمام مخالف کینڈلز جانچیں۔ اگر کسی کے بعد FVG + MSS ڈسپلیسمنٹ نہیں تو کوئی موزوں سیٹ اپ نہیں چنیں۔',
      ],
      instrument: 'NQ=F',
      timeframe: bars[1].time - bars[0].time === 60 ? 'M1' : 'M5',
      tickSize: 0.25,
      priceDecimals: 2,
      allowedTools: ['box'],
      allowNoSetup: true,
      bars,
      contextOverlays: match.overlays,
      targets: [],
      nearMissRules: [
        {
          id: 'chop-ob-trap',
          match: { tool: 'box', startTimeRange: [bars[0].time, bars[bars.length - 1].time] },
          feedback: [
            'Every opposing candle here is followed by overlapping wicks without a qualifying FVG + MSS impulse. An opposing candle alone is not an Order Block.',
            'یہاں ہر مخالف کینڈل کے بعد اوورلیپنگ وِکس ہیں، FVG + MSS ڈسپلیسمنٹ نہیں۔ محض مخالف کینڈل آرڈر بلاک نہیں ہوتی۔',
          ],
        },
      ],
      hint1: [
        'Check whether any move leaves a 3-candle FVG AND breaks a prior 3-bar swing on the close.',
        'جانچیں کہ آیا کوئی حرکت 3-کینڈل FVG چھوڑ کر پچھلا سوئنگ توڑتی ہے یا نہیں۔',
      ],
      hint2: [
        'None of these pullbacks produce qualifying displacement + FVG + MSS. Select No Valid Setup.',
        'ان میں سے کوئی پل بیک FVG + MSS ڈسپلیسمنٹ نہیں بناتا۔ کوئی موزوں سیٹ اپ نہیں چنیں۔',
      ],
      spotlightRange: { startBar: Math.max(0, match.midIdx - 12), endBar: Math.min(bars.length - 1, match.midIdx + 12) },
      passFeedback: [
        'Correct: without displacement creating an FVG and MSS, opposing candles remain ordinary chop, not Order Blocks.',
        'درست: FVG اور MSS بنانے والی ڈسپلیسمنٹ کے بغیر مخالف کینڈلز آرڈر بلاک نہیں بنتیں۔',
      ],
      wrongFeedback: [
        'No opposing candle here is followed by a qualifying FVG + MSS impulse. Choose No Valid Setup.',
        'یہاں کسی مخالف کینڈل کے بعد FVG + MSS نہیں ہے۔ کوئی موزوں سیٹ اپ نہیں چنیں۔',
      ],
      solutionSummary: [
        'No valid Order Block — lacks displacement + FVG + MSS.',
        'کوئی درست آرڈر بلاک نہیں — ڈسپلیسمنٹ + FVG + MSS غائب ہے۔',
      ],
    });
  }

  // B6: Historical M1 NY AM OB
  {
    const { bars, match } = pickFree([...w1m_140, ...w5m_140], (b) => {
      const obs = findValidObs(b).filter((o) => !o.mitigatedLater && o.obBar.high - o.obBar.low >= 3);
      if (!obs.length) return null;
      return { ob: obs[obs.length - 1], overlays: buildSessionOverlays(b) };
    });
    const { ob } = match;
    boards.push({
      id: 'ob-b6-historical',
      kind: 'historical',
      dataSource: 'historical-nq',
      title: [`Board 6 · Real NQ=F ${ob.dir === 'bull' ? 'Bullish' : 'Bearish'} OB`, `بورڈ 6 · حقیقی NQ=F ${ob.dir === 'bull' ? 'بلش' : 'بیرش'} OB`],
      prompt: [
        `Box the unmitigated ${ob.dir === 'bull' ? 'Bullish' : 'Bearish'} Order Block (${fmtP(ob.obBar.low)}–${fmtP(ob.obBar.high)}) at ${nyTag(ob.obBar.time)} before the displacement + MSS.`,
        `${nyTag(ob.obBar.time)} پر ڈسپلیسمنٹ + MSS سے پہلے غیر مِٹیگیٹڈ ${ob.dir === 'bull' ? 'بلش' : 'بیرش'} OB (${fmtP(ob.obBar.low)}–${fmtP(ob.obBar.high)}) باکس کریں۔`,
      ],
      instrument: 'NQ=F',
      timeframe: bars[1].time - bars[0].time === 60 ? 'M1' : 'M5',
      tickSize: 0.25,
      priceDecimals: 2,
      allowedTools: ['box'],
      allowNoSetup: false,
      bars,
      contextOverlays: [
        ...match.overlays,
        { kind: 'level', label: [`MSS Level (${fmtP(ob.mssSwing.price)})`, `MSS سطح (${fmtP(ob.mssSwing.price)})`], price: ob.mssSwing.price, style: 'dashed' },
      ],
      targets: [
        {
          id: 'hist-ob',
          tool: 'box',
          label: [`Order Block (${fmtP(ob.obBar.low)}–${fmtP(ob.obBar.high)})`, `آرڈر بلاک (${fmtP(ob.obBar.low)}–${fmtP(ob.obBar.high)})`],
          startTime: ob.obBar.time,
          endTime: bars[Math.min(bars.length - 1, ob.obIdx + 4)].time,
          barTolerance: 3,
          topPrice: ob.obBar.high,
          bottomPrice: ob.obBar.low,
          priceTolerance: Math.max(3, (ob.obBar.high - ob.obBar.low) * 0.35),
        },
      ],
      hint1: [
        'Find the displacement leg that crosses the dashed MSS line and box the last opposing candle at its start.',
        'ڈیشڈ MSS لکیر عبور کرنے والی ڈسپلیسمنٹ ڈھونڈیں اور آغاز کی آخری مخالف کینڈل باکس کریں۔',
      ],
      hint2: [
        `Box ${fmtP(ob.obBar.low)}–${fmtP(ob.obBar.high)} at ${nyTag(ob.obBar.time)}.`,
        `${nyTag(ob.obBar.time)} پر ${fmtP(ob.obBar.low)}–${fmtP(ob.obBar.high)} باکس کریں۔`,
      ],
      spotlightRange: { startBar: Math.max(0, ob.obIdx - 5), endBar: Math.min(bars.length - 1, ob.fvg.c3Idx + 5) },
      passFeedback: [
        `Verified: ${fmtP(ob.obBar.low)}–${fmtP(ob.obBar.high)} is the qualifying Order Block before displacement + FVG + MSS.`,
        `تصدیق شدہ: ${fmtP(ob.obBar.low)}–${fmtP(ob.obBar.high)} ڈسپلیسمنٹ + FVG + MSS سے پہلے درست آرڈر بلاک ہے۔`,
      ],
      wrongFeedback: [
        `Box the opposing candle (${fmtP(ob.obBar.low)}–${fmtP(ob.obBar.high)}) at the base of the MSS displacement.`,
        `MSS ڈسپلیسمنٹ کی بنیاد پر مخالف کینڈل (${fmtP(ob.obBar.low)}–${fmtP(ob.obBar.high)}) باکس کریں۔`,
      ],
      solutionSummary: [
        `Order Block spans ${fmtP(ob.obBar.low)}–${fmtP(ob.obBar.high)}.`,
        `آرڈر بلاک کی حدود ${fmtP(ob.obBar.low)}–${fmtP(ob.obBar.high)} ہیں۔`,
      ],
    });
  }

  boards.forEach(verifyBoard);
  return {
    slug: 'order-block',
    title: ['Order Blocks: Displacement & Mitigation', 'آرڈر بلاکس: ڈسپلیسمنٹ اور مِٹیگیشن'],
    subtitle: [
      'Identify the last opposing candle before genuine FVG + MSS displacement and reject mitigated or chop-only blocks on NQ=F.',
      'NQ=F پر حقیقی FVG + MSS ڈسپلیسمنٹ سے پہلے آخری مخالف کینڈل پہچانیں اور مِٹیگیٹڈ یا بغیر ڈسپلیسمنٹ بلاکس مسترد کریں۔',
    ],
    chapterSlug: 'order-blocks-ob-and-mitigation',
    chapterTitle: ['Order Blocks (OB) & Mitigation', 'آرڈر بلاکس اور مِٹیگیشن'],
    estimatedMinutes: 10,
    boards,
  };
}

// =========================================================================
// DRILL 5: ifvg-reversal.json (120-160 bars, Full Body Close Flip vs Wick-Only Test)
// =========================================================================
function buildIfvgPack(): ChartDrillPack {
  const boards: DrillBoard[] = [];

  // B1: Bullish FVG flipped into Bearish IFVG via body close below
  {
    const { bars, match } = pickFree(all120_160, (b) => {
      const fvg = findFvgs(b, 3.0).find((f) => f.dir === 'bull' && f.bodyInvertedAt !== null && f.bodyInvertedAt < b.length - 6);
      if (!fvg) return null;
      return { fvg, flipBar: b[fvg.bodyInvertedAt!], overlays: buildSessionOverlays(b) };
    });
    const { fvg, flipBar } = match;
    boards.push({
      id: 'ifvg-b1-bear',
      kind: 'clean',
      dataSource: 'historical-nq',
      title: ['Board 1 · Bullish FVG Flipped to Bearish IFVG', 'بورڈ 1 · بلش FVG سے بیرش IFVG پلٹاؤ'],
      prompt: [
        `A bullish FVG (${fmtP(fvg.bottom)}–${fmtP(fvg.top)}) suffered a full body close below ${fmtP(fvg.bottom)} at ${nyTag(flipBar.time)}. Box the inverted IFVG zone.`,
        `بلش FVG (${fmtP(fvg.bottom)}–${fmtP(fvg.top)}) کے نیچے ${nyTag(flipBar.time)} پر مکمل باڈی کلوز آیا۔ پلٹ کر بننے والا بیرش IFVG زون باکس کریں۔`,
      ],
      instrument: 'NQ=F',
      timeframe: bars[1].time - bars[0].time === 60 ? 'M1' : 'M5',
      tickSize: 0.25,
      priceDecimals: 2,
      allowedTools: ['box'],
      allowNoSetup: false,
      bars,
      contextOverlays: [
        ...match.overlays,
        { kind: 'level', label: [`Flip Threshold (${fmtP(fvg.bottom)})`, `پلٹاؤ کی حد (${fmtP(fvg.bottom)})`], price: fvg.bottom, style: 'dashed' },
      ],
      targets: [
        {
          id: 'bear-ifvg-box',
          tool: 'box',
          label: [`Bearish IFVG (${fmtP(fvg.bottom)}–${fmtP(fvg.top)})`, `بیرش IFVG (${fmtP(fvg.bottom)}–${fmtP(fvg.top)})`],
          startTime: bars[fvg.c1Idx].time,
          endTime: flipBar.time,
          barTolerance: 4,
          topPrice: fvg.top,
          bottomPrice: fvg.bottom,
          priceTolerance: Math.max(3, fvg.size * 0.35),
        },
      ],
      hint1: [
        'Locate the original bullish gap between candle 1 high and candle 3 low that later gets closed below.',
        'کینڈل 1 ہائی اور کینڈل 3 لو کے درمیان وہ بلش گیپ ڈھونڈیں جس کے نیچے بعد میں کینڈل بند ہوئی۔',
      ],
      hint2: [
        `Box ${fmtP(fvg.bottom)}–${fmtP(fvg.top)} spanning from the original gap across the close-through.`,
        `اصل گیپ سے کلوز تھرو تک ${fmtP(fvg.bottom)}–${fmtP(fvg.top)} باکس کریں۔`,
      ],
      spotlightRange: { startBar: Math.max(0, fvg.c1Idx - 2), endBar: Math.min(bars.length - 1, fvg.bodyInvertedAt! + 4) },
      passFeedback: [
        `Verified: closing at ${fmtP(flipBar.close)} below ${fmtP(fvg.bottom)} flipped ${fmtP(fvg.bottom)}–${fmtP(fvg.top)} into a Bearish IFVG.`,
        `تصدیق شدہ: ${fmtP(fvg.bottom)} کے نیچے ${fmtP(flipBar.close)} پر بندش نے ${fmtP(fvg.bottom)}–${fmtP(fvg.top)} کو بیرش IFVG بنا دیا۔`,
      ],
      wrongFeedback: [
        `Box the FVG zone ${fmtP(fvg.bottom)}–${fmtP(fvg.top)} that suffered a full body close below ${fmtP(fvg.bottom)}.`,
        `${fmtP(fvg.bottom)}–${fmtP(fvg.top)} والا وہ FVG زون باکس کریں جس کے نیچے مکمل باڈی بند ہوئی۔`,
      ],
      solutionSummary: [
        `Bearish IFVG spans ${fmtP(fvg.bottom)}–${fmtP(fvg.top)}.`,
        `بیرش IFVG کی حدود ${fmtP(fvg.bottom)}–${fmtP(fvg.top)} ہیں۔`,
      ],
    });
  }

  // B2: Bearish FVG flipped into Bullish IFVG via body close above
  {
    const { bars, match } = pickFree(all120_160, (b) => {
      const fvg = findFvgs(b, 3.0).find((f) => f.dir === 'bear' && f.bodyInvertedAt !== null && f.bodyInvertedAt < b.length - 6);
      if (!fvg) return null;
      return { fvg, flipBar: b[fvg.bodyInvertedAt!], overlays: buildSessionOverlays(b) };
    });
    const { fvg, flipBar } = match;
    boards.push({
      id: 'ifvg-b2-bull',
      kind: 'clean',
      dataSource: 'historical-nq',
      title: ['Board 2 · Bearish FVG Flipped to Bullish IFVG', 'بورڈ 2 · بیرش FVG سے بلش IFVG پلٹاؤ'],
      prompt: [
        `Box the bearish FVG (${fmtP(fvg.bottom)}–${fmtP(fvg.top)}) that inverted into a Bullish IFVG when a candle body closed above ${fmtP(fvg.top)} at ${nyTag(flipBar.time)}.`,
        `وہ بیرش FVG (${fmtP(fvg.bottom)}–${fmtP(fvg.top)}) باکس کریں جو ${nyTag(flipBar.time)} پر ${fmtP(fvg.top)} کے اوپر باڈی کلوز کے بعد بلش IFVG میں بدل گیا۔`,
      ],
      instrument: 'NQ=F',
      timeframe: bars[1].time - bars[0].time === 60 ? 'M1' : 'M5',
      tickSize: 0.25,
      priceDecimals: 2,
      allowedTools: ['box'],
      allowNoSetup: false,
      bars,
      contextOverlays: [
        ...match.overlays,
        { kind: 'level', label: [`Flip Threshold (${fmtP(fvg.top)})`, `پلٹاؤ کی حد (${fmtP(fvg.top)})`], price: fvg.top, style: 'dashed' },
      ],
      targets: [
        {
          id: 'bull-ifvg-box',
          tool: 'box',
          label: [`Bullish IFVG (${fmtP(fvg.bottom)}–${fmtP(fvg.top)})`, `بلش IFVG (${fmtP(fvg.bottom)}–${fmtP(fvg.top)})`],
          startTime: bars[fvg.c1Idx].time,
          endTime: flipBar.time,
          barTolerance: 4,
          topPrice: fvg.top,
          bottomPrice: fvg.bottom,
          priceTolerance: Math.max(3, fvg.size * 0.35),
        },
      ],
      hint1: [
        'Find the bearish 3-candle FVG whose upper boundary (candle 1 low) was broken with a full body close above.',
        'وہ بیرش 3-کینڈل FVG تلاش کریں جس کی اوپری حد کے اوپر مکمل باڈی کلوز ہوا ہو۔',
      ],
      hint2: [
        `Box ${fmtP(fvg.bottom)}–${fmtP(fvg.top)}.`,
        `${fmtP(fvg.bottom)}–${fmtP(fvg.top)} باکس کریں۔`,
      ],
      spotlightRange: { startBar: Math.max(0, fvg.c1Idx - 2), endBar: Math.min(bars.length - 1, fvg.bodyInvertedAt! + 4) },
      passFeedback: [
        `Verified: body close at ${fmtP(flipBar.close)} above ${fmtP(fvg.top)} inverted the zone into a Bullish IFVG.`,
        `تصدیق شدہ: ${fmtP(fvg.top)} کے اوپر ${fmtP(flipBar.close)} کی بندش نے زون کو بلش IFVG میں بدل دیا۔`,
      ],
      wrongFeedback: [
        `Box the inverted bearish FVG (${fmtP(fvg.bottom)}–${fmtP(fvg.top)}).`,
        `پلٹے ہوئے بیرش FVG (${fmtP(fvg.bottom)}–${fmtP(fvg.top)}) کو باکس کریں۔`,
      ],
      solutionSummary: [
        `Bullish IFVG spans ${fmtP(fvg.bottom)}–${fmtP(fvg.top)}.`,
        `بلش IFVG کی حدود ${fmtP(fvg.bottom)}–${fmtP(fvg.top)} ہیں۔`,
      ],
    });
  }

  // B3: Trap — Wick-only pierce through FVG (no body close beyond -> No IFVG!)
  {
    const { bars, match } = pickFree(all120_160, (b) => {
      const fvgs = findFvgs(b, 4.0);
      const wickOnly = fvgs.find((f) => f.bodyInvertedAt === null && f.wickOnlyBeyondAt !== null);
      if (!wickOnly) return null;
      return { fvg: wickOnly, wickBar: b[wickOnly.wickOnlyBeyondAt!], overlays: buildSessionOverlays(b) };
    }, 'ifvg-b3-trap-wick');
    const { fvg, wickBar } = match;
    boards.push({
      id: 'ifvg-b3-trap-wick',
      kind: 'trap',
      dataSource: 'historical-nq',
      title: ['Board 3 · Wick-Only Test Trap (No IFVG Flip)', 'بورڈ 3 · صرف وِک ٹیسٹ جال (IFVG پلٹاؤ نہیں)'],
      prompt: [
        `A candle wicked beyond the shaded/highlighted FVG (${fmtP(fvg.bottom)}–${fmtP(fvg.top)}) at ${nyTag(wickBar.time)}. Check the close: box an IFVG only if a full body closed through, otherwise choose No Valid Setup.`,
        `${nyTag(wickBar.time)} پر کینڈل کی وِک FVG (${fmtP(fvg.bottom)}–${fmtP(fvg.top)}) سے باہر نکلی۔ بندش جانچیں: صرف مکمل باڈی کلوز کی صورت میں IFVG باکس کریں، ورنہ کوئی موزوں سیٹ اپ نہیں چنیں۔`,
      ],
      instrument: 'NQ=F',
      timeframe: bars[1].time - bars[0].time === 60 ? 'M1' : 'M5',
      tickSize: 0.25,
      priceDecimals: 2,
      allowedTools: ['box'],
      allowNoSetup: true,
      bars,
      contextOverlays: [
        ...match.overlays,
        { kind: 'level', label: [`FVG Top (${fmtP(fvg.top)})`, `FVG اوپر (${fmtP(fvg.top)})`], price: fvg.top, style: 'dashed' },
        { kind: 'level', label: [`FVG Bottom (${fmtP(fvg.bottom)})`, `FVG نیچے (${fmtP(fvg.bottom)})`], price: fvg.bottom, style: 'dashed' },
      ],
      targets: [],
      nearMissRules: [
        {
          id: 'boxed-wick-only-fvg',
          match: {
            tool: 'box',
            topPriceRange: [fvg.top - 5, fvg.top + 5],
            bottomPriceRange: [fvg.bottom - 5, fvg.bottom + 5],
          },
          feedback: [
            `A wick pierced past the boundary at ${nyTag(wickBar.time)}, but the candle body closed at ${fmtP(wickBar.close)} — NOT beyond the FVG. Without a body close through, the FVG never flipped into an IFVG.`,
            `${nyTag(wickBar.time)} پر صرف وِک باہر نکلی مگر باڈی ${fmtP(wickBar.close)} پر اندر ہی بند ہوئی۔ باڈی کلوز کے بغیر FVG، IFVG نہیں بنتا۔`,
          ],
        },
      ],
      hint1: [
        'Inspect the candle body close at the dashed FVG boundaries — a wick alone does not invert an FVG.',
        'ڈیشڈ FVG حدود پر کینڈل کی باڈی بندش دیکھیں — صرف وِک FVG کو نہیں پلٹتی۔',
      ],
      hint2: [
        `No candle closed beyond the FVG (${fmtP(fvg.bottom)}–${fmtP(fvg.top)}). Choose No Valid Setup.`,
        `کسی کینڈل نے FVG (${fmtP(fvg.bottom)}–${fmtP(fvg.top)}) کے پار باڈی کلوز نہیں دیا۔ کوئی موزوں سیٹ اپ نہیں چنیں۔`,
      ],
      spotlightRange: { startBar: Math.max(0, fvg.c1Idx - 2), endBar: Math.min(bars.length - 1, fvg.wickOnlyBeyondAt! + 4) },
      passFeedback: [
        `Correct: ${nyTag(wickBar.time)} only tested the FVG with a wick (${fmtP(wickBar.close)} close), so no IFVG inversion occurred.`,
        `درست: ${nyTag(wickBar.time)} پر صرف وِک ٹیسٹ ہوا، مکمل باڈی کلوز نہ ہونے سے کوئی IFVG نہیں بنا۔`,
      ],
      wrongFeedback: [
        'An IFVG requires a full candle body close through the far boundary — wick-only spikes do not qualify. Choose No Valid Setup.',
        'IFVG کے لیے مکمل کینڈل باڈی کا پار بند ہونا ضروری ہے — صرف وِک کافی نہیں۔ کوئی موزوں سیٹ اپ نہیں چنیں۔',
      ],
      solutionSummary: [
        'Wick-only test without body close — no valid IFVG.',
        'باڈی کلوز کے بغیر صرف وِک ٹیسٹ — کوئی درست IFVG نہیں۔',
      ],
    });
  }

  // B4: Nuance — Box the IFVG AND Pin the exact body-close inversion candle
  {
    const { bars, match } = pickFree(all120_160, (b) => {
      const fvg = findFvgs(b, 3.0).find((f) => f.bodyInvertedAt !== null && f.bodyInvertedAt < b.length - 5);
      if (!fvg) return null;
      return { fvg, flipBar: b[fvg.bodyInvertedAt!], overlays: buildSessionOverlays(b) };
    });
    const { fvg, flipBar } = match;
    boards.push({
      id: 'ifvg-b4-nuance',
      kind: 'nuance',
      dataSource: 'historical-nq',
      title: ['Board 4 · Box the IFVG + Pin the Inversion Close Candle', 'بورڈ 4 · IFVG باکس اور پلٹاؤ کلوز کینڈل پن'],
      prompt: [
        `Box the inverted FVG (${fmtP(fvg.bottom)}–${fmtP(fvg.top)}) AND Pin the exact candle (${nyTag(flipBar.time)}) whose body closed past ${fmtP(fvg.dir === 'bull' ? fvg.bottom : fvg.top)}.`,
        `پلٹے ہوئے FVG (${fmtP(fvg.bottom)}–${fmtP(fvg.top)}) کو باکس کریں اور وہ کینڈل (${nyTag(flipBar.time)}) پن کریں جس کی باڈی ${fmtP(fvg.dir === 'bull' ? fvg.bottom : fvg.top)} کے پار بند ہوئی۔`,
      ],
      instrument: 'NQ=F',
      timeframe: bars[1].time - bars[0].time === 60 ? 'M1' : 'M5',
      tickSize: 0.25,
      priceDecimals: 2,
      allowedTools: ['box', 'point'],
      allowNoSetup: false,
      bars,
      contextOverlays: match.overlays,
      targets: [
        {
          id: 'nuance-ifvg-box',
          tool: 'box',
          label: [`IFVG (${fmtP(fvg.bottom)}–${fmtP(fvg.top)})`, `IFVG (${fmtP(fvg.bottom)}–${fmtP(fvg.top)})`],
          startTime: bars[fvg.c1Idx].time,
          endTime: flipBar.time,
          barTolerance: 4,
          topPrice: fvg.top,
          bottomPrice: fvg.bottom,
          priceTolerance: Math.max(3, fvg.size * 0.35),
        },
        {
          id: 'nuance-ifvg-pin',
          tool: 'point',
          label: [`Body-Close Flip (${fmtP(flipBar.close)})`, `باڈی کلوز پلٹاؤ (${fmtP(flipBar.close)})`],
          time: flipBar.time,
          barTolerance: 2,
          price: flipBar.close,
          priceTolerance: 4.5,
        },
      ],
      hint1: [
        'Use Zone Box on the FVG boundaries and Point Pin on the close of the first candle that finishes completely past the gap.',
        'FVG کی حدود پر زون باکس لگائیں اور گیپ کے پار بند ہونے والی پہلی کینڈل کی بندش پر پوائنٹ پن لگائیں۔',
      ],
      hint2: [
        `Box ${fmtP(fvg.bottom)}–${fmtP(fvg.top)}; Pin ${fmtP(flipBar.close)} at ${nyTag(flipBar.time)}.`,
        `${fmtP(fvg.bottom)}–${fmtP(fvg.top)} باکس کریں؛ ${nyTag(flipBar.time)} پر ${fmtP(flipBar.close)} پن کریں۔`,
      ],
      spotlightRange: { startBar: Math.max(0, fvg.c1Idx - 2), endBar: Math.min(bars.length - 1, fvg.bodyInvertedAt! + 4) },
      passFeedback: [
        `Verified: both the IFVG zone (${fmtP(fvg.bottom)}–${fmtP(fvg.top)}) and the body-close confirmation candle (${fmtP(flipBar.close)}) are marked.`,
        `تصدیق شدہ: IFVG زون اور باڈی کلوز کی تصدیقی کینڈل (${fmtP(flipBar.close)}) دونوں درست نشان زد ہیں۔`,
      ],
      wrongFeedback: [
        `Mark both the IFVG Box (${fmtP(fvg.bottom)}–${fmtP(fvg.top)}) and Point Pin on the flip close (${fmtP(flipBar.close)}).`,
        `IFVG باکس (${fmtP(fvg.bottom)}–${fmtP(fvg.top)}) اور پلٹاؤ کلوز پن (${fmtP(flipBar.close)}) دونوں لگائیں۔`,
      ],
      solutionSummary: [
        `IFVG ${fmtP(fvg.bottom)}–${fmtP(fvg.top)}; inversion close at ${fmtP(flipBar.close)}.`,
        `IFVG ${fmtP(fvg.bottom)}–${fmtP(fvg.top)}؛ پلٹاؤ کلوز ${fmtP(flipBar.close)} پر۔`,
      ],
    });
  }

  // B5: Selection — Wick-only FVG vs True Body-Close IFVG in same slice
  {
    const { bars, match } = pickFree(all120_160, (b) => {
      const fvgs = findFvgs(b, 2.5);
      const wickOnly = fvgs.find((f) => f.bodyInvertedAt === null && f.wickOnlyBeyondAt !== null);
      const trueIfvg = fvgs.find((f) => f.bodyInvertedAt !== null && Math.abs(f.c1Idx - (wickOnly?.c1Idx ?? 0)) >= 10);
      if (!wickOnly || !trueIfvg) return null;
      return { wickOnly, trueIfvg, overlays: buildSessionOverlays(b) };
    });
    const { wickOnly, trueIfvg } = match;
    boards.push({
      id: 'ifvg-b5-selection',
      kind: 'selection',
      dataSource: 'historical-nq',
      title: ['Board 5 · True Body-Close IFVG vs. Wick-Only Gap', 'بورڈ 5 · حقیقی IFVG بمقابلہ صرف وِک گیپ'],
      prompt: [
        `One FVG only saw a wick pierce without closing through; the other received a full body close through. Box the valid IFVG (${fmtP(trueIfvg.bottom)}–${fmtP(trueIfvg.top)}).`,
        `ایک FVG میں صرف وِک گئی اور باڈی اندر بند ہوئی؛ دوسرے میں مکمل باڈی کلوز پار ہوا۔ درست IFVG (${fmtP(trueIfvg.bottom)}–${fmtP(trueIfvg.top)}) باکس کریں۔`,
      ],
      instrument: 'NQ=F',
      timeframe: bars[1].time - bars[0].time === 60 ? 'M1' : 'M5',
      tickSize: 0.25,
      priceDecimals: 2,
      allowedTools: ['box'],
      allowNoSetup: false,
      bars,
      contextOverlays: match.overlays,
      targets: [
        {
          id: 'valid-ifvg-sel',
          tool: 'box',
          label: [`Valid IFVG (${fmtP(trueIfvg.bottom)}–${fmtP(trueIfvg.top)})`, `درست IFVG (${fmtP(trueIfvg.bottom)}–${fmtP(trueIfvg.top)})`],
          startTime: bars[trueIfvg.c1Idx].time,
          endTime: bars[trueIfvg.bodyInvertedAt!].time,
          barTolerance: 4,
          topPrice: trueIfvg.top,
          bottomPrice: trueIfvg.bottom,
          priceTolerance: Math.max(3, trueIfvg.size * 0.35),
        },
      ],
      nearMissRules: [
        {
          id: 'picked-wick-gap',
          match: {
            tool: 'box',
            topPriceRange: [wickOnly.top - 5, wickOnly.top + 5],
            bottomPriceRange: [wickOnly.bottom - 5, wickOnly.bottom + 5],
          },
          feedback: [
            `That FVG (${fmtP(wickOnly.bottom)}–${fmtP(wickOnly.top)}) only had a wick test without a body close through. Box the IFVG at ${fmtP(trueIfvg.bottom)}–${fmtP(trueIfvg.top)}.`,
            `اس FVG (${fmtP(wickOnly.bottom)}–${fmtP(wickOnly.top)}) میں صرف وِک آئی، باڈی پار نہیں ہوئی۔ ${fmtP(trueIfvg.bottom)}–${fmtP(trueIfvg.top)} والا درست IFVG باکس کریں۔`,
          ],
        },
      ],
      hint1: [
        'Verify which FVG has a candle body finishing completely past its far boundary.',
        'جانچیں کہ کس FVG کی آخری حد کے پار کینڈل کی باڈی مکمل بند ہوئی۔',
      ],
      hint2: [
        `Box ${fmtP(trueIfvg.bottom)}–${fmtP(trueIfvg.top)}.`,
        `${fmtP(trueIfvg.bottom)}–${fmtP(trueIfvg.top)} باکس کریں۔`,
      ],
      spotlightRange: {
        startBar: Math.max(0, trueIfvg.c1Idx - 2),
        endBar: Math.min(bars.length - 1, trueIfvg.bodyInvertedAt! + 4),
      },
      passFeedback: [
        `Verified: ${fmtP(trueIfvg.bottom)}–${fmtP(trueIfvg.top)} inverted cleanly on a full body close.`,
        `تصدیق شدہ: ${fmtP(trueIfvg.bottom)}–${fmtP(trueIfvg.top)} مکمل باڈی کلوز کے ساتھ IFVG بنا۔`,
      ],
      wrongFeedback: [
        `Box the true body-close IFVG at ${fmtP(trueIfvg.bottom)}–${fmtP(trueIfvg.top)}.`,
        `${fmtP(trueIfvg.bottom)}–${fmtP(trueIfvg.top)} پر حقیقی باڈی کلوز IFVG باکس کریں۔`,
      ],
      solutionSummary: [
        `True IFVG spans ${fmtP(trueIfvg.bottom)}–${fmtP(trueIfvg.top)}.`,
        `حقیقی IFVG کی حدود ${fmtP(trueIfvg.bottom)}–${fmtP(trueIfvg.top)} ہیں۔`,
      ],
    });
  }

  // B6: Historical M1 NY AM IFVG
  {
    const { bars, match } = pickFree([...w1m_140, ...w5m_140], (b) => {
      const fvg = findFvgs(b, 3.5).find((f) => f.bodyInvertedAt !== null && f.bodyInvertedAt < b.length - 5);
      if (!fvg) return null;
      return { fvg, flipBar: b[fvg.bodyInvertedAt!], overlays: buildSessionOverlays(b) };
    });
    const { fvg, flipBar } = match;
    boards.push({
      id: 'ifvg-b6-historical',
      kind: 'historical',
      dataSource: 'historical-nq',
      title: [`Board 6 · Real NQ=F ${fvg.dir === 'bull' ? 'Bearish' : 'Bullish'} IFVG`, `بورڈ 6 · حقیقی NQ=F ${fvg.dir === 'bull' ? 'بیرش' : 'بلش'} IFVG`],
      prompt: [
        `Box the ${fvg.dir === 'bull' ? 'Bearish' : 'Bullish'} IFVG (${fmtP(fvg.bottom)}–${fmtP(fvg.top)}) confirmed by the body close at ${nyTag(flipBar.time)}.`,
        `${nyTag(flipBar.time)} پر باڈی کلوز سے تصدیق شدہ ${fvg.dir === 'bull' ? 'بیرش' : 'بلش'} IFVG (${fmtP(fvg.bottom)}–${fmtP(fvg.top)}) باکس کریں۔`,
      ],
      instrument: 'NQ=F',
      timeframe: bars[1].time - bars[0].time === 60 ? 'M1' : 'M5',
      tickSize: 0.25,
      priceDecimals: 2,
      allowedTools: ['box'],
      allowNoSetup: false,
      bars,
      contextOverlays: match.overlays,
      targets: [
        {
          id: 'hist-ifvg',
          tool: 'box',
          label: [`IFVG (${fmtP(fvg.bottom)}–${fmtP(fvg.top)})`, `IFVG (${fmtP(fvg.bottom)}–${fmtP(fvg.top)})`],
          startTime: bars[fvg.c1Idx].time,
          endTime: flipBar.time,
          barTolerance: 4,
          topPrice: fvg.top,
          bottomPrice: fvg.bottom,
          priceTolerance: Math.max(3.5, fvg.size * 0.35),
        },
      ],
      hint1: [
        'Find the 3-candle FVG that gets closed completely through in the opposite direction.',
        'وہ 3-کینڈل FVG تلاش کریں جس کے پار مخالف سمت میں مکمل بندش آئی۔',
      ],
      hint2: [
        `Box ${fmtP(fvg.bottom)}–${fmtP(fvg.top)}.`,
        `${fmtP(fvg.bottom)}–${fmtP(fvg.top)} باکس کریں۔`,
      ],
      spotlightRange: { startBar: Math.max(0, fvg.c1Idx - 2), endBar: Math.min(bars.length - 1, fvg.bodyInvertedAt! + 4) },
      passFeedback: [
        `Verified: ${fmtP(fvg.bottom)}–${fmtP(fvg.top)} inverted into an active IFVG on the ${fmtP(flipBar.close)} close.`,
        `تصدیق شدہ: ${fmtP(flipBar.close)} کلوز پر ${fmtP(fvg.bottom)}–${fmtP(fvg.top)} فعال IFVG میں بدل گیا۔`,
      ],
      wrongFeedback: [
        `Box the inverted FVG zone ${fmtP(fvg.bottom)}–${fmtP(fvg.top)}.`,
        `پلٹے ہوئے FVG زون ${fmtP(fvg.bottom)}–${fmtP(fvg.top)} کو باکس کریں۔`,
      ],
      solutionSummary: [
        `IFVG spans ${fmtP(fvg.bottom)}–${fmtP(fvg.top)}.`,
        `IFVG کی حدود ${fmtP(fvg.bottom)}–${fmtP(fvg.top)} ہیں۔`,
      ],
    });
  }

  boards.forEach(verifyBoard);
  return {
    slug: 'ifvg-reversal',
    title: ['Inverse Fair Value Gaps (IFVG)', 'انورس فیئر ویلیو گیپ (IFVG)'],
    subtitle: [
      'Require a full candle body close through an FVG to invert its role, and reject wick-only tests on NQ=F.',
      'NQ=F پر FVG کے کردار بدلنے کے لیے مکمل باڈی کلوز کی تصدیق کریں اور صرف وِک ٹیسٹ مسترد کریں۔',
    ],
    chapterSlug: 'inverse-fair-value-gaps-ifvg-role-reversal-imbalances',
    chapterTitle: ['Inverse Fair Value Gaps (IFVG)', 'انورس فیئر ویلیو گیپ (IFVG)'],
    estimatedMinutes: 10,
    boards,
  };
}

// =========================================================================
// DRILL 6: pd-array-matrix.json (145-180+ bars, Premium/Discount PD array selection)
// =========================================================================
function buildPdArrayPack(): ChartDrillPack {
  const boards: DrillBoard[] = [];

  function findMatrixSetup(bars: OhlcBar[], mode: 'bull-discount' | 'bear-premium' | 'dual-discount' | 'dual-premium') {
    const hi = Math.max(...bars.map((x) => x.high));
    const lo = Math.min(...bars.map((x) => x.low));
    const eq = Number(((hi + lo) / 2).toFixed(2));
    if (hi - lo < 30) return null;
    const fvgs = findFvgs(bars, 2.5);

    if (mode === 'bull-discount') {
      const discUnmit = fvgs.find((f) => f.dir === 'bull' && f.top < eq && f.fullFilledAt === null);
      const premWrong = fvgs.find((f) => f.bottom > eq);
      if (!discUnmit || !premWrong) return null;
      return { hi, lo, eq, target: discUnmit, distractor: premWrong };
    }
    if (mode === 'bear-premium') {
      const premUnmit = fvgs.find((f) => f.dir === 'bear' && f.bottom > eq && f.fullFilledAt === null);
      const discWrong = fvgs.find((f) => f.top < eq);
      if (!premUnmit || !discWrong) return null;
      return { hi, lo, eq, target: premUnmit, distractor: discWrong };
    }
    if (mode === 'dual-discount') {
      const unmit = fvgs.find((f) => f.dir === 'bull' && f.top < eq && f.fullFilledAt === null);
      const mit = fvgs.find((f) => f.dir === 'bull' && f.top < eq && f.fullFilledAt !== null && Math.abs(f.c1Idx - (unmit?.c1Idx ?? 0)) >= 8);
      if (!unmit || !mit) return null;
      return { hi, lo, eq, target: unmit, distractor: mit };
    }
    const unmit = fvgs.find((f) => f.dir === 'bear' && f.bottom > eq && f.fullFilledAt === null);
    const mit = fvgs.find((f) => f.dir === 'bear' && f.bottom > eq && f.fullFilledAt !== null && Math.abs(f.c1Idx - (unmit?.c1Idx ?? 0)) >= 8);
    if (!unmit || !mit) return null;
    return { hi, lo, eq, target: unmit, distractor: mit };
  }

  // B1: Bullish Discount array vs Premium distractor
  {
    const { bars, match } = pickFree(all140_180, (b) => {
      const m = findMatrixSetup(b, 'bull-discount');
      if (!m) return null;
      return { ...m, overlays: buildSessionOverlays(b) };
    });
    boards.push({
      id: 'pd-b1-disc',
      kind: 'clean',
      dataSource: 'historical-nq',
      title: ['Board 1 · Discount Half Bullish Array Selection', 'بورڈ 1 · ڈسکاؤنٹ نصف میں بلش ایرے کا انتخاب'],
      prompt: [
        `In this ${bars.length}-bar dealing range (50% EQ at ${fmtP(match.eq)}), select the unmitigated bullish FVG located in Discount (${fmtP(match.target.bottom)}–${fmtP(match.target.top)}).`,
        `اس ${bars.length}-کینڈل ڈیلنگ رینج (50% EQ: ${fmtP(match.eq)}) میں ڈسکاؤنٹ نصف کے اندر غیر مِٹیگیٹڈ بلش FVG (${fmtP(match.target.bottom)}–${fmtP(match.target.top)}) باکس کریں۔`,
      ],
      instrument: 'NQ=F',
      timeframe: bars[1].time - bars[0].time === 60 ? 'M1' : 'M5',
      tickSize: 0.25,
      priceDecimals: 2,
      allowedTools: ['box'],
      allowNoSetup: false,
      bars,
      contextOverlays: [
        ...match.overlays,
        { kind: 'level', label: [`Range High (${fmtP(match.hi)})`, `رینج ہائی (${fmtP(match.hi)})`], price: match.hi, style: 'dashed' },
        { kind: 'level', label: [`50% Equilibrium (${fmtP(match.eq)})`, `50% توازن (${fmtP(match.eq)})`], price: match.eq, style: 'solid' },
        { kind: 'level', label: [`Range Low (${fmtP(match.lo)})`, `رینج لو (${fmtP(match.lo)})`], price: match.lo, style: 'dashed' },
      ],
      targets: [
        {
          id: 'pd-disc-fvg',
          tool: 'box',
          label: [`Discount FVG (${fmtP(match.target.bottom)}–${fmtP(match.target.top)})`, `ڈسکاؤنٹ FVG (${fmtP(match.target.bottom)}–${fmtP(match.target.top)})`],
          startTime: bars[match.target.c1Idx].time,
          endTime: bars[match.target.c3Idx].time,
          barTolerance: 3,
          topPrice: match.target.top,
          bottomPrice: match.target.bottom,
          priceTolerance: Math.max(3, match.target.size * 0.35),
        },
      ],
      nearMissRules: [
        {
          id: 'wrong-half-premium',
          match: { tool: 'box', bottomPriceRange: [match.eq, match.hi + 20] },
          feedback: [
            `That zone sits in Premium (above 50% EQ ${fmtP(match.eq)}). For a bullish Discount array, look strictly below ${fmtP(match.eq)}.`,
            `یہ زون پریمیم (50% توازن ${fmtP(match.eq)} سے اوپر) میں ہے۔ بلش ڈسکاؤنٹ ایرے کے لیے ${fmtP(match.eq)} سے نیچے دیکھیں۔`,
          ],
        },
      ],
      hint1: [
        `Use the solid 50% Equilibrium line (${fmtP(match.eq)}) to filter out Premium arrays.`,
        `پریمیم ایریز کو ہٹانے کے لیے ${fmtP(match.eq)} کی 50% توازن لکیر استعمال کریں۔`,
      ],
      hint2: [
        `Box the Discount FVG at ${fmtP(match.target.bottom)}–${fmtP(match.target.top)}.`,
        `${fmtP(match.target.bottom)}–${fmtP(match.target.top)} پر ڈسکاؤنٹ FVG باکس کریں۔`,
      ],
      spotlightRange: { startBar: Math.max(0, match.target.c1Idx - 4), endBar: Math.min(bars.length - 1, match.target.c3Idx + 4) },
      passFeedback: [
        `Verified: ${fmtP(match.target.bottom)}–${fmtP(match.target.top)} sits in the Discount half below ${fmtP(match.eq)} EQ.`,
        `تصدیق شدہ: ${fmtP(match.target.bottom)}–${fmtP(match.target.top)} سطح ${fmtP(match.eq)} سے نیچے ڈسکاؤنٹ نصف میں ہے۔`,
      ],
      wrongFeedback: [
        `Box the unmitigated Discount FVG (${fmtP(match.target.bottom)}–${fmtP(match.target.top)}) below 50% EQ (${fmtP(match.eq)}).`,
        `50% EQ (${fmtP(match.eq)}) سے نیچے غیر مِٹیگیٹڈ ڈسکاؤنٹ FVG (${fmtP(match.target.bottom)}–${fmtP(match.target.top)}) باکس کریں۔`,
      ],
      solutionSummary: [
        `Discount FVG at ${fmtP(match.target.bottom)}–${fmtP(match.target.top)} (below ${fmtP(match.eq)} EQ).`,
        `ڈسکاؤنٹ FVG ${fmtP(match.target.bottom)}–${fmtP(match.target.top)} پر (${fmtP(match.eq)} سے نیچے)۔`,
      ],
    });
  }

  // B2: Bearish Premium array vs Discount distractor
  {
    const { bars, match } = pickFree(all140_180, (b) => {
      const m = findMatrixSetup(b, 'bear-premium');
      if (!m) return null;
      return { ...m, overlays: buildSessionOverlays(b) };
    });
    boards.push({
      id: 'pd-b2-prem',
      kind: 'clean',
      dataSource: 'historical-nq',
      title: ['Board 2 · Premium Half Bearish Array Selection', 'بورڈ 2 · پریمیم نصف میں بیرش ایرے کا انتخاب'],
      prompt: [
        `Filter by the 50% Equilibrium line (${fmtP(match.eq)}) and box the unmitigated bearish FVG sitting in Premium (${fmtP(match.target.bottom)}–${fmtP(match.target.top)}).`,
        `50% توازن لکیر (${fmtP(match.eq)}) کے مطابق پریمیم نصف میں موجود غیر مِٹیگیٹڈ بیرش FVG (${fmtP(match.target.bottom)}–${fmtP(match.target.top)}) باکس کریں۔`,
      ],
      instrument: 'NQ=F',
      timeframe: bars[1].time - bars[0].time === 60 ? 'M1' : 'M5',
      tickSize: 0.25,
      priceDecimals: 2,
      allowedTools: ['box'],
      allowNoSetup: false,
      bars,
      contextOverlays: [
        ...match.overlays,
        { kind: 'level', label: [`Range High (${fmtP(match.hi)})`, `رینج ہائی (${fmtP(match.hi)})`], price: match.hi, style: 'dashed' },
        { kind: 'level', label: [`50% Equilibrium (${fmtP(match.eq)})`, `50% توازن (${fmtP(match.eq)})`], price: match.eq, style: 'solid' },
        { kind: 'level', label: [`Range Low (${fmtP(match.lo)})`, `رینج لو (${fmtP(match.lo)})`], price: match.lo, style: 'dashed' },
      ],
      targets: [
        {
          id: 'pd-prem-fvg',
          tool: 'box',
          label: [`Premium FVG (${fmtP(match.target.bottom)}–${fmtP(match.target.top)})`, `پریمیم FVG (${fmtP(match.target.bottom)}–${fmtP(match.target.top)})`],
          startTime: bars[match.target.c1Idx].time,
          endTime: bars[match.target.c3Idx].time,
          barTolerance: 3,
          topPrice: match.target.top,
          bottomPrice: match.target.bottom,
          priceTolerance: Math.max(3, match.target.size * 0.35),
        },
      ],
      nearMissRules: [
        {
          id: 'wrong-half-discount',
          match: { tool: 'box', topPriceRange: [match.lo - 20, match.eq] },
          feedback: [
            `That array sits in Discount (below ${fmtP(match.eq)}). A bearish PD array belongs in Premium above 50% EQ.`,
            `یہ ایرے ڈسکاؤنٹ (${fmtP(match.eq)} سے نیچے) میں ہے۔ بیرش PD ایرے 50% EQ سے اوپر پریمیم میں ہوتا ہے۔`,
          ],
        },
      ],
      hint1: [
        `Look strictly above the solid 50% Equilibrium line (${fmtP(match.eq)}).`,
        `${fmtP(match.eq)} کی 50% توازن لکیر سے اوپر دیکھیں۔`,
      ],
      hint2: [
        `Box ${fmtP(match.target.bottom)}–${fmtP(match.target.top)}.`,
        `${fmtP(match.target.bottom)}–${fmtP(match.target.top)} باکس کریں۔`,
      ],
      spotlightRange: { startBar: Math.max(0, match.target.c1Idx - 4), endBar: Math.min(bars.length - 1, match.target.c3Idx + 4) },
      passFeedback: [
        `Verified: ${fmtP(match.target.bottom)}–${fmtP(match.target.top)} sits cleanly in Premium above ${fmtP(match.eq)}.`,
        `تصدیق شدہ: ${fmtP(match.target.bottom)}–${fmtP(match.target.top)} سطح ${fmtP(match.eq)} سے اوپر پریمیم میں ہے۔`,
      ],
      wrongFeedback: [
        `Box the Premium bearish FVG (${fmtP(match.target.bottom)}–${fmtP(match.target.top)}) above 50% EQ.`,
        `50% EQ سے اوپر پریمیم بیرش FVG (${fmtP(match.target.bottom)}–${fmtP(match.target.top)}) باکس کریں۔`,
      ],
      solutionSummary: [
        `Premium FVG at ${fmtP(match.target.bottom)}–${fmtP(match.target.top)}.`,
        `پریمیم FVG ${fmtP(match.target.bottom)}–${fmtP(match.target.top)} پر۔`,
      ],
    });
  }

  // B3: Dual Discount arrays — Fresh unmitigated vs Already mitigated
  {
    const { bars, match } = pickFree(all140_180, (b) => {
      const m = findMatrixSetup(b, 'dual-discount');
      if (!m) return null;
      return { ...m, overlays: buildSessionOverlays(b) };
    });
    boards.push({
      id: 'pd-b3-dual-disc',
      kind: 'selection',
      dataSource: 'historical-nq',
      title: ['Board 3 · Competing Discount Arrays (Fresh vs. Filled)', 'بورڈ 3 · مقابل ڈسکاؤنٹ ایریز (تازہ بمقابلہ پُر شدہ)'],
      prompt: [
        `Two bullish FVGs exist below ${fmtP(match.eq)} EQ, but one was already filled. Box the unmitigated Discount FVG (${fmtP(match.target.bottom)}–${fmtP(match.target.top)}).`,
        `${fmtP(match.eq)} EQ سے نیچے دو بلش FVGs ہیں، مگر ایک پہلے ہی پُر ہو چکا ہے۔ غیر مِٹیگیٹڈ ڈسکاؤنٹ FVG (${fmtP(match.target.bottom)}–${fmtP(match.target.top)}) باکس کریں۔`,
      ],
      instrument: 'NQ=F',
      timeframe: bars[1].time - bars[0].time === 60 ? 'M1' : 'M5',
      tickSize: 0.25,
      priceDecimals: 2,
      allowedTools: ['box'],
      allowNoSetup: false,
      bars,
      contextOverlays: [
        ...match.overlays,
        { kind: 'level', label: [`50% EQ (${fmtP(match.eq)})`, `50% توازن (${fmtP(match.eq)})`], price: match.eq, style: 'solid' },
      ],
      targets: [
        {
          id: 'fresh-disc-fvg',
          tool: 'box',
          label: [`Fresh Discount FVG (${fmtP(match.target.bottom)}–${fmtP(match.target.top)})`, `تازہ ڈسکاؤنٹ FVG (${fmtP(match.target.bottom)}–${fmtP(match.target.top)})`],
          startTime: bars[match.target.c1Idx].time,
          endTime: bars[match.target.c3Idx].time,
          barTolerance: 3,
          topPrice: match.target.top,
          bottomPrice: match.target.bottom,
          priceTolerance: Math.max(3, match.target.size * 0.35),
        },
      ],
      nearMissRules: [
        {
          id: 'filled-disc-fvg',
          match: {
            tool: 'box',
            startTimeRange: [bars[match.distractor.c1Idx].time - 300, bars[match.distractor.c3Idx].time + 300],
          },
          feedback: [
            `That Discount FVG (${fmtP(match.distractor.bottom)}–${fmtP(match.distractor.top)}) was already completely filled. Choose the remaining unmitigated gap at ${fmtP(match.target.bottom)}–${fmtP(match.target.top)}.`,
            `یہ ڈسکاؤنٹ FVG پہلے ہی مکمل پُر ہو چکا ہے۔ ${fmtP(match.target.bottom)}–${fmtP(match.target.top)} پر غیر مِٹیگیٹڈ گیپ باکس کریں۔`,
          ],
        },
      ],
      hint1: [
        'Trace price forward after each Discount FVG to see which one has never been completely filled.',
        'ہر ڈسکاؤنٹ FVG کے بعد قیمت دیکھیں کہ کون سا گیپ مکمل پُر نہیں ہوا۔',
      ],
      hint2: [
        `Box ${fmtP(match.target.bottom)}–${fmtP(match.target.top)}.`,
        `${fmtP(match.target.bottom)}–${fmtP(match.target.top)} باکس کریں۔`,
      ],
      spotlightRange: { startBar: Math.max(0, match.target.c1Idx - 4), endBar: Math.min(bars.length - 1, match.target.c3Idx + 4) },
      passFeedback: [
        `Verified: ${fmtP(match.target.bottom)}–${fmtP(match.target.top)} is the active unmitigated Discount PD array.`,
        `تصدیق شدہ: ${fmtP(match.target.bottom)}–${fmtP(match.target.top)} فعال غیر مِٹیگیٹڈ ڈسکاؤنٹ PD ایرے ہے۔`,
      ],
      wrongFeedback: [
        `Box the fresh Discount FVG (${fmtP(match.target.bottom)}–${fmtP(match.target.top)}).`,
        `تازہ ڈسکاؤنٹ FVG (${fmtP(match.target.bottom)}–${fmtP(match.target.top)}) باکس کریں۔`,
      ],
      solutionSummary: [
        `Fresh Discount FVG at ${fmtP(match.target.bottom)}–${fmtP(match.target.top)}.`,
        `تازہ ڈسکاؤنٹ FVG ${fmtP(match.target.bottom)}–${fmtP(match.target.top)} پر۔`,
      ],
    });
  }

  // B4: Dual Premium arrays — Fresh unmitigated vs Already filled
  {
    const { bars, match } = pickFree(all140_180, (b) => {
      const m = findMatrixSetup(b, 'dual-premium');
      if (!m) return null;
      return { ...m, overlays: buildSessionOverlays(b) };
    });
    boards.push({
      id: 'pd-b4-dual-prem',
      kind: 'selection',
      dataSource: 'historical-nq',
      title: ['Board 4 · Competing Premium Arrays (Fresh vs. Filled)', 'بورڈ 4 · مقابل پریمیم ایریز (تازہ بمقابلہ پُر شدہ)'],
      prompt: [
        `Above ${fmtP(match.eq)} EQ, one bearish FVG is already filled while the other remains open. Box the unmitigated Premium FVG (${fmtP(match.target.bottom)}–${fmtP(match.target.top)}).`,
        `${fmtP(match.eq)} EQ سے اوپر ایک بیرش FVG پُر ہو چکا ہے جبکہ دوسرا کھلا ہے۔ غیر مِٹیگیٹڈ پریمیم FVG (${fmtP(match.target.bottom)}–${fmtP(match.target.top)}) باکس کریں۔`,
      ],
      instrument: 'NQ=F',
      timeframe: bars[1].time - bars[0].time === 60 ? 'M1' : 'M5',
      tickSize: 0.25,
      priceDecimals: 2,
      allowedTools: ['box'],
      allowNoSetup: false,
      bars,
      contextOverlays: [
        ...match.overlays,
        { kind: 'level', label: [`50% EQ (${fmtP(match.eq)})`, `50% توازن (${fmtP(match.eq)})`], price: match.eq, style: 'solid' },
      ],
      targets: [
        {
          id: 'fresh-prem-fvg',
          tool: 'box',
          label: [`Fresh Premium FVG (${fmtP(match.target.bottom)}–${fmtP(match.target.top)})`, `تازہ پریمیم FVG (${fmtP(match.target.bottom)}–${fmtP(match.target.top)})`],
          startTime: bars[match.target.c1Idx].time,
          endTime: bars[match.target.c3Idx].time,
          barTolerance: 3,
          topPrice: match.target.top,
          bottomPrice: match.target.bottom,
          priceTolerance: Math.max(3, match.target.size * 0.35),
        },
      ],
      nearMissRules: [
        {
          id: 'filled-prem-fvg',
          match: {
            tool: 'box',
            startTimeRange: [bars[match.distractor.c1Idx].time - 300, bars[match.distractor.c3Idx].time + 300],
          },
          feedback: [
            `That Premium gap (${fmtP(match.distractor.bottom)}–${fmtP(match.distractor.top)}) was already filled later. Box the open Premium FVG at ${fmtP(match.target.bottom)}–${fmtP(match.target.top)}.`,
            `یہ پریمیم گیپ بعد میں پُر ہو چکا ہے۔ ${fmtP(match.target.bottom)}–${fmtP(match.target.top)} پر کھلا پریمیم FVG باکس کریں۔`,
          ],
        },
      ],
      hint1: [
        'Check which Premium FVG above 50% EQ remains open through the end of the slice.',
        'جانچیں کہ 50% EQ سے اوپر کون سا پریمیم FVG آخر تک کھلا ہے۔',
      ],
      hint2: [
        `Box ${fmtP(match.target.bottom)}–${fmtP(match.target.top)}.`,
        `${fmtP(match.target.bottom)}–${fmtP(match.target.top)} باکس کریں۔`,
      ],
      spotlightRange: { startBar: Math.max(0, match.target.c1Idx - 4), endBar: Math.min(bars.length - 1, match.target.c3Idx + 4) },
      passFeedback: [
        `Verified: ${fmtP(match.target.bottom)}–${fmtP(match.target.top)} is the highest-priority unmitigated Premium array.`,
        `تصدیق شدہ: ${fmtP(match.target.bottom)}–${fmtP(match.target.top)} ترجیحی غیر مِٹیگیٹڈ پریمیم ایرے ہے۔`,
      ],
      wrongFeedback: [
        `Box the unmitigated Premium FVG (${fmtP(match.target.bottom)}–${fmtP(match.target.top)}).`,
        `غیر مِٹیگیٹڈ پریمیم FVG (${fmtP(match.target.bottom)}–${fmtP(match.target.top)}) باکس کریں۔`,
      ],
      solutionSummary: [
        `Fresh Premium FVG at ${fmtP(match.target.bottom)}–${fmtP(match.target.top)}.`,
        `تازہ پریمیم FVG ${fmtP(match.target.bottom)}–${fmtP(match.target.top)} پر۔`,
      ],
    });
  }

  // B5: Trap — No unmitigated Discount FVG (all bullish Discount arrays filled, only Premium exists)
  {
    const { bars, match } = pickFree([...w1m_165, ...w5m_165], (b) => {
      const hi = Math.max(...b.map((x) => x.high));
      const lo = Math.min(...b.map((x) => x.low));
      const eq = Number(((hi + lo) / 2).toFixed(2));
      const fvgs = findFvgs(b, 4.5);
      const anyUnmitDisc = fvgs.some((f) => f.dir === 'bull' && f.top < eq && f.fullFilledAt === null);
      const hasPrem = fvgs.find((f) => f.bottom > eq);
      if (anyUnmitDisc || !hasPrem) return null;
      return { hi, lo, eq, hasPrem, overlays: buildSessionOverlays(b) };
    }, 'pd-b5-trap');
    boards.push({
      id: 'pd-b5-trap',
      kind: 'trap',
      dataSource: 'historical-nq',
      title: ['Board 5 · Equilibrium / Wrong-Half Trap (No Discount Array)', 'بورڈ 5 · توازن / غلط نصف کا جال (ڈسکاؤنٹ ایرے نہیں)'],
      prompt: [
        `Suppose your bias requires a fresh unmitigated bullish FVG in Discount (below ${fmtP(match.eq)} EQ). Box one if present, or choose No Valid Setup.`,
        `فرض کریں آپ کے منصوبے کے لیے ڈسکاؤنٹ (${fmtP(match.eq)} EQ سے نیچے) میں تازہ غیر مِٹیگیٹڈ بلش FVG درکار ہے۔ اگر موجود ہے تو باکس کریں، ورنہ کوئی موزوں سیٹ اپ نہیں چنیں۔`,
      ],
      instrument: 'NQ=F',
      timeframe: bars[1].time - bars[0].time === 60 ? 'M1' : 'M5',
      tickSize: 0.25,
      priceDecimals: 2,
      allowedTools: ['box'],
      allowNoSetup: true,
      bars,
      contextOverlays: [
        ...match.overlays,
        { kind: 'level', label: [`50% EQ (${fmtP(match.eq)})`, `50% توازن (${fmtP(match.eq)})`], price: match.eq, style: 'solid' },
      ],
      targets: [],
      nearMissRules: [
        {
          id: 'boxed-premium-in-discount-drill',
          match: { tool: 'box', bottomPriceRange: [match.eq, match.hi + 20] },
          feedback: [
            `That gap sits in Premium above ${fmtP(match.eq)} EQ. Buying a Premium gap violates the Discount half rule — select No Valid Setup.`,
            `یہ گیپ ${fmtP(match.eq)} EQ سے اوپر پریمیم میں ہے۔ پریمیم میں خریداری ڈسکاؤنٹ اصول کی خلاف ورزی ہے — کوئی موزوں سیٹ اپ نہیں چنیں۔`,
          ],
        },
      ],
      hint1: [
        `Inspect everything below the solid ${fmtP(match.eq)} EQ line for any unfilled bullish FVG.`,
        `${fmtP(match.eq)} کی 50% لکیر کے نیچے کسی غیر پُر شدہ بلش FVG کی تلاش کریں۔`,
      ],
      hint2: [
        `No unmitigated bullish FVG exists below ${fmtP(match.eq)}. Select No Valid Setup.`,
        `${fmtP(match.eq)} سے نیچے کوئی غیر مِٹیگیٹڈ بلش FVG موجود نہیں۔ کوئی موزوں سیٹ اپ نہیں چنیں۔`,
      ],
      spotlightRange: { startBar: Math.max(0, match.hasPrem.c1Idx - 6), endBar: Math.min(bars.length - 1, match.hasPrem.c3Idx + 6) },
      passFeedback: [
        `Correct: no unmitigated bullish FVG rests in Discount below ${fmtP(match.eq)}, so patience is required.`,
        `درست: ${fmtP(match.eq)} سے نیچے ڈسکاؤنٹ میں کوئی غیر مِٹیگیٹڈ بلش FVG نہیں، اس لیے انتظار ضروری ہے۔`,
      ],
      wrongFeedback: [
        `Do not mark arrays in the wrong half or filled gaps. Choose No Valid Setup.`,
        `غلط نصف یا پُر شدہ ایریز پر نشان نہ لگائیں۔ کوئی موزوں سیٹ اپ نہیں چنیں۔`,
      ],
      solutionSummary: [
        'No unmitigated Discount bullish FVG exists.',
        'کوئی غیر مِٹیگیٹڈ ڈسکاؤنٹ بلش FVG موجود نہیں۔',
      ],
    });
  }

  // B6: Historical 160-180 bar multi-array confluence (OB + FVG overlap or deepest Discount/Premium array)
  {
    const { bars, match } = pickFree(all140_180, (b) => {
      const obs = findValidObs(b).filter((o) => !o.mitigatedLater && o.fvg.fullFilledAt === null);
      const hi = Math.max(...b.map((x) => x.high));
      const lo = Math.min(...b.map((x) => x.low));
      const eq = Number(((hi + lo) / 2).toFixed(2));
      const aligned = obs.find((o) => (o.dir === 'bull' ? o.fvg.top < eq : o.fvg.bottom > eq));
      if (!aligned) return null;
      return { hi, lo, eq, aligned, overlays: buildSessionOverlays(b) };
    });
    const { aligned, eq, hi, lo } = match;
    const isBull = aligned.dir === 'bull';
    boards.push({
      id: 'pd-b6-historical',
      kind: 'historical',
      dataSource: 'historical-nq',
      title: [`Board 6 · High-Confluence ${isBull ? 'Discount' : 'Premium'} OB+FVG Matrix`, `بورڈ 6 · مضبوط سنگم ${isBull ? 'ڈسکاؤنٹ' : 'پریمیم'} OB+FVG میٹرکس`],
      prompt: [
        `On this ${bars.length}-bar NQ=F chart (${fmtP(eq)} EQ), box the unmitigated ${isBull ? 'Discount' : 'Premium'} FVG (${fmtP(aligned.fvg.bottom)}–${fmtP(aligned.fvg.top)}) paired with the Order Block and MSS.`,
        `اس ${bars.length}-کینڈل NQ=F چارٹ (${fmtP(eq)} EQ) پر آرڈر بلاک اور MSS کے ساتھ موجود غیر مِٹیگیٹڈ ${isBull ? 'ڈسکاؤنٹ' : 'پریمیم'} FVG (${fmtP(aligned.fvg.bottom)}–${fmtP(aligned.fvg.top)}) باکس کریں۔`,
      ],
      instrument: 'NQ=F',
      timeframe: bars[1].time - bars[0].time === 60 ? 'M1' : 'M5',
      tickSize: 0.25,
      priceDecimals: 2,
      allowedTools: ['box'],
      allowNoSetup: false,
      bars,
      contextOverlays: [
        ...match.overlays,
        { kind: 'level', label: [`Range High (${fmtP(hi)})`, `رینج ہائی (${fmtP(hi)})`], price: hi, style: 'dashed' },
        { kind: 'level', label: [`50% EQ (${fmtP(eq)})`, `50% توازن (${fmtP(eq)})`], price: eq, style: 'solid' },
        { kind: 'level', label: [`Range Low (${fmtP(lo)})`, `رینج لو (${fmtP(lo)})`], price: lo, style: 'dashed' },
      ],
      targets: [
        {
          id: 'matrix-top-fvg',
          tool: 'box',
          label: [`Confluence FVG (${fmtP(aligned.fvg.bottom)}–${fmtP(aligned.fvg.top)})`, `سنگم FVG (${fmtP(aligned.fvg.bottom)}–${fmtP(aligned.fvg.top)})`],
          startTime: bars[aligned.fvg.c1Idx].time,
          endTime: bars[aligned.fvg.c3Idx].time,
          barTolerance: 3,
          topPrice: aligned.fvg.top,
          bottomPrice: aligned.fvg.bottom,
          priceTolerance: Math.max(3, aligned.fvg.size * 0.35),
        },
      ],
      nearMissRules: [
        {
          id: 'wrong-half-matrix',
          match: {
            tool: 'box',
            ...(isBull ? { bottomPriceRange: [eq, hi + 20] } : { topPriceRange: [lo - 20, eq] }),
          },
          feedback: [
            `That area lies on the wrong side of 50% EQ (${fmtP(eq)}). Select the unmitigated ${isBull ? 'Discount' : 'Premium'} array.`,
            `یہ حصہ 50% EQ (${fmtP(eq)}) کے غلط رخ پر ہے۔ غیر مِٹیگیٹڈ ${isBull ? 'ڈسکاؤنٹ' : 'پریمیم'} ایرے منتخب کریں۔`,
          ],
        },
      ],
      hint1: [
        `Stay in the ${isBull ? 'Discount half below' : 'Premium half above'} ${fmtP(eq)} EQ and locate the unmitigated FVG launched by an OB + MSS.`,
        `${fmtP(eq)} EQ سے ${isBull ? 'نیچے ڈسکاؤنٹ' : 'اوپر پریمیم'} نصف میں OB + MSS کے ساتھ بننے والا غیر مِٹیگیٹڈ FVG تلاش کریں۔`,
      ],
      hint2: [
        `Box ${fmtP(aligned.fvg.bottom)}–${fmtP(aligned.fvg.top)}.`,
        `${fmtP(aligned.fvg.bottom)}–${fmtP(aligned.fvg.top)} باکس کریں۔`,
      ],
      spotlightRange: { startBar: Math.max(0, aligned.obIdx - 4), endBar: Math.min(bars.length - 1, aligned.fvg.c3Idx + 5) },
      passFeedback: [
        `Verified: ${fmtP(aligned.fvg.bottom)}–${fmtP(aligned.fvg.top)} sits in the proper ${isBull ? 'Discount' : 'Premium'} half with OB and MSS alignment.`,
        `تصدیق شدہ: ${fmtP(aligned.fvg.bottom)}–${fmtP(aligned.fvg.top)} درست ${isBull ? 'ڈسکاؤنٹ' : 'پریمیم'} نصف میں OB اور MSS کے ساتھ ہے۔`,
      ],
      wrongFeedback: [
        `Box the ${isBull ? 'Discount' : 'Premium'} FVG (${fmtP(aligned.fvg.bottom)}–${fmtP(aligned.fvg.top)}) aligned with the OB + MSS.`,
        `OB + MSS کے ساتھ موجود ${isBull ? 'ڈسکاؤنٹ' : 'پریمیم'} FVG (${fmtP(aligned.fvg.bottom)}–${fmtP(aligned.fvg.top)}) باکس کریں۔`,
      ],
      solutionSummary: [
        `High-confluence ${isBull ? 'Discount' : 'Premium'} array at ${fmtP(aligned.fvg.bottom)}–${fmtP(aligned.fvg.top)}.`,
        `مضبوط سنگم ${isBull ? 'ڈسکاؤنٹ' : 'پریمیم'} ایرے ${fmtP(aligned.fvg.bottom)}–${fmtP(aligned.fvg.top)} پر ہے۔`,
      ],
    });
  }

  boards.forEach(verifyBoard);
  return {
    slug: 'pd-array-matrix',
    title: ['PD Array Matrix & Equilibrium', 'PD ایرے میٹرکس اور توازن'],
    subtitle: [
      'Filter competing PD arrays by 50% Equilibrium (Premium vs. Discount) and mitigation status on 140–180 bar NQ=F sessions.',
      '140–180 کینڈل کے NQ=F سیشنز پر 50% توازن (پریمیم بمقابلہ ڈسکاؤنٹ) اور مِٹیگیشن کے مطابق درست PD ایرے منتخب کریں۔',
    ],
    chapterSlug: 'ict-pd-array-selection-price-delivery-continuum',
    chapterTitle: ['PD Array Selection & Delivery Continuum', 'PD ایرے کا انتخاب اور تسلسل'],
    estimatedMinutes: 11,
    boards,
  };
}

function main() {
  const packs: ChartDrillPack[] = [
    buildBslSslPack(),
    buildEqhEqlPack(),
    buildSweepVsBreakoutPack(),
    buildOrderBlockPack(),
    buildIfvgPack(),
    buildPdArrayPack(),
  ];

  const outDir = 'public/data/practice-v2/drills';
  fs.mkdirSync(outDir, { recursive: true });

  for (const pack of packs) {
    const filePath = `${outDir}/${pack.slug}.json`;
    fs.writeFileSync(filePath, JSON.stringify(pack));
    const minBars = Math.min(...pack.boards.map((b) => b.bars.length));
    const maxBars = Math.max(...pack.boards.map((b) => b.bars.length));
    console.log(`Built ${pack.slug}.json: ${pack.boards.length} boards (${minBars}–${maxBars} bars), ${(fs.statSync(filePath).size / 1024).toFixed(1)} KB`);
  }
  console.log(`Verified ${usedIntervals.length} completely distinct, non-overlapping NQ=F board sessions.`);
}

main();
