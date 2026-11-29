# Chapter 36 Research Notes: FVG vs Order Block vs Breaker vs IFVG: Which to Use

- **Chapter ID:** `1036` (Position 36, Part 4)
- **Slug:** `/learn/pd-arrays-compared/`
- **Primary Keyword:** `pd arrays compared`
- **Secondary / Long-Tail Keywords:** `FVG vs order block vs breaker vs IFVG`, `ICT PD arrays hierarchy`, `order block vs fair value gap`, `breaker block vs IFVG`, `ICT unicorn setup`, `mitigated vs unmitigated PD array`, `premium and discount dealing range`
- **Research Date:** `2026-11-29`
- **Intent:** Informational / educational decision framework (beginner-to-advanced comparison and selection rubric for the four primary ICT/SMC execution arrays).

---

## 1. Search Queries & Consulted Sources

### Google (`search_web`) Queries Executed
1. `"pd arrays compared" OR "FVG vs order block" "breaker block" "IFVG"`
2. `ICT PD arrays hierarchy premium discount order block fair value gap breaker IFVG`
3. `ICT unicorn setup breaker block fair value gap mitigation vs breaker IFVG reversal`
4. `when to use FVG vs order block vs breaker block vs IFVG market regime beginner mistakes`

### YouTube (`search_web` with `youtube.com`) Queries Executed
1. `FVG vs order block vs breaker block vs IFVG ICT PD arrays`
2. `"which PD array" OR "order block vs FVG vs breaker" OR "mitigated vs unmitigated" ICT`

### Consulted Reference URLs & Observations
- **Alchemy Markets (`alchemymarkets.com`):** Contrasts Order Blocks (last opposing candle before displacement), Fair Value Gaps (3-candle imbalance), Breaker Blocks (failed OB after MSS), and IFVG (failed FVG acting as polarity-flip S/R), plus the Unicorn combination (Breaker + FVG).
- **The Inner Circle Traders (`theinnercircletraders.com`) & InnerCircleTrader.net (`innercircletrader.net`):** Emphasize Premium/Discount 50% equilibrium filtering before array selection, structural hierarchy (Liquidity Pools -> Breaker/Mitigation -> Order Block -> FVG -> minor imbalances), and distinguishing unmitigated first-test arrays from previously tapped zones.
- **TradeZella (`tradezella.com`) & LuxAlgo (`luxalgo.com`):** Highlight IFVG polarity inversion when price closes cleanly through an FVG, and warn against wick-only pierces being mislabeled as structural failures.
- **YouTube Educators (ICT Official Core/2022/2026 passages, Smart Money Decoded, TTrades):** Stress matching array type to market regime (FVGs in fast trends, Breakers/IFVGs on liquidity-sweep reversals, OBs at structural origins), nested Unicorn overlaps, and avoiding chart clutter or counter-HTF traps.
- **Regulatory & Market Structure References (CFTC, SEC Investor.gov, CME Group):** Clarify that chart-pattern taxonomies do not reveal participant identity, carry no guaranteed win rate, and require explicit invalidation and execution-cost awareness.

*Caveat:* Search-result observations map what learners search and what educators teach; they do not establish keyword search volume, ranking guarantees, or empirical edge for any chart pattern.

---

## 2. Beginner-to-Advanced Topic Map

1. **Beginner Foundation — Shared Map, Different Roles:**
   - Why FVG, OB, Breaker, and IFVG are not competing strategies; they are descriptive labels for different segments of an OHLC price leg.
   - Fresh continuation arrays (FVG, OB) vs. failed-role reversal arrays (Breaker, IFVG).
2. **4-Way Mechanical Matrix:**
   - **Candle Span:** 3-candle gap (FVG) vs. 1+ opposing origin candle(s) (OB) vs. violated prior opposing candle(s) after sweep + MSS (Breaker) vs. violated 3-candle gap closed through (IFVG).
   - **Anchor Boundary & Midpoint:** Outer boundary + 50% Consequent Encroachment (FVG/IFVG) vs. Open/High/Low + 50% Mean Threshold (OB/Breaker).
   - **Origin Signal & Failure Rule:** Clean candle body close past the far edge invalidates an OB (flipping it to a Breaker) or an FVG (flipping it to an IFVG).
