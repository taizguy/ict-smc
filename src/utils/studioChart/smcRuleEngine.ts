import type { OhlcvBar } from '../../data/marketData/ndx100Store';
import type {
  ChartOverlay,
  DrawingObject,
  DrawingToolId,
} from '../../components/studioChart/types';

export type DrillSlug =
  | 'fvg-ce'
  | 'ifvg-reversal'
  | 'swing-high-low'
  | 'bos-close'
  | 'mss-vs-cisd'
  | 'bsl-ssl-pools'
  | 'eqh-eql'
  | 'sweep-vs-breakout'
  | 'order-block'
  | 'pd-array-matrix';

export interface DetectedPattern {
  id: string;
  drillSlug: DrillSlug;
  kind: 'box' | 'level' | 'point';
  direction: 'bull' | 'bear' | 'neutral';
  startEpoch: number;
  endEpoch: number;
  high: number;
  low: number;
  price: number;
  barIndex: number;
  label: string;
  detail: string;
}

export interface GradeFeedback {
  status: 'valid' | 'close' | 'invalid';
  matchedId?: string;
  reason: string;
  snapTarget?: {
    startEpoch: number;
    endEpoch: number;
    high: number;
    low: number;
    price: number;
  };
}

export interface ChartLabDrillMeta {
  slug: DrillSlug;
  title: string;
  chapterSlug: string;
  recommendedTool: DrawingToolId;
  goalCount: number;
  missionPrompt: string;
  guide: {
    definition: string;
    checklist: string[];
    commonTraps: string[];
    chapterUrl: string;
  };
}

