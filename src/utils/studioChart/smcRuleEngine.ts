import type { NdxTimeframe, OhlcvBar } from '../../data/marketData/ndx100Store';
import {
  formatEpochInTz,
  getNyDateIso,
  getNyMinutesOfDay,
  INDICES_SESSION_WINDOWS,
  isMinuteInRange,
} from '../../data/marketData/sessionWindows';
import type {
  ChartOverlay,
  DrawingObject,
  DrawingToolId,
} from '../../components/studioChart/types';

export type DrillSlug =
  | 'swing-high-low'
  | 'bos-close'
  | 'mss-choch'
  | 'cisd-delivery'
  | 'eqh-eql'
  | 'sweep-vs-breakout'
  | 'fvg-ce'
  | 'bearish-fvg-ce'
  | 'ifvg-reversal'
  | 'order-block'
  | 'breaker-block'
  | 'mitigation-block'
  | 'opening-gap'
  | 'pd-array-matrix'
  | 'ote-retracement'
  | 'asia-range'
  | 'opening-range'
  | 'po3-amd'
  | 'model-2022'
  | 'am-silver-bullet'
  | 'ict-unicorn'
  | 'judas-swing'
  | 'mmxm-smr'
  | 'no-trade-trap';

export type GradeStatus =
  | 'EXACT_MATCH'
  | 'CLOSE_EDGES'
  | 'WRONG_DIRECTION'
  | 'OUTSIDE_WINDOW'
  | 'MISSING_PREREQUISITE';

export interface DetectedPattern {
  id: string;
  drillSlug: DrillSlug;
  kind: 'box' | 'level' | 'fib';
  direction: 'bull' | 'bear' | 'neutral';
  startEpoch: number;
  endEpoch: number;
  high: number;
  low: number;
  price: number;
  barIndex: number;
  startIndex: number;
  endIndex: number;
  label: string;
  detail: string;
}

export interface GradeFeedback {
  status: GradeStatus;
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
  track: 1 | 2 | 3 | 4;
  trackLabel: string;
  title: string;
  chapterSlug: string;
  recommendedTf: NdxTimeframe;
  recommendedTool: DrawingToolId;
  goalCount: number;
  missionPrompt: string;
  missionBarText: string;
  storyboardId?: 'ict-2022' | 'silver-bullet' | 'unicorn' | 'ote-continuation' | 'judas-swing' | 'mmxm';
  backtestSlug?: string;
  isTrapDrill?: boolean;
  guide: {
    definition: string;
    checklist: string[];
    commonTraps: string[];
    chapterUrl: string;
  };
}

