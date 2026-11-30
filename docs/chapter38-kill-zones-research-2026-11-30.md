# Chapter 38 Research Notes: Kill Zones: London, New York and Asia Windows

- **Chapter ID:** `1038` (Position 38)
- **Slug / URL:** `/learn/kill-zones-explained/`
- **H1 / Title:** `Kill Zones: London, New York and Asia Windows`
- **Primary Keyword:** `ict kill zones`
- **Secondary / Long-Tail Keywords:** `London kill zone NY time`, `New York kill zone forex vs indices`, `Asia kill zone range`, `London close kill zone`, `ICT Silver Bullet windows`, `America/New_York DST kill zones`, `Judas swing AMD sequence`
- **Research Date:** `2026-11-30`
- **Intent:** Informational / educational time-window reference and market-session guide (beginner-to-advanced).

---

## 1. Search Queries & Consulted Teaching Synthesis

### Google (`search_web`) Queries Executed
1. `ICT kill zones London New York Asia Silver Bullet times America/New_York forex vs indices`
2. `ICT kill zones common mistakes trading outside kill zones DST daylight saving time New York`

### YouTube (`search_web` with `site:youtube.com`) Queries Executed
1. `site:youtube.com ICT kill zones explained London New York Asia Judas swing Silver Bullet`

### Synthesized Google & YouTube Observations
- **Core Kill Zone Times (anchored to `America/New_York`):**
  - **Asia Kill Zone (`20:00–00:00 ET`):** Primarily used to map the overnight range (Asian High and Asian Low) and observe AUD/NZD/JPY pairs; frequently forms a consolidation box ahead of London.
  - **London Open Kill Zone (`02:00–05:00 ET`):** Peak early European FX liquidity (EUR/USD, GBP/USD). Frequently contains a "Judas Swing" (false breakout / liquidity sweep of the Asian range) before an intraday directional leg develops.
  - **New York AM Kill Zone (`07:00–10:00 ET` for Forex / `08:30–11:00 ET` for Index Futures):** Forex reacts to 07:00–10:00 overlap with London and 08:30 ET U.S. macro releases (CPI, NFP, PPI), whereas index futures (NQ/ES) center around 08:30 macro releases, the 09:30 ET NYSE cash equity open, and the 10:00–11:00 ET morning trend leg. (PM continuation context spans `13:30–16:00 ET`.)
  - **London Close Kill Zone (`10:00–12:00 ET`):** Overlapping European desk closing window associated with profit-taking, retracements, or intraday reversals as London liquidity tapers off.
- **Silver Bullet 1-Hour Sub-Windows (`America/New_York`):**
  - **London Open Silver Bullet:** `03:00–04:00 ET`
  - **New York AM Silver Bullet:** `10:00–11:00 ET`
  - **New York PM Silver Bullet:** `14:00–15:00 ET`
  - Model requirement inside the 1-hour window: Liquidity Sweep -> Displacement -> Fair Value Gap (FVG) retest toward a clear liquidity target.
- **Competitor & Educator Gaps Identified:**
  1. Many blogs merge Forex (`07:00–10:00 ET`) and Index Futures (`08:30–11:00 ET`) into one ambiguous NY box, confusing beginners who trade NQ at 07:15 ET during low-participation pre-market or EUR/USD after London closes.
  2. Few guides explain the **1–3 week UK vs. US Daylight Saving Time (DST) transition mismatch** in March and October/November, or why hardcoding a static UTC offset (such as UTC-5 year-round or static PKT offsets) shifts Kill Zone boxes by a full hour.
  3. Many YouTube shorts overstate Kill Zones as "algorithmic magic hours" or guaranteed reversals rather than **probabilistic observation windows of elevated volume and volatility** where spreads tighten and setups require full structural validation (liquidity sweep + MSS + PD array).
  4. Midday NY lunch chop (`12:00–13:30 ET`) and dead-London sessions after flat/wide Asian ranges are often skipped in highlight reels.

---

## 2. Beginner-to-Advanced Topic Coverage Map

