---
name: audit-pulled-chapter
description: >-
  Safely pull, merge, audit, fix, and build-verify newly pushed curriculum chapters (e.g., from AI Studio) in the ict-smc repository. Use when the user pulls new chapters from GitHub or asks to audit new chapters for CSS, Material Design 3 typography, Chapter 3 heading/FAQ parity, Urdu localization, canonical URLs, preserved baseline text, or build issues.
---

# Audit & Integrate Pulled Chapters

Use this workflow after fetching/pulling a newly pushed chapter (such as from AI Studio) or before pushing new chapter work to GitHub.

## 1. Safe Git Pull & Shared-File Merge
1. Run `git status -s` and `git fetch origin`. Inspect incoming commits with `git log --oneline --stat HEAD..origin/main`.
2. If the working tree has local uncommitted changes, commit them locally first (using the repo author from `git log -n 1` if needed) so nothing is lost.
3. Run `git merge origin/main`. If conflicts occur in shared registration files, preserve **both** local and incoming chapters across:
   - `scripts/register-ssr-chapters.ts`
   - `scripts/seo-content.ts`
   - `scripts/urdu-pages.tsx`
   - `scripts/verify-chapter-sections.ts`
   - `src/components/chapterContentRegistry.ts`
   - `src/data/curriculumReview.ts`
   - `src/index.css`
4. Resolve runtime JSON conflicts (`src/i18n/runtime/*.json`, `src/data/catalog.generated.ts`) cleanly, then regenerate:
   - `npx tsx scripts/generate-catalog.ts`
   - `npx tsx scripts/generate-urdu-runtime.ts`
5. Confirm zero conflict markers (`<<<<<<<`, `=======`, `>>>>>>>`) remain in `src/` and `scripts/`.

## 2. CSS, Typography & Chapter 3 Parity Audit
Inspect the pulled chapter's stylesheet (`src/styles/*-lesson.css`) and TSX components:
- Verify **no** `@font-face`, `'Inter'`, broken `Source` (without `Sans 3`), `'Article Hand'`, `'Playground Hand'`, raw `system-ui`, hardcoded `ui-monospace, SFMono-Regular, ...` stacks, or inline SVG `fontFamily="sans-serif|monospace"` remain. Replace with `var(--font-sans)`, `var(--font-editorial)`, `var(--font-mono)` (with `font-variant-numeric: tabular-nums`), or `style={{ fontFamily: 'var(--font-...)' }}`.
- Verify section `<h2>` headings match Chapter 3: `font-family: var(--font-editorial); font-size: 30px; font-weight: 400; line-height: 1.29; letter-spacing: -0.02em;` (`28px` at `@media (max-width: 640px)`).
- Verify FAQs use `LessonFaq` (`.fvg-faq-card`, `<h3>` `17px`, weight `600`, `var(--font-sans)`).
- Verify no `'Noto Naskh Arabic'` declarations exist outside `src/styles/urdu.css`.

## 3. Baseline Fidelity, Urdu Translations & Canonical URLs
- Compare the chapter's preserved baseline paragraphs (`baselineSections`) in `src/data/chapters/<slug>Document.json` against `activeCurriculumChapters` from `src/data/chaptersData.ts` so `scripts/verify-curriculum-phase1-static.ts` has exact paragraph parity.
- Ensure every paragraph/heading/FAQ/quiz/table string in `<slug>Document.json` and the `sections` array in `curriculumPhase1.json` has an exact Urdu translation key in `<slug>Translations.ts` or `src/i18n/urdu.ts` (including matching punctuation/wording).
- Check all internal links in `*Content.tsx` and `*RelatedLinks` against canonical `/learn/<slug>/` slugs in `src/data/curriculumPhase1.json` and `src/i18n/locale.ts`.
- Check `scripts/performance-budgets.json` if new lazy chapters push `allJsRaw` past the current limit while keeping `initialJsRaw` and `initialCssRaw` under budget.

## 4. Verification
Run from `ict-smc`:
1. `npm run lint` (`tsc --noEmit`) — must exit `0`.
2. `npm run build` — must exit `0` (covering prerender, Urdu localization, SEO validation, claims gate, and bundle budget).
3. Any chapter-specific verification script in `scripts/verify-*-document.ts`.
4. Confirm in `dist/index.html` and `dist/ur/index.html` that English pages preload only `/fonts/source-sans-3.woff2` and `/fonts/lora.woff2`.
