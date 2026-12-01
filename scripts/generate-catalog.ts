import { articles, articleCoverAlt, articleImageKey, readingMinutes } from '../src/data/articles';
import fs from 'node:fs';
import path from 'node:path';
import { activeCurriculumChapters, textbookChapters } from '../src/data/chaptersData';
import { masoodPlaylistsData } from '../src/data/masoodData';
import { ictConcepts } from '../src/data/conceptsData';
import { masterclassCollection } from '../src/data/masterclassData';
import { getConceptBySlugOrId, getGlossaryConceptPath } from '../src/utils/glossaryRoutes';
import { getMasterclassSlug, getMasterclassUrl } from '../src/utils/workbenchToolRoutes';

const data = {
  articleCatalog: articles.map(({ slug, title, description, topic }) => ({ slug, title, description, topic })),
  chapterCatalog: activeCurriculumChapters.map(({ id, slug, title, part, status }) => ({ id, slug, title, part, status })),
  chapterDirectory: activeCurriculumChapters.map(({ id, slug, title, part, status, summary, keyTerms }) => ({
    id,
    slug,
    title,
    part,
    status,
    summary,
    keyTerms: keyTerms.map(k => k.term),
  })),
  allChapterMeta: textbookChapters.map(({ id, slug, title, part, status, summary }) => ({
    id,
    slug,
    title,
    part,
    status,
    summary: summary[0] ? [summary[0]] : [],
  })),
  lectureCatalog: masoodPlaylistsData.flatMap(p => p.lectures.map(({ id, title, lectureNumber, playlistType }) => ({ id, title, lectureNumber, playlistType }))),
  playlistCatalog: masoodPlaylistsData.map(({ id, title }) => ({ id, title })),
};
const output = '// Generated from lesson data by scripts/generate-catalog.ts.\n' +
  Object.entries(data).map(([name, value]) => `export const ${name} = ${JSON.stringify(value, null, 2)};`).join('\n');
fs.writeFileSync(new URL('../src/data/catalog.generated.ts', import.meta.url), output + '\n');

// Lightweight index modules to avoid pulling full heavy datasets into unrelated routes.
const conceptIndex = ictConcepts.map(({ id, name, category, shortDefinition, diagramType }) => {
  const mapping = getConceptBySlugOrId(id);
  const pathUrl = getGlossaryConceptPath(mapping?.slug || id, mapping?.categorySlug || category);
  return { id, name, category, shortDefinition, diagramType, path: pathUrl };
});
fs.writeFileSync(
  new URL('../src/data/conceptIndex.generated.ts', import.meta.url),
  `// Generated from conceptsData.ts by scripts/generate-catalog.ts.\nimport type { ICTConcept } from '../types';\nexport interface ConceptIndexEntry { id: string; name: string; category: ICTConcept['category']; shortDefinition: string; diagramType: ICTConcept['diagramType']; path: string; }\nexport const conceptIndex: ConceptIndexEntry[] = ${JSON.stringify(conceptIndex, null, 2)};\n`,
);

const masterclassIndex = masterclassCollection.map(item => ({
  id: item.id,
  title: item.title,
  category: item.category,
  slug: getMasterclassSlug(item),
  url: getMasterclassUrl(item),
}));
fs.writeFileSync(
  new URL('../src/data/masterclassIndex.generated.ts', import.meta.url),
  `// Generated from masterclassData.ts by scripts/generate-catalog.ts.\nexport interface MasterclassIndexEntry { id: string; title: string; category: string; slug: string; url: string; }\nexport const masterclassIndex: MasterclassIndexEntry[] = ${JSON.stringify(masterclassIndex, null, 2)};\n`,
);

const chapterTitleIndex = activeCurriculumChapters.map(({ id, slug, title }) => ({ id, slug, title }));
fs.writeFileSync(
  new URL('../src/data/chapterTitleIndex.generated.ts', import.meta.url),
  `// Generated minimal chapter title index by scripts/generate-catalog.ts.\nexport const chapterTitleIndex = ${JSON.stringify(chapterTitleIndex)};\n`,
);

const routeCatalog = {
  chapterRoutes: activeCurriculumChapters.map(({ id, slug, status }) => ({ id, slug, status })),
  articleSlugs: articles.map(a => a.slug),
  lectureRoutes: masoodPlaylistsData.flatMap(p => p.lectures.map(({ id, lectureNumber }) => ({ id, lectureNumber }))),
  playlistCatalog: masoodPlaylistsData.map(({ id, title, badge }) => ({ id, title, badge })),
  masoodLectureCount: masoodPlaylistsData.reduce((sum, p) => sum + p.lectures.length, 0),
  masoodPlaylistCount: masoodPlaylistsData.length,
  syndicateLectureCount: masoodPlaylistsData.find(p => p.id === 'syndicate')?.lectures.length ?? 0,
};
fs.writeFileSync(
  new URL('../src/data/routeCatalog.generated.ts', import.meta.url),
  `// Generated minimal route catalog by scripts/generate-catalog.ts.\n` +
    Object.entries(routeCatalog).map(([name, value]) => `export const ${name} = ${JSON.stringify(value)};`).join('\n') +
    '\n',
);

const articleIndex = articles.map(a => ({
  slug: a.slug,
  title: a.title,
  seoTitle: a.seoTitle,
  description: a.description,
  topic: a.topic,
  sketch: a.sketch,
  ...(a.visualSeries ? { visualSeries: a.visualSeries } : {}),
  ...(a.historyOrder ? { historyOrder: a.historyOrder } : {}),
  ...(a.historyEra ? { historyEra: a.historyEra } : {}),
  date: a.date,
  ...(a.updated ? { updated: a.updated } : {}),
  readingMinutes: readingMinutes(a),
  imageKey: articleImageKey(a),
  coverAlt: articleCoverAlt(a),
}));
fs.writeFileSync(
  new URL('../src/data/articleIndex.generated.ts', import.meta.url),
  `// Generated article index by scripts/generate-catalog.ts.\nimport type { ArticleTopic, SketchKind, VisualSeries } from './articles';\nexport interface ArticleIndexEntry { slug: string; title: string; seoTitle: string; description: string; topic: ArticleTopic; sketch: SketchKind; visualSeries?: VisualSeries; historyOrder?: number; historyEra?: string; date: string; updated?: string; readingMinutes: number; imageKey: string; coverAlt: string; }\nexport const articleIndex: ArticleIndexEntry[] = ${JSON.stringify(articleIndex, null, 2)};\n`,
);

const articlesBySlugDir = new URL('../src/data/articles-by-slug/', import.meta.url);
fs.mkdirSync(articlesBySlugDir, { recursive: true });
for (const existing of fs.readdirSync(articlesBySlugDir)) {
  if (existing.endsWith('.json')) fs.unlinkSync(new URL(existing, articlesBySlugDir));
}
for (const article of articles) {
  fs.writeFileSync(new URL(`${article.slug}.json`, articlesBySlugDir), JSON.stringify(article) + '\n');
}

console.log(`Catalog: ${data.chapterCatalog.length} chapters, ${data.lectureCatalog.length} lectures, ${data.playlistCatalog.length} series, ${conceptIndex.length} concepts, ${masterclassIndex.length} masterclasses, ${articles.length} articles`);
