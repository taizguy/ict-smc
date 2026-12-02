# Chapter 57 Research Notes — Standard Deviation Projections: Targets Beyond the Range

- **Chapter ID:** 1057 (`position: 57`, Part VI — Advanced Execution, Confluence & Models)
- **Canonical Slug:** `/learn/standard-deviation-projections/`
- **Primary Keyword:** `standard deviation targets trading`
- **Secondary Coverage:** `ICT standard deviation projections`, `manipulation leg standard deviation`, `CBDR standard deviation`, `-2 -2.5 -4 Fibonacci targets`
- **Research Date:** 2 December 2026
- **Status:** Pre-authoring synthesis (original LearnSMC prose; new chapter promoted from `in-progress` to `published`)

---

## 1. Search Queries & Consulted References

1. `"standard deviation" targets trading ICT manipulation leg projections youtube OR guide`
2. `"standard deviation" projection levels -2 -2.5 -4 CBDR manipulation leg ICT invalidation`

### Key Synthesis from Google & YouTube Coverage
- **Terminology Clarification (Crucial for Accuracy & Beginners):** In ICT teaching, "Standard Deviation (SD) Projections" are **linear range multiples** plotted with a customized two-point Fibonacci Retracement tool—NOT statistical sample standard deviation ($\sigma = \sqrt{\frac{1}{N}\sum(x_i-\mu)^2}$) and NOT 68%/95%/99.7% normal-distribution probability bands.
- **Tool Setup (Two-Point Fib Retracement):**
  - Base anchors: `0` and `1` across a selected reference range (`R = |P_0 - P_1|`).
  - Projection levels: `-1.0`, `-1.5`, `-2.0`, `-2.5`, `-4.0` (some also inspect `-0.5`, `-3.0`, `-3.5`).
  - Orientation check: `0` sits on the **end** of the manipulation/reference leg toward the expected expansion (or `1` on the origin sweep extreme and `0` on the inner turning extreme so negative levels project *into* the expansion direction): `P(r) = P_0 - r * (P_1 - P_0)`.
- **Three Primary Range Anchors:**
  1. **Manipulation / Judas Swing Leg:** The liquidity-sweeping leg immediately preceding a Market Structure Shift (`MSS`).
  2. **CBDR (Central Bank Dealers Range):** Afternoon/evening consolidation window (commonly `14:00–20:00 NY`), ideally tight (e.g., 20–40 pips on FX in textbook lessons, though modern volatility varies by asset).
  3. **Asian Range / Opening Gap / Dealing Range:** Used when session consolidation or gap width defines the yardstick.
- **Level Interpretation & Confluence:**
  - `-1.0`: Initial 1x measured-move symmetry; often aligned with partial scaling or short-term liquidity.
  - `-2.0` to `-2.5`: Core reaction/exhaustion zone where practitioners look for confluence with HTF PD Arrays (`FVG`, `OB`, `BSL`/`SSL`).
  - `-4.0`: Extended trend-day projection if price displaces aggressively through `-2.5` without structural rejection.
- **Invalidation & Traps:**
  - Reversing anchor orientation (`0` vs. `1` swapped) projects backward instead of forward.
  - Mixing wicks and bodies inconsistently, or shopping for a new anchor leg after price already hit a target.
  - Treating `-2.0/-2.5` as an automatic blind reversal limit without MSS/displacement confirmation or HTF narrative.

---

## 2. Beginner-to-Advanced Topic Map

1. **Beginner:** Why traders need objective targets beyond an old range; difference between statistical $\sigma$ and ICT linear range projections; how to configure `0, 1, -1, -2, -2.5, -4` in a Fib tool.
2. **Intermediate:** Anchoring `0` and `1` for both Bullish expansion (after downward manipulation sweep) and Bearish expansion (after upward manipulation sweep); worked numerical examples on FX (`EUR/USD`) and Index Futures (`NQ`); CBDR vs. Manipulation Leg comparison.
3. **Advanced:** Confluence stacking (`-2.0/-2.5` overlap with HTF Liquidity Pool or PD Array), handling aggressive displacement past `-2.5` toward `-4.0`, anchor-lock journaling rules, and invalidation triggers.

---

## 3. Planned 8 Figures (`data-sdp-figure`)