export const CHART_LAB_DRILLS: readonly ChartLabDrillMeta[] = [
  // Track 1: Structure & Liquidity (6)
  {
    slug: 'swing-high-low',
    track: 1,
    trackLabel: 'Track 1 · Structure & Liquidity',
    title: 'Swing High / Low (15m)',
    chapterSlug: 'what-is-a-swing-the-atom-of-structure',
    recommendedTf: '15m',
    recommendedTool: 'hline',
    goalCount: 3,
    missionPrompt: 'Mark 3 confirmed 3-bar fractal Swing Highs or Swing Lows on the visible 15m chart.',
    missionBarText: 'MISSION: Select Horizontal Line [Alt+H] -> Mark 3 confirmed 3-bar Swing Highs or Lows (15m) | Auto-grades on release',
    guide: {
      definition: 'A 3-bar swing high has a center candle high strictly above both adjacent candles; a 3-bar swing low has a center low strictly below both neighbors.',
      checklist: ['Center high > left high AND center high > right high.', 'Center low < left low AND center low < right low.', 'Wait for the 3rd candle to close before confirming.'],
      commonTraps: ['Marking an unconfirmed live candle.', 'Anchoring on the body instead of the wick extreme.'],
      chapterUrl: '/learn/what-is-a-swing-the-atom-of-structure/',
    },
  },
  {
    slug: 'bos-close',
    track: 1,
    trackLabel: 'Track 1 · Structure & Liquidity',
    title: 'Bullish / Bearish BOS (5m)',
    chapterSlug: 'break-of-structure-bos-trend-continuation',
    recommendedTf: '5m',
    recommendedTool: 'ray',
    goalCount: 3,
    missionPrompt: 'Mark 3 Breaks of Structure (BOS) where a candle body closes strictly beyond a confirmed prior swing.',
    missionBarText: 'MISSION: Select Ray or H-Line [Alt+H] -> Mark 3 prior swings broken by a candle body close (5m) | Auto-grades on release',
    guide: {
      definition: 'A Break of Structure (BOS) requires a candle body close beyond a confirmed prior swing high (bullish) or swing low (bearish) in trend direction.',
      checklist: ['Anchor at a confirmed 3-bar swing high/low.', 'Verify a subsequent candle body closes strictly beyond the level.', 'Separate body-close breaks from wick-only sweeps.'],
      commonTraps: ['Counting a wick poke as a BOS when the body closes back inside.', 'Using minor 1-bar noise instead of 3-bar swings.'],
      chapterUrl: '/learn/break-of-structure-bos-trend-continuation/',
    },
  },
  {
    slug: 'mss-choch',
    track: 1,
    trackLabel: 'Track 1 · Structure & Liquidity',
    title: 'MSS / CHoCH Shift (5m)',
    chapterSlug: 'market-structure-shift-mss-verified-directional-shift',
    recommendedTf: '5m',
    recommendedTool: 'ray',
    goalCount: 2,
    missionPrompt: 'Mark 2 Market Structure Shifts (MSS / CHoCH) where energetic displacement closes through an opposing swing.',
    missionBarText: 'MISSION: Select Ray or H-Line [Alt+H] -> Mark 2 opposing swings broken with displacement body-close (5m)',
    guide: {
      definition: 'An MSS / CHoCH occurs when price shifts order flow via an energetic displacement candle closing through a key opposing swing.',
      checklist: ['Locate the opposing swing high (in a down move) or swing low (in an up move).', 'Confirm an energetic displacement body close beyond that swing.', 'Look for an FVG left behind by the shift leg.'],
      commonTraps: ['Calling a slow overlapping drift an MSS.', 'Ignoring prior swing context.'],
      chapterUrl: '/learn/market-structure-shift-mss-verified-directional-shift/',
    },
  },
  {
    slug: 'cisd-delivery',
    track: 1,
    trackLabel: 'Track 1 · Structure & Liquidity',
    title: 'CISD State Delivery (5m)',
    chapterSlug: 'change-of-character-choch-the-first-warning',
    recommendedTf: '5m',
    recommendedTool: 'hline',
    goalCount: 2,
    missionPrompt: 'Mark 2 Change in State of Delivery (CISD) levels at the opening price of an opposing candle series broken by a close.',
    missionBarText: 'MISSION: Select H-Line [Alt+H] -> Mark 2 opposing delivery candle opens closed through by a reversal candle (5m)',
    guide: {
      definition: 'Change in State of Delivery (CISD) occurs when price closes cleanly through the opening price of the last opposing delivery candle series.',
      checklist: ['Find the first candle of the opposing up-close or down-close delivery run.', 'Mark its opening price.', 'Confirm a subsequent candle body closes cleanly across that open.'],
      commonTraps: ['Marking the wick instead of the delivery candle open.', 'Using an inside consolidation bar with no directional run.'],
      chapterUrl: '/learn/change-of-character-choch-the-first-warning/',
    },
  },
  {
    slug: 'eqh-eql',
    track: 1,
    trackLabel: 'Track 1 · Structure & Liquidity',
    title: 'Equal Highs / Lows (15m)',
    chapterSlug: 'equal-highs-equal-lows',
    recommendedTf: '15m',
    recommendedTool: 'trend',
    goalCount: 2,
    missionPrompt: 'Mark 2 Equal Highs (EQH) or Equal Lows (EQL) liquidity pools where two swings align within tight tolerance.',
    missionBarText: 'MISSION: Select Trend Line [Alt+T] or H-Line [Alt+H] -> Connect 2 Equal Highs or Equal Lows clusters (15m)',
    guide: {
      definition: 'Equal Highs (EQH) and Equal Lows (EQL) are distinct swing extremes aligned at nearly the same price, signaling resting stop liquidity.',
      checklist: ['Find two 3-bar swings separated by at least 2 candles.', 'Verify their highs or lows sit within tight tolerance.', 'Expect resting liquidity sweeps above EQH or below EQL.'],
      commonTraps: ['Connecting sloped higher-highs as EQH.', 'Connecting adjacent candles of the same swing.'],
      chapterUrl: '/learn/equal-highs-equal-lows/',
    },
  },
  {
    slug: 'sweep-vs-breakout',
    track: 1,
    trackLabel: 'Track 1 · Structure & Liquidity',
    title: 'Liquidity Sweep / Stop Raid (5m)',
    chapterSlug: 'liquidity-sweep-vs-stop-hunt',
    recommendedTf: '5m',
    recommendedTool: 'hline',
    goalCount: 2,
    missionPrompt: 'Mark 2 swing levels pierced by a wick that closed back inside the prior range (Liquidity Sweep).',
    missionBarText: 'MISSION: Select H-Line [Alt+H] -> Mark 2 swing extremes pierced by a wick with body close back inside (5m)',
    guide: {
      definition: 'A liquidity sweep pierces a prior swing extreme with a wick and closes back inside the range, distinguishing a stop raid from a breakout.',
      checklist: ['Locate a confirmed prior swing high or low.', 'Verify a later candle wick pierces past it.', 'Confirm the candle body closes back inside the range.'],
      commonTraps: ['Marking a decisive body-close breakout as a sweep.', 'Marking untouched levels.'],
      chapterUrl: '/learn/liquidity-sweep-vs-stop-hunt/',
    },
  },

  // Track 2: Imbalances & PD Arrays (7)
  {
    slug: 'fvg-ce',
    track: 2,
    trackLabel: 'Track 2 · Imbalances & PD Arrays',
    title: 'Bullish FVG & 50% CE (5m)',
    chapterSlug: 'fair-value-gaps-fvg-and-consequent-encroachment',
    recommendedTf: '5m',
    recommendedTool: 'pdarray',
    goalCount: 3,
    missionPrompt: 'Box 3 Bullish Fair Value Gaps (Candle 1 High to Candle 3 Low) and inspect their 50% CE midpoint.',
    missionBarText: 'MISSION: Select PD Array / Rect [Alt+R] -> Box 3 Bullish FVGs (Candle 1 High -> Candle 3 Low) | Auto-grades on release',
    guide: {
      definition: 'A Bullish Fair Value Gap (BISI) forms when Candle 3 low is strictly above Candle 1 high around an upward middle candle.',
      checklist: ['Bottom edge = Candle 1 High wick.', 'Top edge = Candle 3 Low wick.', 'Consequent Encroachment (CE) = exact 50% midpoint.'],
      commonTraps: ['Drawing from candle bodies instead of wicks.', 'Marking a Bearish FVG on the Bullish FVG drill.'],
      chapterUrl: '/learn/fair-value-gaps-fvg-and-consequent-encroachment/',
    },
  },
  {
    slug: 'bearish-fvg-ce',
    track: 2,
    trackLabel: 'Track 2 · Imbalances & PD Arrays',
    title: 'Bearish FVG & 50% CE (5m)',
    chapterSlug: 'fair-value-gaps-fvg-and-consequent-encroachment',
    recommendedTf: '5m',
    recommendedTool: 'pdarray',
    goalCount: 3,
    missionPrompt: 'Box 3 Bearish Fair Value Gaps (Candle 1 Low to Candle 3 High) and inspect their 50% CE midpoint.',
    missionBarText: 'MISSION: Select PD Array / Rect [Alt+R] -> Box 3 Bearish FVGs (Candle 3 High -> Candle 1 Low) | Auto-grades on release',
    guide: {
      definition: 'A Bearish Fair Value Gap (SIBI) forms when Candle 3 high is strictly below Candle 1 low around a downward middle candle.',
      checklist: ['Top edge = Candle 1 Low wick.', 'Bottom edge = Candle 3 High wick.', '50% CE marks the exact gap equilibrium.'],
      commonTraps: ['Drawing a Bullish FVG instead of a Bearish FVG.', 'Using candle bodies instead of inner wicks.'],
      chapterUrl: '/learn/fair-value-gaps-fvg-and-consequent-encroachment/',
    },
  },
  {
    slug: 'ifvg-reversal',
    track: 2,
    trackLabel: 'Track 2 · Imbalances & PD Arrays',
    title: 'Inversion FVG (IFVG) (5m)',
    chapterSlug: 'inverse-fair-value-gaps-ifvg-role-reversal-imbalances',
    recommendedTf: '5m',
    recommendedTool: 'pdarray',
    goalCount: 2,
    missionPrompt: 'Box 2 Fair Value Gaps whose far boundary was closed through by a subsequent candle body.',
    missionBarText: 'MISSION: Select PD Array / Rect [Alt+R] -> Box 2 FVGs inverted by a body close through the far edge (5m)',
    guide: {
      definition: 'An Inversion FVG (IFVG) occurs when an existing FVG fails and a subsequent candle body closes cleanly beyond its far boundary.',
      checklist: ['Locate a valid 3-candle FVG.', 'Verify a later candle body closes past the far wick boundary.', 'Wick-only tests do not invert an FVG.'],
      commonTraps: ['Marking a wick spike that closed back inside.', 'Selecting an unmitigated FVG.'],
      chapterUrl: '/learn/inverse-fair-value-gaps-ifvg-role-reversal-imbalances/',
    },
  },
  {
    slug: 'order-block',
    track: 2,
    trackLabel: 'Track 2 · Imbalances & PD Arrays',
    title: 'Order Block (15m)',
    chapterSlug: 'order-blocks-ob-and-mitigation',
    recommendedTf: '15m',
    recommendedTool: 'rect',
    goalCount: 2,
    missionPrompt: 'Box 2 valid Order Blocks: the last opposing candle immediately before displacement + FVG.',
    missionBarText: 'MISSION: Select Rectangle [Alt+R] -> Box 2 last opposing candles immediately before FVG displacement (15m)',
    guide: {
      definition: 'A Bullish OB is the last down-close candle before upward FVG displacement; a Bearish OB is the last up-close candle before downward FVG displacement.',
      checklist: ['Confirm energetic displacement leaving an FVG.', 'Box the last opposing-color candle right before that impulse.', 'Align top/bottom to the candle wicks.'],
      commonTraps: ['Boxing a sideways chop candle with no displacement.', 'Choosing a same-direction candle.'],
      chapterUrl: '/learn/order-blocks-ob-and-mitigation/',
    },
  },
  {
    slug: 'breaker-block',
    track: 2,
    trackLabel: 'Track 2 · Imbalances & PD Arrays',
    title: 'Breaker Block (5m)',
    chapterSlug: 'breaker-blocks-trading-failed-order-blocks',
    recommendedTf: '5m',
    recommendedTool: 'rect',
    goalCount: 2,
    missionPrompt: 'Box 2 failed Order Blocks closed through by opposing displacement (Breaker Block).',
    missionBarText: 'MISSION: Select Rectangle [Alt+R] -> Box 2 failed Order Blocks closed through by opposing displacement (5m)',
    guide: {
      definition: 'A Breaker Block is a prior Order Block that failed to hold price and was decisively closed through by an opposing displacement leg.',
      checklist: ['Identify the prior swing-forming opposing candle (OB).', 'Confirm a later candle body closes cleanly through it.', 'Watch for retest resistance/support on the flipped zone.'],
      commonTraps: ['Confusing a wick pierce with a body-close failure.', 'Marking an ordinary un-broken OB.'],
      chapterUrl: '/learn/breaker-blocks-trading-failed-order-blocks/',
    },
  },
  {
    slug: 'mitigation-block',
    track: 2,
    trackLabel: 'Track 2 · Imbalances & PD Arrays',
    title: 'Mitigation Block (5m)',
    chapterSlug: 'mitigation-and-rejection-blocks',
    recommendedTf: '5m',
    recommendedTool: 'rect',
    goalCount: 2,
    missionPrompt: 'Box 2 Mitigation Blocks where a failed lower-high / higher-low swing is closed through.',
    missionBarText: 'MISSION: Select Rectangle [Alt+R] -> Box 2 failed structural swing candles closed through without a prior sweep (5m)',
    guide: {
      definition: 'A Mitigation Block forms when price fails to make a new extreme, then reverses and closes through the intermediate swing candle.',
      checklist: ['Spot a failed swing (lower high in downtrend or higher low in uptrend).', 'Confirm body close through that swing.', 'Box the extreme candle of the failed leg.'],
      commonTraps: ['Confusing a swept Breaker with a non-swept Mitigation Block.'],
      chapterUrl: '/learn/mitigation-and-rejection-blocks/',
    },
  },
  {
    slug: 'opening-gap',
    track: 2,
    trackLabel: 'Track 2 · Imbalances & PD Arrays',
    title: 'NWOG / NDOG Opening Gap (15m)',
    chapterSlug: 'opening-gap-matrices-ndog-nwog-csod',
    recommendedTf: '15m',
    recommendedTool: 'rect',
    goalCount: 1,
    missionPrompt: 'Box the New Day Opening Gap (NDOG) or session opening gap between prior close and reopen.',
    missionBarText: 'MISSION: Select Rectangle [Alt+R] -> Box the session opening gap (prior close -> new session open) (15m)',
    guide: {
      definition: 'Opening Gaps (NDOG/NWOG) measure the price void between a prior settlement close and the new session open, acting as equilibrium magnets.',
      checklist: ['Locate the session close and reopen gap.', 'Box from prior close to new open.', 'Note the 50% CE midpoint of the gap.'],
      commonTraps: ['Using intrabar wicks instead of close-to-open.', 'Missing small overnight gaps.'],
      chapterUrl: '/learn/opening-gap-matrices-ndog-nwog-csod/',
    },
  },

  // Track 3: Time & Dealing Ranges (5)
  {
    slug: 'pd-array-matrix',
    track: 3,
    trackLabel: 'Track 3 · Time & Dealing Ranges',
    title: 'Premium vs. Discount 0.50 (1h)',
    chapterSlug: 'ict-pd-array-selection-price-delivery-continuum',
    recommendedTf: '1h',
    recommendedTool: 'fib',
    goalCount: 1,
    missionPrompt: 'Anchor the Fib tool across the major dealing range (Low to High) to locate the 50% Equilibrium.',
    missionBarText: 'MISSION: Select Fib Retracement [Alt+F] -> Anchor major dealing range Low -> High to mark 50% Equilibrium (1h)',
    guide: {
      definition: 'Every dealing range splits at 50% Equilibrium: Discount (< 50%) favors longs; Premium (> 50%) favors shorts.',
      checklist: ['Anchor from the major visible swing low to swing high.', 'Check the 50.0% Equilibrium line.', 'Filter Discount vs. Premium PD arrays.'],
      commonTraps: ['Anchoring on tiny internal swings.', 'Buying in Premium (> 50%).'],
      chapterUrl: '/learn/ict-pd-array-selection-price-delivery-continuum/',
    },
  },
  {
    slug: 'ote-retracement',
    track: 3,
    trackLabel: 'Track 3 · Time & Dealing Ranges',
    title: 'Optimal Trade Entry 0.62-0.79 (15m)',
    chapterSlug: 'optimal-trade-entry-ote',
    recommendedTf: '15m',
    recommendedTool: 'fib',
    goalCount: 1,
    missionPrompt: 'Anchor the Fib Retracement on the verified displacement impulse leg to frame the 0.62-0.79 OTE zone.',
    missionBarText: 'MISSION: Select Fib Retracement [Alt+F] -> Anchor impulse leg Low -> High (or High -> Low) to frame OTE 0.62-0.79 (15m)',
    guide: {
      definition: 'Optimal Trade Entry (OTE) targets deep retracements between 61.8% and 78.6%, centered on the 70.5% sweet spot.',
      checklist: ['Confirm a displacement leg with BOS/MSS.', 'Anchor Fib from impulse origin to extreme.', 'Look for FVG/OB confluence inside 0.62-0.79.'],
      commonTraps: ['Drawing Fib on a choppy non-impulse leg.', 'Anchoring backwards.'],
      chapterUrl: '/learn/optimal-trade-entry-ote/',
    },
  },
  {
    slug: 'asia-range',
    track: 3,
    trackLabel: 'Track 3 · Time & Dealing Ranges',
    title: 'Asia Range 20:00-00:00 ET (15m)',
    chapterSlug: 'asian-range-london-open',
    recommendedTf: '15m',
    recommendedTool: 'rect',
    goalCount: 1,
    missionPrompt: 'Box the Asia Session Range (20:00-00:00 ET) High and Low boundaries.',
    missionBarText: 'MISSION: Select Rectangle [Alt+R] -> Box the Asia Range (20:00-00:00 ET) High -> Low (15m)',
    guide: {
      definition: 'The Asia Range (20:00-00:00 ET) establishes overnight accumulation boundaries frequently raided during London or NY AM.',
      checklist: ['Check NY ET time on the bottom axis.', 'Box from 20:00 ET to 00:00 ET.', 'Include the highest wick and lowest wick in that window.'],
      commonTraps: ['Mixing UTC/local time with NY ET.', 'Cutting off before 00:00 ET.'],
      chapterUrl: '/learn/asian-range-london-open/',
    },
  },
  {
    slug: 'opening-range',
    track: 3,
    trackLabel: 'Track 3 · Time & Dealing Ranges',
    title: 'Opening Range 09:30-10:00 ET (5m)',
    chapterSlug: '0930-am-opening-range-theory',
    recommendedTf: '5m',
    recommendedTool: 'rect',
    goalCount: 1,
    missionPrompt: 'Box the NY Cash Equity Opening Range (09:30-10:00 ET) High and Low.',
    missionBarText: 'MISSION: Select Rectangle [Alt+R] -> Box the 09:30-10:00 ET Opening Range High -> Low (5m)',
    guide: {
      definition: 'The 09:30-10:00 ET Opening Range captures the initial 30 minutes of NYSE/NASDAQ cash-session price discovery.',
      checklist: ['Locate 09:30 ET on the bottom axis.', 'Span through the 09:55 candle close (10:00 ET).', 'Mark the exact 30-min High and Low.'],
      commonTraps: ['Including 09:00-09:25 pre-market bars.', 'Missing the high/low wick inside 09:30-10:00.'],
      chapterUrl: '/learn/0930-am-opening-range-theory/',
    },
  },
  {
    slug: 'po3-amd',
    track: 3,
    trackLabel: 'Track 3 · Time & Dealing Ranges',
    title: 'Power of 3 AMD (15m)',
    chapterSlug: 'daily-profiles-and-intraday-power-of-three-po3',
    recommendedTf: '15m',
    recommendedTool: 'rect',
    goalCount: 1,
    missionPrompt: 'Box the Accumulation / Manipulation range preceding the true session Distribution expansion.',
    missionBarText: 'MISSION: Select Rectangle [Alt+R] -> Box the pre-expansion Accumulation/Manipulation range (15m)',
    guide: {
      definition: 'Power of Three (AMD) frames sessions into Accumulation, Manipulation (stop run), and Distribution (expansion leg).',
      checklist: ['Identify the initial tight accumulation box.', 'Spot the false manipulation poke.', 'Verify directional distribution away from the range.'],
      commonTraps: ['Boxing the distribution leg instead of the accumulation/manipulation base.'],
      chapterUrl: '/learn/daily-profiles-and-intraday-power-of-three-po3/',
    },
  },

  // Track 4: Entry Models & No-Trade Traps (6)
  {
    slug: 'model-2022',
    track: 4,
    trackLabel: 'Track 4 · Entry Models & Traps',
    title: 'ICT 2022 Model (5m)',
    chapterSlug: 'ict-charter-model-13-2022-youtube-model',
    recommendedTf: '5m',
    recommendedTool: 'pdarray',
    goalCount: 2,
    missionPrompt: 'Mark the 2022 Model FVG entry zone formed immediately after a Sweep + MSS displacement.',
    missionBarText: 'MISSION: Select PD Array [Alt+R] -> Mark the post-Sweep + MSS Fair Value Gap (5m) | Or Watch Example',
    storyboardId: 'ict-2022',
    backtestSlug: 'ict-2022-model',
    guide: {
      definition: 'The ICT 2022 Model combines a liquidity sweep, Market Structure Shift displacement, and an FVG retracement entry.',
      checklist: ['Confirm prior swing sweep.', 'Verify displacement MSS.', 'Box the displacement FVG for entry.'],
      commonTraps: ['Entering an FVG that had no preceding sweep or MSS.'],
      chapterUrl: '/learn/ict-charter-model-13-2022-youtube-model/',
    },
  },
  {
    slug: 'am-silver-bullet',
    track: 4,
    trackLabel: 'Track 4 · Entry Models & Traps',
    title: 'AM Silver Bullet 10-11 ET (1m)',
    chapterSlug: 'silver-bullet-model',
    recommendedTf: '1m',
    recommendedTool: 'pdarray',
    goalCount: 2,
    missionPrompt: 'Mark a valid Fair Value Gap formed strictly inside the 10:00-11:00 ET Silver Bullet window.',
    missionBarText: 'MISSION: Select PD Array [Alt+R] -> Mark an FVG printed strictly inside 10:00-11:00 ET (1m)',
    storyboardId: 'silver-bullet',
    backtestSlug: 'silver-bullet',
    guide: {
      definition: 'The AM Silver Bullet targets the first clean FVG formed between 10:00 and 11:00 ET after a morning liquidity sweep.',
      checklist: ['Verify candle timestamps sit inside 10:00-11:00 ET.', 'Confirm 3-candle FVG geometry.', 'Align with morning draw on liquidity.'],
      commonTraps: ['Marking an 09:45 ET FVG outside the 10:00-11:00 ET window.'],
      chapterUrl: '/learn/silver-bullet-model/',
    },
  },
  {
    slug: 'ict-unicorn',
    track: 4,
    trackLabel: 'Track 4 · Entry Models & Traps',
    title: 'ICT Unicorn Model (5m)',
    chapterSlug: 'unicorn-model',
    recommendedTf: '5m',
    recommendedTool: 'pdarray',
    goalCount: 1,
    missionPrompt: 'Box the Unicorn overlap where a Breaker Block and a Fair Value Gap intersect.',
    missionBarText: 'MISSION: Select PD Array [Alt+R] -> Box the Breaker + FVG overlap zone (5m)',
    storyboardId: 'unicorn',
    backtestSlug: 'breaker-unicorn',
    guide: {
      definition: 'The ICT Unicorn Model occurs where a failed Order Block (Breaker) overlaps directly with a displacement Fair Value Gap.',
      checklist: ['Identify the failed Order Block closed through.', 'Locate the overlapping FVG.', 'Box the intersecting price zone.'],
      commonTraps: ['Marking a standalone FVG with no overlapping Breaker.'],
      chapterUrl: '/learn/unicorn-model/',
    },
  },
  {
    slug: 'judas-swing',
    track: 4,
    trackLabel: 'Track 4 · Entry Models & Traps',
    title: 'Judas Swing Setup (5m)',
    chapterSlug: 'judas-swing',
    recommendedTf: '5m',
    recommendedTool: 'rect',
    goalCount: 1,
    missionPrompt: 'Mark the false manipulation swing / reversal zone after sweeping the overnight range.',
    missionBarText: 'MISSION: Select Rectangle [Alt+R] -> Mark the Judas manipulation sweep reversal zone (5m)',
    storyboardId: 'judas-swing',
    backtestSlug: 'judas-venom-mmxm',
    guide: {
      definition: 'A Judas Swing is a false directional run sweeping a prior session high/low before reversing into the true session move.',
      checklist: ['Identify the swept session range.', 'Wait for opposing MSS displacement.', 'Mark the reversal zone.'],
      commonTraps: ['Fading a breakout before MSS confirms.'],
      chapterUrl: '/learn/judas-swing/',
    },
  },
  {
    slug: 'mmxm-smr',
    track: 4,
    trackLabel: 'Track 4 · Entry Models & Traps',
    title: 'MMXM Smart Money Reversal (15m)',
    chapterSlug: 'ict-charter-models-6-and-7-universal-models',
    recommendedTf: '15m',
    recommendedTool: 'rect',
    goalCount: 1,
    missionPrompt: 'Box the Smart Money Reversal (SMR) pivot where the manipulation curve turns into distribution.',
    missionBarText: 'MISSION: Select Rectangle [Alt+R] -> Box the Smart Money Reversal pivot zone (15m)',
    storyboardId: 'mmxm',
    backtestSlug: 'judas-venom-mmxm',
    guide: {
      definition: 'In MMBM/MMSM, the Smart Money Reversal marks the terminal liquidity sweep and structural turn into opposing delivery.',
      checklist: ['Locate the terminal sweep extreme.', 'Verify MSS + FVG away from the pivot.', 'Box the SMR pivot zone.'],
      commonTraps: ['Marking a mid-trend pullback instead of the terminal reversal.'],
      chapterUrl: '/learn/ict-charter-models-6-and-7-universal-models/',
    },
  },
  {
    slug: 'no-trade-trap',
    track: 4,
    trackLabel: 'Track 4 · Entry Models & Traps',
    title: 'No-Trade Trap Drill (5m)',
    chapterSlug: 'ict-news-volatility-no-trade-framework',
    recommendedTf: '5m',
    recommendedTool: 'cursor',
    goalCount: 1,
    missionPrompt: 'Inspect this session carefully: if no valid Killzone sweep + displacement setup exists, click "No Trade - Sit on Hands".',
    missionBarText: 'MISSION: Inspect price action -> If no valid sweep + MSS exists, click "No Trade - Sit on Hands" (5m)',
    backtestSlug: 'risk-prop-journaling',
    isTrapDrill: true,
    guide: {
      definition: 'Preserving capital during low-range equilibrium chop or unconfirmed moves is a core institutional discipline.',
      checklist: ['Check whether price is stuck in tight range chop.', 'Verify whether any clean sweep + MSS occurred.', 'If conditions fail, sit on hands.'],
      commonTraps: ['Forcing trades inside dead consolidation.'],
      chapterUrl: '/learn/ict-news-volatility-no-trade-framework/',
    },
  },
] as const;