export const CHART_LAB_DRILLS: readonly ChartLabDrillMeta[] = [
  {
    slug: 'fvg-ce',
    title: '3-Candle FVG & 50% CE',
    chapterSlug: 'fair-value-gaps-fvg-and-consequent-encroachment',
    recommendedTool: 'pdarray',
    goalCount: 3,
    missionPrompt: 'Mark 3 unmitigated or clean 3-candle Fair Value Gaps (FVG) and inspect their 50% CE midpoint.',
    guide: {
      definition: 'A Fair Value Gap (FVG) is a 3-candle price imbalance where candle 1 and candle 3 wicks do not overlap around an energetic middle candle.',
      checklist: [
        'Bullish (BISI): Candle 3 low is strictly above Candle 1 high.',
        'Bearish (SIBI): Candle 3 high is strictly below Candle 1 low.',
        'Consequent Encroachment (CE) is the exact 50% midpoint of the gap.',
      ],
      commonTraps: [
        'Drawing from candle bodies instead of the inner wicks of Candle 1 and Candle 3.',
        'Treating a tiny 1-tick overlap as a gap.',
      ],
      chapterUrl: '/learn/fair-value-gaps-fvg-and-consequent-encroachment/',
    },
  },
  {
    slug: 'ifvg-reversal',
    title: 'Inverse Fair Value Gaps (IFVG)',
    chapterSlug: 'inverse-fair-value-gaps-ifvg-role-reversal-imbalances',
    recommendedTool: 'pdarray',
    goalCount: 3,
    missionPrompt: 'Identify 3 Fair Value Gaps whose far boundary was closed through by a subsequent candle body.',
    guide: {
      definition: 'An Inverse Fair Value Gap (IFVG) occurs when an existing FVG fails to hold price and a candle body closes cleanly through its far boundary.',
      checklist: [
        'Locate a valid prior 3-candle FVG first.',
        'Wait for a subsequent candle body to close beyond the far wick boundary.',
        'Only a body close confirms inversion; a wick pierce alone does not.',
      ],
      commonTraps: [
        'Marking an IFVG on a wick spike that closes back inside the gap.',
        'Confusing an ordinary mitigated FVG with a full body-close inversion.',
      ],
      chapterUrl: '/learn/inverse-fair-value-gaps-ifvg-role-reversal-imbalances/',
    },
  },
  {
    slug: 'swing-high-low',
    title: '3-Bar Swing Highs & Lows',
    chapterSlug: 'what-is-a-swing-the-atom-of-structure',
    recommendedTool: 'hline',
    goalCount: 3,
    missionPrompt: 'Mark 3 confirmed 3-bar fractal Swing Highs or Swing Lows on the visible price action.',
    guide: {
      definition: 'A 3-bar swing high has a central candle high strictly above both adjacent candles; a 3-bar swing low has a central candle low strictly below both neighbors.',
      checklist: [
        'Swing High: Center high > left candle high AND center high > right candle high.',
        'Swing Low: Center low < left candle low AND center low < right candle low.',
        'Wait for the 3rd candle to close before confirming the pivot.',
      ],
      commonTraps: [
        'Marking an unconfirmed live candle before the right-side candle closes.',
        'Treating equal adjacent highs as a single 3-bar fractal.',
      ],
      chapterUrl: '/learn/what-is-a-swing-the-atom-of-structure/',
    },
  },
  {
    slug: 'bos-close',
    title: 'BOS: Body Close vs. Wick',
    chapterSlug: 'break-of-structure-bos-trend-continuation',
    recommendedTool: 'ray',
    goalCount: 3,
    missionPrompt: 'Mark 3 Breaks of Structure (BOS) where a candle body closes beyond a confirmed prior swing level.',
    guide: {
      definition: 'A Break of Structure (BOS) requires a candle body close beyond a confirmed prior swing high (bullish) or swing low (bearish) in the direction of order flow.',
      checklist: [
        'Anchor the horizontal ray at a confirmed 3-bar swing high or swing low.',
        'Confirm a subsequent candle body closes strictly beyond that swing price.',
        'Separate body-close breaks from wick-only liquidity sweeps.',
      ],
      commonTraps: [
        'Counting a wick poke above a swing high as a BOS when the body closes back below.',
        'Anchoring on minor internal noise instead of confirmed 3-bar swings.',
      ],
      chapterUrl: '/learn/break-of-structure-bos-trend-continuation/',
    },
  },
  {
    slug: 'mss-vs-cisd',
    title: 'Sweep + MSS / CISD',
    chapterSlug: 'market-structure-shift-mss-verified-directional-shift',
    recommendedTool: 'ray',
    goalCount: 3,
    missionPrompt: 'Mark 3 Market Structure Shifts (MSS) or Change in State of Delivery (CISD) levels after a swing turn.',
    guide: {
      definition: 'An MSS is a displacement body-close through an opposing swing after a sweep; a CISD occurs when price closes cleanly through the open of the opposing delivery candle series.',
      checklist: [
        'Identify the opposing swing high/low or opposing delivery candle open.',
        'Confirm energetic displacement closing beyond the reference level.',
        'Look for a Fair Value Gap left behind by the shift leg.',
      ],
      commonTraps: [
        'Calling a slow drift through a minor level a Market Structure Shift.',
        'Ignoring whether a liquidity sweep preceded the shift.',
      ],
      chapterUrl: '/learn/market-structure-shift-mss-verified-directional-shift/',
    },
  },
  {
    slug: 'bsl-ssl-pools',
    title: 'BSL & SSL Liquidity Pools',
    chapterSlug: 'buyside-sellside-liquidity',
    recommendedTool: 'hline',
    goalCount: 3,
    missionPrompt: 'Mark 3 resting Buyside (BSL) or Sellside (SSL) external liquidity pools above/below untouched swings.',
    guide: {
      definition: 'Buyside Liquidity (BSL) rests above prominent untouched swing highs; Sellside Liquidity (SSL) rests below prominent untouched swing lows.',
      checklist: [
        'Locate clear, prominent swing highs or lows that have not yet been pierced.',
        'Place horizontal levels precisely on the swing extreme wick.',
        'Prioritize session highs/lows and clean multi-bar pivots.',
      ],
      commonTraps: [
        'Marking a level that was already swept by a later candle.',
        'Placing lines in the middle of candle bodies instead of the wick extreme.',
      ],
      chapterUrl: '/learn/buyside-sellside-liquidity/',
    },
  },
  {
    slug: 'eqh-eql',
    title: 'Equal Highs (EQH) & Equal Lows (EQL)',
    chapterSlug: 'equal-highs-equal-lows',
    recommendedTool: 'trend',
    goalCount: 3,
    missionPrompt: 'Connect 3 Equal Highs (EQH) or Equal Lows (EQL) clusters where two swings align within tight tolerance.',
    guide: {
      definition: 'Equal Highs (EQH) and Equal Lows (EQL) are two or more swing extremes aligned at nearly the same price, signaling concentrated resting liquidity.',
      checklist: [
        'Identify two distinct 3-bar swings separated by at least 2 candles.',
        'Verify their highs (EQH) or lows (EQL) are within tight price tolerance.',
        'Connect them horizontally rather than drawing steep trendlines.',
      ],
      commonTraps: [
        'Connecting sloped higher-highs or lower-lows as EQH/EQL.',
        'Connecting adjacent bars of the same swing.',
      ],
      chapterUrl: '/learn/equal-highs-equal-lows/',
    },
  },
  {
    slug: 'sweep-vs-breakout',
    title: 'Liquidity Sweep vs. Breakout',
    chapterSlug: 'liquidity-sweep-vs-stop-hunt',
    recommendedTool: 'hline',
    goalCount: 3,
    missionPrompt: 'Mark 3 swing levels where a later candle wicked past the extreme but closed back inside (Liquidity Sweep).',
    guide: {
      definition: 'A liquidity sweep pierces a prior swing extreme with a wick and closes back inside the prior range, whereas a valid breakout closes cleanly outside.',
      checklist: [
        'Find a confirmed prior swing high or swing low.',
        'Verify a later candle wick pierces past that swing price.',
        'Confirm the piercing candle closes back inside the prior range.',
      ],
      commonTraps: [
        'Confusing a strong body-close breakout with a sweep.',
        'Marking levels that were never pierced.',
      ],
      chapterUrl: '/learn/liquidity-sweep-vs-stop-hunt/',
    },
  },
  {
    slug: 'order-block',
    title: 'Order Blocks: Displacement',
    chapterSlug: 'order-blocks-ob-and-mitigation',
    recommendedTool: 'rect',
    goalCount: 3,
    missionPrompt: 'Box 3 valid Order Blocks: the last opposing candle immediately before a displacement move.',
    guide: {
      definition: 'A bullish Order Block is the last down-close candle before an energetic upward displacement; a bearish Order Block is the last up-close candle before downward displacement.',
      checklist: [
        'Locate an energetic displacement leg (ideally creating an FVG or BOS).',
        'Select the last opposing-color candle immediately preceding that move.',
        'Box the full candle range (or body) cleanly.',
      ],
      commonTraps: [
        'Selecting a random candle inside sideways consolidation with no displacement.',
        'Choosing a same-direction candle instead of the opposing candle.',
      ],
      chapterUrl: '/learn/order-blocks-ob-and-mitigation/',
    },
  },
  {
    slug: 'pd-array-matrix',
    title: 'PD Array Matrix & Equilibrium',
    chapterSlug: 'ict-pd-array-selection-price-delivery-continuum',
    recommendedTool: 'fib',
    goalCount: 3,
    missionPrompt: 'Map the dealing range Equilibrium (50%) or mark 3 Discount/Premium PD Arrays aligned with the 50% threshold.',
    guide: {
      definition: 'The PD Array Matrix divides a dealing range at its 50% Equilibrium: Discount arrays sit below 50% (for longs), and Premium arrays sit above 50% (for shorts).',
      checklist: [
        'Anchor the dealing range from a major swing low to swing high.',
        'Identify the exact 50% Equilibrium midpoint.',
        'Filter bullish arrays below 50% and bearish arrays above 50%.',
      ],
      commonTraps: [
        'Buying a bullish FVG located in Premium (> 50% of the dealing range).',
        'Anchoring on tiny micro-fluctuations instead of the main dealing range.',
      ],
      chapterUrl: '/learn/ict-pd-array-selection-price-delivery-continuum/',
    },
  },
] as const;

