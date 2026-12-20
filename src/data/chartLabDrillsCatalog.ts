import type { Pair } from './bilingual';

export interface ChartLabDrillCatalogEntry {
  slug: string;
  track: 1 | 2 | 3 | 4;
  tf: '1m' | '5m' | '15m' | '1h';
  toolTag: Pair;
  title: Pair;
  summary: Pair;
  chapterSlug: string;
  chapterTitle: Pair;
}

export interface ChartLabTrackGroup {
  track: 1 | 2 | 3 | 4;
  label: Pair;
  subtitle: Pair;
}

export const CHART_LAB_TRACKS: readonly ChartLabTrackGroup[] = [
  {
    track: 1,
    label: ['Track 1 · Structure & Liquidity', 'ٹریک 1 · ساخت اور لیکویڈیٹی'],
    subtitle: [
      'Swings, BOS, MSS/CHoCH, CISD, equal highs/lows, and sweep-vs-breakout.',
      'سوئنگز، BOS، MSS/CHoCH، CISD، برابر ہائی/لو اور سویپ بمقابلہ بریک آؤٹ۔',
    ],
  },
  {
    track: 2,
    label: ['Track 2 · Imbalances & PD Arrays', 'ٹریک 2 · امبیلنس اور PD ایریز'],
    subtitle: [
      'Bullish/bearish FVGs, IFVGs, order blocks, breakers, mitigation, and opening gaps.',
      'بُلش/بیئرش FVG، IFVG، آرڈر بلاکس، بریکر، میٹیگیشن اور اوپننگ گیپس۔',
    ],
  },
  {
    track: 3,
    label: ['Track 3 · Time & Dealing Ranges', 'ٹریک 3 · وقت اور ڈیلنگ رینجز'],
    subtitle: [
      'Premium/discount equilibrium, OTE 62–79%, Asia range, 09:30 OR, and PO3 AMD.',
      'پریمیم/ڈسکاؤنٹ توازن، OTE 62–79%، ایشیا رینج، 09:30 OR اور PO3 AMD۔',
    ],
  },
  {
    track: 4,
    label: ['Track 4 · Entry Models & Traps', 'ٹریک 4 · انٹری ماڈلز اور ٹریپس'],
    subtitle: [
      '2022 Model, AM Silver Bullet, ICT Unicorn, Judas Swing, MMXM SMR, and No-Trade Traps.',
      '2022 ماڈل، AM سلور بُلٹ، ICT یونیکورن، جوڈاس سوئنگ، MMXM SMR اور نو ٹریڈ ٹریپ۔',
    ],
  },
];

