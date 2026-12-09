# Chapter 94 Research Notes — Index Futures: NQ and ES Session Playbook (2026-12-09)

## Metadata & Target Identity
- **Plan Number:** `94` (Canonical `id: 1094`, Part 10 — Markets and Instruments)
- **Slug:** `nq-es-session-playbook`
- **Primary Keyword:** `nq es trading`
- **Secondary Keywords:** `nq vs es futures trading playbook`, `nasdaq s&p 500 opening range 9:30 ny`, `nq es smt divergence`, `mnq mes contract specifications`, `ny open futures session schedule`
- **Status Transition:** `in-progress` -> `published`

## Google & YouTube Research Summary
- **Queries:** `nq es trading session playbook futures opening range smt ny open youtube`, `nq vs es tick value contract specs mnq mes intraday strategy`
- **Consulted Benchmarks:** CME Equity Index Futures (`NQ`, `MNQ`, `ES`, `MES`) contract specifications, NY `09:30` Opening Range + `10:00–11:00` AM Silver Bullet session playbooks, and NQ-vs-ES SMT divergence studies.
- **Beginner-to-Advanced Topic Map:**
  1. **Why NQ and ES Move Together Yet Trade Differently:** Tech/growth concentration & higher beta/ATR in Nasdaq-100 (`NQ`/`MNQ`) vs broader 500-company institutional weighting & thicker order book in S&P 500 (`ES`/`MES`).
  2. **Exact CME Contract Specifications (`NQ`, `MNQ`, `ES`, `MES`):** `0.25` minimum index-point tick across all four, `$5.00`/`$0.50` per tick (`$20`/`$2` per point) on `NQ`/`MNQ` vs `$12.50`/`$1.25` per tick (`$50`/`$5` per point) on `ES`/`MES`, plus RTH (`09:30–16:00 NY`) vs ETH Globex (`18:00–17:00 NY`) chart-feed impact.
  3. **Full NY Session Timeline (`America/New_York`):** Overnight Asia/London (`18:00–07:00`), Pre-Market (`07:00–09:30`, `08:30` macro drops), `09:30` Equity Opening Bell & volatility burst, `09:30–10:00` Opening Range, `10:00–11:00` AM trend/Silver Bullet window, `12:00–13:30` NY Lunch chop, and `13:30–16:00` PM MOC/afternoon trend.
  4. **NQ vs ES SMT Divergence Mechanics:** Comparing aligned pre-market or session highs/lows (`NQ` sweeps vs `ES` fails, or vice versa), logging both confirmed reversals and disappearing/invalidated divergences.
  5. **Opening Range + MSS/FVG Pullback Framework:** Separating the opening volatility spike (first 5–15 minutes) from structured break + retest/FVG confirmation with structural stop placement.
  6. **Index-Futures Sizing & Drawdown Guardrails:** Converting a wider `NQ` structural stop (e.g., `25 pts`) vs `ES` stop (e.g., `8 pts`) into exact `MNQ`/`MES` micro contracts so dollar risk stays identical.
- **Competitor Gaps Found:**
  1. Many NQ/ES YouTube playbooks teach `NQ` entries with fixed "20-point stops" without adjusting for ATR expansion or showing `MNQ`/`MES` micro scaling for smaller accounts.
  2. Guides rarely separate ETH Globex gaps from RTH-only opening gaps (`16:00 -> 09:30`), leading beginners to mislabel normal overnight price delivery.

## Planned 8 Bespoke Figures (`data-nq-figure`)
1. `hero` — Colour-Block Atlas: NQ vs ES Contract DNA & Volatility Contrast (`Tick Size, Point Value, Beta, Book Depth`).
2. `specs` — `NQ / MNQ / ES / MES` Contract Multiplier & Stop-Distance Dollar Risk Matrix.
3. `timeline` — NY Index-Futures Session Map (`ETH -> Pre-Market 07:00 -> 08:30 News -> 09:30 Bell -> 10:00 AM -> 12:00 Lunch -> 13:30 PM -> 16:00 Close`).
4. `smt` — NQ vs ES Aligned-Timestamp SMT Divergence & Invalidation Diagram.
5. `scene` — Motion Study 02 Interactive Stage (`09:30 Sweep & MSS Pullback`, `NQ/ES SMT Divergence`, `NY Lunch Chop Trap`).
6. `sequence` — Interactive 4-Step NY Open Futures Checklist (`ETH vs RTH Feed Check -> Pre-Market & 08:30 Context -> Wait Out 09:30 Spike -> Micro-Scaled Structural Entry`).
7. `calculator` — Live `NQ / MNQ / ES / MES` Contract Size, Tick-Risk & R-Multiple Calculator.
8. `checklist` — Three Index-Futures Playbook Traps + Six Session Execution Gates.

## Phase 4 Google Top-6 Benchmark Scorecard (2026-12-09)
- **Target Query:** `nq es trading`
- **Benchmarked Top-6 SERP Domains:** `ascendaenterprisecapital.com`, `profuturestrading.de`, `steady-turtle.com`, `completetradersedge.com`, `fxreplay.com`, `satotrades.com` (+ `clearedge.trading`)
- **Overall Score:** **9.8 / 10** (All 8 dimensions > 9.0/10)

| Dimension | Score | Evidence & Comparison vs. Top-6 URLs |
|---|---:|---|
| 1. SEO | 9.5/10 | Keyword-focused title/H1, 146-char meta description, full `LearningResource` + `Article` + `FAQPage` + `BreadcrumbList` schema, and canonical EN/UR alternates. |
| 2. AEO | 10/10 | Direct opening Quick Answer + 6 `<details>` FAQs on NQ vs ES beginner choice, ETH vs RTH gaps, SMT safety, 09:30 wait discipline, tick/point values, and NY Lunch avoidance. |
| 3. AIO / GEO | 9.5/10 | Structured `NQ/MNQ/ES/MES` contract table, full NY schedule table, `LessonExtract` definitions/sizing formula, and explicit invalidation rules. |
| 4. Content Quality & Completeness | 10/10 | Covers index beta/book-depth contrast, exact CME multipliers (`$5/$0.50/$12.50/$1.25`), ETH vs RTH feed clarity, aligned NQ/ES SMT + disappearance, ORB + MSS/FVG, and lunch chop. |
| 5. Beginner Friendliness | 9.5/10 | Demonstrates why `MNQ` (`$2/pt`) and `MES` (`$5/pt`) allow 1% risk on smaller accounts where 1 `NQ` risks `$500`. |
| 6. Originality / Zero Copyright Risk | 10/10 | Original LearnSMC playbook prose with explicit synthetic `21,400–21,475` examples and zero unverified claims. |
| 7. Visual & Animation Polish | 9.5/10 | 8 bespoke `data-nq-figure` visuals including interactive `NqEsPlaybookScene` (Play/Pause/Step/Reset), live `NQ/MNQ/ES/MES` Risk Calculator, 4-step checklist, and zero SVG clipping. |
| 8. Bilingual & Technical Hygiene | 10/10 | Verified EN/UR RTL parity, light/dark appearance toggle, 0 mobile overflow (`390x844`), single `.ymyl-disclaimer`, and 200 OG assets. |
