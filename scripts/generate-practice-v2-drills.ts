import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import type { ChartDrillPack, DrillBoard, OhlcBar, UserMark } from '../src/types/practiceV2';
import { gradeDrillBoard } from '../src/utils/practiceV2/drillGrader';

const OUT_DIR = path.resolve('public/data/practice-v2/drills');
fs.mkdirSync(OUT_DIR, { recursive: true });

function roundTo(val: number, tick: number, decimals: number): number {
  const stepped = Math.round(val / tick) * tick;
  return Number(stepped.toFixed(decimals));
}

/** Deterministic pseudo-random PRNG for reproducible multi-session market paths */
function makeRng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

interface SegmentSpec {
  count: number;
  startPrice: number;
  endPrice: number;
  vol: number;
  wickBias?: number;
}

function generatePath(
  startTime: number,
  intervalSec: number,
  tick: number,
  decimals: number,
  seed: number,
  segments: SegmentSpec[],
  minFloor?: number,
  maxCeil?: number,
): OhlcBar[] {
  const rng = makeRng(seed);
  const bars: OhlcBar[] = [];
  let cursor = segments[0].startPrice;
  let t = startTime;

  for (const seg of segments) {
    const step = (seg.endPrice - seg.startPrice) / Math.max(1, seg.count);
    for (let i = 0; i < seg.count; i++) {
      const target = seg.startPrice + step * (i + 1);
      const jitter = (rng() - 0.5) * seg.vol * 1.4;
      let close = cursor + (target - cursor) * 0.65 + jitter;
      if (minFloor != null) close = Math.max(minFloor + tick * 2, close);
      if (maxCeil != null) close = Math.min(maxCeil - tick * 2, close);

      const open = roundTo(cursor, tick, decimals);
      close = roundTo(close, tick, decimals);
      const upWick = (0.2 + rng() * 0.85) * seg.vol * (seg.wickBias ?? 1);
      const dnWick = (0.2 + rng() * 0.85) * seg.vol * (seg.wickBias ?? 1);
      let high = roundTo(Math.max(open, close) + upWick, tick, decimals);
      let low = roundTo(Math.min(open, close) - dnWick, tick, decimals);

      if (minFloor != null) low = Math.max(minFloor, low);
      if (maxCeil != null) high = Math.min(maxCeil, high);
      high = Math.max(high, open, close);
      low = Math.min(low, open, close);

      bars.push({ time: t, open, high, low, close });
      cursor = close;
      t += intervalSec;
    }
  }
  return bars;
}

function patchBar(
  bars: OhlcBar[],
  index: number,
  patch: Partial<Omit<OhlcBar, 'time'>>,
  tick: number,
  decimals: number,
) {
  const b = bars[index];
  const open = roundTo(patch.open ?? b.open, tick, decimals);
  const close = roundTo(patch.close ?? b.close, tick, decimals);
  let high = roundTo(patch.high ?? b.high, tick, decimals);
  let low = roundTo(patch.low ?? b.low, tick, decimals);
  high = Math.max(high, open, close);
  low = Math.min(low, open, close);
  bars[index] = { time: b.time, open, high, low, close };
}

function clampBarsEnvelope(
  bars: OhlcBar[],
  fromIdx: number,
  toIdx: number,
  minLow: number | null,
  maxHigh: number | null,
  tick: number,
  decimals: number,
) {
  for (let i = fromIdx; i <= toIdx; i++) {
    const b = bars[i];
    let { open, high, low, close } = b;
    if (maxHigh !== null) {
      high = Math.min(high, maxHigh);
      open = Math.min(open, maxHigh - tick);
      close = Math.min(close, maxHigh - tick);
      high = Math.max(high, open, close);
    }
    if (minLow !== null) {
      low = Math.max(low, minLow);
      open = Math.max(open, minLow + tick);
      close = Math.max(close, minLow + tick);
      low = Math.min(low, open, close);
    }
    bars[i] = {
      time: b.time,
      open: roundTo(open, tick, decimals),
      high: roundTo(high, tick, decimals),
      low: roundTo(low, tick, decimals),
      close: roundTo(close, tick, decimals),
    };
  }
}

// Base NY session anchor: 2026-10-05 00:00 NY (04:00 UTC)
const T_EUR = 1791172800; // 2026-10-05T04:00:00Z
const T_XAU = 1791540000; // 2026-10-09T10:00:00Z
const T_NQ = 1791802800; // 2026-10-12T11:00:00Z

function loadRealNqBars(filename: string, start = 0, end?: number): OhlcBar[] {
  const filePath = path.resolve('public/data/ict-2025-replays', filename);
  const raw = JSON.parse(fs.readFileSync(filePath, 'utf8')) as { bars: OhlcBar[] };
  return raw.bars.slice(start, end);
}

const REAL_NQ_MIDNIGHT = loadRealNqBars('midnight-range.json'); // 90 bars
const REAL_NQ_MORNING = loadRealNqBars('venom-context.json', 16, 134); // 118 bars
const REAL_NQ_RTH = loadRealNqBars('fvg-candidate.json'); // 51 bars

