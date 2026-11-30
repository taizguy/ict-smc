# Chapter 40 Research Brief: New York Open, Lunch & Afternoon Models (`id: 61`, merged `id: 51`)

**Date:** 2026-11-30  
**Target Route:** `/learn/ict-lunch-afternoon-session-models/`  
**Curriculum Position:** Position 40 (Part V — Time and Sessions)  
**Primary Keyword:** `new york lunch afternoon session ict`

---

## 1. Core Intraday Session Architecture (America/New_York)

New York equity and index-futures intraday delivery is segmented into distinct observation windows rather than one continuous homogeneous trend. In the ICT framework, each afternoon or midday study inherits the completed structure, range extremes, and objective status from the preceding morning session.

| Window (`America/New_York`) | Role in Framework | Key Structural / Clock Reference | Venue & Operational Distinction |
| :--- | :--- | :--- | :--- |
| **09:30–10:00 / 10:30 AM** | NY Cash Open & First-Hour Range | Morning Opening Range, initial displacement, 09:30–10:30 first-hour range vs. full 09:30–12:00 morning range | NYSE/Nasdaq regular trading hours (RTH) open at 09:30 ET; equity-index futures (ES/NQ) transition from pre-market to cash-backed volume |
| **Post-10:00 AM Swing** | Lunch-Retracement Anchor | First confirmed prominent swing high (after morning drop) or swing low (after morning rally) printed after 10:00 ET | Requires right-side confirmation bars; cannot be selected at the exact minute the extreme prints (e.g., 10:12 ET) |
| **11:50–12:10 ET** | NY Lunch Opening Macro | Transition macro entering midday equilibrium or pullback | Time filter only; specifies when to observe liquidity sweeps or rebalances, not directional bias |
| **12:00–13:00 / 13:30 ET** | NY Lunch Hour | Midday consolidation, range compression (e.g., 116–119), or retracement toward post-10:00 swing | Lunch is not automatically a reversal; continuation and persistent balance remain valid outcomes |
| **13:10–13:30 ET** | Pre-PM Opening Macro | Macro preceding the afternoon cash resumption | Useful for observing midday range raids before 13:30 ET |
| **13:30–14:00 ET** | Afternoon Opening Range | New PM observation window & potential First Presented Afternoon FVG | Morning arrays do not automatically invert at 13:30; carry forward morning ranges and test conditional role changes |
| **14:50–15:10 ET** | Afternoon / Final-Hour Macro | Late-session displacement or objective completion window | Shorter remaining horizon; requires explicit expiry before replay |
| **15:45–16:00 ET** | ICT MOC Study Window | Late cash-equity positioning and imbalance window | Distinct from official exchange auction cutoffs; verify venue-specific rules |
| **15:50 ET (Official)** | NYSE & Nasdaq MOC/LOC Cutoff | Official NYSE (15:50 ET) and Nasdaq (15:50 ET) cutoff for Market-on-Close / Limit-on-Close orders | Imbalance dissemination / regulatory freeze period runs 15:50–16:00 ET prior to the 16:00 ET closing cross |
| **16:00 ET vs. 17:00 ET** | Cash Close vs. Globex Daily Break | U.S. cash equities close at 16:00 ET (13:00 ET on scheduled early-close days); CME Equity Index Futures pause 17:00–18:00 ET | Futures continue trading during 16:00–17:00 ET after cash stocks close (including a brief 16:15–16:30 or settlement reference depending on product specifications) |

---

## 2. Exchange Calendar & Closing Mechanics Verification

1. **NYSE & Nasdaq Closing Auction Rules:**
   - Standard U.S. equity core session: **09:30–16:00 ET** (Eastern Time, adjusting for EST/EDT via `America/New_York`).
   - **15:50 ET MOC/LOC Cutoff:** On NYSE, MOC and LOC orders must generally be entered, modified, or cancelled before **15:50 ET** (unless offsetting a published imbalance under exchange rules). Nasdaq similarly enforces a **15:50 ET** cutoff for standard MOC/LOC orders, publishing Net Order Imbalance Indicator (NOII) data from 15:50 ET into the 16:00 ET Closing Cross.
   - **Early-Close Days:** Ahead of major U.S. holidays (e.g., day before Independence Day, Black Friday, Christmas Eve), NYSE and Nasdaq cash sessions close at **13:00 ET**, shifting the closing auction cutoff to **12:50 ET**.
2. **CME Equity Index Futures (ES, NQ, MES, MNQ):**
   - CME Globex equity-index futures trade nearly 24 hours from Sunday 18:00 ET through Friday 17:00 ET, with a daily **60-minute maintenance break from 17:00 to 18:00 ET**.
   - Consequently, **16:00 ET is the U.S. cash equity close, not the futures market halt**. Futures price action between 16:00 ET and 17:00 ET reacts to after-hours equity earnings, closing-cross adjustments, and thinner order-book depth.

---

## 3. Pedagogical Gaps in Competitor ICT Lunch / PM Articles

1. **Hindsight Anchor Selection:** Many tutorials label the lowest midday trough as "the post-10:00 swing" after seeing the 14:00 rally. They omit **right-side confirmation lag** (a high at 10:12 ET is not confirmed at 10:12 ET).
2. **Conflating Macros with Entry Signals:** Competitor summaries often treat `11:50–12:10` or `14:50–15:10` as directional triggers rather than pure time windows requiring pre-existing structural context.
3. **Ignoring Morning Objective Completion:** Traders hunt for afternoon continuation FVGs blindly without checking whether the morning (`100 -> 120`) already exhausted the daily draw on liquidity vs. stalled midway (`100 -> 108` with `120` still open).
4. **Conflating ICT MOC Study Windows with Exchange Auctions:** Calling `15:45–16:00 ET` "the MOC" ignores the real **15:50 ET** exchange order-entry cutoff, early-close calendars, and post-16:00 futures continuity.
5. **Missing Intraday Expiry Discipline:** Without an explicit time-based exit (`15:55` vs. `13:35`), learners convert failed late-day setups into unplanned overnight holds.

---

## 4. Preservation Checklist for Static Verification

- **13 Verbatim Baseline Paragraphs:** `61.1` (1), `61.2` (1), `61.3` (1), `61.4` (1), `61.5` (2), `51.1`–`51.7` (7).
- **7 Exact Unprefixed M26 `<h2>` Titles:**
  - `How does ICT study lunch and afternoon delivery?` (`id="merged-51"`)
  - `How to study ICT lunch and afternoon delivery step by step`
  - `ICT lunch and afternoon delivery: a worked example`
  - `When the ICT lunch and afternoon delivery interpretation fails`
  - `Check whether the morning objective has already been reached`
  - `Compare an afternoon break with its failed version`
  - `A later-session idea needs an expiry`
- **5 Verbatim M26 FAQs first** + 5 new AEO FAQs = 10 FAQs (`#ny-lunch-afternoon-faq`).
- **8 Distinct `data-ny-figure` Components:** `hero`, `post-ten`, `scene`, `sequence`, `branches`, `checklist`, `objective-context`, `calculator`.
- **Strict Claims Gate:** Zero uses of `guarantee`/`guaranteed`/`guarantees`/`always reverse`/`always fill`/`win rate`.