const DRILL_ALIASES: Record<string, DrillSlug> = {
  'mss-vs-cisd': 'mss-choch',
  'bsl-ssl-pools': 'eqh-eql',
  '2022-model': 'model-2022',
  'silver-bullet': 'am-silver-bullet',
};

export function resolveDrillSlug(raw?: string | null): DrillSlug {
  if (!raw) return 'fvg-ce';
  const clean = raw.toLowerCase();
  if (DRILL_ALIASES[clean]) return DRILL_ALIASES[clean];
  const found = CHART_LAB_DRILLS.find((d) => d.slug === clean);
  return found ? found.slug : 'fvg-ce';
}

export function getDrillMeta(slug?: string | null): ChartLabDrillMeta {
  const resolved = resolveDrillSlug(slug);
  return CHART_LAB_DRILLS.find((d) => d.slug === resolved) ?? CHART_LAB_DRILLS[0];
}

function computeAtr14(bars: readonly OhlcvBar[]): number {
  if (bars.length < 2) return 10;
  let sum = 0;
  let count = 0;
  const start = Math.max(1, bars.length - 14);
  for (let i = start; i < bars.length; i++) {
    const tr = Math.max(
      bars[i].high - bars[i].low,
      Math.abs(bars[i].high - bars[i - 1].close),
      Math.abs(bars[i].low - bars[i - 1].close),
    );
    sum += tr;
    count += 1;
  }
  return Math.max(1, sum / Math.max(1, count));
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
      fvgs.push({ idx: i - 1, dir: 'bull', high, low, ce: (high + low) / 2, startEpoch: c1.time, endEpoch: c3.time, invertedIdx });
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
      fvgs.push({ idx: i - 1, dir: 'bear', high, low, ce: (high + low) / 2, startEpoch: c1.time, endEpoch: c3.time, invertedIdx });
    }
  }
  return fvgs;
}

