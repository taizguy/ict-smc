export type DeliveryModuleId =
  | 'killzones-clock'
  | 'ote-calculator'
  | 'opening-range-gaps'
  | 'judas-planner'
  | 'bias-profiles'
  | 'pd-dealing-range';

export interface DeliveryChapterRef {
  slug: string;
  title: string;
  role: string;
}

export interface DeliverySpecRow {
  label: string;
  value: string;
  note?: string;
}

export interface DeliveryModuleGuide {
  id: DeliveryModuleId;
  shortLabel: string;
  title: string;
  subtitle: string;
  mechanism: string;
  protocol: string[];
  exactSpecs: DeliverySpecRow[];
  invalidation: string[];
  chapters: DeliveryChapterRef[];
}

export const DELIVERY_MODULES: readonly DeliveryModuleGuide[] = [
  {
    id: 'killzones-clock',
    shortLabel: 'Killzones',
    title: 'Killzones & Macro Clock',
    subtitle: 'NY Eastern Time (ET) session liquidity windows and 20-minute algorithmic macros',
    mechanism:
      'Price delivery on Nasdaq-100 (NDX100 / NQ) concentrates volatility, liquidity sweeps, and displacement inside fixed New York Eastern Time (ET) windows rather than distributing evenly across 24 hours. Institutional order-flow transitions occur when overnight Asia (20:00–00:00 ET) and London (02:00–05:00 ET) ranges hand off into the New York AM equity open (08:30–11:00 ET) and afternoon session (13:30–16:00 ET). Inside these sessions, 20-minute macro windows mark recurring algorithmic repricing intervals toward resting Buyside or Sellside liquidity.',
    protocol: [
      'Anchor your chart strictly to America/New_York (ET) so Daylight Saving Time transitions never shift session boundaries.',
      'Mark the Asia Range (20:00–00:00 ET) and London Killzone (02:00–05:00 ET) highs and lows before 08:30 ET.',
      'Focus primary execution on the NY AM Killzone for Indices (08:30–11:00 ET) and the NY AM Silver Bullet (10:00–11:00 ET).',
      'Watch the 20-minute macro windows (08:50–09:10, 09:50–10:10, 10:50–11:10 ET) for liquidity sweeps followed by Fair Value Gap displacement.',
      'Stand aside during NY Lunch (12:00–13:30 ET) unless a clean NY PM Killzone (13:30–16:00 ET) expansion develops.',
    ],
    exactSpecs: [
      { label: 'Asia Range', value: '20:00–00:00 ET', note: 'Initial overnight liquidity boundaries' },
      { label: 'London Killzone', value: '02:00–05:00 ET', note: 'Early macro 02:33–03:00 ET' },
      { label: 'NY AM Killzone (Indices)', value: '08:30–11:00 ET', note: 'Primary NDX100 / NQ / ES window' },
      { label: 'NY Silver Bullet AM', value: '10:00–11:00 ET', note: 'First-hour post-equity open FVG' },
      { label: 'NY Lunch', value: '12:00–13:30 ET', note: 'Low-probability consolidation window' },
      { label: 'NY PM Killzone', value: '13:30–16:00 ET', note: 'PM Silver Bullet 14:00–15:00 ET' },
      { label: 'Macro Windows', value: 'xx:50–xx:10 ET', note: '20-minute repricing bursts' },
    ],
    invalidation: [
      'Do not apply Forex NY AM hours (07:00–10:00 ET) to Nasdaq-100 index futures without accounting for the 08:30 ET macro release and 09:30 ET cash open.',
      'Avoid initiating fresh trend entries inside NY Lunch (12:00–13:30 ET) when morning expansion has already reached its daily ADR/target.',
      'Skip scheduled high-impact news releases (CPI, NFP, FOMC) until post-release spread and candle structure normalize.',
    ],
    chapters: [
      { slug: 'chart-setup-new-york-time', title: 'Chart Setup: New York Time, Sessions and Data Feeds', role: 'Timezone & feed alignment' },
      { slug: 'time-and-session-liquidity-the-global-clock', title: 'Trading Sessions: Time and Liquidity', role: 'Global session handoffs' },
      { slug: 'kill-zones-explained', title: 'Kill Zones: London, New York and Asia Windows', role: 'Core killzone definitions' },
      { slug: 'asian-range-london-open', title: 'The Asian Range and the London Open', role: 'Overnight range framing' },
      { slug: 'ict-lunch-afternoon-session-models', title: 'New York Open, Lunch and Afternoon Models', role: 'Lunch & PM transitions' },
      { slug: 'intraday-macro-windows', title: 'Intraday Macros: Short Time Windows Inside Sessions', role: '20-minute macro timing' },
    ],
  },
  {
    id: 'ote-calculator',
    shortLabel: 'OTE & Risk',
    title: 'OTE & Fee-Aware Risk Calculator',
    subtitle: 'Optimal Trade Entry (0.62–0.79) retracements with whole-contract NQ/MNQ sizing',
    mechanism:
      'Optimal Trade Entry (OTE) measures deep retracements inside a verified impulse leg between 61.8% and 78.6%, centered on the 70.5% sweet spot. Entering in deep discount (for longs) or deep premium (for shorts) compresses stop-loss distance relative to the opposing swing target, improving planned Risk-to-Reward. Accurate position sizing must account for instrument tick/point multipliers, whole-contract rounding (floor), and round-turn exchange/brokerage commissions.',
    protocol: [
      'Confirm a displacement leg that breaks market structure (BOS or MSS) and leaves a Fair Value Gap.',
      'Draw the Fib Retracement tool on the chart from the impulse origin to the impulse extreme.',
      'Check whether the 0.62, 0.705, and 0.79 levels overlap with an unmitigated FVG or Order Block.',
      'Anchor your invalidation stop beyond the impulse origin (0.00 / 1.00 swing extreme) rather than inside the retracement.',
      'Select NQ ($20/pt, $4.00 RT fee) or MNQ ($2/pt, $1.20 RT fee) and round contracts down to whole integers within your cash risk budget.',
    ],
    exactSpecs: [
      { label: 'Equilibrium', value: '0.500 (50.0%)', note: 'Minimum Premium/Discount threshold' },
      { label: 'OTE Zone', value: '0.620 – 0.790', note: '61.8% to 78.6% retracement' },
      { label: 'OTE Sweet Spot', value: '0.705 (70.5%)', note: 'Midpoint of 0.62 and 0.79' },
      { label: 'E-mini Nasdaq (NQ)', value: '$20 / pt · $4.00 RT', note: 'Tick size 0.25 ($5.00/tick)' },
      { label: 'Micro E-mini (MNQ)', value: '$2 / pt · $1.20 RT', note: 'Tick size 0.25 ($0.50/tick)' },
      { label: 'Contract Sizing', value: 'floor(Risk$ / (StopPts × $/pt + Fee))', note: 'Never exceed max cash risk' },
    ],
    invalidation: [
      'A price close beyond the impulse origin invalidates the OTE leg and cancels pending limit orders.',
      'If stop distance × contract multiplier + round-turn fee exceeds your maximum cash risk for 1 MNQ, stand aside.',
      'Do not apply OTE ratios to a sideways chop leg that lacks displacement or a structural break.',
    ],
    chapters: [
      { slug: 'optimal-trade-entry-ote', title: 'Optimal Trade Entry (OTE): Fib Zones Inside a Range', role: '0.62 / 0.705 / 0.79 math' },
      { slug: 'risk-management-basics', title: 'Risk Management: Risk per Trade, Size and Drawdown', role: 'Cash risk & drawdown limits' },
      { slug: 'risk-reward-expectancy', title: 'Risk-to-Reward and Expectancy: The Math of a Setup', role: 'Fee-adjusted expectancy' },
      { slug: 'stop-placement-invalidation', title: 'Stop Placement and Trade Invalidation', role: 'Structural stop rules' },
      { slug: 'core-content-month-2-growing-small-accounts', title: 'Small Accounts: Risk Math and Growth Limits', role: 'Micro sizing discipline' },
    ],
  },
  {
    id: 'opening-range-gaps',
    shortLabel: 'OR & Gaps',
    title: 'Opening Range, NDOG/NWOG & 09:31 FVG',
    subtitle: '09:30–10:00 ET cash open framing, opening gaps, and First Presented FVG',
    mechanism:
      'The New York equity cash open at 09:30 ET injects concentrated institutional volume into Nasdaq-100 futures. Comparing the 09:30 ET open against the prior day settlement (New Day Opening Gap / NDOG) or Friday settlement (New Week Opening Gap / NWOG) establishes immediate equilibrium magnets, while the 09:30–10:00 ET Opening Range and the very first Fair Value Gap printed after 09:31 ET often define the morning directional bias.',
    protocol: [
      'Mark the NDOG (prior 17:00 ET close to 18:00 ET reopen) or RTH gap (prior 16:00 ET close to 09:30 ET open) and its 50% midpoint.',
      'Observe the 07:00–09:00 ET pre-market range to identify untouched morning BSL/SSL pools.',
      'At 09:30–10:00 ET, record the Opening Range High, Low, and 50% midpoint.',
      'Track the First Presented FVG printed after 09:31 ET on the 1m chart for early institutional sponsorship.',
      'Project the Opening Range levels onto the canvas to monitor whether price accepts above/below or rebalances the gap.',
    ],
    exactSpecs: [
      { label: 'Pre-Market Window', value: '07:00–09:00 ET', note: 'Early NY futures liquidity build' },
      { label: 'Cash Equity Open', value: '09:30 ET', note: 'NYSE / NASDAQ opening bell' },
      { label: 'Opening Range (OR)', value: '09:30–10:00 ET', note: 'First 30-min High / Low / 50%' },
      { label: 'First Presented FVG', value: 'After 09:31 ET', note: 'Initial 1m imbalance post-open' },
      { label: 'Gap Midpoint', value: '50% CE of Gap', note: 'Common magnetic rebalance level' },
    ],
    invalidation: [
      'Avoid chasing the first 09:30 ET spike candle before a 1m/5m structure or FVG forms.',
      'If price whipsaws through both sides of the Opening Range during a news release, wait for the 10:00–11:00 ET Silver Bullet window.',
      'Do not treat a tiny 1–2 point gap as a major structural NDOG/NWOG magnet.',
    ],
    chapters: [
      { slug: '0930-am-opening-range-theory', title: 'ICT Opening Range: 9:30 to 10:00', role: '30-minute OR mechanics' },
      { slug: 'the-1st-presented-fvg-the-0931-rule', title: 'ICT First Presented FVG and First-Hour Range', role: '09:31 ET FVG study' },
      { slug: 'nq-es-premarket-session-rules-morning-engine', title: 'Pre-Market Range: NQ and ES 7–9 AM Study', role: 'Pre-market liquidity build' },
      { slug: 'opening-gap-matrices-ndog-nwog-csod', title: 'Opening Gaps: NDOG, NWOG and RTH', role: 'Gap & CE matrices' },
    ],
  },
  {
    id: 'judas-planner',
    shortLabel: 'Judas & SD',
    title: 'Judas Swing & Standard Deviation Projections',
    subtitle: 'Manipulation swing measurement and symmetric expansion targets',
    mechanism:
      'In a Power of Three (PO3) daily or session cycle—Accumulation, Manipulation, Distribution—price frequently stages a false directional run (Judas Swing) into an opposing liquidity pool before reversing into the true expansion leg. Measuring the manipulation range (or drawn rectangle) and projecting geometric multiples (-1.0× to -4.0×) provides objective, rules-based expansion benchmarks without guessing arbitrary targets.',
    protocol: [
      'Mark the overnight consolidation (Asia Range 20:00–00:00 ET) or pre-NY manipulation range using the Rectangle tool.',
      'Wait for price to sweep one side of the range during London (02:00–05:00 ET) or NY AM (08:30–11:00 ET).',
      'Confirm reversal only after a body-close Market Structure Shift (MSS) in the opposite direction.',
      'Select your manipulation Rectangle (or use the auto-detected range) to project -1.5×, -2.0×, -2.5×, and -4.0× SD rays onto the chart.',
      'Align SD projection levels with untouched HTF liquidity pools (PDH/PDL or session extremes) for realistic partial/exit scaling.',
    ],
    exactSpecs: [
      { label: 'PO3 Cycle', value: 'Accumulation → Manipulation → Distribution', note: 'Intraday & daily candle anatomy' },
      { label: 'Initial Target', value: '-1.0× to -1.5×', note: 'First expansion milestone' },
      { label: 'Primary Objective', value: '-2.0× to -2.5×', note: 'Standard NY session termination zone' },
      { label: 'Extended Trend', value: '-4.0×', note: 'High-momentum directional days' },
      { label: 'Note on Multiples', value: 'Geometric range multiples', note: 'Not statistical sigma guarantees' },
    ],
    invalidation: [
      'A sweep of a range boundary without an opposing MSS body-close is continuation, not a Judas Swing.',
      'Never project -4.0× targets into a major opposing HTF liquidity level or ahead of FOMC.',
      'Geometrical multiples are reference landmarks, not guaranteed price destinations.',
    ],
    chapters: [
      { slug: 'judas-swing', title: 'Judas Swing: The Fake Move Before the Real One', role: 'Manipulation leg mechanics' },
      { slug: 'standard-deviation-projections', title: 'Standard Deviation Projections: Targets Beyond the Range', role: '-1.5 to -4.0 range math' },
      { slug: 'daily-profiles-and-intraday-power-of-three-po3', title: 'Daily Profiles and Power of Three', role: 'AMD daily structure' },
      { slug: 'candle-range-theory-crt-strategy', title: 'Candle Range Theory: Boundaries and Tests', role: 'Range boundary reactions' },
    ],
  },
  {
    id: 'bias-profiles',
    shortLabel: 'Bias & Profiles',
    title: 'Top-Down Daily Bias & Weekly Profiles',
    subtitle: 'Multi-timeframe narrative, IPDA lookbacks, weekly templates, and news risk',
    mechanism:
      'Intraday setups perform best when aligned with a clear Higher-Timeframe (HTF) Draw on Liquidity across Weekly, Daily, and 4-Hour charts. Weekly Profiles classify how Monday–Friday ranges typically unfold (such as Tuesday Low-of-Week expansion or Midweek Reversal), while 20/40/60-day IPDA lookbacks identify institutional reference highs and lows. A structured pre-session plan defines both the directional thesis and the exact condition that forces you to stand aside.',
    protocol: [
      'Inspect Daily and 4H charts to mark the nearest untouched IRL (FVG) and ERL (swing high/low) within 20/40/60 trading days.',
      'Determine the current Weekly Profile (Classic Expansion, Midweek Reversal, Seek & Destroy, or Consolidation Reversal).',
      'Check the economic calendar for high-impact USD news (CPI, NFP, FOMC, PPI) and set your News Risk status.',
      'Write down your conditional Daily Bias and the exact price level that invalidates it.',
      'Use Copy Session Plan to archive your pre-session narrative before placing any order.',
    ],
    exactSpecs: [
      { label: 'HTF Stack', value: 'Weekly → Daily → 4H → 15m → 5m/1m', note: 'Context down to execution' },
      { label: 'IPDA Lookbacks', value: '20 / 40 / 60 Trading Days', note: 'Institutional liquidity horizon' },
      { label: 'Weekly Pivot Days', value: 'Tuesday / Wednesday', note: 'Common weekly high/low formation' },
      { label: 'News Stand-Aside', value: 'CPI · NFP · FOMC', note: 'Wait for post-release structure' },
    ],
    invalidation: [
      'If Daily/4H candles are trapped inside a tight equilibrium range with conflicting wicks, downgrade bias to Neutral.',
      'During Seek & Destroy profiles, avoid holding wide swing targets; expect two-sided sweeps.',
      'Abandon the directional plan immediately if price displaces cleanly through your HTF invalidation level.',
    ],
    chapters: [
      { slug: 'daily-bias', title: 'Daily Bias: Building a Directional Plan', role: 'Conditional bias framing' },
      { slug: 'the-complete-ict-top-down-model-and-execution-blueprint', title: 'Top-Down Analysis: Context to Execution', role: 'HTF-to-LTF workflow' },
      { slug: 'the-weekly-profile-and-five-day-delivery-model', title: 'Weekly Profile: The Five-Day Range', role: 'Mon–Fri delivery cycle' },
      { slug: 'the-12-weekly-profiles', title: 'Weekly Profiles: Scenarios and Limits', role: 'Profile classification' },
      { slug: 'core-content-month-5-quarterly-shifts-and-position-trading', title: 'IPDA Lookbacks: 20, 40 and 60 Days', role: 'Lookback reference pools' },
      { slug: 'ict-chain-of-custody-of-price', title: 'Chain of Custody: Daily to Intraday Price', role: 'Order-flow handoffs' },
      { slug: 'building-market-narrative', title: 'Building a Market Narrative: Timeframe, Liquidity, Time', role: 'Coherent narrative building' },
      { slug: 'weekly-preparation-routine', title: 'Weekly Market Preparation Routine', role: 'Pre-week checklist' },
      { slug: 'ict-news-volatility-no-trade-framework', title: 'News Trading: CPI, NFP, FOMC and Volatility', role: 'No-trade & volatility rules' },
    ],
  },
  {
    id: 'pd-dealing-range',
    shortLabel: 'PD Matrix',
    title: 'PD Array Matrix & Dealing Range',
    subtitle: 'Premium vs. Discount (50% EQ) filtering and ranked institutional arrays',
    mechanism:
      'Every tradable impulse defines a Dealing Range from its swing low to its swing high, split at the exact 50% Equilibrium. Institutional buying concentrates in Discount (< 50%), while institutional selling concentrates in Premium (> 50%). Within those halves, Premium/Discount (PD) arrays follow a strict structural hierarchy—from Mitigation/Breaker Blocks and Fair Value Gaps to Order Blocks and Old Highs/Lows—preventing traders from buying into Premium or selling into Discount.',
    protocol: [
      'Mark the active Dealing Range high and low on your 15m or 1H chart to establish the 50% Equilibrium line.',
      'Draw a PD Array / Rectangle box on the chart to automatically classify whether it sits in Discount or Premium.',
      'Prioritize unmitigated arrays (fresh FVGs, Breakers, Order Blocks) over already-tapped zones.',
      'Verify that your entry array aligns with the opposing Draw on Liquidity (ERL or opposing IRL).',
      'Reject any long setup located in Premium (> 50%) or short setup located in Discount (< 50%).',
    ],
    exactSpecs: [
      { label: 'Dealing Range Split', value: '50.0% Equilibrium', note: '(Range High + Range Low) / 2' },
      { label: 'Discount Zone', value: '0.0% – 49.9%', note: 'Valid location for Long arrays' },
      { label: 'Premium Zone', value: '50.1% – 100.0%', note: 'Valid location for Short arrays' },
      { label: 'Array Hierarchy', value: 'Mitigation → Breaker → FVG/IFVG → OB → Old H/L', note: 'Ranked by structural priority' },
    ],
    invalidation: [
      'An array is considered mitigated once price has cleanly tapped its 50% CE or body boundary and reacted.',
      'Buying a bullish FVG in Premium (> 50%) exposes the stop to a routine equilibrium pullback.',
      'If the dealing range high and low are both swept without displacement, redefine the range on the higher timeframe.',
    ],
    chapters: [
      { slug: 'dealing-range-marking', title: 'Dealing Ranges: Marking the Range That Matters', role: 'Range & 50% EQ anchors' },
      { slug: 'ict-pd-array-selection-price-delivery-continuum', title: 'Premium and Discount: The PD Array Matrix', role: 'Full PD Array matrix' },
      { slug: 'pd-arrays-compared', title: 'FVG vs Order Block vs Breaker vs IFVG: Which to Use', role: 'Array selection rules' },
      { slug: 'ict-time-price-grids-quadrants-octants', title: 'Time and Price: Quadrants and Octants', role: '25% / 50% / 75% quadrants' },
      { slug: 'draw-on-liquidity', title: 'Draw on Liquidity: Choosing the Next Target', role: 'IRL to ERL targeting' },
      { slug: 'htf-liquidity-maps', title: 'Higher-Timeframe Liquidity Maps', role: 'Multi-day liquidity mapping' },
    ],
  },
] as const;

export function resolveDeliveryModuleId(tab?: string): DeliveryModuleId {
  if (!tab || tab === 'macro-clock') return 'killzones-clock';
  const match = DELIVERY_MODULES.find((m) => m.id === tab);
  return match ? match.id : 'killzones-clock';
}

export function getDeliveryModuleGuide(id: DeliveryModuleId): DeliveryModuleGuide {
  return DELIVERY_MODULES.find((m) => m.id === id) ?? DELIVERY_MODULES[0];
}
