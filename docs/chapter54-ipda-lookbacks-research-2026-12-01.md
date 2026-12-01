# Chapter 54 Research Notes — IPDA Lookbacks: 20, 40 and 60 Days

- **Chapter ID:** 41 (`position: 54`, Part VI — Narrative and Bias)
- **Canonical Slug:** `/learn/core-content-month-5-quarterly-shifts-and-position-trading/`
- **Primary Keyword:** `ipda data ranges 20 40 60`
- **Secondary Coverage:** `ICT IPDA 20 40 60 days`, `quarterly market shifts`, `cast forward open float`, `ICT Month 5 position trading`
- **Research Date:** 1 December 2026
- **Status:** Pre-authoring synthesis (original LearnSMC prose; baseline 41.1–41.4 and absorbed 28.2 paragraphs preserved verbatim)

---

## 1. Search Queries & Consulted References

1. `"ipda data ranges" 20 40 60 days ICT trading lookback youtube`
2. `ict ipda data ranges 20 40 60 trading days quarterly shifts cast forward open float`
3. Core Content Month 5 & Month 7 cross-reference (`41.1–41.4` plus `28.2` 20-Day IPDA Data Range Framework absorbed from ID 28).

*(Note: Consulted summaries document the Core Content Month 5 framework and learner questions; they do not prove algorithmic control or guarantee 90–120 day outcomes.)*

---

## 2. Beginner-to-Advanced Topic Map

1. **Total Beginner (What 20, 40, and 60 Trading Days Mean):**
   - Plain-English explanation: `20` trading days ≈ 1 month, `40` trading days ≈ 2 months, `60` trading days ≈ 1 quarter (3 months). Why trading days (completed sessions) differ from calendar days.
   - Preserving `28.2` verbatim ("The 20-Day IPDA Data Range Framework"): stating the anchor, trading calendar, excluding the incomplete current day, and treating the 50% midpoint as a descriptive partition rather than an automatic buy trigger.
2. **Intermediate Practitioner (Nested Windows, Look Back & Cast Forward, Open Float):**
   - **Quarterly Shifts (`41.1` verbatim):** Why delivery shifts do not always fall neatly on March, June, September, or December calendar quarters, and why continuation/delayed/failed examples must be logged alongside reversals.
   - **Rolling Lookback Precision (`41.2` verbatim):** Recording highest high, lowest low, and 50% Equilibrium for 20-, 40-, and 60-day windows from a stated anchor (such as the first trading day of a newly closed month), without picking the best-looking window in hindsight.
   - **Open Float & Cast Forward (`41.3` verbatim):** Distinguishing measurable historical highs/lows from inferred pending stop clusters ("open float"), and identifying what order-book data would be needed to test stronger claims.
3. **Advanced Practitioner (Capital Allocation, Position Sizing & Multi-Market Nuances):**
   - **Allocation & Denominator Math (`41.4` verbatim):** Distinguishing a percentage risked on an *allocated sleeve* vs. the *whole account*, calculating cash loss across correlated positions, contract increments, overnight gaps, financing/swap costs, and why a stop order never guarantees the exact fill price.
   - Worked synthetic numerical example across a 60-day window (`High 1.1120`, `Low 1.0720`, `EQ 1.0920`) comparing 20-, 40-, and 60-day range nesting, plus Equities/Futures/FX calendar differences (holidays, half-days, 5-day vs. 6-bar Sunday broker feeds).

---

## 3. Competitor Gaps & LearnSMC Editorial Edge

- Many retail IPDA summaries claim "markets reverse every 90–120 days for 500–1,000 pips" or treat "Open Float" as a live visibility map of hidden stop orders.
- Almost no tutorials explain the Month 5 **allocation-denominator trap** (risking 2% of an allocated 25% sleeve = 0.5% of total account, or vice versa) or how Sunday-candle FX feeds distort a 20/40/60-bar count.
- LearnSMC preserves every `41.1–41.4` and `28.2` paragraph verbatim while providing an interactive **IPDA 20/40/60 Lookback & Allocation Risk Calculator** (`ipdaLookbacksMath.ts`), **7 bespoke 2D/interactive figures**, and **1 Three.js 3D Nested Lookback Horizon Scene** (`data-ipda-figure`).

---

## 4. Planned Figures (`data-ipda-figure`)

1. `hero` — Colour-block Atlas Nested 20 / 40 / 60 Trading-Day Window & Equilibrium Ladder.
2. `quarterly-shift` — Calendar Quarters vs. Rolling Observation Shifts (including delayed and failed shift branches).
3. `cast-forward` — Anchor Date Look-Back (20/40/60 bars left) & Cast-Forward (20/40/60 bars right) Open-Float Horizon Map.
4. `allocation` — Whole-Account vs. Allocated-Sleeve Risk & Slippage Arithmetic Diagram.
5. `scene` — Motion Study 02 Three.js 3D Nested 20/40/60 Range Horizons (`20D Focus`, `40D Mid-Cycle`, `60D Quarter`).
6. `sequence` — Interactive 4-Stage IPDA Anchor-to-Cast-Forward Simulator (Anchor Selection -> 20/40/60 Extremes -> Premium/Discount Partition -> Outcome/Invalidation Log).
7. `calculator` — Interactive IPDA 20/40/60 Range & Sleeve-Risk Calculator (20/40/60 highs/lows, current price, account equity, sleeve %, risk % -> EQ, Premium/Discount %, cash risk, true account %).
8. `checklist` — IPDA Lookback & Position-Risk Verification Checklist (6 gates).
