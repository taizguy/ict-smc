import type { Pair } from '../../bilingual';
import type { ChartDrillPack } from '../../../types/practiceV2';

export interface DrillPackSummary {
  slug: string;
  title: Pair;
  summary: Pair;
  chapterSlug: string;
  instrument: string;
  boardCount: number;
  estimatedMinutes: number;
  toolTag?: Pair;
  modeBadge?: Pair;
}

export const DRILL_PACK_SUMMARIES: readonly DrillPackSummary[] = [
  {
    slug: 'swing-high-low',
    title: ['3-Bar Swing Highs & Lows', '3-بار سوئنگ ہائی اور سوئنگ لو'],
    summary: [
      'Pin 3-bar swing extremes, reject descending staircases, and practice on real Nasdaq (NQ=F) charts.',
      '3-بار سوئنگ کنارے پن کریں، جال مسترد کریں اور حقیقی Nasdaq (NQ=F) چارٹس پر مشق کریں۔',
    ],
    chapterSlug: 'what-is-a-swing-the-atom-of-structure',
    instrument: 'EUR/USD · NQ=F',
    boardCount: 6,
    estimatedMinutes: 9,
    toolTag: ['Pin', 'پن'],
    modeBadge: ['4 Synthetic + 2 Real NQ=F Boards', '4 فرضی + 2 حقیقی NQ=F بورڈز'],
  },
  {
    slug: 'bos-close',
    title: ['BOS: Body Close vs. Wick Break', 'BOS: کینڈل کی بندش بمقابلہ وِک بریک'],
    summary: [
      'Separate body-close breaks of structure from wick sweeps across synthetic and real NQ=F sessions.',
      'فرضی اور حقیقی NQ=F چارٹس پر باڈی کلوز بریک آف اسٹرکچر کو محض وِک سویپ سے الگ کریں۔',
    ],
    chapterSlug: 'break-of-structure-bos-trend-continuation',
    instrument: 'EUR/USD · NQ=F',
    boardCount: 6,
    estimatedMinutes: 9,
    toolTag: ['Pin + Ray', 'پن + رے'],
    modeBadge: ['4 Synthetic + 2 Real NQ=F Boards', '4 فرضی + 2 حقیقی NQ=F بورڈز'],
  },
  {
    slug: 'mss-vs-cisd',
    title: ['Liquidity Sweep + MSS / CISD', 'لیکویڈیٹی سویپ + MSS اور CISD'],
    summary: [
      'Verify a liquidity sweep before marking an MSS close or CISD line on XAUUSD and real NQ=F charts.',
      'XAUUSD اور حقیقی NQ=F چارٹس پر MSS کلوز یا CISD لگانے سے پہلے لیکویڈیٹی سویپ کی تصدیق کریں۔',
    ],
    chapterSlug: 'market-structure-shift-mss-verified-directional-shift',
    instrument: 'XAUUSD · NQ=F',
    boardCount: 6,
    estimatedMinutes: 9,
    toolTag: ['Pin + Ray', 'پن + رے'],
    modeBadge: ['4 Synthetic + 2 Real NQ=F Boards', '4 فرضی + 2 حقیقی NQ=F بورڈز'],
  },
  {
    slug: 'fvg-ce',
    title: ['3-Candle FVG & 50% CE Midpoint', '3-کینڈل FVG اور 50% وسط (CE)'],
    summary: [
      'Box 3-candle FVG boundaries, place 50% CE rays, and inspect real Nasdaq (NQ=F) imbalance gaps.',
      '3-کینڈل FVG باکس کریں، 50% CE لگائیں اور حقیقی Nasdaq (NQ=F) چارٹس پر گیپس جانچیں۔',
    ],
    chapterSlug: 'fair-value-gaps-fvg-and-consequent-encroachment',
    instrument: 'NQ · NQ=F',
    boardCount: 6,
    estimatedMinutes: 9,
    toolTag: ['Box + Ray', 'باکس + رے'],
    modeBadge: ['4 Synthetic + 2 Real NQ=F Boards', '4 فرضی + 2 حقیقی NQ=F بورڈز'],
  },
  {
    slug: 'bsl-ssl-pools',
    title: ['BSL & SSL External Liquidity Pools', 'BSL اور SSL بیرونی لیکویڈیٹی پولز'],
    summary: [
      'Mark untouched external Buyside and Sellside Liquidity across real NQ=F Asia, London, and NY AM sessions.',
      'حقیقی NQ=F ایشیا، لندن اور نیویارک AM سیشنز میں غیر چھوئی بیرونی BSL اور SSL نشان زد کریں۔',
    ],
    chapterSlug: 'buyside-sellside-liquidity',
    instrument: 'NQ=F',
    boardCount: 6,
    estimatedMinutes: 9,
    toolTag: ['Pin + Ray', 'پن + رے'],
    modeBadge: ['6 Real NQ=F Boards (100–140 bars)', '6 حقیقی NQ=F بورڈز (100–140 کینڈلز)'],
  },
  {
    slug: 'eqh-eql',
    title: ['Equal Highs (EQH) & Equal Lows (EQL)', 'مساوی بلندیاں (EQH) اور پستیاں (EQL)'],
    summary: [
      'Draw horizontal rays across clean and relative Equal Highs/Lows while rejecting sloped trend swings on NQ=F.',
      'NQ=F پر صاف اور نسبتی EQH/EQL پر افقی رے لگائیں اور ڈھلوان سوئنگز مسترد کریں۔',
    ],
    chapterSlug: 'equal-highs-equal-lows',
    instrument: 'NQ=F',
    boardCount: 6,
    estimatedMinutes: 9,
    toolTag: ['Ray', 'رے'],
    modeBadge: ['6 Real NQ=F Boards (100–140 bars)', '6 حقیقی NQ=F بورڈز (100–140 کینڈلز)'],
  },
  {
    slug: 'sweep-vs-breakout',
    title: ['Liquidity Sweep vs. Valid Breakout', 'لیکویڈیٹی سویپ بمقابلہ درست بریک آؤٹ'],
    summary: [
      'Separate wick-sweep + reclaim closes from decisive body-close continuation breakouts across real NQ=F sessions.',
      'حقیقی NQ=F سیشنز پر وِک سویپ + ریکلیم کلوز کو مضبوط باڈی کلوز بریک آؤٹ سے الگ کریں۔',
    ],
    chapterSlug: 'liquidity-sweep-vs-stop-hunt',
    instrument: 'NQ=F',
    boardCount: 6,
    estimatedMinutes: 9,
    toolTag: ['Pin + Ray', 'پن + رے'],
    modeBadge: ['6 Real NQ=F Boards (120–160 bars)', '6 حقیقی NQ=F بورڈز (120–160 کینڈلز)'],
  },
  {
    slug: 'order-block',
    title: ['Order Blocks: Displacement & Mitigation', 'آرڈر بلاکس: ڈسپلیسمنٹ اور مِٹیگیشن'],
    summary: [
      'Box the last opposing candle before FVG + MSS displacement and reject mitigated or chop-only blocks on NQ=F.',
      'NQ=F پر FVG + MSS ڈسپلیسمنٹ سے پہلے آخری مخالف کینڈل باکس کریں اور مِٹیگیٹڈ یا کمزور بلاکس مسترد کریں۔',
    ],
    chapterSlug: 'order-blocks-ob-and-mitigation',
    instrument: 'NQ=F',
    boardCount: 6,
    estimatedMinutes: 10,
    toolTag: ['Box', 'باکس'],
    modeBadge: ['6 Real NQ=F Boards (120–160 bars)', '6 حقیقی NQ=F بورڈز (120–160 کینڈلز)'],
  },
  {
    slug: 'ifvg-reversal',
    title: ['Inverse Fair Value Gaps (IFVG)', 'انورس فیئر ویلیو گیپ (IFVG)'],
    summary: [
      'Require a full candle body close through an FVG to invert its role, and reject wick-only tests on NQ=F.',
      'NQ=F پر FVG کے کردار بدلنے کے لیے مکمل باڈی کلوز کی تصدیق کریں اور صرف وِک ٹیسٹ مسترد کریں۔',
    ],
    chapterSlug: 'inverse-fair-value-gaps-ifvg-role-reversal-imbalances',
    instrument: 'NQ=F',
    boardCount: 6,
    estimatedMinutes: 10,
    toolTag: ['Box + Pin', 'باکس + پن'],
    modeBadge: ['6 Real NQ=F Boards (120–160 bars)', '6 حقیقی NQ=F بورڈز (120–160 کینڈلز)'],
  },
  {
    slug: 'pd-array-matrix',
    title: ['PD Array Matrix & Equilibrium', 'PD ایرے میٹرکس اور توازن'],
    summary: [
      'Filter competing PD arrays by 50% Equilibrium (Premium vs. Discount) and mitigation status on 140–180 bar NQ=F sessions.',
      '140–180 کینڈل کے NQ=F سیشنز پر 50% توازن (پریمیم بمقابلہ ڈسکاؤنٹ) اور مِٹیگیشن کے مطابق درست PD ایرے منتخب کریں۔',
    ],
    chapterSlug: 'ict-pd-array-selection-price-delivery-continuum',
    instrument: 'NQ=F',
    boardCount: 6,
    estimatedMinutes: 11,
    toolTag: ['Box', 'باکس'],
    modeBadge: ['6 Real NQ=F Boards (140–180 bars)', '6 حقیقی NQ=F بورڈز (140–180 کینڈلز)'],
  },
];

export async function loadDrillPack(
  slug: string,
  signal?: AbortSignal,
): Promise<ChartDrillPack | null> {
  if (!DRILL_PACK_SUMMARIES.some((d) => d.slug === slug)) return null;
  const res = await fetch(`/data/practice-v2/drills/${slug}.json`, { signal });
  if (!res.ok) return null;
  return (await res.json()) as ChartDrillPack;
}
