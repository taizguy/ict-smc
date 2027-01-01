# LearnSMC publishing requirements

## Chapter visual direction — confirmed 14 November 2026
- Default animation direction across all 97 curriculum chapters is the approved local Motion Study 02 (`outputs/silver-cinema/`): physical 3D candles, directed camera transitions, readable straight-on measurement views, projected annotations, time as part of the scene, and distinct authored outcome branches. Adapt composition, timing and objects to the concept; do not force every topic into the same candle scene.
- This approval is a future-work standard, not an instruction to bulk-replace existing chapter animations. Preserve accurate prices, OHLC/time geometry, explicit synthetic-example labels, captions/text fallbacks, keyboard controls, pause/replay and reduced-motion support. Never imply that graphic reveals are observed intrabar ticks.
- Default static-illustration direction across all 97 chapters is the approved Colour-block Atlas (`outputs/static-style-study/`, direction 02): flat colour fields, bold numerical typography, precise 2D diagrams, explicit labels and units, and purposeful split compositions. It is separate from the 3D animation language; do not reuse animation stills as the static style.
- Both approved directions are adaptable systems, not repeated templates. Change composition, layout, scale, palette balance and diagram type to suit each chapter/image. Preserve the overall visual identity without forcing every image into the same layout. Approval does not authorize a bulk replacement of all existing chapter visuals.
- Text/table presentation studies must preserve the existing chapter page layout: hero placement, article column, library rail, contents rail and responsive structure. Preview proposed treatments inside the actual page shell; a request to restyle prose or tables is not permission to reorganise the page.

- Default prose/table presentation across all 97 chapters is the approved iOS Clarity treatment: restrained sans-serif hierarchy, open prose, softly grouped definition/formula panels, rounded semantic tables, subtle separators and readable numeric alignment. Adapt it to each chapter without changing the page layout or body/FAQ typography tokens. This is a future-work standard; do not bulk-restyle existing chapters without authorization.
- **Animations & SSR diagrams:** Interactive animations must be genuinely state-driven (`setInterval` or `requestAnimationFrame` with proper cleanup) with working Play, Pause, Step, and Reset controls — never CSS-only loops disguised as interactive players. Static SVG diagrams must render synchronously during SSR so they appear in initial HTML without client-JS flash.

## Typography Contract
- **Self-hosted WOFF2 only:** All `@font-face` rules and `--md-sys-typescale-*` tokens plus compatibility aliases (`--font-sans`, `--font-editorial`, `--font-display`, `--font-hand`, `--font-mono`, `--wb-font`, `--pg-hand`) live exclusively in `src/styles/typography.css` (and Urdu overrides in `src/styles/urdu.css`). Never add duplicate `@font-face` rules or external Google Fonts CDN `<link>` tags.
- **1. Font Families (never hardcode `Lora`, `Source Sans 3`, `Inter`, or raw `sans-serif`/`monospace`):**
  - **UI, Headings & Body:** `var(--font-sans)` → `"Onest"` (self-hosted variable `/fonts/onest-latin.woff2`, weights `100–900`, single global preload in `index.html`).
  - **Code, OHLC Headers, Price Axes & Numeric Metrics:** `var(--font-mono)` → `"JetBrains Mono"` (self-hosted variable `/fonts/jetbrains-mono-latin.woff2`, weights `100–800`, always pair with `font-variant-numeric: tabular-nums`; do not globally preload).
  - **Urdu (`/ur/`, `[dir="rtl"]`, `html:lang(ur)`):** `Noto Naskh Arabic` (`var(--font-urdu)`) with `letter-spacing: 0` and `font-style: normal` on all Urdu text/headings; keep numeric OHLC/prices in LTR `var(--font-mono)`. Never preload `noto-naskh-arabic.woff2` globally on English routes, and ensure `<a lang="ur">اردو</a>` in the language switcher falls back cleanly on English routes.
  - **Handwritten Diagram Notes (optional):** `var(--font-hand)` → `Patrick Hand` only where explicitly used in diagrams (never for body prose, headings, tables, or FAQ answers, and never preloaded).
