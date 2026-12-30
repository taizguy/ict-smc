import {curriculumRedirects} from '../src/utils/curriculumMigration';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import worker from '../src/worker';
import { mentorshipLessonPath, selectedMentorship } from '../src/data/mentorshipTracks';
import { retiredGraphPaths } from '../src/utils/knowledgeGraphRoutes';

const redirectsFile = path.resolve('dist/_redirects');
const assetRedirectRules = fs.existsSync(redirectsFile)
  ? fs.readFileSync(redirectsFile, 'utf8')
      .split(/\r?\n/)
      .map(line => line.trim().split(/\s+/))
      .filter((parts): parts is [string, string, string] => parts.length === 3 && parts[0].startsWith('/'))
  : [];

let calls = 0;
const env = { ASSETS: { fetch: async (request: Request) => {
  calls++;
  const p = new URL(request.url).pathname;
  for (const [source, target, status] of assetRedirectRules) {
    if (source === p || (source.endsWith('*') && p.startsWith(source.slice(0, -1)))) {
      return new Response(null, { status: Number(status) || 301, headers: { Location: target } });
    }
  }
  return new Response(p === '/404.html' ? 'Not found' : p, { status: p === '/missing/' ? 404 : 200 });
} } };
for (const [input, destination] of [
  ...retiredGraphPaths.flatMap(path => ['', '/ur'].flatMap(locale => [path, path.slice(0,-1)].map(old => [`https://learnsmc.xyz${locale}${old}`, `https://learnsmc.xyz${locale}/tools/knowledge-graph/`]))),
  ['http://learnsmc.xyz/curriculum/', 'https://learnsmc.xyz/curriculum/'],
  ['https://learnsmc.xyz/curriculum', 'https://learnsmc.xyz/curriculum/'],
  ['https://learnsmc.xyz/ur/curriculum', 'https://learnsmc.xyz/ur/curriculum/'],
  ['https://learnsmc.xyz/learn/order-blocks-ob-and-mitigation', 'https://learnsmc.xyz/learn/order-blocks-ob-and-mitigation/'],
  ['https://learnsmc.xyz/ur/learn/order-blocks-ob-and-mitigation', 'https://learnsmc.xyz/ur/learn/order-blocks-ob-and-mitigation/'],
  ['https://learnsmc.xyz/tools', 'https://learnsmc.xyz/tools/'],
  ['https://learnsmc.xyz/learn', 'https://learnsmc.xyz/curriculum/'],
  ['https://learnsmc.xyz/learn/', 'https://learnsmc.xyz/curriculum/'],
  ['https://learnsmc.xyz/ur/learn', 'https://learnsmc.xyz/ur/curriculum/'],
  ['https://learnsmc.xyz/ur/learn/', 'https://learnsmc.xyz/ur/curriculum/'],
  ['https://learnsmc.xyz/workbench/', 'https://learnsmc.xyz/tools/'],
  ['https://learnsmc.xyz/ur/workbench/', 'https://learnsmc.xyz/ur/tools/'],
  ['https://learnsmc.xyz/tools/delivery-suite/learning-path/', 'https://learnsmc.xyz/curriculum/'],
  ['https://learnsmc.xyz/tools/delivery-suite/learning-path', 'https://learnsmc.xyz/curriculum/'],
  ['https://learnsmc.xyz/ur/tools/delivery-suite/learning-path/', 'https://learnsmc.xyz/ur/curriculum/'],
  ['https://learnsmc.xyz/ur/tools/delivery-suite/learning-path', 'https://learnsmc.xyz/ur/curriculum/'],
  ['https://learnsmc.xyz/tools/simulator/', 'https://learnsmc.xyz/tools/backtest/'],
  ['https://learnsmc.xyz/tools/simulator', 'https://learnsmc.xyz/tools/backtest/'],
  ['https://learnsmc.xyz/tools/simulator/ict-2022-model/', 'https://learnsmc.xyz/tools/backtest/'],
  ['https://learnsmc.xyz/ur/tools/simulator/', 'https://learnsmc.xyz/ur/tools/backtest/'],
  ['https://learnsmc.xyz/ur/tools/simulator/ict-2022-model/', 'https://learnsmc.xyz/ur/tools/backtest/'],
  ['https://learnsmc.xyz/tools/chartlab/nq-silver-bullet-short/', 'https://learnsmc.xyz/tools/chartlab/'],
  ['https://learnsmc.xyz/ur/tools/chartlab/nq-silver-bullet-short/', 'https://learnsmc.xyz/ur/tools/chartlab/'],
  ['https://learnsmc.xyz/tools/delivery-suite/ote-calculator/', 'https://learnsmc.xyz/tools/delivery-suite/'],
  ['https://learnsmc.xyz/ur/tools/delivery-suite/ote-calculator/', 'https://learnsmc.xyz/ur/tools/delivery-suite/'],
  ['https://learnsmc.xyz/tools/backtest/silver-bullet/', 'https://learnsmc.xyz/tools/backtest/'],
  ['https://learnsmc.xyz/ur/tools/backtest/silver-bullet/', 'https://learnsmc.xyz/ur/tools/backtest/'],
  ['https://learnsmc.xyz/tools/concepts/', 'https://learnsmc.xyz/tools/glossary/'],
  ['https://learnsmc.xyz/tools/glossary/foundations/', 'https://learnsmc.xyz/tools/glossary/'],
  ['https://learnsmc.xyz/masood/playlists/beginners/', 'https://learnsmc.xyz/masood/'],
  ['https://learnsmc.xyz/tools/compare/bsl-vs-ssl/', 'https://learnsmc.xyz/learn/buyside-sellside-liquidity/'],
  ['https://learnsmc.xyz/masood', 'https://learnsmc.xyz/masood/'],
  ['https://learnsmc.xyz/ur', 'https://learnsmc.xyz/ur/'],
  ['https://www.learnsmc.xyz/masood/', 'https://learnsmc.xyz/masood/'],
  ['https://learnsmc.xyz/?chapter=13', 'https://learnsmc.xyz/learn/fair-value-gaps-fvg-and-consequent-encroachment/'],
  ['https://learnsmc.xyz/chapter-13/', 'https://learnsmc.xyz/learn/fair-value-gaps-fvg-and-consequent-encroachment/'],
  ...[
    ['what-actually-moves-price', 'core-2016-2017'],
    ['time-and-session-liquidity-the-global-clock', '2022'],
    ['fair-value-gaps-fvg-and-consequent-encroachment', '2022'],
    ['order-blocks-ob-and-mitigation', '2022'],
  ].flatMap(([slug, track]) => ['', '/ur'].map(locale => [
    `https://learnsmc.xyz${locale}/learn/${slug}/?mentorship=${track}`,
    `https://learnsmc.xyz${locale}${mentorshipLessonPath(slug, track)}`,
  ])),
]) {
  const response = await worker.fetch(new Request(input), env);
  assert.equal(response.status, 301); assert.equal(response.headers.get('Location'), destination);
}
assert.equal(calls, 0, 'Redirects should not request an asset');

