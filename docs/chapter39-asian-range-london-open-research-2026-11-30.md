# Chapter 39 Research Notes: The Asian Range and the London Open

- **Chapter ID:** `1039` (Position 39, Part IV — Liquidity and Time)
- **Slug / URL:** `/learn/asian-range-london-open/`
- **Primary Keyword:** `asian range london open`
- **Secondary / Long-Tail Keywords:** `ICT Asian Range`, `London Open Judas Swing`, `Central Bank Dealers Range CBDR`, `ICT Flout range`, `Asian Range 20 to 30 pips 40 pip rule`, `ICT standard deviation projections`, `London Open Killzone 02:00 05:00 ET`
- **Research Date:** `2026-11-30`
- **Intent:** Informational / educational intraday session framework (beginner-to-advanced guide covering Asian consolidation, CBDR/Flout conventions, pip-threshold volatility filtering, London Open Judas Swings vs. True Breakouts, and linear range-multiple projections).

---

## 1. Search Queries & Consulted Sources

### Google (`search_web`) Queries Executed
1. `"asian range" "london open" "judas swing" ICT CBDR flout pips standard deviation`
2. `ICT "central bank dealers range" CBDR 14:00 20:00 "flout" "asian range" 20-30 pips 40 pips`

### YouTube (`search_web` with `youtube.com`) Queries Executed
1. `site:youtube.com "Asian Range" "London Open" "Judas Swing" OR "CBDR" ICT`

### Consulted Reference URLs & Observations
- **InnerCircleTrader.net (`innercircletrader.net`) & The Inner Circle Traders (`theinnercircletraders.com`):** Define the **CBDR** window as `14:00–20:00` New York time (`America/New_York`), the **Asian Range** as `20:00–00:00 ET` (with an alternate broader convention extending to `02:00 ET`), and the **London Open Killzone** as `02:00–05:00 ET`. Emphasize the **20–30 pip** optimal consolidation window and **40-pip** ceiling on major FX pairs, as well as comparing candle bodies vs. outer wicks when anchoring boundaries.
- **LuxAlgo (`luxalgo.com`) & TrendSpider (`trendspider.com`):** Document **The Flout** as a composite fallback window spanning from the New York afternoon CBDR through midnight (`14:00–00:00 ET`, or `16:00–00:00 ET` variants) when standalone CBDR is excessively wide or structurally messy, and explain ICT's "Standard Deviation" projections as fixed multiples of box height (`H - L`).
- **World Trader Rankings (`worldtraderrankings.com`), FXReplay (`fxreplay.com`), & Backtrex (`backtrex.com`):** Detail the Power of 3 (Accumulation -> Manipulation -> Distribution) transition from Asia into London Open, stressing that a Judas Swing requires a liquidity sweep past the Asian High or Low followed by a lower-timeframe Market Structure Shift (MSS) + displacement FVG—and warning that blind fading fails during strong trend-breakout days.
- **YouTube ICT Curriculum (`youtube.com/@InnerCircleTrader`):** Core Content Month 8 & Month 9 plus 2022 Mentorship session timing episodes frame Asian consolidation liquidity pools, London Open manipulation swings, and linear box-multiple projections.
- **Regulatory References (CFTC, SEC Investor.gov):** Clarify that session boxes and breakout traps carry substantial risk, stop orders can suffer slippage around volatile session opens, and no chart window ensures future outcomes.

*Caveat:* Search-result observations map what learners search and what educators teach; they do not establish keyword search volume, ranking outcomes, or empirical win rates for any session model.

---

## 2. Competitor & Curriculum Gaps Addressed

1. **Time-Convention Ambiguity:** Many blog guides present `20:00–00:00 ET` as the only Asian Range definition without noting the `20:00–02:00 ET` alternate window or date-aware `America/New_York` DST shifts. Chapter 39 explicitly marks both conventions and requires declaring one fixed rule before replay.
2. **Mathematical Confusion Around "Standard Deviation":** Retail tutorials routinely call box projections "Standard Deviations" without noting that ICT's tool is **linear box multiplication** (`Edge ± k × (H - L)`), NOT Gaussian statistical standard deviation (`σ = √(Σ(x - μ)² / N)`). Chapter 39 separates the two explicitly.
3. **Ignoring Failure Modes & True Breakouts:** Shallow guides imply London Open always sweeps and reverses the Asian Range. Chapter 39 explicitly documents when Judas sweeps fail frequently: oversized `>40` pip Asian/CBDR ranges that consume daily ATR early, and strong higher-timeframe (HTF) trend days where London prints clean acceptance beyond the range without an MSS rejection.
4. **Body vs. Wick Inconsistency:** Few guides explain how choosing candle bodies vs. extreme wicks alters both the pip-filter reading and every `±1.0` to `±4.0` projection target.

---

## 3. Beginner-to-Advanced Topic Map

