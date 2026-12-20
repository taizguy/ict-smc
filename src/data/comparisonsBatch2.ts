import type { ConceptComparison } from '../types';

export const comparisonsBatch2: ConceptComparison[] = [
  {
    id: 'idm_vs_turtle_soup',
    title: 'Inducement (IDM) vs. Turtle Soup',
    shortTitle: 'Inducement vs. Turtle Soup',
    track: 'structure-liquidity',
    schematicType: 'sweep_vs_breakout',
    conceptA: {
      name: 'Inducement (IDM)',
      summary: 'An internal minor swing high or low positioned ahead of a deeper Order Block or FVG, enticing early entries before the true PD array is tagged.',
      keyPoints: [
        'Sits inside the range, just before the primary higher-timeframe PD array',
        'Sweeping IDM clears early retail stops to fuel the real move',
        'Often precedes a continuation in the existing trend direction'
      ],
      idealCondition: 'Price sweeps an internal 5m low (IDM) into a 15m Bullish Order Block before resuming the uptrend.'
    },
    conceptB: {
      name: 'Turtle Soup',
      summary: 'A failed breakout reversal pattern where price pierces an established external high/low (often 20-bar or session extreme) and snaps back inside.',
      keyPoints: [
        'Targets prominent external highs/lows rather than minor internal swings',
        'Enters counter to the breakout as price reclaims the broken level',
        'Focuses on trapping breakout traders at major extremes'
      ],
      idealCondition: 'Price breaks above a 20-day or Previous Day High, rejects immediately, and triggers a reversal short.'
    },
    keyDifference: 'Inducement is an internal trap that clears early entries right before a deeper continuation PD array; Turtle Soup is a failed-breakout reversal at a major external swing.',
    commonConfusion: 'Confusing a minor internal IDM sweep with a full macro Turtle Soup reversal.',
    decisionRule: 'If the swept level sits directly in front of an unmitigated OB/FVG in trend direction, treat it as Inducement. If it is a major external extreme rejecting back inside, study it as Turtle Soup.',
    specRows: [
      { dimension: 'Definition', conceptAValue: 'Internal swing trap preceding a deeper PD array.', conceptBValue: 'Failed breakout reversal at a prominent external swing.', diff: true },
      { dimension: 'Structural Origin', conceptAValue: 'Minor pullback swing inside a dealing range.', conceptBValue: 'Major external high/low or multi-day swing extreme.', diff: true },
      { dimension: 'Primary Role', conceptAValue: 'Fuels continuation from the true discount/premium PD array.', conceptBValue: 'Captures mean-reversion or reversal after a false breakout.', diff: true },
      { dimension: 'Confirmation Criterion', conceptAValue: 'IDM sweep followed by reaction at the deeper OB/FVG.', conceptBValue: 'Sharp reclaim back inside the broken external level.', diff: true },
      { dimension: 'Invalidation Rule', conceptAValue: 'Full break of the deeper HTF PD array.', conceptBValue: 'Strong body acceptance beyond the external swing.', diff: true },
      { dimension: 'Ideal Study Context', conceptAValue: 'Pullbacks in trending markets.', conceptBValue: 'Range-bound or exhausted external liquidity raids.', diff: true }
    ],
    tapeCheck: {
      prompt: 'During an uptrend, price forms a minor higher low just above a 1H Bullish Order Block, sweeps that minor low, and immediately rallies from the Order Block. What was that minor low?',
      options: [
        'Inducement (IDM) — it cleared early buyers before tagging the true Order Block.',
        'A macro Turtle Soup reversal.',
        'A New Week Opening Gap.'
      ],
      correctIndex: 0,
      explanation: 'An internal swing sitting ahead of a deeper PD array that gets swept before continuation is classic Inducement.'
    },
    relatedChapters: [
      { slug: 'inducement-false-breakouts', label: 'Inducement & False Breakouts' },
      { slug: 'ict-liquidity-turtle-soup-rejection-blocks', label: 'Turtle Soup & Rejection Blocks' }
    ]
  },
  {
    id: 'bsl_vs_ssl',
    title: 'Buyside Liquidity (BSL) vs. Sellside Liquidity (SSL)',
    shortTitle: 'BSL vs. SSL',
    track: 'structure-liquidity',
    schematicType: 'bsl_vs_ssl',
    conceptA: {
      name: 'Buyside Liquidity (BSL)',
      summary: 'Resting buy-stop orders (short-seller stop losses and breakout buy stops) clustered above swing highs, equal highs, and session highs.',
      keyPoints: [
        'Located ABOVE old highs, PDH, PWH, and Equal Highs (EQH)',
        'When swept, buy stops execute as market buy orders, providing liquidity for sellers',
        'Acts as an upside Draw on Liquidity in bullish markets'
      ],
      idealCondition: 'Price expands upward from discount to sweep unviolated Equal Highs (BSL).'
    },
    conceptB: {
      name: 'Sellside Liquidity (SSL)',
      summary: 'Resting sell-stop orders (long-holder stop losses and breakdown sell stops) clustered below swing lows, equal lows, and session lows.',
      keyPoints: [
        'Located BELOW old lows, PDL, PWL, and Equal Lows (EQL)',
        'When swept, sell stops execute as market sell orders, providing liquidity for buyers',
        'Acts as a downside Draw on Liquidity in bearish markets'
      ],
      idealCondition: 'Price dips into Asian Low SSL during London Open before reversing higher.'
    },
    keyDifference: 'BSL rests above highs (buy stops); SSL rests below lows (sell stops). Sweeping BSL often fuels bearish reversals or bullish targets; sweeping SSL often fuels bullish reversals or bearish targets.',
    commonConfusion: 'Thinking "Buyside Liquidity" means buyers are waiting to push price up; in reality, it is a pool of buy-stop orders above highs that can be used to fill large short entries or complete long targets.',
    decisionRule: 'Map BSL above every clean high and SSL below every clean low; determine which pool is the current Draw on Liquidity based on HTF bias.',
    specRows: [
      { dimension: 'Definition', conceptAValue: 'Buy-stop orders resting above swing highs.', conceptBValue: 'Sell-stop orders resting below swing lows.', diff: true },
      { dimension: 'Chart Location', conceptAValue: 'Above PDH, PWH, EQH, and session highs.', conceptBValue: 'Below PDL, PWL, EQL, and session lows.', diff: true },
      { dimension: 'Order Type Triggered', conceptAValue: 'Short-covering buy stops and breakout buy stops.', conceptBValue: 'Long-liquidation sell stops and breakdown sell stops.', diff: true },
      { dimension: 'Reversal Context', conceptAValue: 'Sweep of BSL in premium can initiate a bearish reversal.', conceptBValue: 'Sweep of SSL in discount can initiate a bullish reversal.', diff: true },
      { dimension: 'Target Context', conceptAValue: 'Primary upside Draw on Liquidity for longs.', conceptBValue: 'Primary downside Draw on Liquidity for shorts.', diff: true },
      { dimension: 'Ideal Study Context', conceptAValue: 'Premium zones and Equal Highs.', conceptBValue: 'Discount zones and Equal Lows.', diff: true }
    ],
    tapeCheck: {
      prompt: 'A trader is long and places a protective stop-loss order below the Previous Day Low. What type of liquidity does that stop order contribute to?',
      options: [
        'Sellside Liquidity (SSL) — a sell-stop resting below a low.',
        'Buyside Liquidity (BSL).',
        'Balanced Price Range.'
      ],
      correctIndex: 0,
      explanation: 'Protective stops below swing lows are sell-stop orders, which form Sellside Liquidity (SSL).'
    },
    relatedChapters: [
      { slug: 'buyside-sellside-liquidity', label: 'Buyside & Sellside Liquidity' },
      { slug: 'equal-highs-equal-lows', label: 'Equal Highs & Equal Lows' }
    ]
  },
  {
    id: 'internal_vs_external_structure',
    title: 'Internal Structure vs. External Market Structure',
    shortTitle: 'Internal vs. External Structure',
    track: 'structure-liquidity',
    schematicType: 'irl_vs_erl',
    conceptA: {
      name: 'Internal Structure',
      summary: 'Sub-swings and pullbacks forming inside the boundaries of a larger higher-timeframe dealing range.',
      keyPoints: [
        'Occurs between the active HTF swing low and swing high',
        'Can shift bullish/bearish repeatedly during a simple HTF retracement',
        'Provides LTF execution timing once price reaches an HTF PD array'
      ],
      idealCondition: 'Waiting for a 1m/5m internal MSS after price taps a 4H Order Block inside the external range.'
    },
    conceptB: {
      name: 'External Market Structure',
      summary: 'The primary swing highs and swing lows that define the active higher-timeframe dealing range and macro trend.',
      keyPoints: [
        'Defines the outer dealing range boundaries (e.g. Daily/4H swings)',
        'Remains intact until a decisive body close breaks the protected external swing',
        'Governs overall directional bias and major targets'
      ],
      idealCondition: 'Confirming a Daily BOS before looking for intraday longs on lower timeframes.'
    },
    keyDifference: 'External structure defines the macro dealing range and trend; internal structure governs pullbacks and lower-timeframe entries inside that range.',
    commonConfusion: 'Flipping your entire Daily bias because a 1-minute internal swing broke during a normal retracement.',
    decisionRule: 'Always anchor bias to external structure; only use internal structure shifts for entry timing at key HTF levels.',
    specRows: [
      { dimension: 'Definition', conceptAValue: 'Minor swings inside an active dealing range.', conceptBValue: 'Outer swing boundaries defining the macro dealing range.', diff: true },
      { dimension: 'Timeframe Scope', conceptAValue: 'Lower timeframes (1m–15m) inside HTF legs.', conceptBValue: 'Higher timeframes (1H, 4H, Daily, Weekly).', diff: true },
      { dimension: 'Primary Role', conceptAValue: 'Delivers price to HTF PD arrays and times LTF entries.', conceptBValue: 'Establishes directional bias and major liquidity targets.', diff: true },
      { dimension: 'Confirmation Criterion', conceptAValue: 'LTF swing break inside the HTF leg.', conceptBValue: 'Decisive HTF candle close beyond the outer swing.', diff: true },
      { dimension: 'Invalidation Rule', conceptAValue: 'Resumption of the dominant HTF leg.', conceptBValue: 'HTF MSS breaking the protected external swing.', diff: true },
      { dimension: 'Ideal Study Context', conceptAValue: 'Precision execution inside killzones.', conceptBValue: 'Top-down daily and weekly bias framing.', diff: true }
    ],
    tapeCheck: {
      prompt: 'The Daily chart is in a clear uptrend, and price pulls back on the 5m chart, breaking a minor 5m swing low. Has the Daily external structure reversed?',
      options: [
        'No — that is an internal structure pullback inside the Daily dealing range.',
        'Yes — any 5m break reverses the Daily trend.',
        'Yes — Daily structure is invalid.'
      ],
      correctIndex: 0,
      explanation: 'Internal 5m breaks during a pullback do not reverse the Daily external structure until the protected Daily swing low is broken.'
    },
    relatedChapters: [
      { slug: 'internal-vs-external-structure', label: 'Internal vs External Structure' },
      { slug: 'dealing-range-marking', label: 'Dealing Range Marking' }
    ]
  },
  {
    id: 'smt_vs_regular_divergence',
    title: 'SMT Divergence vs. Regular Indicator Divergence',
    shortTitle: 'SMT vs. Indicator Divergence',
    track: 'structure-liquidity',
    schematicType: 'divergence',
    conceptA: {
      name: 'SMT Divergence (Smart Money Technique)',
      summary: 'A price-only divergence between two positively correlated assets (e.g., NQ vs. ES, or EUR/USD vs. GBP/USD) at a key liquidity level.',
      keyPoints: [
        'Uses raw swing highs/lows across two correlated markets (no oscillators)',
        'Example: NQ sweeps a prior high while ES fails to make a higher high',
        'Signals relative strength/weakness at a turning point'
      ],
      idealCondition: 'At 09:45 ET, NQ sweeps PDH while ES forms a lower high inside a Bearish FVG.'
    },
    conceptB: {
      name: 'Regular Indicator Divergence (RSI / MACD)',
      summary: 'A single-asset comparison between price swings and a lagging mathematical momentum oscillator.',
      keyPoints: [
        'Calculated from historical closing prices on one chart alone',
        'Can remain "divergent" for extended periods in strong trends',
        'Lacks cross-market liquidity context'
      ],
      idealCondition: 'Secondary momentum observation on single-chart oscillator studies.'
    },
    keyDifference: 'SMT Divergence compares live raw price between two correlated assets at a liquidity level; regular divergence compares one asset against its own lagging oscillator.',
    commonConfusion: 'Searching for SMT Divergence in the middle of a random consolidation instead of at key session highs/lows or HTF PD arrays.',
    decisionRule: 'Only mark SMT Divergence at significant liquidity levels (PDH/PDL, session highs/lows) during active killzones, and confirm with an MSS or CISD.',
    specRows: [
      { dimension: 'Definition', conceptAValue: 'Cross-asset price divergence between correlated instruments.', conceptBValue: 'Single-asset divergence between price and an oscillator (RSI/MACD).', diff: true },
      { dimension: 'Data Source', conceptAValue: 'Raw OHLC swing highs/lows on two correlated charts.', conceptBValue: 'Mathematical formula derived from one chart.', diff: true },
      { dimension: 'Lag Factor', conceptAValue: 'Zero indicator lag; observable at the exact swing bar.', conceptBValue: 'Inherently lagging behind price.', diff: true },
      { dimension: 'Confirmation Criterion', conceptAValue: 'One asset sweeps a key high/low while the peer fails, plus MSS.', conceptBValue: 'Price makes a new extreme while oscillator prints a weaker peak.', diff: true },
      { dimension: 'Invalidation Rule', conceptAValue: 'Both correlated assets break and accept beyond the level.', conceptBValue: 'Oscillator breaks its own divergence trendline.', diff: true },
      { dimension: 'Ideal Study Context', conceptAValue: 'NQ/ES or EUR/GBP at London/NY Killzone extremes.', conceptBValue: 'General momentum studies.', diff: true }
    ],
    tapeCheck: {
      prompt: 'During the NY AM Killzone, ES sweeps its Previous Day Low while NQ holds above its own Previous Day Low and prints a bullish MSS. What is this?',
      options: [
        'Bullish SMT Divergence — cross-asset divergence at a key liquidity level.',
        'Bearish RSI Divergence.',
        'Liquidity Void.'
      ],
      correctIndex: 0,
      explanation: 'ES sweeping its low while correlated NQ refuses to make a lower low is classic Bullish SMT Divergence.'
    },
    relatedChapters: [
      { slug: 'smt-divergence-mechanics', label: 'SMT Divergence Mechanics' }
    ]
  },
  {
    id: 'unicorn_vs_2022_model',
    title: 'ICT Unicorn Model vs. ICT 2022 Model',
    shortTitle: 'Unicorn Model vs. 2022 Model',
    track: 'execution-models',
    schematicType: 'ob_vs_breaker',
    conceptA: {
      name: 'ICT Unicorn Model',
      summary: 'A reversal confluence setup where a Breaker Block overlaps directly with a Fair Value Gap formed during the reversal displacement.',
      keyPoints: [
        'Requires two specific PD arrays overlapping: Breaker Block + FVG',
        'Prior liquidity sweep must have created the failed Order Block',
        'Provides a tight, well-defined overlap zone for retest entry'
      ],
      idealCondition: 'Price sweeps SSL, displaces up through a bearish OB (turning it into a bullish Breaker), and leaves an FVG overlapping the Breaker.'
    },
    conceptB: {
      name: 'ICT 2022 Model',
      summary: 'A foundational sequence: HTF liquidity sweep -> LTF Market Structure Shift with displacement -> entry on the resulting Fair Value Gap.',
      keyPoints: [
        'Does not require a Breaker Block overlap; relies on sweep + MSS + FVG',
        'Can occur on any displacement leg after a prominent liquidity raid',
        'Often paired with session killzones and HTF draw on liquidity'
      ],
      idealCondition: 'Sweep of Previous Day High followed by a 5m MSS and retracement into a clean Bearish FVG.'
    },
    keyDifference: 'The 2022 Model requires a liquidity sweep, MSS, and FVG; the Unicorn Model adds the stricter requirement of a Breaker Block overlapping that FVG.',
    commonConfusion: 'Calling any FVG after a sweep a Unicorn Model even when no Breaker Block overlaps it.',
    decisionRule: 'If you have Sweep + MSS + FVG, it is a 2022 Model setup. If that FVG also sits directly on top of a Breaker Block, it qualifies as a Unicorn Model.',
    specRows: [
      { dimension: 'Definition', conceptAValue: 'Overlapping Breaker Block + Fair Value Gap after a sweep.', conceptBValue: 'Sweep + displacement MSS + FVG retracement sequence.', diff: true },
      { dimension: 'Structural Origin', conceptAValue: 'Failed OB that swept liquidity before reversing.', conceptBValue: 'Any prominent swing sweep followed by displacement.', diff: true },
      { dimension: 'PD Array Requirement', conceptAValue: 'Breaker Block AND FVG overlapping.', conceptBValue: 'FVG (with optional OB/OTE confluence).', diff: true },
      { dimension: 'Confirmation Criterion', conceptAValue: 'Displacement creates both Breaker and overlapping FVG.', conceptBValue: 'Decisive MSS leaving a clean FVG.', diff: true },
      { dimension: 'Invalidation Rule', conceptAValue: 'Body close beyond the Breaker/FVG outer boundary.', conceptBValue: 'Body close beyond the FVG or protected swing.', diff: false },
      { dimension: 'Ideal Study Context', conceptAValue: 'High-confluence session reversals.', conceptBValue: 'Core intraday reversal and continuation framework.', diff: true }
    ],
    tapeCheck: {
      prompt: 'Which extra PD array must overlap the Fair Value Gap to classify a setup as an ICT Unicorn Model?',
      options: [
        'A Breaker Block.',
        'A New Day Opening Gap.',
        'A 200-period Moving Average.'
      ],
      correctIndex: 0,
      explanation: 'The Unicorn Model is specifically defined by the overlap of a Breaker Block and a Fair Value Gap.'
    },
    relatedChapters: [
      { slug: 'unicorn-model', label: 'Unicorn Model' },
      { slug: 'ict-charter-model-13-2022-youtube-model', label: 'ICT 2022 Model' }
    ]
  },
  {
    id: 'venom_vs_silver_bullet',
    title: 'Venom Model vs. Silver Bullet',
    shortTitle: 'Venom Model vs. Silver Bullet',
    track: 'execution-models',
    schematicType: 'model_vs_window',
    conceptA: {
      name: 'ICT Venom Model',
      summary: 'A five-stage delivery sequence anchored to an opening range, liquidity sweep, and two-stage ("two fangs") displacement and re-entry.',
      keyPoints: [
        'Anchored to opening range boundaries and liquidity sweeps',
        'Structured around a multi-stage sequence (sweep, displacement, retest)',
        'Focuses on the opening range manipulation before trend delivery'
      ],
      idealCondition: 'Pre-market or opening range sweep followed by clean displacement and a secondary confirmation leg.'
    },
    conceptB: {
      name: 'ICT Silver Bullet',
      summary: 'A strict 60-minute time-window model (03:00–04:00, 10:00–11:00, 14:00–15:00 NY local time) targeting an FVG aligned with the draw on liquidity.',
      keyPoints: [
        'Strictly bounded by three 60-minute NY clock windows',
        'Focuses on the first clean FVG formed inside the active hour',
        'Entry hour is defined by the clock, though exits may extend beyond the hour'
      ],
      idealCondition: 'Between 10:00 and 11:00 ET, price forms a clean 1m/5m FVG pointing toward an unviolated liquidity pool.'
    },
    keyDifference: 'The Venom Model is a structural 5-stage opening-range delivery sequence; the Silver Bullet is a strict 60-minute clock-window FVG model.',
    commonConfusion: 'Forcing a Venom Model into a Silver Bullet hour or assuming every 10:00–11:00 ET hour produces a Silver Bullet setup.',
    decisionRule: 'If your trigger is the 60-minute NY clock window (e.g. 10:00–11:00 ET) + FVG, use Silver Bullet rules; if it is an opening-range sweep + 5-stage sequence, use Venom rules.',
    specRows: [
      { dimension: 'Definition', conceptAValue: 'Five-stage opening range + sweep + two-stage delivery model.', conceptBValue: '60-minute time-window FVG entry model.', diff: true },
      { dimension: 'Time Anchor', conceptAValue: 'Opening range formation and sweep.', conceptBValue: '03:00–04:00, 10:00–11:00, 14:00–15:00 NY time.', diff: true },
      { dimension: 'Primary Trigger', conceptAValue: 'Opening range raid followed by displacement.', conceptBValue: 'First qualifying FVG inside the 60-minute window.', diff: true },
      { dimension: 'Confirmation Criterion', conceptAValue: 'Completion of the sweep and shift stages.', conceptBValue: 'FVG aligned with the current Draw on Liquidity.', diff: true },
      { dimension: 'Invalidation Rule', conceptAValue: 'Failure of the opening-range shift leg.', conceptBValue: 'Body close through the entry FVG.', diff: false },
      { dimension: 'Ideal Study Context', conceptAValue: '09:30 ET index opening range studies.', conceptBValue: 'Focused 1-hour NY/London execution sessions.', diff: true }
    ],
    tapeCheck: {
      prompt: 'Which model is strictly defined by the 03:00–04:00, 10:00–11:00, and 14:00–15:00 New York local time entry windows?',
      options: [
        'ICT Silver Bullet.',
        'ICT Venom Model.',
        'One Shot One Kill (OSOK).'
      ],
      correctIndex: 0,
      explanation: 'Those three 60-minute New York local time intervals are the defining entry windows of the ICT Silver Bullet.'
    },
    relatedChapters: [
      { slug: 'the-ict-venom-model-five-stage-delivery', label: 'Venom Model' },
      { slug: 'silver-bullet-model', label: 'ICT Silver Bullet' }
    ]
  }
];
