# Chapter 80 Research Notes — Risk Management: Risk per Trade, Size and Drawdown (2026-12-07)

## Metadata & Target Identity
- **Plan Number:** `80` (Canonical `id: 1080`)
- **Slug:** `risk-management-basics`
- **Primary Keyword:** `trading risk management`
- **Secondary Keywords:** `risk per trade 1 percent rule`, `position sizing formula forex futures stocks`, `drawdown recovery math`, `daily drawdown limit`, `risk of ruin trading`
- **Status Transition:** `in-progress` -> `published`

## Google & YouTube Research Summary
- **Queries:** `"trading risk management" risk per trade position sizing drawdown guide youtube`, position sizing & drawdown recovery math tutorials.
- **Consulted Benchmarks:** `theforextradingcoach.com`, YouTube risk management breakdowns (Rayner Teo, Humbled Trader, Desire To Trade).
- **Competitor Gaps Found:**
  1. Many beginner guides quote the "1% rule" without showing the exact unit-conversion math across Forex lots, Futures micro/mini contracts, Stocks, and Crypto fractional sizing.
  2. Few guides contrast **fractional risk** (percentage of remaining equity) vs. **fixed-dollar risk** during a losing streak, or show why a 50% drawdown requires +100% recovery (+900% after 90% loss).
  3. Almost none quantify **correlated portfolio exposure** (opening three USD-short trades at 1% each = 3% hidden single-theme exposure) or explain slippage/gap exceedance beyond the planned stop.

## Planned 8 Bespoke Figures (`data-rm-figure`)
1. `hero` — Colour-Block Atlas: Capital Preservation Funnel (`Account Equity -> Risk Budget % -> Stop Distance -> Position Size`).
2. `asymmetry` — Drawdown Recovery Asymmetry Chart (`10% -> +11.1%`, `25% -> +33.3%`, `50% -> +100%`, `75% -> +300%`, `90% -> +900%`).
3. `correlation` — Single-Theme Correlation Stack vs. True 1% Risk Isolation Diagram.
4. `breakers` — Three-Tier Drawdown Circuit Breaker Ladder (`Daily Cap -> Weekly Throttle -> Equity Drawdown Halt`).
5. `scene` — Motion Study 02 Interactive Stage (`Fixed 1% Fractional Sizing`, `Over-Leveraged 5% Streak`, `Drawdown Step-Down Recovery`).
6. `sequence` — Interactive 4-Step Pre-Order Risk Sizing Protocol (`Define Equity -> Set Risk % -> Measure Structural Stop -> Divide & Round Down`).
7. `calculator` — Live Cross-Asset Position Size & Drawdown Recovery Calculator (`Balance`, `Risk %`, `Stop Distance`, `Asset Class` -> Exact Lots/Contracts/Shares + Streak Impact).
8. `checklist` — Three Risk Management Traps + Six Pre-Execution Capital Gates.


## Phase 4 — Google Top-6 Benchmark Scorecard (2026-12-07)

### Google Benchmark Snapshot (`"trading risk management"`)
- Top competitor domains inspected: `evest.com`, `pepperstone.com`, `bookmap.com`, `binance.com`, `vantagemarkets.com` (plus Phase 1 SMC/risk references `theforextradingcoach.com`, `spreadsheetshub.com`).
- Common top-ranking subtopics: 1% capital preservation rule, stop-loss & take-profit orders, minimum 1:2 R:R screening, lot/contract position sizing formula, leverage vs. margin control, and daily loss caps to prevent revenge trading.
- How Chapter 80 goes deeper: Replaces static bullet advice with exact multi-asset sizing math (`(Account × Risk%) ÷ (Stop × PointValue)`), a drawdown recovery asymmetry curve + simulator, portfolio correlation heat caps, leverage-vs-risk separation, an interactive 6-stage loss-streak vs. flat-1R motion scene, and full EN/UR parity.

| Dimension | Score | Evidence & Comparison vs. Top-5 URLs |
|---|---:|---|
| 1. Completeness & Subtopic Coverage | 10/10 | Covers 1% rule, multi-asset sizing formula, drawdown asymmetry, correlated risk stacking, slippage buffers, leverage limits, daily/weekly circuit breakers, and pre-trade gates. |
| 2. Depth & Edge Cases | 9.5/10 | Quantifies recovery asymmetry (`50% -> +100%`), hidden USD correlation multipliers, stop-slippage widening on CPI/NFP, and step-down sizing thresholds. |
| 3. Actionability & Examples | 10/10 | Worked FX/Futures/Gold sizing table, concrete circuit-breaker escalation rules, and interactive position-size & drawdown simulator. |
| 4. Visual Clarity & Interactive Utility | 9.5/10 | 8 bespoke `data-rm-figure` visuals including interactive Play/Pause/Step motion scene and live calculator; grid inputs fixed to zero overlap across EN/UR. |
| 5. Readability & Typography | 9.5/10 | Lora 30px/28px headings, Source Sans 3 body at 16px, semantic `.hl-*` callouts, and Urdu Nastaliq/Naskh line-height overrides. |
| 6. Structure & Scannability | 10/10 | Collapsible TOC, Extract summary cards, 7 progressive H2 sections, summary tables, 6 FAQs, quiz, and deduplicated contextual links. |
| 7. E-E-A-T, Neutrality & Compliance | 10/10 | Single `.ymyl-disclaimer`, zero win-rate/guarantee promises, 0 emitted claim warnings (`verify-emitted-claims.ts`). |
| 8. Bilingual Parity & Urdu Localization | 10/10 | 100% EN/UR parity across body, tables, FAQs, quiz, SVGs, calculator labels, and localized 1200×630 social cards. |
