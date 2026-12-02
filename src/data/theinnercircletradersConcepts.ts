import { ICTConcept } from '../types';

export const theinnercircletradersNewConcepts: ICTConcept[] = [
  // 1. ICT VENOM MODEL (2025 Institutional Delivery Framework)
  {
  "id": "ict_venom_model",
  "name": "ICT Venom Model: 08:00–09:30 Range & Two Fangs",
  "category": "models",
  "shortDefinition": "The ICT Venom Model freezes the 08:00–09:30 America/New_York pre-market range before 09:30, then looks for a post-09:30 Two Fangs sequence: Fang 1 sweep beyond one range extreme followed by Fang 2 opposing displacement back inside into a BPR or deferred First Presented FVG.",
  "source": {
    "mentorship": "ICT Venom & Opening-Session Framework",
    "seriesOrMonth": "ICT Venom Five-Stage Delivery Model",
    "approximateDate": "2025",
    "originalTerminology": "Venom Model (08:00–09:30 Range, Two Fangs & BPR)",
    "conceptStatus": "Advanced Execution",
    "lectureReference": "https://www.youtube.com/watch?v=7wL2oyebbvU"
  },
  "tripartiteView": {
    "ictTeaching": "Before 09:30 NY cash open, freeze the 08:00–09:30 high and low alongside HTF bias and liquidity draw. After 09:30, watch for Fang 1 (an inefficient expansion sweeping one boundary) followed immediately by Fang 2 (opposing displacement closing back inside), creating a Balanced Price Range (BPR) or deferred First Presented FVG entry.",
    "observableMarketBehavior": "Equities opening volatility at 09:30 NY frequently pushes price rapidly beyond the 08:00–09:30 balance high or low before snapping back inside with strong opposing displacement, leaving overlapping FVGs (BPR) or an order-block opening reference.",
    "derivedInterpretation": "A pre-market range alone gives no directional signal; Venom aligns HTF liquidity bias with post-09:30 Two Fangs displacement, BPR/deferred FVG entry variations, and explicit close-based invalidation."
  },
  "whyItExists": "Separates pre-09:30 range mapping from post-09:30 Two Fangs confirmation so traders avoid guessing direction inside the morning balance.",
  "problemItSolves": "Prevents impulsive market orders at the 09:30 cash bell by requiring an already-frozen 08:00–09:30 range, a Fang 1 liquidity raid, and Fang 2 opposing displacement into a BPR or deferred First Presented FVG.",
  "howItForms": [
    "Establish HTF directional premise and liquidity objective before 09:30 America/New_York local time (accounting for DST).",
    "At 09:30 NY, freeze the High and Low of the preceding 08:00–09:30 window without shifting lines later.",
    "Fang 1 (Raid): Observe a sharp post-09:30 run sweeping above the 08:00–09:30 High (or below the Low).",
    "Fang 2 (Opposing Displacement): Confirm rapid opposing displacement returning back inside the range and forming a Balanced Price Range (BPR) or OB opening reference.",
    "Evaluate either a BPR/raid-return entry or a deferred First Presented FVG retest, with invalidation anchored beyond the Fang 1 sweep extreme."
  ],
  "chartAnatomy": "Frozen 08:00–09:30 NY range box with High and Low boundaries extended right; post-09:30 Fang 1 sweep beyond one boundary, Fang 2 opposing displacement returning inside, and overlapping BPR / deferred entry zone.",
  "identificationRules": [
    "Freeze the exact 08:00–09:30 America/New_York range High and Low before acting on post-09:30 price action.",
    "Confirm HTF bias and selected liquidity objective independently—the 08:00–09:30 box alone does not indicate direction.",
    "Require both Two Fangs: Fang 1 sweep of the frozen range boundary followed by Fang 2 opposing displacement forming a BPR or deferred First Presented FVG."
  ],
  "validCharacteristics": [
    "08:00–09:30 NY range boundaries strictly frozen at 09:30 with correct DST offset.",
    "Clear Two Fangs separation: Fang 1 sweep and Fang 2 opposing displacement with BPR or deferred FVG alignment and pre-defined close-based invalidation."
  ],
  "invalidCharacteristics": [
    "Treating the 08:00–09:30 range alone as an entry signal without Two Fangs displacement or HTF narrative.",
    "Holding a directional bias after candle bodies close and sustain acceptance beyond the Fang 1 extreme."
  ],
  "howICTUsesIt": "Combines the 08:00–09:30 NY balance freeze with post-09:30 Two Fangs confirmation, separating early BPR/OB-open retests from deferred First Presented FVG entries while keeping invalidation, expiry, and spread costs explicit.",
  "commonMistakes": [
    "Entering before Fang 2 opposing displacement closes back inside the 08:00–09:30 range.",
    "Assuming Venom guarantees a win rate or must always include every confluence item simultaneously regardless of entry variation."
  ],
  "advancedNuances": "Distinguish between the immediate BPR / OB-opening retest formed directly inside Fang 2 versus a deferred First Presented FVG after structure shifts; test entry variation, invalidation beyond Fang 1, expiry, and slippage beforehand.",
  "prerequisites": [
    "fair_value_gap",
    "market_structure_shift"
  ],
  "relatedConcepts": [
    "SMT Divergence",
    "Order Block",
    "Fair Value Gap"
  ],
  "bullishScenario": "HTF bias favors upside liquidity. At 09:30 NY, the 08:00–09:30 Low is frozen. Price sweeps below that Low (Fang 1), immediately reverses with bullish displacement back inside (Fang 2) overlapping the downward FVG into a BPR; retest of the BPR or deferred FVG expands toward overhead BSL, invalidated on a close below the Fang 1 low.",
  "bearishScenario": "HTF bias favors downside SSL. After freezing the 08:00–09:30 High at 09:30 NY, price raids above the High (Fang 1) and displaces sharply downward back inside (Fang 2), forming a BPR and deferred bearish FVG toward lower liquidity with invalidation above the Fang 1 high.",
  "counterexample": "Price raids above the 08:00–09:30 High at 09:35 NY and continues trending steadily upward with consecutive body closes outside the range—Fang 2 never prints, disqualifying any Venom reversal.",
  "invalidationCriteria": "A candle body close sustaining acceptance beyond the Fang 1 sweep extreme invalidates the Venom setup.",
  "diagramType": "fvg_formation",
  "simplifiedExplanation": "Venom locks in the 08:00–09:30 NY pre-market box, waits for Fang 1 to sweep one side after 09:30 and Fang 2 to snap back inside with a BPR or deferred FVG, and exits if candle bodies close past the Fang 1 extreme."
},

  // 2. ICT REAPER IFVG (2025 Inversion FVG Variant)
  {
  "id": "ict_reaper_ifvg",
  "name": "Reaper FVG: Nested IFVG & Breaker Overlap",
  "category": "imbalances",
  "shortDefinition": "A Reaper FVG pairs a flipped Inverse Fair Value Gap (IFVG) with an overlapping opposing Fair Value Gap created during a Breaker displacement leg, forming the nested intersection [max(IFVG_Low, FVG2_Low), min(IFVG_High, FVG2_High)].",
  "source": {
    "mentorship": "ICT 2026 Futures & PD-Array Framework",
    "seriesOrMonth": "Reaper IFVG & Suspension Block Advancements",
    "approximateDate": "2026",
    "originalTerminology": "Reaper FVG (Nested IFVG-Breaker Overlap)",
    "conceptStatus": "Advanced Execution",
    "lectureReference": "https://www.youtube.com/watch?v=18vX-vv2bsg&t=1010s"
  },
  "tripartiteView": {
    "ictTeaching": "ICT describes a Reaper setup as two nested gaps inside a Breaker swing: an earlier FVG violated by a closing displacement leg (becoming an IFVG) overlapping an opposing FVG formed on the reversal leg, with attention on the shared boundary, wick excursions, and candle body closes.",
    "observableMarketBehavior": "When price closes through a prior imbalance and simultaneously opens an opposing FVG across the same price interval, resting limit depth and prior imbalance anchors cluster around the overlapping core before returning toward opposing liquidity.",
    "derivedInterpretation": "Dual-gap overlap strengthens zone alignment by requiring two distinct algorithmic events—prior FVG invalidation and opposing displacement—to occupy the same price corridor, though neither proves intent nor guarantees a first-touch reaction."
  },
  "whyItExists": "Separates a multi-event nested Breaker-IFVG intersection from an ordinary failed IFVG so students distinguish single flipped gaps from true dual-gap overlap.",
  "problemItSolves": "Prevents labeling any arbitrary failed IFVG or isolated 09:50 reversal as a Reaper setup without confirming the prior FVG flip, swept Breaker swing, and active opposing FVG intersection.",
  "howItForms": [
    "Identify an initial completed three-candle FVG (for example, a bullish FVG within an upward swing high).",
    "Observe a sweep of that swing high followed by bearish displacement that closes decisively below the far edge of the original FVG, flipping it into a bearish IFVG.",
    "Verify that the bearish displacement leg also leaves an active bearish FVG whose interval overlaps the flipped IFVG.",
    "Mark the nested intersection [max(IFVG_Low, FVG2_Low), min(IFVG_High, FVG2_High)], along with wick excursions and invalidation above the outer IFVG boundary."
  ],
  "chartAnatomy": "Two overlapping shaded FVG rectangles inside a swept Breaker swing: the violated original FVG flipped into an IFVG intersecting an opposing FVG created by displacement.",
  "identificationRules": [
    "Record the three-candle boundaries of FVG 1 and wait for a full body close beyond its far edge to confirm the IFVG flip.",
    "Confirm an active opposing FVG 2 forms on the displacement leg inside the swept Breaker context.",
    "Measure the shared interval [max(IFVG_Low, FVG2_Low), min(IFVG_High, FVG2_High)] and monitor candle body closes for hold vs. invalidation."
  ],
  "validCharacteristics": [
    "Both a flipped IFVG and an active opposing FVG exist as distinct three-candle structures that numerically overlap.",
    "Candle bodies respect the nested core or outer IFVG boundary during retest rather than slicing straight back across."
  ],
  "invalidCharacteristics": [
    "Applying the Reaper label to a standalone IFVG with no overlapping opposing FVG or swept Breaker swing.",
    "Holding a directional bias after a candle body closes back beyond the outer boundary of the flipped IFVG."
  ],
  "howICTUsesIt": "Marks the overlapping core of the flipped IFVG and active FVG as a refined pullback area within a swept Breaker structure, with explicit close-based invalidation and opposing liquidity targets.",
  "commonMistakes": [
    "Assuming any failed inversion automatically flips back as a guaranteed reversal without an overlapping opposing FVG.",
    "Confusing wick probes into the overlap with sustained body-close invalidation beyond the outer IFVG."
  ],
  "advancedNuances": "Keep the initial FVG boundaries, the closing flip criterion, the opposing FVG interval, and the nested core separated on the chart; backtests must include invalidated overlaps where price closed straight back through.",
  "prerequisites": [
    "fair_value_gap",
    "inverse_fair_value_gap",
    "displacement_engine"
  ],
  "relatedConcepts": [
    "Fair Value Gap",
    "Volume Imbalance",
    "Order Block"
  ],
  "bullishScenario": "A bearish FVG inside a swept swing low is broken to the upside by bullish displacement that also leaves an active bullish FVG overlapping the flipped IFVG corridor; price retests the shared overlap with bodies holding above the outer IFVG low toward overhead buy-side liquidity.",
  "bearishScenario": "After sweeping a swing high, bearish displacement closes below an earlier bullish FVG (creating a bearish IFVG) while leaving a new bearish FVG overlapping that same interval; a retest holds below the outer IFVG high and expands toward opposing sell-side liquidity.",
  "counterexample": "Price closes back beyond the outer boundary of the flipped IFVG on the first retest and fails to hold the overlap, invalidating the nested Reaper thesis.",
  "invalidationCriteria": "A candle body close back through the outer boundary of the flipped IFVG invalidates the Reaper setup.",
  "diagramType": "fvg_formation",
  "simplifiedExplanation": "A Reaper FVG happens when one gap flips sides and an opposing new gap forms right on top of it inside a swept Breaker swing, creating a tight double-layered zone."
},

  // 3. ICT SUSPENSION BLOCK (2025 Order Block Variant)
  {
  "id": "ict_suspension_block",
  "name": "Suspension Block: Dual Body-Gap Anatomy",
  "category": "order_blocks",
  "shortDefinition": "A Suspension Block forms when a candle body is structurally isolated between two consecutive body-to-body Volume Imbalances while the surrounding outer wicks overlap (in a bullish run: bodyLow(C2) > bodyHigh(C1) and bodyLow(C3) > bodyHigh(C2), without leaving a wick-to-wick FVG).",
  "source": {
    "mentorship": "ICT 2026 Order Block & Imbalance Framework",
    "seriesOrMonth": "Suspension Block: Body Gaps and Contract Context",
    "approximateDate": "2026",
    "originalTerminology": "Suspension Block (Dual Body-Gap Volume Imbalance)",
    "conceptStatus": "Advanced Execution",
    "lectureReference": "https://www.youtube.com/watch?v=RY67bW2UhxY&t=650s"
  },
  "tripartiteView": {
    "ictTeaching": "ICT defines a Suspension Block as a candle whose real body is left isolated by Volume Imbalances on both sides—an opening body gap below (or above) it and a second body gap after it—while adjacent outer wicks touch or overlap so no three-candle FVG appears.",
    "observableMarketBehavior": "Adjacent candle bodies leave discrete open/close separations across consecutive bars while thin wicks overlap, making body boundaries sensitive to continuous vs. front-month futures data feeds and rollover adjustments.",
    "derivedInterpretation": "Dual body-gap isolation highlights rapid rebalancing around a pause candle, yet requires structural context, feed verification, and explicit close-based invalidation rather than assuming every first touch holds."
  },
  "whyItExists": "Separates true dual body-gap Suspension Blocks from simple counter-trend pause candles and highlights why futures contract feed settings must be verified.",
  "problemItSolves": "Prevents mislabeling an ordinary pullback candle as a Suspension Block when adjacent body separations are absent, and stops traders from transplanting back-adjusted continuous-chart prices onto a specific front-month contract.",
  "howItForms": [
    "Identify Candle 1, Candle 2 (the isolated Suspension candidate), and Candle 3 on a single consistent contract feed.",
    "Verify a body gap (Volume Imbalance) between Candle 1 and Candle 2 (bullish: bodyLow(C2) > bodyHigh(C1)) and a second body gap between Candle 2 and Candle 3 (bullish: bodyLow(C3) > bodyHigh(C2)).",
    "Confirm outer wicks overlap or touch so there is no standard three-candle wick FVG across C1–C3, and check alignment with a nearby Breaker or HTF reference.",
    "Define close-based invalidation beyond the Suspension Block body or opposite Volume Imbalance before price returns."
  ],
  "chartAnatomy": "Three-candle sequence highlighting lower and upper body-to-body Volume Imbalances isolating Candle 2's real body while overlapping wicks leave no three-candle FVG.",
  "identificationRules": [
    "Verify BOTH adjacent body separations (Volume Imbalances) on both sides of Candle 2's real body rather than a single body gap.",
    "Confirm outer wicks touch or overlap across the sequence and cross-check alignment with active structure (such as a Breaker).",
    "Record the exact symbol, delivery month, adjustment setting, and timeframe so front-month vs. back-adjusted continuous feeds are never mixed."
  ],
  "validCharacteristics": [
    "Clear body separations exist between C1–C2 and C2–C3 while wicks overlap.",
    "Contract month, rollover setting, and close-based invalidation are kept consistent across measurement and execution."
  ],
  "invalidCharacteristics": [
    "Labeling a standalone counter-trend pause candle with overlapping adjacent bodies as a Suspension Block.",
    "Assuming an automatic first-touch bounce without structural alignment or close-based invalidation beyond the block."
  ],
  "howICTUsesIt": "Isolates dual-VI pause candles alongside Breaker and PD-array references on the exact executed contract chart, using close-based invalidation rather than fixed percentage or blind midpoint rules.",
  "commonMistakes": [
    "Ignoring how back-adjusted continuous charts shift candle open/close prices relative to the active front-month contract.",
    "Confusing an ordinary Volume Imbalance (single body gap) with a full Suspension Block (dual body gaps)."
  ],
  "advancedNuances": "When front-month and continuous futures charts disagree slightly on body separations, verify alignment on the front-month execution contract and keep tick depth and invalidation explicit before testing first-touch reactions.",
  "prerequisites": [
    "order_block",
    "displacement_engine",
    "lrlr_vs_hrlr"
  ],
  "relatedConcepts": [
    "Fair Value Gap",
    "Volume Imbalance",
    "Order Block"
  ],
  "bullishScenario": "During an upward expansion, Candle 2 opens above Candle 1's close (lower body VI) and Candle 3 opens above Candle 2's close (upper body VI) with overlapping wicks; a pullback dips into Candle 2's isolated body and holds above the lower VI base toward overhead BSL, invalidated on a body close below the Suspension range.",
  "bearishScenario": "During a downward displacement leg, Candle 2's body sits isolated between a lower-opening upper Volume Imbalance and a lower body gap after Candle 3; a retest into the upper body boundary rejects lower while staying below the outer VI high, invalidated on a close above it.",
  "counterexample": "Price closes straight through Candle 2's isolated body and outer Volume Imbalance without holding, or the adjacent candle bodies actually overlap on the front-month contract.",
  "invalidationCriteria": "A candle body close completely beyond the Suspension Block extreme and its adjacent Volume Imbalance invalidates the setup.",
  "diagramType": "fvg_formation",
  "simplifiedExplanation": "A Suspension Block is a candle whose real body floats cleanly between two body-to-body Volume Imbalances while outer wicks overlap, requiring front-month feed consistency and close-based invalidation."
},

  // 4. ICT RDRB (Redelivered Balanced Price Range)
  {
  "id": "ict_rdrb",
  "name": "RDRB: Balanced Price Range Second Revisit",
  "category": "imbalances",
  "shortDefinition": "RDRB (Redelivered Rebalanced Balanced Price Range) tracks a second, separated return into an active Balanced Price Range (BPR)—where two opposing Fair Value Gaps overlap—alongside its 50% equilibrium and explicit close-based invalidation.",
  "source": {
    "mentorship": "ICT Imbalance & Balanced Range Curriculum",
    "seriesOrMonth": "Balanced Price Range & Redelivery Mechanics",
    "approximateDate": "2026",
    "originalTerminology": "Balanced Price Range (BPR) / Redelivered Balanced Price Range",
    "conceptStatus": "Advanced Execution",
    "lectureReference": "https://www.youtube.com/innercircletrader"
  },
  "tripartiteView": {
    "ictTeaching": "A Balanced Price Range forms only where a down-move FVG and an opposing up-move FVG physically share the same price interval, marking where both sell-side and buy-side imbalances have been delivered through that corridor.",
    "observableMarketBehavior": "After the initial overlapping BPR forms, price often tests the overlap and separates toward a nearby swing before making a distinct second revisit into the 50% midpoint or boundary of the balanced zone.",
    "derivedInterpretation": "An overlapping opposing FVG corridor highlights prior two-way rebalancing; tracking first vs. second revisits systematically requires keeping clear separation rules and recording invalidated zones rather than assuming a higher win rate on every second touch."
  },
  "whyItExists": "Separates true overlapping Balanced Price Ranges from isolated single-direction FVGs and enforces objective visit numbering and separation criteria between first and second tests.",
  "problemItSolves": "Prevents traders from calling any non-overlapping opposing FVG pair a BPR or counting consecutive candles inside a single pullback as two separate revisits.",
  "howItForms": [
    "Locate an initial three-candle FVG followed by rapid opposing displacement that forms a second FVG overlapping part of the first interval.",
    "Mark only the numerical intersection of both FVGs as the BPR and calculate its 50% equilibrium midpoint.",
    "Observe the first visit into the BPR followed by clear structural separation away from the zone.",
    "Monitor a distinct second revisit (RDRB) into the BPR or its 50% midpoint with candle bodies respecting the outer boundary."
  ],
  "chartAnatomy": "Two overlapping opposing FVG zones sharing a highlighted BPR intersection, a dashed 50% equilibrium line, a marked first test with clear separation, and a second revisit labeled RDRB.",
  "identificationRules": [
    "Verify the two opposing FVGs physically overlap in price; if zero overlap exists, no BPR is present.",
    "Mark the 50% midpoint of the BPR overlap and record close-beyond-BPR invalidation before a revisit occurs.",
    "Require clear price separation between the first visit and the second visit so multi-bar chop inside the zone is not miscounted."
  ],
  "validCharacteristics": [
    "Clear opposing FVG overlap with an explicit 50% midpoint and uninvalidated outer boundary.",
    "Distinct swing separation between visit 1 and visit 2 before bodies hold the BPR during the second test."
  ],
  "invalidCharacteristics": [
    "Counting adjacent candles resting inside a single pullback as both visit 1 and visit 2.",
    "Treating an un-overlapped opposing gap pair as a BPR, or retaining a BPR after full body closes violate its outer edge."
  ],
  "howICTUsesIt": "Establishes the BPR intersection and its 50% midpoint as a structural rebalancing benchmark where directional alignment and strict invalidation govern any second-revisit study.",
  "commonMistakes": [
    "Ignoring zones that broke straight through on visit 1 and selectively evaluating only surviving second touches.",
    "Skipping the separation requirement between visits and treating extended consolidation as a redelivered second touch."
  ],
  "advancedNuances": "Compare first and second visits with identical entry, expiry, invalidation, and transaction-cost assumptions; a second reaction is conditional on higher-timeframe liquidity alignment, not an automatic reversal.",
  "prerequisites": [
    "fair_value_gap",
    "consequent_encroachment",
    "inverse_fair_value_gap"
  ],
  "relatedConcepts": [
    "Fair Value Gap",
    "Volume Imbalance",
    "Order Block"
  ],
  "bullishScenario": "A bearish FVG is rapidly overlapped by a bullish displacement FVG, creating a BPR overlap and 50% midpoint. Price makes an initial pullback into the overlap, expands away to form a clear swing separation, then makes a second separated dip into the BPR 50% equilibrium with bodies closing above the BPR base before resuming toward opposing liquidity.",
  "bearishScenario": "A bullish FVG is quickly negated and overlapped by a bearish displacement FVG, forming a bearish BPR. After an initial test and downward separation, price revisits the 50% midpoint a second time with candle bodies capped beneath the BPR ceiling before expanding toward sell-side liquidity.",
  "counterexample": "Price closes completely beyond the outer boundary of the BPR during the first or second visit and sustains trade outside it, invalidating the balanced range.",
  "invalidationCriteria": "A candle body close completely beyond the outer boundary of the BPR overlap invalidates the setup.",
  "diagramType": "fvg_formation",
  "simplifiedExplanation": "When a market leaves an imbalance down and immediately snaps back with an imbalance up across the exact same price zone, that overlap is a Balanced Price Range (BPR); RDRB tracks a clean, separated second visit into that zone."
},

  // 5. CANDLE RANGE THEORY (CRT) STRATEGY
  {
    id: 'ict_crt_candle_range_theory',
    name: 'Candle Range Theory (CRT) Framework',
    category: 'models',
    shortDefinition: 'A systematic pre-session framework where a designated Reference Candle boundary is mapped, its extremes manipulated, and price delivered across to the opposing boundary.',
    source: {
      mentorship: '2023–2025 ICT Mentorship Series',
      seriesOrMonth: 'Candle Range Theory & Boundary Manipulation',
      approximateDate: '2024',
      originalTerminology: 'CRT Reference Candle & Boundary Sweep',
      conceptStatus: 'Active Core',
      lectureReference: 'The Inner Circle Traders CRT Strategic Overview'
    },
    tripartiteView: {
      ictTeaching: 'Price delivery is fractal and candle-based. For any upcoming session, an earlier candle serves as the Reference Candle (RC). The algorithm manipulates beyond one extreme of the RC to engineer liquidity, then distributes through the range toward the opposite extreme.',
      observableMarketBehavior: 'A session range may be exceeded and then revisited, or the breakout may continue. This observation alone does not identify intent or establish a reversal probability.',
      derivedInterpretation: 'A mean-reversion and range-expansion algorithmic model that anchors session volatility boundaries to prior time containers and targets opposing boundary stops.'
    },
    explanationLadder: {
      level1Child: 'Imagine a tennis ball bouncing between two walls. The CRT strategy marks the two walls before the game starts and waits for the ball to hit one wall before catching it as it flies to the other wall.',
      level2Beginner: 'Before every session, draw horizontal lines at the high and low of the previous session candle. Whichever line gets broken first with a fakeout is the signal to trade toward the opposite line.',
      level3Trader: 'Five-Step CRT Checklist: 1. Confirm HTF Daily Bias. 2. Mark Reference Candle High and Low. 3. Watch for manipulation sweep of one extreme. 4. Confirm CISD / MSS and enter on First Presented FVG. 5. Target the opposite Reference Candle extreme.',
      level4Advanced: 'London Open CRT uses the Asian Session Candle as the Reference Candle. New York Open CRT uses the London Session Candle as the Reference Candle. Daily CRT uses the Weekly Candle as the Reference Candle.',
      level5ICTFramework: 'Fractal PO3 within time containers: The Reference Candle represents the Accumulation phase. The sweep of its extreme is the Manipulation phase (Judas). The run through its body is the Distribution phase.',
      whenItMatters: 'Every single trading day during pre-session preparation before London Open (02:00 ET) and before NY Cash Open (09:30 ET).',
      whenToIgnore: 'When price opens directly outside the Reference Candle range on high-impact news gaps and runs without any manipulation retest.'
    },
    whyItExists: 'Price needs defined dealing boundaries. Algorithms use prior session candle extremes as standardized pools of resting stop orders to ignite momentum.',
    problemItSolves: 'Eliminates aimless chart scrolling by giving the trader an exact, mechanical 2-line framework before the session bell rings.',
    howItForms: [
      'Step 1: Identify the Reference Candle (Asian Range for London; London Range for NY).',
      'Step 2: Mark Reference Candle High (BSL) and Reference Candle Low (SSL).',
      'Step 3: Align with Daily Bias. If bias is bullish, anticipate an initial sweep of the Reference Candle Low (Manipulation).',
      'Step 4: As the Low is swept, look for SMT divergence and wait for a Change in State of Delivery (CISD) / MSS.',
      'Step 5: Enter on the displacement FVG and target the Reference Candle High for full take profit.'
    ],
    chartAnatomy: 'Box showing Asian Session (Reference Candle). Blue line at Asian High, red line at Asian Low. Price dips below the red line at 02:30 London, prints an MSS, and rallies all the way through to break the blue line at Asian High.',
    identificationRules: [
      'Reference Candle must be fully closed and settled before freezing its High and Low boundaries.',
      'Manipulation must be an authentic sweep (wick probe followed by a reclaim close back inside) rather than sustained multi-body trend acceptance outside.',
      'Opposing Reference Candle boundary serves as a conditional structural objective alongside explicit invalidation beyond the sweep extreme.'
    ],
    validCharacteristics: [
      'Direction of the trade aligns with the Higher Timeframe Daily Bias.',
      'Clear SMT divergence present at the manipulation sweep of the Reference Candle extreme.'
    ],
    invalidCharacteristics: [
      'Trading in the direction of the initial sweep without waiting for manipulation and reversal.',
      'Reference Candle range that is disproportionately stretched relative to normal session volatility, leaving little structural room or clear invalidation.'
    ],
    howICTUsesIt: 'Used as the fundamental mechanical daily routine that dictates whether an ICT operator is looking for Buy-side or Sell-side delivery in the upcoming session.',
    commonMistakes: [
      'Buying the breakout of the Reference Candle High rather than anticipating the manipulation sweep.',
      'Failing to take profit at the opposite Reference Candle extreme and greedily hoping for unbounded runners.'
    ],
    advancedNuances: 'Stacked CRT: When Session 1 CRT delivers into Session 2, the Session 1 delivery candle itself becomes the Reference Candle for Session 2, creating multi-session compounding moves.',
    prerequisites: ['power_of_three_amd', 'buy_side_liquidity', 'sell_side_liquidity'],
    relatedConcepts: ['Asian Range', 'Judas Swing', 'Reference Candle', 'Stacked CRT', 'MMXM'],
    bullishScenario: 'London Open CRT: Asian Reference High sits at 20,450 and Low at 20,400 under bullish HTF bias. At 02:35 ET, NQ sweeps below 20,400 to 20,392 and closes back inside via a 5m CISD at 20,412; FVG retest near 20,405 targets the opposing 20,450 CRT High with invalidation on a close below 20,392.',
    bearishScenario: 'NY Open CRT: London Reference High is 1.0880 and Low is 1.0820 under bearish bias. At 09:35 ET, EUR/USD sweeps above 1.0880 to 1.0885 while GBP/USD diverges (SMT), then closes back inside with displacement and FVG targeting the 1.0820 CRT Low, invalidated on a close above 1.0885.',
    counterexample: 'Buying above the Asian High thinking it is a momentum breakout, only to have London dump immediately to the Asian Low.',
    invalidationCriteria: 'Price accepting multiple candle body closes outside the Reference Candle without showing any signs of displacement in reverse.',
    diagramType: 'po3_amd',
    simplifiedExplanation: 'Freeze the high and low of a completed reference candle, wait for a sweep and reclaim close back inside one extreme, and use a close beyond the sweep low/high as your invalidation.'
  },

  // 6. ICT SICK SISTER STRATEGY (Trading Correlated SMT Divergence)
  {
  "id": "ict_sick_sister_strategy",
  "name": "Sick Sister: Three-Index Relative Comparison",
  "category": "models",
  "shortDefinition": "Sick Sister compares corresponding highs across Dow (YM), S&P 500 (ES), and Nasdaq (NQ) inside tight consolidation—where YM clears two highs, ES clears one, and lagging NQ takes neither—studying NQ for a conditional catch-up move once its own location and entry trigger confirm.",
  "source": {
    "mentorship": "ICT Three-Index Divergence & Consolidation Analysis",
    "seriesOrMonth": "Sick Sister: Contextual Relative Performance",
    "approximateDate": "2023",
    "originalTerminology": "Sick Sister (YM / ES / NQ Consolidation Lag)",
    "conceptStatus": "Advanced Execution",
    "lectureReference": "https://www.youtube.com/watch?v=VSSwM6rDIg0"
  },
  "tripartiteView": {
    "ictTeaching": "During tight consolidation, ICT compares YM, ES, and NQ at matched timestamps: when two indices clear nearby swing highs while the lagging third index ('Sick Sister') remains trapped below, the lagging index is monitored for a conditional catch-up move if it holds a discount array and prints an independent entry trigger.",
    "observableMarketBehavior": "Correlated US equity index futures can temporarily desynchronize around tight balance highs due to sector rotation between industrials, broad large-caps, and tech-heavy NQ before either converging or turning lower together.",
    "derivedInterpretation": "Relative lag across YM, ES, and NQ is contextual rather than an automatic buy-the-weakest-index rule—divergence can vanish or reverse if the lagging index fails to displace upward."
  },
  "whyItExists": "Explains how three-index SMT comparison during tight consolidation differs from mechanically buying lagging instruments or automatically shorting weak markets.",
  "problemItSolves": "Prevents blindly buying an underperforming index just because peers ticked higher, enforcing matched timestamps, a clear discount anchor, an independent FVG/MSS trigger, and pre-defined invalidation.",
  "howItForms": [
    "Align YM, ES, and NQ charts on the exact same session, timeframe, and contract delivery month.",
    "Mark corresponding consolidation highs across all three indices.",
    "Verify the Sick Sister pattern: YM clears both reference highs, ES clears one, and lagging NQ remains below both.",
    "Identify NQ's discount anchor (FVG/OB/range support) and require an independent LTF displacement + FVG trigger before studying a catch-up move.",
    "Track failed catch-up cases alongside successful ones using pre-defined invalidation beyond NQ's range low."
  ],
  "chartAnatomy": "Three side-by-side panels comparing YM clearing two consolidation highs, ES clearing one high, and lagging NQ holding inside the range with an upward catch-up arrow conditioned on its own FVG/MSS confirmation.",
  "identificationRules": [
    "Align sessions, timeframes, and contract months across YM, ES, and NQ before comparing highs.",
    "Confirm relative lag cleanly (two indices clearing reference highs while one fails to take corresponding highs).",
    "Require the lagging index's own discount location, displacement FVG/MSS entry trigger, and close-based invalidation."
  ],
  "validCharacteristics": [
    "Matched-timestamp divergence across YM, ES, and NQ inside clear consolidation rather than runaway trends.",
    "Independent displacement and FVG confirmation on the lagging index before evaluating any catch-up move."
  ],
  "invalidCharacteristics": [
    "Buying a lagging index blindly without discount support, displacement, or explicit invalidation.",
    "Ignoring market regime shifts when the leading indices reverse downward and cancel the divergence."
  ],
  "howICTUsesIt": "Frames conditional three-index comparative analysis inside consolidation, always pairing relative lag with each asset's own PD-array location, entry trigger, and explicit invalidation.",
  "commonMistakes": [
    "Turning a contextual three-index comparison into an unconditional rule to buy the weakest index or short every lagging market.",
    "Evaluating comparison setups selectively while omitting failed catch-up moves from replay and testing."
  ],
  "advancedNuances": "Relative weakness does not prove buyers disappeared—nor does peer strength guarantee NQ will catch up; if YM and ES lose their broken highs with bearish displacement, stand aside or re-evaluate bearish structure.",
  "prerequisites": [
    "fair_value_gap",
    "market_structure_shift"
  ],
  "relatedConcepts": [
    "SMT Divergence",
    "Order Block",
    "Fair Value Gap"
  ],
  "bullishScenario": "Inside a NY consolidation range, YM clears two prior highs and ES clears one while NQ holds below both. NQ dips into a 5M discount FVG, prints bullish displacement with an MSS, and expands conditionally toward its own un-swept consolidation highs, invalidated below the discount swing low.",
  "bearishScenario": "If YM and ES reject back below their swept highs with bearish displacement while NQ remains weak and breaks its own range low, the bullish catch-up idea is canceled and bearish structure governs instead.",
  "counterexample": "Entering long on lagging NQ simply because YM ticked higher, while NQ keeps printing lower closes without an FVG or MSS—price breaks down through consolidation support.",
  "invalidationCriteria": "A candle body close below the selected discount anchor or failure of the leading indices to hold above their swept highs invalidates the catch-up thesis.",
  "diagramType": "top_down_matrix",
  "simplifiedExplanation": "Sick Sister compares YM, ES, and NQ in tight consolidation: when YM and ES clear nearby highs while NQ lags behind, study NQ for a conditional catch-up only after its own discount FVG/MSS and invalidation line up."
},

  // 7. ICT DOUBLE PURGE STRATEGY
  {
    id: 'ict_double_purge',
    name: 'ICT Double Purge (Dual Liquidity Clearing)',
    category: 'liquidity',
    shortDefinition: 'A high-volatility institutional pattern where both sides of the market (Sell-side and Buy-side liquidity) are systematically swept back-to-back before price commits to its genuine macro trend.',
    source: {
      mentorship: '2023–2025 Core Content Refinements',
      seriesOrMonth: 'Dual-Sided Liquidity Sweeps & Book Neutralization',
      approximateDate: '2024',
      originalTerminology: 'Double Purge & Orderbook Reset',
      conceptStatus: 'Active Core',
      lectureReference: 'The Inner Circle Traders Liquidity Masterclass'
    },
    tripartiteView: {
      ictTeaching: 'When resting liquidity sits on both sides of a compact consolidation range, price may execute a Double Purge: sweeping one boundary (such as SSL) before reversing to sweep the opposite boundary (BSL), and only then confirming directional displacement.',
      observableMarketBehavior: 'Price probes below a range low and then reverses through the range high, triggering resting stop orders on both sides of the balance area before directional expansion.',
      derivedInterpretation: 'Two-sided liquidity clearing resets short-term positioning across both range extremes, leaving directional follow-through conditional on confirmed displacement and a Fair Value Gap.'
    },
    explanationLadder: {
      level1Child: 'Imagine sweeping both corners of a room—first the left side, then the right side—before walking straight down the open hallway.',
      level2Beginner: 'A double purge clears out stops on both ends of a range in sequence. One sweep alone is not complete until the opposite side is also probed and confirmed with displacement.',
      level3Trader: 'Diagnose the double purge sequence chronologically: Sweep 1 takes liquidity on side A, price reverses to sweep side B (Sweep 2), and then a closing displacement candle leaves an FVG inside the range with invalidation anchored beyond the Sweep 2 extreme.',
      level4Advanced: 'Sweep 1 frequently traps early breakout participants on one side, while Sweep 2 clears the opposing stops. Structural confirmation still requires displacement and close-based invalidation rather than assuming the second sweep must reverse.',
      level5ICTFramework: 'Two-sided external range excursions expand past both boundaries of the local consolidation before confirming directional delivery toward a higher-timeframe objective.',
      whenItMatters: 'Observed around high-volatility session opens (such as 09:30 NY time), FOMC windows, or dense two-sided consolidation ranges.',
      whenToIgnore: 'During sustained one-way trends or low-volume holiday chop where price accepts outside both boundaries without displacement.'
    },
    whyItExists: 'Captures the chronological difference between a single-side sweep and a back-to-back two-sided range excursion prior to displacement.',
    problemItSolves: 'Keeps students from treating a two-sided stop clear as chaotic noise or blindly assuming any second wick sweep guarantees a reversal without displacement confirmation.',
    howItForms: [
      'Step 1: Identify an established consolidation range with clear highs (BSL) and lows (SSL).',
      'Step 2: Sweep 1 occurs: Price probes beyond one boundary (for example, SSL) before snapping back.',
      'Step 3: Sweep 2 occurs: Price traverses the range and probes beyond the opposite boundary (BSL).',
      'Step 4: Confirmation: Opposing displacement closes back inside the range and leaves a clear Fair Value Gap.',
      'Step 5: Evaluation: Retests into the resulting FVG use a body close beyond the Sweep 2 extreme as explicit invalidation.'
    ],
    chartAnatomy: 'Range box with horizontal lines at top and bottom. First marker sweeps below the lower boundary, second marker sweeps above the upper boundary, followed by opposing displacement closing back inside the range.',
    identificationRules: [
      'Both sweeps must occur sequentially across opposite boundaries of the same pre-defined range.',
      'The second sweep must encounter displacement closing back inside—sustained acceptance outside invalidates the reversal.',
      'A completed three-candle Fair Value Gap and close-based invalidation beyond the Sweep 2 wick must be defined before action.'
    ],
    validCharacteristics: [
      'Both sides of range liquidity are visibly probed with decisive wick excursions in sequence.',
      'Opposing displacement and an FVG follow the second sweep rather than continued acceptance outside.'
    ],
    invalidCharacteristics: [
      'Price closes and sustains trend continuation outside either boundary after the sweep.',
      'Assuming a second sweep guarantees a reversal even without displacement or MSS confirmation.'
    ],
    howICTUsesIt: 'Separates sequential two-sided liquidity clearing from a single sweep-and-go setup so traders require fresh displacement confirmation after the second excursion.',
    commonMistakes: [
      'Assuming every consolidation sweep will automatically purge the opposite side.',
      'Entering immediately on the second sweep wick before opposing displacement and an FVG confirm rejection.'
    ],
    advancedNuances: 'A Double Purge paired with SMT divergence on the second sweep provides stronger comparative evidence, though invalidation still rests strictly on a candle close beyond the Sweep 2 extreme.',
    prerequisites: ['buy_side_liquidity', 'sell_side_liquidity', 'liquidity_sweep'],
    relatedConcepts: ['Turtle Soup', 'Liquidity Void', 'Seek and Destroy Profile', 'SMT Divergence'],
    bullishScenario: 'Bearish-to-Bullish Double Purge: ES sweeps above a consolidation high (Sweep 1), then drops to probe below the range low (Sweep 2). Bullish displacement reclaims the range with a CISD and leaves a 1M/5M FVG for continuation toward opposing upside liquidity, invalidated on a close below the Sweep 2 low.',
    bearishScenario: 'Bullish-to-Bearish Double Purge: NQ sweeps below the London low after 09:30 NY time (Sweep 1), then rallies above the London high inside the 09:50 macro (Sweep 2). A bearish displacement candle closes back inside and leaves a bearish FVG targeting lower sell-side liquidity, invalidated above the Sweep 2 high.',
    counterexample: 'Price sweeps both sides of a range during a news event and then chops or closes beyond the second extreme without printing any clean displacement or FVG.',
    invalidationCriteria: 'A candle body close continuing beyond the second sweep extreme.',
    diagramType: 'liquidity_sweep',
    simplifiedExplanation: 'A Double Purge clears stops at one boundary of a range and then clears the opposite boundary before confirming directional displacement back inside the range.'
  },

  // 8. ICT HANGMAN PD ARRAY (Wick Rejection Confirmation Setup)
  {
    id: 'ict_hangman_pd_array',
    name: 'ICT Hangman PD Array (Wick Rejection Setup)',
    category: 'order_blocks',
    shortDefinition: 'A contextual wick-excursion and rejection sequence where price probes beyond a reference level after candle bodies suggested continuation—distinct from a mechanical doji rule and related to standard Rejection Block wick studies.',
    source: {
      mentorship: '2023–2026 PD Array Hierarchy Series',
      seriesOrMonth: 'Wick Anatomy & Consequent Encroachment',
      approximateDate: '2026',
      originalTerminology: 'Hangman Rejection & Wick CE Reference',
      conceptStatus: 'Active Core',
      lectureReference: 'ICT 2026 Enigma, Reaper & Rejection Studies'
    },
    tripartiteView: {
      ictTeaching: 'Candle bodies express closing consensus while wicks probe beyond a level and reject back inside. Related to standard Rejection Block wick studies, a Hangman sequence records where a small wick excursion fails to sustain closes beyond a reference level after bodies suggested continuation.',
      observableMarketBehavior: 'Price pokes beyond an established swing high or low during a bar, then retraces before candle close so the bulk of the candle range sits in the wick while the body closes back inside the reference level.',
      derivedInterpretation: 'Wick rejection shows failure to close beyond the probed level on that bar, yet a wick alone neither reveals participant intent nor guarantees reversal—subsequent candle closes and structural confirmation determine continuation vs. failure.'
    },
    explanationLadder: {
      level1Child: 'Imagine reaching toward the top shelf, pulling your hand right back down before the timer rings—the candle wick marks the reach, while the body shows where price actually stayed.',
      level2Beginner: 'A long wick extending past a level with a small body closing back inside indicates rejection on that candle, distinct from a standalone doji rule or a full Rejection Block range.',
      level3Trader: 'Mark the reference level, wick extreme, and body boundary separately; distinguish Hangman from a general Rejection Block (which anchors its block zone to swing highs/lows plus candle open/close bodies), and require confirmation from the next candle close or LTF MSS.',
      level4Advanced: 'The 50% midpoint of the extended wick often acts as Consequent Encroachment (CE). Sustained body closes beyond the wick extreme invalidate the bearish or bullish rejection thesis immediately.',
      level5ICTFramework: 'Wick-level probing completes only when the next candle or LTF structure confirms whether price is rejecting back into the dealing range or accepting beyond the wick tip.',
      whenItMatters: 'At key liquidity levels or higher-timeframe PD arrays after bodies previously suggested continuation.',
      whenToIgnore: 'Inside choppy equilibrium ranges where long wicks appear on both sides with no clear HTF reference.'
    },
    whyItExists: 'Helps distinguish contextual wick-excursion rejections from arbitrary candlestick pattern rules or static Rejection Block zones.',
    problemItSolves: 'Stops traders from shorting or buying forming wicks prematurely or confusing a standalone Hangman candle with a multi-candle Rejection Block zone.',
    howItForms: [
      'Step 1: Price reaches an established reference level, liquidity pool, or HTF PD Array after bodies suggested continuation.',
      'Step 2: Price probes briefly beyond the reference level during the candle interval.',
      'Step 3: Price snaps back before candle close, leaving a prominent rejection wick while the body closes back inside the level.',
      'Step 4: Mark the wick extreme, body boundary, and 50% wick midpoint—separating this sequence from a general Rejection Block.',
      'Step 5: Wait for next-candle confirmation or an LTF displacement FVG/MSS rather than acting on wick shape alone.'
    ],
    chartAnatomy: 'Candle with an extended rejection wick probing beyond a reference line, small closed body back inside the boundary, and a dashed line at the wick tip marking close-based invalidation.',
    identificationRules: [
      'Use wick-to-range proportions (such as a dominant upper or lower wick) as a descriptive chart-reading guide rather than a rigid mechanical cutoff.',
      'Candle body must close back inside the reference level opposite the wick direction.',
      'Separate this contextual wick sequence from a general Rejection Block and verify structural follow-through before acting.'
    ],
    validCharacteristics: [
      'Clear wick rejection beyond a pre-defined reference level with no subsequent candle closing past the wick tip.',
      'Follow-through supported by next-candle rejection close, LTF MSS, or SMT alignment.'
    ],
    invalidCharacteristics: [
      'Subsequent candle bodies closing beyond the wick tip, invalidating rejection.',
      'Treating a candle wick on an illiquid or holiday session—or before candle close—as confirmed.'
    ],
    howICTUsesIt: 'Pairs wick-extreme and body-boundary measurements with Rejection Block context and lower-timeframe displacement confirmation, anchoring invalidation directly at a close past the wick extreme.',
    commonMistakes: [
      'Entering before the candle closes while price can still expand into a full-bodied continuation bar.',
      'Conflating Hangman wick sequences with mechanical doji rules or overlooking Rejection Block boundaries.'
    ],
    advancedNuances: 'Inspecting the wick on a lower timeframe often shows a micro sweep and CISD inside that rejection bar; nonetheless, close-based invalidation beyond the wick extreme governs the study.',
    prerequisites: ['liquidity_sweep', 'order_block', 'consequent_encroachment'],
    relatedConcepts: ['Rejection Block', 'Turtle Soup', 'Wick Consequent Encroachment', 'CISD'],
    bullishScenario: 'Bullish Hangman: Price dips below a prior daily low near 100. The candle probes down to a wick extreme near 93 and closes back at 99 near the top of its range. Next-candle follow-through above the body with LTF FVG alignment supports upside study toward opposing liquidity, invalidated on a close below 93.',
    bearishScenario: 'Bearish Hangman: Price probes above a key high near 110 during the 10:00 AM window, extending a wick to 117 while closing the body back at 103. A bearish follow-through candle or LTF MSS/FVG forms with invalidation strictly above a body close past 117.',
    counterexample: 'Fading a forming candle before close, only to see it finish with a full body beyond the reference level and continue trending.',
    invalidationCriteria: 'Any subsequent candle body closing beyond the tip of the Hangman wick.',
    diagramType: 'order_block',
    simplifiedExplanation: 'A Hangman candle probes past a reference level and closes back inside with a prominent wick; unlike a standalone doji rule or general Rejection Block, it still needs candle-close follow-through and invalidates above/below the wick extreme.'
  },

  // 9. ICT ENIGMA FVG (2025 Two-Candle Specialized Imbalance Variant)
  {
  "id": "ict_enigma_fvg",
  "name": "Enigma: FVG Measurements and Projections",
  "category": "imbalances",
  "shortDefinition": "Enigma FVG examines how three-candle Fair Value Gap boundaries can be measured using wick edges versus candle body edges, and how those gap widths project reference intervals into an untraded price range.",
  "source": {
    "mentorship": "ICT 2026 Futures & Imbalance Analysis",
    "seriesOrMonth": "Enigma: FVG Measurements and Projections",
    "approximateDate": "2026",
    "originalTerminology": "Enigma: FVG Measurements & Projections",
    "conceptStatus": "Advanced Execution",
    "lectureReference": "https://www.youtube.com/watch?v=rbNhlJSXDaA&t=660s"
  },
  "tripartiteView": {
    "ictTeaching": "Enigma focuses on three-candle Fair Value Gaps, distinguishing Volume Imbalances from classic wick-bounded FVGs and comparing wick-to-wick width against body-to-body width when projecting into an unrealized dealing range.",
    "observableMarketBehavior": "Wick-based and body-based boundaries of the same three-candle expansion yield different range widths and midpoints; choosing different anchors shifts projected extension coordinates proportionally.",
    "derivedInterpretation": "An unrealized range projection is a proposed geometric reference rather than traversed price structure or a guaranteed objective—anchor choices and projection ratios must be frozen before later candles print."
  },
  "whyItExists": "Clarifies that Enigma measures a standard three-candle FVG rather than inventing a two-candle FVG rule, and separates wick-anchor vs. body-anchor width calculations.",
  "problemItSolves": "Eliminates anchor-switching hindsight where traders mix wick and body measurements after seeing where price reacted, or treat a 1.25 projection into untraded price as a guaranteed target.",
  "howItForms": [
    "Wait for a three-candle FVG to close completely and identify its middle displacement candle.",
    "Record the wick-to-wick FVG boundaries (Candle 1 high to Candle 3 low for bullish, or Candle 1 low to Candle 3 high for bearish) and the separate body boundaries.",
    "Freeze your chosen anchor width (wick or body) and any multiplier (such as 1.25x) before projecting into an untraded range.",
    "Track price reactions, missed targets, and close-based invalidation consistently without swapping anchors after the fact."
  ],
  "chartAnatomy": "Three-candle FVG schematic showing shaded wick-FVG boundaries alongside dashed body-anchor lines and a forward 1.0x-to-1.25x projection into an untraded zone.",
  "identificationRules": [
    "Enigma applies to a completed three-candle FVG—not a two-candle gap.",
    "Distinguish wick-based boundaries, body-based boundaries, and adjacent body-to-body Volume Imbalances clearly.",
    "Declare and freeze anchors and projection ratios beforehand rather than retroactively adjusting them."
  ],
  "validCharacteristics": [
    "Explicit separation between wick boundaries and body boundaries of a completed three-candle FVG.",
    "Pre-declared base anchors prior to measuring a projected untraded interval."
  ],
  "invalidCharacteristics": [
    "Defining an FVG using only two candles or silently swapping wick anchors for body anchors after a move completes.",
    "Treating a 1.25 projection into untraded space as a compulsory ratio across all instruments or guaranteed price reach."
  ],
  "howICTUsesIt": "Applies precise boundary selection on three-candle FVG legs to map Volume Imbalances and project structured ranges into areas where price has not yet traded.",
  "commonMistakes": [
    "Evaluating projected targets using post-hoc anchor selection instead of freezing the anchor at candle 3 close.",
    "Confusing an un-traversed projection zone with confirmed structural liquidity."
  ],
  "advancedNuances": "Different data feeds and rollover settings can shift candle wicks and bodies slightly; always verify anchor consistency on the executed contract chart and record missed targets alongside reached projections.",
  "prerequisites": [
    "displacement_engine",
    "fair_value_gap",
    "volume_imbalance"
  ],
  "relatedConcepts": [
    "Fair Value Gap",
    "Volume Imbalance",
    "Order Block"
  ],
  "bullishScenario": "A three-candle bullish displacement forms a wick FVG between 100 and 104 alongside a narrower body interval between 101 and 103. Freezing the wick anchor gives a 4-unit width (1.25x extension at 105), whereas the body anchor gives a 2-unit width; the trader monitors hold above C1 high with explicit close-below invalidation.",
  "bearishScenario": "A three-candle bearish displacement leaves a clear wick-bounded FVG and a narrower body-bounded interval. The trader fixes one boundary convention before entry, marks the projected lower range into untraded territory, and invalidates the idea if a candle body closes back beyond the upper C1 boundary.",
  "counterexample": "Price never reaches the projected 1.25x untraded boundary and closes back through the far edge of the original FVG, invalidating the projection setup.",
  "invalidationCriteria": "A candle body close back through the far boundary of the originating three-candle FVG invalidates the setup.",
  "diagramType": "fvg_formation",
  "simplifiedExplanation": "Enigma measures a standard three-candle Fair Value Gap using either its wicks or its candle bodies, then projects that width forward into untraded price without switching rules mid-move."
},

  // 10. CISD VS MSS (Change in State of Delivery vs Market Structure Shift)
  {
    id: 'cisd_vs_mss_breakdown',
    name: 'CISD vs. MSS: Mechanical Differences',
    category: 'structure',
    shortDefinition: 'The critical algorithmic distinction between Change in State of Delivery (CISD)—the earliest signal when candle bodies close through the opposing sequence—and Market Structure Shift (MSS), the swing point confirmation.',
    source: {
      mentorship: '2022–2025 Mentorship Core Concepts',
      seriesOrMonth: 'Order Flow Transitions & Swing Shifts',
      approximateDate: '2023',
      originalTerminology: 'CISD vs MSS Mechanics',
      conceptStatus: 'Foundational',
      lectureReference: 'The Inner Circle Traders Structural Foundations'
    },
    tripartiteView: {
      ictTeaching: 'Michael teaches that an Order Block is literally a Change in State of Delivery (CISD). When the algorithm transitions from a buy program to a sell program, it demonstrates this by closing candle bodies through the opening prices of the preceding sequence. MSS occurs later, when an actual swing low or swing high is broken.',
      observableMarketBehavior: 'At a market top, the first red candle closes below the bodies of the last 3 green candles (CISD). Price is already changing direction. Only 4 candles later does price finally break below the lower swing low (MSS).',
      derivedInterpretation: 'CISD is a local momentum order flow transition (early warning); MSS is a multi-swing structural regime confirmation (late validation). Trading CISD yields superior risk-to-reward; trading MSS yields higher structural certainty.'
    },
    explanationLadder: {
      level1Child: 'CISD is the car turning on its blinker to signal a turn. MSS is the car actually making the turn through the intersection.',
      level2Beginner: 'CISD happens first: candle bodies close through the opposite candles. MSS happens second: price breaks past an old peak or valley on the chart.',
      level3Trader: 'To evaluate an earlier transition, mark the opening price of the opposing delivery candle run that swept liquidity. When a candle body closes past that opening price, CISD confirms earlier than waiting for price to traverse further and break the wider MSS swing high or low.',
      level4Advanced: 'Every valid MSS contains an earlier CISD at its turning point. However, not every CISD develops into a full HTF MSS—some CISDs are merely internal retracements within a dominant trend.',
      level5ICTFramework: 'IPDA state machine transition: The interbank delivery algorithm switches parameter state from Premium Distribution to Discount Accumulation. The CISD candle close is the definitive timestamp of this parameter flip.',
      whenItMatters: 'At every major liquidity sweep (Turtle Soup) when deciding whether to enter aggressively at the top/bottom or wait for structural confirmation.',
      whenToIgnore: 'In the middle of tight consolidation where candle bodies alternate green and red without any preceding directional run.'
    },
    whyItExists: 'By the time price breaks a major structural swing low (MSS), half of the move has already taken place. CISD provides a mechanical, rules-based entry at the very origin of the shift.',
    problemItSolves: 'Solves the late entry problem where traders get stopped out with wide stops trying to chase an MSS that has already traveled far from the liquidity sweep.',
    howItForms: [
      'Step 1: Price produces a directional delivery run (e.g. 3 or 4 consecutive bullish candles) into a liquidity pool.',
      'Step 2: Note the opening price of the lowest candle in the final upward leg (The Delivery Anchor).',
      'Step 3: A strong reversal candle forms and its body closes decisively below that opening price level.',
      'Step 4: This candle close confirms CISD (Change in State of Delivery).',
      'Step 5: Enter on the retest of the CISD level with a stop above the high, long before the lower structural swing low (MSS) is broken.'
    ],
    chartAnatomy: 'Bullish run of 4 green candles. A horizontal dashed line extends from the open of candle 1. A red candle drops and closes below the line, labeled "CISD Confirmed (Early Entry)". 3 candles later, price breaks a swing low labeled "MSS (Late Entry)".',
    identificationRules: [
      'Must follow a clear directional run that tapped a key liquidity pool or PD array.',
      'Confirmation requires a full candle body close—wicks do not constitute a valid CISD.',
      'CISD candle body should be relatively large compared to the preceding sequence.'
    ],
    validCharacteristics: [
      'Instant shift from small-range green candles to large-range red displacement candle.',
      'Supported by SMT divergence at the liquidity extreme.'
    ],
    invalidCharacteristics: [
      'Candle only wicks below the anchor open and closes back above.',
      'Formation occurs inside choppy equilibrium without a prior sweep.'
    ],
    howICTUsesIt: 'ICT uses CISD as the precise definition of an Order Block and the primary trigger for sniper entries at session highs and lows.',
    commonMistakes: [
      'Confusing a wick rejection with a genuine CISD candle body close.',
      'Waiting for a distant MSS swing break and taking a horrible risk-to-reward entry.'
    ],
    advancedNuances: 'When CISD and the First Presented FVG print on the exact same candle, it creates the highest-conviction entry signal in intraday price action.',
    prerequisites: ['market_structure_shift', 'order_block', 'displacement_engine'],
    relatedConcepts: ['Market Structure Shift (MSS)', 'Order Block', 'Displacement', 'Turtle Soup'],
    bullishScenario: 'Bullish CISD: After sweeping a session low, three consecutive down-close candles mark the delivery run. The next bullish candle closes above the top down-candle open to confirm CISD with tighter invalidation beneath the sweep low, ahead of the wider structural MSS break.',
    bearishScenario: 'Bearish CISD: After sweeping the London High near 20,500, an opposing 5-minute bearish candle closes below the opening price of the prior up-close run at 20,485. CISD records the early shift before the wider MSS swing low breaks, invalidated on a close above the 20,505 sweep high.',
    counterexample: 'Calling a wick that briefly probed an open price a CISD, when the candle body actually closed green and trend continued higher.',
    invalidationCriteria: 'A candle body close back above the manipulation high that initiated the CISD.',
    diagramType: 'mss_sequence',
    simplifiedExplanation: 'CISD is the earliest signal that the algorithm has flipped its switch. MSS is the later confirmation that everyone else sees. If you trade the CISD, you get the best price and the smallest stop loss.'
  }
];