export function getDrillMeta(slug: string): ChartLabDrillMeta {
  return CHART_LAB_DRILLS.find((d) => d.slug === slug) ?? CHART_LAB_DRILLS[0];
}

function findSwings(bars: readonly OhlcvBar[]) {
  const highs: Array<{ idx: number; price: number; time: number }> = [];
  const lows: Array<{ idx: number; price: number; time: number }> = [];
  for (let i = 1; i < bars.length - 1; i++) {
    if (bars[i].high > bars[i - 1].high && bars[i].high > bars[i + 1].high) {
      highs.push({ idx: i, price: bars[i].high, time: bars[i].time });
    }
    if (bars[i].low < bars[i - 1].low && bars[i].low < bars[i + 1].low) {
      lows.push({ idx: i, price: bars[i].low, time: bars[i].time });
    }
  }
  return { highs, lows };
}

function findFvgs(bars: readonly OhlcvBar[]) {
  const fvgs: Array<{
    idx: number;
    dir: 'bull' | 'bear';
    high: number;
    low: number;
    ce: number;
    startEpoch: number;
    endEpoch: number;
    invertedIdx: number;
  }> = [];
  for (let i = 2; i < bars.length; i++) {
    const c1 = bars[i - 2];
    const c3 = bars[i];
    if (c3.low > c1.high) {
      const low = c1.high;
      const high = c3.low;
      let invertedIdx = -1;
      for (let j = i + 1; j < bars.length; j++) {
        if (bars[j].close < low) {
          invertedIdx = j;
          break;
        }
      }
      fvgs.push({
        idx: i - 1,
        dir: 'bull',
        high,
        low,
        ce: (high + low) / 2,
        startEpoch: c1.time,
        endEpoch: c3.time,
        invertedIdx,
      });
    } else if (c3.high < c1.low) {
      const high = c1.low;
      const low = c3.high;
      let invertedIdx = -1;
      for (let j = i + 1; j < bars.length; j++) {
        if (bars[j].close > high) {
          invertedIdx = j;
          break;
        }
      }
      fvgs.push({
        idx: i - 1,
        dir: 'bear',
        high,
        low,
        ce: (high + low) / 2,
        startEpoch: c1.time,
        endEpoch: c3.time,
        invertedIdx,
      });
    }
  }
  return fvgs;
}

