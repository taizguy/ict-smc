# Chapter 52 Research Notes — Daily Bias: Building a Directional Plan

- **Chapter ID:** 1052 (`position: 52`, Part VI — Narrative and Bias)
- **Canonical Slug:** `/learn/daily-bias/`
- **Primary Keyword:** `daily bias trading`
- **Secondary Coverage:** `ICT daily bias`, `how to find daily bias`, `PDH PDL sweep`, `draw on liquidity daily bias`, `daily bias invalidation`
- **Research Date:** 1 December 2026
- **Status:** Pre-authoring synthesis (new flagship chapter replacing in-progress placeholder; status promoted to `published`)

---

## 1. Search Queries & Consulted References

1. `"daily bias trading" ICT smart money concepts guide youtube`
2. `daily bias trading ICT previous day high low weekly profile draw on liquidity invalidation`
3. YouTube & curriculum coverage: ICT Daily Bias concepts, Arjo / TTrades daily bias flowcharts, PDH/PDL acceptance vs. rejection, Weekly Profile alignment.

*(Note: Consulted summaries document common educational workflows and learner questions; they do not guarantee trading outcomes or keyword rankings.)*

---

## 2. Beginner-to-Advanced Topic Map

1. **Total Beginner (What Daily Bias Actually Is—and Isn't):**
   - Plain-English answer: Daily bias is a conditional directional hypothesis (*which liquidity reference or imbalance appears more likely to be reached next*), **not** a prediction that every candle will close one color or a standalone buy/sell button.
   - Separating **Bias** (daily directional hypothesis), **Narrative** (how sessions are expected to reach that target), and **Trigger** (an objective intraday entry condition).
2. **Intermediate Practitioner (The 4-Pillar Daily Bias Framework):**
   - **Pillar 1 — Previous Day High/Low (PDH / PDL) & Previous Week High/Low (PWH / PWL):** Sweep & rejection back inside vs. displacement & body-close acceptance outside.
   - **Pillar 2 — Next-Candle / Daily Candle Close Anatomy:** Evaluating whether a candle swept a prior extreme and closed with displacement, vs. inside bars and indecisive wicks (when bias should stay **Neutral / Stand Aside**).
   - **Pillar 3 — Draw on Liquidity (DOL) & Unmitigated PD Arrays:** Mapping the nearest clean Buy-Side (BSL) / Sell-Side (SSL) pool or Daily FVG/OB magnet, and comparing IRL-to-ERL vs. ERL-to-IRL delivery.
   - **Pillar 4 — Weekly Profile & Session Timing Context:** How Monday–Wednesday Judas swings vs. Thursday–Friday continuations frame a single day's directional expectation.
3. **Advanced Practitioner (Invalidation, Flip Rules & Neutral Regimes):**
   - Pre-committing to an exact **Daily Bias Invalidation Level** before London or NY Open (distinguishing an early Judas manipulation leg from true thesis failure).
   - Worked synthetic EUR/USD (`1.0840–1.0920`) and NQ examples showing Bullish Continuation, Reversal after Sweep, and Neutral/Consolidation (stand-aside) days.
   - Multi-asset nuances (FX 17:00 ET daily rollovers vs. CME 18:00 ET session rolls vs. Cash Equity 09:30–16:00 ET RTH daily bars) and avoiding confirmation bias / forced daily trades.

---

## 3. Competitor Gaps & LearnSMC Editorial Edge

- Many retail tutorials treat Daily Bias as binary ("every day must be bullish or bearish") and omit a **Neutral / No-Clear-Bias** category, pushing beginners into choppy inside-day losses.
- Competitors rarely specify **exact invalidation criteria** or explain why a spot FX broker's daily candle close (`17:00 ET` vs. `UTC+2/+3`) changes PDH/PDL and candle-close readings.
- LearnSMC delivers a complete beginner-to-advanced guide paired with an interactive **Daily Bias & Invalidation Matrix Calculator** (`dailyBiasMath.ts`), **7 bespoke 2D/interactive figures**, and **1 Three.js 3D Daily Candle Expansion & Sweep Scene** (`data-db-figure`).

---

## 4. Planned Figures (`data-db-figure`)

1. `hero` — Colour-block Atlas 4-Pillar Daily Bias Architecture (HTF Structure -> PDH/PDL Interaction -> Draw on Liquidity -> Defined Invalidation).
2. `pdh-pdl` — PDH/PDL Sweep vs. Body-Close Acceptance Comparison (Reversal vs. Continuation vs. Choppy Inside Day).
3. `dol-matrix` — Weekly Profile & IRL/ERL Draw on Liquidity Map across Monday–Friday.
4. `invalidation` — Conditional Bias Invalidation & Judas-Leg Separation Diagram (Synthetic EUR/USD `1.0840` PDL sweep vs. `1.0825` invalidation).
5. `scene` — Motion Study 02 Three.js 3D Daily OHLC Candle & Intraday Path Scene (`Bullish Sweep & Expand`, `Bearish Acceptance`, `Neutral Inside Chop`).
6. `sequence` — Interactive 4-Stage Daily Bias Workflow Simulator (Pre-Session Levels -> Early Raid -> Killzone Confirmation -> DOL Target / Invalidation).
7. `calculator` — Interactive Daily Bias Scorer & Invalidation Planner (PDH/PDL state, HTF trend, nearest DOL, weekly day -> bias grade, key invalidation, stand-aside warning).
8. `checklist` — Pre-Session Daily Bias Verification & Stand-Aside Checklist (6 gates).
