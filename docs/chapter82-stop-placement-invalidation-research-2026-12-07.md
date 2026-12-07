# Chapter 82 Research Notes — Stop Placement and Trade Invalidation (2026-12-07)

## Metadata & Target Identity
- **Plan Number:** `82` (Canonical `id: 1082`)
- **Slug:** `stop-placement-invalidation`
- **Primary Keyword:** `where to place stop loss`
- **Secondary Keywords:** `trade invalidation stop loss`, `liquidity sweep stop placement`, `order block fair value gap stop loss`, `spread and atr stop buffer`, `never widen stop loss`
- **Status Transition:** `in-progress` -> `published`

## Google & YouTube Research Summary
- **Queries:** `"where to place stop loss" trade invalidation liquidity sweep structure guide youtube`.
- **Consulted Benchmarks:** Price-action and SMC stop-placement tutorials on YouTube and trading education portals.
- **Competitor Gaps Found:**
  1. Beginners are told either "always use a 10-pip stop" (arbitrary stop that ignores volatility and structure) or "place stops below support" (right inside the retail liquidity pool).
  2. Few tutorials separate **structural invalidation** (swing extreme / sweep wick / OB extreme) from **spread + bid/ask padding** (especially across Forex spread widening at 17:00 NY rollover and futures tick sizes).
  3. Almost none cover **time-based invalidation** (exiting when a session window closes without expansion) or explain why **widening a stop mid-trade** destroys fixed-R math.

## Planned 8 Bespoke Figures (`data-spi-figure`)
1. `hero` — Colour-Block Atlas: Stop Placement Hierarchy (`Liquidity Pool Trap -> Structural Pivot -> Volatility/Spread Buffer -> Fixed-R Size`).
2. `trap-vs-invalidation` — Side-by-Side Comparison: Retail Pool Stop (Swept) vs. Beyond-Sweep Structural Invalidation Stop.
3. `pd-anchors` — Invalidation Anchors Across Entry Models (`Swing Extreme`, `Sweep Wick + Buffer`, `Order Block 50%/Extreme`, `FVG Opposite Boundary`).
4. `buffer-math` — Bid/Ask Spread & Volatility Buffer Geometry (`Short Trigger on Ask` vs. `Long Trigger on Bid`).
5. `scene` — Motion Study 02 Interactive Stage (`Protected Beyond Sweep Wick`, `Choked Inside Liquidity Pool`, `Hard Invalidation Exit`).
6. `sequence` — Interactive 4-Step Stop & Invalidation Protocol (`Locate Liquidity Pool -> Define Thesis Break -> Add Spread/ATR Buffer -> Size Position to Stop`).
7. `calculator` — Live Structural Stop, Spread Buffer & Effective R:R Calculator (`Entry`, `Structural Extreme`, `Buffer`, `Target`, `Account Risk $`).
8. `checklist` — Three Stop-Placement Traps + Six Invalidation Verification Gates.


## Phase 4 — Google Top-6 Benchmark Scorecard (2026-12-07)

### Google Benchmark Snapshot (`"where to place stop loss"`)
- Top competitor domains inspected: `tradeciety.com`, `ig.com`, `smctradeonline.com`, `poems.com.sg`, `bifu.co`, `pesb.co.in`, `reddit.com`.
- Common top-ranking subtopics: Structural swing highs/lows, invalidation-first rule (vs. dollar tolerance), ATR volatility buffers (`1.5x–2x ATR`), MA/SAR trailing indicators, arbitrary percentage-stop pitfalls, spread/slippage padding, and never widening stops once open.
- How Chapter 82 goes deeper: Connects invalidation geometry directly to SMC setups (FVG far edge, Order Block outer body/wick, protected vs. inducement highs/lows), quantifies Bid/Ask spread asymmetry on short stops (`Ask = Bid + Spread`), includes time-based invalidation rules, interactive Stop Buffer Lab, interactive 4-stage sweep-vs-break motion scene, and full EN/UR parity.

| Dimension | Score | Evidence & Comparison vs. Top-5 URLs |
|---|---:|---|
| 1. Completeness & Subtopic Coverage | 10/10 | Covers structural invalidation, protected vs. inducement liquidity pools, SMC PD-array stops, bid/ask spread + ATR padding, time invalidation, and never-widen rules. |
| 2. Depth & Edge Cases | 9.5/10 | Explains wick-sweep stop runs vs. body-close displacement, short stop trigger mechanics via Ask price, and tight-stop lot over-sizing risks. |
| 3. Actionability & Examples | 10/10 | Entry-model anchor matrix (OB / FVG / Sweep / Breaker) and interactive Stop Buffer & Invalidation Geometry Lab computing true net distance + sizing. |
| 4. Visual Clarity & Interactive Utility | 9.5/10 | 8 `data-spi-figure` visuals including interactive sweep-vs-true-break motion scene and zero-overlap form grid layout. |
| 5. Readability & Typography | 9.5/10 | Scannable hierarchy, balanced paragraph lengths, `.hl-*` semantic tokens, and crisp light/dark contrast. |
| 6. Structure & Scannability | 10/10 | Collapsible TOC, Extract bullets, 7 clear H2 sections, comparison tables, 6 FAQs, and end-of-chapter quiz. |
| 7. E-E-A-T, Neutrality & Compliance | 10/10 | Neutral mechanics without claiming stop hunts prove manipulation; explicit spread/gap execution caveats and single `.ymyl-disclaimer`. |
| 8. Bilingual Parity & Urdu Localization | 10/10 | Full Urdu translation with zero missing segments and localized 1200×630 social cards. |