const SB_AM_WINDOW = INDICES_SESSION_WINDOWS.find((w) => w.id === 'ny-sb-am')!;
const ASIA_WINDOW = INDICES_SESSION_WINDOWS.find((w) => w.id === 'asia')!;

export function detectPatternsForDrill(
  rawSlug: string,
  bars: readonly OhlcvBar[],
  _tfMins = 5,
): DetectedPattern[] {
  const drillSlug = resolveDrillSlug(rawSlug);
  if (bars.length < 5) return [];
  const { highs, lows } = findSwings(bars);
  const fvgs = findFvgs(bars);
  const out: DetectedPattern[] = [];

  switch (drillSlug) {
    case 'swing-high-low': {
      for (const sh of highs) {
        out.push({ id: `sh_${sh.idx}`, drillSlug, kind: 'level', direction: 'bear', startEpoch: sh.time, endEpoch: sh.time, high: sh.price, low: sh.price, price: sh.price, barIndex: sh.idx, startIndex: sh.idx, endIndex: sh.idx, label: 'Swing High', detail: `3-bar Swing High at ${sh.price.toFixed(2)}` });
      }
      for (const sl of lows) {
        out.push({ id: `sl_${sl.idx}`, drillSlug, kind: 'level', direction: 'bull', startEpoch: sl.time, endEpoch: sl.time, high: sl.price, low: sl.price, price: sl.price, barIndex: sl.idx, startIndex: sl.idx, endIndex: sl.idx, label: 'Swing Low', detail: `3-bar Swing Low at ${sl.price.toFixed(2)}` });
      }
      break;
    }

    case 'bos-close': {
      for (const sh of highs) {
        for (let j = sh.idx + 1; j < bars.length; j++) {
          if (bars[j].close > sh.price) {
            out.push({ id: `bos_h_${sh.idx}`, drillSlug, kind: 'level', direction: 'bull', startEpoch: sh.time, endEpoch: bars[j].time, high: sh.price, low: sh.price, price: sh.price, barIndex: sh.idx, startIndex: sh.idx, endIndex: j, label: 'Bull BOS', detail: `Body close ${bars[j].close.toFixed(2)} > Swing High ${sh.price.toFixed(2)}` });
            break;
          }
        }
      }
      for (const sl of lows) {
        for (let j = sl.idx + 1; j < bars.length; j++) {
          if (bars[j].close < sl.price) {
            out.push({ id: `bos_l_${sl.idx}`, drillSlug, kind: 'level', direction: 'bear', startEpoch: sl.time, endEpoch: bars[j].time, high: sl.price, low: sl.price, price: sl.price, barIndex: sl.idx, startIndex: sl.idx, endIndex: j, label: 'Bear BOS', detail: `Body close ${bars[j].close.toFixed(2)} < Swing Low ${sl.price.toFixed(2)}` });
            break;
          }
        }
      }
      break;
    }

    case 'mss-choch':
    case 'model-2022':
    case 'judas-swing':
    case 'mmxm-smr': {
      for (const sh of highs) {
        for (let j = sh.idx + 2; j < Math.min(bars.length, sh.idx + 24); j++) {
          const body = Math.abs(bars[j].close - bars[j].open);
          const range = Math.max(0.25, bars[j].high - bars[j].low);
          if (bars[j].close > sh.price && body / range >= 0.45) {
            if (drillSlug === 'model-2022') {
              const postFvg = fvgs.find((f) => f.dir === 'bull' && f.idx >= sh.idx && f.idx <= j + 2);
              if (postFvg) {
                out.push({ id: `m22_${postFvg.idx}`, drillSlug, kind: 'box', direction: 'bull', startEpoch: postFvg.startEpoch, endEpoch: postFvg.endEpoch, high: postFvg.high, low: postFvg.low, price: postFvg.ce, barIndex: postFvg.idx, startIndex: postFvg.idx - 1, endIndex: postFvg.idx + 1, label: '2022 Bull FVG', detail: `Post-MSS BISI FVG ${postFvg.low.toFixed(2)}-${postFvg.high.toFixed(2)}` });
              }
            } else if (drillSlug === 'judas-swing' || drillSlug === 'mmxm-smr') {
              const piv = bars[sh.idx];
              out.push({ id: `piv_${sh.idx}`, drillSlug, kind: 'box', direction: 'bull', startEpoch: piv.time, endEpoch: bars[j].time, high: piv.high, low: piv.low, price: (piv.high + piv.low) / 2, barIndex: sh.idx, startIndex: sh.idx, endIndex: j, label: drillSlug === 'judas-swing' ? 'Judas Reversal' : 'SMR Pivot', detail: `Reversal pivot ${piv.low.toFixed(2)}-${piv.high.toFixed(2)}` });
            } else {
              out.push({ id: `mss_h_${sh.idx}`, drillSlug, kind: 'level', direction: 'bull', startEpoch: sh.time, endEpoch: bars[j].time, high: sh.price, low: sh.price, price: sh.price, barIndex: j, startIndex: sh.idx, endIndex: j, label: 'Bullish MSS', detail: `Displacement close above ${sh.price.toFixed(2)}` });
            }
            break;
          }
        }
      }
      for (const sl of lows) {
        for (let j = sl.idx + 2; j < Math.min(bars.length, sl.idx + 24); j++) {
          const body = Math.abs(bars[j].close - bars[j].open);
          const range = Math.max(0.25, bars[j].high - bars[j].low);
          if (bars[j].close < sl.price && body / range >= 0.45) {
            if (drillSlug === 'model-2022') {
              const postFvg = fvgs.find((f) => f.dir === 'bear' && f.idx >= sl.idx && f.idx <= j + 2);
              if (postFvg) {
                out.push({ id: `m22_b_${postFvg.idx}`, drillSlug, kind: 'box', direction: 'bear', startEpoch: postFvg.startEpoch, endEpoch: postFvg.endEpoch, high: postFvg.high, low: postFvg.low, price: postFvg.ce, barIndex: postFvg.idx, startIndex: postFvg.idx - 1, endIndex: postFvg.idx + 1, label: '2022 Bear FVG', detail: `Post-MSS SIBI FVG ${postFvg.low.toFixed(2)}-${postFvg.high.toFixed(2)}` });
              }
            } else if (drillSlug === 'judas-swing' || drillSlug === 'mmxm-smr') {
              const piv = bars[sl.idx];
              out.push({ id: `piv_l_${sl.idx}`, drillSlug, kind: 'box', direction: 'bear', startEpoch: piv.time, endEpoch: bars[j].time, high: piv.high, low: piv.low, price: (piv.high + piv.low) / 2, barIndex: sl.idx, startIndex: sl.idx, endIndex: j, label: drillSlug === 'judas-swing' ? 'Judas Reversal' : 'SMR Pivot', detail: `Reversal pivot ${piv.low.toFixed(2)}-${piv.high.toFixed(2)}` });
            } else {
              out.push({ id: `mss_l_${sl.idx}`, drillSlug, kind: 'level', direction: 'bear', startEpoch: sl.time, endEpoch: bars[j].time, high: sl.price, low: sl.price, price: sl.price, barIndex: j, startIndex: sl.idx, endIndex: j, label: 'Bearish MSS', detail: `Displacement close below ${sl.price.toFixed(2)}` });
            }
            break;
          }
        }
      }
      break;
    }

    case 'cisd-delivery': {
      for (let i = 2; i < bars.length - 1; i++) {
        const b = bars[i];
        const next = bars[i + 1];
        if (b.close < b.open && next.close > b.open) {
          out.push({ id: `cisd_b_${i}`, drillSlug, kind: 'level', direction: 'bull', startEpoch: b.time, endEpoch: next.time, high: b.open, low: b.open, price: b.open, barIndex: i, startIndex: i, endIndex: i + 1, label: 'Bull CISD', detail: `Close ${next.close.toFixed(2)} > down-candle open ${b.open.toFixed(2)}` });
        } else if (b.close > b.open && next.close < b.open) {
          out.push({ id: `cisd_s_${i}`, drillSlug, kind: 'level', direction: 'bear', startEpoch: b.time, endEpoch: next.time, high: b.open, low: b.open, price: b.open, barIndex: i, startIndex: i, endIndex: i + 1, label: 'Bear CISD', detail: `Close ${next.close.toFixed(2)} < up-candle open ${b.open.toFixed(2)}` });
        }
      }
      break;
    }

    case 'eqh-eql': {
      for (let i = 0; i < highs.length; i++) {
        for (let j = i + 1; j < highs.length; j++) {
          if (highs[j].idx - highs[i].idx < 2) continue;
          const tol = Math.max(5, highs[i].price * 0.0012);
          if (Math.abs(highs[j].price - highs[i].price) <= tol) {
            const avg = (highs[i].price + highs[j].price) / 2;
            out.push({ id: `eqh_${highs[i].idx}_${highs[j].idx}`, drillSlug, kind: 'level', direction: 'bear', startEpoch: highs[i].time, endEpoch: highs[j].time, high: Math.max(highs[i].price, highs[j].price), low: Math.min(highs[i].price, highs[j].price), price: avg, barIndex: highs[j].idx, startIndex: highs[i].idx, endIndex: highs[j].idx, label: 'EQH', detail: `Equal Highs ~${avg.toFixed(2)}` });
            break;
          }
        }
      }
      for (let i = 0; i < lows.length; i++) {
        for (let j = i + 1; j < lows.length; j++) {
          if (lows[j].idx - lows[i].idx < 2) continue;
          const tol = Math.max(5, lows[i].price * 0.0012);
          if (Math.abs(lows[j].price - lows[i].price) <= tol) {
            const avg = (lows[i].price + lows[j].price) / 2;
            out.push({ id: `eql_${lows[i].idx}_${lows[j].idx}`, drillSlug, kind: 'level', direction: 'bull', startEpoch: lows[i].time, endEpoch: lows[j].time, high: Math.max(lows[i].price, lows[j].price), low: Math.min(lows[i].price, lows[j].price), price: avg, barIndex: lows[j].idx, startIndex: lows[i].idx, endIndex: lows[j].idx, label: 'EQL', detail: `Equal Lows ~${avg.toFixed(2)}` });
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
            out.push({ id: `swp_h_${sh.idx}`, drillSlug, kind: 'level', direction: 'bear', startEpoch: sh.time, endEpoch: bars[j].time, high: sh.price, low: sh.price, price: sh.price, barIndex: j, startIndex: sh.idx, endIndex: j, label: 'BSL Sweep', detail: `Wick above ${sh.price.toFixed(2)} closed back inside` });
            break;
          }
          if (bars[j].close > sh.price) break;
        }
      }
      for (const sl of lows) {
        for (let j = sl.idx + 1; j < bars.length; j++) {
          if (bars[j].low < sl.price && bars[j].close >= sl.price) {
            out.push({ id: `swp_l_${sl.idx}`, drillSlug, kind: 'level', direction: 'bull', startEpoch: sl.time, endEpoch: bars[j].time, high: sl.price, low: sl.price, price: sl.price, barIndex: j, startIndex: sl.idx, endIndex: j, label: 'SSL Sweep', detail: `Wick below ${sl.price.toFixed(2)} closed back inside` });
            break;
          }
          if (bars[j].close < sl.price) break;
        }
      }
      break;
    }

    case 'fvg-ce': {
      for (const f of fvgs) {
        if (f.dir !== 'bull' || f.high - f.low < 0.5) continue;
        out.push({ id: `bfvg_${f.idx}`, drillSlug, kind: 'box', direction: 'bull', startEpoch: f.startEpoch, endEpoch: f.endEpoch, high: f.high, low: f.low, price: f.ce, barIndex: f.idx, startIndex: f.idx - 1, endIndex: f.idx + 1, label: 'Bullish FVG', detail: `BISI ${f.low.toFixed(2)}-${f.high.toFixed(2)} (CE ${f.ce.toFixed(2)})` });
      }
      break;
    }

    case 'bearish-fvg-ce': {
      for (const f of fvgs) {
        if (f.dir !== 'bear' || f.high - f.low < 0.5) continue;
        out.push({ id: `sfvg_${f.idx}`, drillSlug, kind: 'box', direction: 'bear', startEpoch: f.startEpoch, endEpoch: f.endEpoch, high: f.high, low: f.low, price: f.ce, barIndex: f.idx, startIndex: f.idx - 1, endIndex: f.idx + 1, label: 'Bearish FVG', detail: `SIBI ${f.low.toFixed(2)}-${f.high.toFixed(2)} (CE ${f.ce.toFixed(2)})` });
      }
      break;
    }

    case 'ifvg-reversal': {
      for (const f of fvgs) {
        if (f.invertedIdx === -1) continue;
        out.push({ id: `ifvg_${f.idx}`, drillSlug, kind: 'box', direction: f.dir === 'bull' ? 'bear' : 'bull', startEpoch: f.startEpoch, endEpoch: bars[f.invertedIdx].time, high: f.high, low: f.low, price: f.ce, barIndex: f.invertedIdx, startIndex: f.idx - 1, endIndex: f.invertedIdx, label: 'Inverse FVG', detail: `Inverted at bar close ${bars[f.invertedIdx].close.toFixed(2)}` });
      }
      break;
    }

    case 'order-block': {
      for (const f of fvgs) {
        const obIdx = f.idx - 1;
        if (obIdx < 0) continue;
        const ob = bars[obIdx];
        const isBull = f.dir === 'bull' && ob.close < ob.open;
        const isBear = f.dir === 'bear' && ob.close > ob.open;
        if (!isBull && !isBear) continue;
        out.push({ id: `ob_${obIdx}`, drillSlug, kind: 'box', direction: f.dir, startEpoch: ob.time, endEpoch: bars[Math.min(bars.length - 1, obIdx + 5)].time, high: ob.high, low: ob.low, price: (ob.high + ob.low) / 2, barIndex: obIdx, startIndex: obIdx, endIndex: Math.min(bars.length - 1, obIdx + 5), label: `${f.dir === 'bull' ? 'Bull' : 'Bear'} OB`, detail: `Opposing candle ${ob.low.toFixed(2)}-${ob.high.toFixed(2)}` });
      }
      break;
    }

    case 'breaker-block': {
      for (const sh of highs) {
        const b = bars[sh.idx];
        const closeThrough = bars.slice(sh.idx + 1).findIndex((x) => x.close > b.high);
        if (closeThrough >= 0) {
          const endI = sh.idx + 1 + closeThrough;
          out.push({ id: `brk_h_${sh.idx}`, drillSlug, kind: 'box', direction: 'bull', startEpoch: b.time, endEpoch: bars[endI].time, high: b.high, low: b.low, price: (b.high + b.low) / 2, barIndex: sh.idx, startIndex: sh.idx, endIndex: endI, label: 'Bull Breaker', detail: `Failed OB ${b.low.toFixed(2)}-${b.high.toFixed(2)} broken higher` });
        }
      }
      for (const sl of lows) {
        const b = bars[sl.idx];
        const closeThrough = bars.slice(sl.idx + 1).findIndex((x) => x.close < b.low);
        if (closeThrough >= 0) {
          const endI = sl.idx + 1 + closeThrough;
          out.push({ id: `brk_l_${sl.idx}`, drillSlug, kind: 'box', direction: 'bear', startEpoch: b.time, endEpoch: bars[endI].time, high: b.high, low: b.low, price: (b.high + b.low) / 2, barIndex: sl.idx, startIndex: sl.idx, endIndex: endI, label: 'Bear Breaker', detail: `Failed OB ${b.low.toFixed(2)}-${b.high.toFixed(2)} broken lower` });
        }
      }
      break;
    }

    case 'mitigation-block': {
      for (let i = 1; i < highs.length; i++) {
        if (highs[i].price < highs[i - 1].price) {
          const b = bars[highs[i].idx];
          const brk = bars.slice(highs[i].idx + 1).findIndex((x) => x.close > b.high);
          if (brk >= 0) {
            out.push({ id: `mit_h_${highs[i].idx}`, drillSlug, kind: 'box', direction: 'bull', startEpoch: b.time, endEpoch: bars[highs[i].idx + 1 + brk].time, high: b.high, low: b.low, price: (b.high + b.low) / 2, barIndex: highs[i].idx, startIndex: highs[i].idx, endIndex: highs[i].idx + 1 + brk, label: 'Mitigation Block', detail: `Failed lower-high candle ${b.low.toFixed(2)}-${b.high.toFixed(2)}` });
          }
        }
      }
      break;
    }

    case 'opening-gap': {
      for (let i = 1; i < bars.length; i++) {
        const gap = Math.abs(bars[i].open - bars[i - 1].close);
        if (gap >= 3 || bars[i].time - bars[i - 1].time >= 3600) {
          const hi = Math.max(bars[i].open, bars[i - 1].close);
          const lo = Math.min(bars[i].open, bars[i - 1].close);
          if (hi - lo >= 0.5) {
            out.push({ id: `og_${i}`, drillSlug, kind: 'box', direction: bars[i].open >= bars[i - 1].close ? 'bull' : 'bear', startEpoch: bars[i - 1].time, endEpoch: bars[i].time, high: hi, low: lo, price: (hi + lo) / 2, barIndex: i, startIndex: i - 1, endIndex: i, label: 'Opening Gap', detail: `Gap ${lo.toFixed(2)}-${hi.toFixed(2)}` });
          }
        }
      }
      break;
    }

    case 'pd-array-matrix':
    case 'ote-retracement': {
      let hi = -Infinity;
      let lo = Infinity;
      let hiIdx = 0;
      let loIdx = 0;
      for (let i = 0; i < bars.length; i++) {
        if (bars[i].high > hi) { hi = bars[i].high; hiIdx = i; }
        if (bars[i].low < lo) { lo = bars[i].low; loIdx = i; }
      }
      out.push({
        id: drillSlug === 'ote-retracement' ? 'ote_leg' : 'dealing_range',
        drillSlug,
        kind: 'fib',
        direction: hiIdx >= loIdx ? 'bull' : 'bear',
        startEpoch: bars[Math.min(loIdx, hiIdx)].time,
        endEpoch: bars[Math.max(loIdx, hiIdx)].time,
        high: hi,
        low: lo,
        price: (hi + lo) / 2,
        barIndex: Math.max(loIdx, hiIdx),
        startIndex: Math.min(loIdx, hiIdx),
        endIndex: Math.max(loIdx, hiIdx),
        label: drillSlug === 'ote-retracement' ? 'OTE Range' : 'Dealing Range 50%',
        detail: `Swing ${lo.toFixed(2)}-${hi.toFixed(2)} (50% ${((hi + lo) / 2).toFixed(2)})`,
      });
      break;
    }

    case 'asia-range': {
      const asiaBars = bars
        .map((b, idx) => ({ b, idx }))
        .filter(({ b }) => isMinuteInRange(getNyMinutesOfDay(b.time), ASIA_WINDOW.startMin, ASIA_WINDOW.endMin));
      if (asiaBars.length >= 2) {
        let hi = -Infinity;
        let lo = Infinity;
        for (const { b } of asiaBars) {
          if (b.high > hi) hi = b.high;
          if (b.low < lo) lo = b.low;
        }
        out.push({ id: 'asia_box', drillSlug, kind: 'box', direction: 'neutral', startEpoch: asiaBars[0].b.time, endEpoch: asiaBars[asiaBars.length - 1].b.time, high: hi, low: lo, price: (hi + lo) / 2, barIndex: asiaBars[0].idx, startIndex: asiaBars[0].idx, endIndex: asiaBars[asiaBars.length - 1].idx, label: 'Asia Range', detail: `20:00-00:00 ET (${lo.toFixed(2)}-${hi.toFixed(2)})` });
      }
      break;
    }

    case 'opening-range': {
      const orBars = bars
        .map((b, idx) => ({ b, idx }))
        .filter(({ b }) => {
          const m = getNyMinutesOfDay(b.time);
          return m >= 9 * 60 + 30 && m < 10 * 60;
        });
      if (orBars.length >= 2) {
        let hi = -Infinity;
        let lo = Infinity;
        for (const { b } of orBars) {
          if (b.high > hi) hi = b.high;
          if (b.low < lo) lo = b.low;
        }
        out.push({ id: 'or_box', drillSlug, kind: 'box', direction: 'neutral', startEpoch: orBars[0].b.time, endEpoch: orBars[orBars.length - 1].b.time, high: hi, low: lo, price: (hi + lo) / 2, barIndex: orBars[0].idx, startIndex: orBars[0].idx, endIndex: orBars[orBars.length - 1].idx, label: 'Opening Range', detail: `09:30-10:00 ET (${lo.toFixed(2)}-${hi.toFixed(2)})` });
      }
      break;
    }

    case 'po3-amd': {
      const baseSlice = bars.slice(0, Math.max(10, Math.floor(bars.length * 0.4)));
      let hi = -Infinity;
      let lo = Infinity;
      for (const b of baseSlice) {
        if (b.high > hi) hi = b.high;
        if (b.low < lo) lo = b.low;
      }
      out.push({ id: 'amd_base', drillSlug, kind: 'box', direction: 'neutral', startEpoch: baseSlice[0].time, endEpoch: baseSlice[baseSlice.length - 1].time, high: hi, low: lo, price: (hi + lo) / 2, barIndex: 0, startIndex: 0, endIndex: baseSlice.length - 1, label: 'AMD Base', detail: `Accumulation base ${lo.toFixed(2)}-${hi.toFixed(2)}` });
      break;
    }

    case 'am-silver-bullet': {
      for (const f of fvgs) {
        const min = getNyMinutesOfDay(bars[f.idx].time);
        if (isMinuteInRange(min, SB_AM_WINDOW.startMin, SB_AM_WINDOW.endMin) && f.high - f.low >= 0.5) {
          out.push({ id: `sb_${f.idx}`, drillSlug, kind: 'box', direction: f.dir, startEpoch: f.startEpoch, endEpoch: f.endEpoch, high: f.high, low: f.low, price: f.ce, barIndex: f.idx, startIndex: f.idx - 1, endIndex: f.idx + 1, label: 'Silver Bullet FVG', detail: `10:00-11:00 ET FVG ${f.low.toFixed(2)}-${f.high.toFixed(2)}` });
        }
      }
      break;
    }

    case 'ict-unicorn': {
      for (const f of fvgs) {
        const overlapOb = bars.findIndex((b, idx) => idx < f.idx && idx >= Math.max(0, f.idx - 18) && Math.min(b.high, f.high) > Math.max(b.low, f.low));
        if (overlapOb >= 0) {
          const b = bars[overlapOb];
          const hi = Math.min(b.high, f.high);
          const lo = Math.max(b.low, f.low);
          if (hi > lo) {
            out.push({ id: `uni_${f.idx}`, drillSlug, kind: 'box', direction: f.dir, startEpoch: b.time, endEpoch: f.endEpoch, high: hi, low: lo, price: (hi + lo) / 2, barIndex: f.idx, startIndex: overlapOb, endIndex: f.idx + 1, label: 'Unicorn Overlap', detail: `Breaker + FVG overlap ${lo.toFixed(2)}-${hi.toFixed(2)}` });
          }
        }
      }
      break;
    }

    case 'no-trade-trap': {
      // No valid targets in a trap drill by design
      break;
    }
  }

  return out;
}

