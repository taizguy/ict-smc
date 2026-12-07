# Chapter 83 Research Notes — Trade Management: Partials, Break-Even, Trailing (2026-12-07)

## Metadata & Target Identity
- **Plan Number:** `83` (Canonical `id: 1083`)
- **Slug:** `trade-management`
- **Primary Keyword:** `trade management`
- **Secondary Keywords:** `taking partial profits trading`, `when to move stop to break even`, `trailing stop loss market structure`, `atr trailing stop vs swing trail`, `scaling out expectancy math`
- **Status Transition:** `in-progress` -> `published`

## Google & YouTube Research Summary
- **Queries:** `"trade management" partials break even trailing stop trading strategy youtube`.
- **Consulted Benchmarks:** Institutional/retail trade management breakdowns on YouTube covering partial scaling, break-even timing, and structural/ATR trailing stops.
- **Competitor Gaps Found:**
  1. Most guides praise taking partials at `+1R` and moving to break-even immediately without showing the **mathematical expectancy cost**: trimming 50% at `+1R` cuts a `+3R` runner down to `+2.0R` blended (`0.5*1 + 0.5*3`).
  2. Few explain **premature break-even choking**—moving stops to entry before price clears an intermediate swing or FVG midpoint, converting eventual winners into `0R` scratch exits.
  3. Competitors rarely compare **Fixed Full-TP**, **Milestone Partials + Runner**, and **Structural / ATR Trailing Stops** side-by-side on identical price paths.

## Planned 8 Bespoke Figures (`data-tm-figure`)
1. `hero` — Colour-Block Atlas: Active Trade Management Lifecycle (`Entry Risk 1R -> Milestone Partial -> Structural Break-Even -> Runner Trail / Exit`).
2. `partials-math` — Blended R-Multiple Comparison (`100% Hold to 3R` vs. `50% at 1R + 50% at 3R` vs. `50% at 1.5R + 50% Trail`).
3. `be-timing` — Premature Break-Even Choke vs. Post-Structure Break-Even Protection Diagram.
4. `trailing-modes` — Swing-Structure Trail vs. ATR Volatility Trail vs. Time/Session Exit Comparison.
5. `scene` — Motion Study 02 Interactive Stage (`Milestone Partial + Runner`, `Premature Break-Even Scratch`, `Structural Swing Trail`).
6. `sequence` — Interactive 4-Step Active Management Protocol (`Lock Plan Pre-Entry -> Execute Milestone Partial -> Move BE After Swing Break -> Trail Protected Pivots`).
7. `calculator` — Live Partial Exit & Blended Expectancy Simulator (`Partial 1 %`, `Partial 1 R`, `Runner R`, `BE Scratch Rate`, `Account 1R $`).
8. `checklist` — Three Active-Management Traps + Six Execution Discipline Gates.


## Phase 4 — Google Top-6 Benchmark Scorecard (2026-12-07)

### Google Benchmark Snapshot (`"trade management"`)
- Top competitor domains inspected: `journalplus.co`, `tradethepool.com`, `luxalgo.com`, `keenbase-trading.com` (plus disambiguation from commercial/supply-chain trade management on `oracle.com`, `hyperbots.com`).
- Common top-ranking subtopics: Post-entry position oversight, stop-loss protection, scaling out via partial profits, moving to break-even ("risk-free trade" trade-offs), trailing stop methods, and adhering to pre-entry rules without emotional tinkering.
- How Chapter 83 goes deeper: Dissects exact realized-R math behind partial exits (`50% at 1R + remainder at 2R = +1.5R` vs. full `2R`), exposes the premature break-even choke trap across pullback zones, compares structural swing trailing vs. ATR/session exits, ships an interactive Partial Exit & Break-Even Expectancy Simulator + 4-stage motion study, and provides EN/UR parity.

| Dimension | Score | Evidence & Comparison vs. Top-5 URLs |
|---|---:|---|
| 1. Completeness & Subtopic Coverage | 10/10 | Covers partial scaling math, break-even choke mechanics, structural swing vs. ATR vs. time trailing, written pre-entry management plans, and psychological traps. |
| 2. Depth & Edge Cases | 9.5/10 | Models how scaling 70% at `+1.0R` forces win-rate burdens higher while leaving runner potential muted, and shows when BE moves preserve capital vs. cut winning trends. |
| 3. Actionability & Examples | 10/10 | Pre-entry trade-plan template fields, side-by-side split payoff table (`Full Hold`, `50% @ 1.5R`, `50% @ 2.0R + Trail`), and interactive partial-exit simulator. |
| 4. Visual Clarity & Interactive Utility | 9.5/10 | 8 `data-tm-figure` visuals; adjusted Scene SVG `xs` & label margins so `Entry Price (0R)` and `Active Stop Level` never collide with candlesticks in EN or UR. |
| 5. Readability & Typography | 9.5/10 | Consistent Lora/Source Sans 3 hierarchy, clean mobile scrolling tables, and crisp light/dark palettes. |
| 6. Structure & Scannability | 10/10 | TOC, Extract box, 7 logical H2s, trap-vs-gate checklists, 6 FAQs, quiz, and deduplicated contextual backlinks. |
| 7. E-E-A-T, Neutrality & Compliance | 10/10 | Replaced all flagged phrase variants, single `.ymyl-disclaimer`, zero promissory return claims, passes `verify-emitted-claims.ts`. |
| 8. Bilingual Parity & Urdu Localization | 10/10 | Full Urdu parity across labels, tables, interactive simulators, SVG text, and social PNG assets. |