// ============================================================
// 1. SWING HIGH & LOW (EUR/USD M15, 96 bars/board)
// ============================================================
function buildSwingPack(): ChartDrillPack {
  const tick = 0.0001;
  const dec = 4;

  // Board 1: Clean Swing High (bar 62 = 1.0884)
  const b1 = generatePath(
    T_EUR,
    900,
    tick,
    dec,
    101,
    [
      { count: 24, startPrice: 1.0822, endPrice: 1.0836, vol: 0.0008 },
      { count: 20, startPrice: 1.0836, endPrice: 1.0818, vol: 0.0010 },
      { count: 17, startPrice: 1.0818, endPrice: 1.0868, vol: 0.0011 },
      { count: 15, startPrice: 1.0868, endPrice: 1.0832, vol: 0.0010 },
      { count: 20, startPrice: 1.0832, endPrice: 1.0854, vol: 0.0009 },
    ],
    1.0802,
    1.0872,
  );
  patchBar(b1, 61, { open: 1.0858, high: 1.0870, low: 1.0854, close: 1.0867 }, tick, dec);
  patchBar(b1, 62, { open: 1.0867, high: 1.0884, low: 1.0862, close: 1.0871 }, tick, dec);
  patchBar(b1, 63, { open: 1.0871, high: 1.0873, low: 1.0851, close: 1.0855 }, tick, dec);

  // Board 2: Nuance — Major 3-bar Swing Low (bar 48 = 1.0796) vs minor pause (bar 36 = 1.0820)
  const b2 = generatePath(
    T_EUR + 86400,
    900,
    tick,
    dec,
    102,
    [
      { count: 22, startPrice: 1.0868, endPrice: 1.0852, vol: 0.0008 },
      { count: 14, startPrice: 1.0852, endPrice: 1.0824, vol: 0.0009 },
      { count: 12, startPrice: 1.0824, endPrice: 1.0806, vol: 0.0009 },
      { count: 24, startPrice: 1.0806, endPrice: 1.0858, vol: 0.0011 },
      { count: 24, startPrice: 1.0858, endPrice: 1.0842, vol: 0.0009 },
    ],
    1.0804,
    1.0882,
  );
  patchBar(b2, 35, { open: 1.0832, high: 1.0835, low: 1.0824, close: 1.0826 }, tick, dec);
  patchBar(b2, 36, { open: 1.0826, high: 1.0830, low: 1.0818, close: 1.0822 }, tick, dec);
  patchBar(b2, 37, { open: 1.0822, high: 1.0829, low: 1.0820, close: 1.0827 }, tick, dec);
  patchBar(b2, 47, { open: 1.0812, high: 1.0815, low: 1.0805, close: 1.0807 }, tick, dec);
  patchBar(b2, 48, { open: 1.0807, high: 1.0810, low: 1.0794, close: 1.0804 }, tick, dec);
  patchBar(b2, 49, { open: 1.0804, high: 1.0818, low: 1.0803, close: 1.0816 }, tick, dec);

  // Board 3: Trap — Inside/descending staircase in bars 40..47 (no 3-bar swing high in window)
  const b3 = generatePath(
    T_EUR + 172800,
    900,
    tick,
    dec,
    103,
    [
      { count: 24, startPrice: 1.0818, endPrice: 1.0830, vol: 0.0007 },
      { count: 16, startPrice: 1.0830, endPrice: 1.0862, vol: 0.0009 },
      { count: 8, startPrice: 1.0862, endPrice: 1.0838, vol: 0.0007 },
      { count: 24, startPrice: 1.0838, endPrice: 1.0814, vol: 0.0009 },
      { count: 24, startPrice: 1.0814, endPrice: 1.0836, vol: 0.0008 },
    ],
    1.0805,
    1.0872,
  );
  // Enforce strictly descending highs from bar 39 to bar 47
  const descHighs = [1.0866, 1.0861, 1.0856, 1.0851, 1.0846, 1.0841, 1.0837, 1.0832, 1.0827];
  for (let k = 0; k < descHighs.length; k++) {
    const idx = 39 + k;
    const h = descHighs[k];
    patchBar(b3, idx, { open: h - 0.0003, high: h, low: h - 0.0012, close: h - 0.0008 }, tick, dec);
  }

  // Board 4: Selection (2 targets) — Session Lowest Swing Low (bar 34) + Session Highest Swing High (bar 72)
  const b4 = generatePath(
    T_EUR + 259200,
    900,
    tick,
    dec,
    104,
    [
      { count: 22, startPrice: 1.0840, endPrice: 1.0828, vol: 0.0008 },
      { count: 12, startPrice: 1.0828, endPrice: 1.0808, vol: 0.0009 },
      { count: 38, startPrice: 1.0808, endPrice: 1.0876, vol: 0.0011 },
      { count: 24, startPrice: 1.0876, endPrice: 1.0848, vol: 0.0009 },
    ],
    1.0804,
    1.0878,
  );
  patchBar(b4, 33, { open: 1.0816, high: 1.0819, low: 1.0806, close: 1.0809 }, tick, dec);
  patchBar(b4, 34, { open: 1.0809, high: 1.0813, low: 1.0792, close: 1.0805 }, tick, dec);
  patchBar(b4, 35, { open: 1.0805, high: 1.0820, low: 1.0802, close: 1.0818 }, tick, dec);
  patchBar(b4, 71, { open: 1.0862, high: 1.0874, low: 1.0858, close: 1.0871 }, tick, dec);
  patchBar(b4, 72, { open: 1.0871, high: 1.0890, low: 1.0868, close: 1.0876 }, tick, dec);
  patchBar(b4, 73, { open: 1.0876, high: 1.0878, low: 1.0859, close: 1.0862 }, tick, dec);

  const boards: DrillBoard[] = [
    {
      id: 'swing-b1-clean',
      kind: 'clean',
      title: ['Board 1 · Session Swing High', 'بورڈ 1 · سیشن کا سوئنگ ہائی'],
      prompt: [
        'Place a Pin on the session\'s highest 3-bar swing high wick.',
        'سیشن کے سب سے بلند 3-بار سوئنگ ہائی کی وِک پر پن لگائیں۔',
      ],
      instrument: 'EUR/USD',
      timeframe: 'M15',
      tickSize: tick,
      priceDecimals: dec,
      allowedTools: ['point'],
      allowNoSetup: false,
      bars: b1,
      contextOverlays: [
        {
          kind: 'session',
          label: ['NY Session', 'نیویارک سیشن'],
          startTime: b1[48].time,
          endTime: b1[76].time,
          tone: 'ny',
        },
      ],
      targets: [
        {
          id: 'sh-1',
          tool: 'point',
          label: ['3-Bar Swing High (1.0884)', '3-بار سوئنگ ہائی (1.0884)'],
          time: b1[62].time,
          barTolerance: 1,
          price: 1.0884,
          priceTolerance: 0.0004,
        },
      ],
      nearMissRules: [
        {
          id: 'body-instead-of-wick',
          match: { tool: 'point', timeRange: [b1[61].time, b1[63].time], priceRange: [1.0860, 1.0876] },
          feedback: [
            'Right candle area, but anchor the 3-bar swing high on the peak wick (1.0884), not the candle body.',
            'کینڈل کا علاقہ درست ہے، مگر 3-بار سوئنگ ہائی کا نشان کینڈل کی باڈی کے بجائے اوپری وِک (1.0884) پر لگائیں۔',
          ],
        },
      ],
      hint1: [
        'Zoom into the NY session rally and inspect the highest peak where both left and right neighbor highs sit lower.',
        'نیویارک سیشن کی تیزی پر زوم کریں اور وہ سب سے بلند چوٹی دیکھیں جس کے دونوں اطراف کی کینڈلز نیچے ہوں۔',
      ],
      hint2: [
        'Focus around the NY peak (1.0884) highlighted on the chart.',
        'چارٹ پر نمایاں کردہ نیویارک چوٹی (1.0884) کے قریب توجہ دیں۔',
      ],
      spotlightRange: { startBar: 56, endBar: 68 },
      passFeedback: [
        'Verified: the 1.0884 peak sits strictly above both neighboring candle highs and marks the session high.',
        'تصدیق شدہ: 1.0884 کی چوٹی دونوں ہمسایہ کینڈلز کے ہائی سے اوپر ہے اور سیشن ہائی بناتی ہے۔',
      ],
      wrongFeedback: [
        'Find the single highest 3-bar swing high wick across the chart.',
        'چارٹ پر سب سے بلند 3-بار سوئنگ ہائی کی وِک تلاش کریں۔',
      ],
      solutionSummary: ['Highest 3-bar swing high sits at 1.0884.', 'سب سے بلند 3-بار سوئنگ ہائی 1.0884 پر ہے۔'],
    },
    {
      id: 'swing-b2-nuance',
      kind: 'nuance',
      title: ['Board 2 · Primary Low vs. Mid-Leg Pause', 'بورڈ 2 · بنیادی لو بمقابلہ درمیانی ٹھہراؤ'],
      prompt: [
        'Pin the lowest 3-bar swing low that terminates the decline and starts the NY reversal (ignore the minor pause mid-leg).',
        'وہ سب سے نچلا 3-بار سوئنگ لو پن کریں جو نزول ختم کر کے نیویارک واپسی شروع کرتا ہے (درمیانی ٹھہراؤ نظرانداز کریں)۔',
      ],
      instrument: 'EUR/USD',
      timeframe: 'M15',
      tickSize: tick,
      priceDecimals: dec,
      allowedTools: ['point'],
      allowNoSetup: false,
      bars: b2,
      contextOverlays: [
        {
          kind: 'session',
          label: ['London–NY Turn', 'لندن–نیویارک موڑ'],
          startTime: b2[32].time,
          endTime: b2[56].time,
          tone: 'london',
        },
      ],
      targets: [
        {
          id: 'sl-1',
          tool: 'point',
          label: ['Major Swing Low (1.0794)', 'بنیادی سوئنگ لو (1.0794)'],
          time: b2[48].time,
          barTolerance: 1,
          price: 1.0794,
          priceTolerance: 0.0004,
        },
      ],
      nearMissRules: [
        {
          id: 'pause-swing-36',
          match: { tool: 'point', timeRange: [b2[34].time, b2[38].time], priceRange: [1.0812, 1.0828] },
          feedback: [
            '1.0818 was only a temporary pause mid-decline before price broke lower to 1.0794. Pin the structural reversal low.',
            '1.0818 نزول کے درمیان ایک عارضی ٹھہراؤ تھا، اس کے بعد قیمت مزید نیچے 1.0794 تک گئی۔ اصل واپسی کا سوئنگ لو پن کریں۔',
          ],
        },
      ],
      hint1: [
        'Follow the downtrend past the 1.0818 pause until the lowest wick at the base of the V-turn.',
        '1.0818 کے ٹھہراؤ سے آگے نزول کو دیکھیں اور موڑ کی سب سے نچلی وِک تلاش کریں۔',
      ],
      hint2: [
        'Check the 1.0794 wick low at the bottom of the London–NY turn.',
        'لندن–نیویارک موڑ کے نچلے حصے میں 1.0794 کی لو وِک دیکھیں۔',
      ],
      spotlightRange: { startBar: 42, endBar: 54 },
      passFeedback: [
        'Correct: 1.0794 is the lowest 3-bar swing low anchoring the full bullish reversal.',
        'درست: 1.0794 سب سے نچلا 3-بار سوئنگ لو ہے جہاں سے مکمل واپسی شروع ہوئی۔',
      ],
      wrongFeedback: [
        'Locate the lowest 3-bar swing low wick at the turning point of the decline.',
        'نزول کے موڑ پر سب سے نچلی 3-بار سوئنگ لو وِک پر پن لگائیں۔',
      ],
      solutionSummary: ['Primary 3-bar swing low at 1.0794.', 'بنیادی 3-بار سوئنگ لو 1.0794 پر ہے۔'],
    },
    {
      id: 'swing-b3-trap',
      kind: 'trap',
      title: ['Board 3 · Descending Staircase Trap', 'بورڈ 3 · اترتی سیڑھی کا جال'],
      prompt: [
        'Inspect the shaded London window: is there a 3-bar swing high inside it? Pin it or choose No Valid Setup.',
        'شیڈڈ لندن ونڈو دیکھیں: کیا اس کے اندر کوئی 3-بار سوئنگ ہائی ہے؟ پن لگائیں یا کوئی موزوں سیٹ اپ نہیں چنیں۔',
      ],
      instrument: 'EUR/USD',
      timeframe: 'M15',
      tickSize: tick,
      priceDecimals: dec,
      allowedTools: ['point'],
      allowNoSetup: true,
      bars: b3,
      contextOverlays: [
        {
          kind: 'session',
          label: ['Target Window', 'ہدف ونڈو'],
          startTime: b3[40].time,
          endTime: b3[47].time,
          tone: 'london',
        },
      ],
      targets: [],
      nearMissRules: [
        {
          id: 'staircase-highs',
          match: { tool: 'point', timeRange: [b3[39].time, b3[47].time] },
          feedback: [
            'Check each candle inside the shaded window against its left neighbor: every candle prints a lower high than the bar before it, so zero 3-bar swing high exists here.',
            'شیڈڈ ونڈو کی ہر کینڈل کا بائیں ہمسائے سے موازنہ کریں: ہر کینڈل پچھلی کینڈل سے نیچا ہائی بناتی ہے، اس لیے یہاں کوئی 3-بار سوئنگ ہائی نہیں۔',
          ],
        },
      ],
      hint1: [
        'Zoom into the shaded window and compare each candle\'s high to its immediate left neighbor.',
        'شیڈڈ ونڈو پر زوم کریں اور ہر کینڈل کے ہائی کا اس کی بائیں کینڈل سے موازنہ کریں۔',
      ],
      hint2: [
        'Because highs step monotonically down across the shaded window, select No Valid Setup.',
        'چونکہ شیڈڈ ونڈو میں ہائی مسلسل نیچے جا رہے ہیں، کوئی موزوں سیٹ اپ نہیں چنیں۔',
      ],
      spotlightRange: { startBar: 37, endBar: 50 },
      passFeedback: [
        'Correct: every candle in the target window has a lower high than its left neighbor, so no 3-bar swing high formed inside it.',
        'درست: ہدف ونڈو میں ہر کینڈل کا ہائی بائیں کینڈل سے کم ہے، لہٰذا اس میں کوئی 3-بار سوئنگ ہائی نہیں بنا۔',
      ],
      wrongFeedback: [
        'A 3-bar swing high requires a high strictly above BOTH adjacent candles.',
        '3-بار سوئنگ ہائی کے لیے دونوں اطراف کی کینڈلز سے بلند ہائی ہونا ضروری ہے۔',
      ],
      solutionSummary: ['No valid 3-bar swing high inside the shaded window.', 'شیڈڈ ونڈو کے اندر کوئی موزوں 3-بار سوئنگ ہائی نہیں۔'],
    },
    {
      id: 'swing-b4-selection',
      kind: 'selection',
      title: ['Board 4 · Session Range Extremes', 'بورڈ 4 · سیشن رینج کے دونوں کنارے'],
      prompt: [
        'Pin both (1) the session\'s lowest 3-bar swing low and (2) the session\'s highest 3-bar swing high.',
        '(1) سیشن کا سب سے نچلا 3-بار سوئنگ لو اور (2) سب سے بلند 3-بار سوئنگ ہائی دونوں پن کریں۔',
      ],
      instrument: 'EUR/USD',
      timeframe: 'M15',
      tickSize: tick,
      priceDecimals: dec,
      allowedTools: ['point'],
      allowNoSetup: false,
      bars: b4,
      targets: [
        {
          id: 'session-low',
          tool: 'point',
          label: ['Swing Low (1.0792)', 'سوئنگ لو (1.0792)'],
          time: b4[34].time,
          barTolerance: 1,
          price: 1.0792,
          priceTolerance: 0.0004,
        },
        {
          id: 'session-high',
          tool: 'point',
          label: ['Swing High (1.0890)', 'سوئنگ ہائی (1.0890)'],
          time: b4[72].time,
          barTolerance: 1,
          price: 1.0890,
          priceTolerance: 0.0004,
        },
      ],
      hint1: [
        'Place two pins: one at the extreme bottom wick of the London low and one at the peak wick of the NY high.',
        'دو پن لگائیں: ایک لندن کے سب سے نچلے لو پر اور ایک نیویارک کے سب سے بلند ہائی پر۔',
      ],
      hint2: [
        'Check the extremes at 1.0792 (low) and 1.0890 (high).',
        '1.0792 (لو) اور 1.0890 (ہائی) کے کناروں کو دیکھیں۔',
      ],
      spotlightRange: { startBar: 30, endBar: 76 },
      passFeedback: [
        'Both structural dealing-range extremes (1.0792 low and 1.0890 high) are pinned accurately.',
        'ڈیلنگ رینج کے دونوں ساختی کنارے (1.0792 لو اور 1.0890 ہائی) درست پن ہو گئے۔',
      ],
      wrongFeedback: [
        'Pin both the lowest 3-bar swing low wick and the highest 3-bar swing high wick.',
        'سب سے نچلی 3-بار سوئنگ لو وِک اور سب سے بلند 3-بار سوئنگ ہائی وِک دونوں پن کریں۔',
      ],
      solutionSummary: ['Swing Low at 1.0792 and Swing High at 1.0890.', '1.0792 پر سوئنگ لو اور 1.0890 پر سوئنگ ہائی۔'],
    },
    {
      id: 'swing-b5-nq-midnight',
      kind: 'historical',
      dataSource: 'historical-nq',
      title: ['Board 5 · Real NQ=F Midnight Range', 'بورڈ 5 · حقیقی NQ=F مڈنائٹ رینج'],
      prompt: [
        'On this real Nasdaq-100 (NQ=F) 1m session, pin both the session\'s lowest 3-bar swing low (29764.25) and highest 3-bar swing high (29793.75).',
        'اس حقیقی Nasdaq-100 (NQ=F) 1m سیشن پر سب سے نچلا 3-بار سوئنگ لو (29764.25) اور سب سے بلند 3-بار سوئنگ ہائی (29793.75) دونوں پن کریں۔',
      ],
      instrument: 'NQ=F',
      timeframe: 'M1',
      tickSize: 0.25,
      priceDecimals: 2,
      allowedTools: ['point'],
      allowNoSetup: false,
      bars: REAL_NQ_MIDNIGHT,
      targets: [
        {
          id: 'nq-mid-low',
          tool: 'point',
          label: ['NQ=F Swing Low (29764.25)', 'NQ=F سوئنگ لو (29764.25)'],
          time: REAL_NQ_MIDNIGHT[40].time,
          barTolerance: 2,
          price: 29764.25,
          priceTolerance: 2.0,
        },
        {
          id: 'nq-mid-high',
          tool: 'point',
          label: ['NQ=F Swing High (29793.75)', 'NQ=F سوئنگ ہائی (29793.75)'],
          time: REAL_NQ_MIDNIGHT[74].time,
          barTolerance: 2,
          price: 29793.75,
          priceTolerance: 2.0,
        },
      ],
      hint1: [
        'Scan the middle dip for the 29764.25 trough and the later rally for the 29793.75 peak.',
        'درمیانی گراوٹ میں 29764.25 کا لو اور بعد کی تیزی میں 29793.75 کا ہائی تلاش کریں۔',
      ],
      hint2: [
        'Focus on the highlighted swing low and subsequent swing high on the real NQ=F chart.',
        'حقیقی NQ=F چارٹ پر نمایاں کردہ سوئنگ لو اور سوئنگ ہائی پر توجہ دیں۔',
      ],
      spotlightRange: { startBar: 36, endBar: 78 },
      passFeedback: [
        'Verified on real NQ=F data: 29764.25 (low) and 29793.75 (high) frame the midnight expansion.',
        'حقیقی NQ=F ڈیٹا پر تصدیق شدہ: 29764.25 (لو) اور 29793.75 (ہائی) مڈنائٹ رینج کی حدود ہیں۔',
      ],
      wrongFeedback: [
        'Pin both the 29764.25 swing low wick and the 29793.75 swing high wick.',
        '29764.25 سوئنگ لو وِک اور 29793.75 سوئنگ ہائی وِک دونوں پر پن لگائیں۔',
      ],
      solutionSummary: ['Real NQ=F extremes: 29764.25 low and 29793.75 high.', 'حقیقی NQ=F کنارے: 29764.25 لو اور 29793.75 ہائی۔'],
    },
    {
      id: 'swing-b6-nq-morning',
      kind: 'historical',
      dataSource: 'historical-nq',
      title: ['Board 6 · Real NQ=F Morning High & Sweep Low', 'بورڈ 6 · حقیقی NQ=F مارننگ ہائی اور سویپ لو'],
      prompt: [
        'On this 118-bar real NQ=F chart, pin both the 29807.00 swing high and the 29653.75 morning sweep low.',
        'اس 118-بار حقیقی NQ=F چارٹ پر 29807.00 سوئنگ ہائی اور 29653.75 مارننگ سویپ لو دونوں پن کریں۔',
      ],
      instrument: 'NQ=F',
      timeframe: 'M1',
      tickSize: 0.25,
      priceDecimals: 2,
      allowedTools: ['point'],
      allowNoSetup: false,
      bars: REAL_NQ_MORNING,
      targets: [
        {
          id: 'nq-morn-high',
          tool: 'point',
          label: ['NQ=F Swing High (29807.00)', 'NQ=F سوئنگ ہائی (29807.00)'],
          time: REAL_NQ_MORNING[78].time,
          barTolerance: 2,
          price: 29807.0,
          priceTolerance: 4.0,
        },
        {
          id: 'nq-morn-low',
          tool: 'point',
          label: ['NQ=F Sweep Low (29653.75)', 'NQ=F سویپ لو (29653.75)'],
          time: REAL_NQ_MORNING[108].time,
          barTolerance: 2,
          price: 29653.75,
          priceTolerance: 4.0,
        },
      ],
      hint1: [
        'Look at the major top near 29807.00 before the sharp selloff, then pin the bottom wick at 29653.75.',
        'تیز گراوٹ سے پہلے 29807.00 کی چوٹی اور پھر نچلی سطح پر 29653.75 کی لو وِک تلاش کریں۔',
      ],
      hint2: [
        'Focus on the highlighted selloff leg from 29807.00 down to 29653.75.',
        '29807.00 سے 29653.75 تک کی نمایاں گراوٹ پر توجہ دیں۔',
      ],
      spotlightRange: { startBar: 74, endBar: 112 },
      passFeedback: [
        'Verified on real NQ=F: 29807.00 and 29653.75 capture the full 153.25-point morning swing.',
        'حقیقی NQ=F پر تصدیق شدہ: 29807.00 اور 29653.75 پوری 153.25 پوائنٹ مارننگ سوئنگ کو ظاہر کرتے ہیں۔',
      ],
      wrongFeedback: [
        'Pin the 29807.00 high before the drop and the 29653.75 low at the bottom.',
        'گراوٹ سے پہلے 29807.00 ہائی اور نچلی سطح پر 29653.75 لو پن کریں۔',
      ],
      solutionSummary: ['Real NQ=F swing: 29807.00 high to 29653.75 low.', 'حقیقی NQ=F سوئنگ: 29807.00 ہائی سے 29653.75 لو۔'],
    },
  ];

  return {
    slug: 'swing-high-low',
    title: ['3-Bar Swing Highs & Lows', '3-بار سوئنگ ہائی اور سوئنگ لو'],
    subtitle: [
      'Identify valid three-candle swing extremes across multi-session M15 price paths.',
      'کثیر سیشن M15 چارٹس پر درست تین-بار سوئنگ ہائی اور سوئنگ لو کی پہچان کریں۔',
    ],
    chapterSlug: 'what-is-a-swing-the-atom-of-structure',
    chapterTitle: ['What Is a Swing? The Atom of Structure', 'سوئنگ کیا ہے؟ مارکیٹ اسٹرکچر کا بنیادی یونٹ'],
    estimatedMinutes: 6,
    boards,
  };
}

