# LearnSMC 2D Visual & Curriculum Upgrade Playbook

> **Source Research:** Synthesized from 12 top ICT/SMC educators across X (`@Ed_tradess`, `@Drevaxtrades`, `@cashxUSD`, `@petar_trades`, `@marketTrader92`, `@SureshFX3`, `@zaruww`, `@ICT_GIRL_`, `@LumiTraders`, `@ict_sensations`) and TikTok (`@sixlots_`, `@justknowprinter`), plus engineering & browser-QA lessons from upgrading **Liquidity Chapters 1–8**.

---

## 1. Core Visual Philosophy (Zero 3D Bloat, Zero AI Slop)

1. **Retire Three.js 3D concept scenes & stick-figure comics:** Traders learn from OHLC candlesticks, wicks, range boundaries, session windows, and crisp schematics—never bobbing 3D cubes (`BoxGeometry`) or stick-figure cartoons.
2. **Every chapter gets a tailored 2D editorial/workbook identity:** Never stamp the same template across adjacent chapters. Rotate visual systems (e.g., light graph-paper workbook → warm-cream single-hue isolation → pure-monochrome glowing-wick → dark blueprint state machine → ruled-notebook quiz → matte-charcoal 2-pane HTF/LTF sync).
3. **Synchronous SSR + i18n parity:** Every diagram is a self-contained 2D `<svg>` (with interactive Play/Pause/Step/Reset or branch toggles when `!staticOnly`, and full final state when `staticOnly` is true), preserving `useTranslation()` EN/UR parity.
4. **Honest, trader-first tone:** Pair empirical rigor (no fake hype, explicit *"When NOT to Trade"* rules) with relatable trader hooks instead of dry compliance-textbook prose.

---

## 2. The 30 Reusable 2D Visual Archetypes (Grouped by Chapter Role)

### A. Market Foundations & Candlesticks
1. **Modular Fintech Workbook Card (`@zaruww`):** White/light-grid canvas, tracked eyebrow + `01 / 04` counter, flat-vector emerald/charcoal candles, pastel liquidity bands, `1–4` numbered callouts with orthogonal leader lines, and `MUST` / `AVOID` rule strip.
2. **Single-Hue Highlighted Candles (`@ICT_GIRL_`):** Neutral slate/grey background candles with **only** the 1–2 defining structural candles colored bright cyan/teal—eliminating visual noise.
3. **3-Candle Anatomy + Oval-Circled Live Excerpt (`@LumiTraders`):** Clean 3-candle vector geometry (e.g., Breakaway Gap vs. FVG) paired beside a cropped live-style excerpt circled in a thin accent oval.
4. **Candle-to-Footprint / Order-Book Bridge (`@sixlots_`):** Dashed OHLC alignment arrows connecting a candlestick directly to a `Sellers × Buyers` footprint cluster or resting stop-order stack.
5. **Human-Effort Candlestick Grid (`@marketTrader92`):** `2×4` beginner grid mapping candle bodies & wicks to clear effort states (full control, outperforming, indecision, exhaustion) with check/cross badges.

### B. Structure, Liquidity & Delivery
6. **Research-Paper Fintech Infographic (`@cashxUSD`):** White canvas, `FIG. XX` caption, single teal keyword accent in headline, `① ② ③` FVG markers, open-circle anchor dots, rounded-dot pointer lines, and 2-column ERL vs. IRL summary card.
7. **Pure-Monochrome Glowing-Wick Stage + "Same Candle, Two Traders" Split (`@justknowprinter`):** `#09090B` / `#111113` stage, white/slate candles, radial SVG glow halo on the single sweep wick, solid white pill tag (`1 tick sweep`), and twin `TRADER A · RETAIL` vs. `TRADER B · SMC` cards.
8. **Side-by-Side "Identical Chart, Different Trigger" Contrast (`@cashxUSD`):** Two identical monochrome candle panels side-by-side where *only* the trigger line/label changes (e.g., `CISD` vs. `MSS`, `Wick Sweep` vs. `Body Hold`).
9. **Split-Tone State-Transition Node Diagram (`@zaruww`):** Vertical pastel rose-pink / mint-green split canvas with bidirectional circular nodes (`SELL-SIDE DELIVERY ⇄ BUY-SIDE DELIVERY`).
10. **Inset Wireframe in Chart Sky + Inline Symbol Legend (`@ICT_GIRL_`, `@ict_sensations`):** Compact theoretical wireframe (`Pay the Trader`, `MMBM`, `AMD`) tucked in empty chart sky above live candles, paired with inline color/symbol keys (`↕ → BAG`, `■ → BISI`, `💡` on `MSS/CISD`, `$$$` on pools).

