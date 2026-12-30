import fs from 'node:fs';
import path from 'node:path';

const strict = process.argv.includes('--strict');
const distDir = path.resolve(process.cwd(), 'dist');

const ACRONYMS = new Set([
  'ict', 'smc', 'fvg', 'ifvg', 'bos', 'mss', 'choch', 'cisd', 'csod', 'ote', 'bsl', 'ssl',
  'eqh', 'eql', 'dol', 'pdh', 'pdl', 'pwh', 'pwl', 'pmh', 'pml', 'ndog', 'nwog', 'rth', 'eth',
  'po3', 'amd', 'smt', 'ipda', 'cot', 'atr', 'rdrb', 'bpr', 'ob', 'pd', 'htf', 'ltf', 'mtf',
  'ny', 'et', 'est', 'edt', 'utc', 'nq', 'es', 'btc', 'usd', 'eur', 'gbp', 'xau', 'dxy', 'spx',
  'cfd', 'cfds', 'fx', 'ohlc', 'dom', 'cme', 'otc', 'csv', 'svg', 'rss', 'pdf', 'osok', 'lrlr',
  'hrlr', 'idm', 'crt', 'fpfvg', 'bisi', 'sibi', 'mmbm', 'mmsm', 'mmxm', 'ath', 'sp', 'us100',
  'us500', 'eurusd', 'gbpusd', 'xauusd', 'learnsmc', 'google', 'adsense', 'cloudflare', 'youtube',
  'tradingview', 'tcf', 'iab', 'gdpr', 'ccpa', 'cpra', 'fadp', 'eea', 'ip', 'ddos', 'webgl',
  'javascript', 'html', 'json', 'api', 'http', 'https', 'url', 'seo', 'ca', 'pub', 'ads', 'txt',
  'ch', 'ce', 'sd', 'fib', 'vs', 'nyse', 'nasdaq',
]);

const RETIRED_PATHS = new Set([
  '/adsense/',
  '/masood/animations/',
  '/masood/bias-calculator/',
  '/masood/bias_calc/',
  '/masood/golden-rules/',
  '/masood/rules/',
  '/masood/playlists/advanced/',
  '/masood/playlists/beginners/',
  '/masood/playlists/daily_bias/',
  '/masood/playlists/godfather/',
  '/masood/playlists/psychology/',
  '/masood/playlists/syndicate/',
  '/tools/glossary/foundations/',
  '/tools/glossary/liquidity/',
  '/tools/glossary/structure/',
  '/tools/glossary/imbalances/',
  '/tools/glossary/order-blocks/',
  '/tools/glossary/time-and-sessions/',
  '/tools/glossary/trade-models/',
  '/tools/compare/bsl-vs-ssl/',
  '/tools/compare/sweep-vs-liquidity-run/',
  '/tools/compare/fpfvg-vs-regular-fvg/',
  '/tools/compare/vi-vs-fvg-vs-void/',
  '/tools/compare/enigma-vs-reaper-vs-reflection-fvg/',
  '/tools/compare/internal-vs-external-structure/',
  '/tools/compare/asia-vs-london-vs-ny-am/',
  '/tools/compare/ndog-vs-nwog-vs-rth-gap/',
  '/tools/compare/forex-vs-futures-vs-cfds/',
  '/tools/compare/partials-vs-breakeven-vs-trailing/',
  '/tools/compare/idm-vs-turtle-soup/',
  '/tools/compare/judas-swing-vs-turtle-soup/',
  '/tools/compare/breaker-vs-mitigation-vs-rejection/',
  '/tools/compare/mmbm-vs-mmsm/',
  '/tools/compare/obsidian-vs-bread-and-butter/',
  '/tools/compare/intraday-macros-vs-killzones/',
  '/tools/compare/quarterly-theory-vs-po3/',
  '/tools/compare/std-dev-vs-dol/',
  '/tools/compare/gold-vs-nq-es-vs-eurusd/',
  '/tools/compare/scalping-vs-swing-position/',
]);

function walkHtml(dir: string): string[] {
  const out: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walkHtml(full));
    else if (entry.name.endsWith('.html')) out.push(full);
  }
  return out;
}

function decodeHtml(s: string): string {
  return s
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ');
}