export function detectPatternsForDrill(
  drillSlug: DrillSlug,
  bars: readonly OhlcvBar[],
  _tfMins = 5,
): DetectedPattern[] {
  if (bars.length < 5) return [];
  const { highs, lows } = findSwings(bars);
  const fvgs = findFvgs(bars);
  const out: DetectedPattern[] = [];

  switch (drillSlug) {
    case 'fvg-ce': {
      for (const f of fvgs) {
        if (f.high - f.low < 0.5) continue;
        out.push({
          id: `fvg_${f.idx}`,
          drillSlug,
          kind: 'box',
          direction: f.dir,
          startEpoch: f.startEpoch,
          endEpoch: f.endEpoch,
          high: f.high,
          low: f.low,
          price: f.ce,
          barIndex: f.idx,
          label: `${f.dir === 'bull' ? 'BISI' : 'SIBI'} FVG`,
          detail: `FVG ${f.low.toFixed(2)}–${f.high.toFixed(2)} (CE ${f.ce.toFixed(2)})`,
        });
      }
      break;
    }

    case 'ifvg-reversal': {
      for (const f of fvgs) {
        if (f.invertedIdx === -1) continue;
        out.push({
          id: `ifvg_${f.idx}`,
          drillSlug,
          kind: 'box',
          direction: f.dir === 'bull' ? 'bear' : 'bull',
          startEpoch: f.startEpoch,
          endEpoch: bars[f.invertedIdx].time,
          high: f.high,
          low: f.low,
          price: f.ce,
          barIndex: f.invertedIdx,
          label: `IFVG (${f.dir === 'bull' ? 'Bearish Inv' : 'Bullish Inv'})`,
          detail: `Inverted at bar ${f.invertedIdx} close ${bars[f.invertedIdx].close.toFixed(2)}`,
        });
      }
      break;
    }

    case 'swing-high-low': {
      for (const sh of highs) {
        out.push({
          id: `sh_${sh.idx}`,
          drillSlug,
          kind: 'level',
          direction: 'bear',
          startEpoch: sh.time,
          endEpoch: sh.time,
          high: sh.price,
          low: sh.price,
          price: sh.price,
          barIndex: sh.idx,
          label: 'Swing High',
          detail: `3-bar Swing High at ${sh.price.toFixed(2)}`,
        });
      }
      for (const sl of lows) {
        out.push({
          id: `sl_${sl.idx}`,
          drillSlug,
          kind: 'level',
          direction: 'bull',
          startEpoch: sl.time,
          endEpoch: sl.time,
          high: sl.price,
          low: sl.price,
          price: sl.price,
          barIndex: sl.idx,
          label: 'Swing Low',
          detail: `3-bar Swing Low at ${sl.price.toFixed(2)}`,
        });
      }
      break;
    }

    case 'bos-close': {
      for (const sh of highs) {
        for (let j = sh.idx + 1; j < bars.length; j++) {
          if (bars[j].close > sh.price) {
            out.push({
              id: `bos_h_${sh.idx}`,
              drillSlug,
              kind: 'level',
              direction: 'bull',
              startEpoch: sh.time,
              endEpoch: bars[j].time,
              high: sh.price,
              low: sh.price,
              price: sh.price,
              barIndex: sh.idx,
              label: 'Bull BOS',
              detail: `Body close ${bars[j].close.toFixed(2)} > Swing High ${sh.price.toFixed(2)}`,
            });
            break;
          }
        }
      }
      for (const sl of lows) {
        for (let j = sl.idx + 1; j < bars.length; j++) {
          if (bars[j].close < sl.price) {
            out.push({
              id: `bos_l_${sl.idx}`,
              drillSlug,
              kind: 'level',
              direction: 'bear',
              startEpoch: sl.time,
              endEpoch: bars[j].time,
              high: sl.price,
              low: sl.price,
              price: sl.price,
              barIndex: sl.idx,
              label: 'Bear BOS',
              detail: `Body close ${bars[j].close.toFixed(2)} < Swing Low ${sl.price.toFixed(2)}`,
            });
            break;
          }
        }
      }
      break;
    }

    case 'mss-vs-cisd': {
      for (const sh of highs) {
        for (let j = sh.idx + 2; j < Math.min(bars.length, sh.idx + 20); j++) {
          const body = Math.abs(bars[j].close - bars[j].open);
          const range = Math.max(0.25, bars[j].high - bars[j].low);
          if (bars[j].close > sh.price && body / range >= 0.5) {
            out.push({
              id: `mss_h_${sh.idx}`,
              drillSlug,
              kind: 'level',
              direction: 'bull',
              startEpoch: sh.time,
              endEpoch: bars[j].time,
              high: sh.price,
              low: sh.price,
              price: sh.price,
              barIndex: j,
              label: 'Bullish MSS',
              detail: `Displacement close above ${sh.price.toFixed(2)}`,
            });
            break;
          }
        }
      }
      for (const sl of lows) {
        for (let j = sl.idx + 2; j < Math.min(bars.length, sl.idx + 20); j++) {
          const body = Math.abs(bars[j].close - bars[j].open);
          const range = Math.max(0.25, bars[j].high - bars[j].low);
          if (bars[j].close < sl.price && body / range >= 0.5) {
            out.push({
              id: `mss_l_${sl.idx}`,
              drillSlug,
              kind: 'level',
              direction: 'bear',
              startEpoch: sl.time,
              endEpoch: bars[j].time,
              high: sl.price,
              low: sl.price,
              price: sl.price,
              barIndex: j,
              label: 'Bearish MSS',
              detail: `Displacement close below ${sl.price.toFixed(2)}`,
            });
            break;
          }
        }
      }
      break;
    }

    case 'bsl-ssl-pools': {
      for (const sh of highs) {
        const swept = bars.slice(sh.idx + 1).some((b) => b.high > sh.price);
        if (!swept) {
          out.push({
            id: `bsl_${sh.idx}`,
            drillSlug,
            kind: 'level',
            direction: 'bear',
            startEpoch: sh.time,
            endEpoch: bars[bars.length - 1].time,
            high: sh.price,
            low: sh.price,
            price: sh.price,
            barIndex: sh.idx,
            label: 'BSL Pool',
            detail: `Untouched Buyside Liquidity at ${sh.price.toFixed(2)}`,
          });
        }
      }
      for (const sl of lows) {
        const swept = bars.slice(sl.idx + 1).some((b) => b.low < sl.price);
        if (!swept) {
          out.push({
            id: `ssl_${sl.idx}`,
            drillSlug,
            kind: 'level',
            direction: 'bull',
            startEpoch: sl.time,
            endEpoch: bars[bars.length - 1].time,
            high: sl.price,
            low: sl.price,
            price: sl.price,
            barIndex: sl.idx,
            label: 'SSL Pool',
            detail: `Untouched Sellside Liquidity at ${sl.price.toFixed(2)}`,
          });
        }
      }
      break;
    }

    case 'eqh-eql': {
      for (let i = 0; i < highs.length; i++) {
        for (let j = i + 1; j < highs.length; j++) {
          if (highs[j].idx - highs[i].idx < 2) continue;
          const tol = Math.max(4, highs[i].price * 0.0008);
          if (Math.abs(highs[j].price - highs[i].price) <= tol) {
            const avg = (highs[i].price + highs[j].price) / 2;
            out.push({
              id: `eqh_${highs[i].idx}_${highs[j].idx}`,
              drillSlug,
              kind: 'level',
              direction: 'bear',
              startEpoch: highs[i].time,
              endEpoch: highs[j].time,
              high: Math.max(highs[i].price, highs[j].price),
              low: Math.min(highs[i].price, highs[j].price),
              price: avg,
              barIndex: highs[j].idx,
              label: 'EQH',
              detail: `Equal Highs ~${avg.toFixed(2)}`,
            });
            break;
          }
        }
      }
      for (let i = 0; i < lows.length; i++) {
        for (let j = i + 1; j < lows.length; j++) {
          if (lows[j].idx - lows[i].idx < 2) continue;
          const tol = Math.max(4, lows[i].price * 0.0008);
          if (Math.abs(lows[j].price - lows[i].price) <= tol) {
            const avg = (lows[i].price + lows[j].price) / 2;
            out.push({
              id: `eql_${lows[i].idx}_${lows[j].idx}`,
              drillSlug,
              kind: 'level',
              direction: 'bull',
              startEpoch: lows[i].time,
              endEpoch: lows[j].time,
              high: Math.max(lows[i].price, lows[j].price),
              low: Math.min(lows[i].price, lows[j].price),
              price: avg,
              barIndex: lows[j].idx,
              label: 'EQL',
              detail: `Equal Lows ~${avg.toFixed(2)}`,
            });
            break;
          }
        }
      }
      break;
    }

    case 'sweep-vs-breakout': {
      for (const sh of highs) {
        for (let j = sh.idx + 1; j < bars.length; j++) {
          if (bars[j].high > sh.price && bars[j].close <= sh.price) {
            out.push({
              id: `sweep_h_${sh.idx}`,
              drillSlug,
              kind: 'level',
              direction: 'bear',
              startEpoch: sh.time,
              endEpoch: bars[j].time,
              high: sh.price,
              low: sh.price,
              price: sh.price,
              barIndex: j,
              label: 'BSL Sweep',
              detail: `Wick above ${sh.price.toFixed(2)} with close back below`,
            });
            break;
          }
          if (bars[j].close > sh.price) break;
        }
      }
      for (const sl of lows) {
        for (let j = sl.idx + 1; j < bars.length; j++) {
          if (bars[j].low < sl.price && bars[j].close >= sl.price) {
            out.push({
              id: `sweep_l_${sl.idx}`,
              drillSlug,
              kind: 'level',
              direction: 'bull',
              startEpoch: sl.time,
              endEpoch: bars[j].time,
              high: sl.price,
              low: sl.price,
              price: sl.price,
              barIndex: j,
              label: 'SSL Sweep',
              detail: `Wick below ${sl.price.toFixed(2)} with close back above`,
            });
            break;
          }
          if (bars[j].close < sl.price) break;
        }
      }
      break;
    }

    case 'order-block': {
      for (const f of fvgs) {
        const obIdx = f.idx - 1;
        if (obIdx < 0) continue;
        const ob = bars[obIdx];
        const isBullOb = f.dir === 'bull' && ob.close < ob.open;
        const isBearOb = f.dir === 'bear' && ob.close > ob.open;
        if (!isBullOb && !isBearOb) continue;
        out.push({
          id: `ob_${obIdx}`,
          drillSlug,
          kind: 'box',
          direction: f.dir,
          startEpoch: ob.time,
          endEpoch: bars[Math.min(bars.length - 1, obIdx + 6)].time,
          high: ob.high,
          low: ob.low,
          price: (ob.high + ob.low) / 2,
          barIndex: obIdx,
          label: `${f.dir === 'bull' ? 'Bullish' : 'Bearish'} OB`,
          detail: `Opposing candle ${ob.low.toFixed(2)}–${ob.high.toFixed(2)} before displacement`,
        });
      }
      break;
    }

    case 'pd-array-matrix': {
      let hi = -Infinity;
      let lo = Infinity;
      for (const b of bars) {
        if (b.high > hi) hi = b.high;
        if (b.low < lo) lo = b.low;
      }
      const eq = (hi + lo) / 2;
      out.push({
        id: 'dealing_eq',
        drillSlug,
        kind: 'level',
        direction: 'neutral',
        startEpoch: bars[0].time,
        endEpoch: bars[bars.length - 1].time,
        high: hi,
        low: lo,
        price: eq,
        barIndex: Math.floor(bars.length / 2),
        label: '50% Equilibrium',
        detail: `Dealing range ${lo.toFixed(2)}–${hi.toFixed(2)} (EQ ${eq.toFixed(2)})`,
      });
      for (const f of fvgs) {
        const isDiscount = f.ce < eq;
        if ((f.dir === 'bull' && isDiscount) || (f.dir === 'bear' && !isDiscount)) {
          out.push({
            id: `pda_${f.idx}`,
            drillSlug,
            kind: 'box',
            direction: f.dir,
            startEpoch: f.startEpoch,
            endEpoch: f.endEpoch,
            high: f.high,
            low: f.low,
            price: f.ce,
            barIndex: f.idx,
            label: `${isDiscount ? 'Discount' : 'Premium'} FVG`,
            detail: `${isDiscount ? 'Discount (<50%)' : 'Premium (>50%)'} FVG at ${f.ce.toFixed(2)}`,
          });
        }
      }
      break;
    }
  }

  return out;
}