- **2. Standard Sizes, Weights & Tracking (use `--md-sys-typescale-*` tokens):**
  - **Hero H1:** `clamp(2.4rem, 4.2vw, 3.5rem)`, weight `500`, line-height `1.15`, tracking `-0.045em`
  - **Page / Chapter H1:** `clamp(2rem, 4vw, 3.1rem)`, weight `550`, line-height `1.15`, tracking `-0.04em`
  - **Article H2:** `1.65rem`, weight `550`, line-height `1.3`, tracking `-0.025em`
  - **Section / Updates H2:** `1.35rem`, weight `550`, line-height `1.35`, tracking `-0.025em`
  - **Article H3:** `1.25rem`, weight `550`, line-height `1.4`, tracking `-0.025em`
  - **Card H2:** `1.125rem`, weight `550`, line-height `1.4`, tracking `-0.025em`
  - **Body / Long-Form Prose:** `1rem` (`16px`), weight `400` (`500` links, `600` bold), line-height `1.8` in chapters / `1.5`–`1.65` in UI, tracking `0`
  - **Nav / Secondary UI / Card Copy:** `0.875rem` (`14px`), weight `400` (`600` labels/footer H2)
  - **Meta / Dates / Footer Bottom / `kbd`:** `0.8rem` / `0.75rem`, weight `400`
  - **Inline Code / Code Blocks:** `0.875em` (inline) / `0.875rem` (block, line-height `1.6`), weight `400`, `var(--font-mono)`
  - **FAQs:** Use `LessonFaq` (`.fvg-faq-card` style, `<h3>` `17px`, weight `600`, `var(--font-sans)`). Retain browser zoom and accessible text scaling.
- **3. Strict Guards:**
  - **No italic on headings or accents:** `Onest` has no true italic file—never apply `font-style: italic` to headings, `h1–h3 em`, or editorial callouts (use weight `500`/`550` + accent color instead).
  - **Canvas & SVGs:** Read computed `document.body` font (`Onest`) and `--font-mono` (`JetBrains Mono`) dynamically—never hardcode legacy font names. SVG `<text>` must use `var(--font-sans)` or `var(--font-mono)` (with `tabular-nums` for numbers) and inherit the Urdu font stack under `html:lang(ur)`.

- Before creating a page or materially revising its search metadata, research its primary query, natural query variants, intended learner and competing search results. Record the queries, consulted URLs, date, intent and editorial decision in `docs/`. Search-result observations do not establish keyword volume or a guaranteed ranking.
- Write a specific title, crisp definitional `<h1>`, and meta description within **126–154 characters** that name the actual topic naturally. A motivational deck or hook is not automatically a useful search description. Keep established URLs unless a verified migration need exists. Do not add meta keywords for Google.
- **URL, routing, redirects & linking:** Keep `/ur/` prefixes on all internal links within `/ur/` routes, keep EN internal links unprefixed, end all internal paths with a trailing slash, and never link to `/index.html` or legacy aliases. Every in-page `#anchor` link must resolve to an actual rendered `id="..."` on the target page. Chapter cards and navigation links must use crawlable semantic `<a href="...">` elements (never `<button onClick>`). When changing a slug or adding an alias, sync single-hop `301` redirects across `src/worker.ts`, `_redirects`, and `vercel.json` (asserted by `scripts/validate-seo.ts` and `scripts/verify-crawl.ts`), and exclude redirected or `noindex` routes from `sitemap.xml`. Confirm both EN and UR OG/social image assets exist in `public/` and return `200` (no 404s).
- Keep English and Urdu metadata language-specific, with self-canonicals and reciprocal `en`, `ur` and `x-default` annotations. Verify the actual document head, not SVG `<title>` elements. A translated search result alone does not prove a localization bug.
- Check generated static HTML, social metadata, structured data, contextual links and sitemap revision evidence. Distinguish technical validation from keyword/editorial review, live deployment and actual Google indexing. Do not describe pages as fully SEO-verified based only on tag-presence tests.
- Keep the root project instruction that `sources/` is read-only. Do not publish research outputs or unrelated design prototypes.

## Supplied chapter documents — mandatory content fidelity
- Ask the user BEFORE adding, removing, condensing, correcting or rewording any supplied chapter content. Do not silently treat the supplied article as a research brief to rewrite.
- Preserve exact English headings, hierarchy, wording, order, lists and table structures. Urdu must preserve the same meaning and structure naturally.
- Keep supplied learner copy distinct from authoring instructions; implement the playbook without publishing process notes. Flag conflicts or factual concerns for approval, never silently resolve them by changing copy.
- Chapter publication baseline confirmed by the user: 15 October 2026. Show the genuine chapter-specific last-update date beside the author when that chapter is rewritten; never blanket-stamp other chapters.
- Keep authorised verified references. Restrained text highlights and accessible animated FAQ disclosure cards are authorised presentation changes.