// ============================================================
// 2. BOS: BODY CLOSE VS WICK BREAK (EUR/USD M15, 96 bars/board)
// ============================================================
function buildBosPack(): ChartDrillPack {
  const tick = 0.0001;
  const dec = 4;

  // Board 1: Clean Bullish BOS Close (level 1.0860 at bar 34; wick sweep at bar 58; close at bar 62 = 1.0872)
  const b1 = generatePath(
    T_EUR + 345600,
    900,
    tick,
    dec,
    201,
    [
      { count: 24, startPrice: 1.0825, endPrice: 1.0844, vol: 0.0007 },
      { count: 10, startPrice: 1.0844, endPrice: 1.0856, vol: 0.0007 },
      { count: 14, startPrice: 1.0856, endPrice: 1.0830, vol: 0.0008 },
      { count: 14, startPrice: 1.0830, endPrice: 1.0858, vol: 0.0008 },
      { count: 14, startPrice: 1.0858, endPrice: 1.0888, vol: 0.0009 },
      { count: 20, startPrice: 1.0888, endPrice: 1.0876, vol: 0.0008 },
    ],
    1.0815,
    1.0895,
  );
  clampBarsEnvelope(b1, 0, 61, null, 1.0858, tick, dec);
  patchBar(b1, 33, { open: 1.0848, high: 1.0855, low: 1.0844, close: 1.0853 }, tick, dec);
  patchBar(b1, 34, { open: 1.0853, high: 1.0860, low: 1.0849, close: 1.0852 }, tick, dec);
  patchBar(b1, 35, { open: 1.0852, high: 1.0854, low: 1.0842, close: 1.0844 }, tick, dec);
  // Bar 58 wick above 1.0860 closing below
  patchBar(b1, 58, { open: 1.0851, high: 1.0865, low: 1.0849, close: 1.0856 }, tick, dec);
  patchBar(b1, 59, { open: 1.0856, high: 1.0857, low: 1.0846, close: 1.0849 }, tick, dec);
  patchBar(b1, 60, { open: 1.0849, high: 1.0856, low: 1.0847, close: 1.0855 }, tick, dec);
  patchBar(b1, 61, { open: 1.0855, high: 1.0859, low: 1.0851, close: 1.0858 }, tick, dec);
  patchBar(b1, 62, { open: 1.0858, high: 1.0876, low: 1.0856, close: 1.0872 }, tick, dec);

  // Board 2: Nuance — Bearish BOS Ray at broken swing low (bar 38 = 1.0820), broken by close at bar 64 (1.0808)
  const b2 = generatePath(
    T_EUR + 432000,
    900,
    tick,
    dec,
    202,
    [
      { count: 24, startPrice: 1.0865, endPrice: 1.0848, vol: 0.0007 },
      { count: 14, startPrice: 1.0848, endPrice: 1.0826, vol: 0.0008 },
      { count: 16, startPrice: 1.0826, endPrice: 1.0852, vol: 0.0008 },
      { count: 16, startPrice: 1.0852, endPrice: 1.0806, vol: 0.0009 },
      { count: 26, startPrice: 1.0806, endPrice: 1.0785, vol: 0.0008 },
    ],
    1.0778,
    1.0875,
  );
  clampBarsEnvelope(b2, 0, 63, 1.0822, null, tick, dec);
  patchBar(b2, 37, { open: 1.0832, high: 1.0835, low: 1.0824, close: 1.0826 }, tick, dec);
  patchBar(b2, 38, { open: 1.0826, high: 1.0829, low: 1.0820, close: 1.0825 }, tick, dec);
  patchBar(b2, 39, { open: 1.0825, high: 1.0836, low: 1.0823, close: 1.0834 }, tick, dec);
  patchBar(b2, 64, { open: 1.0824, high: 1.0826, low: 1.0804, close: 1.0808 }, tick, dec);

  // Board 3: Trap — Wick sweep above 1.0880 (bar 60) with no body close above 1.0880
  const b3 = generatePath(
    T_EUR + 518400,
    900,
    tick,
    dec,
    203,
    [
      { count: 24, startPrice: 1.0842, endPrice: 1.0858, vol: 0.0007 },
      { count: 12, startPrice: 1.0858, endPrice: 1.0874, vol: 0.0007 },
      { count: 14, startPrice: 1.0874, endPrice: 1.0852, vol: 0.0007 },
      { count: 10, startPrice: 1.0852, endPrice: 1.0876, vol: 0.0007 },
      { count: 36, startPrice: 1.0876, endPrice: 1.0830, vol: 0.0008 },
    ],
    1.0820,
    1.0878,
  );
  clampBarsEnvelope(b3, 0, 95, null, 1.0878, tick, dec);
  patchBar(b3, 35, { open: 1.0869, high: 1.0876, low: 1.0865, close: 1.0873 }, tick, dec);
  patchBar(b3, 36, { open: 1.0873, high: 1.0880, low: 1.0869, close: 1.0872 }, tick, dec);
  patchBar(b3, 37, { open: 1.0872, high: 1.0875, low: 1.0864, close: 1.0866 }, tick, dec);
  patchBar(b3, 60, { open: 1.0871, high: 1.0888, low: 1.0869, close: 1.0876 }, tick, dec);

  // Board 4: Selection — Two false wick breaks (bar 48 & bar 59), real close at bar 66 (1.0869) above 1.0855
  const b4 = generatePath(
    T_EUR + 604800,
    900,
    tick,
    dec,
    204,
    [
      { count: 28, startPrice: 1.0824, endPrice: 1.0850, vol: 0.0007 },
      { count: 18, startPrice: 1.0850, endPrice: 1.0836, vol: 0.0007 },
      { count: 20, startPrice: 1.0836, endPrice: 1.0854, vol: 0.0007 },
      { count: 30, startPrice: 1.0854, endPrice: 1.0884, vol: 0.0008 },
    ],
    1.0818,
    1.0890,
  );
  clampBarsEnvelope(b4, 0, 65, null, 1.0854, tick, dec);
  patchBar(b4, 28, { open: 1.0846, high: 1.0855, low: 1.0843, close: 1.0849 }, tick, dec);
  patchBar(b4, 48, { open: 1.0848, high: 1.0862, low: 1.0846, close: 1.0851 }, tick, dec);
  patchBar(b4, 59, { open: 1.0849, high: 1.0860, low: 1.0847, close: 1.0853 }, tick, dec);
  patchBar(b4, 65, { open: 1.0848, high: 1.0854, low: 1.0845, close: 1.0852 }, tick, dec);
  patchBar(b4, 66, { open: 1.0852, high: 1.0873, low: 1.0850, close: 1.0869 }, tick, dec);

  const boards: DrillBoard[] = [
    {
      id: 'bos-b1-clean',
      kind: 'clean',
      title: ['Board 1 · Confirmed Bullish BOS Close', 'بورڈ 1 · تصدیق شدہ بلش BOS کلوز'],
      prompt: [
        'Pin the first candle close that confirms a bullish BOS above the 1.0860 swing high.',
        'پہلی کینڈل کی بندش پر پن لگائیں جو 1.0860 سوئنگ ہائی کے اوپر بلش BOS کی تصدیق کرتی ہے۔',
      ],
      instrument: 'EUR/USD',
      timeframe: 'M15',
      tickSize: tick,
      priceDecimals: dec,
      allowedTools: ['point'],
      allowNoSetup: false,
      bars: b1,
      contextOverlays: [
        { kind: 'level', label: ['Swing High (1.0860)', 'سوئنگ ہائی (1.0860)'], price: 1.0860, style: 'dashed' },
      ],
      targets: [
        {
          id: 'bos-1',
          tool: 'point',
          label: ['BOS Close (1.0872)', 'BOS کلوز (1.0872)'],
          time: b1[62].time,
          barTolerance: 1,
          price: 1.0872,
          priceTolerance: 0.0005,
        },
      ],
      nearMissRules: [
        {
          id: 'wick-58',
          match: { tool: 'point', timeRange: [b1[57].time, b1[59].time] },
          feedback: [
            'Bar at 1.0865 only wicked above 1.0860 and closed back below at 1.0856. Wait for the first candle body close above 1.0860.',
            '1.0865 پر محض وِک اوپر گئی اور کینڈل 1.0856 (نیچے) بند ہوئی۔ 1.0860 کے اوپر پہلا باڈی کلوز دیکھیں۔',
          ],
        },
      ],
      hint1: [
        'Ignore the earlier wick pierce above 1.0860 that closed back inside the range; look slightly right for the body close above 1.0860.',
        'پہلے وِک اسپائیک کو نظرانداز کریں جو رینج کے اندر بند ہوا؛ اس سے آگے پہلا باڈی کلوز دیکھیں۔',
      ],
      hint2: [
        'Inspect the breakout candle closing at 1.0872 in the highlighted zone.',
        'نمایاں کردہ حصے میں 1.0872 پر بند ہونے والی بریک آؤٹ کینڈل دیکھیں۔',
      ],
      spotlightRange: { startBar: 55, endBar: 67 },
      passFeedback: [
        'Verified: closing at 1.0872 above 1.0860 confirms structural continuation after the earlier wick test.',
        'تصدیق شدہ: 1.0860 کے اوپر 1.0872 پر بندش پچھلے وِک ٹیسٹ کے بعد حقیقی BOS کی تصدیق کرتی ہے۔',
      ],
      wrongFeedback: [
        'Pin the close of the first candle whose body closes strictly above 1.0860.',
        'پہلی کینڈل کے کلوز پر پن لگائیں جس کی باڈی 1.0860 سے اوپر بند ہو۔',
      ],
      solutionSummary: ['Bullish BOS confirmed on the 1.0872 close.', '1.0872 کلوز پر بلش BOS کی تصدیق ہوئی۔'],
    },
    {
      id: 'bos-b2-nuance',
      kind: 'nuance',
      title: ['Board 2 · Bearish BOS Reference Ray', 'بورڈ 2 · بیرش BOS حوالہ رے'],
      prompt: [
        'Draw a Horizontal Ray at the structural swing low wick (1.0820) whose subsequent close-below confirms bearish BOS.',
        'ساختی سوئنگ لو وِک (1.0820) پر افقی رے کھینچیں جس کے نیچے کلوز ہونے سے بیرش BOS کی تصدیق ہوتی ہے۔',
      ],
      instrument: 'EUR/USD',
      timeframe: 'M15',
      tickSize: tick,
      priceDecimals: dec,
      allowedTools: ['ray'],
      allowNoSetup: false,
      bars: b2,
      targets: [
        {
          id: 'bos-ray',
          tool: 'ray',
          label: ['Swing Low Reference (1.0820)', 'سوئنگ لو حوالہ (1.0820)'],
          startTime: b2[38].time,
          barTolerance: 14,
          price: 1.0820,
          priceTolerance: 0.0005,
        },
      ],
      nearMissRules: [
        {
          id: 'body-instead-low',
          match: { tool: 'ray', priceRange: [1.0826, 1.0832] },
          feedback: [
            'That is the candle body. Anchor the bearish BOS reference on the lowest swing wick (1.0820).',
            'یہ کینڈل کی باڈی ہے۔ بیرش BOS کا حوالہ سب سے نچلی سوئنگ وِک (1.0820) پر رکھیں۔',
          ],
        },
      ],
      hint1: [
        'Find the lowest wick before the mid-chart bounce, then extend a Horizontal Ray rightward from it.',
        'درمیانی واپسی سے پہلے سب سے نچلی وِک تلاش کریں اور وہاں سے دائیں جانب افقی رے کھینچیں۔',
      ],
      hint2: [
        'Anchor the Ray at the 1.0820 swing low wick; the later NY candle closes decisively below at 1.0808.',
        '1.0820 سوئنگ لو وِک پر رے لگائیں؛ بعد والی کینڈل اس کے نیچے 1.0808 پر بند ہوتی ہے۔',
      ],
      spotlightRange: { startBar: 35, endBar: 68 },
      passFeedback: [
        'Correct: anchoring the 1.0820 swing low shows the clean body-close break at 1.0808.',
        'درست: 1.0820 سوئنگ لو پر رے لگانے سے 1.0808 پر واضح باڈی کلوز بریک نظر آتا ہے۔',
      ],
      wrongFeedback: [
        'Place the Horizontal Ray on the 1.0820 swing low wick prior to the bounce.',
        'واپسی سے پہلے 1.0820 سوئنگ لو وِک پر افقی رے لگائیں۔',
      ],
      solutionSummary: ['Bearish BOS reference level at 1.0820.', '1.0820 پر بیرش BOS حوالہ لیول۔'],
    },
    {
      id: 'bos-b3-trap',
      kind: 'trap',
      title: ['Board 3 · Wick Sweep Trap (No BOS)', 'بورڈ 3 · وِک سویپ جال (BOS نہیں)'],
      prompt: [
        'Pin a confirmed bullish BOS close above 1.0880 if one occurs, or select No Valid Setup.',
        'اگر 1.0880 کے اوپر درست بلش BOS کلوز ہوا ہے تو پن لگائیں، ورنہ کوئی موزوں سیٹ اپ نہیں چنیں۔',
      ],
      instrument: 'EUR/USD',
      timeframe: 'M15',
      tickSize: tick,
      priceDecimals: dec,
      allowedTools: ['point'],
      allowNoSetup: true,
      bars: b3,
      contextOverlays: [
        { kind: 'level', label: ['Protected High (1.0880)', 'محفوظ ہائی (1.0880)'], price: 1.0880, style: 'dashed' },
      ],
      targets: [],
      nearMissRules: [
        {
          id: 'wick-spike-60',
          match: { tool: 'point', timeRange: [b3[58].time, b3[62].time] },
          feedback: [
            'The spike to 1.0888 closed back below the dashed line at 1.0876. A wick sweep is not a body-close BOS.',
            '1.0888 تک جانے والی وِک ڈیشڈ لائن کے نیچے 1.0876 پر بند ہوئی۔ وِک سویپ باڈی کلوز BOS نہیں ہوتا۔',
          ],
        },
      ],
      hint1: [
        'Inspect the candle that poked above 1.0880: did its close stay above 1.0880?',
        'اس کینڈل کو دیکھیں جو 1.0880 سے اوپر گئی: کیا اس کی بندش 1.0880 سے اوپر رہی؟',
      ],
      hint2: [
        'The high reached 1.0888, but the close returned to 1.0876. Select No Valid Setup.',
        'ہائی 1.0888 تک گیا مگر بندش 1.0876 پر واپس آ گئی۔ کوئی موزوں سیٹ اپ نہیں چنیں۔',
      ],
      spotlightRange: { startBar: 56, endBar: 65 },
      passFeedback: [
        'Correct: price swept 1.0880 with a wick and closed back inside at 1.0876, so no bullish BOS occurred.',
        'درست: قیمت نے 1.0880 کے اوپر صرف وِک لگائی اور 1.0876 پر واپس بند ہوئی، لہٰذا کوئی بلش BOS نہیں ہوا۔',
      ],
      wrongFeedback: [
        'A wick above resistance that closes back below is a liquidity sweep, not a BOS.',
        'مزاحمت کے اوپر صرف وِک جا کر نیچے بند ہونا سویپ ہے، BOS نہیں۔',
      ],
      solutionSummary: ['No valid BOS: only a wick sweep to 1.0888 occurred.', 'کوئی درست BOS نہیں: صرف 1.0888 تک وِک سویپ ہوا۔'],
    },
    {
      id: 'bos-b4-selection',
      kind: 'selection',
      title: ['Board 4 · Two Wick Rejections Before Close', 'بورڈ 4 · دو وِک ریجیکشنز کے بعد کلوز'],
      prompt: [
        'Ignore the two earlier wick sweeps and pin the candle close that finally confirms bullish BOS above 1.0855.',
        'دو پچھلے وِک سویپس کو نظرانداز کریں اور اس کینڈل کی بندش پر پن لگائیں جو 1.0855 کے اوپر حتمی بلش BOS کی تصدیق کرتی ہے۔',
      ],
      instrument: 'EUR/USD',
      timeframe: 'M15',
      tickSize: tick,
      priceDecimals: dec,
      allowedTools: ['point'],
      allowNoSetup: false,
      bars: b4,
      contextOverlays: [
        { kind: 'level', label: ['Swing High (1.0855)', 'سوئنگ ہائی (1.0855)'], price: 1.0855, style: 'dashed' },
      ],
      targets: [
        {
          id: 'bos-delayed',
          tool: 'point',
          label: ['Confirmed BOS Close (1.0869)', 'تصدیق شدہ BOS کلوز (1.0869)'],
          time: b4[66].time,
          barTolerance: 1,
          price: 1.0869,
          priceTolerance: 0.0005,
        },
      ],
      nearMissRules: [
        {
          id: 'false-wick-48',
          match: { tool: 'point', timeRange: [b4[47].time, b4[49].time] },
          feedback: [
            'That first probe reached 1.0862 on the wick but closed at 1.0851 (below 1.0855). Keep scanning right.',
            'پہلی وِک 1.0862 تک گئی مگر بندش 1.0851 (1.0855 سے نیچے) رہی۔ آگے دائیں جانب دیکھیں۔',
          ],
        },
        {
          id: 'false-wick-59',
          match: { tool: 'point', timeRange: [b4[58].time, b4[60].time] },
          feedback: [
            'Second wick probe (1.0860) also closed below at 1.0853. Look further right for the real body close.',
            'دوسرا وِک ٹیسٹ (1.0860) بھی 1.0853 پر نیچے بند ہوا۔ آگے اصل باڈی کلوز دیکھیں۔',
          ],
        },
      ],
      hint1: [
        'Inspect the close price of every candle that trades above 1.0855.',
        '1.0855 سے اوپر جانے والی ہر کینڈل کی کلوز قیمت چیک کریں۔',
      ],
      hint2: [
        'Check the strong bullish close at 1.0869 following the two failed wick probes.',
        'دو ناکام وِک کوششوں کے بعد 1.0869 پر مضبوط بلش کلوز دیکھیں۔',
      ],
      spotlightRange: { startBar: 58, endBar: 70 },
      passFeedback: [
        'Verified: 1.0869 is the first close strictly above 1.0855 after two earlier wick rejections.',
        'تصدیق شدہ: دو وِک ریجیکشنز کے بعد 1.0869 پہلا کلوز ہے جو 1.0855 سے اوپر ہے۔',
      ],
      wrongFeedback: [
        'Find the candle whose body actually closes above the 1.0855 dashed level.',
        'اس کینڈل پر پن لگائیں جس کی باڈی واقعی 1.0855 ڈیشڈ لائن سے اوپر بند ہو۔',
      ],
      solutionSummary: ['Bullish BOS confirmed on the 1.0869 close.', '1.0869 کلوز پر بلش BOS کی تصدیق ہوئی۔'],
    },
    {
      id: 'bos-b5-nq-midnight',
      kind: 'historical',
      dataSource: 'historical-nq',
      title: ['Board 5 · Real NQ=F Bullish BOS Close', 'بورڈ 5 · حقیقی NQ=F بلش BOS کلوز'],
      prompt: [
        'On this real NQ=F chart, pin the candle close (29791.00) that confirms a bullish BOS above the 29790.00 midnight swing high.',
        'اس حقیقی NQ=F چارٹ پر اس کینڈل کلوز (29791.00) کو پن کریں جو 29790.00 مڈنائٹ سوئنگ ہائی کے اوپر بلش BOS کی تصدیق کرتی ہے۔',
      ],
      instrument: 'NQ=F',
      timeframe: 'M1',
      tickSize: 0.25,
      priceDecimals: 2,
      allowedTools: ['point'],
      allowNoSetup: false,
      bars: REAL_NQ_MIDNIGHT,
      contextOverlays: [
        { kind: 'level', label: ['Prior Swing High (29790.00)', 'سابقہ سوئنگ ہائی (29790.00)'], price: 29790.0, style: 'dashed' },
      ],
      targets: [
        {
          id: 'nq-bos-bull',
          tool: 'point',
          label: ['NQ=F BOS Close (29791.00)', 'NQ=F BOS کلوز (29791.00)'],
          time: REAL_NQ_MIDNIGHT[73].time,
          barTolerance: 2,
          price: 29791.0,
          priceTolerance: 2.5,
        },
      ],
      hint1: [
        'Look right after the midnight range recovery for the first 1m candle closing above the 29790.00 dashed level.',
        'مڈنائٹ رینج کی واپسی کے بعد پہلی 1m کینڈل دیکھیں جو 29790.00 ڈیشڈ لائن سے اوپر بند ہو۔',
      ],
      hint2: [
        'Focus around the breakout candle closing at 29791.00 before the 29793.75 peak.',
        '29793.75 کی چوٹی سے پہلے 29791.00 پر بند ہونے والی بریک آؤٹ کینڈل دیکھیں۔',
      ],
      spotlightRange: { startBar: 68, endBar: 78 },
      passFeedback: [
        'Verified on real NQ=F data: the 29791.00 close breaks above the 29790.00 swing high.',
        'حقیقی NQ=F ڈیٹا پر تصدیق شدہ: 29791.00 کی بندش 29790.00 سوئنگ ہائی سے اوپر BOS مکمل کرتی ہے۔',
      ],
      wrongFeedback: [
        'Pin the first candle close strictly above the 29790.00 dashed swing high.',
        '29790.00 ڈیشڈ سوئنگ ہائی سے اوپر بند ہونے والی پہلی کینڈل پر پن لگائیں۔',
      ],
      solutionSummary: ['Real NQ=F bullish BOS close at 29791.00.', '29791.00 پر حقیقی NQ=F بلش BOS کلوز۔'],
    },
    {
      id: 'bos-b6-nq-morning',
      kind: 'historical',
      dataSource: 'historical-nq',
      title: ['Board 6 · Real NQ=F Bearish BOS Close', 'بورڈ 6 · حقیقی NQ=F بیرش BOS کلوز'],
      prompt: [
        'On this real NQ=F chart, pin the first candle close (29707.25) that breaks below the 29727.25 swing low.',
        'اس حقیقی NQ=F چارٹ پر اس پہلی کینڈل کلوز (29707.25) پر پن لگائیں جو 29727.25 سوئنگ لو کے نیچے بند ہوتی ہے۔',
      ],
      instrument: 'NQ=F',
      timeframe: 'M1',
      tickSize: 0.25,
      priceDecimals: 2,
      allowedTools: ['point'],
      allowNoSetup: false,
      bars: REAL_NQ_MORNING,
      contextOverlays: [
        { kind: 'level', label: ['Prior Swing Low (29727.25)', 'سابقہ سوئنگ لو (29727.25)'], price: 29727.25, style: 'dashed' },
      ],
      targets: [
        {
          id: 'nq-bos-bear',
          tool: 'point',
          label: ['NQ=F Bearish BOS (29707.25)', 'NQ=F بیرش BOS (29707.25)'],
          time: REAL_NQ_MORNING[99].time,
          barTolerance: 2,
          price: 29707.25,
          priceTolerance: 4.0,
        },
      ],
      hint1: [
        'Follow the drop off the 29807.00 peak and find the first candle closing decisively beneath 29727.25.',
        '29807.00 کی چوٹی سے گراوٹ دیکھیں اور 29727.25 کے نیچے بند ہونے والی پہلی کینڈل تلاش کریں۔',
      ],
      hint2: [
        'Inspect the breakdown candle closing at 29707.25 below the dashed 29727.25 line.',
        '29727.25 ڈیشڈ لائن کے نیچے 29707.25 پر بند ہونے والی بریک ڈاؤن کینڈل دیکھیں۔',
      ],
      spotlightRange: { startBar: 94, endBar: 105 },
      passFeedback: [
        'Verified on real NQ=F: closing at 29707.25 below 29727.25 confirms the bearish BOS.',
        'حقیقی NQ=F پر تصدیق شدہ: 29727.25 کے نیچے 29707.25 پر بندش بیرش BOS کی تصدیق کرتی ہے۔',
      ],
      wrongFeedback: [
        'Pin the first bearish candle close below the 29727.25 dashed swing low.',
        '29727.25 ڈیشڈ سوئنگ لو کے نیچے پہلی بیرش کینڈل کے کلوز پر پن لگائیں۔',
      ],
      solutionSummary: ['Real NQ=F bearish BOS close at 29707.25.', '29707.25 پر حقیقی NQ=F بیرش BOS کلوز۔'],
    },
  ];

  return {
    slug: 'bos-close',
    title: ['BOS: Body Close vs. Wick Break', 'BOS: کینڈل کی بندش بمقابلہ وِک بریک'],
    subtitle: [
      'Separate genuine body-close Break of Structure confirmations from wick-only liquidity sweeps.',
      'درست باڈی کلوز بریک آف اسٹرکچر (BOS) اور محض وِک سویپ کے درمیان فرق کی مشق کریں۔',
    ],
    chapterSlug: 'break-of-structure-bos-trend-continuation',
    chapterTitle: ['Break of Structure (BOS): Trend Continuation', 'بریک آف اسٹرکچر (BOS): رجحان کا تسلسل'],
    estimatedMinutes: 7,
    boards,
  };
}

