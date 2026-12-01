import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { articles } from '../src/data/articles';
import { conceptComparisons } from '../src/data/comparisonsData';
import { ictConcepts } from '../src/data/conceptsData';
import { masoodPlaylistsData } from '../src/data/masoodData';
import { CONCEPT_SLUG_MAP, DEEP_SUB_CONCEPTS, getCategoryBySlugOrId } from '../src/utils/glossaryRoutes';
import { lessonParagraphs } from '../src/utils/lessonText';

const normalize = (text: string) =>
  text
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&rarr;/g, '→')
    .replace(/&larr;/g, '←')
    .replace(/\s+/g, ' ')
    .trim();

function splitSectionCatalog(
  output: string,
  baseName: string,
  subDir: string,
  collectBuckets: (addOwner: (text: string, bucket: string) => void) => string[],
) {
  const fullPath = path.join(output, `${baseName}.json`);
  const catalog = JSON.parse(fs.readFileSync(fullPath, 'utf8')) as Record<string, string>;
  const catalogByLower = new Map<string, string[]>();
  for (const key of Object.keys(catalog)) {
    const lower = key.toLowerCase();
    if (!catalogByLower.has(lower)) catalogByLower.set(lower, []);
    catalogByLower.get(lower)!.push(key);
  }

  const owners = new Map<string, Set<string>>();
  const addOwnerKey = (key: string, bucket: string) => {
    if (!owners.has(key)) owners.set(key, new Set());
    owners.get(key)!.add(bucket);
  };
  const addOwner = (text: string, bucket: string) => {
    for (const source of [
      text,
      ...lessonParagraphs(text),
      text.replace(/^\d+\.\s+/, ''),
      text.replace(/^Part\s+[IVXLCDM]+\s*-\s*/, ''),
      text.replace(/^(?:Chapter|LEC)\s*\d+\s*:\s*/i, ''),
    ]) {
      const key = normalize(source);
      if (Object.hasOwn(catalog, key)) addOwnerKey(key, bucket);
      else if (key.length <= 30) {
        const matches = catalogByLower.get(key.toLowerCase());
        if (matches) matches.forEach(m => addOwnerKey(m, bucket));
      }
    }
  };

  const buckets = [...new Set(collectBuckets(addOwner))];
  const commonEntries: [string, string][] = [];
  const perBucket = new Map<string, [string, string][]>(buckets.map(b => [b, []]));

  for (const [key, value] of Object.entries(catalog)) {
    const bucketSet = owners.get(key);
    if (!bucketSet || bucketSet.size !== 1 || /\{\w+\}/.test(key)) {
      commonEntries.push([key, value]);
    } else {
      const [onlyBucket] = bucketSet;
      if (!perBucket.has(onlyBucket)) perBucket.set(onlyBucket, []);
      perBucket.get(onlyBucket)!.push([key, value]);
    }
  }

  const common = Object.fromEntries(commonEntries);
  const folder = path.join(output, subDir);
  fs.rmSync(folder, { recursive: true, force: true });
  fs.mkdirSync(folder, { recursive: true });

  const bucketObjects: Record<string, string>[] = [];
  for (const [bucket, entries] of perBucket.entries()) {
    const obj = Object.fromEntries(entries);
    bucketObjects.push(obj);
    fs.writeFileSync(path.join(folder, `${bucket}.json`), JSON.stringify(obj) + '\n');
  }

  const restored = Object.assign({}, common, ...bucketObjects);
  assert.deepEqual(restored, catalog, `Split Urdu parity failed for ${baseName}.json`);
  fs.writeFileSync(fullPath, JSON.stringify(common) + '\n');

  const commonKB = Math.round(Buffer.byteLength(JSON.stringify(common)) / 1024);
  const maxBucketKB = Math.round(
    Math.max(0, ...bucketObjects.map(o => Buffer.byteLength(JSON.stringify(o)))) / 1024,
  );
  console.log(
    `Urdu ${baseName} split: common ${commonKB} KB; ${bucketObjects.length} chunks in ${subDir}/ (max ${maxBucketKB} KB)`,
  );
}

export function splitUrduSections(output: string) {
  const visitValues = (value: unknown, bucket: string, addOwner: (text: string, bucket: string) => void) => {
    if (typeof value === 'string') addOwner(value, bucket);
    else if (Array.isArray(value)) value.forEach(v => visitValues(v, bucket, addOwner));
    else if (value && typeof value === 'object') Object.values(value).forEach(v => visitValues(v, bucket, addOwner));
  };

  // 1. Split articles.json by article slug (keeping title, description, topic in common for /articles/ index)
  splitSectionCatalog(output, 'articles', 'articles', addOwner =>
    articles.map(article => {
      visitValues(
        {
          seoTitle: article.seoTitle,
          historyEra: article.historyEra,
          intro: article.intro,
          sections: article.sections,
          sources: article.sources,
          links: article.links,
        },
        article.slug,
        addOwner,
      );
      return article.slug;
    }),
  );

  // 2. Split masood.json by lecture id (keeping playlist metadata & lecture titles/summaries in common)
  splitSectionCatalog(output, 'masood', 'masood', addOwner => {
    const ids: string[] = [];
    for (const playlist of masoodPlaylistsData) {
      for (const lec of playlist.lectures) {
        ids.push(lec.id);
        visitValues(
          {
            keyTakeaways: lec.keyTakeaways,
            coreRules: lec.coreRules,
            tradingChecklist: lec.tradingChecklist,
            commonMistakes: lec.commonMistakes,
            practicalExercise: lec.practicalExercise,
            bilingualNotes: lec.bilingualNotes,
            practitionerNote: lec.practitionerNote,
          },
          lec.id,
          addOwner,
        );
      }
    }
    return ids;
  });

  // 3. Split tools-glossary.json by category slug + compare (keeping category headers & concept names in common)
  splitSectionCatalog(output, 'tools-glossary', 'glossary', addOwner => {
    const buckets = new Set<string>(['compare']);
    for (const concept of ictConcepts) {
      const catSlug =
        CONCEPT_SLUG_MAP[concept.id]?.categorySlug ||
        getCategoryBySlugOrId(concept.category)?.slug ||
        concept.category.replace(/_/g, '-');
      buckets.add(catSlug);
      const { name: _name, category: _cat, ...detailFields } = concept;
      visitValues(detailFields, catSlug, addOwner);
    }
    for (const sub of DEEP_SUB_CONCEPTS) {
      buckets.add(sub.categorySlug);
      visitValues(sub, sub.categorySlug, addOwner);
    }
    for (const cmp of conceptComparisons) {
      visitValues(cmp, 'compare', addOwner);
    }
    return [...buckets];
  });
}
