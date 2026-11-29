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

1. **Content Quality & Beginner-to-Advanced Depth:**
   - Start with crystal-clear intuition and plain-English answers for total beginners, then progress cleanly into exact mechanics, formulas, worked numerical examples, invalidation/edge cases, multi-asset nuances, and pre-execution checklists for advanced learners.
   - Preserve any required baseline sections in `src/data/curriculumPhase1.json` verbatim so `scripts/verify-curriculum-phase1-static.ts` passes cleanly.
   - Maintain LearnSMC's claims-gate rigor (explicit synthetic-example labels, no profit promises or unverified institutional assertions).
2. **SEO, AEO, AIO & GEO Structure:**
   - Natural primary keyword in `<title>`, `<h1>`, meta description, opening quick-answer box, and logical `<h2>`/`<h3>` hierarchy.
   - Scoped definition/formula cards, semantic comparison tables (`<table>`), direct AEO FAQ answers (`LessonFaq`, `.fvg-faq-card` style, `<h3>` `17px`, weight `600`, `var(--font-sans)`), and JSON-LD (`LearningResource`, `Article`, `FAQPage`, `DefinedTermSet`, `BreadcrumbList`).
3. **Typography, Icons & Visual Craft (No AI Slop):**
   - Strictly use M3 typography tokens (`--font-editorial` `Lora` `30px` desktop / `28px` mobile weight `400` for section `<h2>`; `--font-sans` `16px` weight `400` for body/FAQ answers; `--font-mono` + `tabular-nums` for numbers/formulas/ticks). Never add `@font-face`, `'Inter'`, `system-ui`, or raw `ui-monospace` stacks.
   - Use restrained Lucide icons paired with crisp editorial spacing—avoid neon glow cards, generic gradient SaaS hero templates, repetitive filler cards, or decorative fluff.
   - Build bespoke Colour-block Atlas 2D SVGs and Motion Study 02 interactive/3D animations (with reduced-motion support, keyboard controls, accurate labels, and EN/UR support).
4. **Full Bilingual Parity & Registration:**
   - Register the chapter in `src/components/chapterContentRegistry.ts`, `scripts/register-ssr-chapters.ts`, `scripts/seo-content.ts`, `scripts/urdu-pages.tsx`, `scripts/verify-chapter-sections.ts`, `src/data/curriculumReview.ts`, and `src/index.css`.
   - Provide natural, complete Urdu translations for every heading, paragraph, diagram label, table cell, checklist, quiz, and FAQ (with `html:lang(ur)` `letter-spacing: 0`, headings `line-height: 1.4`, body `line-height: 1.75–1.85`).
   - Verify all contextual/related links point to canonical `/learn/<slug>/` paths in `src/data/curriculumPhase1.json`.

## Phase 3: Build & Live Visual Verification

1. Run `npm run lint` (`tsc --noEmit`) and `npm run build` (plus any chapter-specific verifier script). Confirm zero errors across SEO, crawl, claims gate, Urdu localization, and bundle budgets.
2. Preview the built/running chapter in the **browser** (`browser` subagent on `http://localhost:3000/` or preview server):
   - Inspect **every single image, SVG diagram, and interactive/3D animation** in both desktop and mobile viewports (and light/dark + EN/UR).
   - Verify text inside SVGs/canvases is crisp, unclipped, accurately spelled, and properly aligned (never overlapping candles or axes).
   - Verify all animations, phase controls, play/pause/step buttons, and interactive calculators move and update smoothly.
   - Fix any visual or motion defect before moving to Phase 4.

## Phase 4: Top 5–6 Google URL Benchmark & 9+/10 Review

Adopt the mindset of a **Google Search Quality & Indexing insider** reviewing whether this page deserves to outrank the top results:
1. Search the chapter's `<PRIMARY_KEYWORD>` on Google (`search_web`) and inspect the **top 5–6 ranking URLs**.
2. Compare our rendered chapter directly against those 5–6 pages across:
   - Topic coverage (beginner foundations through advanced nuances/edge cases — is anything taught in the top results missing from ours?)
   - Heading structure, comparison tables, formulas, worked examples, and FAQs
   - Search intent satisfaction & direct AEO/AIO/GEO extractability
   - Visual clarity (diagrams, animations, icons, readability vs. walls of text)
3. Rate our page honestly out of 10 on each dimension:
   - **SEO**
   - **AEO** (Answer Engine Optimization)
   - **AIO** (AI Overview / LLM Citation Readiness)
   - **GEO** (Generative Engine Optimization)
   - **Content Quality & Completeness** (Basic -> Advanced)
   - **Beginner Friendliness**
   - **Originality / Zero Copyright Risk**
   - **Visual & Animation Polish (Non-AI-Slop)**
4. If **any category scores 9 or below** (`<= 9/10`), or if any useful subtopic/table/FAQ/visual from the top 5–6 URLs or YouTube research is missing or weak, update the chapter immediately, re-run `npm run lint && npm run build`, re-verify visuals in the browser, and re-score until every category clears **> 9/10**.
