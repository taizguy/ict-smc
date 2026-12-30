import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import { Resvg } from '@resvg/resvg-js';
import { parse } from 'parse5';
import { chapterRoutes } from '../src/data/routeCatalog.generated';
import { chapterDiagrams, type DiagramMark } from '../src/data/chapters/diagrams';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });

// ---------------------------------------------------------------------------
// Types & Constants
// ---------------------------------------------------------------------------

type PostAngleId =
  | 'core-concept'
  | 'rules-invalidation'
  | 'diagram-walkthrough'
  | 'scenario-trap';

interface PostAngle {
  index: 1 | 2 | 3 | 4;
  id: PostAngleId;
  code: 'A' | 'B' | 'C' | 'D';
  urLabel: string;
  enDirective: string;
}

const POST_ANGLES: readonly PostAngle[] = [
  {
    index: 1,
    id: 'core-concept',
    code: 'A',
    urLabel: 'بنیادی تصور اور عام غلط فہمی',
    enDirective:
      'Post A — Core Concept & Why Traders Get It Wrong: Explain the core mechanism from the chapter and the #1 misconception traders bring to it.',
  },
  {
    index: 2,
    id: 'rules-invalidation',
    code: 'B',
    urLabel: 'اصول، شرائط اور منسوخی',
    enDirective:
      'Post B — Exact Rules, Invalidation Criteria, or Execution Checklist: Focus on concrete conditions, sequence, and what invalidates the idea according to the chapter.',
  },
  {
    index: 3,
    id: 'diagram-walkthrough',
    code: 'C',
    urLabel: 'ڈایاگرام اور چارٹ کی وضاحت',
    enDirective:
      'Post C — Diagram/Chart Walkthrough: Walk the reader step-by-step through the paired diagram caption and visual mechanics described in the chapter.',
  },
  {
    index: 4,
    id: 'scenario-trap',
    code: 'D',
    urLabel: 'عملی منظرنامہ اور عام جال',
    enDirective:
      'Post D — Practical Scenario or Common Trap Breakdown: Break down a concrete market scenario or retail trap explained in the chapter without inventing external examples.',
  },
];

const WEEKDAYS = [
  'Monday (پیر)',
  'Tuesday (منگل)',
  'Wednesday (بدھ)',
  'Thursday (جمعرات)',
  'Friday (جمعہ)',
  'Saturday (ہفتہ)',
  'Sunday (اتوار)',
];

const DEFAULT_MODEL = process.env.GEMINI_MODEL?.trim() || 'gemini-4-hydrogen';
const INTERACTIONS_ENDPOINT = 'https://generativelanguage.googleapis.com/v1/interactions';
const REQUEST_DELAY_MS = 1500;
const MAX_PROSE_CHARS = 9000;

interface CurriculumChapterRoute {
  id: number;
  slug: string;
  status: string;
}

interface ExtractedDiagram {
  svg: string;
  caption: string;
  viewBox: string;
}

interface ChapterSection {
  heading: string;
  body: string;
}

interface ExtractedChapter {
  id: number;
  slug: string;
  chapterNumber: number;
  canonicalUrl: string;
  title: string;
  metaDescription: string;
  prose: string;
  sections: ChapterSection[];
  diagrams: ExtractedDiagram[];
  cssText: string;
  recommendedPostCount: 2 | 3 | 4;
}

interface CurriculumProgress {
  version: 1;
  totalPublishedChapters: number;
  currentChapterIndex: number;
  currentChapterSlug: string;
  completedAnglesInCurrentChapter: number[];
  curriculumCompleted: boolean;
  batchesGenerated: number;
  lastRunAt: string | null;
  lastGeneratedRange: {
    startChapterIndex: number;
    startSlug: string;
    endChapterIndex: number;
    endSlug: string;
    postCount: number;
  } | null;
}

interface PlannedSlot {
  dayLabel: string;
  chapterIndex: number;
  chapter: ExtractedChapter;
  angle: PostAngle;
  diagram: ExtractedDiagram;
  imageRelPath: string;
}

// ---------------------------------------------------------------------------
// CLI Arguments & Environment Validation
// ---------------------------------------------------------------------------

function parseArgs(argv: string[]) {
  const dryRun = argv.includes('--dry-run');
  const reset = argv.includes('--reset');
  const countArg = argv.find((a) => a.startsWith('--count='));
  const count = countArg ? Math.max(1, Math.min(28, Number(countArg.split('=')[1]) || 7)) : 7;
  return { dryRun, reset, count };
}

function requireGeminiApiKey(): string {
  const key = process.env.GEMINI_API_KEY?.trim() || '';
  if (!key || key === 'MY_GEMINI_API_KEY') {
    console.error(
      [
        '',
        'ERROR: GEMINI_API_KEY is missing or still set to the placeholder in .env.',
        '',
        'Setup instructions:',
        '  1. Copy .env.example to .env (in ict-smc/):',
        '       cp .env.example .env',
        '  2. Get a free Gemini API key from Google AI Studio:',
        '       https://aistudio.google.com/apikey',
        '  3. Set GEMINI_API_KEY="your_actual_key" in .env',
        '  4. Re-run: npx tsx scripts/generate-fb-batch.ts',
        '',
        'Tip: To test URL validation, Urdu extraction, and PNG diagram export without an API key, run:',
        '       npx tsx scripts/generate-fb-batch.ts --dry-run',
        '',
      ].join('\n'),
    );
    process.exit(1);
  }
  return key;
}

// ---------------------------------------------------------------------------
// Published Curriculum & Canonical URL Validation
// ---------------------------------------------------------------------------

const publishedChapters: CurriculumChapterRoute[] = (chapterRoutes as CurriculumChapterRoute[]).filter(
  (c) => c.status === 'published',
);

const publishedSlugSet = new Set(publishedChapters.map((c) => c.slug));

function getValidatedCanonicalUrl(slug: string): string {
  if (!publishedSlugSet.has(slug)) {
    throw new Error(`Slug "${slug}" is not in published curriculum chapterRoutes.`);
  }
  const htmlPath = path.resolve('dist', 'ur', 'learn', slug, 'index.html');
  if (!fs.existsSync(htmlPath)) {
    throw new Error(
      `Prerendered Urdu HTML not found at ${htmlPath}. Run "npm run build:content" first.`,
    );
  }
  return `https://learnsmc.xyz/ur/learn/${slug}/`;
}

// ---------------------------------------------------------------------------
// Urdu Diagram Fallback Builder (for chapters with < 2 inline figure SVGs)
// ---------------------------------------------------------------------------