## Semantic HTML and author privacy — confirmed 11 November 2026
- Rebuilt chapters place their semantic main/article before the heavy library and contents rails in source order; keep the existing visual columns and exactly one main landmark. Preserve keyboard order, skip-link targets and mobile drawer behaviour.
- Primary definitions and formulas use scoped semantic extraction containers. Use itemprop="description" only within a valid itemscope/itemtype, with a matching name; never present a heuristic as an empirical formula. Preserve representative JSON-LD. These attributes do not guarantee AI citations or rankings.
- FAQs use native details/summary with all answers in initial HTML and name-based exclusive groups. Add motion progressively with reduced-motion support; opening/closing must work without JavaScript. Client mount/hydration (`startApp.tsx`) must preserve SSR parity and never collapse user-opened `<details>` FAQ panels.
- **Single YMYL disclaimer:** Every chapter page must render strictly one `.ymyl-disclaimer` financial notice (neither zero nor duplicated).
- Person schema contains public identity fields (name, URL, confirmed profiles), not email, telephone, street address or other unnecessary contact details. Public contact-page content is a separate decision.
- Check reader-facing headings, captions and copy for research/authoring labels before release. Do not publish labels such as "Quick Definitions for AI and Skimmers". Keep other supplied copy verbatim; get approval before further editorial changes.
- Verify these conventions in EN/UR, raw HTML, both themes and mobile. Keep actual content-review dates; a technical schema cleanup is not a blanket content refresh.

## Future chapter research, quality bar, and competitive benchmark — confirmed 29 November 2026
- Whenever asked to build any new chapter, activate the `build-chapter` workspace skill and execute its full 4-phase workflow without shortcuts.
- **Research first (Google + YouTube):** Before drafting or coding a chapter, run deep research on the chapter's title and primary keyword across Google and YouTube (covering every subtopic searched or taught from total beginner to advanced level, related keywords, headings, comparisons, tables, FAQs, and visual explanations). Ask clarifying questions before starting research if scope or intent is ambiguous.
- **Originality & > 9/10 Google Search-Quality Bar:** Think like a Google Search Quality & Indexing reviewer building a flagship educational page. Every new chapter must be written in LearnSMC's own original, plagiarism-free voice, respect all LearnSMC factual/evidence/claims-gate boundaries, and target **> 9/10** across **SEO**, **AEO**, **AIO**, **GEO**, **content quality**, **beginner friendliness**, **originality (zero copyright issues)**, and **visual polish**.
- **Anti-AI-slop visuals & live visual check:** Pair crisp Lucide icons, scannable tables/formula boxes, Colour-block Atlas 2D diagrams, and Motion Study 02 3D/interactive animations wherever visual explanation helps comprehension — following the `Onest` Typography Contract (`1.65rem` weight `550` `<h2>`, `1rem` weight `400` body, M3 font tokens, and `LessonFaq`), never generic SaaS/AI-slop cards or decorative gradients. Inspect every generated image, SVG, and animation in the live browser (desktop/mobile, light/dark, EN/UR) to verify accurate text labels, alignment, and smooth motion.
- **Mandatory post-build top 5–6 Google URL comparison:** After building the chapter, search the primary keyword on Google, inspect the top 5–6 competing URLs, and compare our rendered page against them on beginner-to-advanced completeness, headings, tables, FAQs, SEO/AEO/AIO/GEO structure, and visuals. Close every gap discovered and re-verify before reporting completion.

