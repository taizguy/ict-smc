import fs from 'node:fs';
import path from 'node:path';
import { parse } from 'parse5';
import { activeCurriculumChapters } from '../src/data/chaptersData';
import { REBUILT_CONTENT_CHAPTER_IDS } from '../src/components/chapterContentRegistry';

type Locale = 'en' | 'ur';

interface ManifestRecord {
  path: string;
  title?: string;
  description?: string;
  outputPath: string;
  indexable?: boolean;
}

interface FailureItem {
  chapterId: number;
  slug: string;
  locale: Locale | 'both' | 'source';
  detail: string;
  file?: string;
}

interface CheckSummary {
  checkNumber: number;
  name: string;
  passedChapters: number;
  failedChapters: number;
  passedPages: number;
  failedPages: number;
  failures: FailureItem[];
  notes?: Record<string, unknown>;
}

const ROOT = process.cwd();
const DIST_DIR = path.join(ROOT, 'dist');
const OUT_DIR = path.join(ROOT, 'outputs', 'final-audit-97');

// Parse5 AST helpers
function walkWithParents(root: any): { all: any[]; parentMap: WeakMap<any, any> } {
  const all: any[] = [];
  const parentMap = new WeakMap<any, any>();
  const stack: any[] = [root];
  while (stack.length > 0) {
    const node = stack.pop();
    all.push(node);
    const children = node.childNodes || [];
    for (let i = children.length - 1; i >= 0; i--) {
      parentMap.set(children[i], node);
      stack.push(children[i]);
    }
  }
  return { all, parentMap };
}

function attr(node: any, key: string): string | undefined {
  return node.attrs?.find((a: any) => a.name === key)?.value;
}

function classList(node: any): string[] {
  const cls = attr(node, 'class') || '';
  return cls.split(/\s+/).filter(Boolean);
}

function hasClass(node: any, cls: string): boolean {
  return classList(node).includes(cls);
}

function hasAncestor(node: any, parentMap: WeakMap<any, any>, predicate: (n: any) => boolean): boolean {
  let cur = parentMap.get(node);
  while (cur) {
    if (predicate(cur)) return true;
    cur = parentMap.get(cur);
  }
  return false;
}

function findAncestor(node: any, parentMap: WeakMap<any, any>, predicate: (n: any) => boolean): any | undefined {
  let cur = parentMap.get(node);
  while (cur) {
    if (predicate(cur)) return cur;
    cur = parentMap.get(cur);
  }
  return undefined;
}

function getVisibleText(node: any, skipTags = new Set(['script', 'style', 'noscript', 'template'])): string {
  if (!node) return '';
  if (node.nodeName === '#text') return node.value || '';
  if (node.tagName && skipTags.has(node.tagName.toLowerCase())) return '';
  return (node.childNodes || []).map((c: any) => getVisibleText(c, skipTags)).join(' ');
}

function getRawText(node: any): string {
  if (!node) return '';
  if (node.nodeName === '#text') return node.value || '';
  return (node.childNodes || []).map((c: any) => getRawText(c)).join('');
}

function norm(s: string): string {
  return s.replace(/\s+/g, ' ').trim();
}

function snippetAround(str: string, index: number, len = 40): string {
  const start = Math.max(0, index - len);
  const end = Math.min(str.length, index + len);
  return norm(str.slice(start, end));
}

// Build map of all HTML files in dist/ for cross-page #fragment verification
function buildDistIdIndex(manifest: ManifestRecord[]): {
  byRoute: Map<string, { file: string; ids: Set<string>; html: string }>;
} {
  const byRoute = new Map<string, { file: string; ids: Set<string>; html: string }>();
  for (const rec of manifest) {
    const full = path.join(DIST_DIR, rec.outputPath);
    if (!fs.existsSync(full)) continue;
    const html = fs.readFileSync(full, 'utf8');
    // Fast extraction of id="..." attributes across the whole rendered page
    const ids = new Set<string>();
    const idRe = /\sid\s*=\s*["']([^"']+)["']/gi;
    let m: RegExpExecArray | null;
    while ((m = idRe.exec(html)) !== null) {
      ids.add(m[1]);
    }
    byRoute.set(rec.path, { file: rec.outputPath, ids, html });
  }
  return { byRoute };
}

// Parse chapterContentRegistry.ts to map chapterId -> source component & data files
function buildChapterSourceMap(): Map<number, string[]> {
  const registryPath = path.join(ROOT, 'src', 'components', 'chapterContentRegistry.ts');
  const content = fs.readFileSync(registryPath, 'utf8');
  const map = new Map<number, string[]>();

  // Split around `case <num>:` blocks inside loadChapterModule
  const caseRe = /case\s+(\d+)\s*:/g;
  const matches: { id: number; idx: number }[] = [];
  let m: RegExpExecArray | null;
  while ((m = caseRe.exec(content)) !== null) {
    matches.push({ id: Number(m[1]), idx: m.index });
  }

  for (let i = 0; i < matches.length; i++) {
    const start = matches[i].idx;
    const end = i + 1 < matches.length ? matches[i + 1].idx : content.length;
    const block = content.slice(start, end);
    // If fall-through case (no import or return in this slice before next case), look ahead until next `return mod`
    let effectiveBlock = block;
    if (!block.includes('import(') && i + 1 < matches.length) {
      const returnIdx = content.indexOf('return reg(', start);
      if (returnIdx > start) {
        effectiveBlock = content.slice(start, returnIdx + 20);
      }
    }
    const imports: string[] = [];
    const impRe = /import\(\s*['"]([^'"]+)['"]\s*\)/g;
    let im: RegExpExecArray | null;
    while ((im = impRe.exec(effectiveBlock)) !== null) {
      const resolved = path.resolve(path.dirname(registryPath), im[1]);
      for (const ext of ['.tsx', '.ts', '/index.tsx', '/index.ts']) {
        if (fs.existsSync(resolved + ext)) {
          imports.push(resolved + ext);
          break;
        }
      }
    }
    map.set(matches[i].id, imports);
  }
  return map;
}