### C. PD Arrays & Comparisons
11. **Vertical Premium-vs-Discount PD Array Ladder (`@SureshFX3`):** Stacked pink/red Premium PD Array hierarchy above `50%` Equilibrium mirrored by a mint-green Discount stack below.
12. **Star-Rating Reversal-Strength Hierarchy (`@ICT_GIRL_`):** `★★★ BPR > ★★ iFVG > ★ FVG` visual comparison using cyan-highlighted structural candles.
13. **Master Visual Reference Sheet (`@Ed_tradess`):** Clean multi-card grid charting an entire family of concepts on one screen (e.g., *"All 17 PD Arrays"* or *"5 Types of Liquidity"*).
14. **Side-by-Side Comparison Tables & Valid/Invalid Cards (`@Ed_tradess`, `@Drevaxtrades`):** Two-column contrast cards (*Mitigation Block vs. Breaker Block*, *Valid Pullback vs. Inside-Bar Noise*).

### D. Time, Sessions, Macros & Profiles
15. **Dark Blueprint Conditional State Machine (`@petar_trades`):** Deep charcoal `#121619` technical grid, spaced uppercase eyebrow, **`NEEDS FIRST → THEN`** sage micro-labels, minimal `MON–FRI` polylines with coral inflection dots, and a **diagonal-hatched coral-bordered misconception banner**.
16. **Matte-Charcoal 2-Pane HTF ↔ LTF Sync Card (`@sixlots_`):** `#1E1E1E` outer / `#252525` split cards connecting HTF `Daily/H4` candles via dashed OHLC projection lines to zoomed-in `M15/M5` delivery (`Sweep → yellow CISD → lavender FVG`).
17. **`2×2` HTF-Candle-to-LTF-Path Matrix (`@Drevaxtrades`):** Each quadrant pairs **one single HTF candle** on the left beside its **LTF killzone zigzag delivery** on the right (*4 Daily Profiles*).
18. **`2×3` Daily Bias Outcome Matrix (`@sixlots_`):** Six compact 2-candle scenario tiles with extended high/low dashed lines and `BULLISH` / `BEARISH` / `AVOID` pills.
19. **Radial Node & Orthogonal Elbow Taxonomy (`@cashxUSD`, `@zaruww`):** Concentric soft-blue/amber rings around a central emblem with 90-degree circuit-style elbow connectors ending in hollow circle pins attached to crisp bordered pills (*5 Opening Ranges*).
20. **Dual-Bar `XX:50–XX:10` Macro Timeline (`@SureshFX3`):** Two horizontal teal-gradient bars flanking the hour boundary (`XX:50 | XX:00 | XX:10`) + hand-drawn forward OHLC candle projections beside live bars.
21. **24-Hour NY-Time (`ET`) Session Ribbon (`@Drevaxtrades`, `@SureshFX3`):** Continuous intraday candle wave across color-coded `Asia / London / NY AM / NY PM` bands with `00:00` and `08:30/09:30` anchors.

### E. Entry Models & Routines
22. **Color-Coded Yes/No Algorithmic Flowchart (`@LumiTraders`):** `Orange` START → `Blue` CHECK → `Green` YES / `Red` NO → `Yellow` ACTION boxes.
23. **4/5-Panel Progressive Sequence Strip (`@LumiTraders`, `@zaruww`):** Equal-width horizontal panels adding one structural element per frame (`HTF PDA → Sweep → MSS → FVG → OTE`).
24. **4-Entry IPDA Sequence Diagram (`@Drevaxtrades`):** Single directional leg annotated sequentially with `1. Turtle Soup → 2. IFVG → 3. OB → 4. Breaker`.
25. **Ruled-Notebook Active-Recall Quiz Stage (`@marketTrader92`):** Warm ruled paper with spiral rings, red margin line, `"The Cheese"` IDM trap callout, and clickable A/B self-test buttons.
26. **Clockwise Loopy-Arrow Routine Map & Horizontal Arrow Glossary (`@ict_sensations`):** Circular 10-step systematic routine loop connected by curved arrows + minimalist `Acronym ────► Plain Meaning` flashcards.

### F. Risk, Expectancy & Empirical Proofs
27. **Archival Warm-Paper "Lab Log" Infographic (`@petar_trades`):** `#F5F2EB` engineering graph paper, muted slate baseline bars vs. single burnt-orange highlight for statistical spikes (`:00 +67%`), KPI stat grids, and Lab Stamp Box.
28. **Swiss-Minimalist Expectancy & R-Multiple Card (`@SureshFX3`):** Off-white `#F7F7F5` data card pairing `+2R / -1R` outcome bars with a rising SVG equity curve over a dotted zero-baseline.
29. **Low-Noise Warm-Cream Chart Canvas (`@petar_trades`):** `#FAF3E8` TradingView canvas with muted charcoal/amber candles so octant/quadrant grids (`0.125–0.875`) and target pills (`safe`, `NEXT`, `typical`, `PURGE`, `DOL`) carry visual hierarchy.
30. **Non-Chart UI Metaphors & Live P&L Replay (`@justknowprinter`):** Purpose-built 2D widgets—**ADR Fuel Gauge (`93% used`)**, **24h Silver Bullet Slider (`you: 8 hrs` vs. `VS ONE HOUR`)**, **Holiday Capacity Bars (`100%` vs. `20%`)**, **Step-Down Risk Cards (`1% → 0.5% → 0.25%`)**, and **Live P&L Counter** for Taking Partials.

