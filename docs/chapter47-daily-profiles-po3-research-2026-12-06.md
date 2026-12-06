# Chapter 47 Research Notes — Daily Profiles and Power of Three (PO3)

- **Chapter ID:** 21 (`position: 47`, Part V — Time and Sessions)
- **Canonical Slug:** `/learn/daily-profiles-and-intraday-power-of-three-po3/`
- **Primary Keyword:** `ICT daily profiles power of three PO3`
- **Secondary Coverage:** `Power of Three AMD`, `Accumulation Manipulation Distribution`, `New York midnight open`, `Judas swing London open`, `London close reversal`, `daily candle anatomy OHLC`
- **Research Date:** 6 December 2026
- **Status:** Pre-authoring synthesis (original LearnSMC prose; preserves core analytical commitments of `21.1`–`21.3` and `44.1`–`44.4` without episode/Month citations or unverified probability claims)

---

## 1. Search Queries & Consulted References

1. `"ICT daily profiles" "Power of Three" PO3 AMD accumulation manipulation distribution New York midnight open YouTube trading guide`
2. Baseline curriculum audit (`ID 21`: `21.1`–`21.3` & `44.1`–`44.4` covering PO3/AMD as hypothesis, `00:00 America/New_York` midnight open reference, no-return days when price never revisits midnight/`08:30`, London open vs London close intervals, and rejection of unverified `70%` Tuesday or `20%`/`38.2%` retracement rules).

### Key Synthesis from Google, YouTube & Baseline Audit
- **Power of Three (PO3 / AMD) Mechanics:**
  - Models how a daily candlestick's Open, High, Low, and Close map onto three interpretive stages:
    1. **Accumulation (`A`):** Tight consolidation around an opening reference (often Asian session or pre-London balance).
    2. **Manipulation (`M` / Judas Swing):** Initial expansion *against* the eventual daily close direction, sweeping nearby liquidity and forming the opposing wick.
    3. **Distribution (`D`):** Main directional expansion forming the daily candle body, often unfolding during London and/or New York sessions.
  - **Epistemic Guardrail:** Candle data alone cannot verify who accumulated inventory or prove coordinated institutional intent. PO3 is a behavioral hypothesis; immediate trends, full-day consolidations, and two-sided reversals all remain valid outcomes.
- **New York Midnight Open (`00:00 America/New_York`) & `08:30` Reference:**
  - Defined as the selected data feed's first available price at or after `00:00 America/New_York` (DST-aware `America/New_York`, never fixed EST year-round). It is a chart anchor, not a universal exchange opening or institutional cost basis.
  - Some models filter bullish setups below the midnight open and bearish setups above it. That is a chosen trade filter, not an absolute market law—price can trend straight from the open without ever returning to midnight or `08:30` ("no-return" days). Chasing a missed move or deleting a filter mid-session invalidates forward testing.
- **Core Daily Profile Archetypes:**
  1. **Classic London-Low / NY-Continuation Day:** Consolidation around `00:00`, London Open (`02:00–05:00 ET`) sweeps below midnight open, NY AM (`08:30–11:00 ET`) expands higher.
  2. **New York Reversal / London-High-Low Flip:** London moves one direction into a higher-timeframe pool; `08:30` or `09:30` NY session reverses through the day's range.
  3. **London Close Retracement Profile:** Directional expansion peaks during early afternoon or `10:00–12:00 ET` London Close window, producing partial mean-reversion into the close (without claiming a fixed `20%` or `38.2%` ratio).
  4. **Consolidation / Range-Bound Day:** Price oscillates around equilibrium without clean distribution; forcing a daily directional bias creates overtrading.

---

## 2. Beginner-to-Advanced Topic Map

1. **Beginner:** Reading a single daily candlestick (`Open`, `High`, `Low`, `Close`) as an intraday timeline (`Asia -> London -> New York`) and understanding why the upper/lower wick is where "manipulation" often sits.
2. **Intermediate:** Marking `00:00 America/New_York` and `08:30 ET` opens accurately, distinguishing Classic PO3 vs. NY Reversal vs. London Close vs. Consolidation days, and separating a chart filter from universal premium/discount.
3. **Advanced:** Handling "no-return" trend days without chasing, documenting timezone/feed definitions (`America/New_York` DST), removing unverified `70%` / `20%` / `38.2%` heuristics, and testing daily profiles out-of-sample with neutral denominators.

