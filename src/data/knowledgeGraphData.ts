export type StageId = 1 | 2 | 3 | 4 | 5 | 6;
export type EdgeType = 'prereq' | 'combines' | 'confused';

export type GlyphKind =
  | 'orderbook' | 'liquidity' | 'sweep' | 'bos_mss' | 'cisd' | 'dealing_range'
  | 'fvg' | 'ifvg' | 'order_block' | 'breaker' | 'ote' | 'po3' | 'killzone'
  | 'smt' | 'sd_proj' | 'model_2022' | 'silver_bullet' | 'judas' | 'unicorn'
  | 'venom' | 'mmxm' | 'risk_rr' | 'journal' | 'playbook';

export type SetupClueId =
  | 'htf_draw' | 'session_killzone' | 'intraday_macro' | 'liquidity_sweep'
  | 'mss_displacement' | 'cisd_shift' | 'fvg_zone' | 'ifvg_zone' | 'breaker_zone'
  | 'order_block_zone' | 'ote_pocket' | 'smt_divergence' | 'opening_range_break'
  | 'asian_range_raid' | 'ny_lunch' | 'red_folder_news' | 'choppy_hrlr' | 'counter_htf_bias';

export interface StageMeta { id: StageId; code: string; slug: string; title: string; subtitle: string; }
export interface RecallQuestion { prompt: string; options: [string, string, string]; correctIndex: 0 | 1 | 2; explanation: string; }
export interface ModelRecipeStep { nodeId: string; rationale: string; }
export type ToolLinkPath = '/tools/delivery-suite/' | '/tools/backtest/' | '/tools/journal/' | '/tools/profile/' | '/tools/masterclass/';

export interface KnowledgeNode {
  id: string;
  stage: StageId;
  core: boolean;
  title: string;
  shortTitle: string;
  glyph: GlyphKind;
  definition: string;
  invalidation: string;
  chapterId: number | null;
  chapterNumber: number | null;
  chapterSlug: string | null;
  glossaryPath: string | null;
  comparePath: string | null;
  chartLabDrillSlug: string | null;
  toolLink: { label: string; path: ToolLinkPath } | null;
  recall: RecallQuestion;
  recipe?: ModelRecipeStep[];
  requiredClues?: SetupClueId[];
  bonusClues?: SetupClueId[];
  conditionWarnings?: SetupClueId[];
}

export interface KnowledgeEdge { from: string; to: string; type: EdgeType; }
export interface SetupClueMeta { id: SetupClueId; group: 'context' | 'structure' | 'timing' | 'warning'; label: string; isWarning?: boolean; }

export const STAGES: StageMeta[] = [
  { id: 1, code: '01', slug: 'foundations', title: 'Foundations', subtitle: 'Mechanics & NY clock' },
  { id: 2, code: '02', slug: 'structure-liquidity', title: 'Structure & Liquidity', subtitle: 'Swings, MSS, DOL' },
  { id: 3, code: '03', slug: 'price-delivery', title: 'Price Delivery & PD Arrays', subtitle: 'FVGs, blocks, OTE' },
  { id: 4, code: '04', slug: 'time-bias-narrative', title: 'Time, Bias & Narrative', subtitle: 'PO3, killzones, SMT' },
  { id: 5, code: '05', slug: 'entry-models', title: 'Entry Models', subtitle: 'Rule-based setups' },
  { id: 6, code: '06', slug: 'risk-process-markets', title: 'Risk, Process & Markets', subtitle: 'Risk, journal, playbooks' },
];

export const PINNED_TRACE_MODEL_IDS = ['ict-2022-model', 'silver-bullet-model', 'unicorn-model', 'venom-model'] as const;

export const SETUP_CLUES: SetupClueMeta[] = [
  { id: 'htf_draw', group: 'context', label: 'HTF Draw on Liquidity' },
  { id: 'liquidity_sweep', group: 'context', label: 'Key High/Low Sweep' },
  { id: 'asian_range_raid', group: 'context', label: 'Asian Range Raid' },
  { id: 'smt_divergence', group: 'context', label: 'SMT Divergence' },
  { id: 'mss_displacement', group: 'structure', label: 'MSS + Displacement' },
  { id: 'cisd_shift', group: 'structure', label: 'CISD Open Shift' },
  { id: 'fvg_zone', group: 'structure', label: '3-Candle FVG' },
  { id: 'ifvg_zone', group: 'structure', label: 'Inverse FVG (IFVG)' },
  { id: 'breaker_zone', group: 'structure', label: 'Breaker Block' },
  { id: 'order_block_zone', group: 'structure', label: 'Order Block' },
  { id: 'ote_pocket', group: 'structure', label: 'OTE 0.62–0.79' },
  { id: 'session_killzone', group: 'timing', label: 'London / NY Killzone' },
  { id: 'intraday_macro', group: 'timing', label: '20m Intraday Macro' },
  { id: 'opening_range_break', group: 'timing', label: '09:30–10:00 Open Range' },
  { id: 'ny_lunch', group: 'warning', label: 'NY Lunch (12:00–13:30 ET)', isWarning: true },
  { id: 'red_folder_news', group: 'warning', label: 'Red-Folder News (CPI/FOMC/NFP)', isWarning: true },
  { id: 'choppy_hrlr', group: 'warning', label: 'Choppy HRLR Range', isWarning: true },
  { id: 'counter_htf_bias', group: 'warning', label: 'Counter-HTF Bias', isWarning: true },
];

type NodeTuple = [
  string, StageId, 0 | 1, string, string | null, GlyphKind, string, string,
  number | null, number | null, string | null, string | null, string | null, string | null,
  [string, ToolLinkPath] | null,
  [string, [string, string, string], 0 | 1 | 2, string],
  Array<[string, string]>?, SetupClueId[]?, SetupClueId[]?, SetupClueId[]?,
];

const CW1: SetupClueId[] = ['ny_lunch', 'red_folder_news', 'choppy_hrlr'];
const CW2: SetupClueId[] = ['ny_lunch', 'red_folder_news', 'choppy_hrlr', 'counter_htf_bias'];
const CW3: SetupClueId[] = ['choppy_hrlr', 'counter_htf_bias'];
const CW4: SetupClueId[] = ['ny_lunch', 'choppy_hrlr'];
const CW5: SetupClueId[] = ['red_folder_news', 'choppy_hrlr'];
const cSw: SetupClueId = 'liquidity_sweep', cMs: SetupClueId = 'mss_displacement', cFv: SetupClueId = 'fvg_zone', cKz: SetupClueId = 'session_killzone', cHt: SetupClueId = 'htf_draw', cSm: SetupClueId = 'smt_divergence', cOt: SetupClueId = 'ote_pocket', cBr: SetupClueId = 'breaker_zone', cOb: SetupClueId = 'order_block_zone', cIf: SetupClueId = 'ifvg_zone', cCi: SetupClueId = 'cisd_shift', cAs: SetupClueId = 'asian_range_raid', cOr: SetupClueId = 'opening_range_break', cMa: SetupClueId = 'intraday_macro';
const nFv = 'fair-value-gap', nMs = 'mss-shift', nBs = 'bsl-ssl', nKz = 'killzones', nOb = 'order-block', nBr = 'breaker-block', nSm = 'smt-divergence', nDb = 'daily-bias-engine', nTd = 'top-down-narrative', nAs = 'asian-range-london', nDi = 'displacement', nIf = 'inverse-fvg', nWp = 'weekly-profiles', nOt = 'ote-retracement', nSd = 'sd-projections', nOr = 'opening-range-0930';
const tBl: [string, ToolLinkPath] = ['Backtest Lab', '/tools/backtest/'];
const tTj: [string, ToolLinkPath] = ['Trading Journal', '/tools/journal/'];
const tMc: [string, ToolLinkPath] = ['Macro Clock', '/tools/delivery-suite/'];
const P: EdgeType = 'prereq', C: EdgeType = 'combines', X: EdgeType = 'confused';
const gMs = 'structure/market-structure-bos-mss-choch/', gLq = 'liquidity/', gIm = 'imbalances/', gTs = 'time-and-sessions/', gTm = 'trade-models/', gFn = 'foundations/', gOb = 'order-blocks/';
const kBos = 'bos-vs-mss-vs-choch', kGld = 'gold-vs-nq-es-vs-eurusd', kFvg = 'fvg-vs-ifvg', kQt = 'quarterly-theory-vs-po3', kSmt = 'smt-vs-regular-divergence', k22 = 'model-13-2022-vs-silver-bullet', kOb = 'obsidian-vs-bread-and-butter', kSc = 'scalping-vs-swing-position', kIe = 'internal-vs-external-liquidity', kJu = 'judas-swing-vs-turtle-soup', kVi = 'vi-vs-fvg-vs-void', kEn = 'enigma-vs-reaper-vs-reflection-fvg', kObB = 'ob-vs-breaker';
const tDc: [string, ToolLinkPath] = ['Delivery Suite Clock', '/tools/delivery-suite/'];

