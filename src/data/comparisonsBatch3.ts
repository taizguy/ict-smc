import type { ConceptComparison } from '../types';

export const comparisonsBatch3: ConceptComparison[] = [
  {
    id: 'mmbm_vs_mmsm',
    title: 'Market Maker Buy Model (MMBM) vs. Market Maker Sell Model (MMSM)',
    shortTitle: 'MMBM vs. MMSM',
    track: 'execution-models',
    schematicType: 'irl_vs_erl',
    conceptA: {
      name: 'Market Maker Buy Model (MMBM)',
      summary: 'A complete price cycle that consolidates, sells off into a higher-timeframe discount PD array (SSL sweep), reverses via Smart Money Reversal, and accumulates upward to the original consolidation.',
      keyPoints: [
        'Starts with an original consolidation above a discount PD array',
        'Left side is sell-side delivery (redistribution) into HTF discount',
        'Right side is buy-side delivery (re-accumulation) targeting original consolidation highs'
      ],
      idealCondition: 'Price drops from a range into a Daily Bullish FVG/SSL pool, prints a Smart Money Reversal, and expands back above the original consolidation.'
    },
    conceptB: {
      name: 'Market Maker Sell Model (MMSM)',
      summary: 'The mirror cycle: consolidates, rallies into a higher-timeframe premium PD array (BSL sweep), reverses via Smart Money Reversal, and distributes downward to original consolidation lows.',
      keyPoints: [
        'Starts with an original consolidation below a premium PD array',
        'Left side is buy-side delivery into HTF premium',
        'Right side is sell-side delivery targeting original consolidation lows'
      ],
      idealCondition: 'Price rallies from a range into a Daily Bearish OB/BSL pool, prints a Smart Money Reversal, and sells off below the original consolidation.'
    },
    keyDifference: 'MMBM pairs a left-side sell-off into HTF discount with a right-side rally to original highs; MMSM pairs a left-side rally into HTF premium with a right-side sell-off to original lows.',
    commonConfusion: 'Buying the left side of an MMSM or shorting the left side of an MMBM without recognizing which half of the curve is currently unfolding.',
    decisionRule: 'Locate the HTF PD array first: if price is dropping into HTF discount, prepare for an MMBM reversal; if rising into HTF premium, prepare for an MMSM reversal.',
    specRows: [
      { dimension: 'Definition', conceptAValue: 'Sell-off into HTF discount followed by bullish curve to original highs.', conceptBValue: 'Rally into HTF premium followed by bearish curve to original lows.', diff: true },
      { dimension: 'HTF Anchor', conceptAValue: 'Discount PD array (Bullish FVG / OB / SSL).', conceptBValue: 'Premium PD array (Bearish FVG / OB / BSL).', diff: true },
      { dimension: 'Curve Geometry', conceptAValue: 'Left-side drop -> Smart Money Reversal -> Right-side rally.', conceptBValue: 'Left-side rally -> Smart Money Reversal -> Right-side drop.', diff: true },
      { dimension: 'Confirmation Criterion', conceptAValue: 'Bullish MSS/CISD at HTF discount + right-side FVG.', conceptBValue: 'Bearish MSS/CISD at HTF premium + right-side FVG.', diff: true },
      { dimension: 'Invalidation Rule', conceptAValue: 'Decisive break below the Smart Money Reversal low.', conceptBValue: 'Decisive break above the Smart Money Reversal high.', diff: true },
      { dimension: 'Ideal Study Context', conceptAValue: 'Multi-session or weekly bullish reversals.', conceptBValue: 'Multi-session or weekly bearish reversals.', diff: true }
    ],
    tapeCheck: {
      prompt: 'Price rallies out of a consolidation into a 4H Bearish FVG, sweeps BSL, and shifts bearish on the 5m chart targeting the original consolidation low. Which model is this?',
      options: [
        'Market Maker Sell Model (MMSM).',
        'Market Maker Buy Model (MMBM).',
        'Volume Imbalance.'
      ],
      correctIndex: 0,
      explanation: 'A left-side rally into HTF premium followed by a bearish reversal toward the original consolidation low is an MMSM.'
    },
    relatedChapters: [
      { slug: 'ict-charter-models-6-and-7-universal-models', label: 'Market Maker Models (MMBM & MMSM)' }
    ]
  },
  {
    id: 'judas_swing_vs_turtle_soup',
    title: 'Judas Swing vs. Turtle Soup',
    shortTitle: 'Judas Swing vs. Turtle Soup',
    track: 'execution-models',
    schematicType: 'sweep_vs_breakout',
    conceptA: {
      name: 'Judas Swing',
      summary: 'A deceptive early-session move (typically at London Open 02:00–05:00 ET or NY Open 07:00–09:30 ET) that runs opposite to the intended daily direction to engineer liquidity.',
      keyPoints: [
        'Strictly tied to session opens (Midnight ET, London Open, NY Open)',
        'Forms the false move (Manipulation) of the daily Power of 3 cycle',
        'Often sweeps the Asian Range or pre-market high/low before reversing'
      ],
      idealCondition: 'On a bullish bias day, price drops sharply at 02:30 ET below the Asian Low before rallying for the London/NY session.'
    },
    conceptB: {
      name: 'Turtle Soup',
      summary: 'A time-agnostic failed-breakout reversal pattern triggered whenever price pierces a prominent swing high or low and snaps back inside.',
      keyPoints: [
        'Defined by price structure (failed 20-bar or swing breakout), not a specific clock open',
        'Can occur in any session or on Daily/Weekly swing charts',
        'Focuses on trapping breakout orders beyond an old high or low'
      ],
      idealCondition: 'Price pierces a multi-day swing high and immediately closes back below it.'
    },
    keyDifference: 'A Judas Swing is a time-anchored opening manipulation opposite to the daily bias; Turtle Soup is a structural failed-breakout pattern that can occur at any swing extreme.',
    commonConfusion: 'Labeling every midday stop-run a Judas Swing when it occurred outside the session-open manipulation window.',
    decisionRule: 'Check the clock: if the false move happens right after Midnight ET, London Open, or NY Open opposite to daily bias, it is a Judas Swing. Otherwise, evaluate it as a structural Turtle Soup.',
    specRows: [
      { dimension: 'Definition', conceptAValue: 'Session-open false move opposite to daily bias.', conceptBValue: 'Time-agnostic failed breakout of a prominent swing high/low.', diff: true },
      { dimension: 'Time Dependency', conceptAValue: 'Anchored to London/NY session opens.', conceptBValue: 'Can occur at any hour or higher-timeframe swing.', diff: true },
      { dimension: 'Primary Role', conceptAValue: 'Forms the Manipulation leg of Daily Power of 3 (AMD).', conceptBValue: 'Captures trapped breakout liquidity at old extremes.', diff: true },
      { dimension: 'Confirmation Criterion', conceptAValue: 'Open raid + MSS/CISD in the direction of daily bias.', conceptBValue: 'Wick/sweep beyond old swing + reclaim back inside.', diff: true },
      { dimension: 'Invalidation Rule', conceptAValue: 'Sustained acceptance in the manipulation direction.', conceptBValue: 'Body acceptance beyond the broken swing extreme.', diff: false },
      { dimension: 'Ideal Study Context', conceptAValue: '02:00–05:00 ET and 07:00–09:30 ET opens.', conceptBValue: 'Daily/4H/15m swing highs and lows.', diff: true }
    ],
    tapeCheck: {
      prompt: 'On a day with a bearish Daily bias, NY Open at 08:30 ET rallies sharply above the London High before collapsing downward. What is that initial 08:30 ET rally?',
      options: [
        'A Judas Swing (opening manipulation opposite to Daily bias).',
        'A Break of Structure.',
        'A Mitigation Block.'
      ],
      correctIndex: 0,
      explanation: 'An early-session rally opposite to the bearish daily bias is a textbook Judas Swing.'
    },
    relatedChapters: [
      { slug: 'judas-swing', label: 'Judas Swing' },
      { slug: 'ict-liquidity-turtle-soup-rejection-blocks', label: 'Turtle Soup & Rejection Blocks' }
    ]
  },
  {
    id: 'fpfvg_vs_regular_fvg',
    title: 'First Presented FVG (FPFVG) vs. Regular Intraday FVG',
    shortTitle: 'FPFVG vs. Regular FVG',
    track: 'execution-models',
    schematicType: 'imbalance_inversion',
    conceptA: {
      name: 'First Presented FVG (FPFVG)',
      summary: 'The very first Fair Value Gap printed immediately after the 09:30 ET equities open (often at 09:31–09:35 ET on the 1m chart), acting as a session-long equilibrium magnet.',
      keyPoints: [
        'Anchored strictly to the 09:30 ET New York cash open',
        'Acts as a session-wide reference point even after being traded through',
        'Frequently revisited during lunch or afternoon macro windows'
      ],
      idealCondition: 'Marking the 09:31 ET 1m FVG on NQ/ES and watching afternoon pullbacks respect its 50% CE.'
    },
    conceptB: {
      name: 'Regular Intraday FVG',
      summary: 'Any standard 3-candle Fair Value Gap formed during continuous trading throughout the day.',
      keyPoints: [
        'Can form at any minute of any session (Asia, London, NY)',
        'Typically serves one immediate expansion leg and is retired once violated',
        'Has no special 09:30 ET session-anchor status'
      ],
      idealCondition: 'Entering on a 5m FVG created after a 10:15 ET Market Structure Shift.'
    },
    keyDifference: 'The FPFVG is the unique first imbalance printed right after the 09:30 ET cash open that remains a session-long anchor; a regular FVG is a local 3-candle imbalance.',
    commonConfusion: 'Deleting the 09:30 ET FPFVG once price trades through it once, missing its recurring role later in the NY session.',
    decisionRule: 'Mark the 09:30–09:35 ET First Presented FVG separately on your chart and keep it visible for the entire NY session alongside local intraday FVGs.',
    specRows: [
      { dimension: 'Definition', conceptAValue: 'First 1m FVG printed right after the 09:30 ET open.', conceptBValue: 'Any 3-candle imbalance formed during continuous trading.', diff: true },
      { dimension: 'Time Anchor', conceptAValue: 'Strictly 09:30 ET equities cash open.', conceptBValue: 'Any session or timeframe.', diff: true },
      { dimension: 'Lifespan', conceptAValue: 'Referenced across the entire NY AM & PM session.', conceptBValue: 'Usually retired after its local leg completes or inverts.', diff: true },
      { dimension: 'Confirmation Criterion', conceptAValue: 'First clean 3-candle gap post-09:30 ET.', conceptBValue: 'Standard non-overlapping wicks between Candle 1 & 3.', diff: true },
      { dimension: 'Invalidation Rule', conceptAValue: 'Remains a reference level; trade stops sit outside local structure.', conceptBValue: 'Full candle body close beyond the opposite boundary.', diff: true },
      { dimension: 'Ideal Study Context', conceptAValue: 'NQ/ES 09:30 ET opening range & afternoon tape reading.', conceptBValue: 'All intraday ICT entry models.', diff: true }
    ],
    tapeCheck: {
      prompt: 'Why do index futures traders keep the 09:31 ET First Presented FVG marked on their chart even after 11:00 ET?',
      options: [
        'It acts as a session-long equilibrium reference that price often revisits in later NY windows.',
        'Because it prevents any other FVG from forming all day.',
        'Because it guarantees price will close at that exact tick.'
      ],
      correctIndex: 0,
      explanation: 'The First Presented FVG serves as a recurring session anchor throughout the New York trading day.'
    },
    relatedChapters: [
      { slug: 'the-1st-presented-fvg-the-0931-rule', label: 'First Presented FVG (09:31 Rule)' },
      { slug: 'fair-value-gaps-fvg-and-consequent-encroachment', label: 'Fair Value Gaps & CE' }
    ]
  },
  {
    id: 'obsidian_vs_bread_and_butter',
    title: 'Obsidian Model vs. Bread-and-Butter Setups',
    shortTitle: 'Obsidian vs. Bread-and-Butter',
    track: 'execution-models',
    schematicType: 'model_vs_window',
    conceptA: {
      name: 'ICT Obsidian Model',
      summary: 'A 2026 curriculum study model built around specific higher-timeframe context anchors, opening-gap alignment, and disciplined invalidation rules.',
      keyPoints: [
        'Emphasizes strict pre-session context and gap/anchor alignment',
        'Filters out low-probability chop by requiring specific structural prerequisites',
        'Designed for structured replay and rule-based execution'
      ],
      idealCondition: 'Executing only when HTF context, session anchor, and LTF displacement align cleanly.'
    },
    conceptB: {
      name: 'Bread-and-Butter Setups',
      summary: 'Core Month-9 repeatable intraday setups—primarily London/NY killzone liquidity sweeps into Order Blocks or FVGs during trending or consolidating days.',
      keyPoints: [
        'Focuses on high-frequency, foundational ICT session setups',
        'Centers on daily range expansion from Asia/London into NY',
        'Relies on classic PD arrays (OB, FVG, OTE) without complex 2026 filters'
      ],
      idealCondition: 'A clean London Open sweep of the Asian Low returning into a 15m Bullish OB.'
    },
    keyDifference: 'Bread-and-Butter setups cover foundational daily killzone plays (sweep + OB/FVG); the Obsidian Model applies stricter 2026 context and anchor filtering.',
    commonConfusion: 'Jumping into advanced 2026 named models before mastering foundational Bread-and-Butter killzone execution.',
    decisionRule: 'Build consistency on Bread-and-Butter session setups first; add Obsidian Model context filters only after logging a baseline sample.',
    specRows: [
      { dimension: 'Definition', conceptAValue: '2026 context-anchored execution model with strict filters.', conceptBValue: 'Foundational Month-9 repeatable daily killzone setups.', diff: true },
      { dimension: 'Complexity', conceptAValue: 'Advanced; layers multiple context and anchor checks.', conceptBValue: 'Foundational; sweep + PD array + session timing.', diff: true },
      { dimension: 'Primary Role', conceptAValue: 'High-selectivity filtering in 2026 index studies.', conceptBValue: 'Daily bread-and-butter session execution.', diff: true },
      { dimension: 'Confirmation Criterion', conceptAValue: 'All model-specific context anchors and LTF triggers align.', conceptBValue: 'Killzone liquidity sweep + OB/FVG/OTE reaction.', diff: true },
      { dimension: 'Invalidation Rule', conceptAValue: 'Defined model-specific stop and context failure.', conceptBValue: 'Break of the entry PD array or session extreme.', diff: false },
      { dimension: 'Ideal Study Context', conceptAValue: '2026 mentorship replay studies.', conceptBValue: 'Core Forex and Index killzone practice.', diff: true }
    ],
    tapeCheck: {
      prompt: 'Which approach is best suited as a trader’s foundational daily killzone playbook before layering advanced 2026 filters?',
      options: [
        'Bread-and-Butter setups (classic sweep + OB/FVG in London/NY killzones).',
        'Trading without any stop loss.',
        'Ignoring session times completely.'
      ],
      correctIndex: 0,
      explanation: 'Bread-and-Butter setups build the core killzone and PD array habits needed before adding specialized model filters.'
    },
    relatedChapters: [
      { slug: 'ict-2026-obsidian-model', label: 'Obsidian Model' },
      { slug: 'core-content-month-9-consolidations-and-bread-and-butter', label: 'Bread-and-Butter Setups' }
    ]
  },
  {
    id: 'asia_vs_london_vs_ny_am',
    title: 'Asia Range vs. London Killzone vs. NY AM Killzone',
    shortTitle: 'Asia vs. London vs. NY AM',
    track: 'time-narrative',
    schematicType: 'session_windows',
    conceptA: {
      name: 'Asia Range & London Killzone',
      summary: 'Asia (20:00–00:00 ET) typically builds the initial consolidation box; London (02:00–05:00 ET) frequently engineers the Judas sweep of Asia and sets the High/Low of the Day.',
      keyPoints: [
        'Asia Range: 20:00–00:00 ET — establishes key resting BSL/SSL boundaries',
        'London Killzone: 02:00–05:00 ET — high probability of forming LOD/HOD',
        'London often raids one side of Asia before expanding'
      ],
      idealCondition: 'London Open sweeps Asian Low at 02:45 ET and rallies toward Previous Day High.'
    },
    conceptB: {
      name: 'NY AM Killzone (07:00–10:00 / 11:00 ET)',
      summary: 'The New York morning overlap and 09:30 ET equities open, driving either trend continuation from London or a mid-session reversal.',
      keyPoints: [
        '08:30 ET news releases (CPI/NFP/PPI) and 09:30 ET stock market open',
        'Continuations often pull back into London displacement FVGs/OTEs',
        'Reversals often sweep London High/Low when HTF PD arrays are reached'
      ],
      idealCondition: 'NY AM pulls back at 08:45 ET into a London Bullish FVG and expands through the 09:30 ET open.'
    },
    keyDifference: 'Asia builds the range; London initiates the primary daily expansion or Judas sweep; NY AM delivers continuation or reversal around 08:30/09:30 ET.',
    commonConfusion: 'Expecting Asia Range to trend like NY AM, or forgetting that London often sets the opposing extreme that NY AM targets or continues from.',
    decisionRule: 'Mark Asia High/Low before London; track whether London formed the daily extreme; execute NY AM as a continuation if HTF target remains open, or reversal if HTF PD array was hit.',
    specRows: [
      { dimension: 'Time Window (NY ET)', conceptAValue: 'Asia: 20:00–00:00 ET | London: 02:00–05:00 ET.', conceptBValue: 'NY AM: 07:00–11:00 ET (09:30 ET cash open).', diff: true },
      { dimension: 'Typical PO3 Role', conceptAValue: 'Accumulation (Asia) & Manipulation / Early Distribution (London).', conceptBValue: 'Continuation Distribution or Reversal after London.', diff: true },
      { dimension: 'Primary Catalysts', conceptAValue: 'European open & Asian Range liquidity sweeps.', conceptBValue: '08:30 ET macro news & 09:30 ET equities open.', diff: true },
      { dimension: 'Key Reference Levels', conceptAValue: 'Asian High/Low, Midnight ET Open.', conceptBValue: 'London High/Low, 08:30 ET Open, 09:30 ET Opening Range.', diff: true },
      { dimension: 'Invalidation Rule', conceptAValue: 'Break of London manipulation extreme.', conceptBValue: 'Failure of 09:30 ET opening range shift.', diff: false },
      { dimension: 'Ideal Study Context', conceptAValue: 'EUR/USD, GBP/USD, Gold.', conceptBValue: 'NQ, ES, EUR/USD, Gold.', diff: true }
    ],
    tapeCheck: {
      prompt: 'Which session typically builds the tight initial consolidation box whose High and Low are raided during the London Open?',
      options: [
        'The Asia Range (20:00–00:00 ET).',
        'New York Lunch (12:00–13:00 ET).',
        'The 16:00 ET Futures Close.'
      ],
      correctIndex: 0,
      explanation: 'The Asia Range (20:00–00:00 ET) commonly forms the initial liquidity box raided by London.'
    },
    relatedChapters: [
      { slug: 'kill-zones-explained', label: 'Kill Zones Explained' },
      { slug: 'asian-range-london-open', label: 'Asian Range & London Open' },
      { slug: 'ict-lunch-afternoon-session-models', label: 'NY Open, Lunch & Afternoon' }
    ]
  },
  {
    id: 'quarterly_theory_vs_po3',
    title: 'Quarterly Theory vs. Power of 3 (AMD)',
    shortTitle: 'Quarterly Theory vs. PO3',
    track: 'time-narrative',
    schematicType: 'crt_vs_amd',
    conceptA: {
      name: 'Quarterly Theory',
      summary: 'A fractal time-division framework splitting every time cycle (Year, Month, Week, Day, 6-Hour Session, 90-Min Window) into four equal Quarters (Q1–Q4).',
      keyPoints: [
        'Divides any time cycle into Q1 (Accumulation), Q2 (Manipulation), Q3 (Distribution), Q4 (Continuation/Reversal)',
        'Applies identically to 90-minute intraday blocks and 4-quarter yearly cycles',
        'Emphasizes Q2 as the primary manipulation window'
      ],
      idealCondition: 'Identifying Q2 (e.g., 07:30–09:00 ET or Tuesday) sweeping liquidity before Q3 expansion.'
    },
    conceptB: {
      name: 'Power of 3 (AMD)',
      summary: 'The three-phase OHLC candle model: Accumulation around the open, Manipulation against the true direction, and Distribution toward the close.',
      keyPoints: [
        'Focuses on 3 functional phases rather than 4 fixed clock quarters',
        'Directly maps to a single candle’s Open, High, Low, Close anatomy',
        'Anchored to opening prices (Midnight ET, 08:30 ET, Weekly Open)'
      ],
      idealCondition: 'Daily candle opens at 00:00 ET, manipulates below open to form the Low of Day, and distributes higher.'
    },
    keyDifference: 'Power of 3 describes the 3-phase OHLC candle cycle (Accumulation, Manipulation, Distribution); Quarterly Theory maps those phases onto 4 equal time quarters (Q1–Q4).',
    commonConfusion: 'Treating Q1–Q4 as rigid mechanical buy/sell signals without checking higher-timeframe liquidity and PD array context.',
    decisionRule: 'Use Power of 3 to read candle OHLC behavior around opening prices; use Quarterly Theory to anticipate when Q2 manipulation is likely to peak.',
    specRows: [
      { dimension: 'Definition', conceptAValue: '4-quarter fractal time division (Q1, Q2, Q3, Q4).', conceptBValue: '3-phase OHLC delivery cycle (Accumulate, Manipulate, Distribute).', diff: true },
      { dimension: 'Cycle Structure', conceptAValue: 'Equal time blocks (e.g. 90-min quarters inside 6h sessions).', conceptBValue: 'Event-driven phases around an opening price.', diff: true },
      { dimension: 'Manipulation Phase', conceptAValue: 'Q2 (second quarter of the cycle).', conceptBValue: 'Judas Swing against the true daily/weekly bias.', diff: false },
      { dimension: 'Confirmation Criterion', conceptAValue: 'Q2 sweep followed by Q3 shift/expansion.', conceptBValue: 'Opening-price sweep followed by MSS/CISD.', diff: true },
      { dimension: 'Invalidation Rule', conceptAValue: 'Failure of Q3 to displace away from Q2 extreme.', conceptBValue: 'Price accepting beyond the manipulation extreme.', diff: false },
      { dimension: 'Ideal Study Context', conceptAValue: '90-minute intraday blocks and weekly day-of-week timing.', conceptBValue: 'Daily and weekly candle OHLC framing.', diff: true }
    ],
    tapeCheck: {
      prompt: 'In Quarterly Theory, which quarter most commonly corresponds to the Manipulation (Judas) phase of the cycle?',
      options: [
        'Q2 (the second quarter).',
        'Q4 (the final quarter).',
        'Q1 (only the first 5 minutes).'
      ],
      correctIndex: 0,
      explanation: 'Quarterly Theory maps Q1 to Accumulation, Q2 to Manipulation, Q3 to Distribution, and Q4 to Continuation/Reversal.'
    },
    relatedChapters: [
      { slug: 'quarterly-theory-seasonality', label: 'Quarterly Theory & Seasonality' },
      { slug: 'daily-profiles-and-intraday-power-of-three-po3', label: 'Daily Profiles & PO3' }
    ]
  }
];
