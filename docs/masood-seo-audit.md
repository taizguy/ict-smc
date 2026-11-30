# Masood Academy SEO & Content Audit

**Audit Date:** 2026-11-30  
**Scope (Read-Only):** `src/data/masoodData.ts`, `src/data/masoodNewPlaylists.ts`, `scripts/seo-content.ts`, `scripts/prerender.ts`, `src/components/MasoodLecturePage.tsx`, `src/utils/searchMetadata.ts`, `src/data/searchTopics.ts`, `src/data/audit4LectureDescriptions.json`, and `src/components/masood/`

## Executive Summary & Metadata Generation Architecture

- **Catalog Totals:** **6 playlists**, **118 lectures**.
- **Heading (`<h1>`) Generation:** Both [`MasoodLecturePage.tsx`](../src/components/MasoodLecturePage.tsx#L24) and [`scripts/seo-content.ts`](../scripts/seo-content.ts#L266) compute `<h1>` via `studyTopics['/masood/lectures/' + lecture.id + '/'] || conciseHeading(lecture.title)`. All **118/118** lectures have reviewed entries in `src/data/searchTopics.ts`.
- **Title Tag (`<title>`) Generation:** [`scripts/prerender.ts`](../scripts/prerender.ts#L1576) initializes `title` to `${lec.title} — Trader Abdullah Masood | LearnSMC`, then [`scripts/seo-content.ts`](../scripts/seo-content.ts#L263) passes it through `searchTitle(r.title, path)` in `src/utils/searchMetadata.ts`. Because `studyTopics[path]` takes precedence over `primaryTopic(value)` and all 118 entries fit within the 60-character / 520px editorial budget without truncation, **`<title>` (excluding ` | LearnSMC`) is identical to `<h1>` for 118/118 lectures**.
- **Meta Description & Schema:** [`scripts/seo-content.ts`](../scripts/seo-content.ts#L264-L265) runs `searchDescription(...)`, which matches all **118/118** lectures against reviewed summaries in `src/data/audit4LectureDescriptions.json` and synchronizes `LearningResource.description` to match.
- **Raw Episodic Title Leakage:** Although `<h1>` and `<title>` are cleanly rewritten via `studyTopics`, the raw episodic `lecture.title` (`LEC N:`, `EP N:`, `SESSION N:`) is still emitted verbatim in:
  - `LearningResource.name` and `citation.name` JSON-LD (`scripts/seo-content.ts:190, 193`)
  - Playlist directory anchor text (`scripts/seo-content.ts:168-169`) and hub directory anchor text (`scripts/seo-content.ts:182`)
  - Hub lecture cards (`src/components/masood/MasoodAcademyView.tsx:384`) and "Continue this series" links (`src/components/MasoodLecturePage.tsx:41`)
- **Thin Content Warning:** **118 / 118** lectures have fewer than 350 total words across the 7 audited fields (`min = 56`, `max = 339`). The `syndicate` series (44 lectures) is severely thin (`min = 56`, `max = 149`, `avg = 76`), with **43 / 44** missing `bilingualNotes`.

### Playlist-Level Word Count Summary

| Playlist `id` | Badge / Series | Lectures | Min Words | Avg Words | Max Words | `< 350` Words | Missing `bilingualNotes` |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| `beginners` | Beginner Foundations | 8 | 244 | 280 | 317 | 8 | 4 |
| `advanced` | Advanced SMC Protocol | 19 | 210 | 257 | 339 | 19 | 18 |
| `daily_bias` | Mastery Mentorship | 19 | 184 | 239 | 290 | 19 | 19 |
| `godfather` | Private Sanctum | 9 | 151 | 177 | 212 | 9 | 6 |
| `psychology` | Psychology & Risk | 19 | 125 | 148 | 210 | 19 | 17 |
| `syndicate` | Live Mentorship | 44 | 56 | 76 | 149 | 44 | 43 |

## 1. Complete 118-Lecture Audit Table

Word counts sum whitespace-delimited tokens across `shortSummary`, `keyTakeaways`, `coreRules`, `tradingChecklist`, `commonMistakes`, `practicalExercise`, and `bilingualNotes`.

| # | `id` | `playlistType` | Original `title` | Generated `<h1>` | Generated `<title>` | Total Words |
| :---: | :--- | :--- | :--- | :--- | :--- | :---: |
| 1 | `masood-beg-1` | `beginners` | LEC 1: What is TradingView? How to Use it for Free for SMC & ICT Trading | TradingView Setup for ICT & SMC Study | TradingView Setup for ICT & SMC Study \| LearnSMC | 244 |
| 2 | `masood-beg-2` | `beginners` | LEC 2: What is Buy/Long & Sell Short in Trading? Complete Order Execution Guide | Long, Short, Market, Limit & Stop Orders | Long, Short, Market, Limit & Stop Orders \| LearnSMC | 294 |
| 3 | `masood-beg-3` | `beginners` | LEC 3: What are Trading Candlesticks? Anatomy, OHLC & Buying/Selling Pressure | Candlesticks: OHLC, Bodies & Wicks | Candlesticks: OHLC, Bodies & Wicks \| LearnSMC | 267 |
| 4 | `masood-beg-4` | `beginners` | LEC 4: What is an Economic Calendar in Trading? Navigating Red Folders & High-Impact Events | Using an Economic Calendar | Using an Economic Calendar \| LearnSMC | 272 |
| 5 | `masood-beg-5` | `beginners` | LEC 5: What is Trading Timeframe? Top-Down Multi-Timeframe Alignment & Fractality | Choosing a Trading Timeframe | Choosing a Trading Timeframe \| LearnSMC | 272 |
| 6 | `masood-beg-6` | `beginners` | LEC 6: Master Trading Sessions: Forex, Stock Market, Crypto & ICT Killzones | Trading Sessions: London & New York | Trading Sessions: London & New York \| LearnSMC | 317 |
| 7 | `masood-beg-7` | `beginners` | LEC 7: What is Swing High & Swing Low? Fractal Structure, BOS & Market Structure Shifts | Swing Highs & Swing Lows | Swing Highs & Swing Lows \| LearnSMC | 287 |
| 8 | `masood-beg-8` | `beginners` | LEC 8: What are Pips in Forex vs. Handles/Points in the Stock Market? Quantifying Risk & Rewards | Forex Pips vs. Futures Points | Forex Pips vs. Futures Points \| LearnSMC | 288 |
| 9 | `masood-adv-1` | `advanced` | LEC 1: Why I Trade US Stock Market (US100/NQ/ES) Instead of Forex or Crypto | US Stock Market: Structure & Sessions | US Stock Market: Structure & Sessions \| LearnSMC | 246 |
| 10 | `masood-adv-2` | `advanced` | LEC 2: How I Predicted the Daily Candle with 100% Accuracy: The 4 Daily Phases | Daily Candle Bias: Reviewing Accuracy Claims | Daily Candle Bias: Reviewing Accuracy Claims \| LearnSMC | 339 |
| 11 | `masood-adv-3` | `advanced` | LEC 3: Full Trading Roadmap: Moving from Confused Beginner to Consistent Trader | A Trading Study Roadmap | A Trading Study Roadmap \| LearnSMC | 230 |
| 12 | `masood-adv-4` | `advanced` | LEC 4: Never Trade After Big Moves! What is Consolidation in Trading? The Expansion-Consolidation Cycle | Consolidation After Large Price Moves | Consolidation After Large Price Moves \| LearnSMC | 253 |
| 13 | `masood-adv-5` | `advanced` | LEC 5: How I Predict the Market? Average Daily Range (ADR) & Inside Day Profiling | Market Bias & Conditional Scenarios | Market Bias & Conditional Scenarios \| LearnSMC | 244 |
| 14 | `masood-adv-6` | `advanced` | LEC 6: Why Retail Support and Resistance Fails: Algorithmic Market Makers Explained | Support, Resistance & Liquidity | Support, Resistance & Liquidity \| LearnSMC | 280 |
| 15 | `masood-adv-7` | `advanced` | LEC 7: Why Supply/Demand & Retail Order Blocks Don’t Work? Algorithmic Truths | Supply, Demand & Order Block Definitions | Supply, Demand & Order Block Definitions \| LearnSMC | 274 |
| 16 | `masood-adv-8` | `advanced` | LEC 8: FOMC News Trading Strategy: How to Predict the FOMC with 100% Accuracy (Parts 1, 2, 3) | FOMC Event Risk & Trading Scenarios | FOMC Event Risk & Trading Scenarios \| LearnSMC | 272 |
| 17 | `masood-adv-10` | `advanced` | LEC 10: I Predicted Every 1-Minute Candle Live! Learn How to Use Algorithm in Trading | One-Minute Candle Analysis: A Case Study | One-Minute Candle Analysis: A Case Study \| LearnSMC | 252 |
| 18 | `masood-adv-11` | `advanced` | LEC 11: Algorithmic Trading Course: Everything You Need to Know About IPDA | Algorithmic Trading: ICT Study Notes | Algorithmic Trading: ICT Study Notes \| LearnSMC | 229 |
| 19 | `masood-adv-12` | `advanced` | LEC 12: ICT “Seek and Destroy Profile” Live Prediction and Explanation | Seek-and-Destroy Session Profiles | Seek-and-Destroy Session Profiles \| LearnSMC | 291 |
| 20 | `masood-adv-13` | `advanced` | LEC 13: Live Trading US100 with 100% Accuracy: Complete Execution Breakdown | US100 Execution: Reviewing Accuracy Claims | US100 Execution: Reviewing Accuracy Claims \| LearnSMC | 251 |
| 21 | `masood-adv-14` | `advanced` | LEC 14: ICT Daily Bias Trading Strategy: Complete Course (Part 1) | ICT Daily Bias: Chart Study | ICT Daily Bias: Chart Study \| LearnSMC | 281 |
| 22 | `masood-adv-15` | `advanced` | LEC 15: How to Trade ICT High Resistance Liquidity Run (HRLR) vs Low Resistance Liquidity Run (LRLR) | High-Resistance Liquidity Run Study | High-Resistance Liquidity Run Study \| LearnSMC | 265 |
| 23 | `masood-adv-16` | `advanced` | LEC 16: How to Avoid LOSSES in Trading? ICT Seek and Destroy Profile & Smart Money Traps | Trading Losses & Process Review | Trading Losses & Process Review \| LearnSMC | 260 |
| 24 | `masood-adv-17` | `advanced` | LEC 17: Learn How I Predicted the Seek-and-Destroy Day Live with 100% Accuracy | Prediction Claims & Chart Evidence | Prediction Claims & Chart Evidence \| LearnSMC | 211 |
| 25 | `masood-adv-19` | `advanced` | LEC 19: ICT SMC Daily Bias Trading Strategy Full Course (Part 2) | ICT & SMC Daily Bias: Full Study Guide | ICT & SMC Daily Bias: Full Study Guide \| LearnSMC | 222 |
| 26 | `masood-adv-20` | `advanced` | LEC 20: ICT P/D Array Matrix Live Teaching / Trading in Hindi / Urdu | ICT PD Array Matrix: Video Study Notes | ICT PD Array Matrix: Video Study Notes \| LearnSMC | 278 |
| 27 | `masood-adv-21` | `advanced` | LEC 21: ICT SMC Trading Strategy Full Course: The Complete Institutional Blueprint | ICT & SMC Strategy: Conditions & Limits | ICT & SMC Strategy: Conditions & Limits \| LearnSMC | 210 |
| 28 | `masood-db-1` | `daily_bias` | LEC 1: Deep Dive Into ICT SMC Weekly / Daily Bias Part 3 | Weekly & Daily Bias: ICT Study Notes | Weekly & Daily Bias: ICT Study Notes \| LearnSMC | 270 |
| 29 | `masood-db-3` | `daily_bias` | LEC 3: How to Find Daily Bias ICT/SMC: Live Analysis of US Stock Indices | Finding Daily Bias with ICT & SMC | Finding Daily Bias with ICT & SMC \| LearnSMC | 201 |
| 30 | `masood-db-4` | `daily_bias` | LEC 4: FOMC-Day 2025 ICT Daily Bias Mentorship | FOMC-Day 2025: Daily Bias Study | FOMC-Day 2025: Daily Bias Study \| LearnSMC | 184 |
| 31 | `masood-db-5` | `daily_bias` | LEC 5: ICT Optimal Trade Entry (OTE) for Daily Bias | Daily Bias & Optimal Trade Entry (OTE) | Daily Bias & Optimal Trade Entry (OTE) \| LearnSMC | 240 |
| 32 | `masood-db-6` | `daily_bias` | LEC 6: ICT Volume Imbalance, Seasonal Tendencies & Daily Bias Shift | Volume Imbalance & Seasonal Context | Volume Imbalance & Seasonal Context \| LearnSMC | 268 |
| 33 | `masood-db-7` | `daily_bias` | LEC 7: ICT IPDA Data Ranges (20, 40, 60 Day Lookback) & Liquidity Voids | IPDA Data Ranges: 20, 40 & 60 Days | IPDA Data Ranges: 20, 40 & 60 Days \| LearnSMC | 242 |
| 34 | `masood-db-8` | `daily_bias` | LEC 8: Algorithmic Trading Bias Complete Course: The Rule-Based Blueprint | Trading Bias: Building a Conditional View | Trading Bias: Building a Conditional View \| LearnSMC | 200 |
| 35 | `masood-db-9` | `daily_bias` | LEC 9: How to Trade with 100% Accuracy? ICT SMC Master Risk & Execution Guidelines | Trade Accuracy Claims: A Critical Review | Trade Accuracy Claims: A Critical Review \| LearnSMC | 228 |
| 36 | `masood-db-11` | `daily_bias` | LEC 11: Intermarket Relationship: DXY vs US Indices vs EUR/USD | Intermarket Relationships & Bias | Intermarket Relationships & Bias \| LearnSMC | 221 |
| 37 | `masood-db-12` | `daily_bias` | LEC 12: ICT Algorithmic Price Delivery Continuum: The Perpetual Market Loop | Algorithmic Price Delivery Continuum | Algorithmic Price Delivery Continuum \| LearnSMC | 209 |
| 38 | `masood-db-13` | `daily_bias` | LEC 13: Deep Dive Into ICT Liquidity & Inefficiency: BSL, SSL & Imbalances | Liquidity & Inefficiency: Bias Study | Liquidity & Inefficiency: Bias Study \| LearnSMC | 254 |
| 39 | `masood-db-14` | `daily_bias` | LEC 14: ICT Lower Timeframe Entry Technique With Daily Bias | Lower-Timeframe Entry Conditions | Lower-Timeframe Entry Conditions \| LearnSMC | 231 |
| 40 | `masood-db-15` | `daily_bias` | LEC 15: SMT Divergence: Smart Money Technique Masterclass | SMT Divergence: Smart Money Technique | SMT Divergence: Smart Money Technique \| LearnSMC | 281 |
| 41 | `masood-db-16` | `daily_bias` | LEC 16: Mastering Market Traps: Engineered Liquidity & Fake MSS | Market Traps & Inducement | Market Traps & Inducement \| LearnSMC | 244 |
| 42 | `masood-db-17` | `daily_bias` | LEC 17: Master Tape Reading: Learn How to Read Order Flow (ICT MMXM) | Tape Reading: Observations & Limits | Tape Reading: Observations & Limits \| LearnSMC | 260 |
| 43 | `masood-db-18` | `daily_bias` | LEC 18: Learn How to Predict the Market with 100% Accuracy: Advanced Order Flow Confluence | Market Prediction Claims: Study Notes | Market Prediction Claims: Study Notes \| LearnSMC | 215 |
| 44 | `masood-db-19` | `daily_bias` | LEC 19: Read the Tape Like Wall Street Traders: Real-Time Order Flow & Tape Reading Discipline | Tape Reading & Price Delivery | Tape Reading & Price Delivery \| LearnSMC | 241 |
| 45 | `masood-db-20` | `daily_bias` | LEC 20: Learn ICT Scout Sniper Precision Trading: 100% Accuracy & Asymmetric Risk:Reward | ICT Scout Sniper: Entry Conditions | ICT Scout Sniper: Entry Conditions \| LearnSMC | 290 |
| 46 | `masood-db-fomc-special` | `daily_bias` | Bonus Masterclass: How I Predicted the FOMC Crash? ICT SMC Live Case Study | FOMC Risk & Daily Bias: Bonus Study | FOMC Risk & Daily Bias: Bonus Study \| LearnSMC | 268 |
| 47 | `masood-gf-1` | `godfather` | EP 1: Inner Musings of The Godfather's Sanctum – The Mind of an Operator | Trading Mindset: The Operator Perspective | Trading Mindset: The Operator Perspective \| LearnSMC | 182 |
| 48 | `masood-gf-2` | `godfather` | EP 2: The Discipline of Silence & Capital Defense | Discipline & Capital Preservation | Discipline & Capital Preservation \| LearnSMC | 171 |
| 49 | `masood-gf-3` | `godfather` | EP 3: The Architecture of Longevity & Account Security | Trading Longevity & Account Security | Trading Longevity & Account Security \| LearnSMC | 170 |
| 50 | `masood-gf-4` | `godfather` | EP 4: Tales Beyond the Charts – Lifestyle & Mindset Calibration | Life Beyond Charts: Lifestyle & Mindset | Life Beyond Charts: Lifestyle & Mindset \| LearnSMC | 151 |
| 51 | `masood-gf-5` | `godfather` | EP 5: The Morning Routine of a Professional Market Operator | Building a Morning Trading Routine | Building a Morning Trading Routine \| LearnSMC | 179 |
| 52 | `masood-gf-6` | `godfather` | EP 6: Dealing with Solitude, Emotional Equilibrium & Patient Execution | Solitude, Emotions & Patient Execution | Solitude, Emotions & Patient Execution \| LearnSMC | 169 |
| 53 | `masood-gf-7` | `godfather` | EP 7: The True Nature of Market Liquidity & Algorithm Purpose | Liquidity: Observations vs. Explanations | Liquidity: Observations vs. Explanations \| LearnSMC | 177 |
| 54 | `masood-gf-8` | `godfather` | EP 8: The Psychological Shift from Gambler to Business Operator | From Gambling Habits to a Trading Process | From Gambling Habits to a Trading Process \| LearnSMC | 183 |
| 55 | `masood-gf-9` | `godfather` | EP 9: The Godfather’s Charter – Lifetime Rules of the Sanctum | Long-Term Trading Rules & Discipline | Long-Term Trading Rules & Discipline \| LearnSMC | 212 |
| 56 | `masood-psy-1` | `psychology` | LEC 1: The Psychology of Professional Execution vs Retail FOMO | Trading Psychology & Execution | Trading Psychology & Execution \| LearnSMC | 163 |
| 57 | `masood-psy-2` | `psychology` | LEC 2: Capital Preservation & Risk Modeling for Prop Firm Accounts | Capital Preservation & Risk Models | Capital Preservation & Risk Models \| LearnSMC | 146 |
| 58 | `masood-psy-3` | `psychology` | LEC 3: How to Overcome Revenge Trading & Managing Losing Streaks | Recognizing Revenge Trading | Recognizing Revenge Trading \| LearnSMC | 156 |
| 59 | `masood-psy-4` | `psychology` | LEC 4: The 1% Rule & Asymmetric Risk-to-Reward Geometry | The 1% Rule & Asymmetric Risk-Reward | The 1% Rule & Asymmetric Risk-Reward \| LearnSMC | 177 |
| 60 | `masood-psy-5` | `psychology` | LEC 5: Prop Firm Challenge Mechanics: Passing & Keeping Funded Accounts | Prop Firm Challenges: Rules & Risk | Prop Firm Challenges: Rules & Risk \| LearnSMC | 139 |
| 61 | `masood-psy-6` | `psychology` | LEC 6: Dealing with Trading Anxiety, Over-leveraging & Heart Rate Spikes | Managing Trading Anxiety | Managing Trading Anxiety \| LearnSMC | 147 |
| 62 | `masood-psy-7` | `psychology` | LEC 7: Trade Logging & The Daily Post-Mortem Journaling System | Trade Journals & Post-Session Review | Trade Journals & Post-Session Review \| LearnSMC | 131 |
| 63 | `masood-psy-8` | `psychology` | LEC 8: Developing the Patient Hunter Mentality – Waiting for the Setup | Patience & Selective Trading | Patience & Selective Trading \| LearnSMC | 148 |
| 64 | `masood-psy-9` | `psychology` | LEC 9: Trading Psychology Full Course (Hindi/Urdu Masterclass) | Trading Psychology: Hindi/Urdu Study Notes | Trading Psychology: Hindi/Urdu Study Notes \| LearnSMC | 142 |
| 65 | `masood-psy-10` | `psychology` | LEC 10: The Illusion of Easy Money – Demolishing Retail Get-Rich-Quick Traps | The Illusion of Easy Trading Money | The Illusion of Easy Trading Money \| LearnSMC | 125 |
| 66 | `masood-psy-11` | `psychology` | LEC 11: The Psychology of Scaling: Moving from 1 Micro to 10 Mini Contracts | Position Scaling & Trading Psychology | Position Scaling & Trading Psychology \| LearnSMC | 132 |
| 67 | `masood-psy-12` | `psychology` | LEC 12: Cognitive Biases: Anchoring, Recency Bias & Confirmation Delusion | Cognitive Biases in Trading | Cognitive Biases in Trading \| LearnSMC | 134 |
| 68 | `masood-psy-13` | `psychology` | LEC 13: The Daily Routine: Pre-Market Preparation, Execution & Hard Stop Shutdown | A Daily Trading Study Routine | A Daily Trading Study Routine \| LearnSMC | 135 |
| 69 | `masood-psy-14` | `psychology` | LEC 14: How to Handle Green Days: Preventing Ego Expansion & Profit Gifting | Reviewing Profitable Trading Days | Reviewing Profitable Trading Days \| LearnSMC | 148 |
| 70 | `masood-psy-15` | `psychology` | LEC 15: Over-Trading Detox: Rules to Take Only 3–5 High-Quality Setups Per Week | Overtrading: Recognizing the Pattern | Overtrading: Recognizing the Pattern \| LearnSMC | 125 |
| 71 | `masood-psy-16` | `psychology` | LEC 16: ICT Model 2022: Everything You Need to Know (The Mechanical Execution Model) | ICT 2022 Model: Psychology & Execution | ICT 2022 Model: Psychology & Execution \| LearnSMC | 176 |
| 72 | `masood-psy-17` | `psychology` | LEC 17: Mastering Execution Timing: London Open vs New York AM Killzone | Execution Timing & Patience | Execution Timing & Patience \| LearnSMC | 156 |
| 73 | `masood-psy-18` | `psychology` | LEC 18: Risk Management Rules for Volatile Geopolitical Markets | Risk Rules for Volatile Sessions | Risk Rules for Volatile Sessions \| LearnSMC | 130 |
| 74 | `masood-psy-19` | `psychology` | LEC 19: How to Trade Gold (XAUUSD) with ICT Smart Money Concepts | Gold (XAUUSD): ICT Study Notes | Gold (XAUUSD): ICT Study Notes \| LearnSMC | 210 |
| 75 | `masood-syn-1` | `syndicate` | SESSION 1: Live Trading US100 / NASDAQ SMC ICT Concepts (Cash Open Precision) | US100 Cash Open: Chart Study | US100 Cash Open: Chart Study \| LearnSMC | 138 |
| 76 | `masood-syn-2` | `syndicate` | SESSION 2: Live US100 Tape Reading – Identifying the True Judas Swing vs Expansion | US100 Judas Swing vs. Expansion | US100 Judas Swing vs. Expansion \| LearnSMC | 90 |
| 77 | `masood-syn-3` | `syndicate` | SESSION 3: New York AM Open Execution – 09:30 AM Opening Bell Momentum | New York 9:30 AM Opening Momentum | New York 9:30 AM Opening Momentum \| LearnSMC | 58 |
| 78 | `masood-syn-4` | `syndicate` | SESSION 4: Live Order Flow & Reading Displacement Gaps on the 1-Minute Chart | One-Minute Displacement & Order Flow | One-Minute Displacement & Order Flow \| LearnSMC | 57 |
| 79 | `masood-syn-5` | `syndicate` | SESSION 5: Navigating Pre-Market High & Low Sweeps with the 15-Minute Narrative | Pre-Market High & Low Sweeps | Pre-Market High & Low Sweeps \| LearnSMC | 67 |
| 80 | `masood-syn-6` | `syndicate` | SESSION 6: Live Trade Execution: Catching the Institutional Liquidity Run | Liquidity Runs: Execution Case Study | Liquidity Runs: Execution Case Study \| LearnSMC | 62 |
| 81 | `masood-syn-7` | `syndicate` | SESSION 7: Reading Volume Imbalances vs Fair Value Gaps in Real-Time | Volume Imbalance vs. Fair Value Gaps | Volume Imbalance vs. Fair Value Gaps \| LearnSMC | 60 |
| 82 | `masood-syn-8` | `syndicate` | SESSION 8: High-Probability Silver Bullet Trades between 10:00 AM - 11:00 AM | Silver Bullet: The 10–11 AM Window | Silver Bullet: The 10–11 AM Window \| LearnSMC | 83 |
| 83 | `masood-syn-9` | `syndicate` | SESSION 9: Live Analysis of SMT Divergence between NQ and ES at Key Inflection Levels | NQ & ES SMT Divergence Case Study | NQ & ES SMT Divergence Case Study \| LearnSMC | 74 |
| 84 | `masood-syn-10` | `syndicate` | SESSION 10: Managing Running Positions: Partial Take Profits vs Trail to Breakeven | Partial Profits vs. Breakeven Stops | Partial Profits vs. Breakeven Stops \| LearnSMC | 79 |
| 85 | `masood-syn-11` | `syndicate` | SESSION 11: Live Tape Reading in Low-Volume Consolidations – Why Staying Flat is Winning | Low-Volume Consolidation & Staying Flat | Low-Volume Consolidation & Staying Flat \| LearnSMC | 78 |
| 86 | `masood-syn-12` | `syndicate` | SESSION 12: Dissecting the 00:00 NY Midnight Open as the Equilibrium Dividing Line | New York Midnight Open & Range Context | New York Midnight Open & Range Context \| LearnSMC | 90 |
| 87 | `masood-syn-13` | `syndicate` | SESSION 13: Live US100 Bearish Order Block Mitigation & Sell-Off Continuation | US100 Bearish Order Block Mitigation | US100 Bearish Order Block Mitigation \| LearnSMC | 73 |
| 88 | `masood-syn-14` | `syndicate` | SESSION 14: Reading Algorithmic Repricing During Red Folder CPI & PPI Release | CPI & PPI Release Volatility | CPI & PPI Release Volatility \| LearnSMC | 80 |
| 89 | `masood-syn-15` | `syndicate` | SESSION 15: Live Trading & Teaching US100 – Structural Shift After Liquidity Purge | US100 Structure Shift After a Sweep | US100 Structure Shift After a Sweep \| LearnSMC | 67 |
| 90 | `masood-syn-16` | `syndicate` | SESSION 16: Live US500 & US100 Correlation: When ES Leads and NQ Follows | ES & NQ: Correlation and Lead-Lag | ES & NQ: Correlation and Lead-Lag \| LearnSMC | 72 |
| 91 | `masood-syn-17` | `syndicate` | SESSION 17: Live Institutional Entry Drills: Limit Orders vs Stop Limit Precision | Limit vs. Stop-Limit Order Assumptions | Limit vs. Stop-Limit Order Assumptions \| LearnSMC | 56 |
| 92 | `masood-syn-18` | `syndicate` | SESSION 18: Recognizing Seek & Destroy Days Live – Protecting Capital in Dual Sweeps | Dual Sweeps & Seek-and-Destroy Sessions | Dual Sweeps & Seek-and-Destroy Sessions \| LearnSMC | 77 |
| 93 | `masood-syn-19` | `syndicate` | SESSION 19: The 08:30 AM News Reversal Setup: Fading Initial Knee-Jerk Algorithmic Moves | 8:30 AM News Reversal Case Study | 8:30 AM News Reversal Case Study \| LearnSMC | 78 |
| 94 | `masood-syn-20` | `syndicate` | SESSION 20: Optimal Trade Entry (OTE 62%-79%) Applied Live on NASDAQ Futures | NASDAQ Futures: 62–79% OTE Study | NASDAQ Futures: 62–79% OTE Study \| LearnSMC | 70 |
| 95 | `masood-syn-21` | `syndicate` | SESSION 21: High-Resistance Liquidity Runs (HRLR) vs Low-Resistance Liquidity Runs (LRLR) | High- vs. Low-Resistance Liquidity Runs | High- vs. Low-Resistance Liquidity Runs \| LearnSMC | 79 |
| 96 | `masood-syn-22` | `syndicate` | SESSION 22: Identifying the Institutional Draw on Liquidity on the 1-Hour Chart | One-Hour Liquidity Reference Levels | One-Hour Liquidity Reference Levels \| LearnSMC | 81 |
| 97 | `masood-syn-23` | `syndicate` | SESSION 23: Live Trading Tape Reading: Spotting Failed Breakouts & Trapped Retail | Failed Breakouts & Trapped-Order Claims | Failed Breakouts & Trapped-Order Claims \| LearnSMC | 58 |
| 98 | `masood-syn-24` | `syndicate` | SESSION 24: Afternoon Session Tactics: Trading the 13:30 - 15:00 PM PM Killzone | Afternoon Session: 1:30–3 PM New York | Afternoon Session: 1:30–3 PM New York \| LearnSMC | 74 |
| 99 | `masood-syn-25` | `syndicate` | SESSION 25: Live Multi-Timeframe Alignment: Weekly Profile to 1-Minute Execution | Weekly Context to One-Minute Execution | Weekly Context to One-Minute Execution \| LearnSMC | 79 |
| 100 | `masood-syn-26` | `syndicate` | SESSION 26: Live Trading Low-News AM Session & Interactive Q/A Masterclass | Low-News Morning Session Study | Low-News Morning Session Study \| LearnSMC | 73 |
| 101 | `masood-syn-27` | `syndicate` | SESSION 27: Tape Reading the Lunch Hour Dead Zone: Why Smart Money Steps Away | Lunch-Hour Tape Reading & Inactivity | Lunch-Hour Tape Reading & Inactivity \| LearnSMC | 87 |
| 102 | `masood-syn-28` | `syndicate` | SESSION 28: Live US100 Reversal: Combining SMT Divergence with Inversion FVG | US100 Reversal: SMT & Inversion FVG | US100 Reversal: SMT & Inversion FVG \| LearnSMC | 78 |
| 103 | `masood-syn-29` | `syndicate` | SESSION 29: Daily Bias Validation: Checking Whether Previous Day High Was Target | Daily Bias & the Previous Day High | Daily Bias & the Previous Day High \| LearnSMC | 90 |
| 104 | `masood-syn-30` | `syndicate` | SESSION 30: Live Market Maker Buy Model (MMBM) Identification from Origin to Curve | Market Maker Buy Model (MMBM) Study | Market Maker Buy Model (MMBM) Study \| LearnSMC | 79 |
| 105 | `masood-syn-31` | `syndicate` | SESSION 31: Spotting Hidden Liquidity Pools Inside Old Consolidation Ranges | Liquidity References in Old Ranges | Liquidity References in Old Ranges \| LearnSMC | 61 |
| 106 | `masood-syn-32` | `syndicate` | SESSION 32: Live Execution Review: Analyzing Winner & Breakeven Trades with Precision | Winner & Breakeven Trade Review | Winner & Breakeven Trade Review \| LearnSMC | 71 |
| 107 | `masood-syn-33` | `syndicate` | SESSION 33: Trading Friday Sessions: Weekly Range Completion & Profit Taking Traps | Friday Sessions & Weekly Range Review | Friday Sessions & Weekly Range Review \| LearnSMC | 74 |
| 108 | `masood-syn-34` | `syndicate` | SESSION 34: Live Tape Reading: When the Algorithm Reprices into Deep Discount | Deep Discount: Tape-Reading Case Study | Deep Discount: Tape-Reading Case Study \| LearnSMC | 67 |
| 109 | `masood-syn-35` | `syndicate` | SESSION 35: The Institutional Dealing Range: Premium/Discount Equilibrium Live Rules | Dealing Ranges: Premium & Discount | Dealing Ranges: Premium & Discount \| LearnSMC | 81 |
| 110 | `masood-syn-36` | `syndicate` | SESSION 36: Live US100 Scalping: Exploiting 5-Minute Fair Value Gaps within Killzone | US100 Scalping & Five-Minute FVGs | US100 Scalping & Five-Minute FVGs \| LearnSMC | 58 |
| 111 | `masood-syn-37` | `syndicate` | SESSION 37: Real-Time SMT Identification Across NQ, ES, and YM (Dow Futures) | SMT Across NQ, ES & YM Futures | SMT Across NQ, ES & YM Futures \| LearnSMC | 65 |
| 112 | `masood-syn-38` | `syndicate` | SESSION 38: Live Trading NFP & FOMC Days: The 3-Phase Algorithmic Trap Dissection | NFP & FOMC: Three-Phase Case Study | NFP & FOMC: Three-Phase Case Study \| LearnSMC | 77 |
| 113 | `masood-syn-39` | `syndicate` | SESSION 39: Executing the Turtle Soup Pattern Live: Liquidity Sweep Without Follow-Through | Turtle Soup & Failed Sweep Follow-Through | Turtle Soup & Failed Sweep Follow-Through \| LearnSMC | 73 |
| 114 | `masood-syn-40` | `syndicate` | SESSION 40: Navigating Gap Days: New Week Opening Gap (NWOG) & New Day Opening Gap (NDOG) | Opening Gap Days: NWOG & NDOG | Opening Gap Days: NWOG & NDOG \| LearnSMC | 76 |
| 115 | `masood-syn-41` | `syndicate` | SESSION 41: Live Tape Reading: How Algorithms Rebalance BPR (Balanced Price Ranges) | Balanced Price Range (BPR) Case Study | Balanced Price Range (BPR) Case Study \| LearnSMC | 77 |
| 116 | `masood-syn-42` | `syndicate` | SESSION 42: Execution Drill: Taking 1 Clean Setup and Shutting Down the Trading Desk | One Defined Setup & a Session Stop Rule | One Defined Setup & a Session Stop Rule \| LearnSMC | 75 |
| 117 | `masood-syn-43` | `syndicate` | SESSION 43: Live Mentorship Syndicate: Overcoming Technical Doubts & Building Intuition | Study Doubts, Evidence & Trading Intuition | Study Doubts, Evidence & Trading Intuition \| LearnSMC | 74 |
| 118 | `masood-syn-44` | `syndicate` | SESSION 44: The Grand Capstone: Full Algorithmic Execution Blueprint on US100 | US100 Execution Blueprint: Final Review | US100 Execution Blueprint: Final Review \| LearnSMC | 149 |

## 2. Flagged Lectures Under 350 Words (Grouped by `playlistType`)

**Total flagged:** **118 / 118** lectures fall below 350 total words. Every single lecture in the Masood Academy catalog is currently under the 350-word threshold.

> [!WARNING]
> **`syndicate` Thin-Content Alert:** All **44 / 44** lectures in `syndicate` range between **56 and 149 words** (average **76 words**), and **43 / 44** omit `bilingualNotes` (`masood-syn-1` is the sole entry with `bilingualNotes`).

### `syndicate` — 6) The SMC Syndicate - Live Mentorship Masterclasses (44/44 < 350 words, avg 76)

| `id` | Total Words | `shortSummary` | `keyTakeaways` | `coreRules` | `tradingChecklist` | `commonMistakes` | `practicalExercise` | `bilingualNotes` |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `masood-syn-17` | **56** | 12 | 10 | 7 | 6 | 9 | 12 | 0 |
| `masood-syn-4` | **57** | 14 | 14 | 9 | 6 | 5 | 9 | 0 |
| `masood-syn-3` | **58** | 14 | 12 | 7 | 7 | 9 | 9 | 0 |
| `masood-syn-23` | **58** | 15 | 9 | 14 | 6 | 4 | 10 | 0 |
| `masood-syn-36` | **58** | 14 | 11 | 9 | 9 | 6 | 9 | 0 |
| `masood-syn-7` | **60** | 18 | 11 | 7 | 7 | 8 | 9 | 0 |
| `masood-syn-31` | **61** | 14 | 12 | 11 | 5 | 9 | 10 | 0 |
| `masood-syn-6` | **62** | 13 | 15 | 7 | 7 | 10 | 10 | 0 |
| `masood-syn-37` | **65** | 16 | 21 | 8 | 3 | 8 | 9 | 0 |
| `masood-syn-5` | **67** | 17 | 16 | 11 | 8 | 7 | 8 | 0 |
| `masood-syn-15` | **67** | 17 | 14 | 10 | 9 | 9 | 8 | 0 |
| `masood-syn-34` | **67** | 18 | 13 | 11 | 7 | 9 | 9 | 0 |
| `masood-syn-20` | **70** | 19 | 10 | 11 | 13 | 6 | 11 | 0 |
| `masood-syn-32` | **71** | 18 | 15 | 9 | 5 | 9 | 15 | 0 |
| `masood-syn-16` | **72** | 16 | 18 | 13 | 5 | 7 | 13 | 0 |
| `masood-syn-13` | **73** | 15 | 15 | 12 | 10 | 9 | 12 | 0 |
| `masood-syn-26` | **73** | 17 | 15 | 11 | 7 | 10 | 13 | 0 |
| `masood-syn-39` | **73** | 22 | 14 | 9 | 8 | 11 | 9 | 0 |
| `masood-syn-9` | **74** | 21 | 10 | 10 | 9 | 7 | 17 | 0 |
| `masood-syn-24` | **74** | 14 | 16 | 14 | 8 | 8 | 14 | 0 |
| `masood-syn-33` | **74** | 16 | 17 | 13 | 8 | 10 | 10 | 0 |
| `masood-syn-43` | **74** | 16 | 14 | 8 | 9 | 9 | 18 | 0 |
| `masood-syn-42` | **75** | 20 | 13 | 12 | 7 | 12 | 11 | 0 |
| `masood-syn-40` | **76** | 19 | 13 | 16 | 9 | 9 | 10 | 0 |
| `masood-syn-18` | **77** | 19 | 16 | 13 | 10 | 7 | 12 | 0 |
| `masood-syn-38` | **77** | 20 | 19 | 12 | 8 | 8 | 10 | 0 |
| `masood-syn-41` | **77** | 21 | 14 | 18 | 4 | 9 | 11 | 0 |
| `masood-syn-11` | **78** | 17 | 12 | 13 | 13 | 10 | 13 | 0 |
| `masood-syn-19` | **78** | 21 | 14 | 11 | 9 | 6 | 17 | 0 |
| `masood-syn-28` | **78** | 20 | 18 | 11 | 8 | 14 | 7 | 0 |
| `masood-syn-10` | **79** | 20 | 11 | 12 | 11 | 13 | 12 | 0 |
| `masood-syn-21` | **79** | 18 | 16 | 8 | 12 | 6 | 19 | 0 |
| `masood-syn-25` | **79** | 15 | 17 | 14 | 9 | 9 | 15 | 0 |
| `masood-syn-30` | **79** | 20 | 15 | 13 | 9 | 12 | 10 | 0 |
| `masood-syn-14` | **80** | 19 | 19 | 12 | 8 | 7 | 15 | 0 |
| `masood-syn-22` | **81** | 21 | 17 | 12 | 7 | 9 | 15 | 0 |
| `masood-syn-35` | **81** | 20 | 14 | 13 | 10 | 10 | 14 | 0 |
| `masood-syn-8` | **83** | 19 | 15 | 12 | 11 | 11 | 15 | 0 |
| `masood-syn-27` | **87** | 30 | 13 | 13 | 8 | 7 | 16 | 0 |
| `masood-syn-2` | **90** | 20 | 34 | 13 | 7 | 6 | 10 | 0 |
| `masood-syn-12` | **90** | 17 | 20 | 19 | 7 | 10 | 17 | 0 |
| `masood-syn-29` | **90** | 20 | 18 | 19 | 6 | 14 | 13 | 0 |
| `masood-syn-1` | **138** | 20 | 45 | 29 | 11 | 11 | 22 | 0 |
| `masood-syn-44` | **149** | 23 | 41 | 37 | 19 | 8 | 11 | 10 |

### `beginners` — 1) Beginner's Trading Guide (SMC-ICT) (8/8 < 350 words, avg 280)

| `id` | Total Words | `shortSummary` | `keyTakeaways` | `coreRules` | `tradingChecklist` | `commonMistakes` | `practicalExercise` | `bilingualNotes` |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `masood-beg-1` | **244** | 17 | 69 | 37 | 39 | 35 | 31 | 16 |
| `masood-beg-3` | **267** | 21 | 71 | 62 | 35 | 44 | 34 | 0 |
| `masood-beg-4` | **272** | 19 | 75 | 55 | 39 | 45 | 23 | 16 |
| `masood-beg-5` | **272** | 23 | 84 | 51 | 37 | 46 | 31 | 0 |
| `masood-beg-7` | **287** | 20 | 118 | 47 | 33 | 36 | 33 | 0 |
| `masood-beg-8` | **288** | 21 | 100 | 50 | 36 | 45 | 36 | 0 |
| `masood-beg-2` | **294** | 29 | 79 | 41 | 49 | 50 | 30 | 16 |
| `masood-beg-6` | **317** | 22 | 117 | 50 | 38 | 40 | 37 | 13 |

### `advanced` — 2) Advanced Trading Guide (SMC-ICT) (19/19 < 350 words, avg 257)

| `id` | Total Words | `shortSummary` | `keyTakeaways` | `coreRules` | `tradingChecklist` | `commonMistakes` | `practicalExercise` | `bilingualNotes` |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `masood-adv-21` | **210** | 20 | 68 | 30 | 38 | 32 | 22 | 0 |
| `masood-adv-17` | **211** | 25 | 74 | 35 | 26 | 29 | 22 | 0 |
| `masood-adv-19` | **222** | 17 | 70 | 42 | 34 | 34 | 25 | 0 |
| `masood-adv-11` | **229** | 18 | 72 | 44 | 32 | 32 | 31 | 0 |
| `masood-adv-3` | **230** | 19 | 71 | 43 | 27 | 39 | 31 | 0 |
| `masood-adv-5` | **244** | 21 | 87 | 44 | 25 | 39 | 28 | 0 |
| `masood-adv-1` | **246** | 26 | 74 | 53 | 26 | 33 | 34 | 0 |
| `masood-adv-13` | **251** | 26 | 80 | 47 | 30 | 40 | 28 | 0 |
| `masood-adv-10` | **252** | 22 | 76 | 44 | 38 | 42 | 30 | 0 |
| `masood-adv-4` | **253** | 25 | 72 | 56 | 32 | 33 | 35 | 0 |
| `masood-adv-16` | **260** | 24 | 90 | 46 | 30 | 34 | 36 | 0 |
| `masood-adv-15` | **265** | 22 | 100 | 39 | 32 | 46 | 26 | 0 |
| `masood-adv-8` | **272** | 19 | 95 | 50 | 43 | 35 | 30 | 0 |
| `masood-adv-7` | **274** | 19 | 82 | 54 | 41 | 44 | 34 | 0 |
| `masood-adv-20` | **278** | 24 | 72 | 59 | 38 | 39 | 29 | 17 |
| `masood-adv-6` | **280** | 27 | 96 | 56 | 32 | 41 | 28 | 0 |
| `masood-adv-14` | **281** | 25 | 101 | 56 | 33 | 41 | 25 | 0 |
| `masood-adv-12` | **291** | 26 | 98 | 50 | 35 | 44 | 38 | 0 |
| `masood-adv-2` | **339** | 23 | 128 | 59 | 40 | 47 | 42 | 0 |

### `daily_bias` — 3) 2025 ICT Daily Bias Mentorship (19/19 < 350 words, avg 239)

| `id` | Total Words | `shortSummary` | `keyTakeaways` | `coreRules` | `tradingChecklist` | `commonMistakes` | `practicalExercise` | `bilingualNotes` |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `masood-db-4` | **184** | 21 | 59 | 32 | 20 | 29 | 23 | 0 |
| `masood-db-8` | **200** | 18 | 55 | 36 | 33 | 29 | 29 | 0 |
| `masood-db-3` | **201** | 20 | 57 | 40 | 25 | 38 | 21 | 0 |
| `masood-db-12` | **209** | 22 | 66 | 33 | 33 | 36 | 19 | 0 |
| `masood-db-18` | **215** | 20 | 58 | 41 | 29 | 36 | 31 | 0 |
| `masood-db-11` | **221** | 22 | 69 | 48 | 23 | 37 | 22 | 0 |
| `masood-db-9` | **228** | 18 | 74 | 43 | 29 | 31 | 33 | 0 |
| `masood-db-14` | **231** | 22 | 84 | 35 | 31 | 33 | 26 | 0 |
| `masood-db-5` | **240** | 20 | 71 | 54 | 38 | 31 | 26 | 0 |
| `masood-db-19` | **241** | 21 | 79 | 51 | 23 | 39 | 28 | 0 |
| `masood-db-7` | **242** | 23 | 78 | 47 | 29 | 39 | 26 | 0 |
| `masood-db-16` | **244** | 20 | 79 | 56 | 32 | 30 | 27 | 0 |
| `masood-db-13` | **254** | 21 | 100 | 42 | 30 | 32 | 29 | 0 |
| `masood-db-17` | **260** | 28 | 97 | 44 | 29 | 35 | 27 | 0 |
| `masood-db-6` | **268** | 21 | 93 | 53 | 32 | 40 | 29 | 0 |
| `masood-db-fomc-special` | **268** | 24 | 94 | 36 | 38 | 47 | 29 | 0 |
| `masood-db-1` | **270** | 22 | 88 | 42 | 39 | 43 | 36 | 0 |
| `masood-db-15` | **281** | 19 | 112 | 49 | 32 | 47 | 22 | 0 |
| `masood-db-20` | **290** | 22 | 125 | 32 | 28 | 57 | 26 | 0 |

### `godfather` — 4) The Godfather's Sanctum - Private Mentorship (9/9 < 350 words, avg 177)

| `id` | Total Words | `shortSummary` | `keyTakeaways` | `coreRules` | `tradingChecklist` | `commonMistakes` | `practicalExercise` | `bilingualNotes` |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `masood-gf-4` | **151** | 18 | 36 | 37 | 18 | 21 | 21 | 0 |
| `masood-gf-6` | **169** | 19 | 48 | 29 | 30 | 23 | 20 | 0 |
| `masood-gf-3` | **170** | 18 | 39 | 42 | 25 | 23 | 23 | 0 |
| `masood-gf-2` | **171** | 19 | 41 | 32 | 25 | 24 | 20 | 10 |
| `masood-gf-7` | **177** | 25 | 42 | 35 | 32 | 21 | 22 | 0 |
| `masood-gf-5` | **179** | 18 | 52 | 40 | 28 | 21 | 20 | 0 |
| `masood-gf-1` | **182** | 23 | 41 | 40 | 26 | 22 | 20 | 10 |
| `masood-gf-8` | **183** | 19 | 41 | 34 | 27 | 21 | 41 | 0 |
| `masood-gf-9` | **212** | 22 | 43 | 84 | 20 | 15 | 14 | 14 |

### `psychology` — 5) Trading Psychology, Prop Risk & Execution (19/19 < 350 words, avg 148)

| `id` | Total Words | `shortSummary` | `keyTakeaways` | `coreRules` | `tradingChecklist` | `commonMistakes` | `practicalExercise` | `bilingualNotes` |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `masood-psy-10` | **125** | 18 | 34 | 33 | 10 | 11 | 19 | 0 |
| `masood-psy-15` | **125** | 16 | 40 | 27 | 12 | 13 | 17 | 0 |
| `masood-psy-18` | **130** | 14 | 40 | 37 | 10 | 10 | 19 | 0 |
| `masood-psy-7` | **131** | 15 | 43 | 36 | 10 | 10 | 17 | 0 |
| `masood-psy-11` | **132** | 13 | 41 | 41 | 12 | 12 | 13 | 0 |
| `masood-psy-12` | **134** | 20 | 39 | 33 | 15 | 13 | 14 | 0 |
| `masood-psy-13` | **135** | 16 | 37 | 41 | 10 | 16 | 15 | 0 |
| `masood-psy-5` | **139** | 19 | 47 | 32 | 13 | 10 | 18 | 0 |
| `masood-psy-9` | **142** | 20 | 48 | 29 | 11 | 13 | 12 | 9 |
| `masood-psy-2` | **146** | 16 | 56 | 37 | 10 | 8 | 19 | 0 |
| `masood-psy-6` | **147** | 22 | 46 | 36 | 13 | 11 | 19 | 0 |
| `masood-psy-8` | **148** | 18 | 49 | 34 | 17 | 14 | 16 | 0 |
| `masood-psy-14` | **148** | 21 | 47 | 37 | 8 | 14 | 21 | 0 |
| `masood-psy-3` | **156** | 26 | 56 | 35 | 12 | 9 | 18 | 0 |
| `masood-psy-17` | **156** | 18 | 52 | 37 | 12 | 12 | 25 | 0 |
| `masood-psy-1` | **163** | 15 | 53 | 45 | 15 | 15 | 20 | 0 |
| `masood-psy-16` | **176** | 21 | 64 | 32 | 29 | 13 | 17 | 0 |
| `masood-psy-4` | **177** | 27 | 68 | 37 | 14 | 11 | 20 | 0 |
| `masood-psy-19` | **210** | 17 | 61 | 41 | 28 | 29 | 20 | 14 |

## 3. Title & Heading Similarity / Episodic Label Audit

Because `MasoodLecturePage.tsx` and `scripts/seo-content.ts` both resolve `<h1>` and `<title>` through `src/data/searchTopics.ts` (118/118 entries covered), raw episodic prefixes (`LEC N:`, `EP N:`, `SESSION N:`) have already been stripped from `<title>` and `<h1>`:

- **Identical (100% match between raw `title` and generated `<h1>` / `<title>` without brand):** **0 / 118**
- **>80% similarity against full raw `title` (Levenshtein or token Jaccard):** **0 / 118**
- **>80% similarity after stripping episodic prefix (`LEC N:`, `EP N:`, `SESSION N:`):** **1 / 118** — `masood-db-15` (0.83 similarity: `"SMT Divergence: Smart Money Technique"` vs `"LEC 15: SMT Divergence: Smart Money Technique Masterclass"`).
- **Raw titles containing episodic labels (`LEC N`, `EP N`, `SESSION N`, `Live`, etc.):** **117 / 118** (only `masood-db-fomc-special` lacks a numbered prefix).
- **Generated `<h1>` / `<title>` containing episodic labels:** **0 / 118** true episodic labels (note: `masood-db-4` uses `"FOMC-Day 2025: Daily Bias Study"`, where "Day" refers to FOMC-Day, not an episode number).

### Lectures with >=80% Lexical Containment or >80% Prefix-Stripped Similarity (30 Lectures)

While `searchTopics` strips episodic prefixes, these **30 lectures** derive >=80% of their generated `<h1>` / `<title>` tokens directly from the raw YouTube title (including **9** at 100% token containment, where the generated heading is an exact compressed subset of the YouTube title):

| `id` | `playlistType` | Original `title` | Generated `<h1>` / `<title>` (no brand) | Strip Sim | Token Containment |
| :--- | :--- | :--- | :--- | :---: | :---: |
| `masood-db-15` | `daily_bias` | LEC 15: SMT Divergence: Smart Money Technique Masterclass | SMT Divergence: Smart Money Technique | 83% | 100% |
| `masood-db-5` | `daily_bias` | LEC 5: ICT Optimal Trade Entry (OTE) for Daily Bias | Daily Bias & Optimal Trade Entry (OTE) | 75% | 100% |
| `masood-psy-4` | `psychology` | LEC 4: The 1% Rule & Asymmetric Risk-to-Reward Geometry | The 1% Rule & Asymmetric Risk-Reward | 75% | 100% |
| `masood-syn-21` | `syndicate` | SESSION 21: High-Resistance Liquidity Runs (HRLR) vs Low-Resistance Liquidity Runs (LRLR) | High- vs. Low-Resistance Liquidity Runs | 75% | 100% |
| `masood-syn-13` | `syndicate` | SESSION 13: Live US100 Bearish Order Block Mitigation & Sell-Off Continuation | US100 Bearish Order Block Mitigation | 57% | 100% |
| `masood-syn-28` | `syndicate` | SESSION 28: Live US100 Reversal: Combining SMT Divergence with Inversion FVG | US100 Reversal: SMT & Inversion FVG | 56% | 100% |
| `masood-syn-40` | `syndicate` | SESSION 40: Navigating Gap Days: New Week Opening Gap (NWOG) & New Day Opening Gap (NDOG) | Opening Gap Days: NWOG & NDOG | 56% | 100% |
| `masood-db-12` | `daily_bias` | LEC 12: ICT Algorithmic Price Delivery Continuum: The Perpetual Market Loop | Algorithmic Price Delivery Continuum | 55% | 100% |
| `masood-syn-37` | `syndicate` | SESSION 37: Real-Time SMT Identification Across NQ, ES, and YM (Dow Futures) | SMT Across NQ, ES & YM Futures | 55% | 100% |
| `masood-syn-2` | `syndicate` | SESSION 2: Live US100 Tape Reading – Identifying the True Judas Swing vs Expansion | US100 Judas Swing vs. Expansion | 45% | 100% |
| `masood-syn-5` | `syndicate` | SESSION 5: Navigating Pre-Market High & Low Sweeps with the 15-Minute Narrative | Pre-Market High & Low Sweeps | 45% | 100% |
| `masood-syn-3` | `syndicate` | SESSION 3: New York AM Open Execution – 09:30 AM Opening Bell Momentum | New York 9:30 AM Opening Momentum | 58% | 86% |
| `masood-db-7` | `daily_bias` | LEC 7: ICT IPDA Data Ranges (20, 40, 60 Day Lookback) & Liquidity Voids | IPDA Data Ranges: 20, 40 & 60 Days | 52% | 86% |
| `masood-db-4` | `daily_bias` | LEC 4: FOMC-Day 2025 ICT Daily Bias Mentorship | FOMC-Day 2025: Daily Bias Study | 67% | 83% |
| `masood-syn-7` | `syndicate` | SESSION 7: Reading Volume Imbalances vs Fair Value Gaps in Real-Time | Volume Imbalance vs. Fair Value Gaps | 61% | 83% |
| `masood-syn-39` | `syndicate` | SESSION 39: Executing the Turtle Soup Pattern Live: Liquidity Sweep Without Follow-Through | Turtle Soup & Failed Sweep Follow-Through | 48% | 83% |
| `masood-syn-29` | `syndicate` | SESSION 29: Daily Bias Validation: Checking Whether Previous Day High Was Target | Daily Bias & the Previous Day High | 48% | 83% |
| `masood-syn-30` | `syndicate` | SESSION 30: Live Market Maker Buy Model (MMBM) Identification from Origin to Curve | Market Maker Buy Model (MMBM) Study | 44% | 83% |
| `masood-psy-10` | `psychology` | LEC 10: The Illusion of Easy Money – Demolishing Retail Get-Rich-Quick Traps | The Illusion of Easy Trading Money | 42% | 83% |
| `masood-syn-20` | `syndicate` | SESSION 20: Optimal Trade Entry (OTE 62%-79%) Applied Live on NASDAQ Futures | NASDAQ Futures: 62–79% OTE Study | 42% | 83% |
| `masood-gf-4` | `godfather` | EP 4: Tales Beyond the Charts – Lifestyle & Mindset Calibration | Life Beyond Charts: Lifestyle & Mindset | 62% | 80% |
| `masood-psy-18` | `psychology` | LEC 18: Risk Management Rules for Volatile Geopolitical Markets | Risk Rules for Volatile Sessions | 50% | 80% |
| `masood-syn-11` | `syndicate` | SESSION 11: Live Tape Reading in Low-Volume Consolidations – Why Staying Flat is Winning | Low-Volume Consolidation & Staying Flat | 50% | 80% |
| `masood-syn-33` | `syndicate` | SESSION 33: Trading Friday Sessions: Weekly Range Completion & Profit Taking Traps | Friday Sessions & Weekly Range Review | 46% | 80% |
| `masood-adv-15` | `advanced` | LEC 15: How to Trade ICT High Resistance Liquidity Run (HRLR) vs Low Resistance Liquidity Run (LRLR) | High-Resistance Liquidity Run Study | 40% | 80% |
| `masood-syn-10` | `syndicate` | SESSION 10: Managing Running Positions: Partial Take Profits vs Trail to Breakeven | Partial Profits vs. Breakeven Stops | 36% | 80% |
| `masood-syn-4` | `syndicate` | SESSION 4: Live Order Flow & Reading Displacement Gaps on the 1-Minute Chart | One-Minute Displacement & Order Flow | 33% | 80% |
| `masood-psy-16` | `psychology` | LEC 16: ICT Model 2022: Everything You Need to Know (The Mechanical Execution Model) | ICT 2022 Model: Psychology & Execution | 33% | 80% |
| `masood-syn-27` | `syndicate` | SESSION 27: Tape Reading the Lunch Hour Dead Zone: Why Smart Money Steps Away | Lunch-Hour Tape Reading & Inactivity | 31% | 80% |
| `masood-beg-8` | `beginners` | LEC 8: What are Pips in Forex vs. Handles/Points in the Stock Market? Quantifying Risk & Rewards | Forex Pips vs. Futures Points | 27% | 80% |

## 4. Hardcoded Legacy Count Strings (`52`, `57`, `53`, `44`, `6`, `10`)

Audit of `scripts/prerender.ts`, `scripts/seo-content.ts`, and `src/components/masood/`:

| File | Line | Literal Snippet | Build-Time / Runtime Behavior & Risk |
| :--- | :---: | :--- | :--- |
| `scripts/prerender.ts` | 180, 327 | `.replace(/\b57(?=[- ](?:chapter\|Chapter\|CHAPTER))/g, String(chapterCount)).replace(/\b52(?=[- ](?:Abdullah\|lecture\|Lecture\|LECTURE\|Masterclass\|masterclass))/g, String(lectureCount))` | Duplicate regex patchers replacing legacy `57` and `52` strings at build time (line 180 in `generatePrerenderedHtml`, line 327 in `templateHtml` helper); fragile if phrasing differs (e.g., line 415). |
| `scripts/prerender.ts` | 345 | `through 57 codified chapters and 52 Abdullah Masood masterclasses.` | Homepage `subheading`; rewritten by regex on lines 180 / 327 / `seo-content.ts:258`. |
| `scripts/prerender.ts` | 357 | `57 Digital Textbook Chapters` | Homepage `bodyHtml` template; later overwritten by `LearningFirstHome` in `seo-content.ts:261`. |
| `scripts/prerender.ts` | 359 | `Browse 57 Chapters &rarr;` | Homepage `bodyHtml` template; later overwritten in `seo-content.ts:261`. |
| `scripts/prerender.ts` | 362 | `52 Abdullah Masood Masterclasses` | Homepage `bodyHtml` template; later overwritten in `seo-content.ts:261`. |
| `scripts/prerender.ts` | 414–415 | `57-chapter curriculum alongside 52 comprehensive Abdullah Masood masterclass breakdowns.` | **`52 comprehensive`** does **not** match the `\b52(?=[- ](?:Abdullah\|lecture\|Masterclass))` regex! Masked only because `seo-content.ts:229` overwrites `about.bodyHtml`. |
| `scripts/prerender.ts` | 572 | `57-Chapter Institutional Trading Curriculum` | Curriculum hub `title`; rewritten by `57` regex and `curriculumMetadata()`. |
| `scripts/prerender.ts` | 573 | `complete 57-chapter institutional trading curriculum` | Curriculum hub `description`; rewritten by `57` regex / `seo-content.ts:262`. |
| `scripts/prerender.ts` | 575 | `The 57-Chapter Institutional Curriculum` | Curriculum hub `heading`; rewritten by `57` regex / `seo-content.ts:262`. |
| `scripts/prerender.ts` | 603 | `Trader Abdullah Masood Academy — 52 Masterclasses \| LearnSMC` | `masoodHubPage` template; overwritten in `seo-content.ts:177`. |
| `scripts/prerender.ts` | 604 | `complete 52-lecture institutional curriculum` | `masoodHubPage` template; overwritten in `seo-content.ts:178`. |
| `scripts/prerender.ts` | 607 | `52 Masterclasses, Golden Rules, Algorithmic Bias Calculator, and Animated Explainers.` | `masoodHubPage` template; overwritten in `seo-content.ts:179`. |
| `scripts/prerender.ts` | 614 | `Browse all 6 playlist series...` | `masoodHubPage` template; overwritten in `seo-content.ts:180`. (Note: description also names "Gold Legacy, Core ICT Mentorship..." rather than current 6 playlist names.) |
| `scripts/prerender.ts` | 670 | `distilled from 52 Abdullah Masood masterclasses.` | `/masood/golden-rules/` `description`; **relies solely on regex replacement** (`seo-content.ts:258` & `prerender.ts:180`) to become `118`. |
| `scripts/prerender.ts` | 854 | `Verify your mastery across 57 curriculum chapters` | Workbench `/tools/profile/` template; rewritten by `57` regex. |
| `scripts/prerender.ts` | 1256 | `(Chapters 22 - 57)` | Hardcoded `57` chapter range inside `glossary.concepts` template (`Chapters 22 - 57`); does **not** match `\b57(?=[- ]chapter)` regex. |
| `scripts/prerender.ts` | 1501 | `// 6. Process All 53 Chapters at Canonical /learn/:slug/` | Stale hardcoded `53` in source comment. |
| `scripts/prerender.ts` | 1623 | `Explore the 57-chapter institutional curriculum on LearnSMC.` | `404.html` `description`; relies on `57` regex. |
| `scripts/prerender.ts` | 1636 | `View 57 Curriculum Chapters &rarr;` | `404.html` CTA link; relies on `57` regex. |
| `scripts/prerender.ts` | 1733 | `<title>Curriculum — 57 Chapters \| LearnSMC</title>` | **Leaks literally into `dist/chapter/index.html`!** Written directly via `fs.writeFileSync` outside `generatePrerenderedHtml` / `enrichRoute`. |
| `scripts/seo-content.ts` | 258 | `.replace(/\b57(?=[- ](?:chapter\|Chapter\|CHAPTER))/g, String(chapterCount)).replace(/\b52(?=[- ](?:Abdullah\|lecture\|Lecture\|LECTURE\|Masterclass\|masterclass))/g, String(lectureCount))` | Duplicate legacy `57` / `52` regex patcher. |
| `src/components/masood/MasoodAcademyView.tsx` | 160 | `{allLectures.length} Lectures • 6 Playlists` | Hardcodes `6` instead of `masoodPlaylistsData.length` (currently accurate, brittle if playlists change). |
| `src/components/masood/MasoodAcademyView.tsx` | 169 | `and the 44-session SMC Syndicate.` | Hardcodes `44` in hero prose instead of deriving from the `syndicate` playlist. |
| `src/components/masood/MasoodAcademyView.tsx` | 207, 647, 651 | `10 Golden Rules` / `10 IRONCLAD TRADING RULES` / `10 mechanical rules` | Hardcoded `10` (matches the static 10-item array in JSX). |
| `src/components/masood/MasoodAnimatedExplainer.tsx` | — | *(0 legacy content counts)* | Note: `h-52` (line 541) is a Tailwind height utility and `x="52"` (line 614) is an SVG coordinate, not a lecture count. |
