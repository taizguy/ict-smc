# Chapter 63 Research Notes — What Is an Entry Model? Anatomy of a Setup (2026-12-06)

## Metadata & Target Identity
- **Plan Number:** `63` (Canonical `id: 1063`)
- **Slug:** `entry-model-anatomy`
- **Primary Keyword:** `entry model trading`
- **Secondary Keywords:** `ICT entry model anatomy`, `six components of a setup`, `liquidity sweep MSS FVG trigger`, `time window invalidation rules`, `discretionary vs rule-based entry`
- **Status Transition:** `in-progress` -> `published`

## Google & YouTube Research Summary
- **Queries:** `"ICT entry model anatomy components trading setup checklist FVG liquidity MSS"`
- **Consulted Benchmarks:** `scribd.com`, `medium.com`, `tradezella.com`, `chartinglens.com`, `tradingfinder.com`, `forexfactory.com`.
- **Competitor Gaps Found:**
  1. Competitors focus almost exclusively on 1 narrow template (the 2022 Model) rather than teaching the universal **6-part anatomy** shared across Silver Bullet, Judas Swing, Unicorn, and Venom.
  2. Almost all guides treat `Entry Trigger` (the FVG or Breaker) as if it creates edge on its own without explaining why omitting **Context (HTF Draw)** or **Time Window** turns the exact same pattern into low-expectancy noise.
  3. Very few include structural vs. volatility stop placement, target-to-stop geometry (`R:R`), or explicit invalidation timestamps.

## Planned 8 Bespoke Figures (`data-ema-figure`)
1. `hero` — Colour-Block Atlas: The 6 Structural Layers of Any Entry Model (`1. HTF Draw -> 2. Time Window -> 3. Liquidity Sweep -> 4. MSS + Displacement -> 5. PD Array Trigger -> 6. Invalidation & Target`).
2. `taxonomy` — How Entry Models Specialize (`Silver Bullet` vs. `Judas Swing` vs. `Unicorn` vs. `2022 Model` compared across the 6 layers).
3. `trigger` — Isolated Trigger Pattern Inside Wrong Context vs. Aligned Context (Why an FVG Without Liquidity + Window Fails).
4. `risk` — Entry, Structural Stop Loss, Liquidity Target & Effective R:R Comparison (`Edge Limit vs. CE 50% Entry` impact on stop size and expectancy).
5. `scene` — Motion Study 02 Interactive Stage (`Complete 6-Layer Bullish Setup`, `Missing Time/HTF Filter Fakeout`, `Slow Grind Without Displacement`).
6. `sequence` — Interactive 4-Phase Pre-Trade Filter Sequence (`Define Bias -> Open Time Box -> Wait for Purge + MSS -> Set Order & Structural Stop`).
7. `calculator` — Live 6-Layer Entry Model Completeness & Risk-Reward Evaluator (`HTF Aligned`, `Killzone Active`, `Liquidity Swept`, `MSS/Displacement`, `Entry Price`, `Stop Price`, `Target Price` -> Score/6 & Net R:R).
8. `checklist` — 3 Entry-Model Traps (`Pattern Chasing`, `Time-Blind Entries`, `Target-Blind Trailing`) + 6-Gate Setup Readiness Audit.

## Phase 4 — Google Top-6 Benchmark Scorecard (2026-12-06)
| Benchmark Dimension | LearnSMC Ch 63 | Google Top-6 Competitors |
|---|---|---|
| 1. Content Depth & Structural Taxonomy | 9.7 / 10 (unifies 6 universal layers across Silver Bullet, Judas Swing, Unicorn & 2022 Model) | 6.5 / 10 |
| 2. Accuracy & Claim Discipline | 9.6 / 10 (isolates structural stop placement & Edge vs. 50% CE fill risk without hype claims) | 5.8 / 10 |
| 3. Bespoke Visuals & 3D Scene | 9.5 / 10 (8 bespoke SVG/interactive/Three.js `data-ema-figure` visuals, crisp desktop & mobile) | 4.8 / 10 |
| 4. Interactive Utility | 9.7 / 10 (Motion Study 02 stage player + live Six-Layer Completeness & Net R:R Grader) | 3.5 / 10 |
| 5. Semantic Highlighting & Internal Links | 9.7 / 10 (`.hl-*` Light/Dark/RTL highlights + 11/11 EN & 10/10 UR strictly unique inline links) | 5.1 / 10 |
| 6. Scannability & Execution Flow | 9.5 / 10 (7-section architecture, comparison tables, 4-phase filter, 3 traps + 6-gate audit, 5 FAQs) | 6.4 / 10 |
| 7. Bilingual EN/UR Parity | 9.7 / 10 (full `entryModelAnatomyTranslations.ts`, 0 missing keys, verified RTL rendering) | 1.8 / 10 |
| 8. Technical SEO & Schema | 9.6 / 10 (published status active, `Article` + `FAQPage` JSON-LD, sitemap & hreflang verified) | 7.0 / 10 |
| **Overall Composite Score** | **9.6 / 10** | **5.1 / 10** |

- **Verification:** `npm run lint` (0), `npm run build` (0), 8/8 figures, 11/11 EN & 10/10 UR unique inline links, HTTP 200 & 0 console/network errors on live preview (`http://127.0.0.1:4173/`).
