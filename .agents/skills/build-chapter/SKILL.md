---
name: build-chapter
description: >-
  End-to-end research, authoring, anti-AI-slop visual design, browser verification, and top 5-6 Google URL benchmarking workflow for building new LearnSMC curriculum chapters. Use whenever the user asks to build, create, or rewrite any curriculum chapter.
---

# Build a New LearnSMC Chapter

Follow these four phases in strict order for every chapter requested. Do not skip research, visual browser checks, or the post-build Google comparison.

## Phase 1: Deep Research (Google + YouTube)

Before writing any chapter data or TSX components:
1. Identify the chapter's **title** and **primary keyword** (plus secondary/long-tail terms). Ask the user any clarifying questions upfront if scope, target chapter ID, or topic angle is ambiguous.
2. Execute deep research across **Google** (`search_web`) and **YouTube** using this internal brief (replacing `<CHAPTER_TITLE>` and `<PRIMARY_KEYWORD>` with the chapter's actual title and keyword):

   > Do a deep research on this title `"<CHAPTER_TITLE>"`. Primary keyword `"<PRIMARY_KEYWORD>"`.
   > Also search Google and YouTube to see what is being taught and which related keywords are searched for this title and topic. Capture all headings, comparisons, tables, FAQs, definitions, edge cases, and visual explanations relevant to SEO, AEO, AIO, and GEO.
   > Cover everything for every audience—from total beginner to advanced practitioner—so nothing important taught or searched on Google or YouTube about `<PRIMARY_KEYWORD>` is missing.
   > Keep all notes and synthesis in LearnSMC's own original educational style (zero copyright/plagiarism issues) while identifying every concept that benefits from custom diagrams, charts, or animations rather than plain text alone.

3. Save clean dated research notes in `docs/` (keeping `sources/` read-only), listing consulted URLs, searched queries, beginner-to-advanced topic map, competitor gaps, and planned visuals.

## Phase 2: Anti-AI-Slop Authoring & UI Implementation

1. **Content Quality, Claims-Gate & YMYL Compliance:**
   - Start with crystal-clear intuition and plain-English answers for total beginners, then progress cleanly into exact mechanics, formulas, worked numerical examples, invalidation/edge cases, multi-asset nuances, and pre-execution checklists for advanced learners.
   - Preserve any required baseline sections in `src/data/curriculumPhase1.json` verbatim so `scripts/verify-curriculum-phase1-static.ts` passes cleanly.
   - Maintain LearnSMC's claims-gate rigor (explicit synthetic-example labels, no profit promises or unverified institutional assertions).
   - **Banned source/meta phrasing in visible copy:** Never cite specific ICT episodes, video timestamps, `"Month N"` references in prose, `"ICT chart studies"`, `"Related primary sources"`, meta/audit phrasing, or ungrounded pip targets/hype. Keep existing live URL slugs intact for URL stability (e.g., Chapter 60's `month-6` slug).
   - **Single YMYL disclaimer:** Render strictly **one** `.ymyl-disclaimer` financial notice per chapter page (neither zero nor duplicated).
   - **Related chapters:** Use the shared `"Continue Studying / Related Chapters"` component/styling rather than ad-hoc related links.
3. **Semantic Highlighting & Unique Internal Links:**
   - **Color-coded semantic highlights:** Highlight key concepts, exact numeric levels/windows, confirmation cues, and invalidation/risk warnings using restrained semantic tokens (`.hl-key`, `.hl-level`, `.hl-confirm`, `.hl-warn`, plus `.hl-line-*` key-line callouts in `src/styles/lesson-semantics.css`) via the shared `renderLessonRichText` helper in `src/utils/lessonRichText.tsx`. Keep contrast crisp across light and dark modes (never rainbow/neon clutter).
   - **Unique internal links (once per target URL per chapter):** Link every relevant internal `/learn/<slug>/` topic naturally inside chapter prose and related links, strictly deduplicating by canonical target URL per chapter (`usedUrls: Set<string>`) so repeated mentions of a term (e.g., multiple FVG or Breaker references) only link once per chapter.
4. **SEO, AEO, AIO, GEO & Routing/Linking:**
   - Natural primary keyword in `<title>`, crisp definitional `<h1>`, meta description (**126–154 characters**), opening quick-answer box, and logical `<h2>`/`<h3>` hierarchy.
   - Scoped definition/formula cards, semantic comparison tables (`<table>`), direct AEO FAQ answers (`LessonFaq`, `.fvg-faq-card` style, `<h3>` `17px`, weight `600`, `var(--font-sans)`), and JSON-LD (`LearningResource`, `Article`, `FAQPage`, `DefinedTermSet`, `BreadcrumbList`).
   - **Locale-prefix & trailing-slash discipline:** Keep `/ur/` prefixes on all internal links within `/ur/` routes, keep EN links unprefixed, end all internal paths with a trailing slash (`/`), and never link to `/index.html` or legacy aliases.
   - **DOM `#anchor` validation & crawlable nav:** Ensure every in-page `#anchor` link resolves to an actual rendered `id="..."` on the target page. Use semantic `<a href="...">` elements for chapter cards and navigation links—never `<button onClick>`.
   - **Redirects, sitemap & OG images:** If a slug changes or an alias is added, sync single-hop `301` redirects across `src/worker.ts`, `_redirects`, and `vercel.json` (asserted by `scripts/validate-seo.ts` and `scripts/verify-crawl.ts`), and exclude redirected or `noindex` routes from `sitemap.xml`. Confirm both EN and UR OG/social image assets exist in `public/` and return `200` (no 404s).
3. **Typography, Icons, Visual Craft, Animations & SSR:**
   - **Self-hosted WOFF2 & M3 tokens:** Use self-hosted WOFF2 fonts only—never add external Google Fonts CDN `<link>` tags, never add `@font-face` rules outside `src/styles/typography.css`, and never preload `noto-naskh-arabic.woff2` globally on English routes. Reference `--md-sys-typescale-*` tokens in `src/styles/typography.css` (`--font-editorial` `Lora` `30px` desktop / `28px` mobile weight `400` for section `<h2>`; `--font-sans` `16px` weight `400` for body/FAQ answers; `--font-mono` + `tabular-nums` for numbers/formulas/ticks). Never use `'Inter'`, `system-ui`, or raw `ui-monospace` stacks.
   - **`Patrick Hand` scope:** `Patrick Hand` (`--md-ref-typeface-hand` / `--font-hand` / `--pg-hand` in `src/styles/typography.css`) is allowed only for explicit handwriting/playground accents—never for body prose, headings, tables, or FAQ answers, and never preloaded on English routes.
   - **SVG typography:** SVG `<text>` must use `var(--font-sans)` or `var(--font-mono)` (never hardcoded `sans-serif`/`monospace`) and inherit the Urdu font stack under `html:lang(ur)`.
   - Use restrained Lucide icons paired with crisp editorial spacing—avoid neon glow cards, generic gradient SaaS hero templates, repetitive filler cards, or decorative fluff.
   - **Bespoke visuals & state-driven animations:** Build Colour-block Atlas 2D SVGs and Motion Study 02 interactive/3D animations (with reduced-motion support, keyboard controls, accurate labels, and EN/UR support). Interactive animations must be genuinely state-driven (`setInterval` or `requestAnimationFrame` with proper cleanup) with working **Play, Pause, Step, and Reset** controls—never CSS-only loops disguised as interactive players.
   - **Synchronous SSR & hydration parity:** Static SVG diagrams must render synchronously during SSR so they appear in initial HTML without client-JS flash. Client hydration (`startApp.tsx`) must preserve SSR parity and never collapse user-opened `<details>` FAQ panels.
4. **Bundling, CSS Scoping, Bilingual Parity & Registration:**
   - Register the chapter in `src/components/chapterContentRegistry.ts`, `scripts/register-ssr-chapters.ts`, `scripts/seo-content.ts`, `scripts/urdu-pages.tsx`, `scripts/verify-chapter-sections.ts`, `src/data/curriculumReview.ts`, and `vite.config.ts` (`ROUTE_CSS_MAP`). Scope chapter/track-specific styles via `ROUTE_CSS_MAP` in `vite.config.ts` rather than bloating global `src/index.css`.
   - **Strict bundle budget & lazy-loading (`scripts/verify-bundle-budget.mjs`):** Lazy-load all Three.js scenes, `InteractiveDiagram`, `ReadingChart`, and heavy chapter widgets per route—never eagerly import them into shared layouts or entry chunks. Keep initial entry JS minimal (`data-defer-practice="true"`) and never pull monolithic data files (`curriculum-phase1`, `catalog.generated.ts`) into shared/root chunks. Split Urdu chapter translations into per-slug runtime chunks under `src/i18n/runtime/`.
   - **Full EN + UR parity (0 missing keys):** Provide natural, complete Urdu translations for every heading, paragraph, diagram label, table cell, checklist, quiz, and FAQ (with `html:lang(ur)` `letter-spacing: 0`, headings `line-height: 1.4`, body `line-height: 1.75–1.85`), with **0 missing keys** in `urdu-generated.json` and `src/i18n/diagrams-urdu.json` (for SVG diagram labels).
   - Verify all contextual/related links point to canonical `/learn/<slug>/` paths in `src/data/curriculumPhase1.json`.
   - **Package manager:** Use `npm` and `package-lock.json` strictly; never generate or commit `bun.lock` (must match `chartlab-guards.yml`).

## Phase 3: Build & Live Visual Verification

1. Run all verification gates using `npm` only and confirm **zero errors** across:
   - `npm run lint` (`tsc --noEmit`)
   - `npm run build`
   - `scripts/validate-seo.ts`
   - `scripts/verify-crawl.ts`
   - `scripts/verify-claims-gate.ts` & `scripts/verify-emitted-claims.ts`
   - `scripts/verify-bundle-budget.mjs`
   - `scripts/verify-chapter-sections.ts` (and any chapter-specific verifier)
2. Preview the built/running chapter in the **browser** (`browser` subagent on `http://localhost:3000/` or preview server):
   - Inspect **every single image, SVG diagram, and interactive/3D animation** in both desktop and mobile viewports (and light/dark + EN/UR).
   - Confirm strictly one `.ymyl-disclaimer` renders, EN and UR OG/social image assets exist in `public/` and return `200`, and every in-page `#anchor` link resolves to a rendered `id`.
   - Confirm static SVG diagrams render in initial SSR HTML without client-JS flash, and client hydration (`startApp.tsx`) preserves SSR parity without collapsing user-opened `<details>` FAQ panels.
   - Verify text inside SVGs/canvases is crisp, unclipped, accurately spelled, and properly aligned (never overlapping candles or axes).
   - Verify all state-driven animations have working **Play, Pause, Step, and Reset** controls and interactive calculators update smoothly.
   - Fix any visual or motion defect before moving to Phase 4.

## Phase 4: Top 5–6 Google URL Benchmark & 9+/10 Review

Adopt the mindset of a **Google Search Quality & Indexing insider** reviewing whether this page deserves to outrank the top results:
1. Search the chapter's `<PRIMARY_KEYWORD>` on Google (`search_web`) and inspect the **top 5–6 ranking URLs**.
2. Compare our rendered chapter directly against those 5–6 pages across:
   - Topic coverage (beginner foundations through advanced nuances/edge cases — is anything taught in the top results missing from ours?)
   - Heading structure, comparison tables, formulas, worked examples, and FAQs
   - Search intent satisfaction & direct AEO/AIO/GEO extractability
   - Visual clarity (diagrams, animations, icons, readability vs. walls of text)
3. Rate our page honestly out of 10 across these 8 dimensions:
   1. **SEO**
   2. **AEO** (Answer Engine Optimization)
   3. **AIO** (AI Overview / LLM Citation Readiness)
   4. **GEO** (Generative Engine Optimization)
   5. **Content Quality & Completeness** (Basic -> Advanced)
   6. **Beginner Friendliness**
   7. **Originality / Zero Copyright Risk**
   8. **Visual & Animation Polish (Non-AI-Slop)**
4. If **any category scores 9 or below** (`<= 9/10`), or if any useful subtopic/table/FAQ/visual from the top 5–6 URLs or YouTube research is missing or weak, update the chapter immediately, re-run `npm run lint && npm run build`, re-verify visuals in the browser, and re-score until every category clears **> 9/10**.