let urduDiagramStringsCache: Record<string, string> | null = null;

function getUrduDiagramStrings(): Record<string, string> {
  if (!urduDiagramStringsCache) {
    const filePath = path.resolve('src', 'i18n', 'diagrams-urdu.json');
    urduDiagramStringsCache = JSON.parse(fs.readFileSync(filePath, 'utf8')) as Record<string, string>;
  }
  return urduDiagramStringsCache;
}

const escapeXml = (value: unknown): string =>
  String(value ?? '').replace(/[&<>"']/g, (c) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!,
  );

const FALLBACK_TONES = {
  ink: '#192c47',
  teal: '#128066',
  coral: '#ce5347',
  violet: '#7356b4',
} as const;

function renderFallbackMark(m: DiagramMark, dict: Record<string, string>): string {
  const color = FALLBACK_TONES[m.tone || 'ink'];
  const common = `stroke="${color}" stroke-width="3" stroke-linecap="round" ${m.dashed ? 'stroke-dasharray="6 7"' : ''}`;
  switch (m.kind) {
    case 'line':
      return `<line x1="${m.x}" y1="${m.y}" x2="${m.x2}" y2="${m.y2}" ${common}/>`;
    case 'path':
      return `<path d="${escapeXml(m.d)}" fill="none" ${common}/>`;
    case 'zone':
      return `<rect x="${m.x}" y="${m.y}" width="${m.w}" height="${m.h}" rx="5" fill="${color}" fill-opacity="0.12" ${common}/>`;
    case 'dot':
      return `<circle cx="${m.x}" cy="${m.y}" r="5" fill="${color}"/>`;
    case 'label': {
      const label = dict[m.text ?? ''] ?? m.text ?? '';
      return `<text x="${m.x}" y="${m.y}" font-size="14" text-anchor="middle" fill="${color}">${escapeXml(label)}</text>`;
    }
    case 'candle': {
      const top = Math.min(m.open!, m.close!);
      const height = Math.max(2, Math.abs(m.close! - m.open!));
      return `<line x1="${m.x}" x2="${m.x}" y1="${m.high}" y2="${m.low}" ${common}/><rect x="${m.x! - 9}" y="${top}" width="18" height="${height}" rx="2" fill="${color}"/>`;
    }
  }
}

function buildFallbackUrduDiagram(chapterId: number, titleFallback: string): ExtractedDiagram {
  const dict = getUrduDiagramStrings();
  const spec = chapterDiagrams[chapterId];
  if (!spec) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 220"><rect x="20" y="20" width="380" height="180" rx="12" fill="#f1f5f9" stroke="#cbd5e1"/><path d="M50 155 H120 V95 H200 V130 H280 V65 H365" stroke="#2453ef" stroke-width="4" fill="none"/><circle cx="365" cy="65" r="7" fill="#ce5347"/></svg>`;
    return { svg, caption: titleFallback, viewBox: '0 0 420 220' };
  }
  const urTitle = dict[spec.title] ?? spec.title;
  const urSteps = spec.steps.map((s) => dict[s] ?? s);
  const marksSvg = spec.marks.map((m) => renderFallbackMark(m, dict)).join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 220">${marksSvg}</svg>`;
  return {
    svg,
    caption: `${urTitle} — ${urSteps.join(' ')}`,
    viewBox: '0 0 400 220',
  };
}

// ---------------------------------------------------------------------------
// HTML / Prose / Figure SVG Extraction
// ---------------------------------------------------------------------------

interface Parse5Node {
  nodeName: string;
  tagName?: string;
  attrs?: Array<{ name: string; value: string }>;
  childNodes?: Parse5Node[];
  value?: string;
}

function getAttr(node: Parse5Node, name: string): string {
  return node.attrs?.find((a) => a.name === name)?.value ?? '';
}

function hasClass(node: Parse5Node, cls: string): boolean {
  const classes = getAttr(node, 'class').split(/\s+/);
  return classes.includes(cls);
}

function extractNodeText(node: Parse5Node): string {
  if (node.nodeName === '#text') return node.value ?? '';
  if (
    node.tagName === 'script' ||
    node.tagName === 'style' ||
    node.tagName === 'svg' ||
    node.tagName === 'noscript'
  ) {
    return '';
  }
  return (node.childNodes ?? []).map(extractNodeText).join('');
}

function findFirstNode(
  node: Parse5Node,
  predicate: (n: Parse5Node) => boolean,
): Parse5Node | undefined {
  if (predicate(node)) return node;
  for (const child of node.childNodes ?? []) {
    const found = findFirstNode(child, predicate);
    if (found) return found;
  }
  return undefined;
}

function collectProseBlocks(node: Parse5Node, out: string[]): void {
  const tag = node.tagName;
  if (
    tag === 'script' ||
    tag === 'style' ||
    tag === 'svg' ||
    tag === 'nav' ||
    tag === 'aside' ||
    tag === 'button' ||
    tag === 'figcaption'
  ) {
    return;
  }
  if (
    hasClass(node, 'ymyl-disclaimer') ||
    hasClass(node, 'reading-room-rail') ||
    hasClass(node, 'rr-toc') ||
    hasClass(node, 'rr-library') ||
    hasClass(node, 'chapter-continue')
  ) {
    return;
  }

  if (tag === 'h1' || tag === 'h2' || tag === 'h3' || tag === 'p' || tag === 'li') {
    const txt = extractNodeText(node).replace(/\s+/g, ' ').trim();
    if (txt.length > 0) {
      if (tag === 'h2' || tag === 'h3') out.push(`\n## ${txt}`);
      else if (tag === 'li') out.push(`- ${txt}`);
      else out.push(txt);
    }
    return;
  }

  for (const child of node.childNodes ?? []) {
    collectProseBlocks(child, out);
  }
}

