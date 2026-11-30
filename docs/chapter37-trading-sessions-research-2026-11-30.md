# Chapter 37 Research Notes — Trading Sessions: Time and Liquidity

- **Chapter ID:** 19 (`position: 37`, Part IV — Liquidity and Time)
- **Canonical Slug:** `/learn/time-and-session-liquidity-the-global-clock/`
- **Primary Keyword:** `trading sessions time and liquidity`
- **Secondary Coverage:** `ICT trading sessions`, `New York local time DST`, `CME Globex hours vs spot forex`, `20-minute macro windows`
- **Research Date:** 30 November 2026
- **Status:** Pre-authoring synthesis (original LearnSMC prose; legacy 19.1–19.4 paragraphs preserved verbatim)

---

## 1. Search Queries & Consulted References

1. `CME Globex equity index futures trading hours maintenance break 17:00 18:00 ET`
2. `US vs UK daylight saving time 2026 start end dates mismatch weeks`
3. `forex trading sessions Sydney Tokyo London New York overlap spread liquidity`
4. `ICT 20 minute macro windows New York local time America/New_York`
5. `NYSE regular trading hours 09:30 ET vs spot FX 17:00 ET rollover`

*(Note: Consulted summaries document market schedules, time-zone mechanics, and learner intent; they do not establish win rates or strategy performance.)*

### Reference Scope
- **CME Group Globex Schedule:** Equity index futures (E-mini S&P 500, E-mini Nasdaq-100) trade nearly 24 hours from **18:00 ET Sunday to 17:00 ET Friday**, pausing Monday–Thursday during a daily **60-minute maintenance break from 17:00 to 18:00 ET** (16:00–17:00 CT). At 18:00 ET the session rolls into the next trade date.
- **NYSE / U.S. Equities Regular Trading Hours (RTH):** Core cash equity open is **09:30 ET** and close is **16:00 ET** on normal trading days, separate from electronic futures and spot FX.
- **Statutory DST Rules (2026):**
  - **United States (`America/New_York`):** Energy Policy Act of 2005 — starts 2nd Sunday in March (**8 March 2026**, EST UTC-5 → EDT UTC-4) and ends 1st Sunday in November (**1 November 2026**, EDT UTC-4 → EST UTC-5).
  - **United Kingdom (`Europe/London`):** Starts last Sunday in March (**29 March 2026**, GMT UTC+0 → BST UTC+1) and ends last Sunday in October (**25 October 2026**, BST UTC+1 → GMT UTC+0).
  - **Mismatch Windows (2026):** **8–28 March 2026** (~3 weeks) and **25 October – 1 November 2026** (1 week). During both mismatch periods, London is only **4 hours** ahead of New York instead of the usual 5 hours.
  - **Non-DST Benchmarks:** **Tokyo (`Asia/Tokyo`, JST)** stays **UTC+9** year-round; **Pakistan (`Asia/Karachi`, PKT)** stays **UTC+5** year-round (meaning NY-to-PKT shifts between +10h in EST winter and +9h in EDT summer).

---

## 2. Beginner-to-Advanced Topic Map

1. **Total Beginner (Global Clock & DST Basics):**
   - Why fixed UTC offsets fail when converting ICT New York times to London, Tokyo, or Pakistan Standard Time (`PKT`, UTC+5).
   - How `America/New_York` automatically toggles EST (UTC-5) and EDT (UTC-4), and why the 4 global FX centers (Sydney, Tokyo, London, New York) rotate liquidity across 24 hours.
2. **Intermediate Practitioner (Session Overlaps & Product Clocks):**
   - **Tokyo–London overlap** and **London–New York overlap** (widely observed 08:00–12:00 ET / 13:00–17:00 GMT in winter): why two major centers operating concurrently compress bid-ask spreads and deepen order-book participation.
   - Separating **Spot FX OTC 24/5** (17:00 ET rollover / spread widening), **CME Globex Futures** (18:00–17:00 ET with 17:00–18:00 ET break), and **NYSE Cash Open** (09:30–16:00 ET).
   - Preserving all **11 legacy paragraphs (19.1–19.4)** distinguishing stated ICT study windows (`20:00–00:00`, `02:00–05:00`, `07:00–10:00`, `08:00–11:00`), index references (`08:30`, `09:30`, `13:30`), and 20-minute macro study windows (`09:50–10:10`).
3. **Advanced Practitioner (Verification Discipline & Traps):**
   - Avoiding hindsight selection inside a time window without logging failed setups and out-of-window controls.
   - Avoiding calendar errors on US/UK DST mismatch weeks, half-day holidays, and 17:00 ET rollover spread spikes.

---

## 3. Competitor Gaps & LearnSMC Editorial Edge

- Many retail blogs hardcode `NY = UTC-5` year-round or state that "London always opens at 03:00 EST," breaking during March and October mismatch weeks and misguiding PKT/JST traders by 1 hour.
- Many tutorials conflate OTC Forex, CME Index Futures, and NYSE Cash Equities into one clock, or claim that 20-minute macros "force algorithmic price delivery."
- LearnSMC pairs strict claims-gate discipline (all 11 baseline paragraphs intact) with an interactive **Global Session Clock & DST Converter** (`tradingSessionsMath.ts`), **7 bespoke 2D/interactive figures**, and **1 Three.js 3D Liquidity Depth Scene** (`data-sess-figure`).

---

## 4. Planned 8 Figures (`data-sess-figure`)

1. `hero` — 24-Hour Global Session Clock Atlas (Sydney, Tokyo, London, NY, Peak Overlap, CME Maintenance Break).
2. `dst` — EST Winter vs. EDT Summer vs. US–UK DST Mismatch Matrix (`UTC`, `London`, `NY`, `Tokyo`, `PKT UTC+5`).
3. `macro` — 20-Minute Macro Bracket Dissection (`xx:50–xx:10`) showing observation filter vs. entry rule separation.
4. `feeds` — Three-Clock Market Split (`CME Globex Futures` vs. `Spot FX OTC Rollover` vs. `NYSE 09:30–16:00 RTH`).
5. `scene` — Motion Study 02 Three.js 3D Session Liquidity & Window Depth Stage (`London-NY Peak Overlap`, `Asian Thin Range`, `CME 17:00 Break`).
6. `sequence` — Interactive 4-Stage Session Liquidity Handoff Simulator (`Asian Range` -> `London Sweep` -> `NY AM Overlap` -> `CME Maintenance Thinning`).
7. `calculator` — Interactive Global Session Clock & DST Converter (`HH:MM` NY + DST regime -> UTC, London, Tokyo JST, Pakistan PKT, active sessions, overlap & CME break status).
8. `checklist` — 3 Time-Filter Failure Branches + 6-Gate Pre-Session Clock Verification Checklist.
