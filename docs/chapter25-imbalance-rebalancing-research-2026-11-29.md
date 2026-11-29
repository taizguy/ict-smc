# Chapter 25 Research Notes — Imbalance and Rebalancing: Why Price Revisits

- **Chapter ID:** 1025 (`position: 25`, Part 4)
- **Canonical Slug:** `/learn/imbalance-and-rebalancing/`
- **Primary Keyword:** `price imbalance`
- **Title (H1 / SEO Title):** `Imbalance and Rebalancing: Why Price Revisits`
- **Research Date:** 29 November 2026
- **Status:** Pre-authoring synthesis (original LearnSMC prose; `sources/` kept read-only)

---

## 1. Search Queries Executed (Google & YouTube)

1. `"price imbalance" trading fair value gap rebalancing BISI SIBI`
2. `why price revisits imbalance FVG consequent encroachment 50% balanced price range BPR`
3. `site:youtube.com "price imbalance" OR "imbalance and rebalancing" ICT FVG BPR`
4. `breakaway gap measuring gap exhaustion gap ICT FVG partial fill bypass`
5. `"auction market theory" price imbalance fair value area single prints rebalancing CME`
6. `"price imbalance" trading mistakes myths guaranteed fill FVG invalidation`

*(Note: Consulted search summaries do not establish keyword search volume or guarantee search rankings; they document learner intent, competing topic coverage, and terminological gaps.)*

---

## 2. Consulted URLs & Reference Scope

- **Auction Market Theory & CME Market Structure Education:**
  - `https://www.cmegroup.com/education/courses/introduction-to-futures` (and related CME educational guides on continuous two-way auctions, value discovery, and thin-volume rotation). Scope: standard exchange auction mechanics (two-sided balance vs. one-sided initiative discovery); does not define ICT-coined labels such as BISI, SIBI, Consequent Encroachment, or BPR.
  - `https://footprint-lab.com` / `https://tradeproacademy.com` / `https://bookmap.com` (consulted via search synthesis on Market Profile single prints, Value Area High/Low, Point of Control, and balance-to-imbalance transitions).
- **ICT / SMC Price Imbalance & Rebalancing Guides (Competitor Landscape):**
  - `https://writofinance.com` — BISI/SIBI 3-candle definitions, Consequent Encroachment (50% CE), and breakaway gap bypass behavior.
  - `https://ictexamples.com` — Bullish vs. bearish FVG visual schematics and rebalancing as support/resistance.
  - `https://theinnercircletraders.com` — Balanced Price Range (BPR) opposing-FVG overlap and IFVG role reversal.
  - `https://luxalgo.com` — Bidirectional FVG overlap mechanics for BPR.
  - `https://tradeciety.com` & `https://tradeify.co` — Classical Breakaway, Measuring (Runaway), and Exhaustion gaps adapted to intraday FVG fill/bypass outcomes.
  - `https://algoalpha.io` & `https://fluxcharts.com` — FVG invalidation rules and Inverse FVG (IFVG) transitions.
- **YouTube Tutorials Surveyed:**
  - *ICT BPR Trading Strategy Explained (Balanced Price Range + FVG Setup)* — opposing FVG overlap refinement.
  - *BPR: The ULTIMATE FVG Refinement (Balanced Price Range ICT)* — overlap bounding and mitigation depth.
  - *FVG Trading Strategy: FVGs, iFVGs, BPR & Imbalances* — beginner-to-advanced progression connecting standard FVG, volume imbalance, IFVG, and BPR.
  - *Volume Imbalance, BPR, and iFVG Explained* — multi-timeframe POI filtering.

---

## 3. Search Intent & Beginner-to-Advanced Topic Map

Learners searching `"price imbalance"`, `"rebalancing in trading"`, `"why price revisits FVG"`, or `"BISI SIBI BPR"` span three distinct stages:

1. **Total Beginner (Intuition & Vocabulary):**
   - What is a price imbalance in plain language? Contrast a calm two-sided auction (overlapping candles, active bids and asks) with a rapid one-sided displacement (wide-bodied Candle 2 where Candle 1 and Candle 3 wicks leave an un-overlapped interval).
   - Clear definition of **BISI** (Buy-Side Imbalance, Sell-Side Inefficiency = bullish gap) vs. **SIBI** (Sell-Side Imbalance, Buy-Side Inefficiency = bearish gap) and exact 3-candle boundary math.
