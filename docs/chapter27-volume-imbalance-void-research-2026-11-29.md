# Chapter 27 Research Brief — Volume Imbalances, Gaps and Liquidity Voids

- **Date:** 29 November 2026
- **Chapter ID:** `1027` (`position: 27`, Part IV)
- **Canonical Slug:** `/learn/volume-imbalance-liquidity-void/`
- **Primary Keyword:** `volume imbalance`
- **Secondary & Long-Tail Keywords:** `liquidity void`, `volume imbalance vs fair value gap`, `volume imbalance trading`, `opening gap trading`, `NWOG`, `NDOG`, `new week opening gap`, `new day opening gap`, `suspension block`, `true gap vs volume imbalance`, `gaps always fill myth`

---

## 1. Search Intent & Audience Map (Beginner → Advanced)

- **Primary Intent:** Informational / educational search intent from price-action, SMC/ICT, and futures/FX learners asking what a **volume imbalance** is on a candlestick chart, how it differs structurally from a **Fair Value Gap (FVG)**, **Liquidity Void**, and **True Opening Gap**, and how session opens (NWOG/NDOG) and **Suspension Blocks** work without confusing chart geometry for exchange order-book proof.
- **Beginner Needs:** Plain-English explanation of why the name "volume imbalance" is a chart-pattern label (body-to-body gap with overlapping wicks) rather than a volume-profile histogram; how to spot it in two candles; why beginners often miss it when scanning only wick gaps.
- **Intermediate Needs:** Exact OHLC inequalities separating Volume Imbalance (2 candles), Fair Value Gap (3 candles), Liquidity Void (multi-candle expansion leg), and True Opening Gap (0 overlap); NWOG/NDOG session settlement timestamps; CME Globex RTH vs. ETH chart behavior vs. OTC Spot FX weekend gaps.
- **Advanced Needs:** Suspension Blocks (a single candle framed by consecutive Lower and Upper Volume Imbalances), 50% Consequent Encroachment (CE) calibration, feed/broker spread illusions (synthetic midnight opens, continuous futures back-adjustment vs. front-month delivery), invalidation via body close vs. wick pierce, and debunking the "gaps always fill" myth.

---

## 2. Queries & Consulted Sources (Google + YouTube Synthesis)

### Queries Executed (29 November 2026)
1. `"volume imbalance" ICT trading meaning fair value gap difference`
2. `"liquidity void" vs "volume imbalance" vs "opening gap" ICT SMC`
3. `"volume imbalance" trading YouTube ICT NWOG NDOG suspension block`
4. `CME Globex equity index futures opening gap trading hours settlement RTH ETH`
5. `"volume imbalance" trading meaning spot forex vs futures opening gap myths "gaps always fill"`
6. `"volume imbalance" site:youtube.com OR "liquidity void" trading ICT`

### Consulted Public & Educational References
- **CME Group — Equity Index Futures Trading Hours & Daily Settlement:** RTH (`08:30–15:00 CT` / `09:30–16:00 ET`), ETH Globex Sunday open (`17:00 CT` / `18:00 ET`) to Friday close (`16:00 CT` / `17:00 ET`), daily maintenance break (`16:00–17:00 CT`), and cash-session opening gaps on RTH-only charts vs. continuous overnight ETH printing (`cmegroup.com`).
- **CME Group — Matching Engine & Contract Specs:** Clarifies that OHLC candlesticks show executed/quoted high-low-open-close snapshots rather than resting limit-order queue depth (`cmegroup.com`).
- **Investor.gov (SEC) — Stop & Limit Order Mechanics:** Explains why fast price jumps across thin liquidity corridors can cause stop-market orders to fill with slippage while limit orders risk non-execution (`investor.gov`).
- **Market / SMC / YouTube Education Synthesis:** Synthesized from multiple ICT/SMC curriculum guides and video breakdowns covering 2-candle Volume Imbalances (`liquidityscan.io`, `quantum-algo.com`, `luxalgo.com`, `tradezella.com`), 3-candle FVGs, multi-candle Liquidity Voids (`fxopen.com`), NWOG/NDOG session gaps, Suspension Blocks, and Spot FX vs. Futures gap-fill myths (`tradetaurex.com`, `oanda.com`).

*Note: Search-result observations inform topical completeness and learner questions; they do not establish keyword search volume or guarantee search rankings.*

---

## 3. Core Taxonomy & Beginner-to-Advanced Topic Matrix