function decodeHtmlEntities(str: string): string {
  return str
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

function stripTags(html: string): string {
  return decodeHtmlEntities(html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim());
}

function parseViewBoxDims(vb: string): { x: number; y: number; w: number; h: number } | null {
  const parts = vb
    .trim()
    .split(/[\s,]+/)
    .map(Number);
  if (parts.length !== 4 || parts.some((n) => Number.isNaN(n)) || parts[2] <= 0 || parts[3] <= 0) {
    return null;
  }
  return { x: parts[0], y: parts[1], w: parts[2], h: parts[3] };
}

function extractUrduChapterData(chapter: CurriculumChapterRoute, chapterNumber: number): ExtractedChapter {
  const canonicalUrl = getValidatedCanonicalUrl(chapter.slug);
  const htmlPath = path.resolve('dist', 'ur', 'learn', chapter.slug, 'index.html');
  const html = fs.readFileSync(htmlPath, 'utf8');

  const doc = parse(html) as unknown as Parse5Node;
  const h1Node = findFirstNode(doc, (n) => n.tagName === 'h1');
  const ogTitleNode = findFirstNode(
    doc,
    (n) => n.tagName === 'meta' && getAttr(n, 'property') === 'og:title',
  );
  const metaDescNode = findFirstNode(
    doc,
    (n) => n.tagName === 'meta' && getAttr(n, 'name') === 'description',
  );

  const rawTitle =
    (h1Node ? extractNodeText(h1Node) : '') ||
    getAttr(ogTitleNode ?? { nodeName: '' }, 'content').replace(/\s*\|\s*LearnSMC\s*$/i, '') ||
    chapter.slug;
  const title = rawTitle.replace(/\s+/g, ' ').trim();
  const metaDescription = getAttr(metaDescNode ?? { nodeName: '' }, 'content').trim();

  // Extract prose from <article> or <main>
  const articleNode =
    findFirstNode(doc, (n) => n.tagName === 'article') ??
    findFirstNode(doc, (n) => n.tagName === 'main') ??
    doc;
  const blocks: string[] = [];
  collectProseBlocks(articleNode, blocks);
  const fullProse = blocks.join('\n').replace(/\n{3,}/g, '\n\n').trim();
  const prose =
    fullProse.length > MAX_PROSE_CHARS
      ? `${fullProse.slice(0, MAX_PROSE_CHARS)}\n[...]`
      : fullProse;

  // Split fullProse into distinct heading-based sections for per-angle slicing
  const sections: ChapterSection[] = [];
  const rawChunks = fullProse.split(/\n## /);
  for (let idx = 0; idx < rawChunks.length; idx++) {
    const chunk = rawChunks[idx].trim();
    if (!chunk) continue;
    if (idx === 0 && !chunk.startsWith('## ')) {
      sections.push({ heading: title, body: chunk });
    } else {
      const cleaned = chunk.replace(/^##\s*/, '');
      const nl = cleaned.indexOf('\n');
      const heading = (nl === -1 ? cleaned : cleaned.slice(0, nl)).trim();
      const body = (nl === -1 ? '' : cleaned.slice(nl + 1)).trim();
      if (heading || body) {
        sections.push({ heading: heading || title, body });
      }
    }
  }

  // Collect linked CSS stylesheets from dist/
  const cssLinks = [...html.matchAll(/<link[^>]+href="([^"]+\.css)"[^>]*>/gi)].map((m) => m[1]);
  const cssParts: string[] = [];
  for (const href of cssLinks) {
    const cleanHref = href.replace(/^\//, '');
    const cssPath = path.resolve('dist', cleanHref);
    if (fs.existsSync(cssPath)) {
      cssParts.push(fs.readFileSync(cssPath, 'utf8'));
    }
  }
  const cssText = cssParts.join('\n');

  // Extract figure SVGs from <main>
  const mainHtml = html.match(/<main\b[^>]*>[\s\S]*?<\/main>/i)?.[0] ?? html;
  const figureMatches = [...mainHtml.matchAll(/<figure\b[^>]*>[\s\S]*?<\/figure>/gi)].map((m) => m[0]);
  const diagrams: ExtractedDiagram[] = [];

  for (const fig of figureMatches) {
    const svgMatches = [...fig.matchAll(/<svg\b[^>]*>[\s\S]*?<\/svg>/gi)].map((m) => m[0]);
    const diagramSvg = svgMatches.find((s) => {
      if (/class="[^"]*\blucide\b/.test(s)) return false;
      const vb = s.match(/viewBox="([^"]+)"/i)?.[1] ?? '';
      const dims = parseViewBoxDims(vb);
      if (dims && dims.w <= 80 && dims.h <= 80) return false;
      return true;
    });

    if (!diagramSvg) continue;

    const vb = diagramSvg.match(/viewBox="([^"]+)"/i)?.[1] ?? '0 0 720 270';
    const figcapRaw = fig.match(/<figcaption\b[^>]*>([\s\S]*?)<\/figcaption>/i)?.[1] ?? '';
    const svgTitleRaw = diagramSvg.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? '';
    const caption = stripTags(figcapRaw) || stripTags(svgTitleRaw) || title;

    diagrams.push({
      svg: diagramSvg,
      caption,
      viewBox: vb,
    });
  }

  // Ensure at least 2 diagrams per chapter using the localized schematic fallback if needed
  if (diagrams.length < 2) {
    const fallback = buildFallbackUrduDiagram(chapter.id, title);
    diagrams.push(fallback);
    if (diagrams.length < 2) {
      diagrams.push(fallback);
    }
  }

  let recommendedPostCount: 2 | 3 | 4 = 2;
  if (diagrams.length >= 4 && fullProse.length >= 4500) {
    recommendedPostCount = 4;
  } else if (diagrams.length >= 3 || fullProse.length >= 2500) {
    recommendedPostCount = 3;
  }

  return {
    id: chapter.id,
    slug: chapter.slug,
    chapterNumber,
    canonicalUrl,
    title,
    metaDescription,
    prose,
    sections,
    diagrams,
    cssText,
    recommendedPostCount,
  };
}

// ---------------------------------------------------------------------------
// CSS Variable & Class Resolution + High-Res PNG Rendering
// ---------------------------------------------------------------------------

function stripDarkModeBlocks(css: string): string {
  // Remove @media (prefers-color-scheme:dark){...} balanced blocks
  let result = '';
  let i = 0;
  while (i < css.length) {
    const mediaIdx = css.indexOf('@media', i);
    if (mediaIdx === -1) {
      result += css.slice(i);
      break;
    }
    const braceIdx = css.indexOf('{', mediaIdx);
    if (braceIdx === -1) {
      result += css.slice(i);
      break;
    }
    const header = css.slice(mediaIdx, braceIdx);
    const isDarkMedia = /prefers-color-scheme\s*:\s*dark/i.test(header);
    if (!isDarkMedia) {
      result += css.slice(i, braceIdx + 1);
      i = braceIdx + 1;
      continue;
    }
    // Skip balanced braces for dark media query
    result += css.slice(i, mediaIdx);
    let depth = 1;
    let j = braceIdx + 1;
    while (j < css.length && depth > 0) {
      if (css[j] === '{') depth++;
      else if (css[j] === '}') depth--;
      j++;
    }
    i = j;
  }
  // Also strip [data-theme="dark"] or :root.dark rules
  return result.replace(/(?:\[data-theme=["']?dark["']?\]|\.dark\b)[^{]*\{[^}]*\}/gi, '');
}

const DEFAULT_CSS_VARS: Record<string, string> = {
  '--rr-accent': '#2453ef',
  '--rr-ink': '#192c47',
  '--rr-muted': '#56647c',
  '--rr-line': '#d6ddee',
  '--rr-bg': '#ffffff',
  '--rr-surface': '#ffffff',
  '--rr-wash': '#f1f5f9',
  '--font-sans': 'Noto Naskh Arabic, Source Sans 3',
  '--font-mono': 'Source Sans 3',
  '--font-urdu': 'Noto Naskh Arabic',
  '--font-editorial': 'Noto Naskh Arabic, Source Sans 3',
};

function buildCssVarMap(lightCss: string): Map<string, string> {
  const vars = new Map<string, string>(Object.entries(DEFAULT_CSS_VARS));
  const varRegex = /(--[a-zA-Z0-9_-]+)\s*:\s*([^;}{]+)/g;
  for (const match of lightCss.matchAll(varRegex)) {
    const name = match[1].trim();
    const val = match[2].trim();
    if (!vars.has(name) || !name.startsWith('--font-')) {
      vars.set(name, val);
    }
  }
  return vars;
}

function resolveCssVars(value: string, vars: Map<string, string>, depth = 0): string {
  if (depth > 6 || !value.includes('var(')) return value;
  return value.replace(/var\(\s*(--[a-zA-Z0-9_-]+)\s*(?:,\s*([^)]+))?\)/g, (_m, name, fb) => {
    const resolved = vars.get(name) ?? (fb ? fb.trim() : '');
    if (!resolved) return '#192c47';
    return resolveCssVars(resolved, vars, depth + 1);
  });
}

const SVG_ALLOWED_PROPS = new Set([
  'fill',
  'stroke',
  'stroke-width',
  'stroke-dasharray',
  'stroke-linecap',
  'stroke-linejoin',
  'opacity',
  'fill-opacity',
  'stroke-opacity',
  'font-size',
  'font-weight',
  'text-anchor',
  'dominant-baseline',
  'color',
]);

function extractSvgClassCss(lightCss: string, vars: Map<string, string>, usedClasses: Set<string>): string {
  if (usedClasses.size === 0) return '';
  const rules: string[] = [];
  const ruleRegex = /([^{}]+)\{([^{}]+)\}/g;

  for (const match of lightCss.matchAll(ruleRegex)) {
    const selectorGroup = match[1].trim();
    const body = match[2].trim();
    if (selectorGroup.startsWith('@')) continue;

    const selectors = selectorGroup.split(',').map((s) => s.trim());
    const matchingSelectors = selectors.filter((sel) => {
      const classTokens = [...sel.matchAll(/\.([a-zA-Z0-9_-]+)/g)].map((m) => m[1]);
      return classTokens.length > 0 && classTokens.some((c) => usedClasses.has(c));
    });

    if (matchingSelectors.length === 0) continue;

    const decls: string[] = [];
    for (const part of body.split(';')) {
      const colon = part.indexOf(':');
      if (colon === -1) continue;
      const prop = part.slice(0, colon).trim().toLowerCase();
      if (!SVG_ALLOWED_PROPS.has(prop)) continue;
      let val = part.slice(colon + 1).trim();
      val = resolveCssVars(val, vars);
      val = val.replace(/\bcurrentColor\b/gi, '#192c47');
      if (val) decls.push(`${prop}:${val}`);
    }

    if (decls.length > 0) {
      rules.push(`${matchingSelectors.join(',')}{${decls.join(';')}}`);
    }
  }

  return rules.join('\n');
}

function normalizeDiagramSvg(
  rawSvg: string,
  cssText: string,
): { innerMarkup: string; styleCss: string; vb: { x: number; y: number; w: number; h: number } } {
  const lightCss = stripDarkModeBlocks(cssText);
  const vars = buildCssVarMap(lightCss);

  const usedClasses = new Set<string>();
  for (const m of rawSvg.matchAll(/\bclass="([^"]+)"/g)) {
    m[1].split(/\s+/).forEach((c) => c && usedClasses.add(c));
  }
  const styleCss = extractSvgClassCss(lightCss, vars, usedClasses);

  const vbStr = rawSvg.match(/viewBox="([^"]+)"/i)?.[1] ?? '0 0 720 270';
  const vb = parseViewBoxDims(vbStr) ?? { x: 0, y: 0, w: 720, h: 270 };

  // Strip outer <svg ...> and </svg>, plus <title> inside SVG
  let inner = rawSvg
    .replace(/^<svg\b[^>]*>/i, '')
    .replace(/<\/svg>\s*$/i, '')
    .replace(/<title\b[^>]*>[\s\S]*?<\/title>/gi, '');

  // Resolve var(...) and currentColor
  inner = resolveCssVars(inner, vars);
  inner = inner.replace(/\bcurrentColor\b/gi, '#192c47');

  // Remove letter-spacing on SVG text so Urdu ligatures never break
  inner = inner.replace(/\sletter-spacing="[^"]*"/gi, '');
  inner = inner.replace(/letter-spacing\s*:\s*[^;"]+;?/gi, '');

  // Ensure <text> uses Noto Naskh Arabic and has readable fill if omitted
  inner = inner.replace(/<text\b([^>]*)>/gi, (_m, attrs: string) => {
    let updated = attrs.replace(/\sfont-family="[^"]*"/gi, '');
    if (!/\bfill=/.test(updated)) {
      updated += ' fill="#192c47"';
    }
    return `<text font-family="Noto Naskh Arabic, Source Sans 3"${updated}>`;
  });

  // Replace arrows & symbols not in Noto Naskh Arabic with clean ASCII equivalents to avoid tofu boxes
  inner = inner
    .replace(/→/g, '-&gt;')
    .replace(/←/g, '&lt;-')
    .replace(/↔/g, '&lt;-&gt;')
    .replace(/↑/g, '^')
    .replace(/↓/g, 'v')
    .replace(/•/g, '-')
    .replace(/×/g, 'x')
    .replace(/÷/g, '/')
    .replace(/[✓✕±≈≤≥≠]/g, '');

  return { innerMarkup: inner, styleCss, vb };
}

function wrapUrduLines(text: string, maxChars: number, maxLines: number): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (current && [...candidate].length > maxChars) {
      lines.push(current);
      current = word;
      if (lines.length === maxLines) break;
    } else {
      current = candidate;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  if (lines.length === maxLines && words.join(' ').length > lines.join(' ').length) {
    lines[maxLines - 1] = `${lines[maxLines - 1].replace(/[,:;–—-]+$/, '')}…`;
  }
  return lines;
}

let cachedFontFiles: string[] | null = null;
function getFontFiles(): string[] {
  if (!cachedFontFiles) {
    cachedFontFiles = [
      'source-sans-3.ttf',
      'source-sans-3-semibold.ttf',
      'noto-naskh-arabic.ttf',
    ].map((f) => path.resolve('scripts', 'assets', 'social-fonts', f));
  }
  return cachedFontFiles;
}

function renderChapterDiagramPng(
  chapter: ExtractedChapter,
  angle: PostAngle,
  diagram: ExtractedDiagram,
  outFilePath: string,
): void {
  const { innerMarkup, styleCss, vb } = normalizeDiagramSvg(diagram.svg, chapter.cssText);

  // Fit diagram inside stage: x=48..1152 (w=1104), y=116..520 (h=404), padding 22px
  const stageX = 48;
  const stageY = 116;
  const stageW = 1104;
  const stageH = 404;
  const pad = 22;
  const availW = stageW - pad * 2;
  const availH = stageH - pad * 2;
  const scale = Math.min(availW / vb.w, availH / vb.h);
  const drawnW = vb.w * scale;
  const drawnH = vb.h * scale;
  const tx = stageX + (stageW - drawnW) / 2 - vb.x * scale;
  const ty = stageY + (stageH - drawnH) / 2 - vb.y * scale;

  const titleLines = wrapUrduLines(chapter.title, 44, 2);
  const titleSvg = titleLines
    .map(
      (line, idx) =>
        `<text x="1152" y="${titleLines.length === 1 ? 74 : 56 + idx * 36}" direction="rtl" text-anchor="end" font-family="Noto Naskh Arabic, Source Sans 3" font-size="${titleLines.length === 1 ? 29 : 25}" font-weight="600" fill="#192c47">${escapeXml(line)}</text>`,
    )
    .join('');

  const captionTrunc = wrapUrduLines(diagram.caption, 54, 1)[0] ?? '';
  const shortUrl = `learnsmc.xyz/ur/learn/${chapter.slug}/`;
  const displayUrl = shortUrl.length > 42 ? `${shortUrl.slice(0, 39)}…` : shortUrl;
  const chBadge = `CHAPTER ${String(chapter.chapterNumber).padStart(2, '0')} · POST ${angle.code}`;

  const cardSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <clipPath id="diagram-stage-clip">
      <rect x="${stageX}" y="${stageY}" width="${stageW}" height="${stageH}" rx="16" />
    </clipPath>
    <style>
      text { font-family: "Noto Naskh Arabic", "Source Sans 3"; }
      ${styleCss}
    </style>
  </defs>
  <rect width="1200" height="630" fill="#f8fafc" />
  <rect x="0" y="0" width="1200" height="8" fill="#2453ef" />

  <!-- Header Left: Branding + Chapter Badge -->
  <text x="48" y="54" font-family="Source Sans 3" font-size="28" font-weight="600" fill="#192c47">LearnSMC<tspan fill="#ce5347">.</tspan></text>
  <rect x="48" y="70" width="188" height="28" rx="6" fill="#e8efff" />
  <text x="142" y="89" text-anchor="middle" font-family="Source Sans 3" font-size="14" font-weight="600" fill="#2453ef">${escapeXml(chBadge)}</text>

  <!-- Header Right: Urdu Chapter Title -->
  ${titleSvg}

  <!-- Diagram Stage -->
  <rect x="${stageX}" y="${stageY}" width="${stageW}" height="${stageH}" rx="16" fill="#ffffff" stroke="#dce4f2" stroke-width="1.5" />
  <g clip-path="url(#diagram-stage-clip)" fill="#192c47" color="#192c47">
    <g transform="translate(${tx.toFixed(2)} ${ty.toFixed(2)}) scale(${scale.toFixed(4)})">
      ${innerMarkup}
    </g>
  </g>

  <!-- Footer -->
  <line x1="48" y1="540" x2="1152" y2="540" stroke="#e2e8f0" stroke-width="1.5" />
  <text x="48" y="582" font-family="Source Sans 3" font-size="17" fill="#56647c">${escapeXml(displayUrl)}</text>
  <text x="1152" y="582" direction="rtl" text-anchor="end" font-family="Noto Naskh Arabic, Source Sans 3" font-size="17" fill="#334155">${escapeXml(captionTrunc)}</text>
</svg>`;

  const png = new Resvg(cardSvg, {
    font: {
      fontFiles: getFontFiles(),
      loadSystemFonts: false,
      defaultFontFamily: 'Noto Naskh Arabic',
    },
  })
    .render()
    .asPng();

  fs.mkdirSync(path.dirname(outFilePath), { recursive: true });
  fs.writeFileSync(outFilePath, png);
}

// ---------------------------------------------------------------------------
// Gemini Interactions API (Grounded Urdu Generation)
// ---------------------------------------------------------------------------

const SYSTEM_INSTRUCTION = `You are the Urdu editorial writer for the "LearnSMC Urdu" Facebook study group.
Write ONE native Facebook study post in natural, clear, engaging Pakistani Urdu.

STRICT GROUNDING & COMPLIANCE RULES:
1. Use ONLY the facts, definitions, rules, mechanics, and diagram details provided in the chapter slice and diagram caption below. Never invent generic trading advice.
2. NEVER cite external ICT episodes, video numbers, timestamps, "Month N", or external books/sources.
3. NEVER promise profits, win rates, or pip/dollar targets. Keep an educational, disciplined tone.
4. Keep standard ICT/SMC English terms clear and readable as used on the site (e.g., BOS, MSS, CHoCH, CISD, FVG, OB, Liquidity Sweep, Bid/Ask, Spread) alongside natural Urdu.
5. Do NOT summarize the entire chapter — focus strictly on the assigned angle, the paired diagram caption, and the dedicated chapter sub-sections provided. Avoid repeating points from the other sub-sections listed as excluded.

STRICT FACEBOOK FORMATTING RULES (CRITICAL):
- Output PLAIN TEXT ONLY inside the 4 delimited blocks below.
- Do NOT write any section labels like "Hook:", "Core Breakdown:", "Action:", or "Discussion Prompt:".
- Do NOT use **bold** asterisks, __underscores__, backticks, or markdown "-" bullets.
- Do NOT include any URLs (the script inserts the exact verified link automatically).

OUTPUT FORMAT (use these exact 4 delimiters):
===HOOK===
(1–2 punchy lines in Urdu highlighting a real mistake Pakistani traders make related to this angle)
===BULLETS===
• (Takeaway 1 — concrete mechanic from the assigned sub-sections/diagram)
• (Takeaway 2 — concrete mechanic from the assigned sub-sections/diagram)
• (Takeaway 3 — concrete mechanic from the assigned sub-sections/diagram)
• (Optional Takeaway 4 — only if needed for clarity)
===QUESTION===
(1 specific, engaging question in Urdu to spark comments from Pakistani traders)
===HASHTAGS===
#LearnSMC #SmartMoneyConcepts #ICTTrading #UrduTrading`;

function getAngleSectionSlice(
  chapter: ExtractedChapter,
  angleIndex: number,
): { focusText: string; otherHeadings: string[] } {
  const totalPosts = chapter.recommendedPostCount;
  const secs = chapter.sections;

  if (secs.length >= totalPosts) {
    const start = Math.floor(((angleIndex - 1) * secs.length) / totalPosts);
    const end = Math.floor((angleIndex * secs.length) / totalPosts);
    const selected = secs.slice(start, Math.max(start + 1, end));
    const selectedSet = new Set(selected);
    const otherHeadings = secs
      .filter((s) => !selectedSet.has(s))
      .map((s) => s.heading)
      .filter(Boolean);
    const combined = selected
      .map((s) => `## ${s.heading}\n${s.body}`)
      .join('\n\n')
      .trim();
    return {
      focusText: combined.length > 5500 ? `${combined.slice(0, 5500)}\n[...]` : combined,
      otherHeadings,
    };
  }

  // Fallback: split prose evenly into totalPosts chunks
  const chunkSize = Math.ceil(chapter.prose.length / totalPosts);
  const start = (angleIndex - 1) * chunkSize;
  const focusText = chapter.prose.slice(start, start + chunkSize).trim() || chapter.prose;
  return { focusText, otherHeadings: [] };
}

function sanitizeFbLine(line: string): string {
  return line
    .replace(/https?:\/\/\S+/gi, '')
    .replace(/\*\*|__/g, '')
    .replace(/`+/g, '')
    .replace(
      /^\s*(?:\*{0,2})(Hook|Core Breakdown|Action|Discussion Prompt|Takeaways|CTA)\s*:?\s*/i,
      '',
    )
    .trim();
}

function formatFacebookPostBody(
  parts: {
    hook: string;
    bullets: string[];
    question: string;
    hashtags: string[];
  },
  canonicalUrl: string,
): string {
  const hook = sanitizeFbLine(parts.hook);

  const cleanBullets = parts.bullets
    .map((b) => sanitizeFbLine(b).replace(/^[•\-*]\s*/, '').trim())
    .filter(Boolean)
    .slice(0, 4)
    .map((b) => `• ${b}`);

  const ctaBlock = `مکمل اردو سبق یہاں پڑھیں:\n${canonicalUrl}`;
  const question = sanitizeFbLine(parts.question);

  const rawTags = parts.hashtags
    .flatMap((t) => t.split(/\s+/))
    .map((t) => sanitizeFbLine(t))
    .filter((t) => /^#[\p{L}\p{N}_]+$/u.test(t));
  const uniqueTags = [...new Set(rawTags)].slice(0, 4);
  const hashtagLine =
    uniqueTags.length >= 3
      ? uniqueTags.join(' ')
      : '#LearnSMC #SmartMoneyConcepts #ICTTrading #UrduTrading';

  return [hook, cleanBullets.join('\n'), ctaBlock, question, hashtagLine]
    .filter(Boolean)
    .join('\n\n');
}

function parseDelimitedPostResponse(
  raw: string,
  canonicalUrl: string,
): string {
  const extractBlock = (tag: string, nextTags: string[]): string => {
    const pattern = new RegExp(
      `===${tag}===\\s*([\\s\\S]*?)(?=${nextTags.map((t) => `===${t}===`).join('|')}|$)`,
      'i',
    );
    return raw.match(pattern)?.[1]?.trim() ?? '';
  };

  let hook = extractBlock('HOOK', ['BULLETS', 'QUESTION', 'HASHTAGS']);
  let bulletsRaw = extractBlock('BULLETS', ['QUESTION', 'HASHTAGS']);
  let question = extractBlock('QUESTION', ['HASHTAGS']);
  let hashtagsRaw = extractBlock('HASHTAGS', []);

  // Graceful fallback if the model didn't emit === delimiters
  if (!hook && !bulletsRaw) {
    const lines = raw
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    const bulletLines = lines.filter((l) => /^[•\-*]\s+/.test(l));
    const tagLines = lines.filter((l) => /^#/.test(l));
    const proseLines = lines.filter((l) => !/^[•\-*]\s+/.test(l) && !/^#/.test(l));
    hook = proseLines[0] ?? '';
    bulletsRaw = bulletLines.join('\n');
    question = proseLines.at(-1) ?? '';
    hashtagsRaw = tagLines.join(' ');
  }

  const bullets = bulletsRaw
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  return formatFacebookPostBody(
    {
      hook,
      bullets,
      question,
      hashtags: hashtagsRaw ? [hashtagsRaw] : [],
    },
    canonicalUrl,
  );
}

interface InteractionContentItem {
  type?: string;
  text?: string;
}

interface InteractionStep {
  type?: string;
  content?: InteractionContentItem[] | string;
}

interface InteractionOutputItem {
  type?: string;
  text?: string;
  content?: InteractionContentItem[] | string;
}

interface InteractionResponse {
  status?: string;
  steps?: InteractionStep[];
  outputs?: InteractionOutputItem[];
  errors?: Array<{ message?: string }>;
}

function collectTextFromContent(content: InteractionContentItem[] | string | undefined): string[] {
  if (!content) return [];
  if (typeof content === 'string') {
    const trimmed = content.trim();
    return trimmed ? [trimmed] : [];
  }
  if (!Array.isArray(content)) return [];
  return content
    .filter((c) => c.type === 'text' && typeof c.text === 'string')
    .map((c) => c.text!.trim())
    .filter(Boolean);
}

function extractInteractionText(resp: InteractionResponse): string {
  const texts: string[] = [];

  for (const step of resp.steps ?? []) {
    if (step.type === 'thought' || step.type !== 'model_output') continue;
    texts.push(...collectTextFromContent(step.content));
  }

  if (texts.length === 0 && Array.isArray(resp.outputs)) {
    for (const item of resp.outputs) {
      if (item.type === 'thought') continue;
      if (item.type === 'text' && typeof item.text === 'string' && item.text.trim()) {
        texts.push(item.text.trim());
      } else {
        texts.push(...collectTextFromContent(item.content));
      }
    }
  }

  return texts.join('\n\n').trim();
}

const MODEL_CANDIDATES = [
  ...new Set([DEFAULT_MODEL, 'gemini-4-hydrogen', 'gemini-3.5-flash-lite', 'gemini-3.1-flash-lite']),
];

async function generatePostWithGemini(
  apiKey: string,
  slot: PlannedSlot,
): Promise<{ text: string; model: string }> {
  const { focusText, otherHeadings } = getAngleSectionSlice(slot.chapter, slot.angle.index);
  const userPrompt = [
    `Chapter ${slot.chapter.chapterNumber}: ${slot.chapter.title}`,
    `Post ${slot.angle.code} of ${slot.chapter.recommendedPostCount} for this chapter.`,
    `Required Angle: ${slot.angle.enDirective}`,
    `Paired Diagram Caption (Urdu — anchor your explanation to this visual): ${slot.diagram.caption}`,
    otherHeadings.length > 0
      ? `Sub-sections reserved for OTHER posts in this chapter (do NOT repeat these): ${otherHeadings.join(' | ')}`
      : '',
    '',
    '=== ASSIGNED CHAPTER SUB-SECTIONS (PRIMARY SOURCE FOR THIS POST) ===',
    focusText,
    '=== END ASSIGNED SUB-SECTIONS ===',
    '',
    'Write the Urdu Facebook post now using ONLY ===HOOK===, ===BULLETS===, ===QUESTION===, ===HASHTAGS===. Plain text only — no **bold**, no labels, no URLs.',
  ]
    .filter(Boolean)
    .join('\n');

  let lastError: Error | null = null;
  for (const model of MODEL_CANDIDATES) {
    let includeThinkingLevel = true;
    for (let attempt = 0; attempt < 2; attempt++) {
      const generationConfig: Record<string, unknown> = {
        max_output_tokens: 3072,
      };
      if (includeThinkingLevel) {
        generationConfig.thinking_level = 'low';
      }

      const body = {
        model,
        system_instruction: SYSTEM_INSTRUCTION,
        input: userPrompt,
        store: false,
        generation_config: generationConfig,
      };

      const res = await fetch(INTERACTIONS_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey,
        },
        body: JSON.stringify(body),
      });

      if (res.ok) {
        const json = (await res.json()) as InteractionResponse;
        const text = extractInteractionText(json);
        if (!text) {
          console.error(
            `Empty Gemini output (${model}, HTTP ${res.status}):`,
            JSON.stringify(json, null, 2),
          );
          throw new Error(`Gemini returned empty output for ${slot.chapter.slug} (${slot.angle.code}).`);
        }
        return { text: parseDelimitedPostResponse(text, slot.chapter.canonicalUrl), model };
      }

      const errText = await res.text();
      lastError = new Error(`Gemini API (${model}) HTTP ${res.status}: ${errText.slice(0, 400)}`);

      if (res.status === 400 && includeThinkingLevel && /thinking_level/i.test(errText)) {
        includeThinkingLevel = false;
        continue;
      }

      if (res.status === 429 || res.status === 503) {
        if (attempt === 0) {
          console.warn(`${model} unavailable (${res.status}), retrying in 2000ms...`);
          await new Promise((r) => setTimeout(r, 2000));
          continue;
        }
        console.warn(`Model ${model} unavailable (${res.status}), falling back to next model...`);
        break;
      }
      throw lastError;
    }
  }
  throw lastError ?? new Error('Gemini API call failed across all candidate models.');
}

function buildDryRunPost(slot: PlannedSlot): string {
  const { focusText } = getAngleSectionSlice(slot.chapter, slot.angle.index);
  const focusLines = focusText
    .split(/\r?\n/)
    .map((l) => l.replace(/^##\s*/, '').replace(/^-\s*/, '').trim())
    .filter((l) => l.length > 18 && l !== '[...]');

  const firstHeading = focusLines[0] || slot.chapter.title;
  const secondPoint = focusLines[1] || slot.chapter.metaDescription || slot.diagram.caption;

  return formatFacebookPostBody(
    {
      hook: `[DRY-RUN — Post ${slot.angle.code}: ${slot.angle.urLabel}] پاکستانی ٹریڈرز اکثر "${firstHeading}" کے اصل میکینکس سمجھے بغیر چارٹ پر جلد بازی کرتے ہیں۔`,
      bullets: [
        `اس پوسٹ کا فوکس سیکشن: ${firstHeading}`,
        `اہم نکتہ: ${secondPoint.slice(0, 140)}`,
        `منسلک ڈایاگرام: ${slot.diagram.caption}`,
      ],
      question: `آپ نے "${firstHeading}" کے حوالے سے لائیو مارکیٹ میں کون سی عام غلطی دیکھی ہے؟ کمنٹس میں بتائیں!`,
      hashtags: ['#LearnSMC', '#SmartMoneyConcepts', '#ICTTrading', '#UrduTrading'],
    },
    slot.chapter.canonicalUrl,
  );
}

// ---------------------------------------------------------------------------
// Sequential Progress & Batch Planning
// ---------------------------------------------------------------------------

function loadOrInitProgress(progressPath: string, reset: boolean): CurriculumProgress {
  if (!reset && fs.existsSync(progressPath)) {
    return JSON.parse(fs.readFileSync(progressPath, 'utf8')) as CurriculumProgress;
  }
  return {
    version: 1,
    totalPublishedChapters: publishedChapters.length,
    currentChapterIndex: 0,
    currentChapterSlug: publishedChapters[0].slug,
    completedAnglesInCurrentChapter: [],
    curriculumCompleted: false,
    batchesGenerated: 0,
    lastRunAt: null,
    lastGeneratedRange: null,
  };
}

function planNextSlots(
  progress: CurriculumProgress,
  count: number,
): { slots: PlannedSlot[]; nextProgress: CurriculumProgress } {
  const slots: PlannedSlot[] = [];
  let chIdx = progress.currentChapterIndex;
  let completedAngles = new Set(progress.completedAnglesInCurrentChapter);
  const chapterCache = new Map<number, ExtractedChapter>();

  const getChapter = (idx: number): ExtractedChapter => {
    if (!chapterCache.has(idx)) {
      chapterCache.set(idx, extractUrduChapterData(publishedChapters[idx], idx + 1));
    }
    return chapterCache.get(idx)!;
  };

  while (slots.length < count && chIdx < publishedChapters.length) {
    const chapter = getChapter(chIdx);
    const maxAngles = chapter.recommendedPostCount;

    let assigned = false;
    for (let a = 1; a <= maxAngles; a++) {
      if (completedAngles.has(a)) continue;

      const angle = POST_ANGLES[a - 1];
      const diagram = chapter.diagrams[(a - 1) % chapter.diagrams.length];
      const dayLabel = WEEKDAYS[slots.length % WEEKDAYS.length];
      const imageRelPath = `fb-batch/images/${chapter.slug}-post-${angle.index}.png`;

      slots.push({
        dayLabel,
        chapterIndex: chIdx,
        chapter,
        angle,
        diagram,
        imageRelPath,
      });

      completedAngles.add(a);
      assigned = true;
      break;
    }

    if (!assigned || completedAngles.size >= maxAngles) {
      // If we didn't assign (e.g., chapter already finished) or just finished its last angle, advance
      if (completedAngles.size >= maxAngles) {
        chIdx++;
        completedAngles = new Set<number>();
      }
    }
  }

  const finishedAll = chIdx >= publishedChapters.length;
  const nextProgress: CurriculumProgress = {
    version: 1,
    totalPublishedChapters: publishedChapters.length,
    currentChapterIndex: finishedAll ? publishedChapters.length : chIdx,
    currentChapterSlug: finishedAll ? 'COMPLETED' : publishedChapters[chIdx].slug,
    completedAnglesInCurrentChapter: finishedAll ? [] : [...completedAngles].sort((a, b) => a - b),
    curriculumCompleted: finishedAll,
    batchesGenerated: progress.batchesGenerated + 1,
    lastRunAt: new Date().toISOString(),
    lastGeneratedRange:
      slots.length > 0
        ? {
            startChapterIndex: slots[0].chapterIndex,
            startSlug: slots[0].chapter.slug,
            endChapterIndex: slots[slots.length - 1].chapterIndex,
            endSlug: slots[slots.length - 1].chapter.slug,
            postCount: slots.length,
          }
        : progress.lastGeneratedRange,
  };

  return { slots, nextProgress };
}

// ---------------------------------------------------------------------------
// Main Runner
// ---------------------------------------------------------------------------

async function main() {
  const { dryRun, reset, count } = parseArgs(process.argv.slice(2));
  const apiKey = dryRun ? '' : requireGeminiApiKey();

  const batchDir = path.resolve('fb-batch');
  const imagesDir = path.join(batchDir, 'images');
  const progressPath = path.join(batchDir, 'curriculum-progress.json');
  const outputMdPath = path.join(batchDir, 'weekly-posts.md');

  fs.mkdirSync(imagesDir, { recursive: true });

  const progress = loadOrInitProgress(progressPath, reset);
  if (progress.curriculumCompleted) {
    console.log(
      `All ${publishedChapters.length} published Urdu curriculum chapters have been completed! Pass --reset to start from Chapter 1 again.`,
    );
    return;
  }

  console.log(
    `Planning ${count} posts starting from Chapter ${progress.currentChapterIndex + 1}/${publishedChapters.length} (${progress.currentChapterSlug})...`,
  );

  const { slots, nextProgress } = planNextSlots(progress, count);
  if (slots.length === 0) {
    console.log('No remaining curriculum posts to generate.');
    return;
  }

  const usedModels = new Set<string>();
  const postEntries: string[] = [];

  for (let i = 0; i < slots.length; i++) {
    const slot = slots[i];
    const absImgPath = path.resolve(slot.imageRelPath);
    console.log(
      `[${i + 1}/${slots.length}] ${slot.dayLabel} | Ch ${slot.chapter.chapterNumber} (${slot.chapter.slug}) | Post ${slot.angle.code} (${slot.angle.id})`,
    );

    renderChapterDiagramPng(slot.chapter, slot.angle, slot.diagram, absImgPath);

    let postBody: string;
    if (dryRun) {
      postBody = buildDryRunPost(slot);
    } else {
      const result = await generatePostWithGemini(apiKey, slot);
      postBody = result.text;
      usedModels.add(result.model);
      if (i < slots.length - 1) {
        await new Promise((r) => setTimeout(r, REQUEST_DELAY_MS));
      }
    }

    postEntries.push(
      [
        `## ${slot.dayLabel} — Chapter ${slot.chapter.chapterNumber}: ${slot.chapter.title}`,
        '',
        `**Attach Image:** ${slot.imageRelPath}`,
        '',
        '```text',
        postBody,
        '```',
        '',
        '---',
        '',
      ].join('\n'),
    );
  }

  const mdSections: string[] = [
    `# LearnSMC Urdu — Weekly Facebook Study Group Batch${dryRun ? ' (DRY RUN)' : ''}`,
    '',
    `- **Generated:** ${new Date().toISOString()}`,
    `- **Mode:** ${dryRun ? 'Dry Run (no Gemini API calls; progress not advanced)' : `Live (${[...usedModels].join(', ')})`}`,
    `- **Posts in Batch:** ${slots.length}`,
    `- **Curriculum Coverage:** Chapter ${slots[0].chapter.chapterNumber} (\`${slots[0].chapter.slug}\`) → Chapter ${slots[slots.length - 1].chapter.chapterNumber} (\`${slots[slots.length - 1].chapter.slug}\`)`,
    '',
    '---',
    '',
    ...postEntries,
  ];

  fs.writeFileSync(outputMdPath, mdSections.join('\n'), 'utf8');

  if (dryRun) {
    if (!fs.existsSync(progressPath) || reset) {
      fs.writeFileSync(progressPath, JSON.stringify(progress, null, 2) + '\n', 'utf8');
    }
    console.log(
      `\nDry run complete!\n  - Preview written to: ${outputMdPath}\n  - PNGs exported to: ${imagesDir}\n  - Progress preserved at Chapter ${progress.currentChapterIndex + 1} (${progress.currentChapterSlug}).`,
    );
  } else {
    fs.writeFileSync(progressPath, JSON.stringify(nextProgress, null, 2) + '\n', 'utf8');
    console.log(
      `\nBatch complete!\n  - Posts written to: ${outputMdPath}\n  - PNGs exported to: ${imagesDir}\n  - Progress saved: next up Chapter ${nextProgress.currentChapterIndex + 1} (${nextProgress.currentChapterSlug}).`,
    );
  }
}

main().catch((err) => {
  console.error('Fatal error:', err);
  process.exit(1);
});