// ============================================================
// 3. MSS vs CISD (XAUUSD M5, 100 bars/board)
// ============================================================
function buildMssPack(): ChartDrillPack {
  const tick = 0.1;
  const dec = 2;

  // Board 1: Clean SSL sweep below 2640.00 (bar 56 low 2636.80) + Bullish MSS close above 2646.50 (bar 64 close 2648.60)
  const b1 = generatePath(
    T_XAU,
    300,
    tick,
    dec,
    301,
    [
      { count: 28, startPrice: 2649.5, endPrice: 2641.2, vol: 1.4 },
      { count: 16, startPrice: 2641.2, endPrice: 2645.8, vol: 1.2 },
      { count: 12, startPrice: 2645.8, endPrice: 2641.0, vol: 1.3 },
      { count: 12, startPrice: 2641.0, endPrice: 2649.4, vol: 1.5 },
      { count: 32, startPrice: 2649.4, endPrice: 2655.8, vol: 1.4 },
    ],
    2640.4,
    2658.0,
  );
  clampBarsEnvelope(b1, 0, 63, 2640.4, 2646.2, tick, dec);
  patchBar(b1, 28, { open: 2642.0, high: 2642.6, low: 2640.0, close: 2641.4 }, tick, dec);
  patchBar(b1, 43, { open: 2645.2, high: 2646.5, low: 2644.1, close: 2645.6 }, tick, dec);
  patchBar(b1, 56, { open: 2641.5, high: 2642.2, low: 2636.8, close: 2641.2 }, tick, dec);
  patchBar(b1, 63, { open: 2644.8, high: 2646.3, low: 2644.2, close: 2646.0 }, tick, dec);
  patchBar(b1, 64, { open: 2646.0, high: 2649.4, low: 2645.6, close: 2648.6 }, tick, dec);

  // Board 2: Nuance — Bearish CISD opening line (bar 52 open = 2648.90), swept BSL at 2655.00 (bar 58), reversed below at bar 63
  const b2 = generatePath(
    T_XAU + 86400,
    300,
    tick,
    dec,
    302,
    [
      { count: 32, startPrice: 2643.0, endPrice: 2651.2, vol: 1.3 },
      { count: 20, startPrice: 2651.2, endPrice: 2648.6, vol: 1.2 },
      { count: 8, startPrice: 2648.6, endPrice: 2655.6, vol: 1.3 },
      { count: 14, startPrice: 2655.6, endPrice: 2645.2, vol: 1.4 },
      { count: 26, startPrice: 2645.2, endPrice: 2639.0, vol: 1.3 },
    ],
    2637.5,
    2654.8,
  );
  patchBar(b2, 51, { open: 2650.2, high: 2650.5, low: 2648.5, close: 2648.9 }, tick, dec);
  patchBar(b2, 52, { open: 2648.9, high: 2651.4, low: 2648.6, close: 2651.1 }, tick, dec);
  patchBar(b2, 53, { open: 2651.1, high: 2653.0, low: 2650.8, close: 2652.7 }, tick, dec);
  patchBar(b2, 54, { open: 2652.7, high: 2654.4, low: 2652.2, close: 2654.0 }, tick, dec);
  patchBar(b2, 55, { open: 2654.0, high: 2656.8, low: 2653.6, close: 2655.9 }, tick, dec);
  patchBar(b2, 56, { open: 2655.9, high: 2656.2, low: 2652.4, close: 2652.8 }, tick, dec);
  patchBar(b2, 57, { open: 2652.8, high: 2653.2, low: 2649.8, close: 2650.2 }, tick, dec);
  patchBar(b2, 58, { open: 2650.2, high: 2650.6, low: 2647.2, close: 2647.6 }, tick, dec);

  // Board 3: Trap — Mid-range chop inside [2637.50, 2650.20] never sweeping BSL (2652.00) or SSL (2636.00)
  const b3 = generatePath(
    T_XAU + 172800,
    300,
    tick,
    dec,
    303,
    [
      { count: 25, startPrice: 2643.5, endPrice: 2648.8, vol: 1.2 },
      { count: 25, startPrice: 2648.8, endPrice: 2639.0, vol: 1.2 },
      { count: 25, startPrice: 2639.0, endPrice: 2648.2, vol: 1.2 },
      { count: 25, startPrice: 2648.2, endPrice: 2642.0, vol: 1.2 },
    ],
    2637.5,
    2650.2,
  );
  clampBarsEnvelope(b3, 0, 99, 2637.5, 2650.2, tick, dec);

  // Board 4: Selection — Pin both SSL Sweep Low (bar 55 = 2636.40) and Bullish MSS Close (bar 62 = 2648.20)
  const b4 = generatePath(
    T_XAU + 259200,
    300,
    tick,
    dec,
    304,
    [
      { count: 30, startPrice: 2648.0, endPrice: 2640.8, vol: 1.3 },
      { count: 14, startPrice: 2640.8, endPrice: 2645.2, vol: 1.2 },
      { count: 11, startPrice: 2645.2, endPrice: 2640.4, vol: 1.2 },
      { count: 10, startPrice: 2640.4, endPrice: 2648.4, vol: 1.4 },
      { count: 35, startPrice: 2648.4, endPrice: 2654.8, vol: 1.3 },
    ],
    2640.3,
    2657.0,
  );
  clampBarsEnvelope(b4, 0, 61, 2640.3, 2645.8, tick, dec);
  patchBar(b4, 30, { open: 2641.8, high: 2642.4, low: 2640.0, close: 2641.2 }, tick, dec);
  patchBar(b4, 44, { open: 2644.8, high: 2646.0, low: 2643.8, close: 2645.2 }, tick, dec);
  patchBar(b4, 55, { open: 2641.0, high: 2641.8, low: 2636.4, close: 2640.8 }, tick, dec);
  patchBar(b4, 61, { open: 2644.5, high: 2646.3, low: 2644.1, close: 2645.7 }, tick, dec);
  patchBar(b4, 62, { open: 2645.7, high: 2649.0, low: 2645.4, close: 2648.2 }, tick, dec);

  const boards: DrillBoard[] = [
    {
      id: 'mss-b1-clean',
      kind: 'clean',
      title: ['Board 1 · SSL Sweep + Bullish MSS', 'بورڈ 1 · SSL سویپ + بلش MSS'],
      prompt: [
        'After the SSL sweep below 2640.00, pin the candle close that confirms bullish MSS above 2646.50.',
        '2640.00 سے نیچے SSL سویپ کے بعد اس کینڈل کلوز پر پن لگائیں جو 2646.50 کے اوپر بلش MSS کی تصدیق کرتی ہے۔',
      ],
      instrument: 'XAUUSD',
      timeframe: 'M5',
      tickSize: tick,
      priceDecimals: dec,
      allowedTools: ['point'],
      allowNoSetup: false,
      bars: b1,
      contextOverlays: [
        { kind: 'level', label: ['SSL (2640.00)', 'SSL (2640.00)'], price: 2640.00, style: 'dashed' },
        { kind: 'level', label: ['Protected LH (2646.50)', 'محفوظ LH (2646.50)'], price: 2646.50, style: 'dashed' },
      ],
      targets: [
        {
          id: 'mss-1',
          tool: 'point',
          label: ['Bullish MSS Close (2648.60)', 'بلش MSS کلوز (2648.60)'],
          time: b1[64].time,
          barTolerance: 1,
          price: 2648.60,
          priceTolerance: 0.8,
        },
      ],
      nearMissRules: [
        {
          id: 'pre-break-63',
          match: { tool: 'point', timeRange: [b1[62].time, b1[63].time] },
          feedback: [
            '2646.00 closed just beneath the 2646.50 lower high. Pin the very next candle close above 2646.50.',
            '2646.00 کی بندش 2646.50 لوئر ہائی سے ذرا نیچے تھی۔ اگلی کینڈل کا اوپر کلوز پن کریں۔',
          ],
        },
      ],
      hint1: [
        'Locate the sweep below 2640.00, then follow the rally up to the first close above 2646.50.',
        '2640.00 سے نیچے سویپ دیکھیں اور پھر 2646.50 کے اوپر پہلی بندش تلاش کریں۔',
      ],
      hint2: [
        'Check the displacement candle closing at 2648.60 above 2646.50.',
        '2646.50 کے اوپر 2648.60 پر بند ہونے والی کینڈل دیکھیں۔',
      ],
      spotlightRange: { startBar: 54, endBar: 68 },
      passFeedback: [
        'Verified: after sweeping 2640.00 SSL down to 2636.80, closing at 2648.60 above 2646.50 confirms the bullish MSS.',
        'تصدیق شدہ: 2640.00 SSL کو 2636.80 تک سویپ کرنے کے بعد 2648.60 پر بندش بلش MSS کی تصدیق کرتی ہے۔',
      ],
      wrongFeedback: [
        'Pin the close of the first candle that breaks and closes above 2646.50 after the SSL sweep.',
        'SSL سویپ کے بعد 2646.50 سے اوپر بند ہونے والی پہلی کینڈل کے کلوز پر پن لگائیں۔',
      ],
      solutionSummary: ['Bullish MSS confirmed on the 2648.60 close.', '2648.60 کلوز پر بلش MSS کی تصدیق ہوئی۔'],
    },
    {
      id: 'cisd-b2-nuance',
      kind: 'nuance',
      title: ['Board 2 · Bearish CISD Opening Threshold', 'بورڈ 2 · بیرش CISD کی اوپننگ حد'],
      prompt: [
        'After the BSL sweep above 2655.00, place a Horizontal Ray at the opening price (2648.90) of the up-close delivery run.',
        '2655.00 سے اوپر BSL سویپ کے بعد اوپری تسلسل کی پہلی کینڈل کی اوپننگ قیمت (2648.90) پر افقی رے لگائیں۔',
      ],
      instrument: 'XAUUSD',
      timeframe: 'M5',
      tickSize: tick,
      priceDecimals: dec,
      allowedTools: ['ray'],
      allowNoSetup: false,
      bars: b2,
      contextOverlays: [
        { kind: 'level', label: ['BSL Swept (2655.00)', 'BSL سویپ (2655.00)'], price: 2655.00, style: 'dashed' },
      ],
      targets: [
        {
          id: 'cisd-ray',
          tool: 'ray',
          label: ['CISD Open (2648.90)', 'CISD اوپن (2648.90)'],
          startTime: b2[52].time,
          barTolerance: 10,
          price: 2648.90,
          priceTolerance: 0.8,
        },
      ],
      nearMissRules: [
        {
          id: 'cisd-wick-low',
          match: { tool: 'ray', priceRange: [2647.8, 2648.4] },
          feedback: [
            'Bearish CISD uses the opening price (2648.90) of the first up-close candle in the push, not the wick low.',
            'بیرش CISD میں آخری اوپری لہر کی پہلی بلش کینڈل کی اوپننگ قیمت (2648.90) لی جاتی ہے، وِک لو نہیں۔',
          ],
        },
      ],
      hint1: [
        'Find the consecutive string of green candles driving into 2656.80 and inspect the open of the first candle in that run.',
        '2656.80 تک جانے والی مسلسل سبز کینڈلز میں سے پہلی کینڈل کا اوپن چیک کریں۔',
      ],
      hint2: [
        'Anchor the Ray at 2648.90; the bearish candle closes cleanly beneath it at 2647.60.',
        '2648.90 پر رے لگائیں؛ بیرش کینڈل اس کے نیچے 2647.60 پر بند ہوتی ہے۔',
      ],
      spotlightRange: { startBar: 49, endBar: 62 },
      passFeedback: [
        'Verified: 2648.90 is the CISD opening threshold; closing below it at 2647.60 confirms a shift in delivery.',
        'تصدیق شدہ: 2648.90 CISD کی اوپننگ حد ہے؛ اس کے نیچے 2647.60 پر بندش سمت کی تبدیلی ظاہر کرتی ہے۔',
      ],
      wrongFeedback: [
        'Place the Horizontal Ray at the opening price (2648.90) of the final bullish delivery run.',
        'آخری بلش تسلسل کے آغاز کی اوپننگ قیمت (2648.90) پر افقی رے لگائیں۔',
      ],
      solutionSummary: ['Bearish CISD threshold at 2648.90.', '2648.90 پر بیرش CISD لیول۔'],
    },
    {
      id: 'mss-b3-trap',
      kind: 'trap',
      title: ['Board 3 · Mid-Range Chop Trap (No Sweep)', 'بورڈ 3 · درمیانی رینج جال (کوئی سویپ نہیں)'],
      prompt: [
        'Check whether a sweep-backed MSS occurred beyond 2652.00 BSL or 2636.00 SSL. Pin it or choose No Valid Setup.',
        'جانچیں کہ آیا 2652.00 BSL یا 2636.00 SSL سویپ کے بعد کوئی MSS ہوا ہے۔ پن لگائیں یا کوئی موزوں سیٹ اپ نہیں چنیں۔',
      ],
      instrument: 'XAUUSD',
      timeframe: 'M5',
      tickSize: tick,
      priceDecimals: dec,
      allowedTools: ['point'],
      allowNoSetup: true,
      bars: b3,
      contextOverlays: [
        { kind: 'level', label: ['External BSL (2652.00)', 'بیرونی BSL (2652.00)'], price: 2652.00, style: 'dashed' },
        { kind: 'level', label: ['External SSL (2636.00)', 'بیرونی SSL (2636.00)'], price: 2636.00, style: 'dashed' },
      ],
      targets: [],
      nearMissRules: [
        {
          id: 'mid-range-chop',
          match: { tool: 'point', timeRange: [b3[0].time, b3[99].time] },
          feedback: [
            'Price remained inside [2637.50, 2650.20] and never swept 2652.00 BSL or 2636.00 SSL. Internal swings without an external sweep do not qualify.',
            'قیمت [2637.50, 2650.20] کے اندر ہی رہی اور نہ 2652.00 BSL سویپ ہوا نہ 2636.00 SSL۔ بیرونی سویپ کے بغیر اندرونی حرکت MSS نہیں ہوتی۔',
          ],
        },
      ],
      hint1: [
        'Check whether any candle wick even touched either dashed external liquidity pool.',
        'دیکھیں کہ آیا کسی کینڈل کی وِک نے بھی دونوں ڈیشڈ لیکویڈیٹی لائنوں کو چھوا یا نہیں۔',
      ],
      hint2: [
        'Neither 2652.00 nor 2636.00 was swept across all 100 bars. Choose No Valid Setup.',
        'تمام 100 کینڈلز میں نہ 2652.00 سویپ ہوا نہ 2636.00۔ کوئی موزوں سیٹ اپ نہیں چنیں۔',
      ],
      spotlightRange: { startBar: 20, endBar: 80 },
      passFeedback: [
        'Correct: without sweeping external BSL or SSL, internal range fluctuations are not a valid MSS reversal.',
        'درست: بیرونی BSL یا SSL سویپ ہوئے بغیر درمیانی رینج کی حرکت درست MSS نہیں بنتی۔',
      ],
      wrongFeedback: [
        'Verify whether price raided either external dashed level before marking an MSS.',
        'MSS نشان زد کرنے سے پہلے دیکھیں کہ آیا قیمت نے کسی بیرونی ڈیشڈ لیول کو سویپ کیا بھی یا نہیں۔',
      ],
      solutionSummary: ['No valid MSS: neither external pool was swept.', 'کوئی درست MSS نہیں: کوئی بیرونی پول سویپ نہیں ہوا۔'],
    },
    {
      id: 'mss-b4-selection',
      kind: 'selection',
      title: ['Board 4 · Sweep Low + MSS Close Pair', 'بورڈ 4 · سویپ لو اور MSS کلوز جوڑا'],
      prompt: [
        'Pin both (1) the SSL sweep low below 2640.00 (2636.40) and (2) the bullish MSS body close above 2646.00 (2648.20).',
        '(1) 2640.00 سے نیچے SSL سویپ لو (2636.40) اور (2) 2646.00 سے اوپر بلش MSS کلوز (2648.20) دونوں پن کریں۔',
      ],
      instrument: 'XAUUSD',
      timeframe: 'M5',
      tickSize: tick,
      priceDecimals: dec,
      allowedTools: ['point'],
      allowNoSetup: false,
      bars: b4,
      contextOverlays: [
        { kind: 'level', label: ['SSL (2640.00)', 'SSL (2640.00)'], price: 2640.00, style: 'dashed' },
        { kind: 'level', label: ['Lower High (2646.00)', 'لوئر ہائی (2646.00)'], price: 2646.00, style: 'dashed' },
      ],
      targets: [
        {
          id: 'sweep-low',
          tool: 'point',
          label: ['SSL Sweep Low (2636.40)', 'SSL سویپ لو (2636.40)'],
          time: b4[55].time,
          barTolerance: 1,
          price: 2636.40,
          priceTolerance: 0.8,
        },
        {
          id: 'mss-close-2',
          tool: 'point',
          label: ['Bullish MSS Close (2648.20)', 'بلش MSS کلوز (2648.20)'],
          time: b4[62].time,
          barTolerance: 1,
          price: 2648.20,
          priceTolerance: 0.8,
        },
      ],
      nearMissRules: [
        {
          id: 'wick-only-61',
          match: { tool: 'point', timeRange: [b4[60].time, b4[61].time] },
          feedback: [
            'The candle before 2648.20 wicked to 2646.30 but closed below at 2645.70. Pin the 2648.20 body close.',
            'اس سے پچھلی کینڈل کی وِک 2646.30 تک گئی مگر بندش 2645.70 (نیچے) تھی۔ 2648.20 کا باڈی کلوز پن کریں۔',
          ],
        },
      ],
      hint1: [
        'Pin the deep wick below 2640.00 and the first candle close strictly above 2646.00.',
        '2640.00 سے نیچے گہری وِک اور 2646.00 سے اوپر پہلی باڈی بندش پر پن لگائیں۔',
      ],
      hint2: [
        'Target the 2636.40 sweep low and the 2648.20 MSS body close.',
        '2636.40 سویپ لو اور 2648.20 MSS کلوز پر نشان لگائیں۔',
      ],
      spotlightRange: { startBar: 52, endBar: 66 },
      passFeedback: [
        'Verified: both the 2636.40 SSL sweep low and the 2648.20 MSS close are marked cleanly.',
        'تصدیق شدہ: 2636.40 SSL سویپ لو اور 2648.20 MSS کلوز دونوں درست نشان زد ہیں۔',
      ],
      wrongFeedback: [
        'Place two pins: one on the SSL sweep low below 2640.00 and one on the MSS close above 2646.00.',
        'دو پن لگائیں: ایک 2640.00 سے نیچے SSL سویپ لو پر اور ایک 2646.00 سے اوپر MSS کلوز پر۔',
      ],
      solutionSummary: ['Sweep low at 2636.40 and bullish MSS close at 2648.20.', '2636.40 پر سویپ لو اور 2648.20 پر بلش MSS کلوز۔'],
    },
    {
      id: 'mss-b5-nq-rth',
      kind: 'historical',
      dataSource: 'historical-nq',
      title: ['Board 5 · Real NQ=F V-Reversal MSS', 'بورڈ 5 · حقیقی NQ=F ریورسل MSS'],
      prompt: [
        'After real NQ=F reversed from the 29391.75 low, pin the bullish MSS close (29572.75) above the 29569.00 lower high.',
        'حقیقی NQ=F کے 29391.75 لو سے پلٹنے کے بعد 29569.00 لوئر ہائی کے اوپر بلش MSS کلوز (29572.75) پر پن لگائیں۔',
      ],
      instrument: 'NQ=F',
      timeframe: 'M1',
      tickSize: 0.25,
      priceDecimals: 2,
      allowedTools: ['point'],
      allowNoSetup: false,
      bars: REAL_NQ_RTH,
      contextOverlays: [
        { kind: 'level', label: ['Protected LH (29569.00)', 'محفوظ LH (29569.00)'], price: 29569.0, style: 'dashed' },
      ],
      targets: [
        {
          id: 'nq-rth-mss',
          tool: 'point',
          label: ['NQ=F Bullish MSS (29572.75)', 'NQ=F بلش MSS (29572.75)'],
          time: REAL_NQ_RTH[31].time,
          barTolerance: 2,
          price: 29572.75,
          priceTolerance: 5.0,
        },
      ],
      hint1: [
        'Follow the rally off the 29391.75 bottom up to the first candle that closes above 29569.00.',
        '29391.75 کے نچلے نقطے سے اوپر کی تیزی میں 29569.00 کے اوپر بند ہونے والی پہلی کینڈل تلاش کریں۔',
      ],
      hint2: [
        'Check the displacement close at 29572.75 just above the dashed 29569.00 line.',
        '29569.00 ڈیشڈ لائن کے اوپر 29572.75 پر بند ہونے والی کینڈل دیکھیں۔',
      ],
      spotlightRange: { startBar: 20, endBar: 36 },
      passFeedback: [
        'Verified on real NQ=F: closing at 29572.75 above 29569.00 confirms the bullish MSS.',
        'حقیقی NQ=F پر تصدیق شدہ: 29569.00 سے اوپر 29572.75 پر بندش بلش MSS کی تصدیق کرتی ہے۔',
      ],
      wrongFeedback: [
        'Pin the first candle close strictly above the 29569.00 dashed lower high.',
        '29569.00 ڈیشڈ لوئر ہائی سے اوپر پہلی کینڈل کے کلوز پر پن لگائیں۔',
      ],
      solutionSummary: ['Real NQ=F bullish MSS close at 29572.75.', '29572.75 پر حقیقی NQ=F بلش MSS کلوز۔'],
    },
    {
      id: 'mss-b6-nq-morning',
      kind: 'historical',
      dataSource: 'historical-nq',
      title: ['Board 6 · Real NQ=F Sweep + Reclaim MSS', 'بورڈ 6 · حقیقی NQ=F سویپ اور ریکلیم MSS'],
      prompt: [
        'On this real NQ=F chart, pin both (1) the 29653.75 sweep low and (2) the bullish reclaim close (29736.00) back above 29727.25.',
        'اس حقیقی NQ=F چارٹ پر (1) 29653.75 سویپ لو اور (2) 29727.25 کے اوپر 29736.00 ریکلیم کلوز دونوں پن کریں۔',
      ],
      instrument: 'NQ=F',
      timeframe: 'M1',
      tickSize: 0.25,
      priceDecimals: 2,
      allowedTools: ['point'],
      allowNoSetup: false,
      bars: REAL_NQ_MORNING,
      contextOverlays: [
        { kind: 'level', label: ['Reclaim Level (29727.25)', 'ریکلیم لیول (29727.25)'], price: 29727.25, style: 'dashed' },
      ],
      targets: [
        {
          id: 'nq-sweep-108',
          tool: 'point',
          label: ['Sweep Low (29653.75)', 'سویپ لو (29653.75)'],
          time: REAL_NQ_MORNING[108].time,
          barTolerance: 2,
          price: 29653.75,
          priceTolerance: 4.5,
        },
        {
          id: 'nq-reclaim-116',
          tool: 'point',
          label: ['Reclaim Close (29736.00)', 'ریکلیم کلوز (29736.00)'],
          time: REAL_NQ_MORNING[116].time,
          barTolerance: 2,
          price: 29736.0,
          priceTolerance: 4.5,
        },
      ],
      nearMissRules: [
        {
          id: 'bar114-wick-test',
          match: { tool: 'point', timeRange: [REAL_NQ_MORNING[113].time, REAL_NQ_MORNING[115].time] },
          feedback: [
            'The candle at 29735.00 wicked above 29727.25 but closed at 29725.25. Wait for the 29736.00 close.',
            '29735.00 والی کینڈل کی وِک 29727.25 سے اوپر گئی مگر بندش 29725.25 رہی۔ 29736.00 کا کلوز دیکھیں۔',
          ],
        },
      ],
      hint1: [
        'Mark the lowest wick at 29653.75 and the first close strictly above 29727.25 during the recovery.',
        '29653.75 کی سب سے نچلی وِک اور واپسی میں 29727.25 کے اوپر پہلا کلوز پن کریں۔',
      ],
      hint2: [
        'Pin the 29653.75 low and the 29736.00 close in the final recovery leg.',
        'آخری واپسی کی لہر میں 29653.75 لو اور 29736.00 کلوز پن کریں۔',
      ],
      spotlightRange: { startBar: 105, endBar: 117 },
      passFeedback: [
        'Verified on real NQ=F: 29653.75 marks the sweep low and 29736.00 confirms the reclaim above 29727.25.',
        'حقیقی NQ=F پر تصدیق شدہ: 29653.75 سویپ لو اور 29736.00 کلوز 29727.25 سے اوپر ریکلیم کی تصدیق کرتے ہیں۔',
      ],
      wrongFeedback: [
        'Pin both the 29653.75 sweep low and the 29736.00 close above 29727.25.',
        '29653.75 سویپ لو اور 29727.25 کے اوپر 29736.00 کلوز دونوں پن کریں۔',
      ],
      solutionSummary: ['Real NQ=F sweep at 29653.75 and reclaim close at 29736.00.', '29653.75 پر سویپ لو اور 29736.00 پر ریکلیم کلوز۔'],
    },
  ];

  return {
    slug: 'mss-vs-cisd',
    title: ['Liquidity Sweep + MSS / CISD', 'لیکویڈیٹی سویپ + MSS اور CISD'],
    subtitle: [
      'Verify a liquidity sweep before marking a Market Structure Shift (MSS) or Change in State of Delivery (CISD).',
      'مارکیٹ اسٹرکچر شفٹ (MSS) یا CISD نشان زد کرنے سے پہلے لیکویڈیٹی سویپ کی تصدیق کریں۔',
    ],
    chapterSlug: 'market-structure-shift-mss-verified-directional-shift',
    chapterTitle: ['Market Structure Shift (MSS): Verified Directional Shift', 'مارکیٹ اسٹرکچر شفٹ (MSS): تصدیق شدہ سمتی تبدیلی'],
    estimatedMinutes: 7,
    boards,
  };
}

