# Chapter 81 Research Notes — Risk-to-Reward and Expectancy: The Math of a Setup (2026-12-07)

## Metadata & Target Identity
- **Plan Number:** `81` (Canonical `id: 1081`)
- **Slug:** `risk-reward-expectancy`
- **Primary Keyword:** `risk reward ratio`
- **Secondary Keywords:** `trading expectancy formula`, `break even win rate formula`, `R multiple trading math`, `planned vs realized risk reward`, `profit factor and variance`
- **Status Transition:** `in-progress` -> `published`

## Google & YouTube Research Summary
- **Queries:** `"risk reward ratio" expectancy formula win rate trading math guide youtube`.
- **Consulted Benchmarks:** `spreadsheetshub.com`, `funded-profit.com`, `backtrex.com`, `tradingwalk.com`, `analyse-trading.com`, YouTube trading-math tutorials.
- **Competitor Gaps Found:**
  1. Most retail articles treat `1:3 R:R` as an automatic edge without showing the algebraic **break-even win-rate curve** `1 / (1 + R)` or explaining how **spreads, commissions, and slippage** shift break-even upward.
  2. Few compare **planned R:R** against **realized R:R** (what happens when traders manually exit early at `1.2R` while taking full `-1R` stops).
  3. Competitors rarely illustrate **sample-size variance**—showing why even a `+0.25R` expectancy model routinely encounters 6-to-8-trade losing streaks in a 100-trade sample.

## Planned 8 Bespoke Figures (`data-rre-figure`)
1. `hero` — Colour-Block Atlas: The R-Multiple Engine (`1R Risk Unit -> R:R Ratio -> Realized Win/Loss Rate -> Net Expectancy`).
2. `breakeven` — Algebraic Break-Even Win Rate Curve (`1:1 = 50%`, `1:2 = 33.3%`, `1:3 = 25%`, `1:4 = 20%`, plus Friction Cost Shift).
3. `planned-vs-realized` — Planned 1:3 Target vs. Realized 1.4R Execution Drift Diagram.
4. `variance` — Sample-Size Variance & Consecutive Losing Streak Probability Matrix.
5. `scene` — Motion Study 02 Interactive Stage (`Positive Expectancy 1:3 Sample`, `Early-Exit Drift Eroding Edge`, `Low Win-Rate Variance Drawdown`).
6. `sequence` — Interactive 4-Step Setup Expectancy Audit (`Standardize 1R -> Compute Break-Even -> Deduct Friction Costs -> Audit 50+ Trade Sample`).
7. `calculator` — Live R:R, Cost-Adjusted Break-Even & Expectancy Simulator (`Win %`, `Avg Win R`, `Avg Loss R`, `Cost per Trade R`, `1R Dollar Risk`).
8. `checklist` — Three Expectancy Traps + Six Statistical Hygiene Gates.


## Phase 4 — Google Top-6 Benchmark Scorecard (2026-12-07)

### Google Benchmark Snapshot (`"risk reward ratio"`)
- Top competitor domains inspected: `finelo.com`, `cmcmarkets.com`, `ig.com`, `markets.com`, `zitaplus.com`.
- Common top-ranking subtopics: Risk vs. reward definition, `Reward ÷ Risk` formula, common ratios (`1:1`, `1:2`, `1:3`), break-even win rate overview, and the pitfall of setting unrealistic wide take-profit targets.
- How Chapter 81 goes deeper: Adds R-multiple standardization, pre-cost vs. cost-adjusted algebraic break-even curves (`1 ÷ (1 + R)`), full net expectancy + profit-factor calculator (`winRate`, `avgWinR`, `avgLossR`, `costPerTradeR`), planned vs. realized R:R drift table, sample-size variance/losing-streak math, interactive motion study, and full EN/UR parity.

| Dimension | Score | Evidence & Comparison vs. Top-5 URLs |
|---|---:|---|
| 1. Completeness & Subtopic Coverage | 10/10 | Covers R-multiples, algebraic break-even curve, spread/commission drag, net expectancy, profit factor, planned-vs-realized drift, and variance over 50–100+ trades. |
| 2. Depth & Edge Cases | 9.5/10 | Quantifies how early manual exits (`2.5R -> 1.4R` realized) and slippage flip a positive paper setup into negative net expectancy. |
| 3. Actionability & Examples | 10/10 | Interactive Expectancy & Cost Drag Simulator, side-by-side payoff ratio table, and 6-gate statistical hygiene checklist. |
| 4. Visual Clarity & Interactive Utility | 10/10 | 8 bespoke `data-rre-figure` components including live break-even SVG curve, sample-variance illustration, and step-by-step Play/Pause motion study. |
| 5. Readability & Typography | 9.5/10 | Lora 30px/28px headings, Source Sans 3 body at 16px, tabular-nums monospace math readouts, and proper RTL Urdu figure styling. |
| 6. Structure & Scannability | 10/10 | Extract card, TOC anchor links, 7 scannable H2 sections, structured comparison tables, 6 FAQs, and interactive quiz. |
| 7. E-E-A-T, Neutrality & Compliance | 10/10 | Single `.ymyl-disclaimer`; break-even identities explicitly cost-qualified and marked algebraic/hypothetical (`verify-emitted-claims.ts` passed cleanly). |
| 8. Bilingual Parity & Urdu Localization | 10/10 | Full Urdu parity across prose, tables, interactive widgets, SVG charts, and EN/UR OG social PNGs. |
