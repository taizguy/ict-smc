import {curriculumRedirects} from '../src/utils/curriculumMigration';
import assert from 'node:assert/strict';
import worker from '../src/worker';
import { mentorshipLessonPath, selectedMentorship } from '../src/data/mentorshipTracks';
import { retiredGraphPaths } from '../src/utils/knowledgeGraphRoutes';

let calls = 0;
const env = { ASSETS: { fetch: async (request: Request) => {
  calls++;
  const p = new URL(request.url).pathname;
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
  ['https://learnsmc.xyz/masood/lectures/', 'https://learnsmc.xyz/masood/'],
  ['https://learnsmc.xyz/masood/rules/', 'https://learnsmc.xyz/masood/golden-rules/'],
  ['https://learnsmc.xyz/masood/bias_calc/', 'https://learnsmc.xyz/masood/bias-calculator/'],
  ['https://learnsmc.xyz/masood', 'https://learnsmc.xyz/masood/'],
  ['https://learnsmc.xyz/ur', 'https://learnsmc.xyz/ur/'],
  ['https://www.learnsmc.xyz/masood/', 'https://learnsmc.xyz/masood/'],
  ['https://learnsmc.xyz/Masood//Lectures/masood-beg-1/', 'https://learnsmc.xyz/masood/lectures/masood-beg-1/'],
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
for (const path of ['/missing/', '/?chapter=not-a-lesson', '/chapter/not-a-lesson/']) {
  const response = await worker.fetch(new Request(`https://learnsmc.xyz${path}`), env);
  assert.equal(response.status, 404); assert.equal(response.headers.get('X-Robots-Tag'), 'noindex');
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