export interface VerifiedWindowResult {
  bars: OhlcvBar[];
  detected: DetectedPattern[];
  dateIso: string;
  isNoTradeSession: boolean;
}

/**
 * Scan real NQ bars to locate a verified slice with >= 2 targets (or >= 1 if sparse),
 * or a low-range consolidation slice for the No-Trade Trap drill.
 */
export function findVerifiedAnchorWindow(
  rawSlug: string,
  allBars: readonly OhlcvBar[],
  windowSize = 110,
  randomPickIndex?: number,
): VerifiedWindowResult {
  const drillSlug = resolveDrillSlug(rawSlug);
  const meta = getDrillMeta(drillSlug);
  if (!allBars.length) {
    return { bars: [], detected: [], dateIso: '', isNoTradeSession: false };
  }
  if (allBars.length <= windowSize) {
    const det = detectPatternsForDrill(drillSlug, allBars);
    return {
      bars: allBars.slice(),
      detected: det,
      dateIso: getNyDateIso(allBars[allBars.length - 1].time),
      isNoTradeSession: meta.isTrapDrill === true,
    };
  }

  const step = Math.max(12, Math.floor(windowSize / 3));
  const candidates: Array<{ start: number; end: number; det: DetectedPattern[]; range: number }> = [];

  for (let start = 0; start + windowSize <= allBars.length; start += step) {
    const slice = allBars.slice(start, start + windowSize);
    if (meta.isTrapDrill) {
      const m22 = detectPatternsForDrill('model-2022', slice);
      let hi = -Infinity;
      let lo = Infinity;
      for (const b of slice) {
        if (b.high > hi) hi = b.high;
        if (b.low < lo) lo = b.low;
      }
      if (m22.length === 0) {
        candidates.push({ start, end: start + windowSize, det: [], range: hi - lo });
      }
    } else {
      const det = detectPatternsForDrill(drillSlug, slice);
      if (det.length >= Math.min(2, meta.goalCount)) {
        candidates.push({ start, end: start + windowSize, det, range: det.length });
      }
    }
  }

  if (meta.isTrapDrill) {
    const picked = candidates.length
      ? candidates[(randomPickIndex ?? 0) % candidates.length]
      : { start: 0, end: windowSize, det: [], range: 0 };
    const slice = allBars.slice(picked.start, picked.end);
    return {
      bars: slice,
      detected: [],
      dateIso: getNyDateIso(slice[slice.length - 1].time),
      isNoTradeSession: true,
    };
  }

  if (candidates.length > 0) {
    const picked = candidates[(randomPickIndex ?? 0) % candidates.length];
    const slice = allBars.slice(picked.start, picked.end);
    return {
      bars: slice,
      detected: picked.det,
      dateIso: getNyDateIso(slice[slice.length - 1].time),
      isNoTradeSession: false,
    };
  }

  // Fallback: pick slice with maximum targets (>= 1)
  let bestStart = 0;
  let bestDet: DetectedPattern[] = [];
  for (let start = 0; start + windowSize <= allBars.length; start += step) {
    const slice = allBars.slice(start, start + windowSize);
    const det = detectPatternsForDrill(drillSlug, slice);
    if (det.length > bestDet.length) {
      bestDet = det;
      bestStart = start;
    }
  }
  const fallbackSlice = allBars.slice(bestStart, bestStart + windowSize);
  return {
    bars: fallbackSlice,
    detected: bestDet,
    dateIso: getNyDateIso(fallbackSlice[fallbackSlice.length - 1].time),
    isNoTradeSession: false,
  };
}

