import fs from 'node:fs';
import { gzipSync, brotliCompressSync, constants } from 'node:zlib';

const policy = JSON.parse(fs.readFileSync('scripts/performance-budgets.json', 'utf8'));
const chunks = JSON.parse(fs.readFileSync('outputs/practice-performance/latest/bundle.json', 'utf8'));
const byFile = new Map(chunks.map(c => [c.file, c]));
const seen = new Set();
function visit(c) {
  if (!c || seen.has(c.file)) return;
  seen.add(c.file);
  c.imports.forEach(f => visit(byFile.get(f)));
}
chunks.filter(c => c.entry).forEach(visit);

const existingFiles = [...seen].filter(f => fs.existsSync('dist/' + f));
const initial = existingFiles.map(f => fs.readFileSync('dist/' + f));
const css = fs.readdirSync('dist/assets').filter(f => /^index-.*\.css$/.test(f)).map(f => fs.readFileSync('dist/assets/' + f));
const sum = (a, fn) => a.reduce((n, v) => n + fn(v), 0);

const KEY_ROUTES = [
  { route: '/', html: 'dist/index.html' },
  { route: '/curriculum/', html: 'dist/curriculum/index.html' },
  { route: '/learn/fair-value-gaps-fvg-and-consequent-encroachment/', html: 'dist/learn/fair-value-gaps-fvg-and-consequent-encroachment/index.html' },
  { route: '/ur/learn/fair-value-gaps-fvg-and-consequent-encroachment/', html: 'dist/ur/learn/fair-value-gaps-fvg-and-consequent-encroachment/index.html' },
  { route: '/articles/', html: 'dist/articles/index.html' },
  { route: '/articles/a-good-trade-can-lose/', html: 'dist/articles/a-good-trade-can-lose/index.html' },
  { route: '/tools/', html: 'dist/tools/index.html' },
  { route: '/tools/compare/', html: 'dist/tools/compare/index.html' },
  { route: '/tools/glossary/', html: 'dist/tools/glossary/index.html' },
  { route: '/masood/bias-calculator/', html: 'dist/masood/bias-calculator/index.html' },
];

function measureRoute({ route, html }) {
  if (!fs.existsSync(html)) return { route, missing: true };
  const doc = fs.readFileSync(html, 'utf8');
  const jsQueue = [];
  for (const m of doc.matchAll(/<script[^>]+src="\/(assets\/[^"]+)"/g)) jsQueue.push(m[1]);
  for (const m of doc.matchAll(/<link[^>]+rel="modulepreload"[^>]+href="\/(assets\/[^"]+)"/g)) jsQueue.push(m[1]);
  const cssQueue = new Set();
  for (const m of doc.matchAll(/<link[^>]+rel="stylesheet"[^>]+href="\/(assets\/[^"]+)"/g)) cssQueue.add(m[1]);

  const routeSeen = new Set();
  const walk = (file) => {
    if (!file || routeSeen.has(file)) return;
    routeSeen.add(file);
    const meta = byFile.get(file);
    if (meta) meta.imports.forEach(walk);
  };
  jsQueue.forEach(walk);

  const jsBuffers = [...routeSeen].filter(f => fs.existsSync('dist/' + f)).map(f => fs.readFileSync('dist/' + f));
  const cssBuffers = [...cssQueue].filter(f => fs.existsSync('dist/' + f)).map(f => fs.readFileSync('dist/' + f));
  return {
    route,
    jsRaw: sum(jsBuffers, b => b.length),
    jsGzip: sum(jsBuffers, b => gzipSync(b).length),
    cssRaw: sum(cssBuffers, b => b.length),
    cssGzip: sum(cssBuffers, b => gzipSync(b).length),
    jsChunks: jsBuffers.length,
    cssFiles: cssBuffers.length,
  };
}

const routeMetrics = KEY_ROUTES.map(measureRoute);
const startAppChunk = chunks.find(c => /^assets\/startApp-.*\.js$/.test(c.file));
const startAppCode = startAppChunk && fs.existsSync('dist/' + startAppChunk.file)
  ? fs.readFileSync('dist/' + startAppChunk.file, 'utf8')
  : '';
