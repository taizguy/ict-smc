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
