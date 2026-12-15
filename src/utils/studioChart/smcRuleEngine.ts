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
  | 'WRONG_TOOL'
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
    recommendedTool: 'ray',
    goalCount: 3,
    missionPrompt: 'Mark 3 confirmed 3-bar fractal Swing Highs or Swing Lows on the visible 15m chart.',
    missionBarText: 'MISSION: Select Horizontal Ray [Alt+J] or H-Line [Alt+H] -> Mark 3 confirmed 3-bar Swing Highs or Lows (15m) | Auto-grades on release',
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
    missionBarText: 'MISSION: Select Horizontal Ray [Alt+J] or H-Line [Alt+H] -> Mark 3 prior swings broken by a candle body close (5m) | Auto-grades on release',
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
    missionBarText: 'MISSION: Select Horizontal Ray [Alt+J] or H-Line [Alt+H] -> Mark 2 opposing swings broken with displacement body-close (5m)',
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
    recommendedTool: 'ray',
    goalCount: 2,
    missionPrompt: 'Mark 2 Change in State of Delivery (CISD) levels at the opening price of an opposing candle series broken by a close.',
    missionBarText: 'MISSION: Select Horizontal Ray [Alt+J] or H-Line [Alt+H] -> Mark 2 opposing delivery candle opens closed through by a reversal candle (5m)',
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
    missionBarText: 'MISSION: Select Trend Line [Alt+T] -> Connect 2 Equal Highs or Equal Lows clusters (15m)',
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
    recommendedTool: 'ray',
    goalCount: 2,
    missionPrompt: 'Mark 2 swing levels pierced by a wick that closed back inside the prior range (Liquidity Sweep).',
    missionBarText: 'MISSION: Select Horizontal Ray [Alt+J] or H-Line [Alt+H] -> Mark 2 swing extremes pierced by a wick with body close back inside (5m)',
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
    missionPrompt: 'Box the Midnight Open (00:00 ET) Accumulation / Manipulation range preceding the true session Distribution expansion.',
    missionBarText: 'MISSION: Select Rectangle [Alt+R] -> Box the Midnight Open (00:00 ET) Accumulation/Manipulation range (15m)',
    guide: {
      definition: 'Power of Three (AMD) frames sessions around Midnight Open (00:00 ET) into Accumulation, Manipulation (stop run), and Distribution (expansion leg).',
      checklist: ['Locate Midnight Open (00:00 ET) and box the surrounding accumulation/manipulation range.', 'Spot the false manipulation poke.', 'Verify directional distribution away from the range.'],
      commonTraps: ['Boxing the distribution leg instead of the Midnight Open accumulation/manipulation base.'],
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
    missionPrompt: 'Inspect this session carefully: if no valid Killzone sweep + displacement setup exists, click "No Trade".',
    missionBarText: 'MISSION: Inspect price action -> If no valid sweep + MSS exists, click "No Trade" (5m)',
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
  'cisd': 'cisd-delivery',
  'bsl-ssl-pools': 'eqh-eql',
  'liquidity-sweep': 'sweep-vs-breakout',
  'fvg-sibi': 'bearish-fvg-ce',
  'ifvg': 'ifvg-reversal',
  'nwog-ndog': 'opening-gap',
  'premium-discount': 'pd-array-matrix',
  'ote-zone': 'ote-retracement',
  'power-of-three-amd': 'po3-amd',
  '2022-model': 'model-2022',
  'silver-bullet': 'am-silver-bullet',
  'silver-bullet-am': 'am-silver-bullet',
  'unicorn-model': 'ict-unicorn',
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

function fvgAnchorLeg(
  f: { idx: number; dir: 'bull' | 'bear' },
  highs: ReadonlyArray<{ idx: number; price: number; time: number }>,
  lows: ReadonlyArray<{ idx: number; price: number; time: number }>,
  maxBack: number,
  maxFwd: number,
  maxIdx: number,
) {
  const isBull = f.dir === 'bull';
  const a = [...(isBull ? lows : highs)].reverse().find((x) => x.idx <= f.idx && x.idx >= Math.max(0, f.idx - maxBack));
  const b = (isBull ? highs : lows).find((x) => x.idx > f.idx && x.idx <= Math.min(maxIdx, f.idx + maxFwd));
  if (!a || !b) return null;
  const lo = isBull ? a.price : b.price;
  const hi = isBull ? b.price : a.price;
  return hi > lo ? { isBull, a, b, lo, hi } : null;
}

function rangeHiLo(bars: readonly OhlcvBar[], start = 0, end = bars.length) {
  let hi = -Infinity;
  let lo = Infinity;
  let hiIdx = start;
  let loIdx = start;
  for (let i = start; i < end; i++) {
    if (bars[i].high > hi) { hi = bars[i].high; hiIdx = i; }
    if (bars[i].low < lo) { lo = bars[i].low; loIdx = i; }
  }
  return { hi, lo, hiIdx, loIdx };
}

function groupSessionBoxes(
  bars: readonly OhlcvBar[],
  drillSlug: DrillSlug,
  label: string,
  prefix: string,
  winDesc: string,
  matchMin: (m: number) => boolean,
): DetectedPattern[] {
  const byDay = new Map<string, Array<{ b: OhlcvBar; idx: number }>>();
  for (let idx = 0; idx < bars.length; idx++) {
    const b = bars[idx];
    if (!matchMin(getNyMinutesOfDay(b.time))) continue;
    const d = getNyDateIso(b.time);
    const arr = byDay.get(d) ?? [];
    arr.push({ b, idx });
    byDay.set(d, arr);
  }
  const out: DetectedPattern[] = [];
  for (const [d, arr] of byDay.entries()) {
    if (arr.length < 2) continue;
    let hi = -Infinity;
    let lo = Infinity;
    for (const { b } of arr) {
      if (b.high > hi) hi = b.high;
      if (b.low < lo) lo = b.low;
    }
    out.push({
      id: `${prefix}_${d}`,
      drillSlug,
      kind: 'box',
      direction: 'neutral',
      startEpoch: arr[0].b.time,
      endEpoch: arr[arr.length - 1].b.time,
      high: hi,
      low: lo,
      price: (hi + lo) / 2,
      barIndex: arr[0].idx,
      startIndex: arr[0].idx,
      endIndex: arr[arr.length - 1].idx,
      label,
      detail: `${winDesc} (${lo.toFixed(2)}-${hi.toFixed(2)})`,
    });
  }
  return out;
}

function boxOverlaps(
  minP: number,
  maxP: number,
  minE: number,
  maxE: number,
  p: { high: number; low: number; startEpoch: number; endEpoch: number },
  tolSec = 1200,
): boolean {
  const ov = Math.max(0, Math.min(maxP, p.high) - Math.max(minP, p.low));
  const union = Math.max(0.25, Math.max(maxP, p.high) - Math.min(minP, p.low));
  return ov / union >= 0.45 && minE <= p.endEpoch + tolSec && maxE >= p.startEpoch - tolSec;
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
    const c2 = bars[i - 1];
    const c3 = bars[i];
    if (c2.close > c2.open && c3.low > c1.high) {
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
    } else if (c2.close < c2.open && c3.high < c1.low) {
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

const LONDON_WINDOW = INDICES_SESSION_WINDOWS.find((w) => w.id === 'london')!;
const NY_AM_WINDOW = INDICES_SESSION_WINDOWS.find((w) => w.id === 'ny-am')!;
const SB_AM_WINDOW = INDICES_SESSION_WINDOWS.find((w) => w.id === 'ny-sb-am')!;
const SB_PM_WINDOW = INDICES_SESSION_WINDOWS.find((w) => w.id === 'ny-sb-pm')!;
const ASIA_WINDOW = INDICES_SESSION_WINDOWS.find((w) => w.id === 'asia')!;

function isInAmSilverBullet(minEt: number): boolean {
  return isMinuteInRange(minEt, SB_AM_WINDOW.startMin, SB_AM_WINDOW.endMin);
}

function isInLondonOrNyAm(minEt: number): boolean {
  return (
    isMinuteInRange(minEt, LONDON_WINDOW.startMin, LONDON_WINDOW.endMin) ||
    isMinuteInRange(minEt, NY_AM_WINDOW.startMin, NY_AM_WINDOW.endMin)
  );
}

function findSweeps(
  bars: readonly OhlcvBar[],
  highs: ReadonlyArray<{ idx: number; price: number; time: number }>,
  lows: ReadonlyArray<{ idx: number; price: number; time: number }>,
) {
  const sweeps: Array<{ dir: 'bull' | 'bear'; sweepIdx: number; swingIdx: number; level: number; time: number }> = [];
  const scan = (pivots: typeof highs, isHigh: boolean) => {
    for (const p of pivots) {
      for (let j = p.idx + 1; j < bars.length; j++) {
        const pierced = isHigh ? bars[j].high > p.price : bars[j].low < p.price;
        if (!pierced) continue;
        const closedIn = (idx: number) => (isHigh ? bars[idx].close <= p.price : bars[idx].close >= p.price);
        if (closedIn(j)) sweeps.push({ dir: isHigh ? 'bear' : 'bull', sweepIdx: j, swingIdx: p.idx, level: p.price, time: bars[j].time });
        else if (j + 1 < bars.length && closedIn(j + 1)) sweeps.push({ dir: isHigh ? 'bear' : 'bull', sweepIdx: j + 1, swingIdx: p.idx, level: p.price, time: bars[j + 1].time });
        break;
      }
    }
  };
  scan(highs, true);
  scan(lows, false);
  return sweeps;
}

function findCisdEvents(bars: readonly OhlcvBar[]) {
  const events: Array<{ idx: number; breakIdx: number; dir: 'bull' | 'bear'; price: number; startEpoch: number; endEpoch: number }> = [];
  let i = 1;
  while (i < bars.length - 1) {
    const isDown = bars[i].close < bars[i].open;
    const isUp = bars[i].close > bars[i].open;
    if (!isDown && !isUp) {
      i += 1;
      continue;
    }
    const runStart = i;
    let runEnd = i;
    while (
      runEnd + 1 < bars.length - 1 &&
      (isDown ? bars[runEnd + 1].close < bars[runEnd + 1].open : bars[runEnd + 1].close > bars[runEnd + 1].open)
    ) {
      runEnd += 1;
    }
    // Require the delivery run to reach a local 3-bar extreme (swing low for bull CISD, swing high for bear CISD)
    const extremeBar = bars[runEnd];
    const isLocalExtreme = isDown
      ? extremeBar.low <= bars[Math.max(0, runEnd - 1)].low && extremeBar.low <= bars[Math.min(bars.length - 1, runEnd + 1)].low
      : extremeBar.high >= bars[Math.max(0, runEnd - 1)].high && extremeBar.high >= bars[Math.min(bars.length - 1, runEnd + 1)].high;
    if (isLocalExtreme) {
      const anchorOpen = bars[runStart].open;
      const limit = Math.min(bars.length, runEnd + 6);
      for (let j = runEnd + 1; j < limit; j++) {
        if (isDown && bars[j].close > anchorOpen) {
          events.push({ idx: runStart, breakIdx: j, dir: 'bull', price: anchorOpen, startEpoch: bars[runStart].time, endEpoch: bars[j].time });
          break;
        }
        if (isUp && bars[j].close < anchorOpen) {
          events.push({ idx: runStart, breakIdx: j, dir: 'bear', price: anchorOpen, startEpoch: bars[runStart].time, endEpoch: bars[j].time });
          break;
        }
      }
    }
    i = runEnd + 1;
  }
  return events;
}

function findBreakersAndMitigations(
  bars: readonly OhlcvBar[],
  highs: ReadonlyArray<{ idx: number; price: number; time: number }>,
  lows: ReadonlyArray<{ idx: number; price: number; time: number }>,
) {
  type Item = { dir: 'bull' | 'bear'; obIdx: number; breakIdx: number; high: number; low: number; startEpoch: number; endEpoch: number };
  const breakers: Item[] = [];
  const mitigations: Item[] = [];

  const scan = (pivots: typeof highs, opp: typeof highs, dir: 'bull' | 'bear') => {
    for (const p of pivots) {
      const prevOpp = [...opp].reverse().find((x) => x.idx < p.idx);
      const nextOpp = opp.find((x) => x.idx > p.idx);
      if (!prevOpp || !nextOpp) continue;
      let breakIdx = -1;
      for (let j = nextOpp.idx + 1; j < Math.min(bars.length, nextOpp.idx + 32); j++) {
        if (dir === 'bull' ? bars[j].close > p.price : bars[j].close < p.price) {
          breakIdx = j;
          break;
        }
      }
      if (breakIdx < 0) continue;
      const obIdx =
        dir === 'bull'
          ? bars[p.idx].close >= bars[p.idx].open
            ? p.idx
            : Math.max(0, p.idx - 1)
          : bars[p.idx].close <= bars[p.idx].open
            ? p.idx
            : Math.max(0, p.idx - 1);
      const b = bars[obIdx];
      const item: Item = { dir, obIdx, breakIdx, high: b.high, low: b.low, startEpoch: b.time, endEpoch: bars[breakIdx].time };
      const swept = dir === 'bull' ? nextOpp.price < prevOpp.price : nextOpp.price > prevOpp.price;
      (swept ? breakers : mitigations).push(item);
    }
  };
  scan(highs, lows, 'bull');
  scan(lows, highs, 'bear');
  return { breakers, mitigations };
}

export function detectPatternsForDrill(
  rawSlug: string,
  bars: readonly OhlcvBar[],
  _tfMins = 5,
): DetectedPattern[] {
  const drillSlug = resolveDrillSlug(rawSlug);
  if (bars.length < 5) return [];
  const atr = computeAtr14(bars);
  const { highs, lows } = findSwings(bars);
  const fvgs = findFvgs(bars);
  const sweeps = findSweeps(bars, highs, lows);
  const cisds = findCisdEvents(bars);
  const { breakers, mitigations } = findBreakersAndMitigations(bars, highs, lows);
  const out: DetectedPattern[] = [];
  const add = (
    id: string,
    kind: DetectedPattern['kind'],
    direction: DetectedPattern['direction'],
    sIdx: number,
    eIdx: number,
    high: number,
    low: number,
    price: number,
    label: string,
    detail: string,
    barIdx = eIdx,
  ) => {
    out.push({
      id,
      drillSlug,
      kind,
      direction,
      startEpoch: bars[sIdx].time,
      endEpoch: bars[eIdx].time,
      high,
      low,
      price,
      barIndex: barIdx,
      startIndex: sIdx,
      endIndex: eIdx,
      label,
      detail,
    });
  };

  switch (drillSlug) {
    case 'swing-high-low': {
      for (const sh of highs) add(`sh_${bars[sh.idx].time}`, 'level', 'bear', sh.idx, sh.idx, sh.price, sh.price, sh.price, 'Swing High', `3-bar Swing High at ${sh.price.toFixed(2)}`);
      for (const sl of lows) add(`sl_${bars[sl.idx].time}`, 'level', 'bull', sl.idx, sl.idx, sl.price, sl.price, sl.price, 'Swing Low', `3-bar Swing Low at ${sl.price.toFixed(2)}`);
      break;
    }

    case 'bos-close': {
      const cands: Array<{ dir: 'bull' | 'bear'; sIdx: number; bIdx: number; price: number; sEp: number; eEp: number; close: number }> = [];
      const addBreaks = (pivots: typeof highs, dir: 'bull' | 'bear') => {
        for (const p of pivots) {
          for (let j = p.idx + 1; j < bars.length; j++) {
            if (dir === 'bull' ? bars[j].close > p.price : bars[j].close < p.price) {
              cands.push({ dir, sIdx: p.idx, bIdx: j, price: p.price, sEp: p.time, eEp: bars[j].time, close: bars[j].close });
              break;
            }
          }
        }
      };
      addBreaks(highs, 'bull');
      addBreaks(lows, 'bear');
      cands.sort((a, b) => a.bIdx - b.bIdx);
      let trend: 'bull' | 'bear' | 'neutral' = 'neutral';
      for (const c of cands) {
        if (trend === c.dir || trend === 'neutral') {
          add(`bos_${c.dir[0]}_${bars[c.sIdx].time}`, 'level', c.dir, c.sIdx, c.bIdx, c.price, c.price, c.price, c.dir === 'bull' ? 'Bull BOS' : 'Bear BOS', `Body close ${c.close.toFixed(2)} ${c.dir === 'bull' ? '>' : '<'} Swing ${c.dir === 'bull' ? 'High' : 'Low'} ${c.price.toFixed(2)}`, c.sIdx);
        }
        trend = c.dir;
      }
      break;
    }

    case 'mss-choch': {
      const scanMss = (pivots: typeof highs, opp: typeof highs, dir: 'bull' | 'bear') => {
        for (const p of pivots) {
          const hadSweep = sweeps.some((s) => s.dir === dir && s.sweepIdx <= p.idx + 16 && s.sweepIdx >= Math.max(0, p.idx - 16));
          for (let j = p.idx + 2; j < Math.min(bars.length, p.idx + 24); j++) {
            const body = Math.abs(bars[j].close - bars[j].open);
            const range = Math.max(0.25, bars[j].high - bars[j].low);
            const broke = dir === 'bull' ? bars[j].close > p.price : bars[j].close < p.price;
            if (broke && body / range >= 0.45 && (hadSweep || opp.some((o) => o.idx > p.idx && o.idx < j))) {
              add(`mss_${dir[0]}_${bars[p.idx].time}`, 'level', dir, p.idx, j, p.price, p.price, p.price, dir === 'bull' ? 'Bullish MSS' : 'Bearish MSS', `Displacement close ${dir === 'bull' ? 'above' : 'below'} ${p.price.toFixed(2)}`);
              break;
            }
          }
        }
      };
      scanMss(highs, lows, 'bull');
      scanMss(lows, highs, 'bear');
      break;
    }

    case 'cisd-delivery': {
      for (const ev of cisds) add(`cisd_${ev.dir}_${bars[ev.idx].time}`, 'level', ev.dir, ev.idx, ev.breakIdx, ev.price, ev.price, ev.price, ev.dir === 'bull' ? 'Bull CISD' : 'Bear CISD', `Series open ${ev.price.toFixed(2)} closed through at bar ${ev.breakIdx}`, ev.idx);
      break;
    }

    case 'eqh-eql': {
      const tol = Math.max(1.5, atr * 0.25);
      const scanEq = (pivots: typeof highs, isHigh: boolean) => {
        for (let i = 0; i < pivots.length; i++) {
          for (let j = i + 1; j < pivots.length; j++) {
            const sep = pivots[j].idx - pivots[i].idx;
            if (sep < 3) continue;
            if (sep > 60) break;
            if (Math.abs(pivots[j].price - pivots[i].price) > tol) continue;
            const hi = Math.max(pivots[i].price, pivots[j].price);
            const lo = Math.min(pivots[i].price, pivots[j].price);
            if (bars.slice(pivots[i].idx + 1, pivots[j].idx).some((b) => (isHigh ? b.high > hi + tol * 0.5 : b.low < lo - tol * 0.5))) continue;
            const avg = (hi + lo) / 2;
            add(`${isHigh ? 'eqh' : 'eql'}_${bars[pivots[i].idx].time}_${bars[pivots[j].idx].time}`, 'level', isHigh ? 'bear' : 'bull', pivots[i].idx, pivots[j].idx, hi, lo, avg, isHigh ? 'EQH' : 'EQL', `${isHigh ? 'Equal Highs' : 'Equal Lows'} ~${avg.toFixed(2)}`);
            break;
          }
        }
      };
      scanEq(highs, true);
      scanEq(lows, false);
      break;
    }

    case 'sweep-vs-breakout': {
      for (const s of sweeps) add(`swp_${s.dir}_${bars[s.swingIdx].time}`, 'level', s.dir, s.swingIdx, s.sweepIdx, s.level, s.level, s.level, s.dir === 'bear' ? 'BSL Sweep' : 'SSL Sweep', `Wick pierced ${s.level.toFixed(2)} and body closed back inside`);
      break;
    }

    case 'fvg-ce':
    case 'bearish-fvg-ce': {
      const want = drillSlug === 'fvg-ce' ? 'bull' : 'bear';
      for (const f of fvgs) {
        if (f.dir !== want || f.high - f.low < 0.25) continue;
        add(`${want[0]}fvg_${bars[f.idx].time}`, 'box', want, f.idx - 1, f.idx + 1, f.high, f.low, f.ce, want === 'bull' ? 'Bullish FVG' : 'Bearish FVG', `${want === 'bull' ? 'BISI' : 'SIBI'} ${f.low.toFixed(2)}-${f.high.toFixed(2)} (CE ${f.ce.toFixed(2)})`, f.idx);
      }
      break;
    }

    case 'ifvg-reversal': {
      for (const f of fvgs) {
        if (f.invertedIdx === -1) continue;
        add(`ifvg_${bars[f.idx].time}`, 'box', f.dir === 'bull' ? 'bear' : 'bull', f.idx - 1, f.invertedIdx, f.high, f.low, f.ce, 'Inverse FVG', `Inverted at body close ${bars[f.invertedIdx].close.toFixed(2)}`);
      }
      break;
    }

    case 'order-block': {
      for (const f of fvgs) {
        const disp = bars[f.idx];
        const dispBody = Math.abs(disp.close - disp.open);
        const dispRange = Math.max(0.25, disp.high - disp.low);
        if (dispBody / dispRange < 0.45) continue;
        const obIdx = f.idx - 1;
        if (obIdx < 0) continue;
        const ob = bars[obIdx];
        const isBull = f.dir === 'bull' && ob.close < ob.open;
        const isBear = f.dir === 'bear' && ob.close > ob.open;
        if (!isBull && !isBear) continue;
        let firstOb = obIdx;
        while (firstOb > 0) {
          const prev = bars[firstOb - 1];
          const sameSide = isBull ? prev.close < prev.open : prev.close > prev.open;
          if (!sameSide || obIdx - firstOb >= 2) break;
          firstOb -= 1;
        }
        const { hi, lo } = rangeHiLo(bars, firstOb, obIdx + 1);
        add(`ob_${bars[obIdx].time}`, 'box', f.dir, firstOb, Math.min(bars.length - 1, obIdx + 5), hi, lo, (hi + lo) / 2, `${f.dir === 'bull' ? 'Bull' : 'Bear'} OB`, `Opposing series ${lo.toFixed(2)}-${hi.toFixed(2)}`, obIdx);
      }
      break;
    }

    case 'breaker-block': {
      for (const br of breakers) {
        add(`brk_${br.dir}_${bars[br.obIdx].time}`, 'box', br.dir, br.obIdx, br.breakIdx, br.high, br.low, (br.high + br.low) / 2, `${br.dir === 'bull' ? 'Bull' : 'Bear'} Breaker`, `Swept liquidity + closed through OB ${br.low.toFixed(2)}-${br.high.toFixed(2)}`, br.obIdx);
      }
      break;
    }

    case 'mitigation-block': {
      for (const mt of mitigations) {
        add(`mit_${mt.dir}_${bars[mt.obIdx].time}`, 'box', mt.dir, mt.obIdx, mt.breakIdx, mt.high, mt.low, (mt.high + mt.low) / 2, 'Mitigation Block', `Failed swing (no sweep) ${mt.low.toFixed(2)}-${mt.high.toFixed(2)}`, mt.obIdx);
      }
      break;
    }

    case 'opening-gap': {
      const barIntervalSec = Math.max(60, _tfMins * 60);
      for (let i = 1; i < bars.length; i++) {
        const dt = bars[i].time - bars[i - 1].time;
        const prevMin = getNyMinutesOfDay(bars[i - 1].time);
        const curMin = getNyMinutesOfDay(bars[i].time);
        const isSettlement = (prevMin >= 16 * 60 + 45 && prevMin <= 17 * 60 + 15 && curMin >= 17 * 60 + 55 && curMin <= 18 * 60 + 15) || dt >= Math.max(2700, barIntervalSec * 1.5);
        const gap = Math.abs(bars[i].open - bars[i - 1].close);
        if (isSettlement && gap >= 0.5) {
          const hi = Math.max(bars[i].open, bars[i - 1].close);
          const lo = Math.min(bars[i].open, bars[i - 1].close);
          const lbl = dt >= 40 * 3600 ? 'NWOG' : 'NDOG';
          add(`og_${bars[i].time}`, 'box', bars[i].open >= bars[i - 1].close ? 'bull' : 'bear', i - 1, i, hi, lo, (hi + lo) / 2, lbl, `${lbl} ${lo.toFixed(2)}-${hi.toFixed(2)} (CE ${((hi + lo) / 2).toFixed(2)})`);
        }
      }
      break;
    }

    case 'pd-array-matrix': {
      for (const f of fvgs) {
        const leg = fvgAnchorLeg(f, highs, lows, 15, 25, bars.length - 1);
        if (!leg) continue;
        add(`dr_${f.dir[0]}_${bars[leg.a.idx].time}`, 'fib', f.dir, leg.a.idx, leg.b.idx, leg.hi, leg.lo, (leg.hi + leg.lo) / 2, 'Dealing Range 50%', `Swing ${leg.lo.toFixed(2)}-${leg.hi.toFixed(2)} (50% EQ ${((leg.hi + leg.lo) / 2).toFixed(2)})`);
      }
      const { hi, lo, hiIdx, loIdx } = rangeHiLo(bars);
      const sIdx = Math.min(loIdx, hiIdx);
      const eIdx = Math.max(loIdx, hiIdx);
      add(`dealing_range_${bars[sIdx].time}_${bars[eIdx].time}`, 'fib', hiIdx >= loIdx ? 'bull' : 'bear', sIdx, eIdx, hi, lo, (hi + lo) / 2, 'Dealing Range 50%', `Swing ${lo.toFixed(2)}-${hi.toFixed(2)} (50% EQ ${((hi + lo) / 2).toFixed(2)})`);
      break;
    }

    case 'ote-retracement': {
      for (const f of fvgs) {
        const leg = fvgAnchorLeg(f, highs, lows, 10, 12, bars.length - 1);
        if (!leg) continue;
        const { isBull, a, b, lo, hi } = leg;
        const span = hi - lo;
        const ote62 = isBull ? hi - span * 0.62 : lo + span * 0.62;
        const ote79 = isBull ? hi - span * 0.79 : lo + span * 0.79;
        if (bars.slice(b.idx + 1, Math.min(bars.length, b.idx + 24)).some((bar) => (isBull ? bar.low <= ote62 && bar.close >= lo : bar.high >= ote62 && bar.close <= hi))) {
          add(`ote_${f.dir[0]}_${bars[a.idx].time}`, 'fib', f.dir, a.idx, b.idx, hi, lo, isBull ? hi - span * 0.705 : lo + span * 0.705, isBull ? 'Bull OTE 0.705' : 'Bear OTE 0.705', `OTE 0.62–0.79 (${Math.min(ote62, ote79).toFixed(2)}–${Math.max(ote62, ote79).toFixed(2)})`);
        }
      }
      if (!out.length) {
        const { hi, lo, hiIdx, loIdx } = rangeHiLo(bars);
        const sIdx = Math.min(loIdx, hiIdx);
        const eIdx = Math.max(loIdx, hiIdx);
        add(`ote_leg_${bars[sIdx].time}_${bars[eIdx].time}`, 'fib', hiIdx >= loIdx ? 'bull' : 'bear', sIdx, eIdx, hi, lo, (hi + lo) / 2, 'OTE Range', `Swing ${lo.toFixed(2)}-${hi.toFixed(2)}`);
      }
      break;
    }

    case 'asia-range': {
      out.push(...groupSessionBoxes(bars, drillSlug, 'Asia Range', 'asia', '20:00-00:00 ET', (m) => isMinuteInRange(m, ASIA_WINDOW.startMin, ASIA_WINDOW.endMin)));
      break;
    }

    case 'opening-range': {
      out.push(...groupSessionBoxes(bars, drillSlug, 'Opening Range', 'or', '09:30-10:00 ET', (m) => m >= 9 * 60 + 30 && m < 10 * 60));
      break;
    }

    case 'po3-amd': {
      const seenDays = new Set<string>();
      for (let i = 4; i < bars.length - 4; i++) {
        const min = getNyMinutesOfDay(bars[i].time);
        if (min < 0 || min > 30) continue;
        const d = getNyDateIso(bars[i].time);
        if (seenDays.has(d)) continue;
        seenDays.add(d);
        const start = Math.max(0, i - 4);
        const end = Math.min(bars.length - 1, i + 12);
        const { hi, lo } = rangeHiLo(bars, start, end + 1);
        add(`amd_${d}`, 'box', 'neutral', start, end, hi, lo, bars[i].open, 'PO3 AMD', `Midnight Open ${bars[i].open.toFixed(2)} (${lo.toFixed(2)}-${hi.toFixed(2)})`, i);
      }
      if (!out.length) {
        const end = Math.max(10, Math.floor(bars.length * 0.4));
        const { hi, lo } = rangeHiLo(bars, 0, end);
        add(`amd_base_${bars[0].time}`, 'box', 'neutral', 0, end - 1, hi, lo, (hi + lo) / 2, 'AMD Base', `Accumulation base ${lo.toFixed(2)}-${hi.toFixed(2)}`, 0);
      }
      break;
    }

    case 'model-2022': {
      for (const f of fvgs) {
        if (!isInLondonOrNyAm(getNyMinutesOfDay(bars[f.idx].time))) continue;
        const hasSweep = sweeps.some((s) => s.dir === f.dir && s.sweepIdx <= f.idx && s.sweepIdx >= Math.max(0, f.idx - 25));
        const hasShift = cisds.some((c) => c.dir === f.dir && c.breakIdx <= f.idx + 3 && c.breakIdx >= Math.max(0, f.idx - 12));
        if (hasSweep && hasShift) add(`m22_${f.dir}_${bars[f.idx].time}`, 'box', f.dir, f.idx - 1, f.idx + 1, f.high, f.low, f.ce, `2022 ${f.dir === 'bull' ? 'Bull' : 'Bear'} FVG`, `Sweep + MSS FVG ${f.low.toFixed(2)}-${f.high.toFixed(2)}`, f.idx);
      }
      break;
    }

    case 'am-silver-bullet': {
      for (const f of fvgs) {
        if (!isInAmSilverBullet(getNyMinutesOfDay(bars[f.idx].time)) || f.high - f.low < 0.25) continue;
        if (sweeps.some((s) => s.dir === f.dir && s.sweepIdx <= f.idx && s.sweepIdx >= Math.max(0, f.idx - 30))) {
          add(`sb_${bars[f.idx].time}`, 'box', f.dir, f.idx - 1, f.idx + 1, f.high, f.low, f.ce, 'Silver Bullet FVG', `Silver Bullet FVG ${f.low.toFixed(2)}-${f.high.toFixed(2)}`, f.idx);
        }
      }
      break;
    }

    case 'ict-unicorn': {
      for (const br of breakers) {
        const matchFvg = fvgs.find((f) => f.dir === br.dir && f.idx >= br.obIdx && f.idx <= br.breakIdx + 6 && Math.min(br.high, f.high) > Math.max(br.low, f.low));
        if (matchFvg) {
          const hi = Math.min(br.high, matchFvg.high);
          const lo = Math.max(br.low, matchFvg.low);
          add(`uni_${bars[matchFvg.idx].time}`, 'box', matchFvg.dir, br.obIdx, matchFvg.idx + 1, hi, lo, (hi + lo) / 2, 'Unicorn Overlap', `Breaker + FVG overlap ${lo.toFixed(2)}-${hi.toFixed(2)}`, matchFvg.idx);
        }
      }
      break;
    }

    case 'judas-swing': {
      for (const s of sweeps) {
        if (!isInLondonOrNyAm(getNyMinutesOfDay(s.time))) continue;
        const oppCisd = cisds.find((c) => c.dir === s.dir && c.breakIdx >= s.sweepIdx && c.breakIdx <= s.sweepIdx + 14);
        if (oppCisd) {
          const { hi, lo } = rangeHiLo(bars, s.sweepIdx, oppCisd.breakIdx + 1);
          add(`judas_${bars[s.sweepIdx].time}`, 'box', s.dir, s.sweepIdx, oppCisd.breakIdx, hi, lo, (hi + lo) / 2, 'Judas Reversal', `Judas sweep + CISD ${lo.toFixed(2)}-${hi.toFixed(2)}`, s.sweepIdx);
        }
      }
      break;
    }

    case 'mmxm-smr': {
      for (const s of sweeps) {
        const oppCisd = cisds.find((c) => c.dir === s.dir && c.breakIdx >= s.sweepIdx && c.breakIdx <= s.sweepIdx + 14);
        const oppFvg = fvgs.find((f) => f.dir === s.dir && f.idx >= s.sweepIdx && f.idx <= s.sweepIdx + 16);
        if (oppCisd && oppFvg) {
          const endIdx = Math.min(bars.length - 1, Math.max(oppCisd.breakIdx, oppFvg.idx + 1));
          const { hi, lo } = rangeHiLo(bars, s.sweepIdx, endIdx + 1);
          add(`mmxm_${bars[s.sweepIdx].time}`, 'box', s.dir, s.sweepIdx, endIdx, hi, lo, (hi + lo) / 2, 'SMR Pivot', `SMR pivot ${lo.toFixed(2)}-${hi.toFixed(2)}`, s.sweepIdx);
        }
      }
      break;
    }

    case 'no-trade-trap': {
      break;
    }
  }

  return out;
}

export function findNoTradeTrapEpochs(
  bars: readonly OhlcvBar[],
  tfMins = 5,
): number[] {
  if (bars.length < 30) return [];
  const winLen = 24;
  const step = 12;
  const spans: number[] = [];
  const candidates: Array<{ idx: number; span: number; epoch: number }> = [];
  for (let i = 0; i + winLen <= bars.length; i += step) {
    const slice = bars.slice(i, i + winLen);
    const { hi, lo } = rangeHiLo(slice);
    const span = hi - lo;
    spans.push(span);
    candidates.push({ idx: i, span, epoch: slice[Math.floor(winLen / 2)].time });
  }
  if (!spans.length) return [];
  const sortedSpans = [...spans].sort((a, b) => a - b);
  const medianSpan = sortedSpans[Math.floor(sortedSpans.length * 0.45)];
  const strictOut: number[] = [];
  const fallbackOut: number[] = [];
  let lastStrictIdx = -100;
  let lastFallbackIdx = -100;
  for (const c of candidates) {
    if (c.span > medianSpan) continue;
    const ctxStart = Math.max(0, c.idx - 12);
    const ctxEnd = Math.min(bars.length, c.idx + winLen + 12);
    const ctxSlice = bars.slice(ctxStart, ctxEnd);
    const hasModel = detectPatternsForDrill('model-2022', ctxSlice, tfMins).length > 0;
    if (hasModel) continue;
    if (c.idx - lastFallbackIdx >= 48) {
      fallbackOut.push(c.epoch);
      lastFallbackIdx = c.idx;
    }
    const hasMss = detectPatternsForDrill('mss-choch', ctxSlice, tfMins).length > 0;
    if (!hasMss && c.idx - lastStrictIdx >= 48) {
      strictOut.push(c.epoch);
      lastStrictIdx = c.idx;
    }
  }
  return strictOut.length >= 2 ? strictOut : fallbackOut;
}

function getAllowedToolsForDrill(drillSlug: DrillSlug): {
  tools: readonly DrawingObject['tool'][];
  label: string;
} {
  switch (drillSlug) {
    case 'swing-high-low':
    case 'bos-close':
    case 'mss-choch':
    case 'cisd-delivery':
    case 'sweep-vs-breakout':
      return { tools: ['ray', 'hline'], label: 'Horizontal Ray [Alt+J] or Horizontal Line [Alt+H]' };
    case 'eqh-eql':
      return { tools: ['trend'], label: 'Trend Line [Alt+T]' };
    case 'pd-array-matrix':
    case 'ote-retracement':
      return { tools: ['fib'], label: 'Fib Retracement [Alt+F]' };
    default:
      return { tools: ['rect', 'pdarray'], label: 'Rectangle / PD Array [Alt+R]' };
  }
}

export function gradeUserDrawing(
  rawSlug: string,
  drawing: DrawingObject,
  detected: readonly DetectedPattern[],
  bars: readonly OhlcvBar[],
  tfMins = 5,
): GradeFeedback {
  const drillSlug = resolveDrillSlug(rawSlug);
  const meta = getDrillMeta(drillSlug);

  if (meta.isTrapDrill) {
    return {
      status: 'MISSING_PREREQUISITE',
      reason: 'No valid setup exists on this consolidation slice. Use "No Trade" to pass.',
    };
  }

  if (!drawing.points.length) {
    return {
      status: 'MISSING_PREREQUISITE',
      reason: 'Place a drawing on the chart to grade against the drill rules.',
    };
  }

  const allowed = getAllowedToolsForDrill(drillSlug);
  if (!allowed.tools.includes(drawing.tool)) {
    return {
      status: 'WRONG_TOOL',
      reason: `Wrong tool for ${meta.title}. Select ${allowed.label}.`,
    };
  }

  const pts = drawing.points;
  const userMinP = Math.min(...pts.map((p) => p.price));
  const userMaxP = Math.max(...pts.map((p) => p.price));
  const userMidP = (userMinP + userMaxP) / 2;
  const userMinE = Math.min(...pts.map((p) => p.epoch));
  const userMaxE = Math.max(...pts.map((p) => p.epoch));
  const barIntervalSec = Math.max(60, tfMins * 60);

  // Time-window guards using midpoint (and 1-bar left grace for 3-candle FVGs)
  const midEpoch = (userMinE + userMaxE) / 2;
  const midMin = getNyMinutesOfDay(midEpoch);
  const graceMin = getNyMinutesOfDay(userMinE + barIntervalSec);
  const inSbWin = isInAmSilverBullet(midMin) || isInAmSilverBullet(graceMin);
  const in2022Win = isInLondonOrNyAm(midMin) || isInLondonOrNyAm(graceMin);
  const winErr =
    drillSlug === 'am-silver-bullet' && !inSbWin
      ? 'AM Silver Bullet requires 10:00–11:00 ET.'
      : drillSlug === 'asia-range' && !isMinuteInRange(midMin, ASIA_WINDOW.startMin, ASIA_WINDOW.endMin)
        ? 'Asia Range spans 20:00–00:00 ET.'
        : drillSlug === 'opening-range' && (midMin < 9 * 60 + 25 || midMin > 10 * 60 + 5)
          ? 'Opening Range spans 09:30–10:00 ET.'
          : drillSlug === 'model-2022' && !in2022Win
            ? 'ICT 2022 Model requires London (02:00–05:00) or NY AM (08:30–11:00 ET).'
            : '';
  if (winErr) return { status: 'OUTSIDE_WINDOW', reason: `Placed at ${formatEpochInTz(midEpoch, 'ET')} ET — ${winErr}` };

  // Opposite-direction FVG diagnostic
  if (drillSlug === 'fvg-ce' || drillSlug === 'bearish-fvg-ce') {
    const oppTargets = detectPatternsForDrill(drillSlug === 'fvg-ce' ? 'bearish-fvg-ce' : 'fvg-ce', bars);
    if (oppTargets.some((op) => boxOverlaps(userMinP, userMaxP, userMinE, userMaxE, op, 600))) {
      return {
        status: 'WRONG_DIRECTION',
        reason:
          drillSlug === 'fvg-ce'
            ? 'You boxed a Bearish FVG (SIBI), but this drill requires a Bullish FVG (BISI: Candle 3 Low > Candle 1 High).'
            : 'You boxed a Bullish FVG (BISI), but this drill requires a Bearish FVG (SIBI: Candle 3 High < Candle 1 Low).',
      };
    }
  }

  // Rule-specific diagnostics for Breaker vs Mitigation, BOS vs Sweep, and IFVG
  const matchesValidBox = detected.some(
    (d) => d.kind === 'box' && boxOverlaps(userMinP, userMaxP, userMinE, userMaxE, d),
  );

  if (drillSlug === 'breaker-block' && !matchesValidBox) {
    if (detectPatternsForDrill('mitigation-block', bars).some((mt) => boxOverlaps(userMinP, userMaxP, userMinE, userMaxE, mt))) {
      return { status: 'MISSING_PREREQUISITE', reason: "No sweep before reversal—that's a Mitigation Block, not a Breaker Block." };
    }
  }
  if (drillSlug === 'mitigation-block' && !matchesValidBox) {
    if (detectPatternsForDrill('breaker-block', bars).some((br) => boxOverlaps(userMinP, userMaxP, userMinE, userMaxE, br))) {
      return { status: 'MISSING_PREREQUISITE', reason: "Swept prior extreme—that's a Breaker Block, not a Mitigation Block." };
    }
  }
  const lvlTol = Math.max(2, computeAtr14(bars) * 0.15);
  const matchesValidLvl = detected.some((d) => Math.abs(userMidP - d.price) <= lvlTol);
  if (drillSlug === 'bos-close' && !matchesValidLvl) {
    if (detectPatternsForDrill('sweep-vs-breakout', bars).some((sw) => Math.abs(userMidP - sw.price) <= lvlTol)) {
      return { status: 'MISSING_PREREQUISITE', reason: "Wick-only pierce without body close—that's a sweep, not a BOS." };
    }
    if (detectPatternsForDrill('mss-choch', bars).some((ms) => Math.abs(userMidP - ms.price) <= lvlTol)) {
      return { status: 'WRONG_DIRECTION', reason: "Against-trend break—that's an MSS, not a with-trend BOS." };
    }
  }
  if (drillSlug === 'sweep-vs-breakout' && !matchesValidLvl) {
    if (detectPatternsForDrill('bos-close', bars).some((bs) => Math.abs(userMidP - bs.price) <= lvlTol)) {
      return { status: 'MISSING_PREREQUISITE', reason: "Body closed outside—that's a BOS, not a sweep." };
    }
  }
  if (drillSlug === 'ifvg-reversal' && !matchesValidBox) {
    const allFvgs = [...detectPatternsForDrill('fvg-ce', bars), ...detectPatternsForDrill('bearish-fvg-ce', bars)];
    if (allFvgs.some((f) => boxOverlaps(userMinP, userMaxP, userMinE, userMaxE, f, 1e9) && !detected.some((d) => Math.abs(d.price - f.price) < 1))) {
      return { status: 'MISSING_PREREQUISITE', reason: 'Wick-only touch or unmitigated FVG—an Inversion FVG requires a candle body close through the far boundary.' };
    }
  }

  if (!detected.length) {
    return {
      status: 'MISSING_PREREQUISITE',
      reason: 'No qualifying pattern is present in this window yet. Try Random Date for another verified slice.',
    };
  }

  const atr = computeAtr14(bars);
  const exactTol = Math.max(0.15 * atr, 0.75);
  const closeTol = Math.max(0.35 * atr, 2.0);
  const isSessionBox = drillSlug === 'asia-range' || drillSlug === 'opening-range' || drillSlug === 'po3-amd';

  if (drillSlug === 'eqh-eql') {
    if (pts.length < 2) {
      return { status: 'WRONG_TOOL', reason: 'Equal Highs / Lows requires a 2-point Trend Line [Alt+T] connecting both pivots.' };
    }
    const maxSlope = Math.max(closeTol * 1.8, atr * 0.65);
    if (Math.abs(pts[0].price - pts[1].price) > maxSlope) {
      return { status: 'MISSING_PREREQUISITE', reason: 'Line is too steep/diagonal — connect two horizontal Equal Highs or Equal Lows at nearly the same price.' };
    }
  }

  if ((drillSlug === 'pd-array-matrix' || drillSlug === 'ote-retracement') && userMaxE - userMinE < barIntervalSec * 2) {
    return { status: 'MISSING_PREREQUISITE', reason: 'Single-candle vertical Fib rejected — anchor across at least 2 bars from swing origin to swing extreme.' };
  }

  let best: { pat: DetectedPattern; score: number; iou: number; hIou: number; dist: number; overshoot: number; spanBarsErr: number; leftEdgeErrBars: number } | null = null;

  for (const pat of detected) {
    let timeOk = false;
    if (drillSlug === 'swing-high-low') {
      if (Math.abs(userMinE - pat.startEpoch) <= barIntervalSec * 0.5) {
        const bar = bars[pat.startIndex];
        const distToHigh = Math.abs(userMidP - bar.high);
        const distToLow = Math.abs(userMidP - bar.low);
        const polarityOk = pat.direction === 'bear' ? distToHigh <= distToLow + 0.25 : distToLow <= distToHigh + 0.25;
        timeOk = polarityOk;
      }
    } else if (drillSlug === 'bos-close' || drillSlug === 'mss-choch' || drillSlug === 'cisd-delivery' || drillSlug === 'sweep-vs-breakout') {
      timeOk = userMinE >= pat.startEpoch - barIntervalSec * 2 && userMinE <= pat.endEpoch + barIntervalSec * 2;
    } else if (drillSlug === 'eqh-eql') {
      const epTol = barIntervalSec * 3;
      const p0Match = Math.abs(userMinE - pat.startEpoch) <= epTol && Math.abs(userMaxE - pat.endEpoch) <= epTol;
      const p0PriceOk = Math.abs(pts[0].price - pat.price) <= closeTol * 1.5 && Math.abs(pts[1].price - pat.price) <= closeTol * 1.5;
      timeOk = p0Match && p0PriceOk;
    } else if (pat.kind === 'fib') {
      const patSpanSec = Math.max(barIntervalSec * 4, pat.endEpoch - pat.startEpoch);
      const epTol = Math.max(barIntervalSec * 6, patSpanSec * 0.45);
      timeOk = Math.abs(userMinE - pat.startEpoch) <= epTol && Math.abs(userMaxE - pat.endEpoch) <= epTol;
    } else {
      const anchorTol = isSessionBox ? Math.max(barIntervalSec * 6, (pat.endEpoch - pat.startEpoch) * 0.75) : barIntervalSec * 5;
      timeOk = userMinE <= pat.endEpoch + anchorTol && userMaxE >= pat.startEpoch - anchorTol;
    }
    if (!timeOk) continue;

    if (pat.kind === 'box') {
      const ovLow = Math.max(userMinP, pat.low);
      const ovHigh = Math.min(userMaxP, pat.high);
      const ov = Math.max(0, ovHigh - ovLow);
      const union = Math.max(0.25, Math.max(userMaxP, pat.high) - Math.min(userMinP, pat.low));
      const iou = ov / union;
      const hOv = Math.max(0, Math.min(userMaxE, pat.endEpoch) - Math.max(userMinE, pat.startEpoch));
      const hUnion = Math.max(barIntervalSec, Math.max(userMaxE, pat.endEpoch) - Math.min(userMinE, pat.startEpoch));
      const hIou = hOv / hUnion;
      const targetHeight = Math.max(0.25, pat.high - pat.low);
      const userHeight = Math.max(0.25, userMaxP - userMinP);
      const overshoot = Math.max(0, (userHeight - targetHeight) / targetHeight);
      const userSpanBars = (userMaxE - userMinE) / barIntervalSec;
      const patSpanBars = Math.max(2, (pat.endEpoch - pat.startEpoch) / barIntervalSec);
      const spanBarsErr = userSpanBars - patSpanBars;
      const leftEdgeErrBars = Math.abs(userMinE - pat.startEpoch) / barIntervalSec;
      const dist = Math.abs(userMidP - pat.price);
      const score = iou * 100 + hIou * 25 - dist * 0.05;
      if (!best || score > best.score) best = { pat, score, iou, hIou, dist, overshoot, spanBarsErr, leftEdgeErrBars };
    } else if (pat.kind === 'fib') {
      const ov = Math.max(0, Math.min(userMaxP, pat.high) - Math.max(userMinP, pat.low));
      const union = Math.max(0.25, Math.max(userMaxP, pat.high) - Math.min(userMinP, pat.low));
      const iou = ov / union;
      const midErr = Math.abs(userMidP - (pat.high + pat.low) / 2);
      const patSpan = Math.max(1, pat.high - pat.low);
      const spanDiffRatio = Math.abs((userMaxP - userMinP) - patSpan) / patSpan;
      const score = iou * 100 - midErr * 0.05;
      if (!best || score > best.score) best = { pat, score, iou, hIou: 1, dist: midErr, overshoot: spanDiffRatio, spanBarsErr: 0, leftEdgeErrBars: 0 };
    } else {
      const dist = Math.abs(userMidP - pat.price);
      const score = -dist;
      if (!best || score > best.score) best = { pat, score, iou: 0, hIou: 1, dist, overshoot: 0, spanBarsErr: 0, leftEdgeErrBars: 0 };
    }
  }

  if (!best) {
    return {
      status: 'MISSING_PREREQUISITE',
      reason:
        drillSlug === 'swing-high-low'
          ? 'No 3-bar Swing High/Low at that candle/wick — click the exact center swing candle high (Swing High) or low (Swing Low).'
          : `No qualifying ${meta.title} at that candle/price. Use "1 Example" or X-Ray [X] to inspect.`,
    };
  }

  const { pat, iou, hIou, dist, overshoot, spanBarsErr, leftEdgeErrBars } = best;

  const makeSnap = (p: DetectedPattern) => ({
    startEpoch: p.startEpoch,
    endEpoch: p.endEpoch,
    high: p.high,
    low: p.low,
    price: p.price,
  });

  if (pat.kind === 'box') {
    if (isSessionBox) {
      if (iou >= 0.65 && overshoot <= 0.2 && hIou >= 0.55) {
        return {
          status: 'EXACT_MATCH',
          matchedId: pat.id,
          reason: `✓ Valid ${meta.title} · ${pat.detail} (${formatEpochInTz(pat.startEpoch, 'ET')} ET)`,
        };
      }
      if (iou >= 0.45 && hIou >= 0.25) {
        return {
          status: 'CLOSE_EDGES',
          matchedId: pat.id,
          reason: hIou < 0.55 ? 'Align left and right box edges strictly to the session time window.' : 'Tighten top and bottom edges to the session High and Low.',
          snapTarget: makeSnap(pat),
        };
      }
      return {
        status: 'MISSING_PREREQUISITE',
        reason: 'Box time span does not match the required session window.',
      };
    }

    const userSpanBars = (userMaxE - userMinE) / barIntervalSec;
    const patSpanBars = Math.max(2, (pat.endEpoch - pat.startEpoch) / barIntervalSec);
    if (userSpanBars > 45) {
      return {
        status: 'MISSING_PREREQUISITE',
        reason: 'Box is far too wide horizontally — frame only the specific pattern candles.',
      };
    }
    if (iou >= 0.65 && overshoot <= 0.2 && leftEdgeErrBars <= 3 && userSpanBars <= Math.max(patSpanBars + 20, 28)) {
      return {
        status: 'EXACT_MATCH',
        matchedId: pat.id,
        reason: `✓ Valid ${meta.title} · ${pat.detail} (${formatEpochInTz(pat.startEpoch, 'ET')} ET)`,
      };
    }
    if (iou >= 0.25) {
      const edgeHint =
        userSpanBars > Math.max(patSpanBars + 20, 28) || spanBarsErr > 20
          ? 'Box extends too far right — tighten horizontal edges around the pattern.'
          : leftEdgeErrBars > 3
            ? 'Align the left edge closer to the pattern origin candle.'
            : userMaxP > pat.high + 0.5 && userMinP < pat.low - 0.5
              ? 'Tighten both top and bottom edges to the exact inner wicks.'
              : userMaxP > pat.high + 0.5
                ? 'Right leg, but tighten the top edge down to the exact wick boundary.'
                : 'Right leg, but align the bottom edge to the exact wick boundary.';
      return { status: 'CLOSE_EDGES', matchedId: pat.id, reason: edgeHint, snapTarget: makeSnap(pat) };
    }
  } else if (pat.kind === 'fib') {
    if (iou >= 0.6 || (dist <= Math.max(0.25 * atr, 2) && overshoot <= 0.35)) {
      return {
        status: 'EXACT_MATCH',
        matchedId: pat.id,
        reason: `✓ Valid ${meta.title} · ${pat.detail} (${formatEpochInTz(pat.startEpoch, 'ET')} ET)`,
      };
    }
    if (iou >= 0.3) {
      return { status: 'CLOSE_EDGES', matchedId: pat.id, reason: `Close to ${pat.label} — snap to ${pat.low.toFixed(2)}–${pat.high.toFixed(2)}.`, snapTarget: makeSnap(pat) };
    }
  } else {
    if (dist <= exactTol) {
      return {
        status: 'EXACT_MATCH',
        matchedId: pat.id,
        reason: `✓ Valid ${meta.title} · ${pat.detail} (${formatEpochInTz(pat.startEpoch, 'ET')} ET)`,
      };
    }
    if (dist <= closeTol) {
      return { status: 'CLOSE_EDGES', matchedId: pat.id, reason: `Close to ${pat.label} — snap to ${pat.price.toFixed(2)}.`, snapTarget: makeSnap(pat) };
    }
  }

  return {
    status: 'MISSING_PREREQUISITE',
    reason: `No qualifying ${meta.title} target at that price. Use "1 Example" or check the Lesson Guide.`,
  };
}

function lowerBoundEpoch(bars: readonly OhlcvBar[], epoch: number): number {
  let lo = 0;
  let hi = bars.length - 1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (bars[mid].time < epoch) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}

/**
 * Universal whole-chart on-the-fly grading: extracts the local context window
 * `[startBarIdx - 50 .. endBarIdx + 15]` around the user's drawing timestamps from
 * the full continuous chart bars, runs the active concept's detector, and grades immediately.
 */
export function evaluateDrawingOnChart(
  rawSlug: string,
  drawing: DrawingObject,
  fullBars: readonly OhlcvBar[],
  tfMins = 5,
  _visibleRange?: { startIndex: number; endIndex: number } | null,
): GradeFeedback {
  const drillSlug = resolveDrillSlug(rawSlug);
  const meta = getDrillMeta(drillSlug);

  if (!fullBars.length) {
    return {
      status: 'MISSING_PREREQUISITE',
      reason: 'Chart candles are still loading.',
    };
  }
  if (!drawing.points.length) {
    return {
      status: 'MISSING_PREREQUISITE',
      reason: 'Place a drawing on the chart to grade against the drill rules.',
    };
  }

  const minE = Math.min(...drawing.points.map((p) => p.epoch));
  const maxE = Math.max(...drawing.points.map((p) => p.epoch));
  const startBarIdx = lowerBoundEpoch(fullBars, minE);
  const endBarIdx = lowerBoundEpoch(fullBars, maxE);
  const sliceStart = Math.max(0, startBarIdx - 120);
  const sliceEnd = Math.min(fullBars.length, endBarIdx + 120);
  const localBars = fullBars.slice(sliceStart, sliceEnd);

  if (meta.isTrapDrill) {
    return gradeUserDrawing(drillSlug, drawing, [], localBars, tfMins);
  }

  const localDetected = detectPatternsForDrill(drillSlug, localBars, tfMins);
  return gradeUserDrawing(drillSlug, drawing, localDetected, localBars, tfMins);
}

export function buildXrayOverlays(
  drillSlug: string,
  detected: readonly DetectedPattern[],
  caughtIds: ReadonlySet<string>,
  visibleStartEpoch: number,
  visibleEndEpoch: number,
): { overlays: ChartOverlay[]; caught: number; total: number } {
  const allVisible = detected.filter(
    (p) => p.endEpoch >= visibleStartEpoch && p.startEpoch <= visibleEndEpoch,
  );
  let visible = allVisible;
  if (resolveDrillSlug(drillSlug) === 'pd-array-matrix' && visible.length > 4) {
    visible = [...visible].sort((a, b) => b.high - b.low - (a.high - a.low)).slice(0, 4);
  } else if (visible.length > 12) {
    const caughtItems = visible.filter((p) => caughtIds.has(p.id));
    const uncaughtItems = visible.filter((p) => !caughtIds.has(p.id));
    const step = Math.max(1, Math.ceil(uncaughtItems.length / Math.max(1, 12 - caughtItems.length)));
    const sampled = uncaughtItems.filter((_, i) => i % step === 0).slice(0, Math.max(0, 12 - caughtItems.length));
    visible = [...caughtItems, ...sampled];
  }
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