export function gradeUserDrawing(
  drillSlug: DrillSlug,
  drawing: DrawingObject,
  detected: readonly DetectedPattern[],
  bars: readonly OhlcvBar[],
): GradeFeedback {
  if (!detected.length || !drawing.points.length) {
    return {
      status: 'invalid',
      reason: 'No matching pattern found on the visible candles. Check the Lesson Guide checklist.',
    };
  }

  let priceRange = 100;
  if (bars.length) {
    let hi = -Infinity;
    let lo = Infinity;
    for (const b of bars) {
      if (b.high > hi) hi = b.high;
      if (b.low < lo) lo = b.low;
    }
    priceRange = Math.max(10, hi - lo);
  }

  const pts = drawing.points;
  const userMinP = Math.min(...pts.map((p) => p.price));
  const userMaxP = Math.max(...pts.map((p) => p.price));
  const userMidP = (userMinP + userMaxP) / 2;
  const userMinE = Math.min(...pts.map((p) => p.epoch));
  const userMaxE = Math.max(...pts.map((p) => p.epoch));

  const tightTol = Math.max(3, priceRange * 0.025);
  const looseTol = Math.max(8, priceRange * 0.06);

  let best: { pat: DetectedPattern; score: number; dist: number; overlapRatio: number } | null = null;

  for (const pat of detected) {
    if (pat.kind === 'box') {
      const ovLow = Math.max(userMinP, pat.low);
      const ovHigh = Math.min(userMaxP, pat.high);
      const ov = Math.max(0, ovHigh - ovLow);
      const union = Math.max(0.25, Math.max(userMaxP, pat.high) - Math.min(userMinP, pat.low));
      const overlapRatio = ov / union;
      const dist = Math.abs(userMidP - pat.price);
      const timeOk =
        drawing.tool === 'hline' ||
        (userMaxE >= pat.startEpoch - 3600 && userMinE <= pat.endEpoch + 3600);
      if (!timeOk) continue;

      const score = overlapRatio * 100 - dist * 0.1;
      if (!best || score > best.score) {
        best = { pat, score, dist, overlapRatio };
      }
    } else {
      const dist = Math.abs(userMidP - pat.price);
      const score = -dist;
      if (!best || score > best.score) {
        best = { pat, score, dist, overlapRatio: 0 };
      }
    }
  }

  if (!best) {
    return {
      status: 'invalid',
      reason: `No ${drillSlug} pattern matched at that time/price coordinate.`,
    };
  }

  const { pat, dist, overlapRatio } = best;

  if (pat.kind === 'box') {
    if (overlapRatio >= 0.45 || dist <= tightTol) {
      return {
        status: 'valid',
        matchedId: pat.id,
        reason: `Valid ${pat.label}: ${pat.detail}`,
      };
    }
    if (overlapRatio > 0.1 || dist <= looseTol) {
      return {
        status: 'close',
        matchedId: pat.id,
        reason: `Close to ${pat.label} — refine edges to match exact wick boundaries.`,
        snapTarget: {
          startEpoch: pat.startEpoch,
          endEpoch: pat.endEpoch,
          high: pat.high,
          low: pat.low,
          price: pat.price,
        },
      };
    }
  } else {
    if (dist <= tightTol) {
      return {
        status: 'valid',
        matchedId: pat.id,
        reason: `Valid ${pat.label}: ${pat.detail}`,
      };
    }
    if (dist <= looseTol) {
      return {
        status: 'close',
        matchedId: pat.id,
        reason: `Close to ${pat.label} — snap to the exact ${pat.price.toFixed(2)} level.`,
        snapTarget: {
          startEpoch: pat.startEpoch,
          endEpoch: pat.endEpoch,
          high: pat.high,
          low: pat.low,
          price: pat.price,
        },
      };
    }
  }

  return {
    status: 'invalid',
    reason: `Does not meet ${getDrillMeta(drillSlug).title} rules at that level.`,
  };
}