2. **Intermediate Practitioner (Why Revisits Happen & Depth Anatomy):**
   - Auction Market Theory bridge: thin-volume / single-print zones vs. fair value discovery, inventory management, and resting limit-order absorption.
   - Crucial Claims Gate clarification: an OHLC gap does **not** prove zero transactions occurred inside the interval, and price is **never** obligated to fill an imbalance ("guaranteed fill" myth).
   - Four distinct outcomes when price approaches an imbalance: (a) Shallow proximal touch, (b) **Consequent Encroachment (50% CE)** reaction, (c) Full 100% fill/rebalance, and (d) Complete bypass or structural invalidation (flipping into an **IFVG**).
3. **Advanced Practitioner (Confluence, Taxonomy & Failure Conditions):**
   - **Balanced Price Range (BPR):** mathematical intersection `[max(low1, low2), min(high1, high2)]` when an opposing BISI and SIBI overlap across the same price slice.
   - **Gap Taxonomy:** distinguishing **Breakaway** (post-MSS/BOS displacement often left unfilled/bypassed), **Measuring / Runaway** (mid-impulse continuation imbalance frequently rebalanced at 25–50% CE), and **Exhaustion** (late-trend climax gap vulnerable to full fill and IFVG reversal).
   - Pre-session verification gates and multi-asset differences (centralized futures vs. fragmented spot FX/crypto feeds).

---

## 4. Competitor Gaps & LearnSMC Editorial Edge

Most top-ranking blogs and YouTube summaries share three weaknesses that this chapter directly resolves:
1. **Unverified "Magnet / Must-Fill" Claims:** Many retail guides state that "price must return to fill every imbalance" or "algorithms are programmed to rebalance 100% of FVGs." LearnSMC explicitly debunks this myth, explaining bypasses (breakaway gaps) and invalidations (IFVGs) without fabricating institutional intent.
2. **Missing Mathematical Precision:** Most articles describe CE and BPR purely qualitatively. We provide exact formulas, worked synthetic tables, an interactive **Rebalance Depth & BPR Overlap Calculator**, and pure TypeScript math utilities.
3. **Static Wall-of-Text Diagrams:** Rather than generic candlestick screenshots, we pair **7 Colour-block Atlas 2D SVG/interactive figures** and **1 Motion Study 02 Three.js 3D scene** (`ce-rebalance`, `bpr-overlap`, `breakaway-bypass`) with a 9-section SEO/AEO/AIO/GEO structure and 10 direct-answer FAQs.

---

## 5. Planned Visuals (8 Figures Total)

1. `hero` — Two-Sided Auction (Balanced Rotation) vs. One-Sided Price Imbalance (Displacement Interval) split Colour-block Atlas schematic.
2. `bisi-sibi` — Anatomy of BISI vs. SIBI with exact Candle 1 / Candle 2 / Candle 3 high-low measurement lines.
3. `scene` — Motion Study 02 Three.js 3D candle & imbalance ribbon visualizer (`ce-rebalance`, `bpr-overlap`, `breakaway-bypass`) with Play/Pause, Reset, reduced-motion & static SVG fallback.
4. `sequence` — Interactive 4-stage Rebalancing Cycle explorer (Displacement -> Impulse Extension -> Pullback to CE -> Continuation or Invalidation).
5. `bpr` — Balanced Price Range (BPR) schematic showing upward BISI intersecting downward SIBI to isolate the overlap band.
6. `calculator` — Interactive Rebalance Depth & BPR Overlap Calculator (Gap High/Low, Test Price, Opposing Gap High/Low -> Width, 25%/50% CE/75%, Penetration %, BPR Interval).
7. `taxonomy` — Breakaway vs. Measuring vs. Exhaustion Gap comparison diagram with outcome branches.
8. `checklist` — 6-Gate Pre-Session Rebalancing Verification Checklist with completion meter.
