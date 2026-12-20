import type { ConceptComparison } from '../types';

export const comparisonsBatch1: ConceptComparison[] = [
  {
    id: 'vi_vs_fvg_vs_void',
    title: 'Volume Imbalance vs. Fair Value Gap vs. Liquidity Void',
    shortTitle: 'VI vs. FVG vs. Liquidity Void',
    track: 'pd-arrays',
    schematicType: 'imbalance_inversion',
    conceptA: {
      name: 'Volume Imbalance (VI) & Liquidity Void',
      summary: 'A Volume Imbalance is an open-to-close body separation where adjacent wicks overlap; a Liquidity Void is a wide multi-candle displacement stretch with minimal opposing prints.',
      keyPoints: [
        'Volume Imbalance: candle bodies separate while wicks still overlap',
        'Liquidity Void: rapid multi-bar range expansion leaving thin two-sided trading',
        'Both mark areas of rapid repricing rather than standard 3-candle FVG boundaries'
      ],
      idealCondition: 'Marking a clean body-to-body gap inside a session displacement leg alongside higher-timeframe context.'
    },
    conceptB: {
      name: 'Fair Value Gap (FVG)',
      summary: 'A specific 3-candle imbalance where Candle 1 and Candle 3 wicks do not overlap across Candle 2.',
      keyPoints: [
        'Defined strictly by non-overlapping wicks of Candle 1 and Candle 3',
        'Has an exact upper edge, lower edge, and 50% Consequent Encroachment',
        'Invalidated by a full candle body close through the opposite boundary'
      ],
      idealCondition: 'First pullback into a 3-candle FVG formed immediately after a liquidity sweep and structure shift.'
    },
    keyDifference: 'Volume Imbalances separate candle bodies while wicks overlap; Fair Value Gaps separate Candle 1 and Candle 3 wicks; Liquidity Voids span wider multi-candle displacement.',
    commonConfusion: 'Labeling any large candle as a Liquidity Void or treating a Volume Imbalance as identical to a 3-candle FVG without marking exact open/close coordinates.',
    decisionRule: 'Check the wicks first: if Candle 1 and Candle 3 wicks do not touch, mark an FVG. If wicks overlap but bodies gap, mark a Volume Imbalance.',
    specRows: [
      { dimension: 'Definition', conceptAValue: 'Body-to-body gap (VI) or wide multi-bar displacement stretch (Void).', conceptBValue: '3-candle wick non-overlap between Candle 1 and Candle 3.', diff: true },
      { dimension: 'Structural Origin', conceptAValue: 'Sudden open/close discontinuity or extended one-sided expansion.', conceptBValue: 'Single impulsive middle candle (Candle 2) separating outer wicks.', diff: true },
      { dimension: 'Primary Role', conceptAValue: 'Highlights thin liquidity zones and body-separation pivots.', conceptBValue: 'Provides a precise retracement zone with a 50% CE midpoint.', diff: true },
      { dimension: 'Confirmation Criterion', conceptAValue: 'Reaction at the open/close body boundary.', conceptBValue: 'Respect inside the wick-to-wick gap or 50% CE level.', diff: true },
      { dimension: 'Invalidation Rule', conceptAValue: 'Full body close through the opposite body boundary.', conceptBValue: 'Full candle body close beyond the far wick boundary.', diff: true },
      { dimension: 'Ideal Study Context', conceptAValue: 'Intraday session repricing and futures contract gaps.', conceptBValue: 'Post-MSS retracements in discount or premium.', diff: true }
    ],
    tapeCheck: {
      prompt: 'Candle 1 and Candle 2 have overlapping wicks, but Candle 1 closed at 100 and Candle 2 opened at 104 with no body overlap. Which imbalance is this?',
      options: [
        'Volume Imbalance (body separation with overlapping wicks).',
        'Standard 3-candle Fair Value Gap.',
        'Inverse Fair Value Gap.'
      ],
      correctIndex: 0,
      explanation: 'A Volume Imbalance occurs when candle bodies separate while wicks still overlap; a standard FVG requires non-overlapping wicks across 3 candles.'
    },
    relatedChapters: [
      { slug: 'fair-value-gaps-fvg-and-consequent-encroachment', label: 'Fair Value Gaps & CE' },
      { slug: 'volume-imbalance-liquidity-void', label: 'Volume Imbalances & Voids' }
    ]
  },
  {
    id: 'breaker_vs_mitigation_vs_rejection',
    title: 'Breaker Block vs. Mitigation Block vs. Rejection Block',
    shortTitle: 'Breaker vs. Mitigation vs. Rejection',
    track: 'pd-arrays',
    schematicType: 'ob_vs_breaker',
    conceptA: {
      name: 'Breaker Block',
      summary: 'A failed Order Block that swept a prior swing high or low before breaking in the opposite direction.',
      keyPoints: [
        'Must sweep liquidity (higher high or lower low) prior to failing',
        'Traps participants who entered on the original breakout',
        'Acts as opposing support/resistance on retest'
      ],
      idealCondition: 'Price sweeps a prominent high, then displaces through the last down-close candle, creating a bearish Breaker.'
    },
    conceptB: {
      name: 'Mitigation Block & Rejection Block',
      summary: 'A Mitigation Block forms after a failure swing (no liquidity sweep); a Rejection Block marks long wicks at a swing extreme where bodies closed inside.',
      keyPoints: [
        'Mitigation Block: fails to make a new extreme before breaking structure',
        'Rejection Block: defined by the wick extreme vs. candle body open/close',
        'Neither requires a prior external liquidity sweep like a Breaker'
      ],
      idealCondition: 'Mitigation Block on a lower-high reversal; Rejection Block when long wicks reject a key HTF level.'
    },
    keyDifference: 'Breakers require a liquidity sweep before failing; Mitigation Blocks form from a failure swing without a sweep; Rejection Blocks focus on long-wick extremes.',
    commonConfusion: 'Calling every failed swing a Breaker Block. Without a prior liquidity sweep, a failed swing is a Mitigation Block.',
    decisionRule: 'Did price sweep the prior high/low before reversing through the block? Yes = Breaker Block. No sweep (lower high/higher low) = Mitigation Block.',
    specRows: [
      { dimension: 'Definition', conceptAValue: 'Failed OB that swept liquidity before reversing.', conceptBValue: 'Failure-swing block (Mitigation) or wick-extreme zone (Rejection).', diff: true },
      { dimension: 'Structural Origin', conceptAValue: 'Swing extreme that took out a prior high or low.', conceptBValue: 'Lower high / higher low failure swing or long-wick rejection.', diff: true },
      { dimension: 'Primary Role', conceptAValue: 'Opposing launchpad exploiting trapped breakout orders.', conceptBValue: 'Rebalancing trapped positions or wick-rejection extremes.', diff: true },
      { dimension: 'Confirmation Criterion', conceptAValue: 'Liquidity sweep followed by opposite displacement.', conceptBValue: 'Structure break without sweep (Mitigation) or wick rejection.', diff: true },
      { dimension: 'Invalidation Rule', conceptAValue: 'Body close beyond the outer boundary of the Breaker.', conceptBValue: 'Body close beyond the failure swing or wick extreme.', diff: false },
      { dimension: 'Ideal Study Context', conceptAValue: 'Reversals after stop runs at session or daily highs/lows.', conceptBValue: 'Exhaustion turns and HTF wick-rejection reactions.', diff: true }
    ],
    tapeCheck: {
      prompt: 'An uptrend prints a lower high (failing to take the previous high) and then breaks below the intermediate low. What PD array is left at that intermediate low?',
      options: [
        'Mitigation Block — no prior liquidity sweep occurred.',
        'Breaker Block — all failed swings are Breakers.',
        'New Day Opening Gap.'
      ],
      correctIndex: 0,
      explanation: 'Because price failed to sweep the previous high before reversing, it is a Mitigation Block rather than a Breaker Block.'
    },
    relatedChapters: [
      { slug: 'breaker-blocks-trading-failed-order-blocks', label: 'Breaker Blocks' },
      { slug: 'mitigation-and-rejection-blocks', label: 'Mitigation & Rejection Blocks' }
    ]
  },
  {
    id: 'ote_vs_fvg',
    title: 'Optimal Trade Entry (OTE) vs. Fair Value Gap (FVG)',
    shortTitle: 'OTE vs. FVG',
    track: 'pd-arrays',
    schematicType: 'ote_vs_fvg',
    conceptA: {
      name: 'Optimal Trade Entry (OTE)',
      summary: 'A Fibonacci retracement band (62% to 79%, with a 70.5% midpoint) measured across a single displacement impulse leg.',
      keyPoints: [
        'Geometric ratio zone inside a dealing range (61.8%–79.0%)',
        'Measures deep discount (for longs) or deep premium (for shorts)',
        'Depends on accurately anchoring the impulse swing low and swing high'
      ],
      idealCondition: 'A 70.5% OTE retracement overlapping an unmitigated Fair Value Gap or Order Block.'
    },
    conceptB: {
      name: 'Fair Value Gap (FVG)',
      summary: 'A discrete 3-candle price imbalance created by rapid displacement, independent of Fibonacci ratios.',
      keyPoints: [
        'Defined by actual candle price coordinates (Candle 1 & Candle 3 wicks)',
        'Can sit anywhere in the dealing range (shallow 30% or deep 75%)',
        'Provides exact invalidation boundaries and 50% CE'
      ],
      idealCondition: 'First retracement into a fresh FVG positioned inside the discount half of the dealing range.'
    },
    keyDifference: 'OTE is a proportional Fibonacci zone (62%–79%) of an impulse leg; an FVG is an actual 3-candle price imbalance on the tape.',
    commonConfusion: 'Blindly placing limit orders at 70.5% OTE without checking whether a PD array (like an FVG or OB) actually sits there.',
    decisionRule: 'Use the FVG for exact price boundaries and invalidation; use OTE to confirm the FVG sits in deep discount/premium.',
    specRows: [
      { dimension: 'Definition', conceptAValue: 'Fibonacci retracement zone (62%–79%, 70.5% sweet spot).', conceptBValue: '3-candle price imbalance between Candle 1 and Candle 3 wicks.', diff: true },
      { dimension: 'Structural Origin', conceptAValue: 'Measured from swing low to swing high of an impulse.', conceptBValue: 'Created by one-sided displacement on Candle 2.', diff: true },
      { dimension: 'Primary Role', conceptAValue: 'Ensures deep discount/premium pricing before entry.', conceptBValue: 'Identifies exact unfilled price coordinates.', diff: true },
      { dimension: 'Confirmation Criterion', conceptAValue: 'Price reaches 62%–79% and aligns with a PD array.', conceptBValue: 'Price taps the gap or 50% CE and rejects.', diff: true },
      { dimension: 'Invalidation Rule', conceptAValue: 'Break of the 100% impulse origin swing.', conceptBValue: 'Full candle body close beyond the opposite FVG edge.', diff: true },
      { dimension: 'Ideal Study Context', conceptAValue: 'Confluence filter on trending NY/London legs.', conceptBValue: 'Direct execution zone on 1m–15m charts.', diff: true }
    ],
    tapeCheck: {
      prompt: 'An FVG forms near the 30% retracement (premium for a buy), while a second FVG sits at the 70.5% OTE level. Which aligns with deep discount?',
      options: [
        'The FVG overlapping the 70.5% OTE level in deep discount.',
        'The 30% FVG because it is closer to the high.',
        'Neither — OTE and FVG cannot overlap.'
      ],
      correctIndex: 0,
      explanation: 'In a bullish impulse, 70.5% OTE sits in deep discount, providing stronger confluence when paired with an FVG.'
    },
    relatedChapters: [
      { slug: 'optimal-trade-entry-ote', label: 'Optimal Trade Entry (OTE)' },
      { slug: 'fair-value-gaps-fvg-and-consequent-encroachment', label: 'Fair Value Gaps & CE' },
      { slug: 'ict-pd-array-selection-price-delivery-continuum', label: 'PD Array Matrix' }
    ]
  },
  {
    id: 'enigma_vs_reaper_vs_reflection_fvg',
    title: 'Enigma FVG vs. Reaper FVG vs. Reflection FVG',
    shortTitle: 'Enigma vs. Reaper vs. Reflection',
    track: 'pd-arrays',
    schematicType: 'imbalance_inversion',
    conceptA: {
      name: 'Enigma FVG & Reflection FVG',
      summary: 'Enigma and Reflection FVGs are specialized 2026 curriculum study variants examining nested or mirrored gap alignments across adjacent dealing ranges.',
      keyPoints: [
        'Enigma FVG: studies how a specific gap aligns with a broader PD array matrix',
        'Reflection FVG: examines mirrored gap symmetry across a liquidity pivot',
        'Requires exact source definitions before labeling on a chart'
      ],
      idealCondition: 'Documenting symbol, timeframe, and exact gap boundaries during structured replay study.'
    },
    conceptB: {
      name: 'Reaper FVG',
      summary: 'A reviewed 2026 variant combining two nested gaps in a breaker context—where an inverted gap and a fresh opposing FVG overlap.',
      keyPoints: [
        'Combines an invalidated/inverted FVG with a fresh opposing FVG',
        'Operates within a Breaker Block structural context',
        'Not every failed inversion qualifies as a Reaper FVG'
      ],
      idealCondition: 'Studying nested overlap, wick excursions, and body placement together inside a breaker sequence.'
    },
    keyDifference: 'Reaper FVG specifically pairs nested opposing gaps inside a breaker context; Enigma and Reflection FVGs focus on broader matrix alignment and mirrored symmetry.',
    commonConfusion: 'Applying specialized 2026 labels to any random overlapping gap without verifying the breaker or symmetry criteria.',
    decisionRule: 'Log the basic FVG/IFVG boundaries first; only apply Reaper, Enigma, or Reflection labels when all source criteria are met.',
    specRows: [
      { dimension: 'Definition', conceptAValue: 'Specialized matrix-aligned (Enigma) or mirrored (Reflection) FVG studies.', conceptBValue: 'Two nested opposing gaps inside a Breaker Block context.', diff: true },
      { dimension: 'Structural Origin', conceptAValue: 'Range symmetry or higher-timeframe matrix alignment.', conceptBValue: 'Failed FVG inversion overlapping a fresh opposing FVG.', diff: true },
      { dimension: 'Primary Role', conceptAValue: 'Maps symmetry and matrix confluence across swings.', conceptBValue: 'Highlights dual-gap overlap at structural reversal points.', diff: true },
      { dimension: 'Confirmation Criterion', conceptAValue: 'Verified symmetry or matrix alignment rules.', conceptBValue: 'Breaker context plus decisive body close through the prior gap.', diff: true },
      { dimension: 'Invalidation Rule', conceptAValue: 'Body close beyond the outer study boundary.', conceptBValue: 'Full body close reclaiming the nested breaker/IFVG zone.', diff: false },
      { dimension: 'Ideal Study Context', conceptAValue: 'Advanced 2026 replay cataloging.', conceptBValue: 'Reversal studies combining Breakers and IFVGs.', diff: true }
    ],
    tapeCheck: {
      prompt: 'True or False: Every failed Fair Value Gap that inverts into an IFVG is automatically a Reaper FVG.',
      options: [
        'False — a Reaper FVG involves nested opposing gaps in a breaker context.',
        'True — Reaper is just another name for any IFVG.',
        'True — if it occurs on a 1-minute chart.'
      ],
      correctIndex: 0,
      explanation: 'A Reaper FVG is a specific nested-gap breaker context, not every standard IFVG.'
    },
    relatedChapters: [
      { slug: 'ict-2026-enigma-reaper-reflection-fvg', label: 'Enigma, Reaper & Reflection FVG' },
      { slug: 'reaper-ifvg-and-suspension-block-advancements', label: 'Suspension & Reaper FVG' },
      { slug: 'rdrb-balanced-price-range-and-enigma-fvg', label: 'BPR, RDRB & Enigma FVG' }
    ]
  },
  {
    id: 'ndog_vs_nwog_vs_rth_gap',
    title: 'NDOG vs. NWOG vs. RTH Gap',
    shortTitle: 'NDOG vs. NWOG vs. RTH Gap',
    track: 'pd-arrays',
    schematicType: 'gap_vs_fvg',
    conceptA: {
      name: 'NDOG & NWOG (Electronic Gaps)',
      summary: 'NDOG is the 17:00–18:00 ET daily futures settlement gap; NWOG is the Friday 17:00 ET close to Sunday 18:00 ET weekly open gap.',
      keyPoints: [
        'NDOG: resets daily at 17:00–18:00 ET maintenance window',
        'NWOG: spans the weekend close-to-open and anchors the entire week',
        'Both retain relevance across sessions even after initial price overlap'
      ],
      idealCondition: 'Using NWOG 50% CE as a weekly equilibrium reference and NDOG for intraday NY AM pivots.'
    },
    conceptB: {
      name: 'RTH Gap (09:30 AM Equities Open)',
      summary: 'The Regular Trading Hours gap between the 16:00/16:15 ET cash close and the 09:30 ET New York equities open.',
      keyPoints: [
        'Anchored to cash-session equity hours (09:30 ET open)',
        'Reflects overnight Globex/electronic repricing relative to cash close',
        'Frequently acts as a magnet or support/resistance during the morning session'
      ],
      idealCondition: 'Watching 09:30–10:30 ET price delivery test the prior 16:00 ET cash close or RTH gap 50% midpoint.'
    },
    keyDifference: 'NDOG/NWOG measure electronic futures settlement breaks (17:00–18:00 ET); RTH Gaps measure the cash equity close-to-open discontinuity (16:00–09:30 ET).',
    commonConfusion: 'Mixing up RTH cash-session gaps with electronic NDOG/NWOG coordinates on index futures charts.',
    decisionRule: 'Mark NWOG on Sunday evening for weekly framing, NDOG daily at 18:00 ET, and RTH Gap at 09:30 ET for cash-open equities context.',
    specRows: [
      { dimension: 'Definition', conceptAValue: 'Daily (NDOG) or Weekly (NWOG) 17:00–18:00 ET settlement gaps.', conceptBValue: 'Cash equity gap between 16:00 ET close and 09:30 ET open.', diff: true },
      { dimension: 'Structural Origin', conceptAValue: 'CME electronic maintenance / weekend pause.', conceptBValue: 'Overnight electronic move vs. prior RTH cash close.', diff: true },
      { dimension: 'Primary Role', conceptAValue: 'Macro weekly (NWOG) and daily (NDOG) equilibrium anchors.', conceptBValue: 'Morning cash-open magnet and mean-reversion reference.', diff: true },
      { dimension: 'Confirmation Criterion', conceptAValue: 'Wick or body reaction at gap edges or 50% CE.', conceptBValue: '09:30 ET opening range sweep into or away from the RTH gap.', diff: true },
      { dimension: 'Invalidation Rule', conceptAValue: 'Remains a reference level; trade invalidation depends on setup.', conceptBValue: 'Sustained acceptance beyond the gap in the opposite direction.', diff: false },
      { dimension: 'Ideal Study Context', conceptAValue: 'Index futures (NQ/ES) multi-day and intraday framing.', conceptBValue: '09:30–11:00 ET New York cash open execution.', diff: true }
    ],
    tapeCheck: {
      prompt: 'Which gap is formed between Friday 17:00 ET and Sunday 18:00 ET on index futures?',
      options: [
        'New Week Opening Gap (NWOG).',
        'New Day Opening Gap (NDOG).',
        'Regular Trading Hours (RTH) Gap.'
      ],
      correctIndex: 0,
      explanation: 'The Friday 17:00 ET close to Sunday 18:00 ET reopen is the New Week Opening Gap (NWOG).'
    },
    relatedChapters: [
      { slug: 'opening-gap-matrices-ndog-nwog-csod', label: 'Opening Gaps: NDOG, NWOG & RTH' }
    ]
  },
  {
    id: 'sweep_vs_liquidity_run',
    title: 'Liquidity Sweep vs. Liquidity Run',
    shortTitle: 'Liquidity Sweep vs. Liquidity Run',
    track: 'structure-liquidity',
    schematicType: 'sweep_vs_breakout',
    conceptA: {
      name: 'Liquidity Sweep',
      summary: 'A brief excursion beyond a high or low that triggers resting stops and immediately reverses back inside the prior range.',
      keyPoints: [
        'Characterized by quick rejection and opposing displacement',
        'Often leaves a long wick on higher timeframes',
        'Signals a potential reversal back toward opposing liquidity'
      ],
      idealCondition: 'Session open pierces Previous Day High, rejects immediately, and shifts market structure downward.'
    },
    conceptB: {
      name: 'Liquidity Run',
      summary: 'A sustained directional drive through a liquidity pool that continues expanding toward the next major higher-timeframe pool.',
      keyPoints: [
        'Driven by strong higher-timeframe directional bias',
        'Candle bodies close firmly beyond the swept level',
        'Uses internal pools as stepping stones rather than reversal points'
      ],
      idealCondition: 'Price drives through an intraday high with displacement and continues toward Previous Week High.'
    },
    keyDifference: 'A Liquidity Sweep rejects the level and reverses; a Liquidity Run drives through the level with acceptance to reach a further target.',
    commonConfusion: 'Fading every high that gets pierced, assuming it is a Sweep, when higher-timeframe bias favors a Liquidity Run.',
    decisionRule: 'Wait for candle close and displacement: immediate rejection + MSS = Sweep. Sustained body acceptance + continuation = Liquidity Run.',
    specRows: [
      { dimension: 'Definition', conceptAValue: 'Short-lived stop raid followed by immediate reversal.', conceptBValue: 'Sustained directional expansion through a pool toward a further target.', diff: true },
      { dimension: 'Structural Origin', conceptAValue: 'Manipulation / stop-hunt against a key range boundary.', conceptBValue: 'Strong HTF draw on liquidity pulling price through interim pools.', diff: true },
      { dimension: 'Primary Role', conceptAValue: 'Initiates a reversal leg back into the range.', conceptBValue: 'Expands an active trend leg to external targets.', diff: true },
      { dimension: 'Confirmation Criterion', conceptAValue: 'Quick reclaim back inside + opposite MSS/CISD.', conceptBValue: 'Full body closes beyond the level + continuation FVG.', diff: true },
      { dimension: 'Invalidation Rule', conceptAValue: 'Continued body acceptance beyond the swept level.', conceptBValue: 'Sharp reversal closing back inside with opposing displacement.', diff: true },
      { dimension: 'Ideal Study Context', conceptAValue: 'Counter-trend raids at session highs/lows.', conceptBValue: 'Trending days aligned with Daily/Weekly draw.', diff: true }
    ],
    tapeCheck: {
      prompt: 'Price breaks above an Asian High with three consecutive 15m bullish body closes and holds above it on a shallow FVG retest. Is this a Sweep or a Run?',
      options: [
        'Liquidity Run — price showed body acceptance and continued expanding.',
        'Liquidity Sweep — all high breaks are sweeps.',
        'Mitigation Block.'
      ],
      correctIndex: 0,
      explanation: 'Body acceptance and continuation above the level indicate a Liquidity Run rather than a reversal Sweep.'
    },
    relatedChapters: [
      { slug: 'liquidity-sweep-vs-stop-hunt', label: 'Liquidity Sweep vs Stop Hunt' },
      { slug: 'liquidity-engineering-and-liquidity-runs', label: 'Liquidity Engineering & Runs' }
    ]
  }
];
