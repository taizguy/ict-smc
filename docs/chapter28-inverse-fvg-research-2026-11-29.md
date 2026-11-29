# Chapter 28 Research Brief: Inverse Fair Value Gaps (IFVG): Role Reversal

- **Date:** 2026-11-29
- **Curriculum Slot:** Chapter 28 (`id: 14`, Part IV / Delivery)
- **Canonical URL:** `/learn/inverse-fair-value-gaps-ifvg-role-reversal-imbalances/`
- **Primary Keyword:** `inverse fair value gap`
- **Secondary / Long-Tail Keywords:** `IFVG trading strategy`, `inversion fair value gap`, `bullish IFVG vs bearish IFVG`, `IFVG entry rules`, `IFVG invalidation vs stop loss`, `IFVG vs FVG vs breaker block`, `IFVG liquidity sweep MSS killzone`

---

## 1. Search Queries & Consulted Sources (Google + YouTube)

### Queries Executed
1. `"inverse fair value gap" OR "IFVG" trading strategy ICT SMC`
2. `site:youtube.com "inverse fair value gap" OR "IFVG" ICT strategy`
3. `"inverse fair value gap" bullish bearish entry stop loss invalidation rules`
4. `"IFVG" vs "FVG" vs "breaker block" vs "order block" ICT SMC`
5. `"inverse fair value gap" SMT divergence killzone multi timeframe mistakes`
6. `"inverse fair value gap" FAQ beginner guide`

### Consulted Domains & Topics
- **innercircletrader.net / theinnercircletraders.com:** Standard FVG vs. Inversion FVG definitions, close-through vs. wick-through, Breaker Block analogy, Unicorn/PD Array confluence.
- **fluxcharts.com / luxalgo.com / quantzee.com:** Bullish vs. Bearish IFVG role-reversal mechanics, proximal edge vs. Consequent Encroachment (CE 50%) retest entries, stop-loss placement, liquidity sweep + SMT divergence + Killzone alignment.
- **howtotrade.com / litefinance.org / fundingpips.com / xbtfx.com / equiti.com / tradoshi.com:** Beginner FAQ patterns, candle-body close confirmation rule, common mistakes (trading mid-range chop without liquidity sweep, tight stops inside the gap, entering on wicks).
- **YouTube ICT/SMC Educators:** 4-stage lifecycle teaching (FVG formation → displacement breach → retest → continuation response), trapped counter-trend participants, aggressive limit vs. LTF rejection-close confirmation, and Reaper IFVG trap awareness.

*Editorial note: Search-result observations map learner intent and subtopic completeness; they do not imply keyword volume or guaranteed search rankings.*

---

## 2. Beginner-to-Advanced Topic Map

1. **Plain-English Intuition (Beginner):**
   - An Inverse Fair Value Gap (IFVG) is a completed 3-candle Fair Value Gap (FVG) whose original support or resistance thesis fails under a defined breach rule, flipping its proposed role to the opposite side without changing the saved price boundaries.
   - Analogy: like classic support-turned-resistance, except anchored strictly to 3-candle outer-wick coordinates rather than a subjective line.
2. **Bullish vs. Bearish IFVG Role Reversal (Side-by-Side):**
   - **Bearish IFVG (Bearish Inversion):** Begins as a *Bullish FVG* (e.g., 100–104), gets breached downward by a qualifying close below 100, and is studied from underneath as potential resistance on a rally back into 100–104.
   - **Bullish IFVG (Bullish Inversion):** Begins as a *Bearish FVG* (e.g., 106–110), gets breached upward by a qualifying close above 110, and is studied from above as potential support on a pullback into 106–110.
   - Naming convention: named after the **proposed new direction**, not the colour of the starting gap.
3. **Breach Confirmation Rules (Wick vs. Close-Through vs. Full-Body-Outside):**
   - **Wick-only probe:** Trades beyond the far boundary but closes back inside/beyond on the original side (e.g., low 99, close 102 on a 100–104 bullish FVG) — does **not** confirm under close-through rules.
   - **Close-through condition:** Completed candle close beyond the far boundary on the defining timeframe (e.g., open 102, close 99 < 100).
   - **Full-body-outside:** Stricter filter requiring both open and close beyond the far boundary (e.g., open 99.5, close 98).
   - Optional filters (displacement magnitude, local MSS) must be measured and declared separately from the base IFVG definition.
4. **4-Stage Lifecycle (Strict Chronological Separation):**
   - Stage 1: **Formation** (3-candle FVG boundaries saved).
   - Stage 2: **Breach** (first qualifying close beyond far boundary; note: price may run straight without returning).
   - Stage 3: **Retest** (price revisits the saved box from the opposite side: proximal edge touch vs. CE 50% vs. full fill).
   - Stage 4: **Response** (rejection close vs. pass-through invalidation vs. unresolved consolidation).
5. **Contextual Confluence (Liquidity Sweep, MSS, HTF Bias, Killzones, SMT):**
   - Why random mid-range crossings in narrow consolidation produce noisy flips.
   - High-context sequence: HTF bias / Liquidity Sweep (BSL/SSL run) → opposite-direction MSS/displacement → FVG breach → Killzone timing (London Open / NY Open) + optional SMT divergence.
   - Claims-gate boundary: context improves hypothesis filtering, never proves institutional inventory or guarantees reversal.