1. **Plain-English Foundation:** Why Kill Zones prevent 24-hour screen watching by filtering observation to high-participation sub-windows anchored to `America/New_York`.
2. **All 4 Primary Kill Zones + PM Context:** Exact `America/New_York` intervals, spread/liquidity profile, and behavioral focus for Asia (`20:00–00:00 ET`), London (`02:00–05:00 ET`), New York AM (`07:00–10:00 ET` FX / `08:30–11:00 ET` Indices), London Close (`10:00–12:00 ET`), and NY PM continuation (`13:30–16:00 ET`).
3. **Silver Bullet 1-Hour Precision Windows:** Side-by-side comparison of the three 1-hour Silver Bullet strips (`03:00–04:00`, `10:00–11:00`, `14:00–15:00 ET`) inside the broader Kill Zones.
4. **Forex vs. Index Futures Behavioral Differences:** EUR/USD & GBP/USD centered around London Open + 07:00–10:00 NY vs. NQ/ES driven by 08:30 macro releases, 09:30 ET NYSE cash open, and 10:00–11:00 AM leg.
5. **Sequential AMD / Power-of-3 Daily Narrative & Failure Modes:** Accumulation (Asia) -> Manipulation (London Judas sweep) -> Distribution (NY / London Close rebalancing), balanced with explicit failure modes (dead London after oversized Asia, dual-side news whipsaws, lunch-hour chop).
6. **Platform & Timezone Discipline:** TradingView `America/New_York` DST alignment vs. UTC vs. London vs. Pakistan Standard Time (`PKT UTC+5`, where NY-to-PKT shifts between `+9h` in EDT and `+10h` in EST).

---

## 3. 8-Figure Visual Blueprint (`data-kz-figure`)

1. `hero` — **Colour-Block Atlas 24-Hour Kill Zone & Silver Bullet Ribbon SVG:** Full 00:00–24:00 NY timeline highlighting Asia, London, NY AM (FX vs Indices dual strip), London Close, NY PM, NY Lunch chop band, and the three 1-hour Silver Bullet strips.
2. `fx-vs-indices` — **Colour-Block Atlas Dual-Track Asset Comparison SVG:** Contrasting EUR/USD participation peaks (02:00–05:00 & 07:00–10:00) against NQ/ES quiet overnight -> 08:30 macro -> 09:30 cash open -> 10:00–11:00 leg.
3. `silver-bullet` — **Colour-Block Atlas Broader Kill Zone vs. 1-Hour Silver Bullet SVG:** Shows how a 3-hour Kill Zone frames context while the 1-hour Silver Bullet isolates Sweep -> Displacement FVG -> Retest.
4. `scene` — **Motion Study 02 Interactive Three.js 3D Stage (`KillZonesScene`):** 3 presets (`London Sweep`, `NY 09:30 Expansion`, `London Close Reversal`) with animated 3D candlesticks, liquidity sweep markers, translucent Kill Zone time-volume slabs, Play/Pause/Reset, `prefers-reduced-motion`, and static SVG fallback.
5. `amd-flow` — **Colour-Block Atlas Stick-Figure & Price Comic (3 Panels):** Beginner trapped in mid-session chop -> Wait for Kill Zone liquidity sweep -> Execute post-MSS structure cleanly (with explicit note that setups can still fail).
6. `sequence` — **Interactive 4-Stage Daily Kill Zone Progression Simulator:** Stepper from `1. Asia Range (20:00–00:00)` -> `2. London Open Sweep (02:00–05:00)` -> `3. NY AM Expansion (08:30–11:00)` -> `4. London Close / Profit-Taking (10:00–12:00)`.
7. `calculator` — **Interactive Kill Zone, Silver Bullet & World Clock Classifier (`killZonesMath.ts`):** Takes NY hour/minute, EST/EDT toggle, and Forex/Indices selector; includes 5 preset buttons (`London Open 03:15`, `NY Macro 09:45`, `NY AM SB 10:20`, `NY Lunch Chop 12:30`, `Asia Range 21:30`); displays UTC, London, and Pakistan PKT (`UTC+5`) clocks, active Kill Zone, Silver Bullet status, nearest 20-minute Macro window, and spread/context note.
8. `checklist` — **3 Kill-Zone Failure Branches + 6-Gate Pre-Session Kill Zone Checklist:** Interactive gate tracker with progress meter.

---

## 4. Claims-Gate & Editorial Integrity Rules

- Frame Kill Zones strictly as **probabilistic observation windows of elevated volume and volatility**, never proof of an institutional algorithm or guaranteed setup.
- Never use banned claim words (`guarantee`, `guaranteed`, `guarantees`, `always fill`, `always reverse`, `foolproof`, `proven edge`, `win rate`, `high probability guaranteed`) anywhere in prose, tables, captions, FAQs, or quizzes.
- Keep all verified internal links strictly within the approved list of 8 chapter URLs.