export const CHART_LAB_DRILL_CATALOG: readonly ChartLabDrillCatalogEntry[] = [
  // Track 1: Structure & Liquidity (6)
  {
    slug: 'swing-high-low',
    track: 1,
    tf: '15m',
    toolTag: ['Horizontal Ray / H-Line', 'افقی رے / لکیر'],
    title: ['Swing High / Low (15m)', 'سوئنگ ہائی / لو (15m)'],
    summary: [
      'Pin 3-bar fractal swing highs and lows using wick extremes (rightmost on flat plateaus) on 15m NQ=F.',
      '15m NQ=F پر وِک کی انتہائی حدوں سے 3-بار فریکٹل سوئنگ ہائی اور لو نشان زد کریں۔',
    ],
    chapterSlug: 'what-is-a-swing-the-atom-of-structure',
    chapterTitle: ['What Is a Swing?', 'سوئنگ کیا ہے؟'],
  },
  {
    slug: 'bos-close',
    track: 1,
    tf: '5m',
    toolTag: ['Horizontal Ray / H-Line', 'افقی رے / لکیر'],
    title: ['Bullish / Bearish BOS (5m)', 'بُلش / بیئرش BOS (5m)'],
    summary: [
      'Mark with-trend structural breaks confirmed by a full candle body close beyond a prior unbroken swing.',
      'پچھلے غیر ٹوٹے سوئنگ سے باہر کینڈل باڈی بندش کے ساتھ ہم سمت ساختی بریک نشان زد کریں۔',
    ],
    chapterSlug: 'break-of-structure-bos-trend-continuation',
    chapterTitle: ['Break of Structure (BOS)', 'بریک آف اسٹرکچر (BOS)'],
  },
  {
    slug: 'mss-choch',
    track: 1,
    tf: '5m',
    toolTag: ['Horizontal Ray / H-Line', 'افقی رے / لکیر'],
    title: ['MSS / CHoCH Shift (5m)', 'MSS / CHoCH تبدیلی (5m)'],
    summary: [
      'Mark opposing 3-bar swings broken by a displacement body close (>= 1.3x ATR or immediate FVG) that flips trend.',
      'مخالف 3-بار سوئنگ کے پار ڈسپلیسمنٹ باڈی بندش (>= 1.3x ATR یا فوری FVG) سے ٹرینڈ کی تبدیلی نشان زد کریں۔',
    ],
    chapterSlug: 'market-structure-shift-mss-verified-directional-shift',
    chapterTitle: ['Market Structure Shift (MSS)', 'مارکیٹ اسٹرکچر شفٹ (MSS)'],
  },
  {
    slug: 'cisd-delivery',
    track: 1,
    tf: '5m',
    toolTag: ['Horizontal Ray / H-Line', 'افقی رے / لکیر'],
    title: ['CISD State Delivery (5m)', 'CISD اسٹیٹ ڈیلیوری (5m)'],
    summary: [
      'Mark the 1st-candle Open of an opposing delivery run (>= 2 non-doji candles or >= 50% prior body) closed through by a reversal.',
      'مخالف ڈیلیوری لڑی (>= 2 کینڈلز یا >= 50% پچھلی باڈی) کی پہلی کینڈل کے اوپن پر باڈی کلوز سے CISD نشان زد کریں۔',
    ],
    chapterSlug: 'change-of-character-choch-the-first-warning',
    chapterTitle: ['CHoCH & CISD Delivery', 'CHoCH اور CISD ڈیلیوری'],
  },
  {
    slug: 'eqh-eql',
    track: 1,
    tf: '15m',
    toolTag: ['Trend Line', 'ٹرینڈ لائن'],
    title: ['Equal Highs / Lows (15m)', 'برابر ہائی / لو (15m)'],
    summary: [
      'Connect unobstructed EQH/EQL 3-bar swings separated by 2–60 bars within <= 0.15x ATR(14) on 15m.',
      '15m پر 2–60 کینڈلز کے فاصلے اور <= 0.15x ATR(14) حد میں غیر رکاوٹ برابر ہائی/لو جوڑیں۔',
    ],
    chapterSlug: 'equal-highs-equal-lows',
    chapterTitle: ['Equal Highs & Equal Lows', 'برابر ہائی اور برابر لو'],
  },
  {
    slug: 'sweep-vs-breakout',
    track: 1,
    tf: '5m',
    toolTag: ['Horizontal Ray / H-Line', 'افقی رے / لکیر'],
    title: ['Liquidity Sweep / Stop Raid (5m)', 'لیکویڈیٹی سویپ / اسٹاپ ریڈ (5m)'],
    summary: [
      'Mark unobstructed 3-bar swings pierced by a wick where the candle opens and closes back inside.',
      'ایسے غیر رکاوٹ 3-بار سوئنگ نشان زد کریں جنہیں وِک پار کرے مگر کینڈل اندر بند ہو۔',
    ],
    chapterSlug: 'liquidity-sweep-vs-stop-hunt',
    chapterTitle: ['Liquidity Sweep vs. Stop Hunt', 'لیکویڈیٹی سویپ بمقابلہ اسٹاپ ہنٹ'],
  },

  // Track 2: Imbalances & PD Arrays (7)
  {
    slug: 'fvg-ce',
    track: 2,
    tf: '5m',
    toolTag: ['FVG Box', 'FVG باکس'],
    title: ['Bullish FVG & 50% CE (5m)', 'بُلش FVG اور 50% CE (5m)'],
    summary: [
      'Draw bullish 3-candle Fair Value Gap boxes from C1 high to C3 low with the 50% CE midline.',
      'پہلی کینڈل ہائی سے تیسری لو تک 50% CE وسط کے ساتھ بُلش FVG باکس بنائیں۔',
    ],
    chapterSlug: 'fair-value-gaps-fvg-and-consequent-encroachment',
    chapterTitle: ['Fair Value Gaps & CE', 'فیئر ویلیو گیپس اور CE'],
  },
  {
    slug: 'bearish-fvg-ce',
    track: 2,
    tf: '5m',
    toolTag: ['FVG Box', 'FVG باکس'],
    title: ['Bearish FVG & 50% CE (5m)', 'بیئرش FVG اور 50% CE (5m)'],
    summary: [
      'Box bearish 3-candle SIBI gaps from C3 high to C1 low and inspect the 50% midpoint.',
      'تیسری کینڈل ہائی سے پہلی لو تک بیئرش SIBI گیپ اور 50% وسط نشان زد کریں۔',
    ],
    chapterSlug: 'fair-value-gaps-fvg-and-consequent-encroachment',
    chapterTitle: ['Fair Value Gaps & CE', 'فیئر ویلیو گیپس اور CE'],
  },
  {
    slug: 'ifvg-reversal',
    track: 2,
    tf: '5m',
    toolTag: ['FVG Box', 'FVG باکس'],
    title: ['Inversion FVG (IFVG) (5m)', 'انورژن FVG (IFVG) (5m)'],
    summary: [
      'Identify Fair Value Gaps breached by a full body close that invert from support to resistance.',
      'باڈی بندش سے ٹوٹ کر کردار بدلنے والے انورژن FVG زونز نشان زد کریں۔',
    ],
    chapterSlug: 'inverse-fair-value-gaps-ifvg-role-reversal-imbalances',
    chapterTitle: ['Inverse Fair Value Gaps (IFVG)', 'انورس فیئر ویلیو گیپس (IFVG)'],
  },
  {
    slug: 'order-block',
    track: 2,
    tf: '15m',
    toolTag: ['Rectangle', 'مستطیل'],
    title: ['Order Block (15m)', 'آرڈر بلاک (15m)'],
    summary: [
      'Mark the final opposing candle before impulsive displacement creates an FVG or BOS.',
      'ڈسپلیسمنٹ اور FVG یا BOS سے پہلے آخری مخالف کینڈل کا آرڈر بلاک بنائیں۔',
    ],
    chapterSlug: 'order-blocks-ob-and-mitigation',
    chapterTitle: ['Order Blocks & Mitigation', 'آرڈر بلاکس اور میٹیگیشن'],
  },
  {
    slug: 'breaker-block',
    track: 2,
    tf: '5m',
    toolTag: ['Rectangle', 'مستطیل'],
    title: ['Breaker Block (5m)', 'بریکر بلاک (5m)'],
    summary: [
      'Box failed order blocks after a liquidity sweep and opposing displacement break through them.',
      'لیکویڈیٹی سویپ کے بعد ٹوٹنے والے ناکام آرڈر بلاک کو بریکر کے طور پر نشان زد کریں۔',
    ],
    chapterSlug: 'breaker-blocks-trading-failed-order-blocks',
    chapterTitle: ['Breaker Blocks', 'بریکر بلاکس'],
  },
  {
    slug: 'mitigation-block',
    track: 2,
    tf: '5m',
    toolTag: ['Rectangle', 'مستطیل'],
    title: ['Mitigation Block (5m)', 'میٹیگیشن بلاک (5m)'],
    summary: [
      'Mark failed swing order blocks where structure breaks without a prior sweep of the extreme.',
      'بغیر سویپ کے ساخت ٹوٹنے پر بننے والے میٹیگیشن بلاکس نشان زد کریں۔',
    ],
    chapterSlug: 'mitigation-and-rejection-blocks',
    chapterTitle: ['Mitigation & Rejection Blocks', 'میٹیگیشن اور ریجیکشن بلاکس'],
  },
  {
    slug: 'opening-gap',
    track: 2,
    tf: '15m',
    toolTag: ['Rectangle', 'مستطیل'],
    title: ['NWOG / NDOG Opening Gap (15m)', 'NWOG / NDOG اوپننگ گیپ (15m)'],
    summary: [
      'Draw New Day and New Week Opening Gap zones between prior settlement and reopen prices.',
      'پچھلی بندش اور نئے اوپن کے درمیان NDOG اور NWOG گیپ زونز بنائیں۔',
    ],
    chapterSlug: 'opening-gap-matrices-ndog-nwog-csod',
    chapterTitle: ['Opening Gap Matrices', 'اوپننگ گیپ میٹرکس'],
  },

  // Track 3: Time & Dealing Ranges (5)
  {
    slug: 'pd-array-matrix',
    track: 3,
    tf: '1h',
    toolTag: ['Fib 0.50', 'فبوناکی 0.50'],
    title: ['Premium vs. Discount 0.50 (1h)', 'پریمیم بمقابلہ ڈسکاؤنٹ 0.50 (1h)'],
    summary: [
      'Anchor a 1H dealing range from swing extreme to extreme to separate Premium and Discount.',
      '1H ڈیلنگ رینج کے سوئنگز سے پریمیم اور ڈسکاؤنٹ کے 0.50 توازن کی پیمائش کریں۔',
    ],
    chapterSlug: 'ict-pd-array-selection-price-delivery-continuum',
    chapterTitle: ['PD Array Selection', 'PD ایرے کا انتخاب'],
  },
  {
    slug: 'ote-retracement',
    track: 3,
    tf: '15m',
    toolTag: ['Fib OTE', 'فبوناکی OTE'],
    title: ['Optimal Trade Entry 0.62–0.79 (15m)', 'آپٹیمل ٹریڈ انٹری 0.62–0.79 (15m)'],
    summary: [
      'Anchor Fibonacci retracements on displacement legs to isolate the 0.62–0.79 OTE pocket.',
      'ڈسپلیسمنٹ لہر پر 0.62–0.79 OTE زون نکالنے کے لیے فبوناکی اینکر لگائیں۔',
    ],
    chapterSlug: 'optimal-trade-entry-ote',
    chapterTitle: ['Optimal Trade Entry (OTE)', 'آپٹیمل ٹریڈ انٹری (OTE)'],
  },
  {
    slug: 'asia-range',
    track: 3,
    tf: '15m',
    toolTag: ['Rectangle', 'مستطیل'],
    title: ['Asia Range 20:00–00:00 ET (15m)', 'ایشیا رینج 20:00–00:00 ET (15m)'],
    summary: [
      'Box the 20:00–00:00 NY ET Asian session high/low boundaries as London liquidity targets.',
      'لندن سیشن کے حوالے کے لیے 20:00–00:00 ET ایشیا رینج ہائی/لو باکس کریں۔',
    ],
    chapterSlug: 'asian-range-london-open',
    chapterTitle: ['Asian Range & London Open', 'ایشین رینج اور لندن اوپن'],
  },
  {
    slug: 'opening-range',
    track: 3,
    tf: '5m',
    toolTag: ['Rectangle', 'مستطیل'],
    title: ['Opening Range 09:30–10:00 ET (5m)', 'اوپننگ رینج 09:30–10:00 ET (5m)'],
    summary: [
      'Mark the 09:30–10:00 NY ET equities-open range high and low for morning expansion framing.',
      'صبح کی توسیع دیکھنے کے لیے 09:30–10:00 ET اوپننگ رینج ہائی اور لو نشان زد کریں۔',
    ],
    chapterSlug: '0930-am-opening-range-theory',
    chapterTitle: ['09:30 AM Opening Range', '09:30 AM اوپننگ رینج'],
  },
  {
    slug: 'po3-amd',
    track: 3,
    tf: '15m',
    toolTag: ['Rectangle', 'مستطیل'],
    title: ['Power of 3 AMD (15m)', 'پاور آف تھری AMD (15m)'],
    summary: [
      'Box the Accumulation and Manipulation swing before NY session Distribution expansion.',
      'NY ڈسٹری بیوشن سے پہلے اکیمیولیشن اور مینیپولیشن زون نشان زد کریں۔',
    ],
    chapterSlug: 'daily-profiles-and-intraday-power-of-three-po3',
    chapterTitle: ['Daily Profiles & PO3', 'ڈیلی پروفائلز اور PO3'],
  },

  // Track 4: Entry Models & Traps (6)
  {
    slug: 'model-2022',
    track: 4,
    tf: '5m',
    toolTag: ['FVG Box', 'FVG باکس'],
    title: ['ICT 2022 Model (5m)', 'ICT 2022 ماڈل (5m)'],
    summary: [
      'Mark the entry FVG formed after a key liquidity sweep and displacement MSS.',
      'اہم لیکویڈیٹی سویپ اور ڈسپلیسمنٹ MSS کے بعد بننے والا انٹری FVG نشان زد کریں۔',
    ],
    chapterSlug: 'ict-charter-model-13-2022-youtube-model',
    chapterTitle: ['ICT 2022 Model', 'ICT 2022 ماڈل'],
  },
  {
    slug: 'am-silver-bullet',
    track: 4,
    tf: '1m',
    toolTag: ['FVG Box', 'FVG باکس'],
    title: ['AM Silver Bullet 10–11 ET (1m)', 'AM سلور بُلٹ 10–11 ET (1m)'],
    summary: [
      'Mark 1m Fair Value Gaps formed strictly inside the 10:00–11:00 NY ET Silver Bullet window.',
      'صرف 10:00–11:00 NY ET سلور بُلٹ ونڈو کے اندر بننے والا 1m FVG نشان زد کریں۔',
    ],
    chapterSlug: 'silver-bullet-model',
    chapterTitle: ['Silver Bullet Model', 'سلور بُلٹ ماڈل'],
  },
  {
    slug: 'ict-unicorn',
    track: 4,
    tf: '5m',
    toolTag: ['FVG Box', 'FVG باکس'],
    title: ['ICT Unicorn Model (5m)', 'ICT یونیکورن ماڈل (5m)'],
    summary: [
      'Pinpoint the overlap where a Breaker Block and a Fair Value Gap align in the same zone.',
      'جہاں بریکر بلاک اور FVG ایک ہی زون میں اکٹھے ہوں وہ یونیکورن اوورلیپ نشان زد کریں۔',
    ],
    chapterSlug: 'unicorn-model',
    chapterTitle: ['Unicorn Model', 'یونیکورن ماڈل'],
  },
  {
    slug: 'judas-swing',
    track: 4,
    tf: '5m',
    toolTag: ['Rectangle', 'مستطیل'],
    title: ['Judas Swing Setup (5m)', 'جوڈاس سوئنگ سیٹ اپ (5m)'],
    summary: [
      'Box the false opening move above/below Midnight Open or Asia range that reverses.',
      'مڈنائٹ اوپن یا ایشیا رینج کے پار جھوٹی حرکت اور واپسی کا زون نشان زد کریں۔',
    ],
    chapterSlug: 'judas-swing',
    chapterTitle: ['Judas Swing', 'جوڈاس سوئنگ'],
  },
  {
    slug: 'mmxm-smr',
    track: 4,
    tf: '15m',
    toolTag: ['Rectangle', 'مستطیل'],
    title: ['MMXM Smart Money Reversal (15m)', 'MMXM اسمارٹ منی ریورسل (15m)'],
    summary: [
      'Box the HTF Smart Money Reversal turn after the sell-side/buy-side accumulation curve.',
      'اکیمیولیشن کے بعد HTF اسمارٹ منی ریورسل کا موڑ نشان زد کریں۔',
    ],
    chapterSlug: 'ict-charter-models-6-and-7-universal-models',
    chapterTitle: ['Market Maker Models', 'مارکیٹ میکر ماڈلز'],
  },
  {
    slug: 'no-trade-trap',
    track: 4,
    tf: '5m',
    toolTag: ['No Trade', 'نو ٹریڈ'],
    title: ['No-Trade Trap Drill (5m)', 'نو ٹریڈ ٹریپ مشق (5m)'],
    summary: [
      'Identify choppy, unconfirmed sessions with no valid sweep + displacement and call No Trade.',
      'بغیر سویپ اور ڈسپلیسمنٹ والے الجھے سیشن پہچانیں اور نو ٹریڈ منتخب کریں۔',
    ],
    chapterSlug: 'ict-news-volatility-no-trade-framework',
    chapterTitle: ['News & No-Trade Framework', 'نیوز اور نو ٹریڈ فریم ورک'],
  },
];