---

## 3. ICT/SMC Concept, Nuance & Copywriting Backlog (For Upcoming Modules)

- **PD Arrays & Structure:** Mitigation Block (no raid before MSS) vs. Breaker Block (raid before MSS); `1st P.FVG` (`>9:31 AM`, post-raid, true displacement); ICT Gauntlet & Reaper FVG; `MSS vs. CISD` (candle-body series flip before swing break); Breakaway Gap (strong 2nd/3rd body, no fill) vs. FVG (small 3rd body + wicks, retrace); `★★★ BPR > ★★ iFVG > ★ FVG`; Suspension, Propulsion, Vacuum, Reclaimed OB, `0.5 C.E.` & Wick Theory.
- **Time, Ranges & Profiles:** `9:30 Open` Binary Decision Tree (swept pre-9:30 = Continuation vs. unswept = Judas Reversal); First Hour Dealing Range (`9:30–10:30`) + Octants & Std. Dev. projections (`-0.5 / -1.0 / -1.5`); All 5 Opening Ranges; `10:00 AM` H4 PO3 (Continuation, Reversal, Double Purge, Search & Destroy filter); 4 Daily Profiles; 12 Weekly Profiles as `NEEDS FIRST → THEN` state machines; Seasonal Tendencies & Quarterly Shifts; `AMD ≠ PO3` & 5 CRT Types.
- **Empirical Filters & Execution:** Route A (Top-Down) vs. Route B (Clock); `2x 5-Day ADR` volatility filter; `+67%` `:00` / `+38%` `:30` volume clock proof; Adverse-selection failure mode of blind FVG limits (~85% of winners run unfilled); First-Retracement Stop Run trap; IPDA 4-Entry Sequencing; Explicit **"When NOT to Trade"** boxes & `Must / Avoid` badges.

---

## 4. Strict SVG Craft, Anti-Collision & Live QA Rules

Learned directly from building and browser-testing **Liquidity Chapters 1–8**:

1. **NEVER use `.slice(0, N)` on SVG `<text>` strings:** Fixed-character slicing causes hard mid-word truncation and mid-word wrapping. Always author explicit 2-line tuples (`desc1` / `desc2`, `trap1` / `trap2`, `fix1` / `fix2`) that fit comfortably with `>= 12px` left/right padding.
2. **Strict vertical zoning:** Separate every SVG into Header (`y: 16–54`), Plot/Cards (`y: 64–205`), and Footer/Banner (`y: 215+`). Never place horizontal reference labels or FVG tags over candlestick bodies, wicks, or diagonal polylines—align labels to clear left/right whitespace (`textAnchor="end"` or `"start"`).
3. **Typography tokens (`AGENTS.md`):** Use `var(--font-sans)` or `var(--font-mono)` (never raw `fontFamily="monospace"` or `sans-serif` strings) in new/updated components so EN/UR font stacks stay compliant.
4. **Preserve all contracts:** Keep every exported `VisualKind` union, `data-*-figure` attribute, math evaluator, preset array, `staticOnly` prop, and `useTranslation()` hook intact.
5. **Mandatory Verification Before Reporting Done:**
   - Run `npx tsc --noEmit` (must exit `0`).
   - Run the module's verification script (e.g., `npx tsx scripts/verify-liquidity-document.ts`).
   - Visually inspect rendered pages in the live browser at `http://localhost:3000/learn/<slug>/` (note: routes are `/learn/<slug>/`, **not** `/chapter/<slug>`) to confirm zero text collisions, zero clipping, and zero console errors.

---

## 5. Curriculum Visual Upgrade Tracker

| Module | Chapters | Status |
| :--- | :--- | :--- |
| **Liquidity (Ch. 1–8)** | `1017` BSL/SSL, `1018` EQH/EQL, `1019` Sweep vs. Hunt, `18` Liquidity Runs, `1021` Inducement, `60` Turtle Soup, `1023` Draw on Liquidity, `1024` HTF Liquidity Maps | **Done — Gold Standard Benchmark** (0 Three.js 3D scenes, 0 stick figures, browser-QA'd) |
| **Market Foundations (Ch. 1–8)** | `1–8` (Price Movement, Matching Engine, DOM, Liquidity Intro, Displacement, Candlestick Basics, Feeds, NY Time) | **Pending** |
| **Market Structure & Swings** | Swings, Internal/External, BOS, CHoCH, MSS, Dealing Ranges | **Pending** |
| **Imbalances & PD Arrays** | FVG, IFVG, Volume Imbalance, Order Blocks, Mitigation, Breakers, Suspension/Reaper | **Pending** |
| **Time, Sessions, Macros & Profiles** | Sessions, Killzones, Opening Ranges, Daily/Weekly Profiles, Quarterly Theory | **Pending** |
| **Entry Models & Execution** | 2022 Model, Silver Bullet, Unicorn, Venom, Bread & Butter, Risk & Psychology | **Pending** |