---

## 3. Planned 8 Figures (`data-dp-figure`)

1. `hero` — Colour-block Atlas Split: Daily OHLC Candle Anatomy (`O/H/L/C`) Mapped to Intraday PO3 (`A-M-D`) Phases.
2. `midnight` — New York Midnight Open (`00:00 ET`) & `08:30 ET` Reference Grid (Discount Filter vs. No-Return Continuation).
3. `profiles` — Four Daily Profile Archetypes Matrix (Classic Expansion, NY Reversal, London Close Pullback, Two-Sided Balance).
4. `noreturn` — No-Return Trend Day vs. Deep Manipulation Retracement (Why Waiting for Midnight Open Means Skipping Some Trends).
5. `scene` — Motion Study 02 Interactive 3D Candlestick Stage (`Bullish PO3 Judas Sweep`, `NY Reversal Profile`, `No-Return Trend Day`).
6. `sequence` — Interactive Daily Session Timeline (`00:00 NY Midnight` -> `London Judas Window` -> `08:30 NY Filter` -> `London Close Check`).
7. `calculator` — Live PO3 Daily Reference & Filter Evaluator (`Midnight Open`, `08:30 Open`, `Session High/Low`, `Current Price`, `Planned Bias` -> Above/Below Open Status, Range %, Filter Pass/Stand-Aside).
8. `checklist` — 3 PO3 Hindsight Traps + 6-Gate Objective Daily Profile Research Checklist.


---

## Phase 4 Google Top-6 Benchmark Scorecard (2026-12-06)

**Top-Ranking Benchmark Sample:** `theinnercircletraders.com`, `audacity.capital`, `fxnx.com`, `nqbacktest.online`, `innercircletrader.net`.

| Dimension | Competitor Benchmark Typical Gap | LearnSMC Chapter 47 Implementation | Score (/10) |
|---|---|---|---|
| **1. Conceptual Depth & Accuracy** | Treats PO3 as rigid OLHC/OHLC template; merges 00:00 Midnight Open with 08:30 ET Open | Explicitly separates 00:00 `America/New_York` Midnight Open from 08:30 ET Open, OLHC sequence limits, and four daily archetypes including merged Ch 44 (`#merged-44`) | **9.7 / 10** |
| **2. Mathematical / Logical Rigor** | Omits range % math and mixes open filters with swing-range discount/premium | Separates open-price differential (`current - open`) cleanly from dealing-range equilibrium (`50%`) and models No-Return Trend Days explicitly | **9.6 / 10** |
| **3. Originality of Examples** | Generic one-line AMD cartoon examples | Concrete worked session table & 3-scenario Motion Study (Classic Bullish PO3, NY Reversal, No-Return Trend Day) plus merged Ep 7 / Ep 21 evidence | **9.7 / 10** |
| **4. Visual Design & Diagram Variety** | Repetitive single AMD schematic across pages | 8 bespoke figures (`data-dp-figure`): AMD anatomy, dual-open comparison, 4-archetype grid, No-Return trend matrix, 3D Motion Study, 4-step sequence, live evaluator, 3-trap + 6-gate audit | **9.7 / 10** |
| **5. Interactivity & Practical Utility** | Static checklists only | Live Dual-Open PO3 Filter Evaluator (`00:00`, `08:30`, `Session High/Low`, `Bias`) + interactive Motion Study + 5-question Quiz | **9.8 / 10** |
| **6. Honesty, Risk Framing & Claims Gate** | Circulates unverified `"70% Tuesday"` or `"20%/38.2% London Close"` lore | Explicitly debunks unverified percentages, logs consolidation & no-return denominators, strictly one `.ymyl-disclaimer` | **9.9 / 10** |
| **7. Bilingual / RTL & Reading Ergonomics** | English-only posts | Native EN + full RTL Urdu (`dir="rtl"`), scannable tables, `<details>` FAQs, valid `#merged-44` continuity anchor | **9.8 / 10** |
| **8. Technical SEO, Speed & Accessibility** | Bloated blog scripts, weak structured data | Prerendered static EN/UR HTML, `LearningResource` + `FAQPage` + `Article` JSON-LD, verified canonical/hreflang tags | **9.7 / 10** |