3. **Location First — Dealing Range 50% Equilibrium & HTF > LTF:**
   - Formula: `Equilibrium = (RangeLow + RangeHigh) / 2`.
   - Bullish candidate arrays belong in Discount (`< 50%`); bearish candidate arrays belong in Premium (`> 50%`).
   - Higher-timeframe (HTF) opposing arrays dominate lower-timeframe (LTF) arrays inside them.
4. **Structural Evolution (State Transitions):**
   - `Fresh Bullish OB -> Body-Close Violation -> Bearish Breaker Block` (and inverse).
   - `Fresh Bullish FVG -> Body-Close Violation -> Bearish IFVG` (and inverse).
   - Contrast with a Mitigation Block (failure swing without prior liquidity sweep).
5. **Nested Confluence & Overlap Math (Without Double-Counting):**
   - Overlap interval: `[max(lowA, lowB), min(highA, highB)]` when `min(highA, highB) > max(lowA, lowB)`.
   - Unicorn zone = Breaker Block overlapping an FVG from the same displacement leg.
   - **Claims-gate & statistical hygiene:** Because both labels often derive from the exact same impulse bars, overlapping arrays refine a price zone rather than multiplying independent statistical evidence.
6. **First-Test vs. Degraded/Mitigated Rules & Regime Matching:**
   - Unmitigated first touch vs. second/third mitigation decay.
   - Market regimes: Trend Continuation (FVG / Fresh OB) vs. Liquidity Sweep Reversal (Breaker / IFVG / Unicorn) vs. Tight Consolidation/Range-Chop (stand aside / wait for external sweep).
7. **Beginner Traps & Pre-Execution Checklist:**
   - Confusing wicks with body closes, counter-HTF tunnel vision, marking too many stale boxes, and treating overlapping labels as certainty.

---

## 3. Planned Visuals, Interactive Tools & 3D Scene (8 Figures Total)

1. `data-pac-figure="hero"` — **Colour-block Atlas 4-Archetype Map:** Side-by-side OHLC schematics for FVG, OB, Breaker, and IFVG with exact boundaries and midpoints.
2. `data-pac-figure="matrix"` — **4-Way Anatomy & Anchor Boundary Diagram:** Visual comparison of candle span, proximal/distal borders, and 50% midpoints (CE vs. Mean Threshold).
3. `data-pac-figure="scene"` — **Motion Study 02 Interactive 3D Stage (`PdArraysComparedScene`):** Three.js 3D candle & zone stage comparing `ob-fvg-nest`, `breaker-flip`, and `ifvg-reversal` with Play/Pause, Reset, reduced-motion support, and `staticOnly` SVG fallback.
4. `data-pac-figure="evolution"` — **State-Flip Evolution Diagram:** Dual path showing `OB -> Breaker` and `FVG -> IFVG` via candle-body closes.
5. `data-pac-figure="overlap"` — **Unicorn & Nested Overlap Geometry:** Interval intersection `[max(lowA, lowB), min(highA, highB)]` plus non-independence reminder.
6. `data-pac-figure="sequence"` — **4-Stage Array Selection Simulator:** Interactive stepper walking from HTF/Dealing Range -> Sweep/Impulse -> Array Choice -> First-Test/Invalidation.
7. `data-pac-figure="calculator"` — **PD Array Selector & Overlap Calculator:** Computes 50% Equilibrium, Discount/Premium location, exact overlap interval, shared height %, and regime-matched array guidance.
8. `data-pac-figure="checklist"` — **6-Gate Array Selection Checklist:** Interactive pre-execution verification meter.

---

## 4. SEO, AEO, AIO & GEO Plan

- **Title & H1:** `FVG vs Order Block vs Breaker vs IFVG: Which to Use` (natural exact match for comparisons + clear decision intent).
- **Meta Description:** Concise summary naming all four arrays, dealing-range 50% equilibrium filtering, structural flips, and overlap hygiene.
- **AEO / AIO / GEO:** Opening quick-answer summary, semantic `<table>` comparison matrices, scoped definition/formula blocks, 10 direct-answer FAQs (`LessonFaq` native `<details>`/`<summary>`), and full bilingual English/Urdu parity.
- **Claims Gate Compliance:** Zero profit guarantees, zero unqualified win-rate assertions, zero claims that institutional order flow is directly observable from OHLC bars, and explicit synthetic-example labeling on all prices.