1. `hero` — Colour-block Atlas Split: Bullish vs. Bearish Manipulation-Leg Standard Deviation Ladder (`1` -> `0` -> `-1` -> `-2` -> `-2.5` -> `-4`).
2. `math` — Statistical $\sigma$ vs. ICT Linear Range Projection Formula & Orientation Check (`0` vs. `1` placement).
3. `anchors` — Three Reference Anchors Compared (Manipulation Leg vs. CBDR vs. Opening Gap / Asian Range).
4. `confluence` — Worked Synthetic `NQ` Expansion: `-2.0` / `-2.5` Zone Overlapping an HTF Liquidity Pool vs. Runaway `-4.0`.
5. `scene` — Motion Study 02 Three.js 3D Manipulation Candle Leg + Projected `-1`, `-2`, `-2.5`, `-4` Glass Planes (`Reversal at -2.5`, `Extension to -4.0`, `Invalidated`).
6. `sequence` — Interactive 4-Step Manipulation-to-Target Projection Simulator.
7. `calculator` — Interactive Standard Deviation Target Calculator (Direction, `P1` Origin, `P0` End, Range Width, exact `-1.0`, `-1.5`, `-2.0`, `-2.5`, `-3.0`, `-4.0` levels).
8. `checklist` — 3 Anchoring/Reversal Error Branches + 6-Gate Pre-Projection Verification Checklist.


---

## 4. Phase 4 Benchmark vs. Top Google Competitors & > 9/10 Audit

- **Primary Query Benchmarked:** `standard deviation targets trading`
- **Top SERP Benchmark Sources (`search_web` 2026-12-02):**
  1. `trntrading.ai` — statistical ±1 / ±2 / ±2.5 SD regimes and exhaustion zones
  2. `marketinout.com` — standard deviation band calculation from rolling moving average
  3. `homedadpro.com` — ICT/SMC standard deviation projections setup on measured swing legs
  4. `forex.com` — Bollinger/VWAP standard deviation target bands
  5. `agenticks.ca` — session SD projection levels
  6. `binance.com` — ICT `0, 1, -1, -2, -2.5, -4` Fibonacci extension targets (`-2.0/-2.5` core band, `-4.0` extreme)

| Rubric Dimension | Competitor Weaknesses Observed | LearnSMC Ch 57 (`1057`) Status | Score (/10) |
| :--- | :--- | :--- | :---: |
| **1. Beginner Clarity** | Most pages blur rolling statistical σ (Bollinger/VWAP) with ICT Fib linear range replication. | Explicit quick-answer summary + dedicated comparison SVG (`data-sdp-figure="math"`) separating `σ` vs `P(r) = P0 + r × (P1 - P0)` in EN + UR. | **9.6** |
| **2. Structural Depth** | Few explain `0` vs `1` anchor reversal or why `-4.0` happens only on displacement trend expansions. | Covers linear formula, bullish & bearish synthetic 40-pt NQ examples, CBDR vs Manipulation Leg vs Opening Gap anchors, confluence stacking, and invalidation. | **9.6** |
| **3. Visual & Media** | Static charts or text-only formulas with zero 3D or state transitions. | 8 verified figures (`data-sdp-figure="hero|math|anchors|confluence|scene|sequence|calculator|checklist"`), including Motion Study 02 Three.js 3D glass planes. | **9.5** |
| **4. Interactive Depth** | Static articles without live target calculators or step-by-step anchor simulators. | Interactive 4-stage projection stepper (`sequence`) + live Bullish/Bearish SD Target Calculator (`calculator`) verified in Chromium (`20180..20300` & `20060..19940`). | **9.7** |
| **5. Actionable Mechanics** | Missing negative ratio TradingView setup (`Log OFF`), wick/body consistency rules, and runaway `-2.5` caution. | Exact TradingView custom level list (`1, 0, -1, -2, -2.5, -4`), anchor-lock journaling, and 6-gate pre-projection verification checklist (`checklist`). | **9.5** |
| **6. SEO & Snippet Readiness** | Generic H2s without FAQ schema or concise 1-sentence answer blocks. | Exact `<title>`/description budgets, `QuickAnswerBox`, Key Takeaways, FAQPage JSON-LD, bilingual EN + UR SSG HTML (`200 OK`). | **9.6** |
| **7. E-E-A-T & Honesty** | Several prop/educational blogs imply `-2.0/-2.5` automatically triggers reversals. | Zero unhedged claims (verified by `verify-claims-gate` & `verify-emitted-claims`); warns against blind-fading `-2.0/-2.5` without LTF MSS confirmation. | **9.6** |
| **8. Mobile & Accessibility** | Horizontal scroll tables or overlapping chart callouts on narrow viewports. | Verified `0` console/network errors, `0` horizontal overflow on `1280x800` & `390x844` (Light/Dark, EN/UR), semantic aria-labels & `Noto Naskh Arabic` / `Lora` / `Source Sans 3`. | **9.6** |

**Defect Found & Closed During Audit:** Initial Formula sign inversion (`P0 - r × (P1 - P0)`) in Ch 57 EN/UR copy and calculator math was fixed to `P(r) = P0 + r × (P1 - P0)` and re-verified in both the production build and live Chromium UI (`Bullish -2.5 = 20240.00`, `Bearish -2.5 = 20000.00`).
