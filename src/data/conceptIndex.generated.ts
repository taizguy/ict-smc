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
    "shortDefinition": "The last opposing candle or consecutive candle run before a structural Break of Structure with displacement, anchored by its Opening Price, Full Wick Range, Body boundaries, and 50% Mean Threshold within CISD order-flow transitions.",
    "diagramType": "order_block",
    "path": "/tools/glossary/order-blocks/order-block/"
  },
  {
    "id": "breaker_block",
    "name": "Breaker Block",
    "category": "order_blocks",
    "shortDefinition": "A failed Order Block that swept liquidity (formed a higher high or lower low) before being broken cleanly by an OHLC close with displacement, inverting its support/resistance role.",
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
    "shortDefinition": "A time-window execution framework focusing on three 1-hour New York-local windows—03:00–04:00 (London), 10:00–11:00 (NY AM), and 14:00–15:00 (NY PM) in America/New_York time—pairing a liquidity objective with a completed three-candle FVG.",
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
    "name": "Daily Bias (4-Pillar Framework)",
    "category": "time_sessions",
    "shortDefinition": "A structured daily bias process evaluating Higher Timeframe (HTF) Draw on Liquidity, Previous Day High/Low (PDH/PDL) sweep vs. body-close acceptance, and the 00:00 NY Midnight Open—always including invalidation and a Neutral stand-aside option.",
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
    "name": "ICT Opening Range (09:30–10:00 NY) & Index SMT",
    "category": "models",
    "shortDefinition": "Index session study marking the developing 09:30–10:00 America/New_York Opening Range High and Low once complete at 10:00, distinguishing sweeps and returns inside from sustained breakout acceptance, alongside ES/NQ/YM SMT divergence.",
    "diagramType": "session_timeline",
    "path": "/tools/glossary/trade-models/nasdaq-session-open/"
  },
  {
    "id": "propulsion_and_reclaimed_blocks",
    "name": "Propulsion Blocks & Reclaimed Order Blocks",
    "category": "order_blocks",
    "shortDefinition": "Specialized order block variants: a Propulsion Block develops after dipping into a parent OB and respecting its 50% Mean Threshold, while a Reclaimed Block is broken and later regained via a qualifying close.",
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
    "name": "Quarterly Shifts & 20/40/60-Day IPDA Lookbacks",
    "category": "time_sessions",
    "shortDefinition": "Macro shift and IPDA lookback framework taught in Month 5: measuring rolling 20-, 40-, and 60-trading-day lookback ranges on the Daily chart to frame Premium/Discount equilibrium and open-float liquidity objectives—distinct from fixed calendar quarters.",
    "diagramType": "top_down_matrix",
    "path": "/tools/glossary/time-and-sessions/quarterly-shifts-ipda/"
  },
  {
    "id": "lrlr_vs_hrlr",
    "name": "Low Resistance Liquidity Runs (LRLR) vs. High Resistance (HRLR)",
    "category": "liquidity",
    "shortDefinition": "The core concept from Month 7 distinguishing between smoother directional delivery (LRLR) and choppy, grindy price action impeded by opposing PD arrays (HRLR).",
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
    "shortDefinition": "Macro position-trading synthesis from Month 11 pairing HTF Quarterly Shifts (20/40/60 trading-day lookbacks), commercial COT hedging context, sovereign yield spreads, and Monthly/Weekly PD Arrays.",
    "diagramType": "top_down_matrix",
    "path": "/tools/glossary/trade-models/mega-trades-framework/"
  },
  {
    "id": "from_vision_to_execution",
    "name": "Top-Down Context to Execution (ERL & IRL)",
    "category": "models",
    "shortDefinition": "Top-down framework connecting Higher Timeframe External and Internal Range Liquidity (ERL <-> IRL) narrative to a separate Lower Timeframe sweep, displacement MSS, and FVG entry trigger.",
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
    "shortDefinition": "Structured schedule for navigating the 11:50–12:10 NY Lunch Macro, standing aside during the choppy 12:10–13:15 midday consolidation, and observing the 13:30–14:00 Afternoon Macro and 15:00–16:00 Final Hour tape.",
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
    "name": "ICT Venom Model: 08:00–09:30 Range & Two Fangs",
    "category": "models",
    "shortDefinition": "The ICT Venom Model freezes the 08:00–09:30 America/New_York pre-market range before 09:30, then looks for a post-09:30 Two Fangs sequence: Fang 1 sweep beyond one range extreme followed by Fang 2 opposing displacement back inside into a BPR or deferred First Presented FVG.",
    "diagramType": "fvg_formation",
    "path": "/tools/glossary/trade-models/ict-venom-model/"
  },
  {
    "id": "ict_reaper_ifvg",
    "name": "Reaper FVG: Nested IFVG & Breaker Overlap",
    "category": "imbalances",
    "shortDefinition": "A Reaper FVG pairs a flipped Inverse Fair Value Gap (IFVG) with an overlapping opposing Fair Value Gap created during a Breaker displacement leg, forming the nested intersection [max(IFVG_Low, FVG2_Low), min(IFVG_High, FVG2_High)].",
    "diagramType": "fvg_formation",
    "path": "/tools/glossary/imbalances/ict-reaper-ifvg/"
  },
  {
    "id": "ict_suspension_block",
    "name": "Suspension Block: Dual Body-Gap Anatomy",
    "category": "order_blocks",
    "shortDefinition": "A Suspension Block forms when a candle body is structurally isolated between two consecutive body-to-body Volume Imbalances while the surrounding outer wicks overlap (in a bullish run: bodyLow(C2) > bodyHigh(C1) and bodyLow(C3) > bodyHigh(C2), without leaving a wick-to-wick FVG).",
    "diagramType": "fvg_formation",
    "path": "/tools/glossary/order-blocks/suspension-block/"
  },
  {
    "id": "ict_rdrb",
    "name": "RDRB: Balanced Price Range Second Revisit",
    "category": "imbalances",
    "shortDefinition": "RDRB (Redelivered Rebalanced Balanced Price Range) tracks a second, separated return into an active Balanced Price Range (BPR)—where two opposing Fair Value Gaps overlap—alongside its 50% equilibrium and explicit close-based invalidation.",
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
    "name": "Sick Sister: Three-Index Relative Comparison",
    "category": "models",
    "shortDefinition": "Sick Sister compares corresponding highs across Dow (YM), S&P 500 (ES), and Nasdaq (NQ) inside tight consolidation—where YM clears two highs, ES clears one, and lagging NQ takes neither—studying NQ for a conditional catch-up move once its own location and entry trigger confirm.",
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
    "shortDefinition": "A contextual wick-excursion and rejection sequence where price probes beyond a reference level after candle bodies suggested continuation—distinct from a mechanical doji rule and related to standard Rejection Block wick studies.",
    "diagramType": "order_block",
    "path": "/tools/glossary/order-blocks/hangman-pd-array/"
  },
  {
    "id": "ict_enigma_fvg",
    "name": "Enigma: FVG Measurements and Projections",
    "category": "imbalances",
    "shortDefinition": "Enigma FVG examines how three-candle Fair Value Gap boundaries can be measured using wick edges versus candle body edges, and how those gap widths project reference intervals into an untraded price range.",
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