// ============================================================
// 4. FVG & 50% CE (NQ M5, 100 bars/board)
// ============================================================
function buildFvgPack(): ChartDrillPack {
  const tick = 0.25;
  const dec = 2;

  // Board 1: Clean Bullish FVG Box (bars 58..60: bar[58].high=20410.00, bar[60].low=20426.00)
  const b1 = generatePath(
    T_NQ,
    300,
    tick,
    dec,
    401,
    [
      { count: 32, startPrice: 20398.0, endPrice: 20406.0, vol: 3.5 },
      { count: 26, startPrice: 20406.0, endPrice: 20407.0, vol: 3.2 },
      { count: 3, startPrice: 20407.0, endPrice: 20438.0, vol: 4.0 },
      { count: 39, startPrice: 20438.0, endPrice: 20456.0, vol: 4.0 },
    ],
    20390.0,
    20468.0,
  );
  patchBar(b1, 58, { open: 20404.0, high: 20410.0, low: 20402.0, close: 20408.5 }, tick, dec);
  patchBar(b1, 59, { open: 20408.5, high: 20440.0, low: 20407.0, close: 20436.0 }, tick, dec);
  patchBar(b1, 60, { open: 20436.0, high: 20444.0, low: 20426.0, close: 20441.5 }, tick, dec);

  // Board 2: Nuance — Bearish FVG 50% CE Ray (bar 56 low = 20484.00, bar 58 high = 20464.00 -> CE = 20474.00)
  const b2 = generatePath(
    T_NQ + 86400,
    300,
    tick,
    dec,
    402,
    [
      { count: 36, startPrice: 20496.0, endPrice: 20488.0, vol: 3.5 },
      { count: 20, startPrice: 20488.0, endPrice: 20485.0, vol: 3.0 },
      { count: 3, startPrice: 20485.0, endPrice: 20450.0, vol: 4.0 },
      { count: 12, startPrice: 20450.0, endPrice: 20474.0, vol: 3.5 },
      { count: 29, startPrice: 20474.0, endPrice: 20432.0, vol: 4.0 },
    ],
    20420.0,
    20508.0,
  );
  patchBar(b2, 56, { open: 20488.0, high: 20490.0, low: 20484.0, close: 20485.5 }, tick, dec);
  patchBar(b2, 57, { open: 20485.5, high: 20486.5, low: 20448.0, close: 20452.0 }, tick, dec);
  patchBar(b2, 58, { open: 20452.0, high: 20464.0, low: 20445.0, close: 20448.0 }, tick, dec);
  patchBar(b2, 66, { open: 20467.0, high: 20474.5, low: 20465.0, close: 20466.0 }, tick, dec);

  // Board 3: Trap — Large displacement body at bar 60, but bar 59 high (20423.50) overlaps bar 61 low (20421.00)
  const b3 = generatePath(
    T_NQ + 172800,
    300,
    tick,
    dec,
    403,
    [
      { count: 36, startPrice: 20396.0, endPrice: 20408.0, vol: 3.5 },
      { count: 23, startPrice: 20408.0, endPrice: 20413.0, vol: 3.0 },
      { count: 3, startPrice: 20413.0, endPrice: 20436.0, vol: 3.5 },
      { count: 38, startPrice: 20436.0, endPrice: 20454.0, vol: 3.5 },
    ],
    20390.0,
    20464.0,
  );
  patchBar(b3, 59, { open: 20411.5, high: 20423.5, low: 20409.5, close: 20413.5 }, tick, dec);
  patchBar(b3, 60, { open: 20413.5, high: 20438.0, low: 20412.0, close: 20435.5 }, tick, dec);
  patchBar(b3, 61, { open: 20435.5, high: 20440.5, low: 20421.0, close: 20437.0 }, tick, dec);

  // Board 4: Selection — First FVG (bars 34..36, 20404..20414) mitigated at bar 44; Second FVG (bars 64..66, 20428..20444) unmitigated
  const b4 = generatePath(
    T_NQ + 259200,
    300,
    tick,
    dec,
    404,
    [
      { count: 34, startPrice: 20394.0, endPrice: 20402.0, vol: 3.0 },
      { count: 4, startPrice: 20402.0, endPrice: 20422.0, vol: 3.5 },
      { count: 10, startPrice: 20422.0, endPrice: 20402.0, vol: 3.5 },
      { count: 16, startPrice: 20402.0, endPrice: 20426.0, vol: 3.2 },
      { count: 3, startPrice: 20426.0, endPrice: 20456.0, vol: 4.0 },
      { count: 33, startPrice: 20456.0, endPrice: 20472.0, vol: 3.8 },
    ],
    20390.0,
    20484.0,
  );
  patchBar(b4, 34, { open: 20399.0, high: 20404.0, low: 20397.5, close: 20402.5 }, tick, dec);
  patchBar(b4, 35, { open: 20402.5, high: 20422.0, low: 20401.0, close: 20420.0 }, tick, dec);
  patchBar(b4, 36, { open: 20420.0, high: 20425.0, low: 20414.0, close: 20423.0 }, tick, dec);
  patchBar(b4, 44, { open: 20409.0, high: 20411.0, low: 20402.0, close: 20406.0 }, tick, dec);
  patchBar(b4, 64, { open: 20423.0, high: 20428.0, low: 20421.5, close: 20426.5 }, tick, dec);
  patchBar(b4, 65, { open: 20426.5, high: 20458.0, low: 20425.0, close: 20454.5 }, tick, dec);
  patchBar(b4, 66, { open: 20454.5, high: 20462.0, low: 20444.0, close: 20459.0 }, tick, dec);
  clampBarsEnvelope(b4, 67, 99, 20445.0, null, tick, dec);

  const boards: DrillBoard[] = [
    {
      id: 'fvg-b1-clean',
      kind: 'clean',
      title: ['Board 1 · Clean Bullish FVG Box', 'بورڈ 1 · واضح بلش FVG باکس'],
      prompt: [
        'Use Zone Box to mark the bullish 3-candle FVG (from candle 1 high 20410.00 to candle 3 low 20426.00).',
        'زون باکس سے بلش 3-کینڈل FVG (کینڈل 1 ہائی 20410.00 سے کینڈل 3 لو 20426.00) پر باکس بنائیں۔',
      ],
      instrument: 'NQ',
      timeframe: 'M5',
      tickSize: tick,
      priceDecimals: dec,
      allowedTools: ['box'],
      allowNoSetup: false,
      bars: b1,
      targets: [
        {
          id: 'fvg-1',
          tool: 'box',
          label: ['Bullish FVG (20410–20426)', 'بلش FVG (20410–20426)'],
          startTime: b1[58].time,
          endTime: b1[60].time,
          barTolerance: 2,
          topPrice: 20426.0,
          bottomPrice: 20410.0,
          priceTolerance: 3.5,
        },
      ],
      nearMissRules: [
        {
          id: 'boxed-body-59',
          match: {
            tool: 'box',
            topPriceRange: [20434.0, 20442.0],
            bottomPriceRange: [20406.0, 20412.0],
          },
          feedback: [
            'You boxed the full middle candle instead of the untraded gap between candle 1 high (20410.00) and candle 3 low (20426.00).',
            'آپ نے کینڈل 1 ہائی (20410.00) اور کینڈل 3 لو (20426.00) کے درمیانی گیپ کے بجائے پوری درمیانی کینڈل باکس کر دی۔',
          ],
        },
      ],
      hint1: [
        'Find the strong NY expansion candle and box strictly between the left candle\'s high wick and the right candle\'s low wick.',
        'مضبوط توسیعی کینڈل ڈھونڈیں اور بائیں کینڈل کی ہائی وِک اور دائیں کینڈل کی لو وِک کے درمیان باکس بنائیں۔',
      ],
      hint2: [
        'Anchor corners at 20410.00 and 20426.00 across the highlighted 3-candle impulse.',
        'نمایاں کردہ 3-کینڈل امپلس میں 20410.00 اور 20426.00 پر باکس کے کونے رکھیں۔',
      ],
      spotlightRange: { startBar: 54, endBar: 64 },
      passFeedback: [
        'Verified: 20410.00 to 20426.00 defines the 16-point FVG with a 50% CE midpoint at 20418.00.',
        'تصدیق شدہ: 20410.00 سے 20426.00 تک 16 پوائنٹ کا FVG ہے جس کا 50% CE وسط 20418.00 ہے۔',
      ],
      wrongFeedback: [
        'Box the gap between candle 1\'s high wick (20410.00) and candle 3\'s low wick (20426.00).',
        'کینڈل 1 کی ہائی وِک (20410.00) اور کینڈل 3 کی لو وِک (20426.00) کے درمیان گیپ باکس کریں۔',
      ],
      solutionSummary: ['Bullish FVG spans 20410.00–20426.00.', 'بلش FVG کی حدود 20410.00 سے 20426.00 تک ہیں۔'],
    },
    {
      id: 'fvg-b2-nuance',
      kind: 'nuance',
      title: ['Board 2 · Bearish FVG 50% CE Ray', 'بورڈ 2 · بیرش FVG کا 50% CE رے'],
      prompt: [
        'Compute the 50% CE midpoint of the bearish FVG (20484.00 top to 20464.00 bottom) and place a Horizontal Ray at that price.',
        'بیرش FVG (اوپر 20484.00 سے نیچے 20464.00) کا 50% CE وسط نکالیں اور اس قیمت پر افقی رے لگائیں۔',
      ],
      instrument: 'NQ',
      timeframe: 'M5',
      tickSize: tick,
      priceDecimals: dec,
      allowedTools: ['ray'],
      allowNoSetup: false,
      bars: b2,
      contextOverlays: [
        { kind: 'level', label: ['FVG Top (20484.00)', 'اوپری حد (20484.00)'], price: 20484.00, style: 'dashed' },
        { kind: 'level', label: ['FVG Bottom (20464.00)', 'نچلی حد (20464.00)'], price: 20464.00, style: 'dashed' },
      ],
      targets: [
        {
          id: 'ce-ray',
          tool: 'ray',
          label: ['50% CE (20474.00)', '50% CE (20474.00)'],
          startTime: b2[57].time,
          barTolerance: 14,
          price: 20474.0,
          priceTolerance: 1.75,
        },
      ],
      nearMissRules: [
        {
          id: 'edge-instead-ce',
          match: { tool: 'ray', priceRange: [20462.5, 20465.5] },
          feedback: [
            '20464.00 is the lower boundary of the FVG. Place the Ray at the 50% midpoint (20474.00).',
            '20464.00 اس FVG کی نچلی حد ہے۔ رے کو 50% وسط (20474.00) پر لگائیں۔',
          ],
        },
      ],
      hint1: [
        'CE equals (20484.00 + 20464.00) / 2.',
        'CE کی قیمت (20484.00 + 20464.00) / 2 ہے۔',
      ],
      hint2: [
        'Place the Ray at 20474.00; notice how the retracement rejects near 20474.50.',
        '20474.00 پر رے لگائیں؛ دیکھیں پل بیک 20474.50 کے قریب سے مسترد ہوا۔',
      ],
      spotlightRange: { startBar: 54, endBar: 70 },
      passFeedback: [
        'Verified: 20474.00 is the exact 50% Consequent Encroachment midpoint of the bearish FVG.',
        'تصدیق شدہ: 20474.00 بیرش FVG کا عین 50% CE وسط ہے۔',
      ],
      wrongFeedback: [
        'Place the Horizontal Ray halfway between 20464.00 and 20484.00.',
        '20464.00 اور 20484.00 کے عین وسط میں افقی رے لگائیں۔',
      ],
      solutionSummary: ['50% CE midpoint at 20474.00.', '20474.00 پر 50% CE وسط۔'],
    },
    {
      id: 'fvg-b3-trap',
      kind: 'trap',
      title: ['Board 3 · Overlapping Wicks Trap (No FVG)', 'بورڈ 3 · اوورلیپنگ وِکس جال (FVG نہیں)'],
      prompt: [
        'Inspect the large displacement candle in the highlighted NY window. Box a 3-candle FVG if valid, or choose No Valid Setup.',
        'نمایاں نیویارک ونڈو میں بڑی کینڈل دیکھیں۔ اگر درست 3-کینڈل FVG ہے تو باکس بنائیں، ورنہ کوئی موزوں سیٹ اپ نہیں چنیں۔',
      ],
      instrument: 'NQ',
      timeframe: 'M5',
      tickSize: tick,
      priceDecimals: dec,
      allowedTools: ['box'],
      allowNoSetup: true,
      bars: b3,
      contextOverlays: [
        {
          kind: 'session',
          label: ['Inspection Window', 'معائنہ ونڈو'],
          startTime: b3[58].time,
          endTime: b3[62].time,
          tone: 'ny',
        },
      ],
      targets: [],
      nearMissRules: [
        {
          id: 'overlap-box-60',
          match: {
            tool: 'box',
            startTimeRange: [b3[58].time, b3[60].time],
            endTimeRange: [b3[60].time, b3[62].time],
          },
          feedback: [
            'Check candle 1 high wick (20423.50) vs candle 3 low wick (20421.00). Those wicks overlap by 2.50 points, leaving zero FVG.',
            'کینڈل 1 کی ہائی وِک (20423.50) اور کینڈل 3 کی لو وِک (20421.00) آپس میں 2.50 پوائنٹ ٹکراتی ہیں، اس لیے کوئی FVG نہیں۔',
          ],
        },
      ],
      hint1: [
        'Do not rely only on the large green body — compare candle 1\'s upper wick to candle 3\'s lower wick.',
        'صرف بڑی سبز باڈی پر نہ جائیں — کینڈل 1 کی اوپری وِک اور کینڈل 3 کی نچلی وِک کا موازنہ کریں۔',
      ],
      hint2: [
        'Candle 1 high (20423.50) > candle 3 low (20421.00), so the wicks overlap. Choose No Valid Setup.',
        'کینڈل 1 کا ہائی (20423.50) کینڈل 3 کے لو (20421.00) سے اوپر ہے۔ کوئی موزوں سیٹ اپ نہیں چنیں۔',
      ],
      spotlightRange: { startBar: 56, endBar: 64 },
      passFeedback: [
        'Correct: overlapping wicks between candle 1 (20423.50) and candle 3 (20421.00) leave no Fair Value Gap.',
        'درست: کینڈل 1 (20423.50) اور کینڈل 3 (20421.00) کی وِکس آپس میں ملنے سے کوئی FVG نہیں بچتا۔',
      ],
      wrongFeedback: [
        'A bullish FVG requires candle 3\'s low wick to stay strictly above candle 1\'s high wick.',
        'بلش FVG کے لیے کینڈل 3 کی لو وِک کا کینڈل 1 کی ہائی وِک سے اوپر رہنا ضروری ہے۔',
      ],
      solutionSummary: ['No valid FVG: wicks overlap (20423.50 > 20421.00).', 'کوئی درست FVG نہیں: وِکس اوورلیپ ہیں (20423.50 > 20421.00)۔'],
    },
    {
      id: 'fvg-b4-selection',
      kind: 'selection',
      title: ['Board 4 · Fresh Unmitigated FVG Selection', 'بورڈ 4 · تازہ غیر مِٹیگیٹڈ FVG کا انتخاب'],
      prompt: [
        'The early FVG (20404–20414) was completely filled; box the remaining unmitigated bullish FVG (20428.00–20444.00).',
        'ابتدائی FVG (20404–20414) مکمل پُر ہو چکا ہے؛ باقی بچنے والا غیر مِٹیگیٹڈ بلش FVG (20428.00–20444.00) باکس کریں۔',
      ],
      instrument: 'NQ',
      timeframe: 'M5',
      tickSize: tick,
      priceDecimals: dec,
      allowedTools: ['box'],
      allowNoSetup: false,
      bars: b4,
      targets: [
        {
          id: 'fresh-fvg',
          tool: 'box',
          label: ['Unmitigated FVG (20428–20444)', 'غیر مِٹیگیٹڈ FVG (20428–20444)'],
          startTime: b4[64].time,
          endTime: b4[66].time,
          barTolerance: 2,
          topPrice: 20444.0,
          bottomPrice: 20428.0,
          priceTolerance: 3.5,
        },
      ],
      nearMissRules: [
        {
          id: 'mitigated-early-fvg',
          match: {
            tool: 'box',
            startTimeRange: [b4[32].time, b4[36].time],
            endTimeRange: [b4[34].time, b4[38].time],
          },
          feedback: [
            'That earlier FVG (20404–20414) was completely mitigated when price dipped to 20402.00. Box the fresh gap higher up.',
            'پہلا FVG (20404–20414) قیمت کے 20402.00 تک آنے سے مکمل پُر ہو چکا ہے۔ اوپر والا تازہ گیپ باکس کریں۔',
          ],
        },
      ],
      hint1: [
        'Scan right past the early pullback that filled 20404–20414 to find the open imbalance on the second rally.',
        '20404–20414 کو پُر کرنے والے پل بیک سے آگے دوسری تیزی میں کھلا گیپ تلاش کریں۔',
      ],
      hint2: [
        'Box the unmitigated FVG from 20428.00 to 20444.00 in the highlighted impulse.',
        'نمایاں کردہ امپلس میں 20428.00 سے 20444.00 تک غیر مِٹیگیٹڈ FVG باکس کریں۔',
      ],
      spotlightRange: { startBar: 60, endBar: 70 },
      passFeedback: [
        'Verified: 20428.00–20444.00 remains completely unmitigated after the first gap was filled.',
        'تصدیق شدہ: پہلا گیپ پُر ہونے کے بعد 20428.00–20444.00 کا FVG غیر مِٹیگیٹڈ ہے۔',
      ],
      wrongFeedback: [
        'Distinguish the filled earlier gap from the fresh unmitigated FVG between 20428.00 and 20444.00.',
        'پُر ہو چکے ابتدائی گیپ اور 20428.00 سے 20444.00 کے درمیان تازہ FVG میں فرق کریں۔',
      ],
      solutionSummary: ['Unmitigated FVG spans 20428.00–20444.00.', 'غیر مِٹیگیٹڈ FVG کی حدود 20428.00 سے 20444.00 تک ہیں۔'],
    },
    {
      id: 'fvg-b5-nq-rth-bull',
      kind: 'historical',
      dataSource: 'historical-nq',
      title: ['Board 5 · Real NQ=F 26.5pt Bullish FVG', 'بورڈ 5 · حقیقی NQ=F 26.5 پوائنٹ بلش FVG'],
      prompt: [
        'On this real Nasdaq-100 (NQ=F) chart, use Zone Box to mark the 26.50-point bullish FVG (29584.25 bottom to 29610.75 top).',
        'اس حقیقی Nasdaq-100 (NQ=F) چارٹ پر زون باکس سے 26.50 پوائنٹ کا بلش FVG (نیچے 29584.25 سے اوپر 29610.75) باکس کریں۔',
      ],
      instrument: 'NQ=F',
      timeframe: 'M1',
      tickSize: 0.25,
      priceDecimals: 2,
      allowedTools: ['box'],
      allowNoSetup: false,
      bars: REAL_NQ_RTH,
      targets: [
        {
          id: 'nq-bull-fvg',
          tool: 'box',
          label: ['NQ=F Bullish FVG (29584.25–29610.75)', 'NQ=F بلش FVG (29584.25–29610.75)'],
          startTime: REAL_NQ_RTH[32].time,
          endTime: REAL_NQ_RTH[34].time,
          barTolerance: 2,
          topPrice: 29610.75,
          bottomPrice: 29584.25,
          priceTolerance: 5.0,
        },
      ],
      hint1: [
        'Look at the strong expansion leg above 29580.00 and box the gap between candle 1 high (29584.25) and candle 3 low (29610.75).',
        '29580.00 سے اوپر مضبوط تیزی میں کینڈل 1 ہائی (29584.25) اور کینڈل 3 لو (29610.75) کے درمیان گیپ باکس کریں۔',
      ],
      hint2: [
        'Box the highlighted 3-candle impulse spanning 29584.25 to 29610.75.',
        'نمایاں کردہ 3-کینڈل امپلس میں 29584.25 سے 29610.75 تک باکس بنائیں۔',
      ],
      spotlightRange: { startBar: 30, endBar: 37 },
      passFeedback: [
        'Verified on real NQ=F: 29584.25–29610.75 is the 26.50-point bullish FVG (50% CE = 29597.50).',
        'حقیقی NQ=F پر تصدیق شدہ: 29584.25–29610.75 پر 26.50 پوائنٹ کا بلش FVG ہے (50% CE = 29597.50)۔',
      ],
      wrongFeedback: [
        'Use Zone Box from 29584.25 to 29610.75 across the bullish expansion.',
        'بلش تیزی میں 29584.25 سے 29610.75 تک زون باکس بنائیں۔',
      ],
      solutionSummary: ['Real NQ=F bullish FVG: 29584.25–29610.75.', 'حقیقی NQ=F بلش FVG: 29584.25–29610.75۔'],
    },
    {
      id: 'fvg-b6-nq-rth-ce',
      kind: 'historical',
      dataSource: 'historical-nq',
      title: ['Board 6 · Real NQ=F 29pt Bearish FVG CE', 'بورڈ 6 · حقیقی NQ=F 29 پوائنٹ بیرش FVG کا CE'],
      prompt: [
        'On this real NQ=F selloff, place a Horizontal Ray at the 50% CE midpoint (29481.25) of the 29-point bearish FVG (29495.75 top to 29466.75 bottom).',
        'اس حقیقی NQ=F گراوٹ میں 29 پوائنٹ بیرش FVG (اوپر 29495.75 سے نیچے 29466.75) کے 50% CE وسط (29481.25) پر افقی رے لگائیں۔',
      ],
      instrument: 'NQ=F',
      timeframe: 'M1',
      tickSize: 0.25,
      priceDecimals: 2,
      allowedTools: ['ray'],
      allowNoSetup: false,
      bars: REAL_NQ_RTH,
      contextOverlays: [
        { kind: 'level', label: ['Bearish FVG Top (29495.75)', 'بیرش FVG اوپری حد (29495.75)'], price: 29495.75, style: 'dashed' },
        { kind: 'level', label: ['Bearish FVG Bottom (29466.75)', 'بیرش FVG نچلی حد (29466.75)'], price: 29466.75, style: 'dashed' },
      ],
      targets: [
        {
          id: 'nq-bear-ce',
          tool: 'ray',
          label: ['NQ=F 50% CE (29481.25)', 'NQ=F 50% CE (29481.25)'],
          startTime: REAL_NQ_RTH[15].time,
          barTolerance: 14,
          price: 29481.25,
          priceTolerance: 4.0,
        },
      ],
      hint1: [
        'Average the two dashed FVG boundaries: (29495.75 + 29466.75) / 2 = 29481.25.',
        'دونوں ڈیشڈ FVG حدود کا اوسط نکالیں: (29495.75 + 29466.75) / 2 = 29481.25۔',
      ],
      hint2: [
        'Place the Horizontal Ray at 29481.25 right in the middle of the 29-point bearish gap.',
        '29 پوائنٹ بیرش گیپ کے عین وسط 29481.25 پر افقی رے لگائیں۔',
      ],
      spotlightRange: { startBar: 12, endBar: 25 },
      passFeedback: [
        'Verified on real NQ=F: 29481.25 is the 50% CE midpoint of the 29-point bearish FVG.',
        'حقیقی NQ=F پر تصدیق شدہ: 29481.25 اس 29 پوائنٹ بیرش FVG کا 50% CE وسط ہے۔',
      ],
      wrongFeedback: [
        'Place the Horizontal Ray halfway between 29466.75 and 29495.75.',
        '29466.75 اور 29495.75 کے عین وسط میں افقی رے لگائیں۔',
      ],
      solutionSummary: ['Real NQ=F bearish FVG 50% CE at 29481.25.', '29481.25 پر حقیقی NQ=F بیرش FVG کا 50% CE۔'],
    },
  ];

  return {
    slug: 'fvg-ce',
    title: ['3-Candle FVG & 50% CE Midpoint', '3-کینڈل FVG اور 50% وسط (CE)'],
    subtitle: [
      'Box 3-candle FVG boundaries, place 50% CE rays, and reject overlapping wicks on NQ M5 charts.',
      'NQ M5 چارٹس پر 3-کینڈل FVG باکس کریں، 50% CE رے لگائیں اور اوورلیپنگ وِکس مسترد کریں۔',
    ],
    chapterSlug: 'fair-value-gaps-fvg-and-consequent-encroachment',
    chapterTitle: ['Fair Value Gaps (FVG) & Consequent Encroachment', 'فیئر ویلیو گیپ (FVG) اور 50% کونسیکوینٹ انکروچمنٹ'],
    estimatedMinutes: 7,
    boards,
  };
}