6. **Worked Numerical Example, Entry Variants & Stop vs. Invalidation:**
   - Fictional 5m chart: Bullish FVG `100–104`, midpoint CE `102`. Close at `99` confirms bearish inversion.
   - **Aggressive Limit Variant:** Short `101`, Stop `105`, Target `93` → Risk `4`, Reward `8`, `2.0R` before costs.
   - **Conservative Rejection-Close Variant:** Enters after candle closes back below `100` (e.g., `99.5`) → must recalculate risk/reward (`105 - 99.5 = 5.5` risk, `99.5 - 93 = 6.5` reward → `1.18R`), never borrow the limit entry's `2R` label.
   - **Pattern Invalidation vs. Protective Stop:** Close above `104` invalidates the bearish closing-rule study; an intrabar spike to `105` triggers the protective stop even if the candle closes at `103` (below `104`).
7. **Failure Branches & Fair Journaling:**
   - **No Retest (Straight Run):** Under a retest model, this is a no-trade, not a retroactive market-fill.
   - **Failed Retest / Stop-Out:** Close at `105` breaks the bearish rule and stays in the evaluation log even if price drops later.
   - **Repeated Flipping / Chop:** Back-and-forth crosses across the same box invalidate the clean role-reversal premise—do not invent ad-hoc sub-models to rescue a choppy range.
8. **PD Array Comparison & Overlap Discipline (FVG vs. IFVG vs. OB vs. Breaker):**
   - Compare geometry, formation trigger, polarity behaviour, and overlap measurement.
   - Double-counting warning: an IFVG overlapping a Breaker formed by the same swing/impulse is one shared interval, not two independent proofs.
   - Cross-reference to Reaper IFVG (Chapter 55) where an initial inversion acts as a trap against higher-timeframe flow.
9. **Pre-Trade 6-Gate Audit & 10 Direct AEO FAQs.**

---

## 3. SEO / AEO / AIO / GEO Plan

- **Title (`seoTitle`):** `Inverse Fair Value Gap (IFVG): Role Reversal Guide`
- **H1 (preserved curriculum title):** `Inverse Fair Value Gaps: Role Reversal`
- **Meta Description:** `Learn how an inverse fair value gap (IFVG) flips a failed FVG into support or resistance, compare wick vs. close rules, entry timing, invalidation, and worked examples.`
- **Opening Quick-Answer Container:** Concise 50–60 word direct definition immediately extractable by search snippets and AI Overviews.
- **Preservation Constraint:** All 24 verbatim English paragraphs from legacy `deliveryEdition.json` Sections `14.1`–`14.8` are preserved byte-for-byte in Sections 1–8 alongside enriched tables, callouts, worked calculations, 7 Colour-block Atlas 2D/interactive figures, and 1 Motion Study 02 Three.js 3D candlestick figure (8 figures total).
- **Schema:** `LearningResource`, `Article`, `FAQPage` (10 Q&As), `DefinedTermSet`, `BreadcrumbList`.

---

## 4. Planned Visuals (8 Figures Total — Anti-AI-Slop Standard)

1. `data-ifvg-figure="hero"` — **Colour-block Atlas 2D Diagram:** Standard FVG vs. Inverse FVG Role Reversal (`100–104` Bullish FVG breached at `99` → Bearish IFVG resistance on rally to `101`).
2. `data-ifvg-figure="flip"` — **Colour-block Atlas Dual Schematic:** Bearish IFVG (`100–104`) vs. Bullish IFVG (`106–110`) side-by-side mirror geometry.
3. `data-ifvg-figure="confirm"` — **Colour-block Atlas 3-Panel Diagram:** Wick-Only (`99` low / `102` close — Fail) vs. Close-Through (`102` open / `99` close — Pass) vs. Full-Body-Outside (`99.5` open / `98` close — Strict Pass).
4. `data-ifvg-figure="sequence"` — **Interactive 4-Stage Breach-to-Retest Simulator:** Progressive stage selector (`1. Formation` → `2. Qualifying Breach` → `3. Opposite-Side Retest` → `4. Rejection vs. Invalidation`) hiding future candles until revealed.
5. `data-ifvg-figure="context"` — **Colour-block Atlas Flow Diagram:** High-Context Liquidity Sweep + MSS + Killzone Alignment vs. Low-Context Mid-Range Chop.
6. `data-ifvg-figure="scene"` — **Motion Study 02 Three.js 3D Interactive Stage:** 3D candlesticks + translucent saved gap slab + CE line comparing `Bearish IFVG`, `Bullish IFVG`, and `Failed Retest` with Play/Pause, Reset, reduced-motion support, and `staticOnly` SVG fallback.
7. `data-ifvg-figure="calculator"` — **Interactive IFVG Risk, R-Multiple & Invalidation Calculator:** Adjust gap `Low`, `High`, `Breach Close`, `Entry Mode` (`Near Edge`, `CE 50%`, `Rejection Close`), `Protective Stop`, and `Target` to inspect breach status, `R` multiple before costs, and stop-vs-invalidation divergence.
8. `data-ifvg-figure="checklist"` — **3 Failure-Branch Case Panels + 6-Gate Pre-Trade Audit Checklist:** Visual failure audit (No Retest, Failed Stop-Out, Repeated Flip Trap) paired with interactive 6-gate verification meter.