const RAW_NODES: NodeTuple[] = [
  ['market-mechanics', 1, 1, 'Market Mechanics', null, 'orderbook', 'Market orders hit resting limit depth to move price.', 'Assuming shapes move price without order flow.', 1, 1, 'what-actually-moves-price', `${gFn}order-book-market-liquidity/`, null, null, null, ['Moves price?', ['Market orders hit limits', 'Patterns', 'Passive bids'], 0, 'Aggressive orders deplete resting depth.']],
  ['order-matching', 1, 1, 'Order Matching', null, 'orderbook', 'Exchanges match bids and asks by price-time priority.', 'Assuming stops fill with zero slippage.', 2, 2, 'how-an-exchange-matches-orders', null, null, null, null, ['Triggered stop executes as:', ['Market order', 'Price freeze', 'Limit order'], 0, 'Stops seek nearest resting liquidity.']],
  ['dom-order-book', 1, 1, 'DOM & Order Book', null, 'orderbook', 'DOM shows visible resting limit bids and asks.', 'Treating DOM size as permanent when orders cancel.', 3, 3, 'the-order-book-in-depth', `${gFn}order-book-market-liquidity/`, null, null, null, ['DOM bid vanishes because:', ['Limits cancel anytime', 'London open', 'TF filter'], 0, 'Resting depth is uncommitted.']],
  ['liquidity-definition', 1, 0, 'What Is Liquidity?', 'Liquidity Basics', 'liquidity', 'Counterparty order availability with minimal slippage.', 'Equating swing highs with verified volume.', 4, 4, 'liquidity-the-most-misunderstood-word-in-trading', gLq, null, null, null, ['Swing high without DOM:', ['Inferred stop cluster', 'Exact size', 'Hard wall'], 0, 'OHLC hides resting order size.']],
  ['candlestick-basics', 1, 0, 'Candlestick Basics', 'OHLC & Wicks', 'fvg', 'Candles summarize OHLC; wicks mark rejected extremes.', 'Assuming intrabar order is visible on static OHLC.', 1006, 6, 'candlestick-basics-for-smc', null, null, null, null, ['Hidden in one OHLC bar?', ['High/low order', 'Open', 'Close vs open'], 0, 'Check LTF for intrabar sequence.']],
  ['fx-futures-cfds', 1, 1, 'FX, Futures & CFDs', 'FX / Futures / CFDs', 'orderbook', 'Futures share one exchange tape; FX/CFDs are OTC.', 'Applying futures volume blindly to CFDs.', 1007, 7, 'forex-futures-cfd-chart-differences', null, 'forex-vs-futures-vs-cfds', null, null, ['Central order book:', ['Regulated futures', 'OTC CFDs', 'Spot FX'], 0, 'CME futures clear centrally.']],
  ['ny-time-setup', 1, 1, 'NY Time Setup', null, 'killzone', 'Anchor sessions and killzones to America/New_York.', 'Using local time or fixed UTC across DST.', 1008, 8, 'chart-setup-new-york-time', gTs, null, null, tDc, ['Use America/New_York:', ['DST shifts UTC 1h', 'Hides gaps', 'EST only'], 0, 'Tracks EST/EDT automatically.']],
  ['interest-rate-triad', 1, 0, 'Interest Rate Triad', null, 'smt', 'US Treasury yields, rates, and USD drive macro flows.', 'Trading breakouts against sharp yield divergence.', 40, 61, 'core-content-month-4-advanced-pd-arrays-and-yields', `${gFn}interest-rate-triad/`, null, null, null, ['Watch yields for:', ['Macro rate spreads', '1m FVGs', 'Stops'], 0, 'Yields frame USD and index bias.']],

  ['swing-points', 2, 1, 'Swing Points', null, 'bos_mss', '3-bar fractal: center high above neighbors (or low below).', 'Marking mid-leg bars without 3-bar extremes.', 7, 9, 'what-is-a-swing-the-atom-of-structure', 'structure/', null, 'swing-high-low', null, ['3-bar swing high:', ['Center > neighbors', '3 bull bars', 'Close > open'], 0, 'Isolates a local extreme.']],
  ['internal-vs-external-structure', 2, 1, 'Internal vs External Structure', 'Internal vs External', 'dealing_range', 'External frames range; internal tracks pullbacks.', 'Treating internal pullback shifts as HTF reversals.', 1010, 10, 'internal-vs-external-structure', null, 'internal-vs-external-structure', null, null, ['Internal forms:', ['Inside external range', 'Monthly only', 'At ATH'], 0, 'Subdivides external leg.']],
  ['trend-range-transition', 2, 0, 'Trends, Ranges & Transitions', 'Trends & Ranges', 'dealing_range', 'Markets alternate between expansion and balanced ranges.', 'Applying breakout rules inside tight ranges.', 1011, 11, 'trend-range-transition', null, null, null, null, ['Breakouts in tight range:', ['Stop-outs at edges', 'Higher R:R', 'Silver Bullet'], 0, 'Ranges mean-revert.']],
  ['bos-continuation', 2, 1, 'Break of Structure (BOS)', 'BOS', 'bos_mss', 'Body close beyond a prior swing in trend direction.', 'Wick-only poke followed by close inside.', 9, 12, 'break-of-structure-bos-trend-continuation', gMs, kBos, 'bos-close', null, ['Confirms BOS:', ['Body close past swing', '1-tick wick', 'MA cross'], 0, 'Body close confirms continuation.']],
  ['choch-warning', 2, 1, 'Change of Character (CHoCH)', 'CHoCH', 'cisd', 'First counter-trend break of minor swing; early warning.', 'Entering on CHoCH alone without displacement.', 10, 13, 'change-of-character-choch-the-first-warning', gMs, kBos, 'cisd-delivery', null, ['Isolated CHoCH:', ['Early warning only', 'HTF reversal', 'Same as BOS'], 0, 'Needs displacement/MSS.']],
  ['mss-shift', 2, 1, 'Market Structure Shift (MSS)', 'MSS', 'bos_mss', 'Counter-trend break with displacement after a sweep.', 'Slow drift past minor swing with no FVG.', 11, 14, 'market-structure-shift-mss-verified-directional-shift', gMs, kBos, 'mss-choch', null, ['Makes a break MSS:', ['Sweep + displacement', 'Dojis', 'Lunch chop'], 0, 'Pairs raids with displacement.']],
  ['bos-vs-choch-vs-mss', 2, 0, 'BOS vs CHoCH vs MSS', 'BOS / CHoCH / MSS', 'bos_mss', 'BOS continues; CHoCH warns; MSS reverses with displacement.', 'Using the three labels interchangeably.', 1015, 15, 'bos-vs-choch-vs-mss', gMs, kBos, null, null, ['Trend continuation:', ['BOS', 'CHoCH', 'MSS'], 0, 'BOS continues; CHoCH/MSS counter.']],
  ['cisd-csod', 2, 1, 'CISD / Changing State of Delivery', 'CISD / CSoD', 'cisd', 'Body close through open of opposing delivery run.', 'Wick-only probe through open.', null, null, null, 'structure/changing-state-of-delivery/', 'csod-vs-mss', 'cisd-delivery', null, ['CISD anchor:', ['Close past opposing open', '50% Fib', 'Wick'], 0, 'Triggers on body close past open.']],
  ['cisd-vs-mss', 2, 0, 'CISD vs MSS', null, 'cisd', 'CISD is candle-open shift; MSS breaks swing with displacement.', 'Expecting CISD to match HTF MSS.', null, null, null, 'structure/cisd-vs-mss/', 'cisd-vs-mss', null, null, ['Triggers earlier:', ['CISD', 'Daily BOS', 'Weekly'], 0, 'Triggers at opposing open first.']],
  ['dealing-ranges', 2, 1, 'Dealing Ranges', null, 'dealing_range', 'Swing range whose 50% midpoint separates Discount/Premium.', 'Arbitrary anchors without structural origin.', 1016, 16, 'dealing-range-marking', null, kIe, 'pd-array-matrix', ['Delivery Suite OTE', '/tools/delivery-suite/'], ['Buyers look in:', ['Discount (<50%)', 'Premium (>79%)', '100% high'], 0, 'Discount improves long R:R.']],
  ['bsl-ssl', 2, 1, 'BSL & SSL Pools', 'BSL / SSL', 'liquidity', 'BSL rests above highs; SSL rests below lows.', 'Assuming every sweep must reverse.', 1017, 17, 'buyside-sellside-liquidity', `${gLq}buy-side-liquidity/`, 'bsl-vs-ssl', null, null, ['Short stops cluster:', ['Above highs (BSL)', 'Below lows (SSL)', 'At 50%'], 0, 'Short stops sit above highs.']],
  ['equal-highs-lows', 2, 1, 'Equal Highs & Lows', 'EQH / EQL', 'liquidity', 'Aligned highs/lows concentrate resting stops as draws.', 'Treating double tops/bottoms as walls.', 1018, 18, 'equal-highs-equal-lows', gLq, null, 'eqh-eql', null, ['SMC view of EQH:', ['BSL magnet', 'Hard ceiling', 'FVG'], 0, 'Attracts stop clusters above highs.']],
  ['liquidity-sweep-vs-hunt', 2, 0, 'Liquidity Sweep vs Stop Hunt', 'Sweep vs Breakout', 'sweep', 'Sweep wicks past and closes inside; breakout closes out.', 'Calling a sweep before candle close.', 1019, 19, 'liquidity-sweep-vs-stop-hunt', gLq, 'sweep-vs-breakout', 'sweep-vs-breakout', null, ['Defines sweep:', ['Wick + close inside', '3 bodies out', 'Zero spread'], 0, 'Close inside confirms raid.']],
  ['lrlr-vs-hrlr', 2, 0, 'LRLR vs HRLR', null, 'liquidity', 'LRLR runs cleanly; HRLR battles dense obstacles.', 'Expecting fast delivery through opposing blocks.', 18, 20, 'liquidity-engineering-and-liquidity-runs', `${gLq}low-resistance-liquidity-runs/`, 'sweep-vs-liquidity-run', null, null, ['LRLR leg has:', ['Unobstructed path', 'Dense chop', 'Pre-CPI'], 0, 'Few opposing structural obstacles.']],
  ['inducement', 2, 1, 'Inducement (IDM)', 'Inducement', 'sweep', 'Internal swings baiting entries before true HTF array.', 'Calling every pullback inducement after HTF shift.', 1021, 21, 'inducement-false-breakouts', `${gLq}inducement-vs-external-liquidity/`, 'idm-vs-turtle-soup', null, null, ['Wait for IDM sweep:', ['Avoid being liquidity', '10R guarantee', '1m FVG'], 0, 'Internal swings sweep before deeper entries.']],
  ['turtle-soup', 2, 0, 'Turtle Soup', null, 'sweep', 'Counter-trend fade triggered on failed breakout.', 'Body acceptance beyond swept extreme.', 60, 22, 'ict-liquidity-turtle-soup-rejection-blocks', gLq, kJu, null, null, ['Turtle Soup premise:', ['Fade failed breakout', 'Wait 3 BOS', 'Buy 20d'], 0, 'Fades failed breakouts at sweep.']],
  ['draw-on-liquidity', 2, 1, 'Draw on Liquidity (DOL)', 'Draw on Liquidity', 'liquidity', 'Primary opposing pool or imbalance price targets.', 'Holding targets after HTF draw sweeps.', 1023, 23, 'draw-on-liquidity', gLq, 'std-dev-vs-dol', null, null, ['Find DOL first to:', ['Set target', 'Replace stops', 'Lock Asia'], 0, 'Models execute into DOL target.']],
  ['htf-liquidity-maps', 2, 0, 'HTF Liquidity Maps', null, 'dealing_range', 'PDH/PDL, PWH/PWL, Monthly extremes form roadmap.', 'Trading 1m against Daily/Weekly sweeps.', 1024, 24, 'htf-liquidity-maps', gLq, kIe, null, null, ['HTF map anchors:', ['PDH/PDL & PWH/PWL', '15s wicks', 'MA cross'], 0, 'Prior day/week extremes anchor pools.']],
  ['event-volatility-hrlr', 2, 0, 'Event Volatility & Double Purge', 'Event & Double Purge', 'sweep', 'Tier-1 news often sweeps both sides before expansion.', 'Tight stops inside initial news spikes.', null, null, null, `${gLq}ict-double-purge/`, null, null, null, ['Double Purge:', ['Sweep both sides first', '2x size', 'Pairs'], 0, 'Clears both BSL and SSL first.']],

  ['imbalance-rebalancing', 3, 0, 'Imbalance & Rebalancing', 'Imbalance Basics', 'fvg', 'Fast delivery leaves thin zones markets revisit.', 'Assuming every imbalance fills 100%.', 1025, 25, 'imbalance-and-rebalancing', gIm, kVi, null, null, ['Revisit imbalances:', ['Test resting orders', '100% rule', 'Reset NY'], 0, 'Partial fills are common.']],
  ['displacement', 3, 1, 'Displacement', null, 'fvg', 'Energetic, full-bodied candles leaving FVGs.', 'Small overlapping candles without FVGs.', 5, 5, 'why-candles-form-and-how-displacement-arises', `${gIm}displacement/`, null, null, null, ['Confirms displacement:', ['Large bodies + FVGs', 'Dojis', 'Chop'], 0, 'Strong expansion with minimal overlap.']],
  ['fair-value-gap', 3, 1, 'Fair Value Gap (FVG)', 'Fair Value Gap', 'fvg', '3-candle gap where C1 and C3 wicks do not overlap.', 'Decisive body close beyond opposite edge.', 13, 26, 'fair-value-gaps-fvg-and-consequent-encroachment', `${gIm}fair-value-gap/`, kFvg, 'fvg-ce', null, ['Bullish FVG bounds:', ['C1 high to C3 low', 'C1 to C2', 'C2 to C3'], 0, 'Non-overlap between C1 high and C3 low.']],
  ['consequent-encroachment', 3, 1, 'Consequent Encroachment (CE 50%)', '50% CE', 'fvg', 'Exact 50% midpoint of FVG, gap, or wick.', 'Body close beyond far edge, not 50% touch.', 13, 26, 'fair-value-gaps-fvg-and-consequent-encroachment', `${gIm}consequent-encroachment/`, 'ote-vs-fvg', 'bearish-fvg-ce', null, ['Wick past 50% CE:', ['Valid if bodies hold', 'Invalidates', '1m only'], 0, 'Failure needs body close past outer edge.']],
  ['volume-imbalance-voids', 3, 0, 'Volume Imbalances & Voids', 'VI & Liquidity Voids', 'fvg', 'Body gap with overlapping wicks; Void is multi-bar.', 'Treating 1-tick thin gaps as key arrays.', 1027, 27, 'volume-imbalance-liquidity-void', gIm, kVi, null, null, ['Volume Imbalance:', ['Body gap, wicks touch', '5 bars', 'Weekends'], 0, 'Bodies separate while wicks overlap.']],
  ['inverse-fvg', 3, 1, 'Inverse FVG (IFVG)', 'Inverse FVG', 'ifvg', 'FVG closed through by opposing body, flipping polarity.', 'Closing back inside through inverted gap.', 14, 28, 'inverse-fair-value-gaps-ifvg-role-reversal-imbalances', `${gIm}inverse-fair-value-gap/`, kFvg, 'ifvg-reversal', null, ['Confirms bearish IFVG:', ['Close below bull FVG', 'Wick 50%', '3 dojis'], 0, 'Needs body close past opposite edge.']],
  ['order-block', 3, 1, 'Order Block (OB)', 'Order Block', 'order_block', 'Final opposing candle before displacement and break.', 'Body close beyond outer OB edge.', 15, 29, 'order-blocks-ob-and-mitigation', `${gOb}order-block/`, kObB, 'order-block', null, ['Follows OB candle:', ['Displacement + break', '20-bar chop', 'Wick'], 0, 'Displacement validates OB.']],
  ['breaker-block', 3, 1, 'Breaker Block', null, 'breaker', 'Failed OB that swept liquidity before breaking.', 'Full body close back across breaker.', 16, 30, 'breaker-blocks-trading-failed-order-blocks', `${gOb}breaker-block/`, kObB, 'breaker-block', null, ['Breaker vs Mitigation:', ['Breaker sweeps first', 'Monthly', 'Needs FVG'], 0, 'Prior sweep defines a Breaker.']],
  ['mitigation-rejection-blocks', 3, 0, 'Mitigation & Rejection Blocks', 'Mitigation / Rejection', 'breaker', 'Mitigation fails without sweep; Rejection uses wicks.', 'Body close through outer edge.', 1031, 31, 'mitigation-and-rejection-blocks', gOb, 'breaker-vs-mitigation-vs-rejection', 'mitigation-block', null, ['Rejection Block:', ['Swing wick (or 50%)', 'Inside body', 'FVG'], 0, 'Focuses on wick extreme beyond body.']],
  ['reaper-suspension-blocks', 3, 0, 'Suspension, Propulsion & Reaper', 'Suspension / Reaper', 'order_block', 'Suspension (body-gap), Propulsion (springboard), Reaper.', 'Body close violating outer block.', 55, 32, 'reaper-ifvg-and-suspension-block-advancements', `${gOb}suspension-block/`, kEn, null, null, ['Propulsion Block:', ['Dips into OB & launches', 'Gap', 'Asian high'], 0, 'Re-tests active OB and accelerates.']],
  ['pd-array-matrix', 3, 1, 'Premium / Discount Matrix', 'PD Array Matrix', 'dealing_range', 'Discount (<50%) for longs; Premium (>50%) for shorts.', 'Buying Premium near highs or shorting Discount.', 59, 33, 'ict-pd-array-selection-price-delivery-continuum', gOb, null, 'pd-array-matrix', ['Masterclass PD Arrays', '/tools/masterclass/'], ['Bullish PD array:', ['Discount (<50%)', 'Premium', 'Above high'], 0, 'Discount arrays align longs with R:R.']],
  ['ote-retracement', 3, 1, 'OTE (0.62 / 0.705 / 0.79)', 'OTE 0.62–0.79', 'ote', '62%–79% Fib retracement pocket (70.5% sweet spot).', 'Closing beyond 100% of displacement origin.', 1034, 34, 'optimal-trade-entry-ote', null, 'ote-vs-fvg', 'ote-retracement', ['OTE Calculator', '/tools/delivery-suite/'], ['0.705 in OTE:', ['Midpoint 0.62–0.79', 'Target', 'Asian 50%'], 0, 'Deep-retracement sweet spot.']],
  ['bpr-rdrb-enigma', 3, 0, 'BPR, RDRB & Enigma FVG', 'BPR / RDRB / Enigma', 'ifvg', 'Balanced Price Range (overlapping FVGs) & Enigma.', 'Body close beyond outer overlap.', 56, 35, 'rdrb-balanced-price-range-and-enigma-fvg', `${gIm}redelivered-balanced-price-range/`, kEn, null, null, ['BPR forms from:', ['Overlapping opposite FVGs', '3 lows', '4H wick'], 0, 'FVG countered by opposing FVG.']],
  ['pd-arrays-compared', 3, 0, 'PD Arrays Compared', null, 'order_block', 'FVG = speed; OB = origin; Breaker = trapped; IFVG = flipped.', 'Forcing arrays without hierarchy or bias.', 1036, 36, 'pd-arrays-compared', null, 'ob-vs-mitigation', null, null, ['Failed OB after sweep:', ['Breaker Block', 'FVG', 'Opening Gap'], 0, 'Forms after sweep and OB breach.']],
  ['opening-gap-matrix', 3, 0, 'Opening Gap Matrix (NDOG/NWOG)', 'NDOG / NWOG', 'dealing_range', 'Settlement gaps (17–18 ET daily, Fri–Sun weekly).', 'Deleting NDOG/NWOG after one overnight wick.', 50, 44, 'opening-gap-matrices-ndog-nwog-csod', `${gIm}opening-gap-matrix/`, 'ndog-vs-nwog-vs-rth-gap', 'opening-gap', null, ['NDOG timestamps (ET):', ['17:00 to 18:00', '09:30 to 10:00', '00:00 to 02:00'], 0, 'CME closes 17:00, reopens 18:00 ET.']],

  ['trading-sessions-clock', 4, 0, 'Trading Sessions Clock', 'Global Sessions', 'killzone', 'Rotates through Asia, London, NY AM, Lunch, NY PM.', 'Expecting NY velocity during rollover or lunch.', 19, 37, 'time-and-session-liquidity-the-global-clock', gTs, 'asia-vs-london-vs-ny-am', null, tDc, ['Pre-London range:', ['Asian (20–00 ET)', 'NY PM', 'NY Lunch'], 0, 'Asia forms range raided in London.']],
  ['killzones', 4, 1, 'Killzones', null, 'killzone', 'London (02–05), NY AM (08:30–11), NY PM (13:30–16 ET).', 'Trading outside killzones where chop degrades edge.', 1038, 38, 'kill-zones-explained', `${gTs}sessions-killzones/`, 'intraday-macros-vs-killzones', null, tDc, ['NY AM Killzone (ET):', ['08:30–11:00', '12:00–13:30', '17:00–19:00'], 0, 'Covers 08:30 news, 09:30 open, 10:00 SB.']],
  ['asian-range-london', 4, 1, 'Asian Range & London Open', 'Asian & London', 'po3', '20:00–00:00 ET extremes frame London sweeps & Judas.', 'If Asia >1.5x ADR, London often consolidates.', 1039, 39, 'asian-range-london-open', gTs, 'asia-vs-london-vs-ny-am', 'asia-range', ['Asian Judas Planner', '/tools/delivery-suite/'], ['If Asia expands wide:', ['London consolidates', '3x move', 'NY off'], 0, 'Over-extended Asia leaves London choppy.']],
  ['ny-lunch-afternoon', 4, 0, 'NY Lunch & Afternoon', 'NY Lunch & PM', 'killzone', 'Lunch (12–13:30 ET) traps breakouts; PM (13:30–16) resumes.', 'Fresh breakouts inside 12:00–13:30 ET Lunch chop.', 61, 40, 'ict-lunch-afternoon-session-models', `${gTs}intraday-macro-continuum/`, null, null, null, ['Avoid 12:00–13:30 ET because:', ['Thin lunch chop', 'Futures closed', 'FX only'], 0, 'Lunch retraces AM before 13:30 PM leg.']],
  ['opening-range-0930', 4, 1, '09:30 Opening Range', null, 'killzone', '09:30–10:00 ET range sets morning high/low anchors.', 'Chasing first 60s of 09:30 before structure.', 24, 41, '0930-am-opening-range-theory', `${gTm}nasdaq-session-open/`, null, 'opening-range', null, ['AM Opening Range:', ['09:30–10:00 ET', '08:00–08:30 ET', '14:00–14:30 ET'], 0, 'Captures cash-open expansion framing.']],
  ['first-presented-fvg', 4, 0, 'First Presented FVG (09:31)', '1st Presented FVG', 'fvg', 'First clean FVG after 09:31 ET following an opening sweep.', 'Using FVGs printed before 09:31 ET or in chop.', 25, 42, 'the-1st-presented-fvg-the-0931-rule', `${gIm}fair-value-gap/`, 'fpfvg-vs-regular-fvg', null, null, ['Why wait past 09:31 ET?', ['Let opening spike settle', '09:30 blocked', 'Wait London'], 0, 'Avoids noisy first-minute opening print.']],
  ['premarket-7-9am', 4, 0, 'Pre-Market 7–9 AM Range', 'Pre-Market 7–9 AM', 'dealing_range', '07:00–09:00 ET frames liquidity before 08:30 and 09:30.', 'Ignoring 08:30 ET releases sweeping pre-market highs/lows.', 48, 43, 'nq-es-premarket-session-rules-morning-engine', null, null, null, null, ['07:00–09:00 ET role:', ['Pre-market liquidity map', 'Replaces Daily', 'Bull guarantee'], 0, 'Pre-market stops are raided at NY open.']],
  ['weekly-profiles', 4, 0, 'Weekly Profiles', null, 'po3', 'Templates mapping where weekly high/low tends to form.', 'Forcing Tuesday reversal when FOMC/CPI dominates.', 20, 45, 'the-weekly-profile-and-five-day-delivery-model', null, null, null, null, ['Weekly Profiles are:', ['Conditional vs calendar', 'Fixed Tuesday rule', 'Stop substitute'], 0, 'Study templates weighed against HTF bias.']],
  ['po3-amd', 4, 1, 'Power of Three (PO3 / AMD)', 'PO3 / AMD', 'po3', 'Accumulation near open, Manipulation fakeout, Distribution.', 'Closing back inside accumulation without expansion.', 21, 47, 'daily-profiles-and-intraday-power-of-three-po3', `${gTs}power-of-three-amd/`, kQt, 'po3-amd', null, ['Bullish PO3 Manipulation:', ['False drop below open', 'Close at high', '16:00 chop'], 0, 'Engineers wick below open before Distribution.']],
  ['quadrants-octants', 4, 0, 'Time & Price Quadrants', 'Quadrants & Octants', 'dealing_range', 'Divides time/price into quarters (25%) and eighths (12.5%).', 'Trading lines without liquidity or structure.', 67, 48, 'ict-time-price-grids-quadrants-octants', null, null, null, null, ['Quadrants divide by:', ['25% increments', '10% increments', 'Random Fibs'], 0, '25%, 50%, and 75% checkpoints.']],
  ['quarterly-theory', 4, 0, 'Quarterly Theory', null, 'po3', 'Fractal AMD across Q1–Q4 of year, month, week, day, 90m.', 'Forcing Q2 manipulation when news shifts to Q3.', 1049, 49, 'quarterly-theory-seasonality', `${gTs}quarterly-shifts-ipda/`, kQt, null, null, ['Accumulation quarter:', ['Q1', 'Q3', 'Q4'], 0, 'Q1–Q4 map to A-M-D and Continuation.']],
  ['intraday-macros', 4, 1, 'Intraday Macros', null, 'killzone', '20m windows (:50–:10) where algorithmic delivery accelerates.', 'Entering on the clock without sweep or PD array.', 1050, 50, 'intraday-macro-windows', `${gTs}intraday-macro-continuum/`, 'intraday-macros-vs-killzones', null, tMc, ['Standard macro length:', ['~20 minutes', '4 hours', '30 seconds'], 0, 'Short ~20m repricing windows inside killzones.']],
  ['top-down-narrative', 4, 1, 'Top-Down Narrative', null, 'dealing_range', 'Align HTF draws with 4H/1H arrays before 5m/1m execution.', 'Executing 1m setups into opposing Daily/4H arrays.', 22, 51, 'the-complete-ict-top-down-model-and-execution-blueprint', null, null, null, null, ['Top-down sequence:', ['HTF draw → 4H/1H → LTF', '1m → Weekly', 'News → 5s'], 0, 'HTF sets destination; LTF refines timing.']],
  ['daily-bias-engine', 4, 1, 'Daily Bias Engine', 'Daily Bias', 'po3', 'Frames daily expansion via HTF DOL, PDH/PDL, and calendar.', 'Holding bias after HTF level flips with displacement.', 1052, 52, 'daily-bias', `${gTs}daily-bias-engine/`, null, null, null, ['If HTF array rejects with MSS?', ['Re-evaluate or stand aside', 'Double risk', 'Switch RSI'], 0, 'Daily bias yields to structural invalidation.']],
  ['ipda-20-40-60', 4, 0, 'IPDA 20/40/60', 'IPDA & Chain of Custody', 'dealing_range', '20-, 40-, and 60-day lookbacks plus Daily-to-intraday flow.', 'Expecting 60-day high to reverse without LTF shift.', 41, 54, 'core-content-month-5-quarterly-shifts-and-position-trading', `${gTs}quarterly-shifts-ipda/`, null, null, null, ['20/40/60 in IPDA:', ['Trading-day lookbacks', 'Killzone mins', 'Pip targets'], 0, 'Highlights active quarterly liquidity pools.']],
  ['smt-divergence', 4, 1, 'SMT Divergence', null, 'smt', 'Correlated assets diverging at a key swing extreme.', 'Using SMT outside key HTF levels or killzones.', 26, 56, 'smt-divergence-mechanics', `${gTm}smt-divergence/`, kSmt, null, null, ['Bearish NQ/ES SMT:', ['One HH, other fails', 'Both HH', 'RSI < 30'], 0, 'Non-confirmation at a key high signals weakness.']],
  ['sd-projections', 4, 1, 'SD Projections', null, 'sd_proj', 'Standard Deviation (-1, -2, -2.5, -4) targets of manipulation.', 'Projecting -4 SD blindly through opposing HTF pools.', 1057, 57, 'standard-deviation-projections', null, 'std-dev-vs-dol', null, null, ['Anchored leg for SD:', ['Manipulation / sweep leg', 'Asian mid', '1m chop'], 0, 'Projects -2 to -2.5 SD expansion targets.']],
  ['cot-intermarket-crt', 4, 0, 'COT, Intermarket & CRT', 'COT / Intermarket / CRT', 'smt', 'Commercial COT, DXY/Yields, and CRT HTF candle ranges.', 'Using weekly COT for 1m scalps without structure.', 54, 62, 'candle-range-theory-crt-strategy', `${gTm}candle-range-theory/`, 'crt-vs-amd', null, null, ['CRT focuses on:', ['Prior HTF OHLC framing LTF', '100-pip box', 'No HTF'], 0, 'Swept HTF extremes fuel LTF expansion.']],

  ['entry-model-anatomy', 5, 0, 'Entry Model Anatomy', 'Model Anatomy', 'model_2022', 'Time + Liquidity Sweep + Shift + PD Array + Invalidation.', 'Entering on a PD array without time, sweep, or stop.', 1063, 63, 'entry-model-anatomy', null, null, null, null, ['5 model elements:', ['Time, sweep, shift, array, stop', 'Indicator, hope', '5 green bars'], 0, 'Unites context, trigger, zone, exit.'], [['ny-time-setup', 'Anchor NY ET.'], [nBs, 'Locate BSL/SSL.'], [nMs, 'Sweep + MSS.'], [nFv, 'Mark PD array.'], ['entry-model-anatomy', 'Fixed stop.']], [cSw, cMs, cFv], [cKz, cHt], CW1],
  ['ict-2022-model', 5, 1, 'ICT 2022 Model', null, 'model_2022', 'Killzone sweep, displacement MSS, and entry on created FVG.', 'Body close beyond swept extreme or through entry FVG.', 36, 69, 'ict-charter-model-13-2022-youtube-model', 'trade-models/ict-2022-model/', 'model-13-2022-vs-silver-bullet', 'model-2022', ['Masterclass 2022', '/tools/masterclass/'], ['ICT 2022 sequence:', ['Sweep → MSS → FVG', 'FVG → Sweep → MSS', 'BOS → Lunch'], 0, 'Sweep and MSS precede FVG entry.'], [[nKz, 'London/NY AM KZ.'], [nBs, 'Sweep BSL/SSL.'], [nMs, 'Displacement MSS.'], [nFv, 'Mark 1m–5m FVG.'], ['ict-2022-model', 'Enter FVG; stop past sweep.']], [cKz, cSw, cMs, cFv], [cHt, cSm, cOt], CW2],
  ['silver-bullet-model', 5, 1, 'Silver Bullet Model', 'Silver Bullet', 'silver_bullet', '60m window (03–04, 10–11, 14–15 ET) FVG toward liquidity.', 'FVG outside 60m window or body close through FVG.', 1064, 64, 'silver-bullet-model', 'trade-models/silver-bullet-model/', 'model-13-2022-vs-silver-bullet', 'am-silver-bullet', tMc, ['NY AM Silver Bullet:', ['10:00–11:00 ET', '08:00–09:00 ET', '12:00–13:00 ET'], 0, '03–04, 10–11, and 14–15 ET.'], [['ny-time-setup', 'Sync NY ET.'], ['draw-on-liquidity', 'Nearest BSL/SSL.'], [nDi, '10–11 ET push.'], [nFv, 'Enter window FVG.'], ['silver-bullet-model', 'Target pool; time stop.']], [cMa, cFv, cHt], [cSw, cMs, cKz], CW1],
  ['judas-swing', 5, 1, 'Judas Swing', null, 'judas', 'False opening move past Midnight/Asia that reverses.', 'Continued displacement in the opening direction.', 1065, 65, 'judas-swing', 'time-and-sessions/power-of-three-amd/', 'judas-swing-vs-turtle-soup', 'judas-swing', ['Asian Judas Planner', '/tools/delivery-suite/'], ['Bullish Judas Swing:', ['False drop below open/Asia', 'At 15:45 ET', 'After target'], 0, 'PO3 Manipulation raiding early stops.'], [[nAs, 'Mark Asia & 00:00.'], ['po3-amd', 'False move vs bias.'], ['cisd-csod', 'CISD or MSS.'], [nFv, 'FVG/OB pullback.'], ['judas-swing', 'Hold to opposing pool.']], [cAs, cKz, cCi], [cHt, cFv, cSm], ['ny_lunch', 'choppy_hrlr', 'counter_htf_bias']],
  ['unicorn-model', 5, 1, 'Unicorn Model', null, 'unicorn', 'Overlap of a validated Breaker Block and Fair Value Gap.', 'Body close cleanly beyond the Breaker + FVG overlap.', 1066, 66, 'unicorn-model', 'order-blocks/breaker-block/', 'unicorn-vs-2022-model', 'ict-unicorn', null, ['Unicorn overlaps:', ['Breaker + FVG', 'Asia + Pivot', '2 Mitigation Blocks'], 0, 'Trapped breaker + FVG imbalance.'], [[nBs, 'Sweep extreme.'], [nBr, 'OB flips Breaker.'], [nFv, 'FVG overlaps Breaker.'], ['unicorn-model', 'Enter overlap; stop past sweep.']], [cSw, cBr, cFv], [cKz, cMs, cHt], CW1],
  ['venom-model', 5, 1, 'Venom Model', null, 'venom', '08:00–09:30 range raid, displacement MSS, and FVG/IFVG.', 'Close past raid or no displacement back inside range.', 53, 67, 'the-ict-venom-model-five-stage-delivery', 'trade-models/ict-venom-model/', 'venom-vs-silver-bullet', null, null, ['Venom reference range:', ['08:00–09:30 ET', '12:00–13:30 ET', '20:00–00:00 ET'], 0, 'Frames 08:00–09:30 ET, raids one side.'], [['premarket-7-9am', 'Mark 08:00–09:30 H/L.'], ['liquidity-sweep-vs-hunt', 'Wait clean raid.'], [nMs, 'MSS into range.'], [nIf, 'Use FVG/IFVG.'], ['venom-model', 'Target opposing pool.']], [cOr, cSw, cMs], [cFv, cIf, cSm], CW1],
  ['mmbm-mmsm', 5, 1, 'MMBM / MMSM Models', 'MMBM / MMSM', 'mmxm', 'Consolidation → HTF Array → SMR → Re-accumulation → Origin.', 'Breach of SMR extreme before reaching origin.', 33, 68, 'ict-charter-models-6-and-7-universal-models', 'trade-models/', 'mmbm-vs-mmsm', 'mmxm-smr', null, ['SMR in MMBM occurs at:', ['HTF Discount / SSL sweep', 'Original range', 'Final target'], 0, 'Pivots at HTF array toward origin.'], [['htf-liquidity-maps', 'Origin & HTF array.'], [nBs, 'Curve into sweep.'], [nMs, 'SMR with MSS.'], [nOb, 'Scale in FVG/OB.'], ['mmbm-mmsm', 'Deliver to origin.']], [cHt, cSw, cMs], [cFv, cOb, cSm], CW3],
  ['bread-and-butter', 5, 0, 'Bread-and-Butter', 'Bread & Butter', 'dealing_range', 'Clean expansion out of consolidation on FVG/OB retest.', 'Re-entry and acceptance deep inside consolidation.', 45, 70, 'core-content-month-9-consolidations-and-bread-and-butter', null, 'obsidian-vs-bread-and-butter', null, null, ['Precedes Bread-and-Butter:', ['Tight range + displacement', 'ATH spike', 'NFP purge'], 0, 'Repeatable range breaks with HTF bias.'], [['trend-range-transition', 'Tight consolidation.'], [nDi, 'Displace out.'], [nFv, 'FVG/OB retest.'], ['bread-and-butter', 'Target 1.5–2.5 SD.']], [cFv, cHt], [cKz, cOb], CW4],
  ['sick-sister', 5, 0, 'Sick Sister Strategy', 'Sick Sister', 'smt', 'Compares correlated assets to catch conditional catch-up.', 'Assuming relative weakness is an automatic short.', 57, 71, 'sick-sister-strategy-and-double-purge-framework', 'trade-models/sick-sister-strategy/', 'smt-vs-regular-divergence', null, null, ['Sick Sister caution:', ['Weakness != auto short', 'Always short laggard', 'Ignore SMT'], 0, 'In bullish HTF, laggard catches up.'], [[nSm, 'Spot laggard.'], [nBs, 'Sweep internal pool.'], [nMs, 'Confirm MSS.'], ['sick-sister', 'Trade catch-up.']], [cSm, cSw], [cMs, cFv], CW3],
  ['enigma-reaper-reflection', 5, 0, 'Enigma, Reaper & Reflection', 'Enigma / Reaper', 'ifvg', 'Nested Reaper IFVGs, Enigma body measures, reflection.', 'Body close through outer nested inversion anchor.', 68, 72, 'ict-2026-enigma-reaper-reflection-fvg', 'imbalances/ict-reaper-ifvg/', 'enigma-vs-reaper-vs-reflection-fvg', null, null, ['Reaper FVG focus:', ['Nested IFVG in breaker', 'Options expiry', '50 MA'], 0, 'Nested IFVG inside breaker after sweep.'], [[nBr, 'Sweep forms breaker.'], [nIf, 'Nested IFVG.'], ['enigma-reaper-reflection', 'First utilization.']], [cIf, cBr], [cSw, cKz], CW4],
  ['obsidian-model', 5, 0, 'Obsidian Model', null, 'order_block', 'HTF opening benchmarks paired with LTF IFVG/CISD.', 'Loss of HTF anchor close or LTF IFVG failure.', 69, 73, 'ict-2026-obsidian-model', null, 'obsidian-vs-bread-and-butter', null, null, ['Anchors Obsidian first:', ['HTF context & opens', '15s wicks', 'News guess'], 0, 'HTF anchors before LTF triggers.'], [[nTd, 'Set HTF anchors.'], ['opening-gap-matrix', 'Mark NDOG/NWOG.'], [nIf, 'LTF IFVG/CISD.'], ['obsidian-model', 'Into HTF DOL.']], [cHt, cIf], [cCi, cKz], ['red_folder_news', 'counter_htf_bias']],
  ['intraday-scalping-model', 5, 0, 'Intraday Scalping (Charter 1)', 'Intraday Scalping', 'silver_bullet', 'Session-scoped 15–30 pip/pt legs between killzone swings.', 'Over-holding through NY Lunch or opposing HTF.', 28, 74, 'ict-charter-model-1-intraday-scalping', null, 'model-1-scalp-vs-model-9-osok', null, null, ['Model 1 vs OSOK:', ['Session vs weekly', 'Holds 3 weeks', 'Identical'], 0, 'Extracts clean single-session leg.'], [[nKz, 'London/NY AM KZ.'], [nOt, 'Enter FVG/OTE.'], ['intraday-scalping-model', 'Scale at session pool.']], [cKz, cOt], [cFv, cSw], CW4],
  ['weekly-range-expansion', 5, 0, 'Weekly Expansion (Charter 2)', 'Weekly Expansion', 'po3', 'Aligns Tue/Wed entries with primary weekly expansion.', 'Break of Mon–Tue extreme against bias.', 29, 75, 'ict-charter-model-2-weekly-range-expansion', null, 'scalping-vs-swing-position', null, null, ['Primary expansion days:', ['Tue–Thu', 'Friday PM', 'Sunday open'], 0, 'Mid-week delivers weekly range.'], [[nWp, 'Frame weekly window.'], [nDb, 'Confirm daily bias.'], [nOb, '1H/15m OB in KZ.'], ['weekly-range-expansion', 'Hold for PWH/PWL.']], [cHt, cOb, cKz], [cSw, cOt], ['counter_htf_bias', 'red_folder_news']],
  ['swing-position-cot', 5, 0, 'Swing & COT (Charter 3)', 'Swing / COT', 'smt', 'Multi-week Seasonality, Commercial COT, Weekly arrays.', 'Weekly close violating HTF Order Block.', 30, 76, 'ict-charter-model-3-swing-trading-cot', null, 'scalping-vs-swing-position', null, null, ['Anchors Charter 3:', ['COT + Weekly arrays', '1m SB', 'NY Lunch'], 0, 'COT and seasonality frame swing targets.'], [['cot-intermarket-crt', 'COT & seasonality.'], ['ipda-20-40-60', '40/60d pools.'], ['pd-array-matrix', 'Daily/Weekly array.'], ['swing-position-cot', 'Manage swing.']], [cHt, cOb], [cOt, cSm], ['counter_htf_bias']],
  ['precision-osok', 5, 0, 'Precision & OSOK (Charter 8/9)', 'Precision / OSOK', 'ote', 'Targets one high-conviction weekly expansion via OTE.', 'Over-trading or breaching weekly invalidation.', 34, 77, 'ict-charter-models-8-and-9-precision-and-osok', null, 'model-1-scalp-vs-model-9-osok', null, null, ['OSOK discipline:', ['One weekly setup', '20 trades/day', 'No stops'], 0, 'Concentrates risk in one weekly leg.'], [[nWp, 'Weekly extreme.'], [nOt, '0.62–0.79 OTE.'], ['precision-osok', 'Capture weekly leg.']], [cHt, cOt, cSw], [cFv, cKz], CW3],
  ['nq-0930-open', 5, 1, 'NQ 09:30 Open & SMT', 'NQ 09:30 Open', 'venom', 'Skips 09:30 spike, uses ES/NQ SMT, trades post-open.', 'Chasing 09:30:00 candle or trading range chop.', 1094, 94, 'nq-es-session-playbook', 'trade-models/nasdaq-session-open/', 'gold-vs-nq-es-vs-eurusd', null, null, ['Pair NQ with ES:', ['Spot opening SMT', 'No FVGs on NQ', '2x size'], 0, 'ES/NQ divergence separates fakeouts.'], [[nOr, 'Skip 09:30–09:31.'], [nSm, 'Check ES/NQ SMT.'], [nMs, '1m/5m MSS + FVG.'], ['nq-0930-open', 'Enter FVG to DOL.']], [cOr, cSm, cMs], [cFv, cSw], CW5],
  ['gold-legacy', 5, 0, 'Gold Legacy (XAUUSD)', 'Gold Legacy', 'judas', 'Asian sweeps, London Fix timing, and 50% CE on Gold.', 'Tight stops inside Gold spread or against DXY.', 23, 93, 'trader-abdullah-masood-masterclass', 'trade-models/gold-legacy-smc/', 'gold-vs-nq-es-vs-eurusd', null, null, ['Common Gold sweep:', ['London/NY Asian raid', 'Sunday', 'NY Lunch'], 0, 'XAUUSD raids Asia before London/NY leg.'], [[nAs, 'Mark Asian H/L.'], [nBs, 'Sweep + 50% CE.'], [nDb, 'Align Daily Bias.'], ['gold-legacy', 'Enter with Gold stop.']], [cAs, cKz, cFv], [cHt, cMs], CW1],
  ['institutional-pricing-mega', 5, 0, 'Institutional Pricing & ATH', 'Institutional Pricing', 'sd_proj', 'Quarter levels (00/20/50/80), multi-asset, ATH Fibs.', 'Round numbers alone without PD array or shift.', 49, 58, 'market-alchemy-trading-all-time-highs-ath', 'trade-models/institutional-pricing-theory/', null, null, null, ['Project ATH targets:', ['SD / Fib extensions', '10y line', 'Random levels'], 0, 'SD/Fib extensions give ATH targets.'], [[nTd, 'Align HTF bias.'], [nSd, 'Anchor SD.'], ['institutional-pricing-mega', 'Quarter + FVG.']], [cHt, cFv], [cOt, cSm], ['counter_htf_bias']],
  ['news-options-models', 5, 0, 'News & Weekly Options', 'News & SPX Options', 'risk_rr', 'Stand aside on Tier-1 news or defined-risk SPX options.', 'Market orders before news or unhedged shorts.', 62, 78, 'ict-news-volatility-no-trade-framework', 'liquidity/event-volatility-hrlr/', null, 'no-trade-trap', null, ['Default before Tier-1:', ['Stand aside until clear', '2-tick stops', 'Max leverage'], 0, 'Wait for post-news structure stability.'], [['event-volatility-hrlr', 'Check CPI/NFP/FOMC.'], [nMs, 'Post-news MSS.'], ['news-options-models', 'Post-news or sit out.']], [cSw, cMs], [cFv, cMa], CW5],

  ['risk-drawdown', 6, 1, 'Risk & Drawdown Math', 'Risk & Drawdown', 'risk_rr', 'Fixed fractional risk (0.25%–1%) keeps drawdowns recoverable.', 'Increasing size after losses or breaching daily limits.', 1080, 80, 'risk-management-basics', null, null, null, tBl, ['Gain after -50%?', ['+100%', '+50%', '+25%'], 0, 'Drawdown recovery is asymmetric.']],
  ['rr-expectancy', 6, 1, 'R:R & Expectancy', null, 'risk_rr', '(Win%×WinR) − (Loss%×LossR) − Costs; win rate != edge.', 'Judging by win rate while ignoring loss size or costs.', 1081, 81, 'risk-reward-expectancy', null, null, null, tBl, ['35% win rate positive?', ['Yes, with larger avg R', 'No, never', 'Without stops'], 0, '35% at 3R beats 65% at 1R.']],
  ['stop-invalidation', 6, 1, 'Stop & Invalidation', null, 'risk_rr', 'Place stops where thesis fails; size to fixed dollar risk.', 'Tight stops inside noise just to force bigger lots.', 1082, 82, 'stop-placement-invalidation', null, null, null, null, ['Sets stop placement?', ['Structural invalidation', 'Fixed 5 ticks', 'Max leverage'], 0, 'Structure sets distance; sizing adjusts.']],
  ['trade-management', 6, 1, 'Trade Management', null, 'risk_rr', 'Pre-defined rules for partials, breakeven, or trailing.', 'Moving to breakeven before clearing internal obstacles.', 1083, 83, 'trade-management', null, 'partials-vs-breakeven-vs-trailing', null, null, ['Early breakeven risk:', ['Stopped on pullback', 'More risk', 'Voids FVG'], 0, 'Wait for break or first partial.']],
  ['small-accounts', 6, 0, 'Small Accounts', null, 'risk_rr', 'Survival, micro-sizing, and realistic compounding.', 'Risking 10%–20% per trade for fast flips.', 38, 84, 'core-content-month-2-growing-small-accounts', null, null, null, null, ['Small-account threat:', ['Over-leveraging', '1 micro lot', 'Journaling'], 0, 'Oversized risk causes blowups.']],
  ['when-not-to-trade', 6, 1, 'When Not to Trade', null, 'risk_rr', 'Standing aside in NY Lunch, HRLR chop, or tilt.', 'Forcing low-quality trades out of boredom.', 37, 85, 'core-content-month-1-elements-of-trade-setup', null, null, 'no-trade-trap', null, ['When is No Trade best?', ['HRLR, Lunch, red news', 'Clean 2022', 'Never'], 0, 'Skipping poor regimes is an edge.']],
  ['psychology-fomo', 6, 0, 'Psychology & FOMO', null, 'journal', 'Checklists and daily loss limits interrupt revenge trading.', 'Trading impulses after hitting a daily loss guardrail.', 1086, 86, 'trading-psychology', null, null, null, tTj, ['Revenge-trading defense:', ['Daily loss limit + step away', '2x on 1m', 'Delete plan'], 0, 'Circuit breakers stop tilt.']],
  ['trading-plan-prep', 6, 0, 'Trading Plan & Prep', 'Trading Plan', 'journal', 'Codifies one model, sessions, risk rules, weekly prep.', 'Switching models mid-week after two losses.', 1088, 88, 'building-a-trading-plan', 'trade-models/from-vision-to-execution/', null, null, ['Mastery Profile', '/tools/profile/'], ['Focus on one model?', ['Clean sample data', 'Others illegal', 'Skip R:R'], 0, 'Isolates execution from hopping.']],
  ['trade-journaling', 6, 1, 'Trade Journaling', null, 'journal', 'Logs screenshots, timing, rule adherence, and signed R.', 'Logging only winners or hiding rule-break tags.', 64, 90, 'ict-replay-journaling-one-model-study', null, null, null, tTj, ['Makes journal useful:', ['Tag rules & mistakes + R', 'Dollars only', 'Delete losers'], 0, 'Separates process from outcome.']],
  ['backtesting', 6, 1, 'Backtesting', null, 'journal', 'Blind bar-by-bar replay across >=50–100 trades with costs.', 'Hindsight cherry-picking or ignoring commissions.', 70, 91, 'ict-2026-backtesting-journaling-trade-management', null, null, null, tBl, ['Invalidates backtest:', ['Hindsight & tiny samples', 'Bar replay', 'Adding costs'], 0, 'Blind forward replay is honest.']],
  ['market-playbooks', 6, 0, 'Market Playbooks', null, 'playbook', 'Adapts sessions, buffers, ADR across Gold, NQ, FX, BTC.', 'Copying NQ stops onto Gold or Crypto unadjusted.', 1095, 95, 'forex-pairs-study', 'trade-models/mega-trades-framework/', 'gold-vs-nq-es-vs-eurusd', null, null, ['Adapt across assets?', ['Distinct peaks, spreads, ADR', 'NQ only', 'BTC weekends'], 0, 'Match buffers to volatility.']],
];