export function gradeUserDrawing(
  rawSlug: string,
  drawing: DrawingObject,
  detected: readonly DetectedPattern[],
  bars: readonly OhlcvBar[],
): GradeFeedback {
  const drillSlug = resolveDrillSlug(rawSlug);
  const meta = getDrillMeta(drillSlug);

  if (meta.isTrapDrill) {
    return {
      status: 'MISSING_PREREQUISITE',
      reason: 'No valid setup exists on this consolidation slice. Use "No Trade - Sit on Hands" to pass.',
    };
  }

  if (!drawing.points.length) {
    return {
      status: 'MISSING_PREREQUISITE',
      reason: 'Place a drawing on the chart to grade against the drill rules.',
    };
  }

  const pts = drawing.points;
  const userMinP = Math.min(...pts.map((p) => p.price));
  const userMaxP = Math.max(...pts.map((p) => p.price));
  const userMidP = (userMinP + userMaxP) / 2;
  const userMinE = Math.min(...pts.map((p) => p.epoch));
  const userMaxE = Math.max(...pts.map((p) => p.epoch));

  // Silver Bullet time-window guard
  if (drillSlug === 'am-silver-bullet') {
    const startMin = getNyMinutesOfDay(userMinE);
    if (!isMinuteInRange(startMin, SB_AM_WINDOW.startMin, SB_AM_WINDOW.endMin)) {
      return {
        status: 'OUTSIDE_WINDOW',
        reason: `Placed at ${formatEpochInTz(userMinE, 'ET')} ET — AM Silver Bullet requires 10:00-11:00 ET.`,
      };
    }
  }

  // Opposite-direction FVG diagnostic
  if (drillSlug === 'fvg-ce' || drillSlug === 'bearish-fvg-ce') {
    const oppSlug = drillSlug === 'fvg-ce' ? 'bearish-fvg-ce' : 'fvg-ce';
    const oppTargets = detectPatternsForDrill(oppSlug, bars);
    for (const op of oppTargets) {
      const ov = Math.max(0, Math.min(userMaxP, op.high) - Math.max(userMinP, op.low));
      const union = Math.max(0.25, Math.max(userMaxP, op.high) - Math.min(userMinP, op.low));
      if (ov / union >= 0.45 && userMinE <= op.endEpoch + 600 && userMaxE >= op.startEpoch - 600) {
        return {
          status: 'WRONG_DIRECTION',
          reason:
            drillSlug === 'fvg-ce'
              ? 'You boxed a Bearish FVG (SIBI), but this drill requires a Bullish FVG (BISI: Candle 3 Low > Candle 1 High).'
              : 'You boxed a Bullish FVG (BISI), but this drill requires a Bearish FVG (SIBI: Candle 3 High < Candle 1 Low).',
        };
      }
    }
  }

  if (!detected.length) {
    return {
      status: 'MISSING_PREREQUISITE',
      reason: 'No qualifying pattern is present in this window yet. Try Random Date for another verified slice.',
    };
  }

  const atr = computeAtr14(bars);
  let visHi = -Infinity;
  let visLo = Infinity;
  for (const b of bars) {
    if (b.high > visHi) visHi = b.high;
    if (b.low < visLo) visLo = b.low;
  }
  const visibleRange = Math.max(10, visHi - visLo);
  const tfSec = bars.length >= 2 ? Math.max(60, bars[1].time - bars[0].time) : 300;
  const barAnchorTolSec = tfSec * 3; // +-2 to 3 candles tolerance

  let best: { pat: DetectedPattern; score: number; iou: number; dist: number; overshoot: number } | null = null;

  for (const pat of detected) {
    if (pat.kind === 'box') {
      const ovLow = Math.max(userMinP, pat.low);
      const ovHigh = Math.min(userMaxP, pat.high);
      const ov = Math.max(0, ovHigh - ovLow);
      const union = Math.max(0.25, Math.max(userMaxP, pat.high) - Math.min(userMinP, pat.low));
      const iou = ov / union;
      const targetHeight = Math.max(0.25, pat.high - pat.low);
      const userHeight = Math.max(0.25, userMaxP - userMinP);
      const overshoot = Math.max(0, (userHeight - targetHeight) / targetHeight);

      // Unrestricted rightward extension: userMaxE >= pat.startEpoch - tol, userMinE <= pat.endEpoch + tol
      const timeOk =
        drawing.tool === 'hline' ||
        (userMinE <= pat.endEpoch + barAnchorTolSec && userMaxE >= pat.startEpoch - barAnchorTolSec);
      const dist = Math.abs(userMidP - pat.price);
      const score = (timeOk ? 50 : 0) + iou * 100 - dist * 0.05;

      if (!best || score > best.score) {
        best = { pat, score, iou, dist, overshoot };
      }
    } else {
      const dist = Math.abs(userMidP - pat.price);
      const score = -dist;
      if (!best || score > best.score) {
        best = { pat, score, iou: 0, dist, overshoot: 0 };
      }
    }
  }

  if (!best) {
    return {
      status: 'MISSING_PREREQUISITE',
      reason: `Does not align with any ${meta.title} target on the visible candles.`,
    };
  }

  const { pat, iou, dist, overshoot } = best;

  if (pat.kind === 'box') {
    if ((iou >= 0.65 && overshoot <= 0.15) || dist <= Math.max(0.15 * atr, 2)) {
      return {
        status: 'EXACT_MATCH',
        matchedId: pat.id,
        reason: `Exact match: ${pat.detail}`,
      };
    }
    if (iou >= 0.2 || dist <= Math.max(0.5 * atr, visibleRange * 0.08)) {
      const edgeHint =
        userMaxP > pat.high + 0.5 && userMinP < pat.low - 0.5
          ? 'Tighten both top and bottom edges to the exact inner wicks.'
          : userMaxP > pat.high + 0.5
            ? 'Right leg, but tighten the top edge down to the exact wick boundary.'
            : 'Right leg, but align the bottom edge to the exact wick boundary.';
      return {
        status: 'CLOSE_EDGES',
        matchedId: pat.id,
        reason: edgeHint,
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
    const exactTol = Math.max(0.15 * atr, visibleRange * 0.025);
    const closeTol = Math.max(0.35 * atr, visibleRange * 0.08);
    if (dist <= exactTol) {
      return {
        status: 'EXACT_MATCH',
        matchedId: pat.id,
        reason: `Exact match: ${pat.detail}`,
      };
    }
    if (dist <= closeTol) {
      return {
        status: 'CLOSE_EDGES',
        matchedId: pat.id,
        reason: `Close to ${pat.label} — snap to ${pat.price.toFixed(2)}.`,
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
    status: 'MISSING_PREREQUISITE',
    reason: `No qualifying ${meta.title} target at that price. Use "Show 1 Example" or check the Lesson Guide.`,
  };
}

export function buildXrayOverlays(
  _drillSlug: string,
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
        label: isCaught ? `[OK] ${p.label}` : p.label,
        color,
        fill: isCaught ? 'rgba(22, 163, 74, 0.14)' : 'rgba(217, 119, 6, 0.12)',
        dashed: !isCaught,
        showMidline: true,
      };
    }
    return {
      id: `xray_${p.id}`,
      kind: 'hline',
      price: p.price,
      label: isCaught ? `[OK] ${p.label}` : p.label,
      color,
      dashed: !isCaught,
    };
  });

  const caught = visible.filter((p) => caughtIds.has(p.id)).length;
  return { overlays, caught, total: visible.length };
}

export function buildGhostExampleOverlay(
  detected: readonly DetectedPattern[],
  caughtIds: ReadonlySet<string>,
): { overlay: ChartOverlay | null; note: string } {
  const nextTarget = detected.find((d) => !caughtIds.has(d.id)) ?? detected[0];
  if (!nextTarget) {
    return { overlay: null, note: 'No pattern example available on this slice.' };
  }
  const overlay: ChartOverlay =
    nextTarget.kind === 'box'
      ? {
          id: `ghost_${nextTarget.id}`,
          kind: 'box',
          startEpoch: nextTarget.startEpoch,
          endEpoch: nextTarget.endEpoch,
          high: nextTarget.high,
          low: nextTarget.low,
          label: `Example: ${nextTarget.label}`,
          color: '#2563eb',
          fill: 'rgba(37, 99, 235, 0.10)',
          dashed: true,
          showMidline: true,
        }
      : {
          id: `ghost_${nextTarget.id}`,
          kind: 'hline',
          price: nextTarget.price,
          label: `Example: ${nextTarget.label}`,
          color: '#2563eb',
          dashed: true,
        };
  return {
    overlay,
    note: `Example target: ${nextTarget.detail}`,
  };
}