| Concept | Candle Span | Body Overlap? | Wick Overlap? | Exchange / Feed Driver | Key Analytical Role |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Volume Imbalance (VI)** | 2 consecutive candles | **No** (gap between C1 close and C2 open) | **Yes** (wicks touch or cross) | Rapid transition across candle boundary or micro-pause | Tight body-gap reference, nested boundary, Suspension Block edge |
| **Fair Value Gap (FVG)** | 3 consecutive candles | **No** (middle displacement body spans gap) | **No** (`C1.high < C3.low` or `C1.low > C3.high`) | Single-candle displacement leaving un-overlapped wicks | Primary 3-candle imbalance zone with 50% CE midpoint |
| **Liquidity Void (LV)** | Multi-candle leg (3+ bars) | **No** (stacked impulse bodies) | **Minimal / None** across expansion leg | High-impact macro repricing / thin opposing quotes | Broad directional air pocket; partial or full rebalancing zone |
| **True Opening Gap (NWOG / NDOG / RTH)** | 2 candles across session close/open | **No** | **No** (total empty space between ranges) | Market close, weekend news, or RTH-only display break | Session reference zone (Friday–Sunday NWOG, daily NDOG) |

---

## 4. Critical Beginner Myths & Claims-Gate Guardrails

1. **"Volume Imbalance measures actual traded volume":** False. On standard candlestick charts, a VI is purely an **OHLC body-gap geometry** (`Close[1]` vs `Open[2]`), not a volume-delta or order-book imbalance print.
2. **"Gaps always fill 100% of the time":** Dangerous myth. While routine low-liquidity Sunday or RTH gaps often mean-revert, **breakaway or macro-shock gaps** represent structural repricing and can trend away indefinitely without filling.
3. **"Wicks touching means price is fully balanced":** Incomplete. Overlapping wicks prove at least one print occurred in that range, but separated open-to-close bodies still mark a fast transition (VI) and can isolate a **Suspension Block**.
4. **"Spot FX gaps and CME Futures gaps are identical":** False. Spot FX is decentralized OTC (closing Friday ~17:00 ET, reopening Sunday ~17:00 ET with wide thin-liquidity spreads); CME Globex has official daily settlements, a 1-hour maintenance break, and explicit RTH vs. ETH chart modes.
5. **Claims Gate Compliance:** All numerical price scenarios in Chapter 27 are explicitly labeled as **synthetic illustrative examples**. No profit guarantees, win-rate promises, or unobservable institutional intent claims are made.

---

## 5. Planned Visuals & Interactive Architecture (8 Figures)

1. **Hero Diagram (`data-vi-figure="hero"`, Colour-block Atlas SVG):** Side-by-side 2-candle Volume Imbalance vs. 3-candle FVG vs. True Opening Gap geometry showing exactly where bodies vs. wicks separate.
2. **4-Stage Formation Sequence (`data-vi-figure="sequence"`, Interactive + `staticOnly` fallback):** Step-by-step lifecycle from C1 close → opening jump → overlapping wick test → C2 close confirming the body-gap VI.
3. **4-Way Taxonomy & Feed Matrix (`data-vi-figure="taxonomy"`, Colour-block Atlas SVG):** Visual comparison of VI, FVG, Liquidity Void, and True Gap alongside CME RTH/ETH vs. Spot FX feed differences.
4. **NWOG & NDOG Session Settlement Map (`data-vi-figure="nwog"`, Colour-block Atlas SVG):** New York-time timeline mapping Friday close → Sunday open (NWOG) and Daily settlement → RTH 09:30 ET open (NDOG) with 50% CE.
5. **3D Motion Study 02 Stage (`data-vi-figure="scene"`, Three.js WebGL + `staticOnly` SVG fallback):** Interactive 3D candle comparison across 3 selectable scenarios (`Volume Imbalance`, `Liquidity Void`, `True Opening Gap`) with Play/Pause, Reset, and reduced-motion support.
6. **Suspension Block Dual-VI Anatomy (`data-vi-figure="suspension"`, Colour-block Atlas SVG):** Single candle C2 body suspended between Lower VI and Upper VI with overlapping wicks and close-based invalidation line.
7. **Interactive Gap Classifier & CE Calculator (`data-vi-figure="calculator"`):** Pure TypeScript classifier (`volumeImbalanceMath.ts`) classifying C1/C2/C3 OHLC inputs into True Gap, Volume Imbalance, Fair Value Gap, or Overlapping Bodies, outputting exact boundaries, width, and 50% Consequent Encroachment.
8. **6-Gate Pre-Session Gap & Void Audit Checklist (`data-vi-figure="checklist"`):** Interactive verification checklist with completion meter (`staticOnly` safe).

---

## 6. SEO, AEO, AIO & GEO Structure Plan

- **Title / H1:** `Volume Imbalances, Gaps and Liquidity Voids` (naturally embeds primary keyword `"volume imbalance"`).
- **Quick Answer Box:** Direct 45-word extractable answer defining Volume Imbalance vs. Liquidity Void vs. Opening Gap.
- **9 Beginner-to-Advanced Sections (`<h2>` Lora 30px/28px):** Scannable progression from intuition → OHLC inequalities → 4-way comparison table → NWOG/NDOG settlement rules → 3D & sequential visuals → Suspension Blocks → interactive calculator → feed traps → pre-session checklist + 10 AEO FAQs (`LessonFaq` exclusive disclosure cards).
