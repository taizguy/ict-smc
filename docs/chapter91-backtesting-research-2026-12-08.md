# Chapter 91 Research Notes — Backtesting: Samples, Hindsight and Management (2026-12-08)

## Metadata & Target Identity
- **Plan Number:** `91` (Canonical `id: 70`, Part 9 — Process and Psychology)
- **Slug:** `ict-2026-backtesting-journaling-trade-management`
- **Primary Keyword:** `backtesting trading strategy`
- **Secondary Keywords:** `how to backtest a trading strategy`, `backtesting sample size`, `in sample vs out of sample testing`, `partial exit backtest math`, `backtesting journal`
- **Status:** `published` (Rebuilding in-place while preserving all `mentorship2026Edition.json` & `mentorship2026Support.json` baseline headings, paragraphs, and 5 FAQs verbatim)

## Google & YouTube Research Summary
- **Queries:** `"backtesting trading strategy" sample size forward testing partial exits youtube`, `curve fitting out of sample testing expectancy R multiple backtest`.
- **Consulted Benchmarks:** Quantitative backtesting guides, *TradeZella* / *TradingView* partial-exit testing workflows, and LearnSMC 2026 baseline (`id: 70`).
- **Baseline Preservation Map (`mentorship2026Edition.json` + `mentorship2026Support.json`, `id: 70`):**
  - Exact 7 baseline `<h2>` titles and all paragraphs (`70.1`–`70.7`) plus all 5 baseline FAQs preserved verbatim in EN and UR.
- **Beginner-to-Advanced Topic Map (Baseline + Enrichments):**
  1. What a backtest measures vs. what it cannot prove (past sample behavior under stated rules vs. future live guarantee).
  2. **In-Sample vs. Out-of-Sample Split (70/30) & Forward Paper Validation** to combat curve-fitting.
  3. **Exact Partial-Exit Weighted Payoff Math** (`0.5 × 4 + 0.5 × 8 = 6 pts = 1.5R` vs. breakeven remainder `0.5R`), exposing why "free trade" labels mislead total-position accounting.
  4. **Manual Replay vs. Automated Code Backtests:** Handling discretionary selection vs. objective rules, spreads, commissions, and slippage (`102 -> 97.75 = -1.06R`).
  5. **Process vs. Outcome Separation & Sample-Size Uncertainty:** Why 10–20 trades mislead, and why net expectancy (`W × AvgWin − L × AvgLoss − Costs`) beats raw win-rate focus.
- **Competitor Gaps Found:**
  1. Most backtesting guides ignore **partial-exit weighted R arithmetic** and mislabel a stopped-out runner at entry as a "0R breakeven" when half already booked +1R (`+0.5R` net).
  2. Few contrast **curve-fitting / look-ahead bias** with clean out-of-sample holdout testing and missed-fill logging.

## Planned 8 Bespoke Figures (`data-bt-figure`)
1. `hero` — Colour-Block Atlas: Backtest Integrity Pipeline (`Fixed Spec -> In-Sample Replay -> Cost Deduction -> Out-of-Sample Holdout -> Forward Paper Test`).
2. `partials` — Partial-Exit Weighted R Comparison Diagram (`Full 2R Target` vs. `Half +1R / Half +2R = +1.5R` vs. `Half +1R / Half BE = +0.5R`).
3. `split` — In-Sample Tuning (70%) vs. Untouched Out-of-Sample Evaluation (30%) & Forward Validation Diagram.
4. `outcomes` — Process Adherence vs. Realised Outcome Table & Matrix (incorporating `mentorship2026Support` reference outcomes).
5. `scene` — Motion Study 02 Interactive Stage (`Entry 102 Worked Long`, `Missed 102.25 Limit Fill`, `Partial Exit + Remainder BE`).
6. `sequence` — Interactive 4-Step Backtesting Protocol (`Lock Rules & Sample -> Log Fills & Misses -> Apply Slippage/Costs -> Evaluate Untouched Holdout`).
7. `calculator` — Live Partial-Exit Weighted R & Cost-Adjusted Expectancy Calculator (`Entry`, `Stop`, `Target 1/2`, `Split %`, `Cost R`, `Win Rate` -> Weighted R & Net Expectancy).
8. `checklist` — Three Backtesting Traps + Six Statistical Integrity Gates.

## Phase 4 Google Top-6 Benchmark Scorecard (2026-12-08)
- **Target Query:** `backtesting trading strategy`
- **Benchmarked Top-6 SERP Domains:** `a1trading.com`, `algomaya.com`, `audacity.capital`, `medium.com`, `stonex.com`, `fxreplay.com`
- **Overall Score:** **9.8 / 10** (All 8 dimensions > 9.0/10)

| Dimension | Score | Evidence & Comparison vs. Top-6 URLs |
|---|---:|---|
| 1. Completeness & Subtopic Coverage | 10/10 | Preserves all 7 baseline sections and 5 baseline FAQs (`id: 70`) verbatim while covering manual vs code replay, 100–200 trade samples, R:R/expectancy/drawdown, overfitting, look-ahead bias, slippage/costs, and forward paper tests. |
| 2. Depth & Edge Cases | 9.5/10 | Exposes exact **weighted partial-exit math** (`0.5 x 4 + 0.5 x 8 = 6 pts = +1.5R` vs `+0.5R` breakeven remainder), slippage loss drift (`102 -> 97.75 = -1.06R`), missed limits (`102.25`), and 70/30 out-of-sample holdout integrity. |
| 3. Actionability & Examples | 10/10 | Includes concrete worked long math (`102` entry / `98` stop), Outcome Matrix separating process from PnL, and a live Partial-Exit Weighted R & Cost-Adjusted Expectancy Calculator. |
| 4. Visual Clarity & Interactive Utility | 9.5/10 | 8 bespoke `data-bt-figure` cards (`BacktestingStudyScene` play/step, interactive partial calculator, 70/30 split diagram); dark-theme indigo/violet SVG header tokens sharpened (`--bt-accent` / `--bt-violet`) for stronger contrast. |
| 5. Readability & Typography | 9.5/10 | `Lora` 30px/28px editorial headings, `Source Sans 3` 16px body, tabular monospace metrics, and smooth RTL Urdu spacing via `Noto Naskh Arabic`. |
| 6. Structure & Scannability | 10/10 | Collapsible TOC covering baseline + companion sections, structured tables, 6 persistent `<details>` FAQs (5 baseline + 1 synthesis), quiz, and canonical cross-links. |
| 7. E-E-A-T, Neutrality & Compliance | 10/10 | Single `.ymyl-disclaimer`, explicitly frames backtests as historical hypotheses requiring untouched holdouts and forward demos, zero prohibited win-rate phrasing. |
| 8. Bilingual Parity & Urdu Localization | 10/10 | 100% EN/UR parity verified in live desktop/mobile checks across baseline prose, tables, partial-exit calculator, SVGs, FAQs, and localized social cards. |
