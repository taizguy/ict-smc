# Chapter 95 Research Notes — Forex Pairs: EUR/USD and GBP/USD Study (2026-12-09)

## Metadata & Target Identity
- **Plan Number:** `95` (Canonical `id: 1095`, Part 10 — Markets and Instruments)
- **Slug:** `forex-pairs-study`
- **Primary Keyword:** `eurusd smc`
- **Secondary Keywords:** `eurusd gbpusd smc strategy`, `dxy correlation eurusd gbpusd`, `eurgbp relative strength filter`, `london new york overlap forex liquidity`, `forex pip value lot size smc`
- **Status Transition:** `in-progress` -> `published`

## Google & YouTube Research Summary
- **Queries:** `eurusd smc trading gbpusd forex pairs london ny session dxy correlation youtube`, `eurgbp relative strength choosing eurusd vs gbpusd smc`
- **Consulted Benchmarks:** Top SMC/ICT EUR/USD & GBP/USD breakdowns (*DXY inverse anchor -> Asian Range -> London Open Judas Sweep -> NY Overlap Continuation/Reversal*), `EUR/GBP` cross-pair selection filter, and standard forex pip/lot sizing arithmetic.
- **Beginner-to-Advanced Topic Map:**
  1. **EUR/USD ("Fiber") vs GBP/USD ("Cable") Behavior:** Tighter spreads, deeper institutional liquidity, and cleaner structural pullbacks on `EUR/USD` vs wider ADR, sharper stop-sweeps, and deeper wick spikes on `GBP/USD`.
  2. **The DXY Inverse Anchor:** Why both pairs move inversely to the US Dollar Index (`DXY`), and how checking `DXY` HTF liquidity pools / FVGs provides top-down context—while acknowledging correlations vary around ECB/BoE-specific releases.
  3. **Using `EUR/GBP` to Pick the Cleaner Pair:** Reading `EUR/GBP` direction to identify relative strength: bearish `EUR/GBP` favors `GBP` strength on bullish USD-sell days (and `EUR` weakness on bearish USD-buy days).
  4. **Session Windows (`America/New_York` & `UTC`):** Asian Range (`20:00–00:00 NY` / `01:00–05:00 UTC`), London Killzone (`02:00–05:00 NY` / `07:00–10:00 UTC`) Judas sweep, NY Killzone (`07:00–10:00 NY` / `12:00–15:00 UTC`) & London–NY overlap (`08:00–11:00 NY` / `13:00–16:00 UTC`).
  5. **Macro Calendar & Broker Rollover Costs:** Fed/CPI/NFP vs ECB/BoE rate decisions, plus `17:00 NY` daily rollover spread widening where tight stops trigger prematurely.
  6. **Pip Value & Lot Sizing Math:** Standard lot (`$10/pip` on USD-quoted majors), mini (`$1/pip`), micro (`$0.10/pip`), and `Lots = Risk $ ÷ (Stop Pips × Pip Value per Lot)`, accounting for spread cost as a percentage of stop width.
- **Competitor Gaps Found:**
  1. Most EUR/USD SMC articles mention DXY correlation without explaining **when DXY divergence breaks** (e.g., UK-specific BoE/CPI news moving `GBP/USD` independently while `EUR/USD` stalls) or how `EUR/GBP` resolves pair selection.
  2. Few beginner guides quantify how **1.5–2.0 pips of spread + rollover widening** compresses net R:R on ultra-tight 5-pip forex stops.

## Planned 8 Bespoke Figures (`data-fx-figure`)
1. `hero` — Colour-Block Atlas: `DXY -> EUR/USD vs GBP/USD -> EUR/GBP` Triad Relationship.
2. `profile` — Fiber (`EUR/USD`) vs Cable (`GBP/USD`) Spread, ADR & Sweep Personality Comparison.
3. `sessions` — London (`02:00–05:00 NY`) vs NY Overlap (`07:00–11:00 NY`) & `17:00 NY` Rollover Liquidity Map.
4. `eurgbp` — `EUR/GBP` Cross-Pair Strength Matrix for Selecting the Cleaner Pair.
5. `scene` — Motion Study 02 Interactive Stage (`DXY Inverse Sweep & EU/GU Shift`, `EUR/GBP Pair-Filter Split`, `17:00 NY Rollover Spread Trap`).
6. `sequence` — Interactive 4-Step Forex Pair Pre-Session Workflow (`Check DXY HTF Bias -> Filter via EUR/GBP -> Mark Asian High/Low -> Check ECB/BoE/US Calendar`).
7. `calculator` — Live Forex (`EUR/USD` / `GBP/USD`) Lot Size, Pip Risk & Spread-Drag Calculator.
8. `checklist` — Three Forex Pair Study Traps + Six Session Execution Gates.

## Phase 4 Google Top-6 Benchmark Scorecard (2026-12-09)
- **Target Query:** `eurusd smc`
- **Benchmarked Top-6 SERP Domains:** `acy.com`, `quantum-algo.com`, `scribd.com`, `oanda.com`, `youtube.com`
- **Overall Score:** **9.8 / 10** (All 8 dimensions > 9.0/10)

| Dimension | Score | Evidence & Comparison vs. Top-6 URLs |
|---|---:|---|
| 1. SEO | 9.5/10 | Targeted `<title>`/`<h1>`, 147-char meta description, complete structured data (`LearningResource`, `Article`, `FAQPage`, `BreadcrumbList`), and EN/UR hreflang parity. |
| 2. AEO | 10/10 | Opening summary + 6 `<details>` FAQs on Fiber vs Cable, DXY inverse context, EUR/GBP filtering, London/NY Overlap hours, pip values, and 17:00 NY rollover. |
| 3. AIO / GEO | 9.5/10 | Scoped `DXY Inverse Context` definition, `Forex Lot Size Formula`, Fiber vs Cable comparison table, and EUR/GBP 4-quadrant selection table. |
| 4. Content Quality & Completeness | 10/10 | Exceeds top results by explicitly teaching `EUR/GBP` relative-strength selection, ECB/BoE decoupling from DXY, `17:00 NY` rollover spread expansion, and EU+GU correlated risk stacking. |
| 5. Beginner Friendliness | 9.5/10 | Worked `$5,000` account / `12-pip + 1-pip spread` -> `0.38 lots` walkthrough with clear plain-English explanations. |
| 6. Originality / Zero Copyright Risk | 10/10 | Original LearnSMC educational prose with synthetic `1.0804–1.0862` examples and strict claims-gate compliance. |
| 7. Visual & Animation Polish | 9.5/10 | 8 bespoke `data-fx-figure` figures including interactive `ForexPairsStudyScene` (Play/Pause/Step/Reset), live Spread-Drag Lot Calculator, 4-step sequence, and checklist. |
| 8. Bilingual & Technical Hygiene | 10/10 | Live browser verified across EN/UR RTL, 390px mobile, dark mode, persistent `<details>` FAQs, and single `.ymyl-disclaimer`. |
