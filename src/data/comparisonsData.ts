import { ConceptComparison } from '../types';
import { theinnercircletradersNewComparisons } from './theinnercircletradersComparisons';
import { comparisonsBatch1 } from './comparisonsBatch1';
import { comparisonsBatch2 } from './comparisonsBatch2';
import { comparisonsBatch3 } from './comparisonsBatch3';
import { comparisonsBatch4 } from './comparisonsBatch4';

const baseComparisons: ConceptComparison[] = [
  {
    id: 'fvg_vs_ifvg',
    title: 'Fair Value Gap (FVG) vs. Inverse Fair Value Gap (IFVG)',
    shortTitle: 'FVG vs. IFVG',
    track: 'pd-arrays',
    schematicType: 'imbalance_inversion',
    conceptA: {
      name: 'Fair Value Gap (FVG)',
      summary: 'A fresh 3-candle price imbalance acting in its original directional role (Support for Bullish, Resistance for Bearish).',
      keyPoints: [
        'Created by initial aggressive displacement',
        'Expects price to retrace into the gap and bounce/continue',
        'Represents efficient rebalancing of an untouched imbalance',
        'Invalidated when price closes with full bodies through the opposite boundary'
      ],
      idealCondition: 'First retracement into a fresh FVG aligned with Higher Timeframe trend and liquidity draw.'
    },
    conceptB: {
      name: 'Inverse Fair Value Gap (IFVG)',
      summary: 'A previously violated FVG whose role has inverted (Failed Bullish FVG becomes Bearish Resistance; Failed Bearish FVG becomes Bullish Support).',
      keyPoints: [
        'Created by the failure and decisive breach of an existing FVG',
        'Expects price to retest the broken zone from the opposite side',
        'Represents structural regime shift and collapse of previous directional demand/supply',
        'framework-selected when accompanied by a Market Structure Shift (MSS)'
      ],
      idealCondition: 'First retest of an FVG that was sliced through with strong opposite displacement following a major liquidity sweep.'
    },
    keyDifference: 'An FVG is an active imbalance respecting the original directional thesis; an IFVG is a failed imbalance providing evidence that the directional thesis has reversed.',
    commonConfusion: 'Traders often label a slight wick through an FVG as an IFVG. An IFVG strictly requires decisive candle body closes beyond the zone and structural confirmation.',
    decisionRule: 'If price bounces from the FVG, trade the FVG. If price destroys the FVG with displacement and closes beyond, flip your bias and watch for the IFVG retest.',
    diagramSnippet: 'Bullish FVG (Support) ──[Broken with displacement]──> Bearish IFVG (Resistance on retest)',
    specRows: [
      { dimension: 'Definition', conceptAValue: 'Fresh 3-candle imbalance acting in its original directional role.', conceptBValue: 'Previously violated FVG whose support/resistance role has inverted.', diff: true },
      { dimension: 'Structural Origin', conceptAValue: 'Aggressive 3-candle displacement leaving an unfilled price gap.', conceptBValue: 'Decisive candle body close beyond an existing FVG boundary.', diff: true },
      { dimension: 'Primary Role', conceptAValue: 'Supports continuation in the direction of the initial displacement.', conceptBValue: 'Marks a regime flip and offers retest entry in the opposite direction.', diff: true },
      { dimension: 'Confirmation Criterion', conceptAValue: 'Price retraces into the gap or 50% CE and rejects cleanly.', conceptBValue: 'Full candle body closes through the far edge, followed by retest.', diff: true },
      { dimension: 'Invalidation Rule', conceptAValue: 'Full candle body close beyond the opposite boundary.', conceptBValue: 'Price reclaims the original gap with a strong opposing body close.', diff: true },
      { dimension: 'Ideal Study Context', conceptAValue: 'First retracement aligned with higher-timeframe bias and draw on liquidity.', conceptBValue: 'First retest after a liquidity sweep and opposing displacement.', diff: true }
    ],
    tapeCheck: {
      prompt: 'A bullish FVG has a 1-candle lower wick pierce 2 ticks past its bottom edge, but the candle closes back inside the gap. What is its state?',
      options: [
        'Still an active Bullish FVG — wick breaches without a body close do not invert it.',
        'Immediately converted into a Bearish IFVG.',
        'Automatically becomes a Mitigation Block.'
      ],
      correctIndex: 0,
      explanation: 'An IFVG requires a decisive candle body close beyond the FVG boundary, not a mere wick excursion.'
    },
    relatedChapters: [
      { slug: 'fair-value-gaps-fvg-and-consequent-encroachment', label: 'Fair Value Gaps & CE' },
      { slug: 'inverse-fair-value-gaps-ifvg-role-reversal-imbalances', label: 'Inverse Fair Value Gaps (IFVG)' }
    ]
  },
  {
    id: 'ob_vs_breaker',
    title: 'Order Block (OB) vs. Breaker Block',
    shortTitle: 'OB vs. Breaker Block',
    track: 'pd-arrays',
    schematicType: 'ob_vs_breaker',
    conceptA: {
      name: 'Order Block (OB)',
      summary: 'The last opposing candle before significant displacement that led to a structural break, acting as the original base of momentum.',
      keyPoints: [
        'Origin of the original impulse move',
        'Acts in the same directional role as the initial displacement',
        'model-based when unmitigated and originating after a liquidity sweep',
        'Full-zone failure uses a decisive body close beyond the selected zone outer boundary; trade invalidation may be tighter'
      ],
      idealCondition: 'Fresh retracement into the last down-candle in Daily discount following an SSL sweep and bullish MSS.'
    },
    conceptB: {
      name: 'Breaker Block',
      summary: 'A failed Order Block that produced a liquidity sweep before being violated, which subsequently flips role to act as opposing support/resistance.',
      keyPoints: [
        'Originates from a previously valid Order Block that made a new high/low',
        'Price swept liquidity on the other side before smashing through the OB',
        'Capitalizes on trapped participants who bought/sold the original OB',
        'The Unicorn Model combines a Breaker Block with an overlapping Fair Value Gap'
      ],
      idealCondition: 'Retest of a former Bullish OB after price swept BSL and aggressively broke downward through the OB.'
    },
    keyDifference: 'An Order Block is the primary launchpad of a move; a Breaker Block is a launchpad that got overrun and is now used by the opposing side.',
    commonConfusion: 'Calling any broken support a breaker. A true Breaker Block MUST have created a liquidity sweep (higher high or lower low) prior to its failure.',
    decisionRule: 'Did the OB make a new high/low and sweep liquidity before failing? If yes, it is a Breaker Block on retest. If no liquidity sweep occurred, it is a Mitigation Block.',
    diagramSnippet: 'OB -> Sweeps Liquidity -> Fails with Displacement -> Becomes Breaker on Retest',
    relatedChapters: [
      { slug: 'order-blocks-ob-and-mitigation', label: 'Order Blocks & Mitigation' },
      { slug: 'breaker-blocks-trading-failed-order-blocks', label: 'Breaker Blocks' }
    ]
  },
  {
    id: 'ob_vs_mitigation',
    title: 'Order Block (OB) vs. Mitigation Block',
    shortTitle: 'OB vs. Mitigation Block',
    track: 'pd-arrays',
    schematicType: 'ob_vs_mitigation',
    conceptA: {
      name: 'Order Block (OB)',
      summary: 'Origin of an impulse move that successfully broke structure and maintains its original directional role.',
      keyPoints: [
        'Priced in the direction of the continuing or newly shifted auction',
        'Represents institutional sponsorship origin',
        'Maintains its original role (Bullish OB = Support; Bearish OB = Resistance)'
      ],
      idealCondition: 'Retracement to the origin candle in discount/premium.'
    },
    conceptB: {
      name: 'Mitigation Block',
      summary: 'A failed swing level where price FAILED to sweep external liquidity (formed a failure swing / lower high / higher low) before reversing.',
      keyPoints: [
        'Originates from a failure swing (inability to reach liquidity)',
        'Signifies market exhaustion and sudden abandonment of the trend',
        'Retested by trapped traders to minimize/mitigate losses before expansion'
      ],
      idealCondition: 'Retest of an intermediate low after an uptrend failed to make a new high and collapsed.'
    },
    keyDifference: 'Breakers sweep liquidity before failure; Mitigation Blocks FAIL to sweep liquidity before failure (exhaustion).',
    commonConfusion: 'Confusing Breakers and Mitigation Blocks. Remember: Breakers = Liquidity Swept; Mitigation Blocks = Liquidity NOT Swept (Failure Swing).',
    decisionRule: 'Check the extreme swing: if price took the old high/low before reversing, mark a Breaker. If price formed a lower high or higher low, mark a Mitigation Block.',
    diagramSnippet: 'Uptrend -> Lower High (Failure Swing) -> Breaks Low -> Mitigation Block on Retest',
    relatedChapters: [
      { slug: 'order-blocks-ob-and-mitigation', label: 'Order Blocks & Mitigation' },
      { slug: 'mitigation-and-rejection-blocks', label: 'Mitigation & Rejection Blocks' }
    ]
  },
  {
    id: 'bos_vs_mss_vs_choch',
    title: 'BOS vs. MSS vs. CHoCH',
    shortTitle: 'BOS vs. MSS vs. CHoCH',
    track: 'structure-liquidity',
    schematicType: 'bos_vs_mss',
    conceptA: {
      name: 'Break of Structure (BOS)',
      summary: 'Trend continuation event where price breaks a structural swing in the direction of the established trend.',
      keyPoints: [
        'Confirms the existing auction is intact and expanding',
        'Occurs repeatedly in strong healthy trends',
        'Never creates a new trend by itself'
      ],
      idealCondition: 'Bullish candle closing above previous Higher High during an established Daily uptrend.'
    },
    conceptB: {
      name: 'Market Structure Shift (MSS / CHoCH)',
      summary: 'Structural transition event where price decisively breaks the protected counter-swing with displacement after a liquidity event.',
      keyPoints: [
        'Signals transfer of directional control from buyers to sellers or vice versa',
        'Must be verified by displacement and candle body close',
        'Highest quality when occurring after an external liquidity sweep (BSL/SSL)'
      ],
      idealCondition: 'Decisive 5M displacement breaking the protected higher low after a PDH BSL sweep.'
    },
    keyDifference: 'BOS means "the trend continues"; CHoCH is the first warning crack; MSS is the verified transition supported by institutional displacement.',
    commonConfusion: 'Calling every 1-minute internal swing break a trend reversal. Most internal CHoCHs are simply pullbacks delivering price into higher-timeframe discount/premium.',
    decisionRule: 'Is the break with the trend? -> BOS. Is the break against the trend with weak momentum? -> Warning / Pullback (CHoCH). Is the break against the trend with violent displacement after a sweep? -> MSS.',
    diagramSnippet: 'Trend -> Higher High (BOS) -> Sweeps BSL -> Violates Protected Low with Displacement (MSS)',
    relatedChapters: [
      { slug: 'bos-vs-choch-vs-mss', label: 'BOS vs CHoCH vs MSS' },
      { slug: 'market-structure-shift-mss-verified-directional-shift', label: 'Market Structure Shift (MSS)' }
    ]
  },
  {
    id: 'sweep_vs_breakout',
    title: 'Liquidity Sweep vs. Genuine Breakout',
    shortTitle: 'Sweep vs. Breakout',
    track: 'structure-liquidity',
    schematicType: 'sweep_vs_breakout',
    conceptA: {
      name: 'Liquidity Sweep (Raid / Grab)',
      summary: 'Price pierces a key level (PDH/PDL, EQH/EQL), collects stops, and immediately rejects back inside the range with opposite displacement.',
      keyPoints: [
        'Brief, sharp excursion beyond the level (often wick-dominated on HTF)',
        'Fails to establish acceptance on the other side',
        'Followed by rapid displacement in the opposite direction and MSS',
        'Used to trap breakout traders and trigger stops'
      ],
      idealCondition: 'Asian High pierced by 10 pips at London Open, immediately prints a massive bearish engulfing candle closing back below Asian High.'
    },
    conceptB: {
      name: 'Genuine Breakout (Acceptance)',
      summary: 'Price drives through a key level with aggressive volume, closes firmly beyond the level, and establishes sustained acceptance.',
      keyPoints: [
        'Candle bodies close strongly outside the range',
        'Retests the broken level from the opposite side and holds',
        'Expands toward the next major Higher Timeframe liquidity draw',
        'Do NOT short or fade a genuine breakout with acceptance'
      ],
      idealCondition: 'Price closes 3 consecutive 15M candles above Weekly High with expanding volume and retests the level as new support.'
    },
    keyDifference: 'A Sweep rejects and reclaims the old range; a Breakout accepts and builds a new range beyond the level.',
    commonConfusion: 'Shorting every time price crosses a high assuming it is a "sweep". Always wait for the market to prove rejection via displacement before entering.',
    decisionRule: 'Did price close back inside with displacement? -> Sweep. Did price close outside and hold on retest? -> Breakout.',
    diagramSnippet: 'Sweep = High -> Wick -> Closes Below; Breakout = High -> Body Closes Above -> Retests -> Continues',
    relatedChapters: [
      { slug: 'liquidity-sweep-vs-stop-hunt', label: 'Liquidity Sweep vs Stop Hunt' }
    ]
  },
  {
    id: 'internal_vs_external_liquidity',
    title: 'Internal vs. External Range Liquidity (IRL vs ERL)',
    shortTitle: 'IRL vs. ERL',
    track: 'structure-liquidity',
    schematicType: 'irl_vs_erl',
    conceptA: {
      name: 'External Range Liquidity (ERL)',
      summary: 'Major structural swing highs and lows defining the outer boundaries of the current dealing range (e.g. Previous Week High/Low, Monthly High/Low).',
      keyPoints: [
        'The macro destination or Draw on Liquidity',
        'Visible to the entire market across higher timeframes',
        'Carries significant order density'
      ],
      idealCondition: 'Price in Daily discount targeting the unviolated Previous Week High BSL.'
    },
    conceptB: {
      name: 'Internal Range Liquidity (IRL)',
      summary: 'Minor swing highs, lows, and Fair Value Gaps residing inside the active dealing range.',
      keyPoints: [
        'Acts as intermediate steps or fuel along the journey',
        'Can be consumed sequentially without reversing the macro trend',
        'Provides intraday execution locations'
      ],
      idealCondition: 'Intraday pullback taking 15M internal SSL before continuing toward the external Daily target.'
    },
    keyDifference: 'ERL defines the macro highway destination; IRL defines the toll booths and gas stations along the road.',
    commonConfusion: 'Expecting price to reverse at every minor internal high. Internal liquidity is frequently consumed as fuel to power the move to the external target.',
    decisionRule: 'Start top-down: identify the ERL target first, then use IRL sweeps in discount/premium to find your execution entry.',
    diagramSnippet: 'External BSL [Target] <─── Internal High 1 <─── Internal High 2 <─── Price (Discount)',
    relatedChapters: [
      { slug: 'internal-vs-external-structure', label: 'Internal vs External Structure' },
      { slug: 'draw-on-liquidity', label: 'Draw on Liquidity' }
    ]
  },
  {
    id: 'model_1_scalp_vs_model_9_osok',
    title: 'ICT Charter Model 1 (Intraday Scalp) vs. Charter Model 9 (One Shot One Kill)',
    shortTitle: 'Model 1 Scalp vs. OSOK',
    track: 'execution-models',
    schematicType: 'scalp_vs_osok',
    conceptA: {
      name: 'Charter Model 1: Intraday Scalping',
      summary: 'High-velocity 10–30 pip capture strategy targeting immediate intraday imbalances and liquidity sweeps within the 20-day IPDA lookback range.',
      keyPoints: [
        'Executed primarily on 1m–5m timeframes within the London or New York Killzone',
        'Relies on Previous Day High/Low sweeps or internal session liquidity pools',
        'Targets 10 to 30 pips fixed or next intermediate FVG/Order Block',
        'Multiple setups can occur throughout the trading week'
      ],
      idealCondition: 'New York Open sweep of the London Session Low with clear 1m MSS and Bullish FVG retest targeting 20 pips.'
    },
    conceptB: {
      name: 'Charter Model 9: One Shot One Kill (OSOK)',
      summary: 'Patience-driven weekly swing execution targeting the complete expansion from Internal Range Liquidity to External Range Liquidity.',
      keyPoints: [
        'Executed with HTF Weekly/Daily direction, entering on 1H/15M charts',
        'Takes at most 1 or 2 high-conviction trades per trading week',
        'Enters at deep Discount/Premium Internal Range Liquidity (FVG or Order Block)',
        'Targets major External Range Liquidity (Weekly Highs/Lows, 75–150+ pips)'
      ],
      idealCondition: 'Weekly candle creates early-week manipulation (Tuesday Low), tags 4H Bullish FVG, and expands for the rest of the week toward unviolated Buy-Side Liquidity.'
    },
    keyDifference: 'Model 1 prioritizes turnover, speed, and intraday precision for 10–30 pips; Model 9 prioritizes patience, low trade frequency, and capturing the complete weekly candle range.',
    commonConfusion: 'Treating an OSOK setup as a fast scalp and taking early profits, or holding a Model 1 intraday scalp hoping it turns into a multi-day swing without HTF confirmation.',
    decisionRule: 'If your thesis is based on a session liquidity raid and 5m displacement -> Model 1 scalp. If your thesis is based on the weekly candle high/low formation and 4H rebalance -> Model 9 OSOK.',
    diagramSnippet: 'Model 1: 5m Sweep ──> 20-Pip FVG Target (Intraday) | Model 9: Weekly Low ──> 4H FVG ──> Weekly High (Multi-day)',
    relatedChapters: [
      { slug: 'ict-charter-model-1-intraday-scalping', label: 'Charter Model 1: Intraday Scalping' },
      { slug: 'ict-charter-models-8-and-9-precision-and-osok', label: 'Precision & OSOK' }
    ]
  },
  {
    id: 'model_13_2022_vs_silver_bullet',
    title: 'ICT 2022 Mentorship vs. Silver Bullet: Study Variants',
    shortTitle: '2022 Model vs. Silver Bullet',
    track: 'execution-models',
    schematicType: 'model_vs_window',
    conceptA: {
      name: 'ICT 2022 Mentorship Model',
      summary: 'A source-guided study of liquidity references, displacement, local structure and possible FVG retracement. The opening of the Charter Model 13 lecture explicitly connects it to the public 2022 model.',
      keyPoints: [
        'State the product, timeframe and source-specific observation window.',
        'Requires a confirmed sweep of a prominent swing high/low (BSL or SSL)',
        'Separate the initial structure crossing from later FVG completion; do not impose one universal body-close rule.',
        'Entry is taken at the FVG boundary or 50% Consequent Encroachment'
      ],
      idealCondition: 'Price sweeps Previous Day High at 09:45 AM, violently breaks a 5m swing low with a huge down-candle, leaving an FVG for a short entry.'
    },
    conceptB: {
      name: 'ICT Silver Bullet Model',
      summary: 'A time-based study model with entry windows in New York local time. The source distinguishes the available price framework from the smaller portion a trader might capture; exit need not occur within the entry hour.',
      keyPoints: [
        'Source entry windows: 03:00–04:00, 10:00–11:00 and 14:00–15:00, all New York local time with date-appropriate daylight saving.',
        'Study the likely draw on liquidity and a qualifying FVG in the selected window. Do not assume that every window supplies a setup.',
        'The introduction uses a minimum potential framework of 10 index points (40 ticks for the illustrated index futures) or 15 Forex pips. These are source study conventions, not mandatory captured profit.',
        'The source explicitly allows a position to continue beyond the entry hour under its trade plan; there is no guaranteed fill, target or completion speed.'
      ],
      idealCondition: 'At 10:05 AM NY time, following a 09:30 AM open run, price creates a clean 1m/5m FVG aligned with the Daily draw on liquidity.'
    },
    keyDifference: 'The 2022 sources discuss context and structure alongside time. A time-window variant is a separate research specification; neither label guarantees an entry or outcome.',
    commonConfusion: 'Confusing an entry window with an exit deadline, or the source’s potential framework with guaranteed captured profit. Check the original explanation before specifying either rule.',
    decisionRule: 'Choose the source, observation window and entry variant before replay. For Silver Bullet, consult the original 2023 lecture: the introduction explains framework versus captured range, and around 11:00 it distinguishes entry timing from exit timing.',
    diagramSnippet: '2022 study: context → reference → displacement → possible FVG | Time-window study: stated clock interval + predefined setup',
    relatedChapters: [
      { slug: 'ict-charter-model-13-2022-youtube-model', label: 'ICT 2022 Model' },
      { slug: 'silver-bullet-model', label: 'ICT Silver Bullet' }
    ]
  },
  {
    id: 'csod_vs_mss',
    title: 'Changing State of Delivery (CSoD) vs. Market Structure Shift (MSS)',
    shortTitle: 'CSoD vs. MSS',
    track: 'structure-liquidity',
    schematicType: 'cisd_vs_mss',
    conceptA: {
      name: 'Changing State of Delivery (CSoD)',
      summary: 'The micro-level order flow turning point where consecutive expansion candles fail and a down-close candle body closes below the open of the prior up-close candle.',
      keyPoints: [
        'Occurs immediately at the apex of a liquidity sweep into an institutional PD Array',
        'Does not require price to break a major swing high/low; operates on single candle opens',
        'Flips order book delivery from Buy-Side Imbalance (BISI) to Sell-Side Imbalance (SIBI)',
        'Offers earlier sniper execution with minimal stop-loss risk'
      ],
      idealCondition: 'NQ tags an HTF Bearish Order Block at 09:35 AM and a 1M candle immediately closes below the 19,450 open of the preceding green candle.'
    },
    conceptB: {
      name: 'Market Structure Shift (MSS)',
      summary: 'A macro structural milestone where price displaces through an established swing high or swing low with a full candle body close.',
      keyPoints: [
        'Requires a defined swing point (containing multiple candles on left and right)',
        'Signifies the formal breakdown of the intermediate trend structure',
        'Must be accompanied by displacement leaving a clear Fair Value Gap',
        'Higher confirmation reliability, but requires wider stop losses'
      ],
      idealCondition: 'Price sweeps previous day high, reverses, and completely slices through a 15M swing low with a massive red displacement bar.'
    },
    keyDifference: 'CSoD is the internal order flow gear shift (candle body closing beyond a prior candle open); MSS is the structural confirmation event (candle body breaking a distinct swing high/low).',
    commonConfusion: 'Waiting for an MSS on a 5M chart when the 1M CSoD already offered a pristine 10-point entry with a 5-point stop.',
    decisionRule: 'Use CSoD for early sniper entry at HTF PD Arrays; use MSS to confirm overall trend continuation or when trading higher timeframes.',
    diagramSnippet: 'Liquidity Sweep ──> [1M CSoD: Candle closes below prior open] ──> [5M MSS: Breaks structural swing low]',
    relatedChapters: [
      { slug: 'opening-gap-matrices-ndog-nwog-csod', label: 'Opening Gaps & CSoD' },
      { slug: 'market-structure-shift-mss-verified-directional-shift', label: 'Market Structure Shift' }
    ]
  },
  {
    id: 'ndog_vs_fvg',
    title: 'New Day Opening Gap (NDOG) vs. Regular Fair Value Gap (FVG)',
    shortTitle: 'NDOG vs. Regular FVG',
    track: 'time-narrative',
    schematicType: 'gap_vs_fvg',
    conceptA: {
      name: 'New Day Opening Gap (NDOG)',
      summary: 'The inter-session discontinuity between the 17:00 ET daily futures close and the 18:00 ET electronic re-open.',
      keyPoints: [
        'Created by non-trading settlement maintenance windows, not continuous order flow',
        'Retains algorithmic memory throughout the entire following trading day and week',
        'The 50% Consequent Encroachment (CE) acts as a primary magnetic pivot for the 09:30 AM open',
        'Remains valid even if electronic overnight trading prints candles across it'
      ],
      idealCondition: 'NQ 09:30 AM Judas swing dumps directly into the 50% CE of the NDOG, wicks it cleanly, and launches into the morning trend.'
    },
    conceptB: {
      name: 'Regular Fair Value Gap (FVG)',
      summary: 'A three-candle price imbalance created during active continuous trading by aggressive one-sided displacement.',
      keyPoints: [
        'Formed by the non-overlap between Candle 1 High/Low and Candle 3 Low/High',
        'Represents inefficient liquidity delivery during an intraday expansion leg',
        'Typically mitigated and balanced within 1 to 5 subsequent price swings',
        'Invalidated when candle bodies close completely through the gap boundaries'
      ],
      idealCondition: 'A 5M displacement candle following an MSS leaves a clean 4-point gap between Candle 1 and Candle 3.'
    },
    keyDifference: 'An NDOG is an inter-session settlement gap that anchors the daily template regardless of overnight candle overlap; an FVG is a continuous 3-candle imbalance that seeks prompt rebalancing.',
    commonConfusion: 'Deleting an NDOG because overnight price traded through it. The CME algorithm permanently logs the 17:00-18:00 coordinates as a primary intraday reference.',
    decisionRule: 'Frame your macro session bias and Judas swing reaction using NDOG 50% CE; use intraday FVGs for precise limit order entry timing.',
    diagramSnippet: 'NDOG: 17:00 Close ──[1 Hour Settlement Gap]──> 18:00 Open | FVG: Candle 1 ──[Candle 2 Displacement]──> Candle 3',
    relatedChapters: [
      { slug: 'opening-gap-matrices-ndog-nwog-csod', label: 'Opening Gaps: NDOG & NWOG' },
      { slug: 'fair-value-gaps-fvg-and-consequent-encroachment', label: 'Fair Value Gaps' }
    ]
  },
  ...theinnercircletradersNewComparisons,
  ...comparisonsBatch1,
  ...comparisonsBatch2,
  ...comparisonsBatch3,
  ...comparisonsBatch4,
];

export const conceptComparisons: ConceptComparison[] = baseComparisons;