export const KNOWLEDGE_NODES: KnowledgeNode[] = RAW_NODES.map(
  ([
    id, stage, coreNum, title, shortTitle, glyph, definition, invalidation,
    chapterId, chapterNumber, chapterSlug, gloss, cmp, chartLabDrillSlug,
    tool, recallArr, recipeArr, requiredClues, bonusClues, conditionWarnings,
  ]): KnowledgeNode => ({
    id, stage, core: coreNum === 1, title, shortTitle: shortTitle || title, glyph,
    definition, invalidation, chapterId, chapterNumber, chapterSlug,
    glossaryPath: gloss ? `/tools/glossary/${gloss}` : null,
    comparePath: cmp ? `/tools/compare/${cmp}/` : null,
    chartLabDrillSlug,
    toolLink: tool ? { label: tool[0], path: tool[1] } : null,
    recall: { prompt: recallArr[0], options: recallArr[1], correctIndex: recallArr[2], explanation: recallArr[3] },
    ...(recipeArr ? { recipe: recipeArr.map(([nodeId, rationale]) => ({ nodeId, rationale })) } : {}),
    ...(requiredClues ? { requiredClues } : {}),
    ...(bonusClues ? { bonusClues } : {}),
    ...(conditionWarnings ? { conditionWarnings } : {}),
  }),
);