1. **Accumulation Context (`20:00–00:00 ET` & `20:00–02:00 ET`):** Why lower-liquidity Tokyo/Sydney consolidation concentrates resting Buy-Side Liquidity above the Asian High and Sell-Side Liquidity below the Asian Low.
2. **CBDR (`14:00–20:00 ET`), Asian Range (`20:00–00:00 ET`), & The Flout (`14:00–00:00 ET`):** Selection rules across the three boxes plus body-vs.-wick boundary geometry.
3. **The 20–30 Pip Sweet Spot & 40-Pip Ceiling:** Regime classification (`<20` tight, `20–30` optimal, `30–40` wide caution, `>40` oversized), daily ATR consumption, and why oversized boxes undermine crisp Judas reversals.
4. **London Open (`02:00–05:00 ET`) & Judas Swing vs. True Breakout:** Liquidity sweep -> `1m`/`5m` MSS + displacement FVG -> opposing range boundary & HTF draw vs. sustained breakout acceptance without MSS.
5. **Linear Box-Multiple ("Standard Deviation") Projections:** `±1.0`, `±1.5`, `±2.0`, `±2.5`, `±4.0` multiples from `Range High` / `Range Low` and the exact mathematical distinction from Gaussian `σ`.
6. **Worked EUR/USD Example (`1.0840–1.0865`, `25` pips):** Sweep to `1.0832` -> `5m` MSS + FVG -> target `1.0865` and `+1.0` (`1.0890`) / `-1.0` (`1.0815`) box multiples.
7. **Cross-Asset Notes & 6-Gate Pre-London Verification Checklist:** FX majors (`EUR/USD`, `GBP/USD`, `USD/JPY`) vs. `XAU/USD` vs. `NQ`/`ES` overnight Globex context (`18:00–02:00 ET`), plus DST and spread discipline.

---

## 4. Planned 8 Figures (`data-al-figure`)

1. `data-al-figure="hero"` — **AMD Asia-to-London Timeline Atlas:** Asian Accumulation Box (`20:00–00:00 ET`), London Open Judas Sweep (`02:00–05:00 ET`), `5m` MSS + FVG shift, and Distribution toward opposing liquidity.
2. `data-al-figure="ranges"` — **3-Window Range Comparison Atlas:** Side-by-side schematics of **CBDR (`14:00–20:00 ET`)**, **Asian Range (`20:00–00:00 ET`)**, and **The Flout (`14:00–00:00 ET` Composite)** with body vs. wick boundary callouts.
3. `data-al-figure="scene"` — **Motion Study 02 Three.js 3D Stage (`AsianLondonScene`):** Translucent Asian range cube + animated 3D London candles, sweep probe, and projected target rings across 3 presets (`Bullish Judas Reversal`, `Bearish Judas Reversal`, `True Breakout Acceptance`) with Play/Pause/Reset, reduced-motion, and `staticOnly` SVG fallback.
4. `data-al-figure="judas-vs-breakout"` — **Judas Reversal vs. True Breakout Split Atlas:** Panel A showing sweep + `5m` MSS back inside vs. Panel B showing sustained acceptance beyond the range (do not fade).
5. `data-al-figure="sd-ladder"` — **Linear Box-Multiple Projection Ladder:** `0%–100%` box height stacked cleanly to `-1.0`, `+1.0`, `+2.0` with explicit formula `Projected = Edge ± k × (High - Low)`.
6. `data-al-figure="sequence"` — **4-Stage Asia-to-London Execution Simulator:** Interactive stepper (`1. Freeze Asian High/Low` -> `2. London Open Sweep Probe` -> `3. 5m MSS + Displacement FVG` -> `4. Retest & Opposing Target`).
7. `data-al-figure="calculator"` — **Asian Range / CBDR Pip-Filter & Range-Multiple Calculator:** Powered by `asianLondonMath.ts` with 4 presets (`EUR/USD Optimal 25p`, `GBP/USD Tight 18p`, `Oversized 55p Caution`, `USD/JPY 28p`), editable High/Low, Pip Scale, and Body/Wick toggle.
8. `data-al-figure="checklist"` — **3 London Open Failure Modes & 6-Gate Verification Checklist:** Interactive verification meter with progress bar.

---

## 5. Claims-Gate & Editorial Compliance

- Prohibited terms avoided completely: `guarantee`, `guaranteed`, `guarantees`, `always reverse`, `always sweep`, `foolproof`, and any unverified win-rate claims.
- Explicitly states that London Open sweeps fail frequently when ranges are oversized (`>40` pips) or during strong higher-timeframe trends (true breakout days).
- Uses only verified internal LearnSMC links:
  - `/learn/time-and-session-liquidity-the-global-clock/`
  - `/learn/kill-zones-explained/`
  - `/learn/ict-lunch-afternoon-session-models/`
  - `/learn/market-structure-shift-mss-verified-directional-shift/`
  - `/learn/fair-value-gaps-fvg-and-consequent-encroachment/`
  - `/learn/buyside-sellside-liquidity/`
  - `/learn/ict-liquidity-turtle-soup-rejection-blocks/`