function validateAndWrite(pack: ChartDrillPack) {
  for (const board of pack.boards) {
    const minBars = board.dataSource === 'historical-nq' ? 50 : 80;
    const maxBars = board.dataSource === 'historical-nq' ? 125 : 120;
    assert.ok(
      board.bars.length >= minBars && board.bars.length <= maxBars,
      `${board.id}: expected ${minBars}..${maxBars} bars, got ${board.bars.length}`,
    );
    for (let i = 0; i < board.bars.length; i++) {
      const b = board.bars[i];
      assert.ok(b.low <= Math.min(b.open, b.close), `${board.id}[${i}] low invalid`);
      assert.ok(b.high >= Math.max(b.open, b.close), `${board.id}[${i}] high invalid`);
      if (i > 0) {
        assert.ok(b.time > board.bars[i - 1].time, `${board.id}[${i}] non-increasing time`);
      }
    }

    // Verify exact targets pass gradeDrillBoard
    if (board.targets.length === 0) {
      assert.equal(board.allowNoSetup, true, `${board.id}: 0 targets must allowNoSetup`);
      const passRes = gradeDrillBoard(board, [], true);
      assert.equal(passRes.tier, 'pass', `${board.id}: No Setup must pass`);
    } else {
      const exactMarks: UserMark[] = board.targets.map((t, idx) => {
        if (t.tool === 'point') {
          return { id: `m-${idx}`, tool: 'point', time: t.time!, price: t.price! };
        }
        if (t.tool === 'ray') {
          return {
            id: `m-${idx}`,
            tool: 'ray',
            startTime: t.startTime ?? board.bars[0].time,
            price: t.price!,
          };
        }
        return {
          id: `m-${idx}`,
          tool: 'box',
          startTime: t.startTime!,
          endTime: t.endTime!,
          topPrice: t.topPrice!,
          bottomPrice: t.bottomPrice!,
        };
      });
      const passRes = gradeDrillBoard(board, exactMarks, false);
      assert.equal(passRes.tier, 'pass', `${board.id}: exact targets failed: ${passRes.detail[0]}`);

      // Verify FVG boxes extended 20 bars rightward and off by 2.0 pts still pass
      if (board.targets.length === 1 && board.targets[0].tool === 'box') {
        const t = board.targets[0];
        const endIdx = Math.min(board.bars.length - 1, board.bars.findIndex((b) => b.time >= t.endTime!) + 20);
        const extendedBox: UserMark = {
          id: 'ext-box',
          tool: 'box',
          startTime: t.startTime!,
          endTime: board.bars[endIdx].time,
          topPrice: t.topPrice! - 2.0,
          bottomPrice: t.bottomPrice! + 2.0,
        };
        const extRes = gradeDrillBoard(board, [extendedBox], false);
        assert.equal(extRes.tier, 'pass', `${board.id}: extended FVG box failed: ${extRes.detail[0]}`);
      }
    }
  }

  const outFile = path.join(OUT_DIR, `${pack.slug}.json`);
  fs.writeFileSync(outFile, JSON.stringify(pack));
  console.log(`Generated ${outFile} (${pack.boards.map((b) => b.bars.length).join('/')} bars)`);
}

for (const pack of [buildSwingPack(), buildBosPack(), buildMssPack(), buildFvgPack()]) {
  validateAndWrite(pack);
}
