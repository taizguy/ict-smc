import type { ConceptComparison } from '../types';

export const comparisonsBatch4: ConceptComparison[] = [
  {
    id: 'intraday_macros_vs_killzones',
    title: 'Intraday Time Macros vs. Session Killzones',
    shortTitle: 'Intraday Macros vs. Killzones',
    track: 'time-narrative',
    schematicType: 'session_windows',
    conceptA: {
      name: 'Intraday Time Macros',
      summary: 'Short 20-minute execution windows (e.g., xx:50 to xx:10 across the hour, or 09:50–10:10, 10:50–11:10, 13:50–14:10 ET) where price often seeks a nearby liquidity pool or FVG.',
      keyPoints: [
        'Narrow 20-minute bursts straddling the turn of the hour',
        'Used for precision entry timing or watching rapid repricing',
        'Operate inside broader session hours'
      ],
      idealCondition: 'Price tags a 5m FVG at 09:55 ET inside the 09:50–10:10 macro and expands toward BSL.'
    },
    conceptB: {
      name: 'Session Killzones',
      summary: 'Multi-hour high-volume windows (London 02:00–05:00 ET, NY AM 07:00–11:00 ET) that frame the entire session’s directional narrative.',
      keyPoints: [
        'Broad 3–4 hour windows covering major institutional market opens',
        'Frame the session high/low, Judas swing, and primary trend leg',
        'Contain multiple intraday macro windows inside them'
      ],
      idealCondition: 'Planning the morning bias and primary target across the 07:00–11:00 ET NY AM Killzone.'
    },
    keyDifference: 'Killzones are multi-hour session windows framing the broader move; Intraday Macros are 20-minute micro-windows inside those sessions.',
    commonConfusion: 'Trading a 20-minute macro in isolation without checking whether the broader Killzone and HTF bias support the direction.',
    decisionRule: 'Use Killzones to define when you are allowed to trade; use Intraday Macros to time your sharpest triggers inside that Killzone.',
    specRows: [
      { dimension: 'Definition', conceptAValue: '20-minute micro-windows (e.g. xx:50–xx:10 ET).', conceptBValue: 'Multi-hour session windows (London, NY AM, NY PM).', diff: true },
      { dimension: 'Duration', conceptAValue: '20 minutes.', conceptBValue: '2 to 4 hours.', diff: true },
      { dimension: 'Primary Role', conceptAValue: 'Pinpoint micro-timing for repricing and entries.', conceptBValue: 'Frame session liquidity, Judas swings, and main targets.', diff: true },
      { dimension: 'Confirmation Criterion', conceptAValue: 'Clean sweep or FVG reaction during the 20-minute window.', conceptBValue: 'Session-level sweep + MSS/CISD.', diff: true },
      { dimension: 'Invalidation Rule', conceptAValue: 'Macro window closes with no displacement.', conceptBValue: 'Killzone ends without reaching setup criteria.', diff: true },
      { dimension: 'Ideal Study Context', conceptAValue: '1m index futures (NQ/ES) precision entries.', conceptBValue: 'All intraday Forex, Gold, and Futures sessions.', diff: true }
    ],
    tapeCheck: {
      prompt: 'How do Intraday Time Macros (such as 09:50–10:10 ET) relate to Session Killzones?',
      options: [
        'Macros are short 20-minute micro-windows nested inside broader multi-hour Killzones.',
        'Macros replace Killzones completely.',
        'Macros only occur on weekends.'
      ],
      correctIndex: 0,
      explanation: 'Intraday Macros are 20-minute timing bursts that sit inside broader Session Killzones.'
    },
    relatedChapters: [
      { slug: 'intraday-macro-windows', label: 'Intraday Macro Windows' },
      { slug: 'kill-zones-explained', label: 'Kill Zones Explained' }
    ]
  },
  {
    id: 'std_dev_vs_dol',
    title: 'Standard Deviation Projections vs. Draw on Liquidity (DOL)',
    shortTitle: 'Std Dev vs. Draw on Liquidity',
    track: 'time-narrative',
    schematicType: 'ote_vs_fvg',
    conceptA: {
      name: 'Standard Deviation Projections',
      summary: 'Fibonacci extensions (-1.0, -2.0, -2.5, -4.0) projected from a manipulation leg to estimate where an expansion move may exhaust.',
      keyPoints: [
        'Anchored to the manipulation swing (e.g., Judas Swing high-to-low)',
        'Commonly highlights -2.0 to -2.5 standard deviations as high-probability reaction zones',
        'Provides mathematical projection levels when price is in uncharted territory'
      ],
      idealCondition: 'Anchoring Fib extensions on a manipulation leg and seeing -2.0 SD align with a HTF Bearish FVG.'
    },
    conceptB: {
      name: 'Draw on Liquidity (DOL)',
      summary: 'The specific unviolated chart pool (PDH/PDL, EQH/EQL, HTF FVG) that price is actively gravitating toward.',
      keyPoints: [
        'Defined by actual resting liquidity or imbalances on the chart',
        'Answers "where is price going?" before any projection is drawn',
        'Take-profit targets are strongest when DOL and Std Dev overlap'
      ],
      idealCondition: 'Targeting Previous Day High (BSL) that sits right at the -2.0 Standard Deviation projection.'
    },
    keyDifference: 'Draw on Liquidity identifies the actual chart target (old high/low or FVG); Standard Deviation Projections measure how far a manipulation leg is likely to project.',
    commonConfusion: 'Holding blindly for -4.0 Standard Deviation when the primary Draw on Liquidity was already swept at -2.0.',
    decisionRule: 'Identify the Draw on Liquidity first; use Standard Deviation Projections (-2.0 / -2.5) as confluence to confirm realistic target reach.',
    specRows: [
      { dimension: 'Definition', conceptAValue: 'Mathematical Fib extensions (-1, -2, -2.5, -4) from manipulation.', conceptBValue: 'Unviolated liquidity pool or imbalance acting as a magnet.', diff: true },
      { dimension: 'Structural Origin', conceptAValue: 'Manipulation swing low-to-high measurement.', conceptBValue: 'Existing swing highs/lows, EQH/EQL, or HTF FVGs.', diff: true },
      { dimension: 'Primary Role', conceptAValue: 'Measures expansion reach and exhaustion zones.', conceptBValue: 'Establishes directional destination and take-profit targets.', diff: true },
      { dimension: 'Confirmation Criterion', conceptAValue: 'Confluence between -2.0/-2.5 SD and a chart level.', conceptBValue: 'Clean liquidity pool aligned with HTF bias.', diff: true },
      { dimension: 'Invalidation Rule', conceptAValue: 'HTF MSS reversing before projection is reached.', conceptBValue: 'Opposing HTF shift invalidating the directional bias.', diff: false },
      { dimension: 'Ideal Study Context', conceptAValue: 'All-time highs or post-manipulation expansions.', conceptBValue: 'Every top-down trade plan.', diff: true }
    ],
    tapeCheck: {
      prompt: 'When is a -2.0 Standard Deviation projection strongest as a take-profit target?',
      options: [
        'When it aligns directly with a clear Draw on Liquidity (like PDH or Equal Highs).',
        'When there is no liquidity pool anywhere near it.',
        'Only during the Asian lunch hour.'
      ],
      correctIndex: 0,
      explanation: 'Standard Deviation projections gain maximum reliability when they overlap with an actual Draw on Liquidity.'
    },
    relatedChapters: [
      { slug: 'standard-deviation-projections', label: 'Standard Deviation Projections' },
      { slug: 'draw-on-liquidity', label: 'Draw on Liquidity' }
    ]
  },
  {
    id: 'forex_vs_futures_vs_cfds',
    title: 'Forex vs. Index Futures (NQ/ES) vs. CFDs',
    shortTitle: 'Forex vs. Futures vs. CFDs',
    track: 'markets-management',
    schematicType: 'market_profiles',
    conceptA: {
      name: 'Index Futures (NQ / ES)',
      summary: 'Centralized exchange-traded contracts (CME) with unified order-book volume, fixed tick values, and strict 17:00–18:00 ET settlement gaps (NDOG/NWOG).',
      keyPoints: [
        'Centralized exchange feed — every trader sees the same official prints',
        'Explicit settlement windows create true NDOG, NWOG, and RTH gaps',
        'Contract rollovers require tracking front-month vs. continuous charts'
      ],
      idealCondition: 'Trading NQ/ES during 09:30–11:00 ET with exact CME tick values and opening gaps.'
    },
    conceptB: {
      name: 'Spot Forex & Broker CFDs',
      summary: 'Decentralized OTC (Over-the-Counter) or broker-quoted instruments where spreads, swap rollovers, and minor wick highs/lows vary slightly by liquidity provider.',
      keyPoints: [
        'Decentralized OTC feed — candle wicks can differ by 1–3 pips across brokers',
        '24-hour continuous Sunday-to-Friday trading without a 17:00–18:00 ET halt',
        'CFD index feeds mirror futures but include broker-specific spreads/financing'
      ],
      idealCondition: 'Trading EUR/USD or GBP/USD during London/NY Killzones with broker-aware spread buffers.'
    },
    keyDifference: 'Futures trade on a centralized exchange with official settlement gaps; Spot Forex and CFDs are decentralized OTC feeds where broker spreads and minor wicks vary.',
    commonConfusion: 'Transplanting exact continuous-chart futures prices onto a CFD chart (or vice versa) without adjusting for basis and spread differences.',
    decisionRule: 'Always chart and execute on the exact instrument feed you trade; keep contract basis, tick size, and broker spread separate.',
    specRows: [
      { dimension: 'Market Structure', conceptAValue: 'Centralized exchange (CME) with unified order book.', conceptBValue: 'Decentralized OTC / broker-quoted liquidity.', diff: true },
      { dimension: 'Gap Mechanics', conceptAValue: 'True 17:00–18:00 ET NDOG/NWOG & 09:30 ET RTH gaps.', conceptBValue: 'Weekend gap only; 24h continuous weekday quoting.', diff: true },
      { dimension: 'Price Feed Consistency', conceptAValue: 'Identical OHLC prints across all CME data vendors.', conceptBValue: 'Minor wick/spread variations across brokers.', diff: true },
      { dimension: 'Sizing & Costs', conceptAValue: 'Whole contracts with fixed tick values + commissions.', conceptBValue: 'Flexible lot sizes (0.01+) with spread/commission.', diff: true },
      { dimension: 'Invalidation Note', conceptAValue: 'Account for rollover basis between front-month & continuous.', conceptBValue: 'Buffer stops for broker spread widening at 17:00 ET.', diff: true },
      { dimension: 'Ideal Study Context', conceptAValue: 'NY AM & PM equities/index sessions.', conceptBValue: 'London & NY Forex/Gold sessions.', diff: true }
    ],
    tapeCheck: {
      prompt: 'Why can a 1-minute Liquidity Sweep or FVG look slightly different on a broker CFD chart compared to the CME Futures chart?',
      options: [
        'CFDs are broker-quoted OTC feeds with spread/basis differences, while Futures are centralized exchange prints.',
        'Because Futures do not have candlesticks.',
        'Because Forex markets close every day at noon.'
      ],
      correctIndex: 0,
      explanation: 'Centralized CME Futures prints differ slightly in basis, spread, and minor wick extremes from decentralized broker CFD feeds.'
    },
    relatedChapters: [
      { slug: 'forex-futures-cfd-chart-differences', label: 'Forex, Futures & CFD Differences' },
      { slug: 'nq-es-session-playbook', label: 'NQ & ES Session Playbook' },
      { slug: 'forex-pairs-study', label: 'Forex Pairs Study' }
    ]
  },
  {
    id: 'gold_vs_nq_es_vs_eurusd',
    title: 'Gold (XAUUSD) vs. NQ/ES vs. EUR/USD Execution Profiles',
    shortTitle: 'Gold vs. NQ/ES vs. EUR/USD',
    track: 'markets-management',
    schematicType: 'market_profiles',
    conceptA: {
      name: 'Gold (XAUUSD) & Nasdaq (NQ)',
      summary: 'High-volatility, fast-expanding instruments capable of sweeping multiple liquidity tiers rapidly and printing deep wicks during macro news.',
      keyPoints: [
        'Requires wider structural stops and strict position sizing',
        'Gold reacts strongly to London/NY overlap, USD yields, and geopolitical flows',
        'NQ exhibits sharp 09:30 ET cash-open volatility and deep FVG retracements'
      ],
      idealCondition: 'Waiting for clear post-sweep displacement and MSS before entering Gold or NQ rather than fading the first spike.'
    },
    conceptB: {
      name: 'EUR/USD & S&P 500 (ES)',
      summary: 'Tighter-spread, smoother-delivering benchmark instruments that often respect clean technical PD arrays and SMT Divergence.',
      keyPoints: [
        'EUR/USD moves in measured pip ranges with tight spreads during London/NY',
        'ES moves more methodically than NQ, often acting as the cleaner SMT benchmark',
        'Lower spike-slippage risk compared to Gold or NQ'
      ],
      idealCondition: 'Using ES/NQ SMT Divergence or EUR/USD London-to-NY continuation legs.'
    },
    keyDifference: 'Gold and NQ demand wider volatility buffers and patience for post-spike confirmation; EUR/USD and ES offer smoother, tighter-spread delivery.',
    commonConfusion: 'Using the exact same tight pip/point stop loss on Gold or NQ that you use on EUR/USD or ES.',
    decisionRule: 'Scale your position size inversely to instrument volatility: never apply EUR/USD stop distances to Gold or NQ.',
    specRows: [
      { dimension: 'Volatility Profile', conceptAValue: 'High; rapid multi-tier sweeps and deep wicks.', conceptBValue: 'Moderate/measured; smoother technical delivery.', diff: true },
      { dimension: 'Peak Session', conceptAValue: 'Gold: London/NY Overlap | NQ: 09:30–11:00 ET.', conceptBValue: 'EUR/USD: London/NY | ES: 09:30–11:00 ET.', diff: true },
      { dimension: 'Stop Buffer Need', conceptAValue: 'Wider volatility buffer required around swings.', conceptBValue: 'Tighter structural stops remain viable.', diff: true },
      { dimension: 'SMT Role', conceptAValue: 'NQ frequently leads/sweeps first in NQ/ES pairs.', conceptBValue: 'ES & EUR/USD often serve as clean structural peers.', diff: true },
      { dimension: 'Execution Risk', conceptAValue: 'Higher slippage risk during 08:30 ET news.', conceptBValue: 'Lower spread/slippage on normal sessions.', diff: true },
      { dimension: 'Ideal Study Context', conceptAValue: 'Momentum expansions & post-sweep reversals.', conceptBValue: 'Precision OTE, SMT, and session continuations.', diff: true }
    ],
    tapeCheck: {
      prompt: 'What is the primary risk when applying a tight EUR/USD-sized stop loss directly to Gold (XAUUSD) or Nasdaq (NQ)?',
      options: [
        'Normal intraday wick volatility on Gold/NQ can stop out valid directional ideas prematurely.',
        'Gold and NQ never form Fair Value Gaps.',
        'EUR/USD has wider spreads than Gold.'
      ],
      correctIndex: 0,
      explanation: 'High-volatility instruments like Gold and NQ require stop buffers and position sizing scaled to their larger intraday ranges.'
    },
    relatedChapters: [
      { slug: 'trader-abdullah-masood-masterclass', label: 'Gold Trading Masterclass' },
      { slug: 'nq-es-session-playbook', label: 'NQ & ES Session Playbook' },
      { slug: 'forex-pairs-study', label: 'Forex Pairs Study' }
    ]
  },
  {
    id: 'partials_vs_breakeven_vs_trailing',
    title: 'Partials vs. Break-Even vs. Trailing Stops',
    shortTitle: 'Partials vs. BE vs. Trailing',
    track: 'markets-management',
    schematicType: 'trade_management',
    conceptA: {
      name: 'Taking Partials & Moving to Break-Even (BE)',
      summary: 'Partials lock in realized R at intermediate liquidity (IRL); moving to Break-Even eliminates principal risk once structure confirms expansion.',
      keyPoints: [
        'Partials reduce open exposure at opposing internal highs/lows',
        'Moving to BE too early (before MSS/BOS) invites premature stop-outs on normal retests',
        'Wait for a structural break in your favor before moving the stop to entry'
      ],
      idealCondition: 'Taking 50% off at 1:2 R / first opposing FVG, then moving stop to BE after a fresh BOS.'
    },
    conceptB: {
      name: 'Structural Trailing Stops',
      summary: 'Advancing the protective stop behind newly formed higher lows (for longs) or lower highs (for shorts) to capture extended trend legs.',
      keyPoints: [
        'Trails behind confirmed structural swings, not arbitrary pip counts',
        'Allows runners to capture external liquidity targets (PWH/PWL)',
        'Accepts giving back some open profit in exchange for larger R multiples'
      ],
      idealCondition: 'Trailing behind each 15m higher low until price reaches the Weekly Draw on Liquidity.'
    },
    keyDifference: 'Partials bank realized profit early; Break-Even removes initial risk after confirmation; Trailing Stops lock in open trend gains behind new swings.',
    commonConfusion: 'Slamming the stop to Break-Even the moment a trade goes +5 ticks in profit, getting wicked out on the normal FVG retest.',
    decisionRule: 'Pre-define management before entry: never move to Break-Even until price breaks an internal swing in your favor; trail only behind confirmed swings.',
    specRows: [
      { dimension: 'Definition', conceptAValue: 'Closing partial size (Partials) or moving stop to entry (BE).', conceptBValue: 'Advancing stop behind newly confirmed structural swings.', diff: true },
      { dimension: 'Primary Goal', conceptAValue: 'Reduce variance and protect principal.', conceptBValue: 'Maximize capture on extended trend runs.', diff: true },
      { dimension: 'Trigger Timing', conceptAValue: 'At opposing IRL/1:2 R (Partials) or post-BOS (BE).', conceptBValue: 'After each new higher low / lower high confirms.', diff: true },
      { dimension: 'Common Pitfall', conceptAValue: 'Moving to BE too early before structure shifts.', conceptBValue: 'Trailing too tightly inside normal pullbacks.', diff: true },
      { dimension: 'Expectancy Impact', conceptAValue: 'Smooths equity curve; caps maximum runner size.', conceptBValue: 'Increases outlier wins; lowers hit rate on runners.', diff: true },
      { dimension: 'Ideal Study Context', conceptAValue: 'Intraday scalps and 1:2–1:3 R session targets.', conceptBValue: 'Swing trades and trend-day runners.', diff: true }
    ],
    tapeCheck: {
      prompt: 'When is the safest structural moment to move a protective stop to Break-Even?',
      options: [
        'After price breaks a structural swing in your favor (BOS/MSS), not just after a few random ticks.',
        'Immediately 2 seconds after entry.',
        'Only after the market closes.'
      ],
      correctIndex: 0,
      explanation: 'Waiting for a structural break in your favor prevents getting wicked out during normal entry-zone retests.'
    },
    relatedChapters: [
      { slug: 'trade-management', label: 'Trade Management' },
      { slug: 'stop-placement-invalidation', label: 'Stop Placement & Invalidation' }
    ]
  },
  {
    id: 'scalping_vs_swing_position',
    title: 'Intraday Scalping vs. Swing & Position Trading',
    shortTitle: 'Scalping vs. Swing Trading',
    track: 'markets-management',
    schematicType: 'scalp_vs_osok',
    conceptA: {
      name: 'Intraday Scalping',
      summary: 'Capturing single-session expansion legs (1m–15m execution) inside London or NY Killzones with zero overnight exposure.',
      keyPoints: [
        'Flat before the end of the session or 17:00 ET rollover',
        'Sensitive to spreads, commissions, and news-spike slippage',
        'Requires focused screen presence during active 1–3 hour killzones'
      ],
      idealCondition: 'Executing a 5m Silver Bullet or 2022 Model setup during 09:30–11:00 ET and closing flat.'
    },
    conceptB: {
      name: 'Swing & Position Trading',
      summary: 'Holding multi-day or multi-week positions framed on 4H/Daily/Weekly PD arrays, COT positioning, and external range liquidity.',
      keyPoints: [
        'Requires wider stops and tolerance for overnight/weekend gaps',
        'Lower trade frequency (1–2 setups per week or month)',
        'Focuses on Weekly Profiles, seasonal tendencies, and macro yields'
      ],
      idealCondition: 'Entering on Tuesday Low at a Daily Bullish FVG and holding for the Friday Weekly High.'
    },
    keyDifference: 'Intraday Scalping trades single-session legs flat by close; Swing & Position Trading holds across multiple days/weeks for macro external liquidity.',
    commonConfusion: 'Turning a losing intraday scalp into an unplanned "swing trade" by removing the stop loss.',
    decisionRule: 'Decide your holding horizon before entry: never convert a failed intraday scalp into a swing hold.',
    specRows: [
      { dimension: 'Holding Horizon', conceptAValue: 'Minutes to a few hours (flat before close).', conceptBValue: 'Days to weeks (overnight/weekend exposure).', diff: true },
      { dimension: 'Execution Timeframes', conceptAValue: '1m, 3m, 5m, 15m.', conceptBValue: '1H, 4H, Daily, Weekly.', diff: true },
      { dimension: 'Primary Catalysts', conceptAValue: 'Session opens, killzones, intraday macros.', conceptBValue: 'Weekly profiles, COT data, macro yields.', diff: true },
      { dimension: 'Cost Sensitivity', conceptAValue: 'High sensitivity to spreads and commissions.', conceptBValue: 'Higher sensitivity to overnight swap/rollover.', diff: true },
      { dimension: 'Trade Frequency', conceptAValue: 'Higher (several setups per week).', conceptBValue: 'Low (1–2 high-conviction setups per week/month).', diff: true },
      { dimension: 'Invalidation Rule', conceptAValue: 'Intraday swing or FVG failure.', conceptBValue: '4H/Daily structural invalidation.', diff: true }
    ],
    tapeCheck: {
      prompt: 'An intraday scalp hits its 5m invalidation level. Should you widen the stop and call it a "swing trade"?',
      options: [
        'No — never convert a failed intraday scalp into an unplanned swing trade.',
        'Yes — all losing scalps recover if held for a week.',
        'Yes — if you turn off the 5m chart.'
      ],
      correctIndex: 0,
      explanation: 'Holding horizon and invalidation must be fixed before entry; converting a failed scalp into a swing trade breaks risk discipline.'
    },
    relatedChapters: [
      { slug: 'ict-charter-model-1-intraday-scalping', label: 'Intraday Scalping' },
      { slug: 'ict-charter-model-3-swing-trading-cot', label: 'Swing & Position Trading' }
    ]
  }
];