const canonicalLabRoots = ['/tools/chartlab/', '/tools/delivery-suite/', '/tools/backtest/'] as const;
for (const locale of ['', '/ur'] as const) {
  for (const root of canonicalLabRoots) {
    const canonicalUrl = `https://learnsmc.xyz${locale}${root}`;
    const canonicalRes = await worker.fetch(new Request(canonicalUrl), env);
    assert.equal(canonicalRes.status, 200, `Canonical lab URL must return 200 without self-redirect: ${canonicalUrl}`);

    const noSlashUrl = `https://learnsmc.xyz${locale}${root.slice(0, -1)}`;
    const noSlashRes = await worker.fetch(new Request(noSlashUrl), env);
    assert.equal(noSlashRes.status, 301, `Non-trailing-slash lab URL must 301: ${noSlashUrl}`);
    assert.equal(noSlashRes.headers.get('Location'), canonicalUrl);
    const resolvedRes = await worker.fetch(new Request(noSlashRes.headers.get('Location')!), env);
    assert.equal(resolvedRes.status, 200, `Canonical target of ${noSlashUrl} must return 200`);
  }
}

for (const retiredSubPath of [
  '/tools/chartlab/nq-silver-bullet-short/',
  '/ur/tools/chartlab/nq-silver-bullet-short/',
  '/tools/delivery-suite/ote-calculator/',
  '/ur/tools/delivery-suite/ote-calculator/',
  '/tools/backtest/silver-bullet/',
  '/ur/tools/backtest/silver-bullet/',
  '/tools/simulator/',
  '/tools/simulator',
  '/tools/simulator/ict-2022-model/',
  '/ur/tools/simulator/',
  '/ur/tools/simulator/ict-2022-model/',
  '/tools/delivery-suite/learning-path/',
  '/ur/tools/delivery-suite/learning-path/',
]) {
  const res = await worker.fetch(new Request(`https://learnsmc.xyz${retiredSubPath}`), env);
  assert.equal(res.status, 301, `Retired sub-path must 301: ${retiredSubPath}`);
  const target = res.headers.get('Location');
  assert.ok(target, `Retired sub-path must set Location: ${retiredSubPath}`);
  const targetRes = await worker.fetch(new Request(target), env);
  assert.equal(targetRes.status, 200, `Redirect target for ${retiredSubPath} must return 200`);
}
for (const path of ['/missing/', '/?chapter=not-a-lesson', '/chapter/not-a-lesson/']) {
  const response = await worker.fetch(new Request(`https://learnsmc.xyz${path}`), env);
  assert.equal(response.status, 404); assert.equal(response.headers.get('X-Robots-Tag'), 'noindex');
}
for (const path of ['/adsense/', '/ur/adsense/', '/masood/lectures/masood-beg-1/', '/masood/animations/', '/masood/bias-calculator/', '/masood/golden-rules/', '/tools/compare/idm-vs-turtle-soup/']) {
  const response = await worker.fetch(new Request(`https://learnsmc.xyz${path}`), env);
  assert.equal(response.status, 410, `${path} must return 410 Gone`);
  assert.equal(response.headers.get('X-Robots-Tag'), 'noindex');
}
const asset = await worker.fetch(new Request('https://learnsmc.xyz/assets/CaseSensitive.webp'), env);
assert.equal(await asset.text(), '/assets/CaseSensitive.webp');
const preview = await worker.fetch(new Request('http://localhost:8788/masood/'), env);
assert.equal(preview.status, 200, 'Local and preview hosts should stay on the preview');
assert.equal(selectedMentorship({hash:'#mentorship=2022',search:''}), '2022');
assert.equal(selectedMentorship({hash:'#mentorship=2022',search:'?mentorship=2025'}), '2022', 'Fragment takes precedence');
assert.equal(selectedMentorship({hash:'',search:'?mentorship=2022'}), '2022', 'Legacy local-preview links still work');
assert.equal(selectedMentorship({hash:'#section-1',search:''}), null);
for (const suffix of ['', '?mentorship=unknown-track']) {
  const page = await worker.fetch(new Request(`https://learnsmc.xyz/learn/fair-value-gaps-fvg-and-consequent-encroachment/${suffix}`), env);
  assert.equal(page.status, 200, 'Canonical and unrecognized preferences must not loop or redirect elsewhere');
}
console.log('Routing checks passed: canonical host, HTTPS, legacy query/path redirects, missing routes and asset casing.');

for(const [old,target] of Object.entries(curriculumRedirects))for(const prefix of ['','/ur'])for(const source of [old,old.slice(0,-1)]){const response=await worker.fetch(new Request('https://learnsmc.xyz'+prefix+source),env);assert.equal(response.status,301);assert.equal(response.headers.get('Location'),'https://learnsmc.xyz'+prefix+target);}
console.log('Curriculum migrations: all 68 EN/UR slash and no-slash sources resolve directly to the approved destination.');

const oldFirstHour=Object.entries(curriculumRedirects).find(([p,d])=>d.endsWith('#merged-65'))![0];const migratedTrack=await worker.fetch(new Request('https://learnsmc.xyz'+oldFirstHour+'?mentorship=2026'),env);
assert.equal(migratedTrack.status,301);{const target=new URL(migratedTrack.headers.get('Location')!);assert.ok(!target.searchParams.has('mentorship'),'Migrated mentorship must not cause another redirect');}
