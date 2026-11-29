import assert from 'node:assert/strict';
import {
  sickSisterChapter,
  sickSisterDocument,
  sickSisterInterpretation,
  sickSisterQuizzes,
  sickSisterSources,
} from '../src/data/chapters/sickSisterLesson';
import { sickSisterTranslations } from '../src/data/chapters/sickSisterTranslations';
import {
  classifyRangeSweep,
  computeSickSisterRisk,
  getSickSisterSceneCandles,
} from '../src/utils/sickSisterMath';

// 1. Structural assertions
assert.equal(sickSisterChapter.id, 57);
assert.equal(sickSisterChapter.position, 71);
assert.equal(sickSisterDocument.sections.length, 18, 'Expected 18 sections');
assert.equal(sickSisterQuizzes.length, 6, 'Expected 6 quiz questions');
assert.ok(sickSisterSources.length >= 5, 'Expected >= 5 verified sources');

const allFaqs = sickSisterDocument.sections.flatMap((s) => s.faqs || []);
assert.equal(allFaqs.length, 12, 'Expected 12 FAQs');

const visualIds = sickSisterDocument.sections.flatMap((s) => [
  ...(s.visualId ? [s.visualId] : []),
  ...(s.secondaryVisualId ? [s.secondaryVisualId] : []),
]);
assert.equal(visualIds.length, 19, 'Expected 19 distinct figure slots');
assert.equal(new Set(visualIds).size, 19, 'All 19 figure IDs must be unique');

// 2. Math accuracy assertions
const risk = computeSickSisterRisk({
  accountSize: 10000,
  riskPct: 1,
  entry: 102.0,
  stop: 98.5,
  target: 109.0,
  slippagePoints: 0.5,
  pointValue: 2,
});
assert.equal(risk.grossRiskPts, 3.5);
assert.equal(risk.grossRewardPts, 7.0);
assert.equal(risk.grossR, 2.0);
assert.equal(risk.breakEvenGrossPct, 33.33);
assert.equal(risk.netRiskPts, 4.0);
assert.equal(risk.netRewardPts, 6.5);
assert.equal(risk.netR, 1.63);
assert.equal(risk.contracts, 12);

assert.equal(classifyRangeSweep(110, 100, 112.5, 97.5), 'double-purge');
assert.equal(classifyRangeSweep(110, 100, 112.5, 101.0), 'single-bsl');
assert.equal(classifyRangeSweep(110, 100, 109.0, 97.5), 'single-ssl');
assert.equal(classifyRangeSweep(110, 100, 109.0, 101.0), 'inside-range');

for (const branch of ['catch-up-long', 'double-purge', 'decoupling-failure'] as const) {
  assert.equal(getSickSisterSceneCandles(branch).length, 10, `Expected 10 candles in ${branch}`);
}

// 3. Urdu translation completeness check for document, quizzes, sources, interpretation
const requiredKeys: string[] = [
  sickSisterChapter.title,
  sickSisterChapter.seoTitle,
  sickSisterChapter.description,
  sickSisterDocument.quickAnswer,
  sickSisterDocument.tocLabel,
  sickSisterInterpretation,
];

for (const sec of sickSisterDocument.sections) {
  requiredKeys.push(`Section ${sec.number}`, sec.title);
  if (sec.extract) {
    requiredKeys.push(sec.extract.name, sec.extract.text);
    if (sec.extract.formula) requiredKeys.push(sec.extract.formula);
  }
  requiredKeys.push(...sec.paragraphs);
  for (const pt of sec.numberedPoints || []) {
    requiredKeys.push(pt.replace(/^\d+\.\s*/, ''));
  }
  for (const b of sec.bullets || []) {
    requiredKeys.push(b.replace(/^-\s*/, ''));
  }
  if (sec.callout) requiredKeys.push(sec.callout.label, sec.callout.text);
  if (sec.table) {
    requiredKeys.push(sec.table.caption, ...sec.table.headers, ...sec.table.rows.flat());
  }
  for (const ch of sec.checklist || []) requiredKeys.push(ch.label, ch.detail);
  for (const g of sec.glossaryTerms || []) requiredKeys.push(g.term, g.definition);
  for (const bg of sec.baselineSections || []) {
    requiredKeys.push(bg.code, bg.heading, ...bg.paragraphs);
  }
  for (const faq of sec.faqs || []) requiredKeys.push(faq.q, faq.a);
}

for (const q of sickSisterQuizzes) {
  requiredKeys.push(q.question, ...q.options, q.explanation);
  if (q.context) requiredKeys.push(q.context);
}

for (const src of sickSisterSources) {
  requiredKeys.push(src.title, src.scope);
}

const missing = requiredKeys.filter((k) => !sickSisterTranslations[k]);
if (missing.length > 0) {
  console.error('Missing Urdu translation keys:', missing.slice(0, 20));
  throw new Error(`${missing.length} missing Urdu translation keys for Chapter 71`);
}

console.log(
  `Chapter 71 (ID 57) Sick Sister verified: 18 sections, 19 visuals, 12 FAQs, 6 quizzes, math checks passed, ${requiredKeys.length} document keys translated.`,
);