const startAppUrduRuns = (startAppCode.match(/[\u0600-\u06FF]+/g) || []).length;
const conceptsChunk = chunks.find(c => /^assets\/data-concepts-.*\.js$/.test(c.file));
const conceptsCode = conceptsChunk && fs.existsSync('dist/' + conceptsChunk.file)
  ? fs.readFileSync('dist/' + conceptsChunk.file, 'utf8')
  : '';
const dataConceptsUrduRuns = (conceptsCode.match(/[\u0600-\u06FF]+/g) || []).length;
const hasMotionVendor = chunks.some(c => /^assets\/motion-vendor-/.test(c.file));

const measured = {
  initialJsRaw: sum(initial, v => v.length),
  initialJsGzip: sum(initial, v => gzipSync(v).length),
  initialJsBrotli: sum(initial, v => brotliCompressSync(v, { params: { [constants.BROTLI_PARAM_QUALITY]: 5 } }).length),
  allJsRaw: sum(chunks, c => c.bytes),
  largestJsRaw: Math.max(...chunks.map(c => c.bytes)),
  initialCssRaw: sum(css, v => v.length),
  initialCssGzip: sum(css, v => gzipSync(v).length),
  startAppJsRaw: startAppChunk?.bytes ?? 0,
  startAppUrduRuns,
  dataConceptsUrduRuns,
  hasMotionVendor,
};

const failures = Object.entries(policy.limits)
  .filter(([k, limit]) => typeof measured[k] === 'number' && measured[k] > limit)
  .map(([k, limit]) => `${k}: ${measured[k]} bytes > ${limit} bytes`);

if (hasMotionVendor) {
  failures.push('motion-vendor chunk emitted unexpectedly');
}
if (typeof policy.maxStartAppUrduRuns === 'number' && startAppUrduRuns > policy.maxStartAppUrduRuns) {
  failures.push(`startAppUrduRuns: ${startAppUrduRuns} > ${policy.maxStartAppUrduRuns}`);
}
if (typeof policy.maxDataConceptsUrduRuns === 'number' && dataConceptsUrduRuns > policy.maxDataConceptsUrduRuns) {
  failures.push(`dataConceptsUrduRuns: ${dataConceptsUrduRuns} > ${policy.maxDataConceptsUrduRuns}`);
}
if (policy.routeLimits) {
  for (const r of routeMetrics) {
    const rl = policy.routeLimits[r.route];
    if (!rl || r.missing) continue;
    if (rl.jsRaw && r.jsRaw > rl.jsRaw) failures.push(`${r.route} jsRaw: ${r.jsRaw} > ${rl.jsRaw}`);
    if (rl.jsGzip && r.jsGzip > rl.jsGzip) failures.push(`${r.route} jsGzip: ${r.jsGzip} > ${rl.jsGzip}`);
    if (rl.cssRaw && r.cssRaw > rl.cssRaw) failures.push(`${r.route} cssRaw: ${r.cssRaw} > ${rl.cssRaw}`);
    if (rl.cssGzip && r.cssGzip > rl.cssGzip) failures.push(`${r.route} cssGzip: ${r.cssGzip} > ${rl.cssGzip}`);
  }
}

fs.writeFileSync(
  'outputs/practice-performance/bundle-budget.json',
  JSON.stringify({ measured, routes: routeMetrics, limits: policy.limits, routeLimits: policy.routeLimits ?? null, staticEntryFiles: existingFiles, failures, override: process.argv.includes('--override') }, null, 2),
);

if (failures.length) {
  console.error(failures.join('\n'));
  if (!process.argv.includes('--override')) {
    throw Error('Bundle budget regression. Review the evidence; --override is an explicit local diagnostic override, not a new baseline.');
  }
  console.warn('EXPLICIT --override: regression remains recorded.');
} else {
  console.log('Bundle budgets passed: ' + JSON.stringify(measured));
  console.table(routeMetrics.map(r => ({
    route: r.route,
    jsKB: (r.jsRaw / 1024).toFixed(1),
    jsGzKB: (r.jsGzip / 1024).toFixed(1),
    cssKB: (r.cssRaw / 1024).toFixed(1),
    cssGzKB: (r.cssGzip / 1024).toFixed(1),
    chunks: r.jsChunks,
  })));
}