const RAW_EDGES: Array<[string, string, EdgeType]> = [
  ['market-mechanics', 'order-matching', P], ['order-matching', 'dom-order-book', P],
  ['dom-order-book', nBs, P], ['fx-futures-cfds', 'ny-time-setup', C],
  ['ny-time-setup', nKz, P], ['interest-rate-triad', nDb, C],
  ['swing-points', 'internal-vs-external-structure', P], ['swing-points', 'bos-continuation', P],
  ['bos-continuation', nMs, X], ['choch-warning', nMs, X],
  ['cisd-csod', nMs, C], ['cisd-csod', 'cisd-vs-mss', X],
  [nBs, 'equal-highs-lows', C], [nBs, 'liquidity-sweep-vs-hunt', P],
  ['inducement', 'turtle-soup', X], ['dealing-ranges', 'pd-array-matrix', P],
  ['draw-on-liquidity', nTd, P], ['htf-liquidity-maps', 'draw-on-liquidity', C],
  [nDi, nFv, P], [nFv, 'consequent-encroachment', P],
  [nFv, nIf, X], [nDi, nOb, P],
  [nOb, nBr, X], [nBr, 'mitigation-rejection-blocks', X],
  ['pd-array-matrix', nOt, C], [nFv, 'bpr-rdrb-enigma', C],
  ['opening-gap-matrix', 'obsidian-model', C], [nKz, 'ict-2022-model', P],
  ['intraday-macros', 'silver-bullet-model', P], [nAs, 'judas-swing', P],
  ['po3-amd', 'judas-swing', P], [nOr, 'venom-model', P],
  [nOr, 'nq-0930-open', P], [nSm, 'nq-0930-open', C],
  [nSm, 'sick-sister', P], [nBr, 'unicorn-model', P],
  [nFv, 'unicorn-model', P], [nFv, 'ict-2022-model', P],
  [nMs, 'ict-2022-model', P], [nTd, 'mmbm-mmsm', P],
  [nSd, 'institutional-pricing-mega', P], [nDb, 'gold-legacy', C],
  ['event-volatility-hrlr', 'news-options-models', P], ['ict-2022-model', 'stop-invalidation', P],
  ['silver-bullet-model', 'rr-expectancy', C], ['news-options-models', 'when-not-to-trade', C],
  ['when-not-to-trade', 'trade-journaling', C], ['risk-drawdown', 'rr-expectancy', P],
  ['stop-invalidation', 'trade-management', P], ['trade-journaling', 'backtesting', C],
  ['nq-0930-open', 'market-playbooks', C], ['gold-legacy', 'market-playbooks', C],
];