// Collect transitive local imports under src/components or src/utils for a chapter's root files
function collectComponentGraph(entryFiles: string[], maxDepth = 3): string[] {
  const visited = new Set<string>();
  const queue: { file: string; depth: number }[] = entryFiles.map((f) => ({ file: f, depth: 0 }));
  while (queue.length > 0) {
    const { file, depth } = queue.shift()!;
    if (visited.has(file) || !fs.existsSync(file)) continue;
    visited.add(file);
    if (depth >= maxDepth) continue;
    const text = fs.readFileSync(file, 'utf8');
    const importRe = /(?:import\s*(?:[^'"]*from\s*)?|import\s*\(\s*)['"](\.[^'"]+)['"]/g;
    let m: RegExpExecArray | null;
    while ((m = importRe.exec(text)) !== null) {
      const rel = m[1];
      if (!rel.startsWith('.')) continue;
      const base = path.resolve(path.dirname(file), rel);
      for (const ext of ['.tsx', '.ts', '']) {
        const candidate = base + ext;
        if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
          if (candidate.includes(`${path.sep}src${path.sep}components${path.sep}`)) {
            queue.push({ file: candidate, depth: depth + 1 });
          }
          break;
        }
      }
    }
  }
  return [...visited];
}

function main() {
  const manifestPath = path.join(DIST_DIR, 'seo-manifest.json');
  if (!fs.existsSync(manifestPath)) {
    console.error('ERROR: dist/seo-manifest.json not found.');
    process.exit(1);
  }
  const manifest: ManifestRecord[] = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  const manifestMap = new Map<string, ManifestRecord>(manifest.map((r) => [r.path, r]));
  const { byRoute } = buildDistIdIndex(manifest);
  const chapterSourceMap = buildChapterSourceMap();

  console.log(`Loaded ${activeCurriculumChapters.length} chapters from chaptersData.ts`);
  console.log(`Loaded ${manifest.length} routes from dist/seo-manifest.json`);

  // Prepare Check containers
  const checks: Record<number, CheckSummary> = {
    1: { checkNumber: 1, name: 'Single Financial Notice (.ymyl-disclaimer)', passedChapters: 0, failedChapters: 0, passedPages: 0, failedPages: 0, failures: [] },
    2: { checkNumber: 2, name: 'Prohibited Terms & Phrasing', passedChapters: 0, failedChapters: 0, passedPages: 0, failedPages: 0, failures: [] },
    3: { checkNumber: 3, name: 'No Episode / Playlist Source Citations', passedChapters: 0, failedChapters: 0, passedPages: 0, failedPages: 0, failures: [] },
    4: { checkNumber: 4, name: '"On This Page" Table of Contents', passedChapters: 0, failedChapters: 0, passedPages: 0, failedPages: 0, failures: [] },
    5: { checkNumber: 5, name: '"Continue Studying" Styling Consistency', passedChapters: 0, failedChapters: 0, passedPages: 0, failedPages: 0, failures: [] },
    6: { checkNumber: 6, name: 'Table Styling Completeness', passedChapters: 0, failedChapters: 0, passedPages: 0, failedPages: 0, failures: [] },
    7: { checkNumber: 7, name: 'Key Terms & Inline Links Highlighting', passedChapters: 0, failedChapters: 0, passedPages: 0, failedPages: 0, failures: [] },
    8: { checkNumber: 8, name: 'Unique / Distinctive Links Highlighting', passedChapters: 0, failedChapters: 0, passedPages: 0, failedPages: 0, failures: [] },
    9: { checkNumber: 9, name: 'Diagrams (SVG) & Interactive Animations', passedChapters: 0, failedChapters: 0, passedPages: 0, failedPages: 0, failures: [] },
    10: { checkNumber: 10, name: 'Bidirectional / Return Navigation & Anchors', passedChapters: 0, failedChapters: 0, passedPages: 0, failedPages: 0, failures: [] },
    11: { checkNumber: 11, name: 'Curriculum Quality & SEO Gates (Parity, Headings, Meta, Mobile/Theme)', passedChapters: 0, failedChapters: 0, passedPages: 0, failedPages: 0, failures: [] },
    12: { checkNumber: 12, name: 'Key Takeaways Card Design (.fvg-takeaways)', passedChapters: 0, failedChapters: 0, passedPages: 0, failedPages: 0, failures: [] },
  };

  // Track chapter-level pass/fail per check
  const chapterFailSets: Record<number, Set<number>> = {};
  for (let i = 1; i <= 12; i++) chapterFailSets[i] = new Set<number>();

  const recordFail = (checkNum: number, item: FailureItem) => {
    checks[checkNum].failures.push(item);
    chapterFailSets[checkNum].add(item.chapterId);
  };

  // Distribution tracking
  const relatedVariantCounts: Record<string, number> = {};
  const tableWrapperCounts: Record<string, number> = {};
  const proseLinkClassCounts: Record<string, number> = {};
  const missingReturnNavChapters = new Set<number>();
  const cssAssetCache = new Map<string, string>();
  const loadCssAsset = (href: string): string => {
    if (cssAssetCache.has(href)) return cssAssetCache.get(href)!;
    const filePath = path.join(DIST_DIR, href.replace(/^\//, ''));
    const css = fs.existsSync(filePath) ? fs.readFileSync(filePath, 'utf8') : '';
    cssAssetCache.set(href, css);
    return css;
  };

  // Prohibited regexes for Check 2
  const prohibitedPatterns: { label: string; regex: RegExp }[] = [
    { label: 'ict episode', regex: /\bict\s+episode\b/gi },
    { label: 'mentorship episode', regex: /\bmentorship\s+episode\b/gi },
    { label: 'episode N', regex: /\bepisode\s+\d+\b/gi },
    { label: 'ep N', regex: /\bep\.?\s*\d+\b/gi },
    { label: 'month N', regex: /\bmonth\s+\d+\b/gi },
    { label: 'ict chart studies', regex: /\bict\s+chart\s+studies\b/gi },
    { label: 'related primary sources', regex: /\brelated\s+primary\s+sources\b/gi },
    { label: 'placeholder token', regex: /\b(TBD|TODO|FIXME)\b/g },
    { label: 'lorem ipsum', regex: /\blorem\s+ipsum\b/gi },
    { label: 'meta/audit label', regex: /Quick Definitions for AI/gi },
    { label: 'pip target hype', regex: /\b\d+\+?\s*pips?\s+(guaranteed|every\s+day|daily\s+target|per\s+day)\b/gi },
  ];

  // Verify global return-navigation (?from=<path>#<section-id>) & legacy visual wiring
  const returnBannerPath = path.join(ROOT, 'src', 'components', 'ReturnToSectionBanner.tsx');
  const readingLayoutPath = path.join(ROOT, 'src', 'components', 'ReadingRoomLayout.tsx');
  const chapterRoomPath = path.join(ROOT, 'src', 'components', 'ChapterRoom.tsx');
  const legacyVisualPath = path.join(ROOT, 'src', 'components', 'LegacyChapterVisual.tsx');
  const hasReturnBanner = fs.existsSync(returnBannerPath) && fs.readFileSync(returnBannerPath, 'utf8').includes('from');
  const readingLayoutSrc = fs.existsSync(readingLayoutPath) ? fs.readFileSync(readingLayoutPath, 'utf8') : '';
  const hasReturnClickHandler = readingLayoutSrc.includes('?from=') || readingLayoutSrc.includes("searchParams.set('from'") || readingLayoutSrc.includes('from=');
  const chapterRoomSrc = fs.existsSync(chapterRoomPath) ? fs.readFileSync(chapterRoomPath, 'utf8') : '';
  const hasHashScrollMount = chapterRoomSrc.includes('window.location.hash') || chapterRoomSrc.includes('getElementById');
  const hasLegacyVisualMount = chapterRoomSrc.includes('<LegacyChapterVisual');
  const legacyVisualSrc = fs.existsSync(legacyVisualPath) ? fs.readFileSync(legacyVisualPath, 'utf8') : '';
  const hasLegacyTimer = /requestAnimationFrame|setInterval/.test(legacyVisualSrc);
  const hasLegacyPlay = /\bPlay\b|playing/i.test(legacyVisualSrc);
  const hasLegacyPause = /\bPause\b/i.test(legacyVisualSrc);
  const hasLegacyStep = /\bStep\b/i.test(legacyVisualSrc);
  const hasLegacyReset = /\bReset\b/i.test(legacyVisualSrc);

  // Store EN vs UR parsed metrics for Check 9 & 11 parity comparison
  const perChapterParsed: Record<
    number,
    {
      en?: { sections: number; tables: number; svgs: number; faqs: number; svgLabels: string[] };
      ur?: { sections: number; tables: number; svgs: number; faqs: number; svgLabels: string[] };
    }
  > = {};

  for (const chapter of activeCurriculumChapters) {
    perChapterParsed[chapter.id] = {};
    const pageCheckFailed: Record<Locale, Set<number>> = { en: new Set(), ur: new Set() };

    for (const locale of ['en', 'ur'] as const) {
      const route = `${locale === 'ur' ? '/ur' : ''}/learn/${chapter.slug}/`;
      const record = manifestMap.get(route);
      if (!record) {
        for (let c = 1; c <= 12; c++) {
          recordFail(c, { chapterId: chapter.id, slug: chapter.slug, locale, detail: `Missing route in seo-manifest.json: ${route}` });
          pageCheckFailed[locale].add(c);
        }
        continue;
      }
      const htmlPath = path.join(DIST_DIR, record.outputPath);
      if (!fs.existsSync(htmlPath)) {
        for (let c = 1; c <= 12; c++) {
          recordFail(c, { chapterId: chapter.id, slug: chapter.slug, locale, detail: `Missing HTML file: ${record.outputPath}` });
          pageCheckFailed[locale].add(c);
        }
        continue;
      }

      const html = fs.readFileSync(htmlPath, 'utf8');
      const doc = parse(html);
      const { all, parentMap } = walkWithParents(doc);

      const mainEl = all.find((n) => n.tagName === 'main') || all.find((n) => n.tagName === 'body') || doc;
      const chapterBodyEl = all.find((n) => hasClass(n, 'rr-chapter-body')) || mainEl;
      const textContentEl = all.find((n) => hasClass(n, 'rr-text-content'));

      // === CHECK 1: Single Financial Notice (.ymyl-disclaimer) ===
      const ymylEls = all.filter((n) => hasClass(n, 'ymyl-disclaimer'));
      if (ymylEls.length !== 1) {
        recordFail(1, {
          chapterId: chapter.id,
          slug: chapter.slug,
          locale,
          file: record.outputPath,
          detail: `Expected exactly 1 .ymyl-disclaimer, found ${ymylEls.length}`,
        });
        pageCheckFailed[locale].add(1);
      }
      // Check for alternate/legacy disclaimer blocks outside .ymyl-disclaimer
      const altDisclaimers = all.filter((n) => {
        if (n.tagName !== 'aside' && n.tagName !== 'section') return false;
        if (hasClass(n, 'ymyl-disclaimer') || hasAncestor(n, parentMap, (p) => hasClass(p, 'ymyl-disclaimer'))) return false;
        const heading = all.find(
          (h) =>
            (h.tagName === 'h2' || h.tagName === 'h3') &&
            hasAncestor(h, parentMap, (p) => p === n),
        );
        if (!heading) return false;
        const hText = norm(getVisibleText(heading));
        return /Financial education and risk notice|Risk Disclosure|مالیاتی تعلیم/i.test(hText);
      });
      if (altDisclaimers.length > 0) {
        recordFail(1, {
          chapterId: chapter.id,
          slug: chapter.slug,
          locale,
          file: record.outputPath,
          detail: `Found ${altDisclaimers.length} alternate/legacy disclaimer block(s) outside .ymyl-disclaimer`,
        });
        pageCheckFailed[locale].add(1);
      }

      // === CHECK 2: Prohibited Terms & Phrasing ===
      const titleEl = all.find((n) => n.tagName === 'title' && !hasAncestor(n, parentMap, (p) => p.tagName === 'svg'));
      const metaDescEl = all.find(
        (n) => n.tagName === 'meta' && attr(n, 'name')?.toLowerCase() === 'description',
      );
      const visibleMainText = norm(getVisibleText(chapterBodyEl));
      const titleText = titleEl ? norm(getVisibleText(titleEl)) : '';
      const metaDescText = metaDescEl ? norm(attr(metaDescEl, 'content') || '') : '';
      const combinedVisible = `${titleText} | ${metaDescText} | ${visibleMainText}`;

      for (const pat of prohibitedPatterns) {
        pat.regex.lastIndex = 0;
        const m = pat.regex.exec(combinedVisible);
        if (m) {
          recordFail(2, {
            chapterId: chapter.id,
            slug: chapter.slug,
            locale,
            file: record.outputPath,
            detail: `Matched "${pat.label}" (${m[0]}) — "${snippetAround(combinedVisible, m.index)}"`,
          });
          pageCheckFailed[locale].add(2);
        }
      }

      // Video timestamp check: HH:MM:SS or MM:SS in prose/captions/citations (excluding OHLC/orderbook tables, SVGs, and millisecond ticks)
      const proseOnlyText = norm(
        all
          .filter((n) => n.tagName === 'p' && hasAncestor(n, parentMap, (p) => p === chapterBodyEl) && !hasAncestor(n, parentMap, (p) => p.tagName === 'table' || p.tagName === 'svg'))
          .map((p) => getVisibleText(p))
          .join(' '),
      );
      const tsRe = /\b(?:\d{1,2}:[0-5]\d:[0-5]\d(?!\.\d)|[0-5]?\d:[0-5]\d(?!\.\d))\b/g;
      let tsMatch: RegExpExecArray | null;
      const tsHits: string[] = [];
      while ((tsMatch = tsRe.exec(proseOnlyText)) !== null) {
        const idx = tsMatch.index;
        const val = tsMatch[0];
        const ctx = proseOnlyText.slice(Math.max(0, idx - 85), Math.min(proseOnlyText.length, idx + val.length + 85));
        const nearCtx = proseOnlyText.slice(Math.max(0, idx - 25), Math.min(proseOnlyText.length, idx + val.length + 25));
        const isClockTime =
          /(AM|PM|EST|EDT|UTC|GMT|NY|New York|London|Tokyo|Asia|Sydney|Frankfurt|ET\b|PST|CST|PKT|RTH|ETH|open|close|session|killzone|macro|window|midnight|noon|candle|bar|lunch|pre-market|opening range|daily|weekly|clock|time|rebalance|auction|print|save|reclaim|return|decision|expire|expiry|locking|plan|confirmation\s+timestamp|release\s+timestamp|bar-open\s+timestamp|FVG|CE|C1|C2|C3|بار|کینڈل|نیویارک|اوپن|کلوز|صبح|شام|سیشن|وقت|پر|سے|تک|ایکسپائری|انٹراڈے|فیصلے|منصوبے|کھلنے|اختتام|–|-|to\s+\d)/i.test(ctx) ||
          /^\d{1,2}:(00|15|30|45|50|59|05|10|20|40)$/.test(val);
        const immediateClock = /\b(?:AM|PM|EST|EDT|UTC|GMT|NY|New York|PKT|Stop Hunt)\b/i.test(nearCtx);
        const hasVideoCtx = !immediateClock && (
          /\b(video|youtube|watch|minute\s+mark|lecture|recording)\b/i.test(ctx) ||
          (/\btimestamp\b/i.test(ctx) && !/\b(confirmation|release|bar(?:-open)?|closing|opening|candle|expiry)\s+timestamp\b/i.test(ctx) && !/Timestamp،\s*Bar/i.test(ctx))
        );
        if (!isClockTime || hasVideoCtx) {
          tsHits.push(`${val} ("${norm(ctx)}")`);
        }
      }
      if (tsHits.length > 0) {
        recordFail(2, {
          chapterId: chapter.id,
          slug: chapter.slug,
          locale,
          file: record.outputPath,
          detail: `Potential video timestamp(s): ${tsHits.slice(0, 3).join('; ')}`,
        });
        pageCheckFailed[locale].add(2);
      }

      // === CHECK 3: No Episode / Playlist Source Citations ===
      const reviewEl = all.find((n) => hasClass(n, 'curriculum-review'));
      const bodyLinks = all.filter((n) => n.tagName === 'a' && hasAncestor(n, parentMap, (p) => p === chapterBodyEl));
      const ytLinks = bodyLinks.filter((a) => {
        const hrefVal = attr(a, 'href') || '';
        return /youtube\.com\/watch|youtu\.be\/|playlist\?list=/i.test(hrefVal);
      });
      if (ytLinks.length > 0) {
        recordFail(3, {
          chapterId: chapter.id,
          slug: chapter.slug,
          locale,
          file: record.outputPath,
          detail: `${ytLinks.length} YouTube/playlist link(s) in chapter body (e.g. ${attr(ytLinks[0], 'href')})`,
        });
        pageCheckFailed[locale].add(3);
      }
      if (reviewEl) {
        const revText = norm(getVisibleText(reviewEl));
        if (/\b(ICT\s+2022|ICT\s+Core\s+Month|Episode\s+\d+|Mentorship\s+video|youtube\.com|youtu\.be|playlist)\b/i.test(revText)) {
          recordFail(3, {
            chapterId: chapter.id,
            slug: chapter.slug,
            locale,
            file: record.outputPath,
            detail: `CurriculumReview references mentorship video/episode/playlist: "${revText.slice(0, 140)}..."`,
          });
          pageCheckFailed[locale].add(3);
        }
      }
      // Scan emitted <script type="application/ld+json"> for source-citation leaks
      const ldScripts = all.filter((n) => n.tagName === 'script' && attr(n, 'type') === 'application/ld+json');
      for (const lds of ldScripts) {
        const rawLd = getRawText(lds);
        const ldMatch = /(?:youtube\.com\/watch\?[^\s"']+|youtu\.be\/[^\s"']+|playlist\?list=[^\s"']+|ICT\s+2022\s+Mentorship\s+—\s+Episode\s+\d+|Episode\s+\d+)/i.exec(rawLd);
        if (ldMatch) {
          recordFail(3, {
            chapterId: chapter.id,
            slug: chapter.slug,
            locale,
            file: record.outputPath,
            detail: `JSON-LD leaks source citation: "${ldMatch[0]}"`,
          });
          pageCheckFailed[locale].add(3);
          break;
        }
      }

      // === CHECK 4: "On This Page" Table of Contents ===
      const tocAside = all.find((n) => n.tagName === 'aside' && hasClass(n, 'rr-local-contents'));
      if (!tocAside) {
        recordFail(4, {
          chapterId: chapter.id,
          slug: chapter.slug,
          locale,
          file: record.outputPath,
          detail: 'Missing <aside class="rr-local-contents"> TOC',
        });
        pageCheckFailed[locale].add(4);
      } else {
        const tocEyebrow = all.find((n) => hasClass(n, 'rr-eyebrow') && hasAncestor(n, parentMap, (p) => p === tocAside));
        const eyebrowText = tocEyebrow ? norm(getVisibleText(tocEyebrow)) : '';
        if (!eyebrowText) {
          recordFail(4, { chapterId: chapter.id, slug: chapter.slug, locale, file: record.outputPath, detail: 'Empty TOC eyebrow label' });
          pageCheckFailed[locale].add(4);
        }
        const tocLinks = all.filter((n) => n.tagName === 'a' && hasAncestor(n, parentMap, (p) => p === tocAside));
        if (tocLinks.length === 0) {
          recordFail(4, { chapterId: chapter.id, slug: chapter.slug, locale, file: record.outputPath, detail: 'TOC has 0 links' });
          pageCheckFailed[locale].add(4);
        } else {
          const seenTargets = new Set<string>();
          const pageIds = byRoute.get(route)?.ids ?? new Set<string>();
          // Count duplicate IDs on page
          const idCounts = new Map<string, number>();
          for (const el of all) {
            const idVal = attr(el, 'id');
            if (idVal) idCounts.set(idVal, (idCounts.get(idVal) || 0) + 1);
          }
          for (const a of tocLinks) {
            const h = attr(a, 'href') || '';
            const label = norm(getVisibleText(a));
            if (!label) {
              recordFail(4, { chapterId: chapter.id, slug: chapter.slug, locale, file: record.outputPath, detail: `TOC link ${h} has empty text` });
              pageCheckFailed[locale].add(4);
            }
            if (!h.startsWith('#') || h.length < 2) {
              recordFail(4, { chapterId: chapter.id, slug: chapter.slug, locale, file: record.outputPath, detail: `TOC link "${label}" has non-hash href "${h}"` });
              pageCheckFailed[locale].add(4);
              continue;
            }
            const targetId = h.slice(1);
            if (seenTargets.has(targetId)) {
              recordFail(4, { chapterId: chapter.id, slug: chapter.slug, locale, file: record.outputPath, detail: `Duplicate TOC target #${targetId}` });
              pageCheckFailed[locale].add(4);
            }
            seenTargets.add(targetId);
            const cnt = idCounts.get(targetId) || 0;
            if (cnt !== 1) {
              recordFail(4, {
                chapterId: chapter.id,
                slug: chapter.slug,
                locale,
                file: record.outputPath,
                detail: `TOC #${targetId} matches ${cnt} element(s) on page (expected 1)`,
              });
              pageCheckFailed[locale].add(4);
            }
          }
          // Strict Check 4: TOC link count must match visible <h2> sections in chapterBodyEl
          // (excluding hero header, disclaimer, and Continue Studying nav)
          const visibleH2s = all.filter(
            (n) =>
              n.tagName === 'h2' &&
              hasAncestor(n, parentMap, (p) => p === chapterBodyEl) &&
              !hasAncestor(
                n,
                parentMap,
                (p) =>
                  hasClass(p, 'rr-chapter-header') ||
                  hasClass(p, 'ymyl-disclaimer') ||
                  hasClass(p, 'rr-related-reading') ||
                  p.tagName === 'details',
              ),
          );
          if (tocLinks.length !== visibleH2s.length) {
            recordFail(4, {
              chapterId: chapter.id,
              slug: chapter.slug,
              locale,
              file: record.outputPath,
              detail: `TOC link count (${tocLinks.length}) !== visible <h2> count (${visibleH2s.length})`,
            });
            pageCheckFailed[locale].add(4);
          }
          for (const h2 of visibleH2s) {
            const h2Id = attr(h2, 'id');
            const secParent = findAncestor(h2, parentMap, (p) => Boolean(attr(p, 'id')) && p !== chapterBodyEl && p !== mainEl);
            const secId = secParent ? attr(secParent, 'id') : undefined;
            const matched = (h2Id && seenTargets.has(h2Id)) || (secId && seenTargets.has(secId));
            if (!matched) {
              const hTxt = norm(getVisibleText(h2)).slice(0, 45);
              recordFail(4, {
                chapterId: chapter.id,
                slug: chapter.slug,
                locale,
                file: record.outputPath,
                detail: `Visible <h2> "${hTxt}" (id=${h2Id || 'none'}, parentId=${secId || 'none'}) missing from "On This Page" TOC`,
              });
              pageCheckFailed[locale].add(4);
            }
          }
        }
      }

      // === CHECK 5: "Continue Studying" Section Styling Consistency ===
      const relatedNav = all.find((n) => n.tagName === 'nav' && hasClass(n, 'rr-related-reading'));
      const legacyRelatedNav = all.find(
        (n) =>
          n.tagName === 'nav' &&
          !hasClass(n, 'rr-related-reading') &&
          /Related lessons|Continue/i.test((attr(n, 'aria-label') || '') + ' ' + norm(getVisibleText(n).slice(0, 80))),
      );
      if (relatedNav) {
        const cls = attr(relatedNav, 'class') || '';
        relatedVariantCounts[cls] = (relatedVariantCounts[cls] || 0) + 1;
        const inlineStyle = attr(relatedNav, 'style');
        if (inlineStyle) {
          recordFail(5, { chapterId: chapter.id, slug: chapter.slug, locale, file: record.outputPath, detail: `rr-related-reading has inline style="${inlineStyle}"` });
          pageCheckFailed[locale].add(5);
        }
        // Check links inside rr-related-reading for locale prefix and trailing slash
        const relLinks = all.filter((n) => n.tagName === 'a' && hasAncestor(n, parentMap, (p) => p === relatedNav));
        if (relLinks.length === 0) {
          recordFail(5, { chapterId: chapter.id, slug: chapter.slug, locale, file: record.outputPath, detail: 'rr-related-reading has 0 links' });
          pageCheckFailed[locale].add(5);
        }
        for (const rl of relLinks) {
          const h = attr(rl, 'href') || '';
          if (locale === 'ur' && h.startsWith('/') && !h.startsWith('/ur/')) {
            recordFail(5, { chapterId: chapter.id, slug: chapter.slug, locale, file: record.outputPath, detail: `UR Continue Studying link missing /ur/ prefix: ${h}` });
            pageCheckFailed[locale].add(5);
          }
        }
        if (locale === 'ur') {
          const h2 = all.find((n) => n.tagName === 'h2' && hasAncestor(n, parentMap, (p) => p === relatedNav));
          const h2Txt = h2 ? norm(getVisibleText(h2)) : '';
          if (h2Txt && /^[A-Za-z0-9\s\-&.,:]+$/.test(h2Txt)) {
            recordFail(5, { chapterId: chapter.id, slug: chapter.slug, locale, file: record.outputPath, detail: `UR Continue Studying heading untranslated: "${h2Txt}"` });
            pageCheckFailed[locale].add(5);
          }
        }
      } else if (legacyRelatedNav) {
        const cls = attr(legacyRelatedNav, 'class') || '(no class)';
        relatedVariantCounts[`LEGACY:${cls}`] = (relatedVariantCounts[`LEGACY:${cls}`] || 0) + 1;
        recordFail(5, {
          chapterId: chapter.id,
          slug: chapter.slug,
          locale,
          file: record.outputPath,
          detail: `Uses non-standard related links block (class="${cls}") instead of shared .rr-related-reading`,
        });
        pageCheckFailed[locale].add(5);
      } else {
        relatedVariantCounts['MISSING'] = (relatedVariantCounts['MISSING'] || 0) + 1;
        recordFail(5, {
          chapterId: chapter.id,
          slug: chapter.slug,
          locale,
          file: record.outputPath,
          detail: 'Missing "Continue Studying" (.rr-related-reading) section',
        });
        pageCheckFailed[locale].add(5);
      }

      // === CHECK 6: Table Styling Completeness ===
      const tables = all.filter((n) => n.tagName === 'table' && hasAncestor(n, parentMap, (p) => p === chapterBodyEl));
      let pageCss = '';
      if (tables.length > 0) {
        const cssLinks = all
          .filter((n) => n.tagName === 'link' && attr(n, 'rel') === 'stylesheet')
          .map((n) => loadCssAsset(attr(n, 'href') || ''));
        const inlineStyles = all
          .filter((n) => n.tagName === 'style')
          .map((n) => getRawText(n));
        pageCss = [...cssLinks, ...inlineStyles].join('\n');
      }
      const escCss = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      for (let ti = 0; ti < tables.length; ti++) {
        const tbl = tables[ti];
        const hasThead = all.some((n) => n.tagName === 'thead' && hasAncestor(n, parentMap, (p) => p === tbl));
        const hasTbody = all.some((n) => n.tagName === 'tbody' && hasAncestor(n, parentMap, (p) => p === tbl));
        const parentEl = parentMap.get(tbl);
        const parentCls = parentEl ? attr(parentEl, 'class') || '' : '';
        const tableCls = attr(tbl, 'class') || '';
        const grandParentEl = parentEl ? parentMap.get(parentEl) : undefined;
        const gpCls = grandParentEl ? attr(grandParentEl, 'class') || '' : '';
        const wrapperKey = parentCls || '(unwrapped)';
        tableWrapperCounts[wrapperKey] = (tableWrapperCounts[wrapperKey] || 0) + 1;

        if (!hasThead || !hasTbody) {
          recordFail(6, {
            chapterId: chapter.id,
            slug: chapter.slug,
            locale,
            file: record.outputPath,
            detail: `Table #${ti + 1} missing ${!hasThead ? '<thead>' : ''} ${!hasTbody ? '<tbody>' : ''}`.trim(),
          });
          pageCheckFailed[locale].add(6);
        }
        const hasScrollWrap =
          hasClass(parentEl || {}, 'fvg-table-scroll') ||
          hasClass(grandParentEl || {}, 'fvg-table-scroll');
        if (!hasScrollWrap) {
          recordFail(6, {
            chapterId: chapter.id,
            slug: chapter.slug,
            locale,
            file: record.outputPath,
            detail: `Table #${ti + 1} lacks .fvg-table-scroll wrapper (parent class="${parentCls || 'none'}")`,
          });
          pageCheckFailed[locale].add(6);
        }
        const tokens = [...parentCls.split(/\s+/), ...tableCls.split(/\s+/)].filter(Boolean);
        const cellTokens = [...tokens, ...gpCls.split(/\s+/)].filter(Boolean);
        const hasWrapCss = tokens.some((tok) => new RegExp(`\\.${escCss(tok)}(?=[\\s.:,{>~+\\[]|$)`).test(pageCss));
        const hasCellCss = cellTokens.some((tok) => new RegExp(`\\.${escCss(tok)}(?=[\\s.:,{>~+\\[]|$)[^\\{]*\\b(?:th|td)\\b[^\\{]*\\{`).test(pageCss));
        if (!hasWrapCss || !hasCellCss) {
          recordFail(6, {
            chapterId: chapter.id,
            slug: chapter.slug,
            locale,
            file: record.outputPath,
            detail: `Table #${ti + 1} missing loaded CSS rules (wrapper="${parentCls || 'none'}", wrapCss=${hasWrapCss}, cellCss=${hasCellCss})`,
          });
          pageCheckFailed[locale].add(6);
        }
      }
      // Check for raw unparsed Markdown pipe tables in prose
      if (textContentEl) {
        const paragraphs = all.filter((n) => n.tagName === 'p' && hasAncestor(n, parentMap, (p) => p === textContentEl));
        for (const p of paragraphs) {
          const pTxt = getRawText(p);
          if (/\|[^|\n]+\|[^|\n]+\|/.test(pTxt) && /\|[\s:-]{3,}\|/.test(pTxt)) {
            recordFail(6, {
              chapterId: chapter.id,
              slug: chapter.slug,
              locale,
              file: record.outputPath,
              detail: `Unparsed Markdown pipe table inside <p>: "${norm(pTxt).slice(0, 80)}"`,
            });
            pageCheckFailed[locale].add(6);
          }
        }
      }

      // === CHECK 7 & 8: Key Terms & Inline Links Highlighting + Unique Links ===
      if (textContentEl) {
        const marks = all.filter(
          (n) =>
            n.tagName === 'mark' &&
            hasAncestor(n, parentMap, (p) => p === textContentEl) &&
            classList(n).some((c) => ['hl-key', 'hl-level', 'hl-confirm', 'hl-warn'].includes(c)),
        );
        const hlLines = all.filter(
          (n) => hasClass(n, 'hl-line') && hasAncestor(n, parentMap, (p) => p === textContentEl),
        );
        if (marks.length === 0 && hlLines.length === 0) {
          recordFail(7, {
            chapterId: chapter.id,
            slug: chapter.slug,
            locale,
            file: record.outputPath,
            detail: '0 semantic highlights (<mark class="hl-*"> or .hl-line) in .rr-text-content',
          });
          pageCheckFailed[locale].add(7);
        }

        // Prose <a> tags inside .rr-text-content (excluding SVG/interactive buttons/TOC/quiz)
        const proseAnchors = all.filter((n) => {
          if (n.tagName !== 'a') return false;
          if (!hasAncestor(n, parentMap, (p) => p === textContentEl)) return false;
          if (hasAncestor(n, parentMap, (p) => p.tagName === 'svg' || hasClass(p, 'rr-quiz') || hasClass(p, 'rr-local-contents'))) return false;
          return true;
        });

        const internalTargetCounts = new Map<string, number>();
        for (const a of proseAnchors) {
          const cls = attr(a, 'class') || '';
          const styleAttr = attr(a, 'style') || '';
          const hrefVal = attr(a, 'href') || '';
          const key = cls || '(no-class)';
          proseLinkClassCounts[key] = (proseLinkClassCounts[key] || 0) + 1;

          if (!cls) {
            recordFail(7, {
              chapterId: chapter.id,
              slug: chapter.slug,
              locale,
              file: record.outputPath,
              detail: `Bare unstyled <a> in prose without class: href="${hrefVal}" text="${norm(getVisibleText(a)).slice(0, 40)}"`,
            });
            pageCheckFailed[locale].add(7);
          }
          if (/color\s*:/i.test(styleAttr)) {
            recordFail(7, {
              chapterId: chapter.id,
              slug: chapter.slug,
              locale,
              file: record.outputPath,
              detail: `Ad-hoc inline color style on <a> in prose: style="${styleAttr}" href="${hrefVal}"`,
            });
            pageCheckFailed[locale].add(7);
          }

          if (hrefVal.startsWith('/')) {
            const canonicalTarget = hrefVal.split('?')[0].split('#')[0];
            internalTargetCounts.set(canonicalTarget, (internalTargetCounts.get(canonicalTarget) || 0) + 1);
          }
        }

        const dupTargets = [...internalTargetCounts.entries()].filter(([, cnt]) => cnt > 1);
        if (dupTargets.length > 0) {
          recordFail(8, {
            chapterId: chapter.id,
            slug: chapter.slug,
            locale,
            file: record.outputPath,
            detail: `Duplicate internal link targets in prose: ${dupTargets.map(([u, c]) => `${u} (${c}x)`).join(', ')}`,
          });
          pageCheckFailed[locale].add(8);
        }
      }

      // === CHECK 9 (DOM SVG part): SSR Diagrams ===
      const diagramSvgs = textContentEl
        ? all.filter((n) => {
            if (n.tagName !== 'svg') return false;
            if (!hasAncestor(n, parentMap, (p) => p === textContentEl)) return false;
            const cls = attr(n, 'class') || '';
            if (cls.includes('lucide')) return false;
            const w = Number(attr(n, 'width') || 0);
            if (w > 0 && w <= 32) return false;
            return true;
          })
        : [];

      if (diagramSvgs.length === 0) {
        recordFail(9, {
          chapterId: chapter.id,
          slug: chapter.slug,
          locale,
          file: record.outputPath,
          detail: '0 synchronous SSR <svg> diagrams in .rr-text-content',
        });
        pageCheckFailed[locale].add(9);
      }

      const svgLabelList: string[] = [];
      for (let si = 0; si < diagramSvgs.length; si++) {
        const svg = diagramSvgs[si];
        const vbRaw = attr(svg, 'viewBox');
        let vbMinX = 0, vbMinY = 0, vbW = 0, vbH = 0;
        if (!vbRaw) {
          recordFail(9, { chapterId: chapter.id, slug: chapter.slug, locale, file: record.outputPath, detail: `SVG #${si + 1} missing viewBox` });
          pageCheckFailed[locale].add(9);
        } else {
          const parts = vbRaw.trim().split(/[\s,]+/).map(Number);
          if (parts.length === 4 && parts.every((v) => !Number.isNaN(v))) {
            [vbMinX, vbMinY, vbW, vbH] = parts;
          }
        }

        // Check forbidden font-family on SVG or child <text>
        const svgNodes = all.filter((n) => n === svg || hasAncestor(n, parentMap, (p) => p === svg));
        const textCoords = new Map<string, string[]>();
        for (const sn of svgNodes) {
          const ff = attr(sn, 'font-family') || '';
          const st = attr(sn, 'style') || '';
          const fontStr = `${ff} ${st}`;
          if (/\bInter\b|['"]?(?:sans-serif|monospace)['"]?(?!\))/i.test(fontStr) || /system-ui/i.test(fontStr)) {
            if (!fontStr.includes('var(--font-')) {
              recordFail(9, {
                chapterId: chapter.id,
                slug: chapter.slug,
                locale,
                file: record.outputPath,
                detail: `SVG #${si + 1} uses non-token font-family: "${norm(fontStr).slice(0, 60)}"`,
              });
              pageCheckFailed[locale].add(9);
              break;
            }
          }
          if (sn.tagName === 'text' && !hasAncestor(sn, parentMap, (p) => p.tagName === 'defs')) {
            const lbl = norm(getVisibleText(sn));
            if (lbl && /[A-Za-z\u0600-\u06FF]/.test(lbl)) svgLabelList.push(lbl);
            // Accumulate translate(dx, dy) from ancestor <g> transforms so sibling translated groups do not false-positive
            let tx = 0;
            let ty = 0;
            let cur = parentMap.get(sn);
            while (cur && cur !== svg) {
              const tr = attr(cur, 'transform') || '';
              const tm = /translate\(\s*([+-]?\d+(?:\.\d+)?)(?:[\s,]+([+-]?\d+(?:\.\d+)?))?\s*\)/i.exec(tr);
              if (tm) {
                tx += Number(tm[1]) || 0;
                ty += Number(tm[2] || 0) || 0;
              }
              cur = parentMap.get(cur);
            }
            const x = Number(attr(sn, 'x')) + tx;
            const y = Number(attr(sn, 'y')) + ty;
            if (vbW > 0 && !Number.isNaN(x) && !Number.isNaN(y)) {
              const fsRaw = Number((attr(sn, 'font-size') || '12').replace(/px/i, '')) || 12;
              const anchor = (attr(sn, 'text-anchor') || 'start').toLowerCase();
              const isRtlLbl = /[\u0600-\u06FF]/.test(lbl);
              const estW = lbl.length * fsRaw * (isRtlLbl ? 0.5 : 0.54);
              const leftX = anchor === 'middle' ? x - estW / 2 : anchor === 'end' ? x - estW : x;
              const rightX = anchor === 'middle' ? x + estW / 2 : anchor === 'end' ? x : x + estW;
              if (
                x < vbMinX - 5 ||
                x > vbMinX + vbW + 5 ||
                y < vbMinY - 5 ||
                y > vbMinY + vbH + 10 ||
                (lbl.length >= 4 && (leftX < vbMinX - 8 || rightX > vbMinX + vbW + 8))
              ) {
                recordFail(9, {
                  chapterId: chapter.id,
                  slug: chapter.slug,
                  locale,
                  file: record.outputPath,
                  detail: `SVG #${si + 1} <text> "${lbl.slice(0, 24)}" at (${Math.round(x)},${Math.round(y)}) clips outside viewBox (${vbRaw})`,
                });
                pageCheckFailed[locale].add(9);
              }
              const coordKey = `${Math.round(x / 6) * 6}:${Math.round(y / 6) * 6}`;
              const existing = textCoords.get(coordKey) || [];
              existing.push(lbl);
              textCoords.set(coordKey, existing);
            }
          }
        }
        for (const [coord, labels] of textCoords.entries()) {
          if (labels.length > 1) {
            recordFail(9, {
              chapterId: chapter.id,
              slug: chapter.slug,
              locale,
              file: record.outputPath,
              detail: `SVG #${si + 1} overlapping <text> elements at (${coord}): ${labels.map((l) => `"${l}"`).join(' & ')}`,
            });
            pageCheckFailed[locale].add(9);
          }
        }
      }

      // === CHECK 10: Bidirectional / Return Navigation & Anchors ===
      const allPageAnchors = all.filter((n) => n.tagName === 'a' && hasAncestor(n, parentMap, (p) => p === mainEl));
      let crossPageBodyLinks = 0;
      for (const a of allPageAnchors) {
        const hrefVal = attr(a, 'href') || '';
        if (!hrefVal) continue;
        if (hrefVal.startsWith('http://') || hrefVal.startsWith('https://') || hrefVal.startsWith('mailto:') || hrefVal.startsWith('tel:')) continue;

        // Locale prefix & trailing slash check (ignore language switcher)
        const isLangSwitcher = hasClass(a, 'rr-lang-switch') || attr(a, 'hreflang') !== undefined || /^\/(ur\/)?learn\//.test(hrefVal) && norm(getVisibleText(a)) === (locale === 'en' ? 'اردو' : 'English');
        if (!isLangSwitcher && hrefVal.startsWith('/')) {
          if (locale === 'ur' && !hrefVal.startsWith('/ur/') && !hrefVal.startsWith('/fonts/') && !hrefVal.startsWith('/assets/')) {
            recordFail(10, {
              chapterId: chapter.id,
              slug: chapter.slug,
              locale,
              file: record.outputPath,
              detail: `UR page links to non-/ur/ internal path: "${hrefVal}"`,
            });
            pageCheckFailed[locale].add(10);
          }
          if (locale === 'en' && hrefVal.startsWith('/ur/')) {
            recordFail(10, {
              chapterId: chapter.id,
              slug: chapter.slug,
              locale,
              file: record.outputPath,
              detail: `EN page links to /ur/ path outside switcher: "${hrefVal}"`,
            });
            pageCheckFailed[locale].add(10);
          }
          const pathOnly = hrefVal.split('?')[0].split('#')[0];
          if (pathOnly && !pathOnly.endsWith('/') && !/\.[a-z0-9]+$/i.test(pathOnly)) {
            recordFail(10, {
              chapterId: chapter.id,
              slug: chapter.slug,
              locale,
              file: record.outputPath,
              detail: `Internal path missing trailing slash: "${hrefVal}"`,
            });
            pageCheckFailed[locale].add(10);
          }
        }

        // Track cross-page body links inside .rr-text-content
        if (textContentEl && hasAncestor(a, parentMap, (p) => p === textContentEl) && hrefVal.startsWith('/')) {
          const targetPath = hrefVal.split('?')[0].split('#')[0];
          if (targetPath !== route) {
            crossPageBodyLinks++;
          }
        }

        // #fragment verification across dist/
        const hashIdx = hrefVal.indexOf('#');
        if (hashIdx >= 0) {
          const frag = hrefVal.slice(hashIdx + 1);
          if (frag) {
            const targetPath = hashIdx === 0 ? route : hrefVal.slice(0, hashIdx).split('?')[0];
            const targetEntry = byRoute.get(targetPath);
            if (!targetEntry) {
              recordFail(10, {
                chapterId: chapter.id,
                slug: chapter.slug,
                locale,
                file: record.outputPath,
                detail: `Fragment link "${hrefVal}" targets unrendered route "${targetPath}"`,
              });
              pageCheckFailed[locale].add(10);
            } else if (!targetEntry.ids.has(frag)) {
              recordFail(10, {
                chapterId: chapter.id,
                slug: chapter.slug,
                locale,
                file: record.outputPath,
                detail: `Broken #fragment anchor "${hrefVal}" (id="${frag}" missing on ${targetPath})`,
              });
              pageCheckFailed[locale].add(10);
            }
          }
        }
      }

      if (crossPageBodyLinks > 0 && (!hasReturnBanner || !hasReturnClickHandler || !hasHashScrollMount)) {
        missingReturnNavChapters.add(chapter.id);
        recordFail(10, {
          chapterId: chapter.id,
          slug: chapter.slug,
          locale,
          file: record.outputPath,
          detail: `${crossPageBodyLinks} cross-page body link(s) lack client ?from=...#section-id return-navigation wiring`,
        });
        pageCheckFailed[locale].add(10);
      }

      // === CHECK 11: Heading, Meta, Duplicate IDs, Mobile & Theme ===
      const h1s = all.filter((n) => n.tagName === 'h1');
      if (h1s.length !== 1) {
        recordFail(11, { chapterId: chapter.id, slug: chapter.slug, locale, file: record.outputPath, detail: `Expected 1 <h1>, found ${h1s.length}` });
        pageCheckFailed[locale].add(11);
      }
      // Heading hierarchy inside mainEl (excluding sr-only or hidden? check all h1..h6 in mainEl)
      const headings = all.filter((n) => /^h[1-6]$/.test(n.tagName || '') && hasAncestor(n, parentMap, (p) => p === mainEl));
      let prevLevel = 0;
      for (const h of headings) {
        const lvl = Number(h.tagName.slice(1));
        if (prevLevel > 0 && lvl > prevLevel + 1) {
          recordFail(11, {
            chapterId: chapter.id,
            slug: chapter.slug,
            locale,
            file: record.outputPath,
            detail: `Skipped heading level h${prevLevel} -> h${lvl} ("${norm(getVisibleText(h)).slice(0, 40)}")`,
          });
          pageCheckFailed[locale].add(11);
          break;
        }
        prevLevel = lvl;
      }

      // Duplicate IDs across the whole page
      const seenIds = new Map<string, number>();
      for (const el of all) {
        const idVal = attr(el, 'id');
        if (idVal) seenIds.set(idVal, (seenIds.get(idVal) || 0) + 1);
      }
      const dupIds = [...seenIds.entries()].filter(([, c]) => c > 1);
      if (dupIds.length > 0) {
        recordFail(11, {
          chapterId: chapter.id,
          slug: chapter.slug,
          locale,
          file: record.outputPath,
          detail: `Duplicate HTML id(s): ${dupIds.map(([k, c]) => `${k}(${c})`).join(', ')}`,
        });
        pageCheckFailed[locale].add(11);
      }

      // Meta description 126–154 chars
      if (metaDescText.length < 126 || metaDescText.length > 154) {
        recordFail(11, {
          chapterId: chapter.id,
          slug: chapter.slug,
          locale,
          file: record.outputPath,
          detail: `<meta name="description"> length is ${metaDescText.length} chars (required 126–154)`,
        });
        pageCheckFailed[locale].add(11);
      }

      // Static Mobile 375px & Light/Dark hardcoded color check (skip internal <svg> geometry elements)
      for (const el of all) {
        if (!hasAncestor(el, parentMap, (p) => p === chapterBodyEl)) continue;
        if (hasAncestor(el, parentMap, (p) => p.tagName === 'svg')) continue;
        if (el.tagName !== 'svg') {
          const wAttr = Number(attr(el, 'width'));
          const stAttr = attr(el, 'style') || '';
          if (!Number.isNaN(wAttr) && wAttr > 350 && !/max-width/i.test(stAttr)) {
            recordFail(11, {
              chapterId: chapter.id,
              slug: chapter.slug,
              locale,
              file: record.outputPath,
              detail: `<${el.tagName}> has fixed width="${wAttr}" (>350px) without max-width`,
            });
            pageCheckFailed[locale].add(11);
            break;
          }
          if (/(?:^|;)\s*(?:color|background(?:-color)?)\s*:\s*(?:#000(?:000)?|#fff(?:fff)?|rgb\(\s*0\s*,\s*0\s*,\s*0\s*\)|rgb\(\s*255\s*,\s*255\s*,\s*255\s*\))/i.test(stAttr)) {
            recordFail(11, {
              chapterId: chapter.id,
              slug: chapter.slug,
              locale,
              file: record.outputPath,
              detail: `Hardcoded #000/#fff inline color on <${el.tagName}>: style="${stAttr.slice(0, 60)}"`,
            });
            pageCheckFailed[locale].add(11);
            break;
          }
        }
      }

      // === CHECK 12: Key Takeaways Card Design (.fvg-takeaways) ===
      const takeawaysEl = all.find(
        (n) => n.tagName === 'section' && hasClass(n, 'fvg-takeaways') && hasAncestor(n, parentMap, (p) => p === chapterBodyEl),
      );
      if (!takeawaysEl) {
        recordFail(12, {
          chapterId: chapter.id,
          slug: chapter.slug,
          locale,
          file: record.outputPath,
          detail: 'Missing <section class="fvg-takeaways"> Key Takeaways card',
        });
        pageCheckFailed[locale].add(12);
      } else {
        const tkBullets = all.filter((n) => n.tagName === 'li' && hasAncestor(n, parentMap, (p) => p === takeawaysEl));
        const tkMarks = all.filter((n) => n.tagName === 'mark' && hasAncestor(n, parentMap, (p) => p === takeawaysEl));
        const tkTips = all.filter(
          (n) =>
            (n.tagName === 'abbr' || hasClass(n, 'fvg-term-tip') || attr(n, 'data-glossary') !== undefined) &&
            hasAncestor(n, parentMap, (p) => p === takeawaysEl),
        );
        const tkLinks = all.filter((n) => n.tagName === 'a' && hasAncestor(n, parentMap, (p) => p === takeawaysEl));
        const tkMissing: string[] = [];
        if (tkBullets.length < 3 || tkBullets.length > 6) tkMissing.push(`bullets=${tkBullets.length} (expected 3-6)`);
        if (tkMarks.length === 0) tkMissing.push('<mark> pill');
        if (tkTips.length === 0) tkMissing.push('glossary tooltip (<abbr class="fvg-term-tip">)');
        if (tkLinks.length === 0) tkMissing.push('inline <a> link');
        if (tkMissing.length > 0) {
          recordFail(12, {
            chapterId: chapter.id,
            slug: chapter.slug,
            locale,
            file: record.outputPath,
            detail: `.fvg-takeaways missing: ${tkMissing.join(', ')}`,
          });
          pageCheckFailed[locale].add(12);
        }
      }

      // Store parsed metrics for EN/UR parity
      const sectionCount = all.filter((n) => n.tagName === 'section' && hasAncestor(n, parentMap, (p) => p === (textContentEl || chapterBodyEl))).length;
      const faqCount = all.filter((n) => n.tagName === 'details' && hasClass(n, 'lesson-faq') && hasAncestor(n, parentMap, (p) => p === chapterBodyEl)).length;
      perChapterParsed[chapter.id][locale] = {
        sections: sectionCount,
        tables: tables.length,
        svgs: diagramSvgs.length,
        faqs: faqCount,
        svgLabels: svgLabelList,
      };
    } // end locale loop

    // === CHECK 9 (Source Animation check + UR SVG label translation check) ===
    const rootFiles = chapterSourceMap.get(chapter.id) || [];
    const compFiles = collectComponentGraph(rootFiles).filter(
      (f) => !/LessonFaq|LessonExtract|LessonRelatedLinks|ContextualInternalLinker|FinancialDisclaimer|CurriculumReview/.test(f),
    );
    if (REBUILT_CONTENT_CHAPTER_IDS.has(chapter.id)) {
      if (compFiles.length === 0) {
        recordFail(9, { chapterId: chapter.id, slug: chapter.slug, locale: 'source', detail: 'No source component files mapped in chapterContentRegistry.ts' });
      } else {
        const combinedSource = compFiles.map((f) => fs.readFileSync(f, 'utf8')).join('\n');
        const hasTimer = /\b(?:setInterval|requestAnimationFrame)\s*\(/.test(combinedSource);
        const hasPlay = />\s*(?:\{[^}]*['"`]Play['"`]|Play\b)|aria-label=[^>]*['"`]Play['"`]|aria-label=\{[^}]*['"`]Play['"`]/i.test(combinedSource);
        const hasPause = />\s*(?:\{[^}]*['"`]Pause['"`]|Pause\b)|aria-label=[^>]*['"`]Pause['"`]|aria-label=\{[^}]*['"`]Pause['"`]/i.test(combinedSource);
        const hasStep = />\s*(?:\{[^}]*['"`](?:Step|Next)[^'"`]*['"`]|Step\b)|aria-label=[^>]*['"`](?:Step|Next)[^'"`]*['"`]|aria-label=\{[^}]*['"`](?:Step|Next)[^'"`]*['"`]/i.test(combinedSource);
        const hasReset = />\s*(?:\{[^}]*['"`](?:Reset|Replay)[^'"`]*['"`]|Reset\b)|aria-label=[^>]*['"`](?:Reset|Replay)[^'"`]*['"`]|aria-label=\{[^}]*['"`](?:Reset|Replay)[^'"`]*['"`]/i.test(combinedSource);
        if (!hasTimer || !hasPlay || !hasPause || !hasStep || !hasReset) {
          const missing: string[] = [];
          if (!hasTimer) missing.push('RAF/setInterval');
          if (!hasPlay) missing.push('Play');
          if (!hasPause) missing.push('Pause');
          if (!hasStep) missing.push('Step');
          if (!hasReset) missing.push('Reset');
          recordFail(9, {
            chapterId: chapter.id,
            slug: chapter.slug,
            locale: 'source',
            file: compFiles.map((f) => path.relative(ROOT, f)).join(', '),
            detail: `Interactive animation missing: ${missing.join(', ')}`,
          });
        }
      }
    } else {
      const hasLegacySpec = new RegExp(`(?:^|\\s)${chapter.id}\\s*:\\s*\\{`, 'm').test(legacyVisualSrc);
      if (!hasLegacyVisualMount || !hasLegacySpec || !hasLegacyTimer || !hasLegacyPlay || !hasLegacyPause || !hasLegacyStep || !hasLegacyReset) {
        recordFail(9, {
          chapterId: chapter.id,
          slug: chapter.slug,
          locale: 'source',
          file: 'src/components/LegacyChapterVisual.tsx',
          detail: `Legacy chapter missing LegacyChapterVisual spec or animation controls (mount=${hasLegacyVisualMount}, spec=${hasLegacySpec})`,
        });
      }
    }

    // Check UR SVG labels vs EN SVG labels
    const enData = perChapterParsed[chapter.id].en;
    const urData = perChapterParsed[chapter.id].ur;
    if (enData && urData && enData.svgLabels.length > 0 && urData.svgLabels.length > 0) {
      const enSet = new Set(enData.svgLabels.map((s) => s.toLowerCase()));
      const urAsciiSame = urData.svgLabels.filter((s) => /^[A-Za-z0-9\s\-+.,:/()%$]+$/.test(s) && enSet.has(s.toLowerCase()) && /[A-Za-z]{4,}/.test(s));
      const ratio = urAsciiSame.length / urData.svgLabels.length;
      if (ratio > 0.35 && urAsciiSame.length >= 4) {
        recordFail(9, {
          chapterId: chapter.id,
          slug: chapter.slug,
          locale: 'ur',
          detail: `UR SVG diagrams retain ${urAsciiSame.length}/${urData.svgLabels.length} untranslated EN labels (e.g. "${urAsciiSame.slice(0, 4).join('", "')}")`,
        });
        pageCheckFailed.ur.add(9);
      }
    }

    // === CHECK 11 (EN/UR Parity) ===
    if (enData && urData) {
      const diffs: string[] = [];
      if (enData.sections !== urData.sections) diffs.push(`sections EN=${enData.sections} vs UR=${urData.sections}`);
      if (enData.tables !== urData.tables) diffs.push(`tables EN=${enData.tables} vs UR=${urData.tables}`);
      if (enData.svgs !== urData.svgs) diffs.push(`svgs EN=${enData.svgs} vs UR=${urData.svgs}`);
      if (enData.faqs !== urData.faqs) diffs.push(`faqs EN=${enData.faqs} vs UR=${urData.faqs}`);
      if (diffs.length > 0) {
        recordFail(11, {
          chapterId: chapter.id,
          slug: chapter.slug,
          locale: 'both',
          detail: `EN/UR structural parity mismatch: ${diffs.join(', ')}`,
        });
      }
    }

    // Tally page pass/fail per check
    for (let c = 1; c <= 12; c++) {
      if (pageCheckFailed.en.has(c)) checks[c].failedPages++;
      else checks[c].passedPages++;
      if (pageCheckFailed.ur.has(c)) checks[c].failedPages++;
      else checks[c].passedPages++;
    }
  } // end chapter loop

  // Source-level Check 3 scan across curriculumSources.ts & src/data/chapters/
  const sourceScanFiles = [
    path.join(ROOT, 'src', 'data', 'curriculumSources.ts'),
    ...(fs.existsSync(path.join(ROOT, 'src', 'data', 'chapters'))
      ? fs.readdirSync(path.join(ROOT, 'src', 'data', 'chapters')).map((f) => path.join(ROOT, 'src', 'data', 'chapters', f))
      : []),
  ];
  const sourceCitationHits: { file: string; line: number; text: string }[] = [];
  for (const sf of sourceScanFiles) {
    if (!fs.existsSync(sf) || !fs.statSync(sf).isFile()) continue;
    const lines = fs.readFileSync(sf, 'utf8').split(/\r?\n/);
    lines.forEach((line, idx) => {
      if (/youtube\.com\/watch|youtu\.be\/|playlist\?list=|Episode\s+\d+|Mentorship\s+—\s+Episode/i.test(line)) {
        sourceCitationHits.push({ file: path.relative(ROOT, sf), line: idx + 1, text: norm(line).slice(0, 120) });
      }
    });
  }

  // Finalize chapter counts
  for (let c = 1; c <= 12; c++) {
    checks[c].failedChapters = chapterFailSets[c].size;
    checks[c].passedChapters = activeCurriculumChapters.length - checks[c].failedChapters;
  }
  const urduMissingPath = path.join(ROOT, 'outputs', 'urdu-localization', 'rendered-missing.json');
  const urduMissingItems: { english: string; pages: string[] }[] = fs.existsSync(urduMissingPath)
    ? JSON.parse(fs.readFileSync(urduMissingPath, 'utf8'))
    : [];
  const urduMissingLearn = urduMissingItems.filter((item) => item.pages.some((p) => p.startsWith('/learn/')));
  checks[11].notes = {
    unmatchedUrduTotal: urduMissingItems.length,
    unmatchedUrduOnLearn: urduMissingLearn.length,
    unmatchedUrduSegments: urduMissingItems.map((x) => `${x.english} (${x.pages.join(', ')})`),
  };
  checks[3].notes = { sourceCitationHitsCount: sourceCitationHits.length, sampleSourceCitationHits: sourceCitationHits.slice(0, 20) };
  checks[5].notes = { relatedVariantCounts };
  checks[6].notes = { tableWrapperCounts };
  checks[7].notes = { proseLinkClassCounts };
  checks[10].notes = {
    chaptersWithoutReturnNavInBodyLinks: missingReturnNavChapters.size,
    returnBannerSupportedInCodebase: fs.existsSync(path.join(ROOT, 'src', 'components', 'ReturnToSectionBanner.tsx')),
  };

  fs.mkdirSync(OUT_DIR, { recursive: true });
  const report = {
    generatedAt: new Date().toISOString(),
    totalChapters: activeCurriculumChapters.length,
    totalRenderedPages: activeCurriculumChapters.length * 2,
    checks,
    sourceCitationHits,
  };
  fs.writeFileSync(path.join(OUT_DIR, 'report.json'), JSON.stringify(report, null, 2));

  // Print concise grouped stdout summary
  console.log('\n================ PHASE 1 AUDIT SUMMARY (97 CHAPTERS / 194 EN+UR PAGES) ================');
  for (let c = 1; c <= 12; c++) {
    const chk = checks[c];
    console.log(`\n[Check ${c}] ${chk.name}`);
    console.log(`  Chapters: ${chk.passedChapters}/97 PASS | ${chk.failedChapters}/97 FAIL  (Pages: ${chk.passedPages}/194 PASS, ${chk.failedPages}/194 FAIL)`);
    if (chk.notes) console.log(`  Notes: ${JSON.stringify(chk.notes)}`);
    if (chk.failures.length > 0) {
      // Group by unique chapter+detail or show top 20
      const shown = chk.failures.slice(0, 20);
      for (const f of shown) {
        console.log(`   - [ch ${f.chapterId} | ${f.slug} | ${f.locale}] ${f.detail}${f.file ? ` (${f.file})` : ''}`);
      }
      if (chk.failures.length > shown.length) {
        console.log(`   ... +${chk.failures.length - shown.length} more failure entries in outputs/final-audit-97/report.json`);
      }
    }
  }
  console.log('\nReport saved to: outputs/final-audit-97/report.json');
}

main();
