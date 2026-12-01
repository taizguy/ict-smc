// Generated from conceptsData.ts by scripts/generate-catalog.ts.
import type { ICTConcept } from '../types';
export interface ConceptIndexEntry { id: string; name: string; category: ICTConcept['category']; shortDefinition: string; diagramType: ICTConcept['diagramType']; path: string; }
export const conceptIndex: ConceptIndexEntry[] = [
  {
    "id": "market_mechanics_liquidity",
    "name": "Order Book & Market Liquidity",
    "category": "foundations",
    "shortDefinition": "The availability of resting limit orders (bids/asks) in the exchange matching engine that allows aggressive market orders to execute with controlled slippage.",
    "diagramType": "top_down_matrix",
    "path": "/tools/glossary/foundations/order-book-market-liquidity/"
  },
  {
    "id": "buy_side_liquidity",
    "name": "Buy Side Liquidity (BSL)",
    "category": "liquidity",
    "shortDefinition": "A concentration of executable buy orders resting above significant highs, consisting of short traders' stop losses and breakout buyers' stop orders.",
    "diagramType": "liquidity_sweep",
    "path": "/tools/glossary/liquidity/buy-side-liquidity/"
  },
  {
    "id": "sell_side_liquidity",
    "name": "Sell Side Liquidity (SSL)",
    "category": "liquidity",
    "shortDefinition": "A concentration of executable sell orders resting below meaningful lows, composed of long traders' stop losses and breakout sellers' sell stop orders.",
    "diagramType": "liquidity_sweep",
    "path": "/tools/glossary/liquidity/sell-side-liquidity/"
  },
  {
    "id": "market_structure_bos_mss_choch",
    "name": "Market Structure: BOS vs MSS vs CHoCH",
    "category": "structure",
    "shortDefinition": "The framework of swings organizing price progression: BOS confirms trend continuation, CHoCH signals the first structural interruption, and MSS confirms a high-quality directional shift supported by displacement.",
    "diagramType": "mss_sequence",
    "path": "/tools/glossary/structure/market-structure-bos-mss-choch/"
  },
  {
    "id": "displacement_engine",
    "name": "Displacement (The Engine)",
    "category": "imbalances",
    "shortDefinition": "An aggressive, sudden, one-sided price expansion characterized by large candle bodies, small wicks, and substantial volume, signaling institutional sponsorship.",
    "diagramType": "fvg_formation",
    "path": "/tools/glossary/imbalances/displacement/"
  },
  {
    "id": "fair_value_gap",
    "name": "Fair Value Gap (FVG)",
    "category": "imbalances",
    "shortDefinition": "A three-candle wick-range relationship, measured after candle 3 closes. Bullish: candle 1 high is below candle 3 low. Bearish: candle 3 high is below candle 1 low.",
    "diagramType": "fvg_formation",
    "path": "/tools/glossary/imbalances/fair-value-gap/"
  },
  {
    "id": "consequent_encroachment",
    "name": "Consequent Encroachment (CE 50%)",
    "category": "imbalances",
    "shortDefinition": "The exact 50% mathematical midpoint of a Fair Value Gap, Liquidity Void, or Volume Imbalance, serving as the algorithmic equilibrium of the imbalance.",
    "diagramType": "fvg_formation",
    "path": "/tools/glossary/imbalances/consequent-encroachment/"
  },
  {
    "id": "order_block",
    "name": "Order Block (OB)",
    "category": "order_blocks",
    "shortDefinition": "A selected reference candle or candle run in an ICT study model. Record the run, first opening reference and body or full-range boundaries before evaluating a retest.",
    "diagramType": "order_block",
    "path": "/tools/glossary/order-blocks/order-block/"
  },
  {
    "id": "breaker_block",
    "name": "Breaker Block",
    "category": "order_blocks",
    "shortDefinition": "A failed Order Block that swept liquidity (formed a higher high or lower low) before being violently broken by displacement, inverting its support/resistance role.",
    "diagramType": "breaker_block",
    "path": "/tools/glossary/order-blocks/breaker-block/"
  },
  {
    "id": "inverse_fair_value_gap",
    "name": "Inverse Fair Value Gap (IFVG)",
    "category": "imbalances",
    "shortDefinition": "A Fair Value Gap that was violated and closed through by opposing price action, flipping its role from support to resistance (or vice versa).",
    "diagramType": "fvg_formation",
    "path": "/tools/glossary/imbalances/inverse-fair-value-gap/"
  },
  {
    "id": "ict_2022_model",
    "name": "ICT 2022 Mentorship Model",
    "category": "models",
    "shortDefinition": "The canonical 5-step retail mentorship framework: 1. Higher Timeframe Liquidity Sweep, 2. Lower Timeframe Displacement, 3. Market Structure Shift, 4. FVG Retracement Entry, 5. Target Opposing Liquidity.",
    "diagramType": "top_down_matrix",
    "path": "/tools/glossary/trade-models/ict-2022-model/"
  },
  {
    "id": "silver_bullet_model",
    "name": "ICT Silver Bullet Model",
    "category": "models",
    "shortDefinition": "A time-based execution model focused on a 1-hour algorithmic window (10:00 - 11:00 AM NY time) targeting a minimum of 10-15 handles on indices or 15-20 pips on forex.",
    "diagramType": "session_timeline",
    "path": "/tools/glossary/trade-models/silver-bullet-model/"
  },
  {
    "id": "power_of_three_amd",
    "name": "Power of Three (AMD): Accumulation, Manipulation, Distribution",
    "category": "time_sessions",
    "shortDefinition": "The universal 3-phase delivery cycle of every candlestick or session: Accumulation (consolidation near Open), Manipulation (false move opposite to true direction / Judas Swing), and Distribution (expansion toward true target).",
    "diagramType": "po3_amd",
    "path": "/tools/glossary/time-and-sessions/power-of-three-amd/"
  },
  {
    "id": "sessions_killzones_timing",
    "name": "Sessions & Killzones Timing",
    "category": "time_sessions",
    "shortDefinition": "The algorithmic time windows where institutional interbank liquidity injection peaks: Asian Session (19:00 - 00:00), London Killzone (02:00 - 05:00), New York AM Killzone (08:30 - 11:00), and London Close (10:00 - 12:00 NY).",
    "diagramType": "session_timeline",
    "path": "/tools/glossary/time-and-sessions/sessions-killzones/"
  },
  {
    "id": "smt_divergence",
    "name": "SMT Divergence (Smart Money Technique)",
    "category": "models",
    "shortDefinition": "An intermarket divergence between closely correlated assets (e.g. ES vs NQ, EUR/USD vs GBP/USD, DXY vs Pairs) where one asset sweeps a key high/low while the other fails to do so, signaling institutional accumulation or distribution.",
    "diagramType": "top_down_matrix",
    "path": "/tools/glossary/trade-models/smt-divergence/"
  },
  {
    "id": "daily_bias_masood",
    "name": "4-Pillar Daily Bias Engine (Abdullah Masood Model)",
    "category": "time_sessions",
    "shortDefinition": "A mechanical, model-based daily bias determination model utilizing Previous Day High/Low, the 00:00 NY Midnight Open, and HTF Draw on Liquidity.",
    "diagramType": "session_timeline",
    "path": "/tools/glossary/time-and-sessions/daily-bias-engine/"
  },
  {
    "id": "gold_legacy_smc",
    "name": "The Gold Legacy (XAUUSD Precision SMC Execution)",
    "category": "models",
    "shortDefinition": "Specialized institutional Smart Money Concepts model tailored for the extreme volatility, Asian range sweeps, and precision 50% FVG mitigations of Gold (XAUUSD).",
    "diagramType": "liquidity_sweep",
    "path": "/tools/glossary/trade-models/gold-legacy-smc/"
  },
  {
    "id": "inducement_vs_external_liquidity",
    "name": "Inducement (IDM) Mechanics vs External Liquidity",
    "category": "liquidity",
    "shortDefinition": "The algorithmic distinction between internal engineered pullbacks (Inducement) designed to trap retail SMC traders versus true external swing liquidity.",
    "diagramType": "nested_structure",
    "path": "/tools/glossary/liquidity/inducement-vs-external-liquidity/"
  },
  {
    "id": "nasdaq_session_open",
    "name": "NASDAQ (NQ) 09:30 AM Open & SMT Correlated Delivery",
    "category": "models",
    "shortDefinition": "Precision index trading model utilizing the 09:30 AM New York Equities Opening Bell, SMT divergence with ES/YM, and the 10:00 AM Silver Bullet window.",
    "diagramType": "session_timeline",
    "path": "/tools/glossary/trade-models/nasdaq-session-open/"
  },
  {
    "id": "propulsion_and_reclaimed_blocks",
    "name": "Propulsion Blocks & Reclaimed Order Blocks",
    "category": "order_blocks",
    "shortDefinition": "Advanced institutional order block variants that either accelerate momentum violently (Propulsion) or resurrect invalidated blocks as revived support/resistance (Reclaimed).",
    "diagramType": "order_block",
    "path": "/tools/glossary/order-blocks/propulsion-reclaimed-blocks/"
  },
  {
    "id": "interest_rate_triad",
    "name": "The Interest Rate Triad (US 10Y/30Y Yields & Intermarket Forex Drivers)",
    "category": "foundations",
    "shortDefinition": "The intermarket engine taught in Month 4 & Month 5: tracking US 10-Year and 30-Year Treasury yields alongside global sovereign yields to identify true currency institutional sponsorship.",
    "diagramType": "top_down_matrix",
    "path": "/tools/glossary/foundations/interest-rate-triad/"
  },
  {
    "id": "quarterly_shifts_ipda",
    "name": "90-Day Quarterly Shifts & 6-Month IPDA Lookback",
    "category": "time_sessions",
    "shortDefinition": "The macro cycle framework taught in Month 5: how institutional balance sheets rebalance every 90 days across 20, 40, and 60-day IPDA lookback data ranges.",
    "diagramType": "top_down_matrix",
    "path": "/tools/glossary/time-and-sessions/quarterly-shifts-ipda/"
  },
  {
    "id": "lrlr_vs_hrlr",
    "name": "Low Resistance Liquidity Runs (LRLR) vs. High Resistance (HRLR)",
    "category": "liquidity",
    "shortDefinition": "The core concept from Month 7 distinguishing between effortless, explosive price delivery (LRLR) and choppy, grindy price action impeded by opposing PD arrays (HRLR).",
    "diagramType": "liquidity_sweep",
    "path": "/tools/glossary/liquidity/low-resistance-liquidity-runs/"
  },
  {
    "id": "institutional_pricing_theory",
    "name": "Institutional Pricing Theory & \"Filling the Numbers\" (00, 20, 50, 80)",
    "category": "models",
    "shortDefinition": "The core concept from Month 9: how algorithmic orders are structured around institutional Big Figures (00, 50) and Mid Figures (20, 80) rather than random prices.",
    "diagramType": "top_down_matrix",
    "path": "/tools/glossary/trade-models/institutional-pricing-theory/"
  },
  {
    "id": "mega_trades_framework",
    "name": "The ICT Mega-Trades Multi-Asset Architecture",
    "category": "models",
    "shortDefinition": "The pinnacle macro model from Month 11: identifying multi-month institutional setups capturing 500 to 1,500+ pips across Currencies, Commodities, Stocks, and Bonds.",
    "diagramType": "top_down_matrix",
    "path": "/tools/glossary/trade-models/mega-trades-framework/"
  },
  {
    "id": "from_vision_to_execution",
    "name": "From Vision to Execution: The 2026 Core Protocol",
    "category": "models",
    "shortDefinition": "The foundational 2026 mental and mechanical framework where market narrative, draw on liquidity, and entry timing are mathematically projected before taking order entry.",
    "diagramType": "po3_amd",
    "path": "/tools/glossary/trade-models/from-vision-to-execution/"
  },
  {
    "id": "market_alchemy_ath",
    "name": "Market Alchemy: Trading All-Time Highs (ATH) with Fibonacci Projections",
    "category": "models",
    "shortDefinition": "The ICT methodology of mapping institutional price targets in uncharted All-Time High territory using mathematical Fibonacci extensions and Inversion FVGs.",
    "diagramType": "top_down_matrix",
    "path": "/tools/glossary/trade-models/market-alchemy-ath/"
  },
  {
    "id": "opening_gap_matrix_ndog_nwog",
    "name": "The Opening Gap Matrix: NDOG, NWOG & 50% Consequent Encroachment",
    "category": "imbalances",
    "shortDefinition": "The institutional framework utilizing New Day Opening Gaps (NDOG) and New Week Opening Gaps (NWOG) as permanent algorithmic magnetic pivots and support/resistance anchors.",
    "diagramType": "fvg_formation",
    "path": "/tools/glossary/imbalances/opening-gap-matrix/"
  },
  {
    "id": "changing_state_of_delivery",
    "name": "Changing State of Delivery (CSoD) & Change of Character",
    "category": "structure",
    "shortDefinition": "The earliest institutional order flow signal marking the transition from offering buy-side liquidity to sell-side liquidity, confirmed by candle body closes violating prior candle opens.",
    "diagramType": "mss_sequence",
    "path": "/tools/glossary/structure/changing-state-of-delivery/"
  },
  {
    "id": "lunch_and_afternoon_macros_2026",
    "name": "The 2026 Intraday Macro Continuum (Lunch Macro 11:50, Afternoon 13:30 & Final Hour ES)",
    "category": "time_sessions",
    "shortDefinition": "The systematic framework for navigating the 11:50-12:10 Lunch Macro, avoiding the 12:10-13:15 retail graveyard, and trading the 13:30 PM acceleration and Final Hour settlement tape.",
    "diagramType": "session_timeline",
    "path": "/tools/glossary/time-and-sessions/intraday-macro-continuum/"
  },
  {
    "id": "nfp_thursday_hrlr_and_event_volatility",
    "name": "High Resistance Liquidity Runs (HRLR) on Event Calendars & Volatility",
    "category": "liquidity",
    "shortDefinition": "The tactical protocol for navigating market maker withholding, Seek and Destroy profiles during major central bank events, and micro-contract precision.",
    "diagramType": "liquidity_sweep",
    "path": "/tools/glossary/liquidity/event-volatility-hrlr/"
  },
  {
    "id": "ict_venom_model",
    "name": "ICT Venom Model: The 2025 Opening-Session Example",
    "category": "models",
    "shortDefinition": "Establish the directional premise and selected liquidity reference before looking for an entry. A range by itself supplies no direction.",
    "diagramType": "fvg_formation",
    "path": "/tools/glossary/trade-models/ict-venom-model/"
  },
  {
    "id": "ict_reaper_ifvg",
    "name": "Reaper FVG: A Sourced Nested-Gap Variant",
    "category": "imbalances",
    "shortDefinition": "In the 9 June 2026 review, ICT explicitly describes a Reaper variant with two nested gaps in a breaker context. In the bearish example, a previously bullish gap is validated as an inversion after a close below it, while a bearish FVG supplies a first-utilization reference. The lesson examines their overlap, wick excursions and body placement together; it does not define every failed inversion as a Reaper.",
    "diagramType": "fvg_formation",
    "path": "/tools/glossary/imbalances/ict-reaper-ifvg/"
  },
  {
    "id": "ict_suspension_block",
    "name": "Suspension Block: Body Gaps and Contract Context",
    "category": "order_blocks",
    "shortDefinition": "In the reviewed April 2026 explanation, ICT examines separations between adjacent candle bodies while their wicks touch or overlap. These are volume imbalances in his terminology. Mark the actual close/open prices around the selected candle; an isolated counter-trend pause alone is not the definition illustrated here.",
    "diagramType": "fvg_formation",
    "path": "/tools/glossary/order-blocks/suspension-block/"
  },
  {
    "id": "ict_rdrb",
    "name": "RDRB: A Later Balanced-Range Visit",
    "category": "imbalances",
    "shortDefinition": "These notes use RDRB descriptively for a later revisit to a selected balanced-price reference. A precise originating explanation for the previous named second-touch model has not been verified. Keep this limitation visible instead of attributing a universal second-touch rule to ICT.",
    "diagramType": "fvg_formation",
    "path": "/tools/glossary/imbalances/redelivered-balanced-price-range/"
  },
  {
    "id": "ict_crt_candle_range_theory",
    "name": "Candle Range Theory (CRT) Framework",
    "category": "models",
    "shortDefinition": "A systematic pre-session framework where a designated Reference Candle boundary is mapped, its extremes manipulated, and price delivered across to the opposing boundary.",
    "diagramType": "po3_amd",
    "path": "/tools/glossary/trade-models/candle-range-theory/"
  },
  {
    "id": "ict_sick_sister_strategy",
    "name": "Sick Sister: Contextual Relative Performance",
    "category": "models",
    "shortDefinition": "In that example, Dow takes both selected highs, ES takes one and Nasdaq takes neither. The lagging Nasdaq is studied for a conditional catch-up long after a selected discount reference.",
    "diagramType": "top_down_matrix",
    "path": "/tools/glossary/trade-models/sick-sister-strategy/"
  },
  {
    "id": "ict_double_purge",
    "name": "ICT Double Purge (Dual Liquidity Clearing)",
    "category": "liquidity",
    "shortDefinition": "A high-volatility institutional pattern where both sides of the market (Sell-side and Buy-side liquidity) are systematically swept back-to-back before price commits to its genuine macro trend.",
    "diagramType": "liquidity_sweep",
    "path": "/tools/glossary/liquidity/ict-double-purge/"
  },
  {
    "id": "ict_hangman_pd_array",
    "name": "ICT Hangman PD Array (Wick Rejection Setup)",
    "category": "order_blocks",
    "shortDefinition": "An institutional wick-rejection signature where algorithmic price delivery probes liquidity above/below a key level and immediately closes within the range, creating a high-conviction execution reference.",
    "diagramType": "order_block",
    "path": "/tools/glossary/order-blocks/hangman-pd-array/"
  },
  {
    "id": "ict_enigma_fvg",
    "name": "Enigma: FVG Measurements and Projections",
    "category": "imbalances",
    "shortDefinition": "The reviewed June 2026 Enigma lecture discusses FVG measurements, volume imbalances and projections into a price range that has not yet traded. It identifies the middle candle of a three-candle FVG and distinguishes wick-based and body-based measurements. It does not establish the previous two-candle FVG definition on this page.",
    "diagramType": "fvg_formation",
    "path": "/tools/glossary/imbalances/ict-enigma-fvg/"
  },
  {
    "id": "cisd_vs_mss_breakdown",
    "name": "CISD vs. MSS: Mechanical Differences",
    "category": "structure",
    "shortDefinition": "The critical algorithmic distinction between Change in State of Delivery (CISD)—the earliest signal when candle bodies close through the opposing sequence—and Market Structure Shift (MSS), the swing point confirmation.",
    "diagramType": "mss_sequence",
    "path": "/tools/glossary/structure/cisd-vs-mss/"
  }
];