function extractMainHtml(raw: string, stripMasoodTitles = false): string {
  let noMedia = raw.replace(/<(script|style|svg)\b[^>]*>[\s\S]*?<\/\1>/gi, ' ');
  if (stripMasoodTitles) {
    // Strip ONLY Masood YouTube video title elements on /ur/masood/
    noMedia = noMedia.replace(/<a\b[^>]*\bdata-masood-video-title=["']true["'][^>]*>[\s\S]*?<\/a>/gi, ' ');
  }
  const m = noMedia.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i);
  return m ? m[1] : noMedia;
}

function extractLines(mainHtml: string): string[] {
  const split = mainHtml
    .replace(/<(p|li|h[1-6]|div|tr|td|th|section|article|a)\b[^>]*>/gi, '\n')
    .replace(/<[^>]+>/g, ' ');
  return decodeHtml(split)
    .split('\n')
    .map((l) => l.replace(/\s+/g, ' ').trim())
    .filter(Boolean);
}

function wordsOf(text: string): string[] {
  return text.toLowerCase().match(/[\p{L}\p{N}_]+/gu) || [];
}

function fiveGrams(words: string[]): Set<string> {
  const grams = new Set<string>();
  for (let i = 0; i <= words.length - 5; i++) {
    grams.add(`${words[i]} ${words[i + 1]} ${words[i + 2]} ${words[i + 3]} ${words[i + 4]}`);
  }
  return grams;
}

interface PageData {
  url: string;
  lang: 'en' | 'ur';
  lines: string[];
  urPurityLines: string[];
  words: string[];
  grams: Set<string>;
}

const htmlFiles = walkHtml(distDir);
const indexable: PageData[] = [];
const adsenseFiles: string[] = [];
const adsenseLinks: string[] = [];
const retiredLinks: Array<{ from: string; to: string }> = [];

const hrefRe = /<a\s[^>]*href=["']([^"']+)["']/gi;

for (const file of htmlFiles) {
  const rel = '/' + path.relative(distDir, file).replace(/\\/g, '/');
  const url = rel === '/index.html' ? '/' : rel.endsWith('/index.html') ? rel.slice(0, -10) : rel;
  if (url === '/adsense/' || url === '/ur/adsense/') adsenseFiles.push(url);

  const raw = fs.readFileSync(file, 'utf8');
  const isRefresh = /http-equiv=["']refresh["']/i.test(raw);
  const isNoindex = /<meta[^>]+name=["']robots["'][^>]+content=["'][^"']*noindex/i.test(raw);

  // Check internal links on all non-refresh pages
  if (!isRefresh) {
    let m: RegExpExecArray | null;
    hrefRe.lastIndex = 0;
    while ((m = hrefRe.exec(raw)) !== null) {
      let href = m[1].trim().split('#')[0].split('?')[0];
      if (!href || href.startsWith('mailto:') || href.startsWith('tel:') || href.startsWith('javascript:')) continue;
      if (href.startsWith('https://learnsmc.xyz')) href = href.slice('https://learnsmc.xyz'.length);
      else if (href.startsWith('http://') || href.startsWith('https://')) continue;
      if (!href.startsWith('/')) continue;
      const norm = href.replace(/^\/ur(?=\/)/, '');
      if (norm === '/adsense/') adsenseLinks.push(`${url} -> ${href}`);
      if (RETIRED_PATHS.has(norm) || norm.startsWith('/masood/lectures/')) {
        retiredLinks.push({ from: url, to: href });
      }
    }
  }

  if (isRefresh || isNoindex || url === '/404.html' || url === '/ur/404.html') continue;
  const isUr = url.startsWith('/ur/');
  const mainHtml = extractMainHtml(raw, false);
  const lines = extractLines(mainHtml);
  const urPurityLines = url === '/ur/masood/' ? extractLines(extractMainHtml(raw, true)) : lines;
  const words = wordsOf(lines.join(' '));
  indexable.push({
    url,
    lang: isUr ? 'ur' : 'en',
    lines,
    urPurityLines,
    words,
    grams: fiveGrams(words),
  });
}

// 1. Sitemap parity
const sitemapXml = fs.readFileSync(path.join(distDir, 'sitemap.xml'), 'utf8');
const sitemapUrls = new Set([...sitemapXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname));
const indexableUrls = new Set(indexable.map((p) => p.url));
const missingFromSitemap = [...indexableUrls].filter((u) => !sitemapUrls.has(u));
const extraInSitemap = [...sitemapUrls].filter((u) => !indexableUrls.has(u));

// 2. Duplicate pairs (>= 60% 5-gram Jaccard within same language)
const dupPairs: Array<{ a: string; b: string; sim: number }> = [];
for (const lang of ['en', 'ur'] as const) {
  const subset = indexable.filter((p) => p.lang === lang);
  for (let i = 0; i < subset.length; i++) {
    for (let j = i + 1; j < subset.length; j++) {
      const a = subset[i];
      const b = subset[j];
      if (!a.grams.size || !b.grams.size) continue;
      const small = a.grams.size <= b.grams.size ? a.grams : b.grams;
      const large = a.grams.size <= b.grams.size ? b.grams : a.grams;
      let inter = 0;
      for (const g of small) if (large.has(g)) inter++;
      const sim = (inter / (a.grams.size + b.grams.size - inter)) * 100;
      if (sim >= 60) dupPairs.push({ a: a.url, b: b.url, sim });
    }
  }
}

// 3. Template share (> 45% repeated lines across >= 5 same-language pages)
const highTemplate: Array<{ url: string; pct: number }> = [];
for (const lang of ['en', 'ur'] as const) {
  const subset = indexable.filter((p) => p.lang === lang);
  const lineFreq = new Map<string, number>();
  for (const p of subset) {
    for (const ln of new Set(p.lines)) lineFreq.set(ln, (lineFreq.get(ln) || 0) + 1);
  }
  const shared = new Set([...lineFreq.entries()].filter(([, c]) => c >= 5).map(([ln]) => ln));
  for (const p of subset) {
    const totalW = p.lines.reduce((s, l) => s + l.split(/\s+/).length, 0) || 1;
    const sharedW = p.lines.filter((l) => shared.has(l)).reduce((s, l) => s + l.split(/\s+/).length, 0);
    const pct = (sharedW / totalW) * 100;
    if (pct > 45) highTemplate.push({ url: p.url, pct });
  }
}

// 4. Urdu non-acronym English > 12%
const urduEnglishWarnings: Array<{ url: string; pct: number }> = [];
for (const p of indexable.filter((x) => x.lang === 'ur')) {
  const text = p.urPurityLines.join(' ');
  const enToks: string[] = text.match(/[A-Za-z]+/g) || [];
  const urToks: string[] = text.match(/[\u0600-\u06FF]+/g) || [];
  const nonAcronymEn = enToks.filter((t) => !ACRONYMS.has(t.toLowerCase()) && t.length > 1).length;
  const total = nonAcronymEn + urToks.length;
  const pct = total ? (nonAcronymEn / total) * 100 : 0;
  if (pct > 12) urduEnglishWarnings.push({ url: p.url, pct });
}

const warnings: string[] = [];
if (adsenseFiles.length) warnings.push(`Found ${adsenseFiles.length} /adsense/ HTML files: ${adsenseFiles.join(', ')}`);
if (adsenseLinks.length) warnings.push(`Found ${adsenseLinks.length} links to /adsense/: ${adsenseLinks.slice(0, 5).join('; ')}`);
if (retiredLinks.length) warnings.push(`Found ${retiredLinks.length} links to retired URLs: ${retiredLinks.slice(0, 5).map((r) => `${r.from}->${r.to}`).join('; ')}`);
if (missingFromSitemap.length) warnings.push(`Missing from sitemap.xml (${missingFromSitemap.length}): ${missingFromSitemap.slice(0, 5).join(', ')}`);
if (extraInSitemap.length) warnings.push(`Non-indexable in sitemap.xml (${extraInSitemap.length}): ${extraInSitemap.slice(0, 5).join(', ')}`);
if (dupPairs.length) warnings.push(`Duplicate pairs >=60% (${dupPairs.length}): ${dupPairs.slice(0, 5).map((d) => `${d.a} <-> ${d.b} (${d.sim.toFixed(1)}%)`).join('; ')}`);
if (highTemplate.length) warnings.push(`High template share >45% (${highTemplate.length}): ${highTemplate.slice(0, 5).map((h) => `${h.url} (${h.pct.toFixed(1)}%)`).join('; ')}`);
if (urduEnglishWarnings.length) warnings.push(`Urdu pages >12% non-acronym EN (${urduEnglishWarnings.length}): ${urduEnglishWarnings.slice(0, 10).map((u) => `${u.url} (${u.pct.toFixed(1)}%)`).join('; ')}`);

console.log(`AdSense Quality Gate (${strict ? 'STRICT' : 'WARNING'} mode): checked ${indexable.length} indexable pages (${sitemapUrls.size} sitemap URLs).`);
console.log(`  /adsense/ files: ${adsenseFiles.length} | /adsense/ links: ${adsenseLinks.length} | retired links: ${retiredLinks.length}`);
console.log(`  sitemap parity diffs: ${missingFromSitemap.length + extraInSitemap.length} | duplicate pairs (>=60%): ${dupPairs.length}`);
console.log(`  high template (>45%): ${highTemplate.length} | Urdu >12% EN: ${urduEnglishWarnings.length}`);
for (const w of warnings) console.warn(`  [WARN] ${w}`);

if (strict && warnings.length > 0) {
  process.exit(1);
}