## Editorial compliance, bundling & CSS scoping
- **Banned source/meta phrasing in visible copy:** Never cite specific ICT episodes, video timestamps, `"Month N"` references in prose, `"ICT chart studies"`, `"Related primary sources"`, meta/audit phrasing, or ungrounded pip targets/hype. Keep existing live URL slugs intact for URL stability (e.g., Chapter 60's `month-6` slug)—this ban applies to visible copy only.
- **Related chapters & Urdu parity:** Use the shared `"Continue Studying / Related Chapters"` component/styling rather than ad-hoc links. Full EN + UR parity requires **0 missing keys** in `urdu-generated.json` and `src/i18n/diagrams-urdu.json` (for SVG diagram labels).
- **JS bundling, CSS scoping & package manager:** Follow strict bundle-budget rules (`scripts/verify-bundle-budget.mjs`): lazy-load all Three.js scenes, `InteractiveDiagram`, `ReadingChart`, and heavy chapter widgets per route (never eagerly import into shared layouts or entry chunks); keep initial entry JS minimal (`data-defer-practice="true"`) and never pull monolithic data files (`curriculum-phase1`, `catalog.generated.ts`) into shared/root chunks; split Urdu chapter translations into per-slug runtime chunks under `src/i18n/runtime/`. Scope chapter/track-specific CSS via `ROUTE_CSS_MAP` in `vite.config.ts` instead of bloating global `src/index.css`. Use `npm` and `package-lock.json` strictly; never generate or commit `bun.lock` (must match `chartlab-guards.yml`).

## 2D Editorial & Workbook Visual Standard — updated 15 December 2026
- **Benchmark playbook:** All future chapter visual and curriculum upgrades must follow `docs/VISUAL_AND_CURRICULUM_PLAYBOOK.md` (synthesized from 12 X/TikTok ICT educators and validated on Liquidity Chapters 1–8).
- **Replace 3D bloat & stick-figure comics with varied 2D editorial SVGs:** Do not introduce Three.js `BoxGeometry` / 3D concept scenes, stick-figure cartoons, or bare 3–4 segment polylines. Use crisp 2D flat-vector candlesticks, range bands, session ribbons, state-machine blueprints, and workbook study cards—rotating visual styles across chapters so the site never looks template-generated or "AI-slop".
- **Strict SVG text & collision discipline:** Never use `.slice(0, N)` on SVG `<text>` strings (causes mid-word truncation/wrapping); always use explicit 2-line tuples with `>= 12px` container padding and clear vertical zoning so labels never collide with candles or lines.
- **Mandatory live-browser QA:** Live chapters render at `/learn/<slug>/` (not `/chapter/<slug>`). After `npx tsc --noEmit` and chapter verification scripts pass, inspect rendered SVGs in the live browser to confirm zero clipping, zero text overlaps, and zero runtime errors.

## Practice Lab & Interactive Tool Standard — confirmed 20 December 2026
- **Color & Surface Standard (Apple Light + Grok Dark):** Scope tool surfaces to the page shell and bind strictly to the site's existing Light/Dark/Device toggle (`html[data-theme='dark']`; never add a demo palette switcher):
  - **Light:** Edge-to-edge `#F6F6F4` ground, borderless `#FFFFFF` cards (`20px` radius, diffused shadow), `#1D1D1F` / `#6E6E73` ink, flat `#0071E3` (`#0077ED` hover, `#FFFFFF` ink) `9999px` primary pills, borderless soft secondary pills (`rgba(29,29,31,0.055)`), and bare `#0066CC` text links.
  - **Dark:** Edge-to-edge `#08090A` ground, matte `#141414` cards (`1px solid #2A2A2A`, `box-shadow: none`), `#1F1F1F` secondary pills, flat Grok `#FFFFFF` (`#08090A` ink) primary pills, and bare `#2997FF` links and focus rings.
  - **Status colors:** Reserve Apple HIG status colors (`#34C759`/`#30D158`, `#FF3B30`/`#FF453A`, `#FF9500`/`#FF9F0A`) strictly for charts, zones, and verdict states—never page chrome.
- **Buttons, Links, Typography & Cascade Hygiene:**
  - Never use hard-layered `inset` bevel buttons, stacked border rings, or bordered boxes around links. Always inherit global `AGENTS.md` fonts and headings (zero new font imports).
  - Always check for legacy `clean-tools.css` / `.wb-suite` `<button>` and `table th` cascade overrides inside the tool's scoped shell.
  - Always use logical RTL CSS (`inset-inline-start`, `padding-inline-start`, plus `html[dir='rtl']` overrides where needed) so `/ur/` mirrors cleanly without icon or placeholder clipping.
- **Interactive & Animation Freedom (Match the Causal Variable):**
  - Never force one generic candle-box template onto unrelated concepts—pick the visual and interaction mechanic that fits the concept:
    - Vertical close scrubbers for gaps/thresholds; boolean switchboards for structural preconditions; horizontal bar-by-bar steppers for timing races; dual-pane comparators for SMT/correlation.
    - Horizontal time clocks for sessions/macros/PO3; multi-phase steppers for cycles; interactive rulers for projections; live metric/R-multiple bars for risk and venue comparisons.
  - Co-locate native Side-by-Side plates inside each engine so no pairing falls back to a generic template.
  - Always code-split heavy interactive engines via `React.lazy()` with fixed-height `<Suspense>` skeletons (zero CLS) instead of raising `scripts/performance-budgets.json`, and read live `--cmp-*` / theme CSS variables inside SVGs (zero hardcoded hexes).
- **Mandatory Visual QA Rule:**
  - Never treat CLI lint/build alone as visual proof—always verify Light, Dark, and `/ur/` RTL rendering in a live browser (including zero overlapping SVG labels, zero console errors, and working interactive toggles) before reporting done.