export const KNOWLEDGE_EDGES: KnowledgeEdge[] = RAW_EDGES.map(([from, to, type]) => ({ from, to, type }));

export interface ScoredModelResult {
  node: KnowledgeNode;
  requiredMet: SetupClueId[];
  requiredMissing: SetupClueId[];
  bonusMet: SetupClueId[];
  activeWarnings: SetupClueId[];
  scorePercent: number;
}

export function scoreSetupModels(selectedClues: SetupClueId[]): ScoredModelResult[] {
  const selected = new Set(selectedClues);
  return KNOWLEDGE_NODES.filter((n) => n.stage === 5 && n.requiredClues)
    .map((node) => {
      const req = node.requiredClues ?? [];
      const bonus = node.bonusClues ?? [];
      const warn = node.conditionWarnings ?? [];
      const requiredMet = req.filter((c) => selected.has(c));
      const requiredMissing = req.filter((c) => !selected.has(c));
      const bonusMet = bonus.filter((c) => selected.has(c));
      const activeWarnings = warn.filter((c) => selected.has(c));
      const reqRatio = req.length > 0 ? requiredMet.length / req.length : 0;
      const bonusBoost = bonus.length > 0 ? (bonusMet.length / bonus.length) * 15 : 0;
      const scorePercent = Math.max(0, Math.min(100, Math.round(reqRatio * 85 + bonusBoost - activeWarnings.length * 18)));
      return { node, requiredMet, requiredMissing, bonusMet, activeWarnings, scorePercent };
    })
    .sort((a, b) => b.scorePercent - a.scorePercent || b.requiredMet.length - a.requiredMet.length);
}