export function buildXrayOverlays(
  _drillSlug: DrillSlug,
  detected: readonly DetectedPattern[],
  caughtIds: ReadonlySet<string>,
  visibleStartEpoch: number,
  visibleEndEpoch: number,
): { overlays: ChartOverlay[]; caught: number; total: number } {
  const visible = detected.filter(
    (p) => p.endEpoch >= visibleStartEpoch && p.startEpoch <= visibleEndEpoch,
  );
  const overlays: ChartOverlay[] = visible.map((p) => {
    const isCaught = caughtIds.has(p.id);
    const color = isCaught ? '#16a34a' : '#d97706';
    if (p.kind === 'box') {
      return {
        id: `xray_${p.id}`,
        kind: 'box',
        startEpoch: p.startEpoch,
        endEpoch: p.endEpoch,
        high: p.high,
        low: p.low,
        label: isCaught ? `✓ ${p.label}` : p.label,
        color,
        fill: isCaught ? 'rgba(22, 163, 74, 0.14)' : 'rgba(217, 119, 6, 0.12)',
        dashed: !isCaught,
      };
    }
    return {
      id: `xray_${p.id}`,
      kind: 'hline',
      price: p.price,
      label: isCaught ? `✓ ${p.label}` : p.label,
      color,
      dashed: !isCaught,
    };
  });

  const caught = visible.filter((p) => caughtIds.has(p.id)).length;
  return { overlays, caught, total: visible.length };
}
