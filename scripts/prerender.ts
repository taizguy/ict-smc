import './register-ssr-chapters';
import './register-ssr-tools';
import {curriculumHref, mergedChapterIds} from '../src/utils/curriculumMigration';
import {hasDeliveryEdition, hasMentorship2025Edition, hasMentorship2026Edition} from '../src/utils/deliveryEdition';
import {splitCurriculumSitemap} from './curriculum-sitemaps';
import {curriculumRedirects,curriculumTarget,phase1Entries} from '../src/data/curriculumPhase1';
import {masterclassCollectionPage} from '../src/data/masterclassCategoryPages';
import { renderAuditedReading } from './audited-reading-document';
import {masterclassJournalForPath} from '../src/utils/masterclassJournalRoutes';
import { REBUILT_CONTENT_CHAPTER_IDS } from '../src/components/chapterContentRegistry';
import { auditedReadingRoute } from '../src/utils/auditedReadingRoutes';
import { generateSocialCards } from './social-cards';
import { retiredGraphAliases } from '../src/utils/knowledgeGraphRoutes';
import {CurriculumView} from '../src/components/CurriculumView';
import {ChapterRoom} from '../src/components/ChapterRoom';
import {Header, type MainTabType} from '../src/components/Header';
import { SiteFooter } from '../src/components/SiteFooter';
import {isDocumentLesson} from '../src/utils/documentLessons';
import { FvgIllustration } from '../src/components/FvgLessonDiagram';
import { fvgScenes } from '../src/data/fvgLesson';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { articlePages } from './article-pages';
import { applySitemapDates } from './sitemap-dates';
import { minifyInlineDocuments } from './minify-inline';
import { URDU_PUBLISHED } from '../src/i18n/release';
import { generateUrduPages } from './urdu-pages';
import { orderRedirectRules } from './redirect-rules';
import { lessonParagraphs } from '../src/utils/lessonText';
import { articles as writtenArticles, articleImageKey } from '../src/data/articles';
import 'dotenv/config';
import { prepareRoutes, enrichRoute, renderContextualText, canonicalAliases } from './seo-content';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { textbookChapters,activeCurriculumChapters } from '../src/data/chaptersData.ts';
import { masoodPlaylistsData } from '../src/data/masoodData.ts';
import { ictConcepts } from '../src/data/conceptsData.ts';
import {
  GLOSSARY_CATEGORIES,
  CONCEPT_SLUG_MAP,
  GLOSSARY_SUBCONCEPT_REDIRECTS
} from '../src/utils/glossaryRoutes.ts';
import {
  BASE_URL,
  normalizeCanonicalUrl,
  getLessonCanonicalUrl,
  getLessonPath
} from '../src/utils/url.ts';
import { masterclassCollection } from '../src/data/masterclassData.ts';
import { chartScenarios } from '../src/data/chartScenarios.ts';
import { conceptComparisons } from '../src/data/comparisonsData.ts';
import { quizzes } from '../src/data/quizzesData.ts';
import {
  MASTERCLASS_CATEGORIES,
  getMasterclassSlug,
  getMasterclassCategorySlug,
  getMasterclassUrl,
  CHART_SCENARIOS_META,
  getChartScenarioSlug,
  SIMULATOR_MODELS,
  BACKTEST_STRATEGIES,
  JOURNAL_SECTIONS,
  getComparisonSlug,
  MASTERY_EXAMS,
  DELIVERY_SUITE_MODULES
} from '../src/utils/workbenchToolRoutes.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');
const distDir = path.resolve(projectRoot, process.env.PRERENDER_OUT_DIR || 'dist');
const templatePath = path.resolve(distDir, 'index.html');
const publishedChapterCount = activeCurriculumChapters.filter(c => c.status === 'published').length;
const masoodLectureCount = masoodPlaylistsData.reduce((sum, p) => sum + p.lectures.length, 0);
const masoodPlaylistCount = masoodPlaylistsData.length;

// These files share the exact geometry used in the lesson's interactive scenes.
const fvgImageDir = path.join(distDir, 'images/lessons');
fs.mkdirSync(fvgImageDir, { recursive: true });
for (const scene of fvgScenes) fs.writeFileSync(path.join(fvgImageDir, `fvg-${scene.id}.svg`), renderToStaticMarkup(createElement(FvgIllustration, { scene })));

if (!fs.existsSync(templatePath)) {
  console.error('Error: dist/index.html does not exist. Run "vite build" first.');
  process.exit(1);
}

// Re-running prerender must not nest old page content or retain old JSON-LD.
const templateHtml = fs.readFileSync(templatePath, 'utf-8')
  .replace(/<div id="root">[\s\S]*<\/div>\s*<\/body>/, '<div id="root"></div>\n</body>')
  .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g, '')
  .replace(/<meta name="(?:learnsmc-prerendered|learnsmc-heading|learnsmc-status|google-site-verification)"[^>]*>/g, '');

interface RouteCssChunk { file: string; entry: boolean; imports: string[]; css: string[]; modules: string[]; }
interface BundleChunkInfo { file: string; entry: boolean; imports: string[]; modules: { id: string }[]; }
const routeCssPath = path.resolve(projectRoot, 'outputs/practice-performance/latest/route-css.json');
const routeCssChunks: RouteCssChunk[] = fs.existsSync(routeCssPath) ? JSON.parse(fs.readFileSync(routeCssPath, 'utf-8')) : [];
const routeCssByFile = new Map(routeCssChunks.map(c => [c.file, c]));
const bundleJsonPath = path.resolve(projectRoot, 'outputs/practice-performance/latest/bundle.json');
const bundleChunks: BundleChunkInfo[] = fs.existsSync(bundleJsonPath) ? JSON.parse(fs.readFileSync(bundleJsonPath, 'utf-8')) : [];
const bundleByFile = new Map(bundleChunks.map(c => [c.file, c]));
const REBUILT_CONTENT_FILE_BY_ID: Record<number, string> = (() => {
  const src = fs.readFileSync(path.resolve(projectRoot, 'src/components/chapterContentRegistry.ts'), 'utf-8');
  const switchBody = src.slice(src.indexOf('switch (chapterId)'));
  const map: Record<number, string> = {};
  let pendingIds: number[] = [];
  for (const token of switchBody.matchAll(/case\s+(\d+)\s*:|import\(\s*['"]\.\/([A-Za-z0-9_]+)['"]\s*\)/g)) {
    if (token[1]) {
      pendingIds.push(Number(token[1]));
    } else if (token[2] && pendingIds.length) {
      const file = `${token[2]}.tsx`;
      for (const id of pendingIds) map[id] = file;
      pendingIds = [];
    }
  }
  for (const id of REBUILT_CONTENT_CHAPTER_IDS) {
    if (!map[id]) throw new Error(`Missing component mapping for rebuilt chapter ${id} in chapterContentRegistry.ts`);
  }
  return map;
})();
function collectRouteCss(routePath: string, chapterId?: number): string[] {
  const markers: string[] = [];
  if (routePath === '/') markers.push('src/components/WelcomeScreen.tsx', 'src/components/LearningFirstHome.tsx');
  else if (routePath.startsWith('/articles/')) markers.push('src/components/articles/ArticlesView.tsx');
  else if (routePath.startsWith('/masood/')) markers.push('src/components/masood/MasoodAcademyView.tsx');
  else if (routePath.startsWith('/resources/ict-smc-cheat-sheet')) markers.push('src/components/CheatSheetPage.tsx');
  else if (routePath.startsWith('/curriculum/')) {
    markers.push('src/components/CurriculumView.tsx', 'src/components/ReadingRoomLayout.tsx');
    if (routePath.startsWith('/curriculum/mentorships')) markers.push('src/components/MentorshipsView.tsx');
  } else if (chapterId) {
    markers.push('src/components/ChapterRoom.tsx', 'src/components/ReadingRoomLayout.tsx');
    const contentFile = REBUILT_CONTENT_FILE_BY_ID[chapterId];
    if (contentFile) markers.push(`src/components/${contentFile}`);
    const absorbedIds = Object.entries(mergedChapterIds)
      .filter(([, host]) => host === chapterId)
      .map(([id]) => Number(id));
    if (hasDeliveryEdition(chapterId) || absorbedIds.some(hasDeliveryEdition)) {
      markers.push('src/components/DeliveryLessonSupport.tsx', 'src/components/DeliveryLessonFigure.tsx');
    }
    if (hasMentorship2025Edition(chapterId)) markers.push('src/components/Mentorship2025Replay.tsx');
    if (hasMentorship2026Edition(chapterId)) markers.push('src/components/Mentorship2026Diagram.tsx');
    if (chapterId === 49) markers.push('src/components/Mentorship2026AlchemyContext.tsx');
    if ([13, 15, 18].includes(chapterId)) markers.push('src/components/TopicLearningGuide.tsx');
    if (!contentFile || chapterId === 41 || absorbedIds.some(id => !hasDeliveryEdition(id))) {
      markers.push('src/components/ChapterDiagram.tsx', 'src/components/ChapterStory.tsx');
    }
  } else if (routePath === '/tools/chartlab/') markers.push('src/components/market/ChartLabHubPage.tsx');
  else if (routePath.startsWith('/tools/chartlab/')) markers.push('src/components/TradingToolsWorkbench.tsx', 'src/components/ChartLab.tsx');
  else if (routePath.startsWith('/tools/glossary/')) {
    const isGlossaryHub = routePath.split('/').filter(Boolean).length <= 3;
    markers.push('src/components/TradingToolsWorkbench.tsx', isGlossaryHub ? 'src/components/GlossaryHubView.tsx' : 'src/components/GlossaryReference.tsx');
  }
  else if (routePath.startsWith('/tools/concepts/')) markers.push('src/components/TradingToolsWorkbench.tsx', 'src/components/ConceptExplorer.tsx');
  else if (routePath.startsWith('/tools/masterclass/')) markers.push('src/components/TradingToolsWorkbench.tsx', 'src/components/MasterclassHub.tsx', 'src/components/MasterclassWorkbench.tsx', 'src/components/MasterclassJournal.tsx');
  else if (routePath.startsWith('/tools/delivery-suite/') || routePath.startsWith('/tools/simulator/') || routePath.startsWith('/tools/backtest/')) {
    markers.push('src/components/practice/PracticeLoopPage.tsx', 'src/components/TradingToolsWorkbench.tsx', 'src/components/TradeSimulator.tsx', 'src/components/BacktestLab.tsx', 'src/components/InstitutionalToolsSuite.tsx');
  } else if (routePath.startsWith('/tools/journal/')) {
    markers.push('src/components/TradingToolsWorkbench.tsx', 'src/components/TradingJournal.tsx');
  } else if (routePath.startsWith('/tools/profile/')) {
    markers.push('src/components/TradingToolsWorkbench.tsx', 'src/components/MasteryDashboard.tsx');
  } else if (routePath.startsWith('/tools/') || routePath.startsWith('/workbench/')) {
    markers.push('src/components/TradingToolsWorkbench.tsx', 'src/components/TradingToolsOverview.tsx');
  }
  if (!markers.length) return [];
  const cssFiles = new Set<string>();
  const visited = new Set<string>();
  const visitChunk = (chunk: RouteCssChunk | undefined) => {
    if (!chunk || visited.has(chunk.file)) return;
    visited.add(chunk.file);
    chunk.css.forEach(c => cssFiles.add(c));
    chunk.imports.forEach(imp => visitChunk(routeCssByFile.get(imp)));
  };
  for (const chunk of routeCssChunks) {
    if (chunk.modules.some(m => markers.some(marker => m.endsWith(marker) || m.includes(marker)))) {
      visitChunk(chunk);
    }
  }
  return [...cssFiles];
}

function collectRoutePreloads(routePath: string, chapterId?: number): string[] {
  const deferredKind = auditedReadingRoute(routePath);
  if (deferredKind && ['practice', 'chartlab', 'legacy-practice'].includes(deferredKind)) {
    return [];
  }
  const markers = ['src/startApp.tsx'];
  if (routePath === '/') {
    markers.push('src/components/WelcomeScreen.tsx', 'src/components/LearningFirstHome.tsx');
  } else if (routePath.startsWith('/articles/')) {
    markers.push('src/components/articles/ArticlesView.tsx');
    if (routePath !== '/articles/') {
      const slug = routePath.replace(/^\/articles\/|\/$/g, '');
      markers.push('src/components/articles/ArticleContent.tsx', `src/data/articles-by-slug/${slug}.json`);
    }
  } else if (routePath.startsWith('/masood/')) {
    markers.push('src/components/masood/MasoodAcademyView.tsx');
    if (routePath.startsWith('/masood/animations/')) {
      markers.push('src/components/masood/MasoodAnimatedExplainer.tsx');
    } else if (!routePath.startsWith('/masood/bias-calculator/') && !routePath.startsWith('/masood/golden-rules/') && !routePath.startsWith('/masood/rules/')) {
      markers.push('src/components/masood/MasoodLecturesPanel.tsx');
    }
  } else if (routePath.startsWith('/resources/ict-smc-cheat-sheet')) {
    markers.push('src/components/CheatSheetPage.tsx');
  } else if (routePath.startsWith('/curriculum/')) {
    markers.push('src/components/CurriculumView.tsx');
    if (routePath.startsWith('/curriculum/mentorships')) markers.push('src/components/MentorshipsView.tsx');
  } else if (chapterId) {
    markers.push('src/components/ChapterRoom.tsx');
    const contentFile = REBUILT_CONTENT_FILE_BY_ID[chapterId];
    if (contentFile) markers.push(`src/components/${contentFile}`);
  } else if (routePath.startsWith('/tools/compare/')) {
    markers.push('src/components/TradingToolsWorkbench.tsx', 'src/components/CompareView.tsx');
  } else if (routePath.startsWith('/tools/glossary/')) {
    const isGlossaryHub = routePath.split('/').filter(Boolean).length <= 3;
    markers.push(
      'src/components/TradingToolsWorkbench.tsx',
      isGlossaryHub ? 'src/components/GlossaryHubView.tsx' : 'src/components/GlossaryReference.tsx',
      'src/components/GlossaryCatalogue.tsx',
    );
  } else if (routePath.startsWith('/tools/concepts/')) {
    markers.push('src/components/TradingToolsWorkbench.tsx', 'src/components/ConceptExplorer.tsx');
  } else if (routePath.startsWith('/tools/masterclass/')) {
    markers.push('src/components/TradingToolsWorkbench.tsx', 'src/components/MasterclassHub.tsx', 'src/components/MasterclassWorkbench.tsx', 'src/components/MasterclassJournal.tsx');
  } else if (routePath.startsWith('/tools/') || routePath.startsWith('/workbench/')) {
    markers.push('src/components/TradingToolsWorkbench.tsx', 'src/components/TradingToolsOverview.tsx');
  }

  const preloadFiles = new Set<string>();
  for (const chunk of bundleChunks) {
    if (
      !chunk.entry &&
      fs.existsSync(path.join(distDir, chunk.file)) &&
      chunk.modules.some(mod => {
        const normalized = mod.id.replace(/\\/g, '/');
        return markers.some(marker => normalized.endsWith(marker) || normalized.includes(marker));
      })
    ) {
      preloadFiles.add(chunk.file);
    }
  }
  return [...preloadFiles];
}

export interface RouteMeta {
  url: string;
  outputPath: string;
  title: string;
  description: string;
  canonical: string;
  heading: string;
  subheading: string;
  badge: string;
  bodyHtml: string;
  schemaJson?: object;
  isNoindex?: boolean;
}

function escapeHtml(val: unknown): string {
  if (val === null || val === undefined) return '';
  if (Array.isArray(val)) {
    return val.map(item => escapeHtml(item)).join(' ');
  }
  const str = typeof val === 'string' ? val : String(val);
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function generatePrerenderedHtml(meta: RouteMeta): string {
  let html = templateHtml;

  html = html.replace('</head>', () => '<meta name="learnsmc-prerendered" content="true" /></head>');
  const verification = process.env.GOOGLE_SITE_VERIFICATION;
  if (verification) html = html.replace('</head>', () => `<meta name="google-site-verification" content="${escapeHtml(verification)}" /></head>`);
  if (masterclassJournalForPath(new URL(meta.canonical).pathname) || /\/(learn|masood\/lectures|articles\/[^/]+)\//.test(meta.canonical)) html = html.replace('property="og:type" content="website"', 'property="og:type" content="article"');
  html = html.replace('</head>', () => `<meta name="learnsmc-heading" content="${escapeHtml(meta.heading)}" /></head>`);
  if (meta.outputPath === '404.html') html = html.replace('</head>', () => '<meta name="learnsmc-status" content="404" /></head>');
  // Replace Title
  html = html.replace(/<title>[\s\S]*?<\/title>/, () => `<title>${escapeHtml(meta.title)}</title>`);

  // Replace Description
  html = html.replace(
    /<meta name="description" content="[\s\S]*?" \/>/,
    `<meta name="description" content="${escapeHtml(meta.description)}" />`
  );

  // Replace Canonical
  html = html.replace(
    /<link rel="canonical" href="[\s\S]*?" \/>/,
    `<link rel="canonical" href="${meta.canonical}" />`
  );

  // Replace OG & Twitter Meta Tags
  html = html.replace(
    /<meta property="og:title" content="[\s\S]*?" \/>/,
    `<meta property="og:title" content="${escapeHtml(meta.title)}" />`
  );
  html = html.replace(
    /<meta property="og:description" content="[\s\S]*?" \/>/,
    `<meta property="og:description" content="${escapeHtml(meta.description)}" />`
  );
  html = html.replace(
    /<meta property="og:url" content="[\s\S]*?" \/>/,
    `<meta property="og:url" content="${meta.canonical}" />`
  );
  html = html.replace(
    /<meta name="twitter:title" content="[\s\S]*?" \/>/,
    `<meta name="twitter:title" content="${escapeHtml(meta.title)}" />`
  );
  html = html.replace(
    /<meta name="twitter:description" content="[\s\S]*?" \/>/,
    `<meta name="twitter:description" content="${escapeHtml(meta.description)}" />`
  );

  if (new URL(meta.canonical).pathname.startsWith('/articles/')) {
    html = html.replace('</head>', '<link rel="alternate" type="application/rss+xml" title="LearnSMC Articles" href="https://learnsmc.xyz/articles/feed.xml" /></head>');
    const article = writtenArticles.find(a => meta.canonical.endsWith(`/articles/${a.slug}/`));
    const image = `https://learnsmc.xyz/images/articles/${article ? articleImageKey(article) : 'decision'}-social.png`;
    html = html.replace(/(<meta (?:property="og:image"|name="twitter:image") content=")[^"]*(" \/>)/g, `$1${image}$2`);
    html = html.replace(/(<meta property="og:image:alt" content=")[^"]*(" \/>)/, '$1Original LearnSMC illustrated trading essay$2');
  }
  // Optional Schema.org JSON-LD injection
  if (meta.schemaJson) {
    const ogImgMatch = html.match(/<meta property="og:image" content="([^"]+)" \/>/);
    const ogImgUrl = ogImgMatch?.[1];
    let verifiedOgImage: string | undefined;
    if (ogImgUrl && ogImgUrl.startsWith('https://learnsmc.xyz/')) {
      const relAsset = new URL(ogImgUrl).pathname.replace(/^\/+/, '');
      if (fs.existsSync(path.join(projectRoot, 'public', relAsset)) || fs.existsSync(path.join(distDir, relAsset))) {
        verifiedOgImage = ogImgUrl;
      }
    }
    const schemaObj = JSON.parse(JSON.stringify(meta.schemaJson));
    const enrichArticleImage = (node: any) => {
      if (!node || typeof node !== 'object') return;
      if ((node['@type'] === 'Article' || node['@type'] === 'BlogPosting') && !node.image && verifiedOgImage) {
        node.image = [verifiedOgImage];
      }
      if (Array.isArray(node['@graph'])) node['@graph'].forEach(enrichArticleImage);
    };
    enrichArticleImage(schemaObj);
    const jsonLdString = `<script type="application/ld+json">\n${JSON.stringify(schemaObj, null, 2).replace(/</g, '\\u003c')}\n</script>`;
    html = html.replace('</head>', () => `  ${jsonLdString}\n  </head>`);
  }

  // Handle Noindex if specified
  if (meta.isNoindex) {
    html = html.replace(
      /<meta name="robots" content="[\s\S]*?" \/>/,
      '<meta name="robots" content="noindex, follow" />'
    );
  }

  const readingPath=new URL(meta.canonical).pathname;
  const readingChapter=textbookChapters.find(chapter=>readingPath===`/learn/${chapter.slug}/`);
  const extraCssLinks = collectRouteCss(readingPath, readingChapter?.id)
    .filter(cssFile => !html.includes(`/${cssFile}`))
    .map(cssFile => `<link rel="stylesheet" crossorigin href="/${cssFile}">`)
    .join('\n    ');
  const routePreloadLinks = meta.outputPath === '404.html'
    ? ''
    : collectRoutePreloads(readingPath, readingChapter?.id)
        .filter(jsFile => !html.includes(`/${jsFile}`))
        .map(jsFile => `<link rel="modulepreload" crossorigin href="/${jsFile}">`)
        .join('\n    ');
  const headInjections = [extraCssLinks, routePreloadLinks].filter(Boolean).join('\n    ');
  if (headInjections) {
    html = html.replace('</head>', () => `  ${headInjections}\n  </head>`);
  }
  const activeTabForPath = (p: string): MainTabType => {
    if (p === '/') return 'welcome';
    if (p.startsWith('/articles/')) return 'articles';
    if (p.startsWith('/masood/')) return 'masood';
    if (p.startsWith('/tools/glossary/') || p.startsWith('/tools/concepts/')) return 'concepts';
    if (p.startsWith('/tools/') || p.startsWith('/workbench/')) return 'tools';
    if (p.startsWith('/curriculum/')) return 'curriculum';
    if (p.startsWith('/learn/')) return 'chapter_room';
    if (p.startsWith('/resources/')) return 'resources';
    const legal = p.replace(/^\/|\/$/g, '') as MainTabType;
    if (['disclaimer', 'privacy', 'terms', 'about', 'contact', 'adsense'].includes(legal)) return legal;
    return 'not_found';
  };
  const isReading=!!readingChapter||readingPath.startsWith('/curriculum/');
  const readingBody=isReading?renderToStaticMarkup(readingChapter
    ?createElement(ChapterRoom,{chapterId:readingChapter.id,onSelectChapter:()=>{},onReturnToMap:()=>{},staticOnly:true})
    :createElement(CurriculumView,{path:readingPath,onSelectChapter:()=>{},onOpenSearch:()=>{}})):'';
  const readingHeader=isReading?renderToStaticMarkup(createElement(Header,{documentPath:readingPath,activeTab:readingChapter?'chapter_room':'curriculum',setActiveTab:()=>{},onOpenSearch:()=>{},onOpenMentorSpotlight:()=>{},onOpenWelcomeIntro:()=>{},progressPercent:0})):'';
  const readingTag=isDocumentLesson(readingChapter?.id)?'div':'main';
  const readingId=readingTag==='main'?' id="main-content"':'';
  const readingDocument=isReading?`<div id="static-content" class="reading-site"><a class="skip-link" href="#main-content">Skip to main content</a>${readingHeader}<${readingTag}${readingId} class="reading-main" tabindex="-1">${readingBody}</${readingTag}>${renderToStaticMarkup(createElement(SiteFooter,{playground:false,showRisk:!readingChapter||![1,3,4,7,9,10,11,13,18,33,36,55,56,59,60,1010,1011,1015,1016,1017,1018,1019,1023,1024,1031,1034,1064].includes(readingChapter.id)}))}</div>`:'';
  const masterclassDocument=(!!masterclassCollectionPage(readingPath)||!!masterclassJournalForPath(readingPath))?`<div id="static-content" class="mc-collection-document"><a class="skip-link" href="#main-content">Skip to main content</a>${renderToStaticMarkup(createElement(Header,{documentPath:readingPath,activeTab:'masterclass',setActiveTab:()=>{},onOpenSearch:()=>{},onOpenMentorSpotlight:()=>{},onOpenWelcomeIntro:()=>{},progressPercent:0}))}<main id="main-content" tabindex="-1">${meta.bodyHtml}</main>${renderToStaticMarkup(createElement(SiteFooter,{playground:false}))}</div>`:'';
  const auditedKind = auditedReadingRoute(readingPath);
  const auditedDocument=auditedKind?renderAuditedReading(readingPath,meta.heading):'';
  const isNotFound = meta.outputPath === '404.html';
  const deferAttr = !isNotFound && ['practice', 'legacy-practice', 'ote', 'delivery-module'].includes(auditedKind || '') ? ' data-defer-practice="true"' : '';
  html = html.replace('<html ', () => `<html data-reading-enhancement="true"${deferAttr} `);
  html = html.replace(/<div id="app-startup"[^>]*>[\s\S]*?<\/div>/, '');
  const siteHeaderHtml = (!auditedDocument && !masterclassDocument && !readingDocument)
    ? renderToStaticMarkup(createElement(Header, {
        documentPath: readingPath,
        activeTab: activeTabForPath(readingPath),
        setActiveTab: () => {},
        onOpenSearch: () => {},
        onOpenMentorSpotlight: () => {},
        onOpenWelcomeIntro: () => {},
        progressPercent: 0,
      }))
    : '';
  const isArticleRoute = readingPath.startsWith('/articles/');
  const isHomeRoute = readingPath === '/';
  // Generate Crawlable Structural Layout with real site Header & Footer
  const renderedContent = auditedDocument || masterclassDocument || readingDocument || `
    <div id="static-content" class="min-h-screen bg-canvas text-ink flex flex-col font-sans selection:bg-brand selection:text-on-brand relative overflow-x-clip">
      <a href="#main-content" class="skip-link">Skip to main content</a>
      <div class="site-wash fixed inset-0 pointer-events-none z-0" aria-hidden="true"></div>
      ${siteHeaderHtml}
      <main id="main-content" ${isHomeRoute ? 'data-home="true"' : ''} tabindex="-1" class="flex-1 max-w-[1560px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 relative z-10 space-y-10 sm:space-y-14">
        ${(isHomeRoute || isArticleRoute) ? meta.bodyHtml : `<article>
          <header class="mb-8">
            <div class="inline-block px-3 py-1 rounded-full bg-teal/10 border border-teal/25 text-violet text-xs font-mono mb-3">
              ${escapeHtml(meta.badge)}
            </div>
            <h1 class="text-3xl sm:text-4xl font-bold text-ink tracking-tight leading-tight mb-3">
              ${escapeHtml(meta.heading)}
            </h1>
            <p class="text-base sm:text-lg text-ink-secondary leading-relaxed m-0">
              ${escapeHtml(meta.subheading)}
            </p>
          </header>

          <div class="bg-surface border border-ink/[0.08] rounded-2xl p-6 sm:p-8 mb-10 space-y-6">
            ${meta.bodyHtml}
          </div>
        </article>`}
      </main>
      ${renderToStaticMarkup(createElement(SiteFooter, {playground: isHomeRoute}))}
    </div>
  `;

  // Inject prerendered content into <div id="root">
  if (html.includes('<div id="root"></div>')) {
    html = html.replace('<div id="root"></div>', () => `<div id="root">\n${renderedContent}\n</div>`);
  } else {
    html = html.replace(/<div id="root">[\s\S]*?<\/div>(\s*<script type="module" src="\/src\/main\.tsx"><\/script>)/, (_m, tail) => `<div id="root">\n${renderedContent}\n</div>${tail}`);
    if (!html.includes(renderedContent)) {
      html = html.replace(/<div id="root">[\s\S]*?<\/div>(\s*<script type="module" src="\/assets\/[^"]+"><\/script>)/, (_m, tail) => `<div id="root">\n${renderedContent}\n</div>${tail}`);
    }
    if (!html.includes(renderedContent)) {
      html = html.replace(/<div id="root">[\s\S]*?<\/div>/, () => `<div id="root">\n${renderedContent}\n</div>`);
    }
  }

  return html;
}

// -------------------------------------------------------------
// Route Definitions
// -------------------------------------------------------------

const allRoutes: RouteMeta[] = [];
const sitemapUrls: { loc: string; changefreq: string; priority: string }[] = [];

// 0. Institutional Homepage (Root /)
const homePage: RouteMeta = {
  url: 'https://learnsmc.xyz/',
  outputPath: 'index.html',
  title: 'Learn ICT & Smart Money Concepts | LearnSMC',
  description: 'Study ICT and Smart Money Concepts with free trading lessons, Abdullah Masood video notes, chart exercises and risk education.',
  canonical: 'https://learnsmc.xyz/',
  heading: 'ICT & SMC Institutional Trading Academy',
  subheading: `Master algorithmic price delivery, fair value gaps, order blocks, and market liquidity through ${publishedChapterCount} codified chapters and ${masoodLectureCount} Abdullah Masood masterclasses.`,
  badge: 'Institutional Curriculum · Open Access Codex',
  bodyHtml: `
    <section style="margin-bottom: 2.5rem;">
      <h2 style="font-size: 1.5rem; color: #121c32; margin-bottom: 1rem;">Codified Institutional Curriculum</h2>
      <p style="line-height: 1.7; color: #435b50; margin-bottom: 1.5rem;">
        LearnSMC is an open-access educational institution preserving and codifying Smart Money Concepts (SMC) and Inner Circle Trader (ICT) market mechanics.
        Unlike retail technical analysis that relies on lagging indicators and trendlines, our curriculum teaches how central banks, algorithmic market makers,
        and high-frequency matching engines deliver price across electronic auctions.
      </p>
      <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 1.25rem;">
        <div style="background: rgba(34,59,53,0.03); border: 1px solid rgba(34,59,53,0.08); border-radius: 8px; padding: 1.25rem;">
          <h3 style="font-size: 1.1rem; color: #23796d; margin-top: 0; margin-bottom: 0.5rem;">${publishedChapterCount} Digital Textbook Chapters</h3>
          <p style="color: #4f5d75; font-size: 0.85rem; line-height: 1.5; margin-bottom: 1rem;">From auction theory and limit order books to complex algorithmic delivery models.</p>
          <a href="/curriculum/" style="color: #705692; text-decoration: none; font-weight: 600; font-size: 0.85rem;">Browse ${publishedChapterCount} Chapters &rarr;</a>
        </div>
        <div style="background: rgba(34,59,53,0.03); border: 1px solid rgba(34,59,53,0.08); border-radius: 8px; padding: 1.25rem;">
          <h3 style="font-size: 1.1rem; color: #23796d; margin-top: 0; margin-bottom: 0.5rem;">${masoodLectureCount} Abdullah Masood Masterclasses</h3>
          <p style="color: #4f5d75; font-size: 0.85rem; line-height: 1.5; margin-bottom: 1rem;">Curated video lectures, timestamped breakdown notes, and mechanical checklists.</p>
          <a href="/masood/" style="color: #705692; text-decoration: none; font-weight: 600; font-size: 0.85rem;">Explore Masood Academy &rarr;</a>
        </div>
        <div style="background: rgba(34,59,53,0.03); border: 1px solid rgba(34,59,53,0.08); border-radius: 8px; padding: 1.25rem;">
          <h3 style="font-size: 1.1rem; color: #23796d; margin-top: 0; margin-bottom: 0.5rem;">Interactive Practice Lab</h3>
          <p style="color: #4f5d75; font-size: 0.85rem; line-height: 1.5; margin-bottom: 1rem;">Chart Lab, algorithmic trade simulator, backtest expectancy engine, and journal.</p>
          <a href="/tools/" style="color: #705692; text-decoration: none; font-weight: 600; font-size: 0.85rem;">Open Practice Lab &rarr;</a>
        </div>
      </div>
    </section>
    <section style="margin-bottom: 2rem;">
      <h2 style="font-size: 1.3rem; color: #121c32; margin-bottom: 1rem;">Foundational Learning Tracks</h2>
      <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: 1rem;">
        <div style="background: rgba(34,59,53,0.02); border: 1px solid rgba(34,59,53,0.06); padding: 1rem; border-radius: 6px;">
          <h3 style="color: #121c32; margin: 0 0 0.5rem 0; font-size: 0.95rem;">Part I · Market Foundations</h3>
          <p style="color: #4f5d75; font-size: 0.8rem; margin: 0;">Auction mechanics, CLOB limit order books, liquidity consumption, and market structure.</p>
        </div>
        <div style="background: rgba(34,59,53,0.02); border: 1px solid rgba(34,59,53,0.06); padding: 1rem; border-radius: 6px;">
          <h3 style="color: #121c32; margin: 0 0 0.5rem 0; font-size: 0.95rem;">Part II · Core ICT Frameworks</h3>
          <p style="color: #4f5d75; font-size: 0.8rem; margin: 0;">Fair Value Gaps (FVG), Order Blocks, Breaker Blocks, and institutional mitigation.</p>
        </div>
        <div style="background: rgba(34,59,53,0.02); border: 1px solid rgba(34,59,53,0.06); padding: 1rem; border-radius: 6px;">
          <h3 style="color: #121c32; margin: 0 0 0.5rem 0; font-size: 0.95rem;">Part III · Sessions & Algorithmic Time</h3>
          <p style="color: #4f5d75; font-size: 0.8rem; margin: 0;">ICT Killzones, London Open Judas Swing, New York AM/PM sessions, and Power of 3 (PO3).</p>
        </div>
        <div style="background: rgba(34,59,53,0.02); border: 1px solid rgba(34,59,53,0.06); padding: 1rem; border-radius: 6px;">
          <h3 style="color: #121c32; margin: 0 0 0.5rem 0; font-size: 0.95rem;">Part IV · Execution Protocols</h3>
          <p style="color: #4f5d75; font-size: 0.8rem; margin: 0;">2022 Mentorship Model, Silver Bullet algorithm, and OTE Fibonacci matrix.</p>
        </div>
      </div>
    </section>
  `
};

// 1. Legal & Informational Pages
const legalPages: RouteMeta[] = [
  {
    url: 'https://learnsmc.xyz/about/',
    outputPath: 'about/index.html',
    title: 'About LearnSMC — Publisher, Mission & Editorial Integrity | ICT & SMC Academy',
    description: 'Learn about LearnSMC, our open-source mission to democratize algorithmic trading education, editorial methodology, and curriculum architecture.',
    canonical: 'https://learnsmc.xyz/about/',
    heading: 'About LearnSMC & Editorial Integrity',
    subheading: 'Democratizing institutional market mechanics through rigorous, transparent, open-access education.',
    badge: 'Institutional Publisher & Mission',
    bodyHtml: `
      <section style="margin-bottom: 2rem;">
        <h2 style="font-size: 1.4rem; color: #121c32; margin-bottom: 0.75rem;">1. Our Publisher Mission</h2>
        <p style="margin-bottom: 1rem; line-height: 1.7; color: #435b50;">
          LearnSMC was founded to bridge the divide between predatory retail trading lore and genuine institutional auction delivery.
          Historically, Inner Circle Trader (ICT) concepts and Smart Money Concepts (SMC) have been obscured behind expensive paywalls,
          unverified signal services, and misleading affiliate schemes. LearnSMC publishes a peer-reviewed, free-for-life ${publishedChapterCount}-chapter curriculum
          alongside ${masoodLectureCount} comprehensive Abdullah Masood masterclass breakdowns.
        </p>
      </section>
      <section style="margin-bottom: 2rem;">
        <h2 style="font-size: 1.4rem; color: #121c32; margin-bottom: 0.75rem;">2. Rigorous Editorial Architecture & Tripartite Model</h2>
        <p style="margin-bottom: 1rem; line-height: 1.7; color: #435b50;">
          Every concept published on LearnSMC is broken down through a strict tripartite model:
        </p>
        <ul style="padding-left: 1.5rem; margin-bottom: 1rem; line-height: 1.8; color: #435b50;">
          <li><strong style="color: #121c32;">1. Original ICT Pedagogy:</strong> Michael J. Huddleston's primary teaching from the 2016–2024 mentorships.</li>
          <li><strong style="color: #121c32;">2. Observable Market Behavior:</strong> What empirical auction order flow, limit books, and tick data show on live charts.</li>
          <li><strong style="color: #121c32;">3. Institutional Invalidation Rules:</strong> Quantitative rules that definitively void the trade idea before real capital is committed.</li>
        </ul>
      </section>
      <section style="margin-bottom: 2rem;">
        <h2 style="font-size: 1.4rem; color: #121c32; margin-bottom: 0.75rem;">3. Publisher & Editorial Board</h2>
        <p style="line-height: 1.7; color: #435b50;">
          Editorial oversight is led by senior market analysts specializing in foreign exchange liquidity, index futures delivery, and algorithmic auction models.
          All materials are reviewed annually to update market microstructure references and regulatory guidelines.
        </p>
      </section>
    `
  },
  {
    url: 'https://learnsmc.xyz/disclaimer/',
    outputPath: 'disclaimer/index.html',
    title: 'Financial Risk Disclaimer & CFTC Rule 4.41 Compliance Notice | LearnSMC',
    description: 'Crucial educational disclaimer and CFTC Rule 4.41 financial risk disclosure for LearnSMC. Trading involves substantial risk of loss.',
    canonical: 'https://learnsmc.xyz/disclaimer/',
    heading: 'Financial Risk & Regulatory Disclaimer',
    subheading: 'Strict compliance with CFTC Rule 4.41, NFA guidelines, and global financial conduct authorities.',
    badge: 'Legal & Risk Disclosures',
    bodyHtml: `
      <div style="background: rgba(239, 68, 68, 0.1); border: 1px solid rgba(239, 68, 68, 0.3); border-radius: 8px; padding: 1.5rem; margin-bottom: 2rem;">
        <h2 style="color: #F87171; margin-top: 0; font-size: 1.15rem; font-weight: bold;">Trading risk and capital preservation</h2>
        <p style="margin: 0; line-height: 1.6; color: #b44746;">
          Trading foreign exchange (Forex), commodities, futures, equities, and digital assets on margin carries a high level of risk and may not be suitable for all investors.
          The high degree of leverage can work against you as well as for you. Before deciding to trade foreign exchange or any financial market, you should carefully consider your investment objectives, level of experience, and risk appetite.
          There is a possibility that you may sustain a loss of some or all of your initial investment and therefore you should not invest money that you cannot afford to lose.
        </p>
      </div>
      <section style="margin-bottom: 2rem;">
        <h2 style="font-size: 1.4rem; color: #121c32; margin-bottom: 0.75rem;">CFTC RULE 4.41 - HYPOTHETICAL PERFORMANCE DISCLOSURE</h2>
        <p style="line-height: 1.7; color: #435b50; margin-bottom: 1rem;">
          HYPOTHETICAL OR SIMULATED PERFORMANCE RESULTS HAVE CERTAIN INHERENT LIMITATIONS. UNLIKE AN ACTUAL PERFORMANCE RECORD, SIMULATED RESULTS DO NOT REPRESENT ACTUAL TRADING. ALSO, SINCE THE TRADES HAVE NOT ACTUALLY BEEN EXECUTED, THE RESULTS MAY HAVE UNDER- OR OVER-COMPENSATED FOR THE IMPACT, IF ANY, OF CERTAIN MARKET FACTORS, SUCH AS LACK OF LIQUIDITY. SIMULATED TRADING PROGRAMS IN GENERAL ARE ALSO SUBJECT TO THE FACT THAT THEY ARE DESIGNED WITH THE BENEFIT OF HINDSIGHT. NO REPRESENTATION IS BEING MADE THAT ANY ACCOUNT WILL OR IS LIKELY TO ACHIEVE PROFITS OR LOSSES SIMILAR TO THOSE SHOWN.
        </p>
      </section>
      <section style="margin-bottom: 2rem;">
        <h2 style="font-size: 1.4rem; color: #121c32; margin-bottom: 0.75rem;">Educational Only Mandate</h2>
        <p style="line-height: 1.7; color: #435b50;">
          All content, software tools, charts, simulations, and materials provided on LearnSMC (learnsmc.xyz) are published strictly for educational and informational purposes.
          Under no circumstances does any material on this website constitute financial, investment, legal, or tax advice. LearnSMC does not operate an investment fund, manage assets, or recommend specific brokerages or trading platforms.
        </p>
      </section>
    `
  },
  {
    url: 'https://learnsmc.xyz/privacy/',
    outputPath: 'privacy/index.html',
    title: 'Privacy Policy & Google AdSense Cookie Disclosures | LearnSMC',
    description: 'Read how LearnSMC handles browser storage, Google AdSense cookies, Cloudflare analytics, YouTube links, regional privacy rights, and publisher contact.',
    canonical: 'https://learnsmc.xyz/privacy/',
    heading: 'Privacy Policy & Cookie Usage',
    subheading: 'Last updated: December 2026 · Transparent data practices for EEA (GDPR), UK (UK GDPR), Switzerland (FADP), California (CCPA/CPRA), and Google AdSense.',
    badge: 'User Privacy & Data Protection',
    bodyHtml: `
      <section style="margin-bottom: 2rem;">
        <h2 style="font-size: 1.4rem; color: #121c32; margin-bottom: 0.75rem;">1. Data Collection &amp; Browser Storage</h2>
        <p style="line-height: 1.7; color: #435b50; margin-bottom: 1rem;">
          LearnSMC does not sell, rent, or lease personal data to any third party.
          When you use our open educational resources, your study progress, bookmarks, journal notes, simulation data, and display theme preference are stored locally in your browser via HTML5 LocalStorage, remaining strictly on your device.
        </p>
      </section>
      <section id="advertising-choices" style="margin-bottom: 2rem;">
        <h2 style="font-size: 1.4rem; color: #121c32; margin-bottom: 0.75rem;">2. Google AdSense, Third-Party Cookies &amp; Consent Management</h2>
        <p style="line-height: 1.7; color: #435b50; margin-bottom: 1rem;">
          We use Google AdSense (Publisher ID: ca-pub-6985025314302607) and Google's certified Consent Management Platform (Funding Choices / IAB TCF) to display advertising and manage regional consent choices.
          Third-party vendors, including Google, use cookies to serve ads based on a user's prior visits to this website or other websites on the Internet.
          Google's use of advertising cookies enables it and its partners to serve ads to you based on your visit to this site and/or other sites on the Internet.
        </p>
        <p style="line-height: 1.7; color: #435b50;">
          Visitors in the EEA, United Kingdom, and Switzerland can choose personalized or non-personalized ads and review or revoke consent at any time via Privacy &amp; Cookie Settings in the footer. Users may also opt out of personalized advertising by visiting <a href="https://adssettings.google.com" target="_blank" rel="noopener noreferrer" style="color: #23796d;">Google Ads Settings</a> or the <a href="https://thenai.org/how-to-opt-out/" target="_blank" rel="noopener noreferrer" style="color: #23796d;">Network Advertising Initiative opt-out guide</a>.
        </p>
      </section>
      <section style="margin-bottom: 2rem;">
        <h2 style="font-size: 1.4rem; color: #121c32; margin-bottom: 0.75rem;">3. Third-Party Infrastructure, Analytics &amp; YouTube</h2>
        <p style="line-height: 1.7; color: #435b50; margin-bottom: 1rem;">
          LearnSMC uses Cloudflare for content delivery, security and DDoS protection (processing standard edge request logs), and privacy-focused, cookieless Cloudflare Web Analytics.
          Study notes include outbound links and optional click-to-load video players for original lectures on YouTube; clicking a YouTube link or loading a video connects your browser to YouTube/Google under YouTube's privacy policy.
        </p>
      </section>
      <section style="margin-bottom: 2rem;">
        <h2 style="font-size: 1.4rem; color: #121c32; margin-bottom: 0.75rem;">4. Regional Privacy Rights &amp; Publisher Contact</h2>
        <p style="line-height: 1.7; color: #435b50;">
          Under GDPR (EEA), UK GDPR (United Kingdom), FADP (Switzerland), and CCPA/CPRA (California), you may request access to, correction of, or deletion of personal data, or revoke advertising consent via Privacy &amp; Cookie Settings in the footer. To exercise your rights, email the publisher at <a href="mailto:learnsmc.xyz@gmail.com" style="color: #23796d;">learnsmc.xyz@gmail.com</a>.
        </p>
      </section>
    `
  },
  {
    url: 'https://learnsmc.xyz/terms/',
    outputPath: 'terms/index.html',
    title: 'Terms of Service & Open Educational License | LearnSMC',
    description: 'Official Terms of Service governing access to the LearnSMC educational platform, intellectual property rights, and user conduct.',
    canonical: 'https://learnsmc.xyz/terms/',
    heading: 'Terms of Service & Platform Usage',
    subheading: 'Open educational licensing terms, acceptable use standards, and user rights.',
    badge: 'Terms of Service',
    bodyHtml: `
      <section style="margin-bottom: 2rem;">
        <h2 style="font-size: 1.4rem; color: #121c32; margin-bottom: 0.75rem;">1. Acceptance of Terms</h2>
        <p style="line-height: 1.7; color: #435b50; margin-bottom: 1rem;">
          By accessing or using LearnSMC (learnsmc.xyz), you agree to be bound by these Terms of Service and all applicable laws and regulations. If you do not agree with any of these terms, you are prohibited from using or accessing this site.
        </p>
      </section>
      <section style="margin-bottom: 2rem;">
        <h2 style="font-size: 1.4rem; color: #121c32; margin-bottom: 0.75rem;">2. Open Educational License</h2>
        <p style="line-height: 1.7; color: #435b50;">
          All textbook chapters, syllabus materials, and analytical tools are provided for individual study, personal development, and non-commercial educational use. Reproduction, redistribution, or mirroring of proprietary code or interactive engines without prior written authorization is strictly prohibited.
        </p>
      </section>
    `
  },
  {
    url: 'https://learnsmc.xyz/contact/',
    outputPath: 'contact/index.html',
    title: 'Contact LearnSMC — Support & Editorial Channels | LearnSMC',
    description: 'Get in touch with the LearnSMC editorial and technical team. Contact information, inquiries, corrections, and academic contributions.',
    canonical: 'https://learnsmc.xyz/contact/',
    heading: 'Contact LearnSMC & Editorial Office',
    subheading: 'We welcome feedback, corrections, curriculum contributions, and partnership inquiries.',
    badge: 'Publisher Inquiries',
    bodyHtml: `
      <section style="margin-bottom: 2rem;">
        <h2 style="font-size: 1.4rem; color: #121c32; margin-bottom: 0.75rem;">Direct Communication Channels</h2>
        <p style="line-height: 1.7; color: #435b50; margin-bottom: 1rem;">
          For educational questions, technical bugs, peer-review contributions, or copyright inquiries, reach us at:
        </p>
        <div style="background: rgba(34,59,53,0.04); border: 1px solid rgba(34,59,53,0.08); border-radius: 8px; padding: 1.5rem; margin-bottom: 1.5rem;">
          <p style="margin: 0 0 0.5rem 0; font-family: monospace; font-size: 1rem; color: #23796d;">learnsmc.xyz@gmail.com</p>
          <p style="margin: 0; font-size: 0.85rem; color: #4f5d75;">Average response turnaround: 24 to 48 business hours.</p>
        </div>
      </section>
    `
  },
  {
    url: 'https://learnsmc.xyz/adsense/',
    outputPath: 'adsense/index.html',
    title: 'Google AdSense Publisher Verification & ads.txt Record | LearnSMC',
    description: 'Official Google AdSense publisher verification, ca-pub-6985025314302607 record, and ads.txt declaration for learnsmc.xyz.',
    canonical: 'https://learnsmc.xyz/adsense/',
    heading: 'Google AdSense Verification & ads.txt',
    subheading: 'Transparent advertising credentials and authorized digital seller verification.',
    badge: 'Publisher Verification',
    bodyHtml: `
      <section style="margin-bottom: 2rem;">
        <h2 style="font-size: 1.4rem; color: #121c32; margin-bottom: 0.75rem;">Publisher Record</h2>
        <div style="background: rgba(34,59,53,0.03); border: 1px solid rgba(34,59,53,0.08); border-radius: 8px; padding: 1.5rem; margin-bottom: 1.5rem;">
          <div style="font-family: monospace; color: #23796d; margin-bottom: 0.5rem;">Publisher ID: ca-pub-6985025314302607</div>
          <div style="font-family: monospace; color: #705692;">ads.txt Entry: google.com, pub-6985025314302607, DIRECT, f08c47fec0942fa0</div>
        </div>
      </section>
    `
  }
];

// 2. Core Curriculum Hub
const curriculumHubPage: RouteMeta = {
  url: 'https://learnsmc.xyz/curriculum/',
  outputPath: 'curriculum/index.html',
  title: `ICT & SMC Academy — ${publishedChapterCount}-Chapter Institutional Trading Curriculum | LearnSMC`,
  description: `Explore the complete ${publishedChapterCount}-chapter institutional trading curriculum covering Market Structure, Liquidity Sweeps, Fair Value Gaps, PO3, and Algorithmic Execution.`,
  canonical: 'https://learnsmc.xyz/curriculum/',
  heading: `The ${publishedChapterCount}-Chapter Institutional Curriculum`,
  subheading: 'Study ICT and Smart Money Concepts with free lessons, original diagrams and chart exercises. Start with market foundations, then learn structure, liquidity and price patterns at your own pace.',
  badge: 'Complete Syllabus Overview',
  bodyHtml: `
    <section style="margin-bottom: 2rem;">
      <h2 style="font-size: 1.4rem; color: #121c32; margin-bottom: 1rem;">Curriculum Phases & Modules</h2>
      <p style="line-height: 1.7; color: #435b50; margin-bottom: 1.5rem;">
        The LearnSMC curriculum is engineered in a logical, cumulative order. Each chapter builds upon foundational electronic auction mechanics, progressing into advanced intraday delivery algorithms.
      </p>
      <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 1rem;">
        ${textbookChapters.map(ch => `
          <div style="background: rgba(34,59,53,0.03); border: 1px solid rgba(34,59,53,0.08); border-radius: 8px; padding: 1rem;">
            <div style="font-size: 0.75rem; font-family: monospace; color: #23796d; margin-bottom: 0.25rem;">Chapter ${ch.id} · Level ${ch.level}</div>
            <a href="${getLessonPath(ch.slug)}" style="color: #121c32; text-decoration: none; font-weight: bold; font-size: 0.95rem; display: block; margin-bottom: 0.5rem;">
              ${escapeHtml(ch.title)}
            </a>
            <p style="color: #4f5d75; font-size: 0.8rem; line-height: 1.4; margin: 0;">${escapeHtml(ch.summary[0])}</p>
          </div>
        `).join('')}
      </div>
    </section>
  `
};

// 3. Masood Academy Hub
const masoodHubPage: RouteMeta = {
  url: 'https://learnsmc.xyz/masood/',
  outputPath: 'masood/index.html',
  title: `Trader Abdullah Masood Academy — ${masoodLectureCount} Masterclasses | LearnSMC`,
  description: `Study Trader Abdullah Masood complete ${masoodLectureCount}-lecture institutional curriculum on ICT and Smart Money Concepts with video timestamps and notes.`,
  canonical: 'https://learnsmc.xyz/masood/',
  heading: 'Trader Abdullah Masood Mentorship Academy',
  subheading: `${masoodLectureCount} Masterclasses, Golden Rules, Algorithmic Bias Calculator, and Animated Explainers.`,
  badge: 'Masterclass Archive',
  bodyHtml: `
    <section style="margin-bottom: 2rem;">
      <h2 style="font-size: 1.4rem; color: #121c32; margin-bottom: 0.75rem;">Mentorship Curriculum</h2>
      <p style="line-height: 1.7; color: #435b50; margin-bottom: 1.5rem;">
        Trader Abdullah Masood has distilled complex institutional algorithmic mechanics into crystal-clear, actionable rules.
        Browse all ${masoodPlaylistCount} playlist series covering Beginner Foundations, Gold Legacy, Core ICT Mentorship, Advanced Market Geometry, and Live Trade Breakdowns.
      </p>
      <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 1rem; margin-bottom: 2rem;">
        <a href="/masood/animations/" style="background: rgba(34,59,53,0.04); border: 1px solid rgba(34,59,53,0.08); border-radius: 8px; padding: 1rem; text-decoration: none; color: inherit;">
          <div style="color: #23796d; font-weight: bold; margin-bottom: 0.25rem;">Animated Explainers</div>
          <p style="margin: 0; font-size: 0.8rem; color: #4f5d75;">Visual step-by-step animations of PO3, Fair Value Gap formation, and Liquidity Sweeps.</p>
        </a>
        <a href="/masood/bias-calculator/" style="background: rgba(34,59,53,0.04); border: 1px solid rgba(34,59,53,0.08); border-radius: 8px; padding: 1rem; text-decoration: none; color: inherit;">
          <div style="color: #705692; font-weight: bold; margin-bottom: 0.25rem;">Daily Bias Calculator</div>
          <p style="margin: 0; font-size: 0.8rem; color: #4f5d75;">Systematic 4-step framework to determine higher timeframe daily candle direction.</p>
        </a>
        <a href="/masood/golden-rules/" style="background: rgba(34,59,53,0.04); border: 1px solid rgba(34,59,53,0.08); border-radius: 8px; padding: 1rem; text-decoration: none; color: inherit;">
          <div style="color: #b34e30; font-weight: bold; margin-bottom: 0.25rem;">Golden Execution Rules</div>
          <p style="margin: 0; font-size: 0.8rem; color: #4f5d75;">Non-negotiable risk management principles and entry execution criteria.</p>
        </a>
      </div>
    </section>
  `
};

// 4. Masood Sub-Pages
const masoodSubPages: RouteMeta[] = [
  {
    url: 'https://learnsmc.xyz/masood/animations/',
    outputPath: 'masood/animations/index.html',
    title: 'Animated SMC & ICT Explainers — Trader Abdullah Masood | LearnSMC',
    description: 'Interactive visual animations of PO3, Fair Value Gap formation, Liquidity Sweeps, and Order Blocks from Abdullah Masood notes.',
    canonical: 'https://learnsmc.xyz/masood/animations/',
    heading: 'Animated SMC & ICT Market Mechanics',
    subheading: 'Watch price action unfold step-by-step with interactive institutional diagrams.',
    badge: 'Visual Animations',
    bodyHtml: `
      <p style="line-height: 1.7; color: #435b50;">
        Visualize algorithmic market maker models with high-fidelity animated charts. Understand Accumulation, Manipulation, and Distribution (PO3), the mechanics of Judas Swings at 09:30 AM, and how Fair Value Gaps form during energetic institutional displacement.
      </p>
    `
  },
  {
    url: 'https://learnsmc.xyz/masood/bias-calculator/',
    outputPath: 'masood/bias-calculator/index.html',
    title: 'Daily Bias Calculator — Trader Abdullah Masood | LearnSMC',
    description: 'Systematic 4-step daily bias calculator for index futures and Forex based on HTF liquidity, discount/premium, and economic macros.',
    canonical: 'https://learnsmc.xyz/masood/bias-calculator/',
    heading: 'Algorithmic Daily Bias Calculator',
    subheading: 'Determine high-probability daily expansion direction before the session opens.',
    badge: 'Quantitative Decision Tool',
    bodyHtml: `
      <p style="line-height: 1.7; color: #435b50;">
        Trading without directional bias is gambling. The Masood Daily Bias Calculator evaluates Higher Timeframe market structure, whether price is currently in Premium or Discount relative to the dealing range, and whether Buy-Side or Sell-Side liquidity was recently swept.
      </p>
    `
  },
  {
    url: 'https://learnsmc.xyz/masood/golden-rules/',
    outputPath: 'masood/golden-rules/index.html',
    title: 'Golden Trading Rules — Trader Abdullah Masood | LearnSMC',
    description: `Non-negotiable institutional execution and risk management rules distilled from ${masoodLectureCount} Abdullah Masood masterclasses.`,
    canonical: 'https://learnsmc.xyz/masood/golden-rules/',
    heading: 'The Golden Rules of Institutional Execution',
    subheading: 'Essential risk parameters, psychological frameworks, and trade management rules.',
    badge: 'Core Tenets',
    bodyHtml: `
      <ul style="padding-left: 1.5rem; line-height: 1.8; color: #435b50;">
        <li><strong style="color: #121c32;">Rule 1:</strong> Never enter a trade during the 09:30 AM equities open without a pre-market higher timeframe draw on liquidity.</li>
        <li><strong style="color: #121c32;">Rule 2:</strong> Invalidation occurs at the candle body close beyond the Consequent Encroachment (50%) of the Fair Value Gap.</li>
        <li><strong style="color: #121c32;">Rule 3:</strong> Risk strictly 1% or less of total equity per idea. Capital preservation precedes capital accumulation.</li>
        <li><strong style="color: #121c32;">Rule 4:</strong> Align multi-timeframe narrative from the Daily down to the 1-Minute chart before executing limit orders.</li>
      </ul>
    `
  }
];

// 5. Workbench Tools Hub & Root Tools
const workbenchTools: RouteMeta[] = [
  {
    url: 'https://learnsmc.xyz/tools/',
    outputPath: 'tools/index.html',
    title: 'ICT Practice Lab & Analytical Tools | LearnSMC',
    description: 'Interactive Chart Lab, SMC strategy simulator, backtester, trading journal, masterclass hub, and institutional concepts reference.',
    canonical: 'https://learnsmc.xyz/tools/',
    heading: 'ICT Practice Lab Suite',
    subheading: 'Empirical software tools engineered for deliberate practice without financial risk.',
    badge: 'Laboratory Suite',
    bodyHtml: `
      <section style="margin-bottom: 2rem;">
        <h2 style="font-size: 1.4rem; color: #121c32; margin-bottom: 0.75rem;">Interactive Workbench Facilities</h2>
        <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 1rem;">
          <a href="/tools/masterclass/" style="background: rgba(34,59,53,0.03); border: 1px solid rgba(34,59,53,0.08); border-radius: 8px; padding: 1rem; text-decoration: none; color: inherit;">
            <div style="font-weight: bold; color: #2453ef; margin-bottom: 0.25rem;">Masterclass Hub</div>
            <p style="margin: 0; font-size: 0.8rem; color: #4f5d75;">34 Masterclasses, 15 PD Arrays in hierarchical order, and 5 A+ entry models.</p>
          </a>
          <a href="/tools/chartlab/" style="background: rgba(34,59,53,0.03); border: 1px solid rgba(34,59,53,0.08); border-radius: 8px; padding: 1rem; text-decoration: none; color: inherit;">
            <div style="font-weight: bold; color: #23796d; margin-bottom: 0.25rem;">Chart Lab</div>
            <p style="margin: 0; font-size: 0.8rem; color: #4f5d75;">24 interactive ICT and SMC chart-marking drills across 4 tracks on NQ=F.</p>
          </a>
          <a href="/tools/backtest/" style="background: rgba(34,59,53,0.03); border: 1px solid rgba(34,59,53,0.08); border-radius: 8px; padding: 1rem; text-decoration: none; color: inherit;">
            <div style="font-weight: bold; color: #b34e30; margin-bottom: 0.25rem;">Backtest Lab</div>
            <p style="margin: 0; font-size: 0.8rem; color: #4f5d75;">Interactive ICT/SMC bar replay, bracket execution, and session journal.</p>
          </a>
          <a href="/tools/journal/" style="background: rgba(34,59,53,0.03); border: 1px solid rgba(34,59,53,0.08); border-radius: 8px; padding: 1rem; text-decoration: none; color: inherit;">
            <div style="font-weight: bold; color: #23796d; margin-bottom: 0.25rem;">Trading Journal</div>
            <p style="margin: 0; font-size: 0.8rem; color: #4f5d75;">7-point institutional trade audit and rule validation logger.</p>
          </a>
          <a href="/tools/knowledge-graph/" style="background: rgba(34,59,53,0.03); border: 1px solid rgba(34,59,53,0.08); border-radius: 8px; padding: 1rem; text-decoration: none; color: inherit;">
            <div style="font-weight: bold; color: #23796d; margin-bottom: 0.25rem;">Knowledge Graph</div>
            <p style="margin: 0; font-size: 0.8rem; color: #4f5d75;">10-step institutional pipeline and connected concept network.</p>
          </a>
          <a href="/tools/glossary/" style="background: rgba(34,59,53,0.03); border: 1px solid rgba(34,59,53,0.08); border-radius: 8px; padding: 1rem; text-decoration: none; color: inherit;">
            <div style="font-weight: bold; color: #705692; margin-bottom: 0.25rem;">Concepts Glossary</div>
            <p style="margin: 0; font-size: 0.8rem; color: #4f5d75;">Searchable encyclopedia of 41+ ICT concepts, categories, and deep sub-concepts.</p>
          </a>
          <a href="/tools/compare/" style="background: rgba(34,59,53,0.03); border: 1px solid rgba(34,59,53,0.08); border-radius: 8px; padding: 1rem; text-decoration: none; color: inherit;">
            <div style="font-weight: bold; color: #b44746; margin-bottom: 0.25rem;">Compare Matrix</div>
            <p style="margin: 0; font-size: 0.8rem; color: #4f5d75;">Side-by-side contrast of overlapping or misunderstood concepts.</p>
          </a>
          <a href="/tools/profile/" style="background: rgba(34,59,53,0.03); border: 1px solid rgba(34,59,53,0.08); border-radius: 8px; padding: 1rem; text-decoration: none; color: inherit;">
            <div style="font-weight: bold; color: #25734f; margin-bottom: 0.25rem;">Mastery Profile</div>
            <p style="margin: 0; font-size: 0.8rem; color: #4f5d75;">Assessments, diagnostic quizzes, and operator credentials.</p>
          </a>
          <a href="/tools/delivery-suite/" style="background: rgba(34,59,53,0.03); border: 1px solid rgba(34,59,53,0.08); border-radius: 8px; padding: 1rem; text-decoration: none; color: inherit;">
            <div style="font-weight: bold; color: #b44746; margin-bottom: 0.25rem;">ICT Delivery Suite</div>
            <p style="margin: 0; font-size: 0.8rem; color: #4f5d75;">OTE calculator, Asian Judas planner, and 8 macro execution windows.</p>
          </a>
        </div>
      </section>
    `
  },
  {
    url: 'https://learnsmc.xyz/tools/masterclass/',
    outputPath: 'tools/masterclass/index.html',
    title: 'Masterclass Hub (34 Models & 15 PD Arrays) | LearnSMC',
    description: 'Explore 34 institutional masterclasses, 15 PD Arrays in hierarchical order, and 5 opening range models.',
    canonical: 'https://learnsmc.xyz/tools/masterclass/',
    heading: 'Masterclass Hub (34 Models & 15 PD Arrays)',
    subheading: 'Deep-dive reference into algorithmic premium/discount arrays and high-probability entry models.',
    badge: 'Advanced Models',
    bodyHtml: '<p style="line-height: 1.7; color: #435b50;">Explore the 15-tier PD Array hierarchy from Old High/Low down to Mitigation Blocks, alongside 5 specialized opening range setups.</p>'
  },
  {
    url: 'https://learnsmc.xyz/tools/chartlab/',
    outputPath: 'tools/chartlab/index.html',
    title: 'Chart Lab: 24 Interactive ICT & SMC Drills | LearnSMC',
    description: 'Practice 24 interactive ICT and SMC chart-marking drills across 4 progressive tracks on continuous multi-year NQ=F data with instant grading.',
    canonical: 'https://learnsmc.xyz/tools/chartlab/',
    heading: 'Chart Lab: Interactive ICT & SMC Drills',
    subheading: '24 interactive ICT/SMC chart-marking drills across 4 progressive tracks on NQ=F.',
    badge: 'Chart Laboratory',
    bodyHtml: '<p style="line-height: 1.7; color: #435b50;">Practice 24 interactive ICT and SMC chart-marking drills across 4 progressive tracks on continuous multi-year NQ=F data with instant 3-tier grading.</p>'
  },
  {
    url: 'https://learnsmc.xyz/tools/backtest/',
    outputPath: 'tools/backtest/index.html',
    title: 'Backtest Lab: ICT Bar Replay & Simulator | LearnSMC',
    description: 'Run interactive ICT and SMC bar-by-bar replay on NQ=F with bracket order execution, trailing drawdown tracking, and a structured session journal.',
    canonical: 'https://learnsmc.xyz/tools/backtest/',
    heading: 'Backtest Lab: ICT Bar Replay & Execution Simulator',
    subheading: 'Step through NQ=F candles bar by bar, place bracket orders, and journal the session.',
    badge: 'Replay & Execution',
    bodyHtml: '<p style="line-height: 1.7; color: #435b50;">Run interactive ICT and SMC bar-by-bar replay on NQ=F with bracket order execution, trailing drawdown tracking, and a structured session journal.</p>'
  },
  {
    url: 'https://learnsmc.xyz/tools/journal/',
    outputPath: 'tools/journal/index.html',
    title: 'Institutional Trading Journal & Rule Validation | LearnSMC',
    description: '7-point institutional trade audit and rule validation logger for disciplined trade execution.',
    canonical: 'https://learnsmc.xyz/tools/journal/',
    heading: 'Institutional Trading Journal',
    subheading: 'Audit every trade setup against institutional rules and emotional states.',
    badge: 'Discipline Audit',
    bodyHtml: '<p style="line-height: 1.7; color: #435b50;">Track setup type, session, entry model, risk-reward ratio, and mistake tags in local browser storage.</p>'
  },
  {
    url: 'https://learnsmc.xyz/tools/knowledge-graph/',
    outputPath: 'tools/knowledge-graph/index.html',
    title: 'ICT & SMC Knowledge Graph | LearnSMC',
    description: 'Explore the 6-stage ICT and smart money curriculum map. Trace entry models, inspect dependencies, check recall, and open chapter lessons.',
    canonical: 'https://learnsmc.xyz/tools/knowledge-graph/',
    heading: 'ICT & SMC Knowledge Graph',
    subheading: 'Structured 6-stage trading pipeline and skill-tree map.',
    badge: '6-Stage Pipeline',
    bodyHtml: '<p style="line-height: 1.7; color: #435b50;">Explore all 6 stages from market foundations, structure, liquidity, and PD arrays to timing, entry models, and risk management. Trace entry setups step-by-step and open mapped chapters, glossary pages, comparisons, and Chart Lab drills.</p>'
  },
  {
    url: 'https://learnsmc.xyz/tools/glossary/',
    outputPath: 'tools/glossary/index.html',
    title: 'ICT & SMC Institutional Concepts Glossary & Reference | LearnSMC',
    description: 'Searchable encyclopedia of Fair Value Gaps, Order Blocks, Liquidity Pools, and algorithmic mechanics.',
    canonical: 'https://learnsmc.xyz/tools/glossary/',
    heading: 'Institutional Concepts Encyclopedia & Glossary',
    subheading: 'Rigorous definitions, mathematical parameters, and invalidation rules for 41+ ICT concepts.',
    badge: 'Encyclopedia',
    bodyHtml: `
      <section style="margin-bottom: 2rem;">
        <h2 style="font-size: 1.3rem; color: #121c32; margin-bottom: 0.75rem;">Glossary Categories &amp; Knowledge Structure</h2>
        <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 1rem;">
          ${GLOSSARY_CATEGORIES.map(cat => `
            <a href="/tools/glossary/${cat.slug}/" style="background: rgba(34,59,53,0.03); border: 1px solid rgba(34,59,53,0.08); border-radius: 8px; padding: 1rem; text-decoration: none; color: inherit;">
              <div style="font-weight: bold; color: #23796d; margin-bottom: 0.25rem;">${escapeHtml(cat.name)}</div>
              <p style="margin: 0; font-size: 0.8rem; color: #4f5d75;">${escapeHtml(cat.description)}</p>
            </a>
          `).join('')}
        </div>
      </section>
    `
  },
  {
    url: 'https://learnsmc.xyz/tools/compare/',
    outputPath: 'tools/compare/index.html',
    title: 'Concept Comparison Matrix — 40 SMC & ICT Pairings | LearnSMC',
    description: 'Contrast 40 curriculum-grounded Smart Money & ICT pairings side by side across PD Arrays, Structure, Execution Models, Time, and Markets.',
    canonical: 'https://learnsmc.xyz/tools/compare/',
    heading: 'ICT & Smart Money Concept Comparison Matrix',
    subheading: 'Side-by-side technical breakdown of 40 frequently confused institutional concepts.',
    badge: 'Side-by-Side Analysis',
    bodyHtml: '<p style="line-height: 1.7; color: #435b50;">Direct contrast across 40 pairings including Fair Value Gap vs IFVG, Order Block vs Breaker, BOS vs MSS, and BSL vs SSL.</p>'
  },
  {
    url: 'https://learnsmc.xyz/tools/profile/',
    outputPath: 'tools/profile/index.html',
    title: 'Mastery Profile & Operator Credentials | LearnSMC',
    description: 'Assessments, diagnostic quizzes, and operator credentials tracking your institutional mastery.',
    canonical: 'https://learnsmc.xyz/tools/profile/',
    heading: 'Mastery Profile & Operator Diagnostics',
    subheading: 'Track curriculum completion, test scores, and institutional skill readiness.',
    badge: 'Diagnostics',
    bodyHtml: `<p style="line-height: 1.7; color: #435b50;">Verify your mastery across ${publishedChapterCount} curriculum chapters and track your progression from Novice to Certified Institutional Operator.</p>`
  },
  {
    url: 'https://learnsmc.xyz/tools/delivery-suite/',
    outputPath: 'tools/delivery-suite/index.html',
    title: 'ICT Delivery Suite: Bias, Killzones & OTE | LearnSMC',
    description: 'Run a 4-step interactive pre-session bias, NY killzone clock, 09:30 opening range, and OTE risk-plan walkthrough with whole-contract sizing.',
    canonical: 'https://learnsmc.xyz/tools/delivery-suite/',
    heading: 'ICT Delivery Suite: Pre-Session Bias, Killzones & OTE',
    subheading: 'Align daily bias, killzones, 09:30 opening range, and OTE sizing in four steps.',
    badge: 'Timing & Macros',
    bodyHtml: '<p style="line-height: 1.7; color: #435b50;">Run a 4-step interactive pre-session bias, NY killzone clock, 09:30 opening range, and OTE risk-plan walkthrough with whole-contract sizing.</p>'
  }
];

// 5a. Masterclass Category Sub-Routes (/tools/masterclass/:category/)
const masterclassCategoryRoutes: RouteMeta[] = MASTERCLASS_CATEGORIES
  .filter(cat => cat.id !== 'all')
  .map(cat => {
    const catItems = masterclassCollection.filter(m => m.category === cat.id);
    return {
      url: `https://learnsmc.xyz/tools/masterclass/${cat.slug}/`,
      outputPath: `tools/masterclass/${cat.slug}/index.html`,
      title: `${cat.name} — ICT Masterclass Hub | LearnSMC`,
      description: cat.description,
      canonical: `https://learnsmc.xyz/tools/masterclass/${cat.slug}/`,
      heading: cat.name,
      subheading: cat.description,
      badge: `${cat.name} • Series`,
      schemaJson: {
        '@context': 'https://schema.org',
        '@type': 'Course',
        'name': cat.name,
        'description': cat.description,
        'provider': {
          '@type': 'Organization',
          'name': 'LearnSMC',
          'url': 'https://learnsmc.xyz/'
        }
      },
      bodyHtml: `
        <section style="margin-bottom: 2rem;">
          <h2 style="font-size: 1.3rem; color: #121c32; margin-bottom: 0.75rem;">Masterclasses in ${escapeHtml(cat.name)}</h2>
          <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 1rem;">
            ${catItems.map(m => `
              <div style="background: rgba(34,59,53,0.03); border: 1px solid rgba(34,59,53,0.08); border-radius: 8px; padding: 1.25rem;">
                <div style="font-size: 0.75rem; font-family: monospace; color: #2453ef; margin-bottom: 0.25rem;">Masterclass #${m.number}</div>
                <a href="${getMasterclassUrl(m)}" style="color: #121c32; text-decoration: none; font-weight: bold; font-size: 1rem; display: block; margin-bottom: 0.5rem;">
                  ${escapeHtml(m.title)}
                </a>
                <p style="color: #4f5d75; font-size: 0.85rem; line-height: 1.5; margin: 0 0 0.75rem 0;">${escapeHtml(m.subtitle)}</p>
                <div style="font-size: 0.8rem; color: #23796d; font-family: monospace;">Rule: ${escapeHtml(m.coreRule.substring(0, 90))}...</div>
              </div>
            `).join('')}
          </div>
        </section>
      `
    };
  });

// 5b. Individual Masterclass Sub-Routes (/tools/masterclass/:category/:module/)
const masterclassModuleRoutes: RouteMeta[] = masterclassCollection.map(m => {
  const catSlug = getMasterclassCategorySlug(m.category);
  const modSlug = getMasterclassSlug(m);
  const targetUrl = `https://learnsmc.xyz/tools/masterclass/${catSlug}/${modSlug}/`;

  return {
    url: targetUrl,
    outputPath: `tools/masterclass/${catSlug}/${modSlug}/index.html`,
    title: `${m.title} — ICT Masterclass Hub | LearnSMC`,
    description: `${m.subtitle}. Core institutional rule: ${m.coreRule}`,
    canonical: targetUrl,
    heading: `#${m.number.toString().padStart(2, '0')}: ${m.title}`,
    subheading: m.subtitle,
    badge: `Masterclass #${m.number} • ${catSlug.toUpperCase()}`,
    schemaJson: {
      '@context': 'https://schema.org',
      '@type': 'LearningResource',
      'name': m.title,
      'description': m.subtitle,
      'learningResourceType': 'Masterclass Blueprint',
      'isPartOf': {
        '@type': 'Course',
        'name': 'ICT & SMC Masterclass Compendium',
        'url': 'https://learnsmc.xyz/tools/masterclass/'
      }
    },
    bodyHtml: `
      <article style="line-height: 1.7; color: #435b50;">
        <div style="background: rgba(37,101,82, 0.08); border-left: 3px solid #2453ef; padding: 1rem 1.25rem; border-radius: 6px; margin-bottom: 1.5rem;">
          <h3 style="color: #121c32; margin: 0 0 0.5rem 0; font-size: 1.1rem;">Core Institutional Execution Rule</h3>
          <p style="color: #121c32; font-size: 0.95rem; margin: 0; line-height: 1.6;">${escapeHtml(m.coreRule)}</p>
        </div>

        <div style="margin-bottom: 1.75rem;">
          <h3 style="color: #121c32; font-size: 1.15rem; margin-bottom: 0.75rem;">Step-by-Step Order of Operations</h3>
          <ol style="padding-left: 1.5rem; line-height: 1.8;">
            ${m.orderOfOperations.map(step => `<li>${escapeHtml(step)}</li>`).join('')}
          </ol>
        </div>

        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; margin-bottom: 1.75rem;">
          <div style="background: rgba(244,63,94,0.08); border: 1px solid rgba(244,63,94,0.2); border-radius: 8px; padding: 1rem;">
            <h4 style="color: #b44746; margin: 0 0 0.5rem 0; font-size: 0.95rem;">Structural Invalidation Criteria</h4>
            <ul style="padding-left: 1.25rem; margin: 0; font-size: 0.85rem; line-height: 1.6;">
              ${m.invalidationChecklist.map(inv => `<li>${escapeHtml(inv)}</li>`).join('')}
            </ul>
          </div>
          <div style="background: rgba(85,230,209,0.08); border: 1px solid rgba(85,230,209,0.2); border-radius: 8px; padding: 1rem;">
            <h4 style="color: #23796d; margin: 0 0 0.5rem 0; font-size: 0.95rem;">Visual Anatomy Signature</h4>
            <p style="margin: 0; font-size: 0.85rem; line-height: 1.6;">${escapeHtml(m.visualAnatomy || m.coreRule)}</p>
          </div>
        </div>

        <div style="border-top: 1px solid rgba(34,59,53,0.06); padding-top: 1.25rem; font-size: 0.85rem; color: #4f5d75;">
          Cross-reference this blueprint with the <a href="/tools/glossary/" style="color: #23796d;">Concepts Glossary</a> and test live execution inside the <a href="/tools/simulator/" style="color: #705692;">Trade Simulator</a>.
        </div>
      </article>
    `
  };
});

// 5c. Chart Lab Scenarios Sub-Routes (/tools/chartlab/:scenario/)
const chartLabScenarioRoutes: RouteMeta[] = chartScenarios.map(s => {
  const slug = getChartScenarioSlug(s.id);
  const meta = CHART_SCENARIOS_META[s.id];
  const targetUrl = `https://learnsmc.xyz/tools/chartlab/${slug}/`;

  return {
    url: targetUrl,
    outputPath: `tools/chartlab/${slug}/index.html`,
    title: meta?.metaTitle || `${s.title} — Chart Lab | LearnSMC`,
    description: meta?.metaDescription || s.description,
    canonical: targetUrl,
    heading: s.title,
    subheading: `${s.asset} · Interactive Candlestick Auction Replay & Training Lab`,
    badge: `${s.asset} • Lab Scenario`,
    schemaJson: {
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      'name': s.title,
      'applicationCategory': 'Trading Simulation',
      'operatingSystem': 'Any Web Browser'
    },
    bodyHtml: `
      <article style="line-height: 1.7; color: #435b50;">
        <div style="background: rgba(85, 230, 209, 0.08); border-left: 3px solid #23796d; padding: 1rem 1.25rem; border-radius: 6px; margin-bottom: 1.5rem;">
          <h3 style="color: #121c32; margin: 0 0 0.5rem 0; font-size: 1.1rem;">Scenario Objective &amp; Learning Takeaway</h3>
          <p style="color: #121c32; font-size: 0.95rem; margin: 0;">${escapeHtml(s.description)}</p>
        </div>

        <div style="margin-bottom: 1.75rem;">
          <h3 style="color: #121c32; font-size: 1.15rem; margin-bottom: 0.75rem;">8-Stage Sequential Execution Protocol</h3>
          <ol style="padding-left: 1.5rem; line-height: 1.8;">
            <li><strong>Stage 1 (Liquidity Pool):</strong> Identify resting Buy-Side (BSL) or Sell-Side (SSL) stops.</li>
            <li><strong>Stage 2 (Sweep):</strong> Mark the candle wick penetrating resting stops to engineer liquidity.</li>
            <li><strong>Stage 3 (Displacement):</strong> Spot explosive institutional expansion candles with wide bodies.</li>
            <li><strong>Stage 4 (Market Structure Shift):</strong> Confirm candle body close breaking internal structure swing.</li>
            <li><strong>Stage 5 (PD Array Formation):</strong> Highlight the Fair Value Gap (FVG) or Order Block.</li>
            <li><strong>Stage 6 (Institutional Entry):</strong> Place limit entry at the 50% Consequent Encroachment (CE).</li>
            <li><strong>Stage 7 (Invalidation Stop):</strong> Anchor protective stop beyond the structural sweep high/low.</li>
            <li><strong>Stage 8 (Terminal Target):</strong> Lock profit at opposing Higher Timeframe liquidity pool.</li>
          </ol>
        </div>

        <p style="font-size: 0.85rem; color: #4f5d75;">
          Ready to trade this setup? Open the <a href="/tools/chartlab/" style="color: #23796d;">Interactive Chart Lab</a> for step-by-step candle advance and automatic feedback.
        </p>
      </article>
    `
  };
});

// 5d. Trade Simulator Models Sub-Routes (/tools/simulator/:model/)
const simulatorModelRoutes: RouteMeta[] = SIMULATOR_MODELS.map(m => {
  const targetUrl = `https://learnsmc.xyz/tools/simulator/${m.slug}/`;

  return {
    url: targetUrl,
    outputPath: `tools/simulator/${m.slug}/index.html`,
    title: `${m.name} Execution Simulator | LearnSMC`,
    description: `${m.subtitle}. ${m.description}`,
    canonical: targetUrl,
    heading: m.name,
    subheading: m.subtitle,
    badge: `${m.direction} • ${m.location}`,
    schemaJson: {
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      'name': `${m.name} Simulator`,
      'applicationCategory': 'Financial Application'
    },
    bodyHtml: `
      <article style="line-height: 1.7; color: #435b50;">
        <p style="font-size: 1rem; color: #121c32; margin-bottom: 1.25rem;">${escapeHtml(m.description)}</p>

        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; margin-bottom: 1.75rem;">
          <div style="background: rgba(34,59,53,0.03); border: 1px solid rgba(34,59,53,0.08); border-radius: 8px; padding: 1rem;">
            <div style="font-size: 0.75rem; font-family: monospace; color: #23796d;">Direction &amp; Higher Timeframe Bias</div>
            <div style="font-weight: bold; color: #121c32; margin-top: 0.25rem;">${m.direction} (${m.htfBias} in ${m.location})</div>
          </div>
          <div style="background: rgba(34,59,53,0.03); border: 1px solid rgba(34,59,53,0.08); border-radius: 8px; padding: 1rem;">
            <div style="font-size: 0.75rem; font-family: monospace; color: #705692;">Liquidity Event &amp; Confirmation</div>
            <div style="font-weight: bold; color: #121c32; margin-top: 0.25rem;">${m.liquidityEvent} ➔ ${m.confirmation}</div>
          </div>
          <div style="background: rgba(34,59,53,0.03); border: 1px solid rgba(34,59,53,0.08); border-radius: 8px; padding: 1rem;">
            <div style="font-size: 0.75rem; font-family: monospace; color: #b34e30;">Entry Array &amp; Invalidation Stop</div>
            <div style="font-weight: bold; color: #121c32; margin-top: 0.25rem;">${m.entryArray} (Stop: ${m.stopPlacement})</div>
          </div>
          <div style="background: rgba(34,59,53,0.03); border: 1px solid rgba(34,59,53,0.08); border-radius: 8px; padding: 1rem;">
            <div style="font-size: 0.75rem; font-family: monospace; color: #25734f;">Profit Target Objective</div>
            <div style="font-weight: bold; color: #121c32; margin-top: 0.25rem;">${m.targetType}</div>
          </div>
        </div>

        <p style="font-size: 0.85rem; color: #4f5d75;">
          Test your execution rules live in the <a href="/tools/simulator/" style="color: #705692;">Trade Simulator</a> or explore backtested win rates in the <a href="/tools/backtest/" style="color: #b34e30;">Backtest Lab</a>.
        </p>
      </article>
    `
  };
});

// 5e. Backtest Strategies Sub-Routes (/tools/backtest/:strategy/)
const backtestStrategyRoutes: RouteMeta[] = BACKTEST_STRATEGIES.map(s => {
  const targetUrl = `https://learnsmc.xyz/tools/backtest/${s.slug}/`;

  return {
    url: targetUrl,
    outputPath: `tools/backtest/${s.slug}/index.html`,
    title: `${s.shortName} Backtest Strategy & Expectancy | LearnSMC`,
    description: `${s.description} Expected Win Rate: ${s.expectedWinRate}, Average RR: ${s.avgRR}.`,
    canonical: targetUrl,
    heading: s.title,
    subheading: 'Quantitative Statistical Edge & Expectancy Model',
    badge: `${s.avgRR} • Expectancy`,
    schemaJson: {
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      'name': s.title,
      'applicationCategory': 'Quantitative Finance Research'
    },
    bodyHtml: `
      <article style="line-height: 1.7; color: #435b50;">
        <p style="font-size: 1rem; color: #121c32; margin-bottom: 1.25rem;">${escapeHtml(s.description)}</p>

        <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 1rem; margin-bottom: 1.75rem;">
          <div style="background: rgba(34,59,53,0.03); border: 1px solid rgba(34,59,53,0.08); border-radius: 8px; padding: 1rem; text-align: center;">
            <div style="font-size: 0.75rem; font-family: monospace; color: #4f5d75;">Expected Win Rate</div>
            <div style="font-size: 1.5rem; font-weight: bold; color: #25734f; margin-top: 0.25rem;">${s.expectedWinRate}</div>
          </div>
          <div style="background: rgba(34,59,53,0.03); border: 1px solid rgba(34,59,53,0.08); border-radius: 8px; padding: 1rem; text-align: center;">
            <div style="font-size: 0.75rem; font-family: monospace; color: #4f5d75;">Average R-Multiple</div>
            <div style="font-size: 1.5rem; font-weight: bold; color: #23796d; margin-top: 0.25rem;">${s.avgRR}</div>
          </div>
          <div style="background: rgba(34,59,53,0.03); border: 1px solid rgba(34,59,53,0.08); border-radius: 8px; padding: 1rem; text-align: center;">
            <div style="font-size: 0.75rem; font-family: monospace; color: #4f5d75;">Profit Factor Range</div>
            <div style="font-size: 1.5rem; font-weight: bold; color: #705692; margin-top: 0.25rem;">${s.profitFactor}</div>
          </div>
        </div>

        <p style="font-size: 0.85rem; color: #4f5d75;">
          Run Monte Carlo simulations for this strategy in the <a href="/tools/backtest/" style="color: #b34e30;">Backtest Lab</a>.
        </p>
      </article>
    `
  };
});

// 5f. Trading Journal Sections Sub-Routes (/tools/journal/:section/)
const journalSectionRoutes: RouteMeta[] = JOURNAL_SECTIONS.map(s => {
  const targetUrl = `https://learnsmc.xyz/tools/journal/${s.slug}/`;

  return {
    url: targetUrl,
    outputPath: `tools/journal/${s.slug}/index.html`,
    title: `${s.title} — Trading Journal | LearnSMC`,
    description: s.description,
    canonical: targetUrl,
    heading: s.title,
    subheading: 'Institutional Audit & Trade Discipline Logger',
    badge: "Trader's Log",
    schemaJson: {
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      'name': s.title,
      'applicationCategory': 'Trading Journal'
    },
    bodyHtml: `
      <article style="line-height: 1.7; color: #435b50;">
        <p style="font-size: 1rem; color: #121c32; margin-bottom: 1.25rem;">${escapeHtml(s.description)}</p>

        <div style="background: rgba(34,59,53,0.03); border: 1px solid rgba(34,59,53,0.08); border-radius: 8px; padding: 1.25rem; margin-bottom: 1.5rem;">
          <h3 style="color: #23796d; margin-top: 0; font-size: 1.1rem;">The 7-Point Institutional Quality Audit</h3>
          <ul style="padding-left: 1.5rem; line-height: 1.8;">
            <li>1. HTF Daily Bias Aligned with clear liquidity draw</li>
            <li>2. Execution strictly in Discount (Buy) or Premium (Sell)</li>
            <li>3. Obvious liquidity raid of session or daily boundaries</li>
            <li>4. Clean displacement candle breaking structure with full body</li>
            <li>5. Clear Fair Value Gap (FVG) or unmitigated Order Block present</li>
            <li>6. Invalidation stop placed beyond structural raid swing</li>
            <li>7. Execution inside London or New York Killzone time window</li>
          </ul>
        </div>

        <p style="font-size: 0.85rem; color: #4f5d75;">
          Log your executions with automated local storage in the <a href="/tools/journal/" style="color: #23796d;">Institutional Trading Journal</a>.
        </p>
      </article>
    `
  };
});

// 5h. Compare Matrix Sub-Routes (/tools/compare/:slug/)
const compareSubRoutes: RouteMeta[] = conceptComparisons.map(c => {
  const slug = getComparisonSlug(c.id);
  const targetUrl = `https://learnsmc.xyz/tools/compare/${slug}/`;

  return {
    url: targetUrl,
    outputPath: `tools/compare/${slug}/index.html`,
    title: `${c.title} — Compare Matrix | LearnSMC`,
    description: `Key Difference: ${c.keyDifference} Side-by-side technical comparison of ${c.conceptA.name} and ${c.conceptB.name}.`,
    canonical: targetUrl,
    heading: c.title,
    subheading: 'Side-by-Side Microstructure Contrast & Operational Decision Rules',
    badge: 'Side-by-Side Analysis',
    schemaJson: {
      '@context': 'https://schema.org',
      '@type': 'ItemPage',
      'name': c.title,
      'description': c.keyDifference
    },
    bodyHtml: `
      <article style="line-height: 1.7; color: #435b50;">
        <div style="background: rgba(37,101,82, 0.08); border-left: 3px solid #2453ef; padding: 1rem 1.25rem; border-radius: 6px; margin-bottom: 1.5rem;">
          <h3 style="color: #121c32; margin: 0 0 0.5rem 0; font-size: 1.1rem;">The Crucial Operational Distinction</h3>
          <p style="color: #121c32; font-size: 0.95rem; margin: 0;">${escapeHtml(c.keyDifference)}</p>
        </div>

        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; margin-bottom: 1.75rem;">
          <div style="background: rgba(34,59,53,0.03); border: 1px solid rgba(34,59,53,0.08); border-radius: 8px; padding: 1rem;">
            <h4 style="color: #23796d; margin: 0 0 0.5rem 0;">${escapeHtml(c.conceptA.name)}</h4>
            <p style="font-size: 0.85rem; margin-bottom: 0.75rem;">${escapeHtml(c.conceptA.summary)}</p>
            <ul style="padding-left: 1.25rem; margin: 0; font-size: 0.8rem; line-height: 1.5;">
              ${c.conceptA.keyPoints.map(kp => `<li>${escapeHtml(kp)}</li>`).join('')}
            </ul>
          </div>
          <div style="background: rgba(34,59,53,0.03); border: 1px solid rgba(34,59,53,0.08); border-radius: 8px; padding: 1rem;">
            <h4 style="color: #705692; margin: 0 0 0.5rem 0;">${escapeHtml(c.conceptB.name)}</h4>
            <p style="font-size: 0.85rem; margin-bottom: 0.75rem;">${escapeHtml(c.conceptB.summary)}</p>
            <ul style="padding-left: 1.25rem; margin: 0; font-size: 0.8rem; line-height: 1.5;">
              ${c.conceptB.keyPoints.map(kp => `<li>${escapeHtml(kp)}</li>`).join('')}
            </ul>
          </div>
        </div>

        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; margin-bottom: 1.75rem;">
          <div style="background: rgba(244,63,94,0.08); border: 1px solid rgba(244,63,94,0.2); border-radius: 8px; padding: 1rem;">
            <strong style="color: #b44746;">Common Confusion:</strong>
            <p style="margin: 0.5rem 0 0 0; font-size: 0.85rem;">${escapeHtml(c.commonConfusion)}</p>
          </div>
          <div style="background: rgba(16,185,129,0.08); border: 1px solid rgba(16,185,129,0.2); border-radius: 8px; padding: 1rem;">
            <strong style="color: #25734f;">Mechanical Decision Rule:</strong>
            <p style="margin: 0.5rem 0 0 0; font-size: 0.85rem;">${escapeHtml(c.decisionRule)}</p>
          </div>
        </div>

        <p style="font-size: 0.85rem; color: #4f5d75;">
          View all pairings in the <a href="/tools/compare/" style="color: #b44746;">Compare Matrix</a> or search definitions in the <a href="/tools/glossary/" style="color: #23796d;">Concepts Glossary</a>.
        </p>
      </article>
    `
  };
});

// 5i. Mastery Profile Sub-Routes (/tools/profile/roadmap/ & /tools/profile/exams/)
const profileRoadmapRoute: RouteMeta = {
  url: 'https://learnsmc.xyz/tools/profile/roadmap/',
  outputPath: 'tools/profile/roadmap/index.html',
  title: 'Institutional Operator Roadmap — Mastery Profile | LearnSMC',
  description: 'Track progression across Level 0 Foundations, Liquidity, Displacement, PD Arrays, and 2026 Advanced Execution Protocols.',
  canonical: 'https://learnsmc.xyz/tools/profile/roadmap/',
  heading: 'Institutional Trader Curriculum Roadmap',
  subheading: 'Progressive Level 0 through Level 5 Competency Milestones',
  badge: 'Curriculum Roadmap',
  schemaJson: {
    '@context': 'https://schema.org',
    '@type': 'ItemPage',
    'name': 'Mastery Roadmap'
  },
  bodyHtml: `
    <article style="line-height: 1.7; color: #435b50;">
      <p style="font-size: 1rem; color: #121c32; margin-bottom: 1.25rem;">
        The LearnSMC curriculum spans 6 rigorous phases of deliberate practice:
      </p>
      <ul style="padding-left: 1.5rem; line-height: 2;">
        <li><strong>Level 0:</strong> Foundations & Electronic Auction Microstructure (Chapters 1 - 3)</li>
        <li><strong>Level 1:</strong> Market Structure, Swing Mechanics & Liquidity Pools (Chapters 4 - 8)</li>
        <li><strong>Level 2:</strong> Energetic Displacement, Fair Value Gaps & Dealing Range (Chapters 9 - 14)</li>
        <li><strong>Level 3:</strong> Institutional PD Arrays, Breakers & Mitigation Blocks (Chapters 15 - 18)</li>
        <li><strong>Level 4:</strong> Time, Killzones & Daily/Weekly Profiles (Chapters 19 - 21)</li>
        <li><strong>Level 5:</strong> 2026 Smart Money Concepts, ATH Alchemy & Trinity Rules (Chapters 22 - ${publishedChapterCount})</li>
      </ul>
      <p style="font-size: 0.85rem; color: #4f5d75;">
        Test your readiness across these levels in the <a href="/tools/profile/exams/" style="color: #25734f;">Mastery Diagnostic Exams</a>.
      </p>
    </article>
  `
};

const profileExamsRootRoute: RouteMeta = {
  url: 'https://learnsmc.xyz/tools/profile/exams/',
  outputPath: 'tools/profile/exams/index.html',
  title: 'Institutional Diagnostic Exams — Mastery Profile | LearnSMC',
  description: '5 rigorous diagnostic exams evaluating liquidity mechanics, imbalances, order blocks, and 2026 Smart Money execution.',
  canonical: 'https://learnsmc.xyz/tools/profile/exams/',
  heading: 'Institutional Diagnostic Examination Suite',
  subheading: 'Evaluate Your Market Microstructure Knowledge',
  badge: 'Diagnostic Exams',
  schemaJson: {
    '@context': 'https://schema.org',
    '@type': 'Quiz',
    'name': 'Institutional Diagnostic Exams'
  },
  bodyHtml: `
    <article style="line-height: 1.7; color: #435b50;">
      <p style="font-size: 1rem; color: #121c32; margin-bottom: 1.25rem;">
        Benchmark your institutional market understanding with interactive diagnostic assessments:
      </p>
      <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 1rem;">
        ${MASTERY_EXAMS.map(e => `
          <div style="background: rgba(34,59,53,0.03); border: 1px solid rgba(34,59,53,0.08); border-radius: 8px; padding: 1.25rem;">
            <div style="font-size: 0.75rem; font-family: monospace; color: #25734f; margin-bottom: 0.25rem;">${e.level}</div>
            <a href="/tools/profile/exams/${e.slug}/" style="color: #121c32; text-decoration: none; font-weight: bold; font-size: 1rem; display: block; margin-bottom: 0.5rem;">
              ${escapeHtml(e.title)}
            </a>
            <p style="color: #4f5d75; font-size: 0.85rem; margin: 0;">${escapeHtml(e.description)}</p>
          </div>
        `).join('')}
      </div>
    </article>
  `
};

const profileExamDetailRoutes: RouteMeta[] = MASTERY_EXAMS.map(e => {
  const targetUrl = `https://learnsmc.xyz/tools/profile/exams/${e.slug}/`;

  return {
    url: targetUrl,
    outputPath: `tools/profile/exams/${e.slug}/index.html`,
    title: `${e.title} — Mastery Exam | LearnSMC`,
    description: `${e.description} Level: ${e.level}.`,
    canonical: targetUrl,
    heading: e.title,
    subheading: `Level: ${e.level} Diagnostic Assessment`,
    badge: e.level,
    schemaJson: {
      '@context': 'https://schema.org',
      '@type': 'Quiz',
      'name': e.title,
      'description': e.description,
      'educationalLevel': e.level
    },
    bodyHtml: `
      <article style="line-height: 1.7; color: #435b50;">
        <p style="font-size: 1.05rem; color: #121c32; margin-bottom: 1.25rem;">${escapeHtml(e.description)}</p>

        <div style="background: rgba(52,211,153,0.08); border-left: 3px solid #25734f; padding: 1rem 1.25rem; border-radius: 6px; margin-bottom: 1.5rem;">
          <h3 style="color: #121c32; margin: 0 0 0.5rem 0; font-size: 1.1rem;">Exam Parameters</h3>
          <p style="color: #121c32; font-size: 0.95rem; margin: 0;">Passing score: 75% or higher. Evaluates conceptual mastery, operational rules, and invalidation recognition under pressure.</p>
        </div>

        <p style="font-size: 0.85rem; color: #4f5d75;">
          Take this exam with instant scoring in the <a href="/tools/profile/" style="color: #25734f;">Mastery Profile</a>.
        </p>
      </article>
    `
  };
});

// 5j. ICT Delivery Suite Sub-Routes (/tools/delivery-suite/:module/)
const deliverySuiteSubRoutes: RouteMeta[] = DELIVERY_SUITE_MODULES.map(m => {
  const targetUrl = `https://learnsmc.xyz/tools/delivery-suite/${m.slug}/`;

  return {
    url: targetUrl,
    outputPath: `tools/delivery-suite/${m.slug}/index.html`,
    title: `${m.name} — ICT Delivery Suite | LearnSMC`,
    description: m.description,
    canonical: targetUrl,
    heading: m.name,
    subheading: 'Official Precision Institutional Delivery Tool',
    badge: m.badge,
    schemaJson: {
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      'name': m.name,
      'applicationCategory': 'Financial Application'
    },
    bodyHtml: `
      <article style="line-height: 1.7; color: #435b50;">
        <p style="font-size: 1.05rem; color: #121c32; margin-bottom: 1.25rem;">${escapeHtml(m.description)}</p>

        <div style="background: rgba(255,107,122,0.08); border-left: 3px solid #b44746; padding: 1rem 1.25rem; border-radius: 6px; margin-bottom: 1.5rem;">
          <h3 style="color: #121c32; margin: 0 0 0.5rem 0; font-size: 1.1rem;">Mathematical &amp; Algorithmic Foundation</h3>
          <p style="color: #121c32; font-size: 0.95rem; margin: 0;">Derived from the canonical algorithms of Inner Circle Trader delivery mechanics. Time and price must synchronize for highest expectancy setups.</p>
        </div>

        <p style="font-size: 0.85rem; color: #4f5d75;">
          Access the live interactive calculator in the <a href="/tools/delivery-suite/" style="color: #b44746;">ICT Delivery Suite</a>.
        </p>
      </article>
    `
  };
});

// 5b. Multi-Tier Dynamic Glossary Categories: /tools/glossary/:category/
const glossaryCategoryRoutes: RouteMeta[] = GLOSSARY_CATEGORIES.map(cat => {
  const catConcepts = ictConcepts.filter(c => c.category === cat.id);
  return {
    url: `https://learnsmc.xyz/tools/glossary/${cat.slug}/`,
    outputPath: `tools/glossary/${cat.slug}/index.html`,
    title: cat.metaTitle,
    description: cat.metaDescription,
    canonical: `https://learnsmc.xyz/tools/glossary/${cat.slug}/`,
    heading: cat.name,
    subheading: cat.description,
    badge: `${cat.badge} • Category`,
    bodyHtml: `
      <section style="margin-bottom: 2rem;">
        <h2 style="font-size: 1.3rem; color: #121c32; margin-bottom: 0.75rem;">${escapeHtml(cat.name)} Topics (${catConcepts.length})</h2>
        <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 1rem;">
          ${catConcepts.map(c => {
            const mapping = CONCEPT_SLUG_MAP[c.id];
            const cSlug = mapping?.slug || c.id.replace(/_/g, '-');
            return `
              <a href="/tools/glossary/${cat.slug}/${cSlug}/" style="background: rgba(34,59,53,0.03); border: 1px solid rgba(34,59,53,0.08); border-radius: 8px; padding: 1rem; text-decoration: none; color: inherit;">
                <div style="font-weight: bold; color: #23796d; margin-bottom: 0.25rem;">${escapeHtml(c.name)}</div>
                <p style="margin: 0; font-size: 0.8rem; color: #4f5d75;">${escapeHtml(c.shortDefinition)}</p>
              </a>
            `;
          }).join('\n')}
        </div>
      </section>
    `
  };
});

// 5c. Multi-Tier Dynamic Glossary Concepts: /tools/glossary/:category/:concept/
const glossaryConceptRoutes: RouteMeta[] = ictConcepts.map(c => {
  const mapping = CONCEPT_SLUG_MAP[c.id];
  const catSlug = mapping?.categorySlug || 'foundations';
  const cSlug = mapping?.slug || c.id.replace(/_/g, '-');
  const canonicalUrl = `https://learnsmc.xyz/tools/glossary/${catSlug}/${cSlug}/`;

  return {
    url: canonicalUrl,
    outputPath: `tools/glossary/${catSlug}/${cSlug}/index.html`,
    title: mapping?.metaTitle || `${c.name} — ICT Institutional Glossary | LearnSMC`,
    description: mapping?.metaDescription || c.shortDefinition,
    canonical: canonicalUrl,
    heading: c.name,
    subheading: c.shortDefinition,
    badge: `${c.category} • ICT Framework`,
    bodyHtml: `
      <article style="line-height: 1.7; color: #435b50;">
        <section style="margin-bottom: 1.5rem;">
          <h3 style="color: #23796d; font-size: 1.1rem; margin-bottom: 0.5rem;">1. Mechanism &amp; Operational Logic</h3>
          <p><strong style="color: #121c32;">Why It Exists:</strong> ${escapeHtml(c.whyItExists)}</p>
          <p><strong style="color: #121c32;">Problem It Solves:</strong> ${escapeHtml(c.problemItSolves)}</p>
          <p><strong style="color: #121c32;">How It Forms:</strong> ${escapeHtml(c.howItForms)}</p>
        </section>
        <section style="margin-bottom: 1.5rem;">
          <h3 style="color: #2453ef; font-size: 1.1rem; margin-bottom: 0.5rem;">2. Visual Anatomy &amp; Identification Rules</h3>
          <p>${escapeHtml(c.chartAnatomy)}</p>
          <ul style="padding-left: 1.5rem; margin-top: 0.5rem;">
            ${(c.identificationRules || []).map(r => `<li>${escapeHtml(r)}</li>`).join('')}
          </ul>
        </section>
        <section style="margin-bottom: 1.5rem;">
          <h3 style="color: #94631f; font-size: 1.1rem; margin-bottom: 0.5rem;">3. Mechanical Invalidation Threshold</h3>
          <p>${escapeHtml(c.invalidationCriteria)}</p>
        </section>
      </article>
    `
  };
});

// 5d. Consolidated glossary sub-concepts are 301-redirected rather than rendered as indexable pages.

// Combine Hub, Tool, and Dynamic Glossary pages
allRoutes.push(homePage);
allRoutes.push(...legalPages);
allRoutes.push(curriculumHubPage);
allRoutes.push(masoodHubPage);
allRoutes.push(...masoodSubPages);
allRoutes.push(...workbenchTools);
allRoutes.push(...masterclassCategoryRoutes);
allRoutes.push(...masterclassModuleRoutes);
allRoutes.push(...journalSectionRoutes);
allRoutes.push(...compareSubRoutes);
allRoutes.push(profileRoadmapRoute);
allRoutes.push(profileExamsRootRoute);
allRoutes.push(...profileExamDetailRoutes);
allRoutes.push(...glossaryCategoryRoutes);
allRoutes.push(...glossaryConceptRoutes);

// 6. Process All Published Chapters at Canonical /learn/:slug/
for (const ch of textbookChapters) {
  const chapterRoute: RouteMeta = {
    url: getLessonCanonicalUrl(ch.slug),
    outputPath: `learn/${ch.slug}/index.html`,
    title: `${ch.title} — Chapter ${ch.id} | LearnSMC`,
    description: `Master ${ch.title} (${ch.part}). ${ch.summary.slice(0, 2).join(' ')} In-depth institutional notes, diagrams, and rules.`,
    canonical: getLessonCanonicalUrl(ch.slug),
    heading: `Chapter ${ch.id}: ${ch.title}`,
    subheading: `${ch.part} · Level ${ch.level} Institutional Module`,
    badge: `Chapter ${ch.id} · ${ch.part}`,
    schemaJson: ch.status==='in-progress'?undefined:{
      '@context': 'https://schema.org',
      '@type': 'LearningResource',
      'name': `Chapter ${ch.id}: ${ch.title}`,
      'description': ch.summary[0] || ch.title,
      'learningResourceType': 'Lesson',
      'educationalLevel': `Level ${ch.level}`,
      'isPartOf': {
        '@type': 'Course',
        'name': 'LearnSMC Institutional Trading Curriculum',
        'url': 'https://learnsmc.xyz/curriculum/'
      }
    },
    bodyHtml: `
      <section style="margin-bottom: 2rem;">
        <blockquote style="border-left: 3px solid #2453ef; padding-left: 1rem; margin: 0 0 1.5rem 0; font-style: italic; color: #4f5d75;">
          ${escapeHtml(ch.quote)}
        </blockquote>
        <h2 style="font-size: 1.35rem; color: #121c32; margin-bottom: 0.75rem;">Chapter Executive Summary</h2>
        <ul style="padding-left: 1.5rem; margin-bottom: 1.5rem; line-height: 1.8; color: #435b50;">
          ${ch.summary.map(s => `<li>${escapeHtml(s)}</li>`).join('')}
        </ul>
      </section>

      <section style="margin-bottom: 2rem;">
        <h2 style="font-size: 1.35rem; color: #121c32; margin-bottom: 0.75rem;">Core Vocabulary & Key Terms</h2>
        <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 1rem; margin-bottom: 1.5rem;">
          ${ch.keyTerms.map(kt => `
            <div style="background: rgba(34,59,53,0.03); border: 1px solid rgba(34,59,53,0.08); border-radius: 8px; padding: 1rem;">
              <div style="font-weight: bold; color: #705692; font-family: monospace; margin-bottom: 0.25rem;">${escapeHtml(kt.term)}</div>
              <div style="color: #435b50; font-size: 0.85rem; line-height: 1.5;">${escapeHtml(kt.definition)}</div>
            </div>
          `).join('')}
        </div>
      </section>

      <section style="margin-bottom: 2rem;">
        <h2 style="font-size: 1.35rem; color: #121c32; margin-bottom: 0.75rem;">Detailed Lesson Sections</h2>
        ${ch.sections.map((sec, idx) => `
          <div style="border-top: 1px solid rgba(34,59,53,0.06); padding-top: 1.25rem; margin-top: 1.25rem;">
            <h3 style="color: #121c32; font-size: 1.15rem; margin-bottom: 0.5rem;">${escapeHtml(sec.title)}</h3>
            ${lessonParagraphs(sec.content).map(paragraph => `<p data-lesson-content style="color: #435b50; line-height: 1.7; margin-bottom: 0.75rem;">${renderContextualText(paragraph, getLessonPath(ch.slug))}</p>`).join('')}
            ${sec.keyTakeaway ? `
              <div style="background: rgba(37,101,82, 0.08); border-left: 3px solid #705692; padding: 0.75rem 1rem; border-radius: 4px; font-size: 0.85rem; color: #121c32;">
                <strong style="color: #405a98;">Key Takeaway:</strong> ${escapeHtml(sec.keyTakeaway)}
              </div>
            ` : ''}
          </div>
        `).join('')}
      </section>


    `
  };

  allRoutes.push(chapterRoute);
}

// 7. Process Masood Lectures at /masood/lectures/:id/
const allMasoodLectures = masoodPlaylistsData.flatMap(p => p.lectures);
for (const lec of allMasoodLectures) {
  const lectureRoute: RouteMeta = {
    url: `https://learnsmc.xyz/masood/lectures/${lec.id}/`,
    outputPath: `masood/lectures/${lec.id}/index.html`,
    title: `${lec.title} — Trader Abdullah Masood | LearnSMC`,
    description: `${lec.shortSummary} Comprehensive video analysis, checklists, and institutional trading rules by Trader Abdullah Masood.`,
    canonical: `https://learnsmc.xyz/masood/lectures/${lec.id}/`,
    heading: `${lec.title}`,
    subheading: `Lecture ${lec.lectureNumber} · Trader Abdullah Masood Curriculum`,
    badge: `Lecture ${lec.lectureNumber} · ${lec.playlistType.toUpperCase()}`,
    bodyHtml: `
      <section style="margin-bottom: 2rem;">
        <h2 style="font-size: 1.35rem; color: #121c32; margin-bottom: 0.75rem;">Executive Summary</h2>
        <p style="color: #435b50; line-height: 1.7; margin-bottom: 1.5rem;">${escapeHtml(lec.shortSummary)}</p>

        <h3 style="font-size: 1.15rem; color: #121c32; margin-bottom: 0.5rem;">Core Institutional Rules</h3>
        <ul style="padding-left: 1.5rem; margin-bottom: 1.5rem; line-height: 1.8; color: #435b50;">
          ${lec.coreRules.map(r => `<li>${escapeHtml(r)}</li>`).join('')}
        </ul>

        <h3 style="font-size: 1.15rem; color: #121c32; margin-bottom: 0.5rem;">Key Takeaways</h3>
        <ul style="padding-left: 1.5rem; margin-bottom: 1.5rem; line-height: 1.8; color: #435b50;">
          ${lec.keyTakeaways.map(t => `<li>${escapeHtml(t)}</li>`).join('')}
        </ul>

        ${lec.tradingChecklist ? `
          <h3 style="font-size: 1.15rem; color: #121c32; margin-bottom: 0.5rem;">Pre-Flight Execution Checklist</h3>
          <ul style="padding-left: 1.5rem; margin-bottom: 1.5rem; line-height: 1.8; color: #435b50;">
            ${lec.tradingChecklist.map(c => `<li>${escapeHtml(c)}</li>`).join('')}
          </ul>
        ` : ''}

        ${lec.youtubeId ? `
          <div style="margin-top: 1.5rem;">
            <a href="https://www.youtube.com/watch?v=${lec.youtubeId}" target="_blank" rel="noopener noreferrer" style="display: inline-flex; align-items: center; gap: 0.5rem; padding: 0.65rem 1.25rem; background: #E11D48; color: #ffffff; text-decoration: none; border-radius: 8px; font-weight: bold; font-size: 0.85rem;">
              Watch Lecture on YouTube &rarr;
            </a>
          </div>
        ` : ''}
      </section>
    `
  };

  allRoutes.push(lectureRoute);
}

// 8. Generate 404 Not Found Page (Noindex)
const notFoundPage: RouteMeta = {
  url: 'https://learnsmc.xyz/404',
  outputPath: '404.html',
  title: '404 - Module Not Found | LearnSMC',
  description: `The requested trading module, chapter, or practice lab tool does not exist. Explore the ${publishedChapterCount}-chapter institutional curriculum on LearnSMC.`,
  canonical: 'https://learnsmc.xyz/404',
  heading: 'HTTP 404 // Module Not Found',
  subheading: 'The requested path does not match any published ICT textbook chapter or practice lab tool.',
  badge: 'Status: 404 Not Found',
  isNoindex: true,
  bodyHtml: `
    <div style="text-align: center; padding: 2rem 1rem;">
      <p style="font-size: 1.1rem; color: #4f5d75; margin-bottom: 2rem;">
        The requested URL was not found on LearnSMC.
      </p>
      <div style="display: flex; justify-content: center; gap: 1rem; flex-wrap: wrap;">
        <a href="/curriculum/" style="display: inline-block; padding: 0.75rem 1.5rem; background: #2453ef; color: #ffffff; text-decoration: none; border-radius: 8px; font-weight: bold; font-size: 0.9rem;">
          View ${publishedChapterCount} Curriculum Chapters &rarr;
        </a>
        <a href="/" style="display: inline-block; padding: 0.75rem 1.5rem; background: rgba(34,59,53,0.06); color: #4f5d75; text-decoration: none; border-radius: 8px; font-weight: bold; font-size: 0.9rem; border: 1px solid rgba(34,59,53,0.12);">
          Return to Homepage
        </a>
      </div>
    </div>
  `
};

allRoutes.push(...articlePages(projectRoot, distDir));

console.log(`Starting static prerendering for ${allRoutes.length} canonical routes...`);

// Render and write all canonical routes
prepareRoutes(allRoutes);
for (const route of allRoutes) {
  enrichRoute(route, allRoutes);
  const filePath = path.resolve(distDir, route.outputPath);
  const dirPath = path.dirname(filePath);
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }

  const pageHtml = generatePrerenderedHtml(route);
  fs.writeFileSync(filePath, pageHtml, 'utf-8');

  // Track sitemap entry for indexable pages
  if (!route.isNoindex) {
    let priority = '0.7';
    let changefreq = 'monthly';

    if (route.outputPath === 'index.html' || route.url === 'https://learnsmc.xyz/') {
      priority = '1.0';
      changefreq = 'weekly';
    } else if (route.outputPath.startsWith('learn/')) {
      priority = '0.9';
      changefreq = 'weekly';
    } else if (route.outputPath.startsWith('curriculum/') || route.outputPath.startsWith('masood/')) {
      priority = '0.8';
      changefreq = 'weekly';
    } else if (route.outputPath.startsWith('tools/glossary/')) {
      priority = '0.85';
      changefreq = 'weekly';
    } else if (route.outputPath.startsWith('tools/')) {
      priority = '0.8';
      changefreq = 'weekly';
    }

    sitemapUrls.push({
      loc: route.url,
      changefreq,
      priority
    });
  }
}

// Write 404 page
const notFoundHtml = generatePrerenderedHtml(notFoundPage);
fs.writeFileSync(path.resolve(distDir, '404.html'), notFoundHtml, 'utf-8');

console.log('✓ Generated 404.html for static hosting fallback');

// 9. Generate Legacy Backward Compatibility Routes (/chapter/:id/index.html & /chapter/index.html)
// Pointing canonical to /learn/:slug/ with instant client redirect
for (const ch of textbookChapters) {
  const legacyDir = path.resolve(distDir, `chapter/${ch.id}`);
  if (!fs.existsSync(legacyDir)) {
    fs.mkdirSync(legacyDir, { recursive: true });
  }

  const legacyHtml = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <title>${escapeHtml(ch.title)} | LearnSMC</title>
    <link rel="canonical" href="${getLessonCanonicalUrl(ch.slug)}" />
    <meta http-equiv="refresh" content="0; url=${getLessonPath(ch.slug)}" />
    <script>window.location.replace('${getLessonPath(ch.slug)}');</script>
  </head>
  <body style="background: #ffffff; color: #121c32; font-family: sans-serif; padding: 2rem; text-align: center;">
    <p>Navigating to Chapter ${ch.id}: <a href="${getLessonPath(ch.slug)}" style="color: #23796d;">${escapeHtml(ch.title)}</a>...</p>
  </body>
</html>`;

  fs.writeFileSync(path.resolve(legacyDir, 'index.html'), legacyHtml, 'utf-8');
}

// Fallback /chapter/index.html and /learn/index.html pointing to /curriculum/
for (const rootDir of ['chapter', 'learn', 'ur/learn']) {
  const isUrdu = rootDir.startsWith('ur/');
  const target = isUrdu ? '/ur/curriculum/' : '/curriculum/';
  const dir = path.resolve(distDir, rootDir);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  const htmlRedirect = `<!doctype html>
<html lang="${isUrdu ? 'ur' : 'en'}"${isUrdu ? ' dir="rtl"' : ''}>
  <head>
    <meta charset="UTF-8" />
    <title>Curriculum — ${publishedChapterCount} Chapters | LearnSMC</title>
    <meta name="robots" content="noindex, follow" />
    <link rel="canonical" href="https://learnsmc.xyz${target}" />
    <meta http-equiv="refresh" content="0; url=${target}" />
    <script>window.location.replace('${target}');</script>
  </head>
  <body style="background: #ffffff; color: #121c32; font-family: sans-serif; padding: 2rem; text-align: center;">
    <p>Navigating to Curriculum: <a href="${target}" style="color: #23796d;">Curriculum</a>...</p>
  </body>
</html>`;
  fs.writeFileSync(path.resolve(dir, 'index.html'), htmlRedirect, 'utf-8');
}

// 9b. Legacy Redirect for /tools/concepts/ -> /tools/glossary/
const legacyConceptsDir = path.resolve(distDir, 'tools/concepts');
if (!fs.existsSync(legacyConceptsDir)) {
  fs.mkdirSync(legacyConceptsDir, { recursive: true });
}
const legacyConceptsHtml = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <title>Concepts Glossary | LearnSMC</title>
    <link rel="canonical" href="https://learnsmc.xyz/tools/glossary/" />
    <meta http-equiv="refresh" content="0; url=/tools/glossary/" />
    <script>window.location.replace('/tools/glossary/');</script>
  </head>
  <body style="background: #ffffff; color: #121c32; font-family: sans-serif; padding: 2rem; text-align: center;">
    <p>Navigating to Glossary: <a href="/tools/glossary/" style="color: #23796d;">Glossary</a>...</p>
  </body>
</html>`;
fs.writeFileSync(path.resolve(legacyConceptsDir, 'index.html'), legacyConceptsHtml, 'utf-8');

// 9c. Legacy Redirect for /workbench/ -> /tools/
// 9c. Legacy Redirect for /workbench/ -> /tools/
const legacyWorkbenchDir = path.resolve(distDir, 'workbench');
if (!fs.existsSync(legacyWorkbenchDir)) {
  fs.mkdirSync(legacyWorkbenchDir, { recursive: true });
}
const legacyWorkbenchHtml = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <title>Practice Lab | LearnSMC</title>
    <link rel="canonical" href="https://learnsmc.xyz/tools/" />
    <meta http-equiv="refresh" content="0; url=/tools/" />
    <script>window.location.replace('/tools/');</script>
  </head>
  <body style="background: #ffffff; color: #121c32; font-family: sans-serif; padding: 2rem; text-align: center;">
    <p>Navigating to Practice Lab: <a href="/tools/" style="color: #23796d;">Practice Lab</a>...</p>
  </body>
</html>`;
fs.writeFileSync(path.resolve(legacyWorkbenchDir, 'index.html'), legacyWorkbenchHtml, 'utf-8');

// 9d. Legacy / Alternative Aliases:
// /tools/graph/ -> /tools/knowledge-graph/
// /tools/dashboard/ -> /tools/profile/
// /tools/ict-suite/ & /tools/ict_suite/ -> /tools/delivery-suite/
const aliasMappings = [
  ...Object.entries(retiredGraphAliases).map(([from, toUrl]) => ({ fromDir: from.slice(1,-1), toUrl, title: 'Knowledge Graph' })),
  { fromDir: 'tools/graph', toUrl: '/tools/knowledge-graph/', title: 'Knowledge Graph' },
  { fromDir: 'tools/dashboard', toUrl: '/tools/profile/', title: 'Mastery Profile' },
  { fromDir: 'tools/ict-suite', toUrl: '/tools/delivery-suite/', title: 'ICT Delivery Suite' },
  { fromDir: 'tools/ict_suite', toUrl: '/tools/delivery-suite/', title: 'ICT Delivery Suite' }
];

for (const alias of aliasMappings) {
  const aliasDir = path.resolve(distDir, alias.fromDir);
  if (!fs.existsSync(aliasDir)) {
    fs.mkdirSync(aliasDir, { recursive: true });
  }
  const aliasHtml = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <title>${alias.title} | LearnSMC</title>
    <link rel="canonical" href="https://learnsmc.xyz${alias.toUrl}" />
    <meta http-equiv="refresh" content="0; url=${alias.toUrl}" />
    <script>window.location.replace('${alias.toUrl}');</script>
  </head>
  <body style="background: #ffffff; color: #121c32; font-family: sans-serif; padding: 2rem; text-align: center;">
    <p>Redirecting to <a href="${alias.toUrl}" style="color: #23796d;">${alias.title}</a>...</p>
  </body>
</html>`;
  fs.writeFileSync(path.resolve(aliasDir, 'index.html'), aliasHtml, 'utf-8');
}

console.log(`✓ Generated ${textbookChapters.length} legacy /chapter/:id redirect aliases + /chapter root fallback + /tools/concepts & tool aliases`);

// 10. Generate Complete XML Sitemap
// Ensure homepage is first
const finalSitemapUrls = [
  {
    loc: 'https://learnsmc.xyz/',
    changefreq: 'weekly',
    priority: '1.0'
  },
  ...sitemapUrls.filter(u => u.loc !== 'https://learnsmc.xyz/')
];

const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${finalSitemapUrls.map(u => `  <url>
    <loc>${u.loc}</loc>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`).join('\n')}
</urlset>`;

const distSitemapPath = path.resolve(distDir, 'sitemap.xml');
const publicSitemapPath = path.resolve(projectRoot, 'public', 'sitemap.xml');

fs.writeFileSync(distSitemapPath, sitemapXml, 'utf-8');


console.log(`✓ Generated sitemap.xml with ${finalSitemapUrls.length} verified canonical URLs`);

// 11. Generate Edge Redirects (_redirects for Cloudflare Pages and Netlify)
const redirectsLines: string[] = [
  '# ====================================================================',
  '# Cloudflare Pages & Netlify Edge Redirects',
  '# HTTP 301 Permanent Redirects: Legacy Chapter URLs -> Canonical Lessons',
  '# ====================================================================',
  '',
];

for (const ch of textbookChapters) {
  redirectsLines.push(`/chapter/${ch.id}     ${curriculumTarget(getLessonPath(ch.slug))||getLessonPath(ch.slug)}    301`);
  redirectsLines.push(`/chapter/${ch.id}/    ${curriculumTarget(getLessonPath(ch.slug))||getLessonPath(ch.slug)}    301`);
}

redirectsLines.push('');
redirectsLines.push('# Legacy /chapter and /learn roots and invalid identifier fallbacks');
redirectsLines.push('/learn            /curriculum/          301');
redirectsLines.push('/learn/           /curriculum/          301');
redirectsLines.push('/chapter          /curriculum/          301');
redirectsLines.push('/chapter/         /curriculum/          301');
redirectsLines.push('/chapter/*        /curriculum/          301');
redirectsLines.push('');
redirectsLines.push('# Curriculum phase 1: approved content-preserving migrations');
for(const [old,target] of Object.entries(curriculumRedirects))for(const prefix of ['']){redirectsLines.push(`${prefix}${old} ${prefix}${target} 301`);redirectsLines.push(`${prefix}${old.slice(0,-1)} ${prefix}${target} 301`);}
redirectsLines.push('# Workbench & Glossary route migrations');
redirectsLines.push('/workbench          /tools/               301');
redirectsLines.push('/workbench/         /tools/               301');
redirectsLines.push('/tools/concepts     /tools/glossary/      301');
redirectsLines.push('/tools/concepts/    /tools/glossary/      301');
redirectsLines.push('/tools/concepts/*   /tools/glossary/      301');
redirectsLines.push('/tools/graph        /tools/knowledge-graph/  301');
redirectsLines.push('/tools/graph/       /tools/knowledge-graph/  301');
redirectsLines.push('/tools/graph/*      /tools/knowledge-graph/  301');
redirectsLines.push('/tools/dashboard    /tools/profile/       301');
redirectsLines.push('/tools/dashboard/   /tools/profile/       301');
redirectsLines.push('/tools/dashboard/*  /tools/profile/       301');
redirectsLines.push('/tools/mastery-profile  /tools/profile/   301');
redirectsLines.push('/tools/mastery-profile/ /tools/profile/   301');
redirectsLines.push('/tools/mastery-profile/* /tools/profile/  301');
redirectsLines.push('/tools/ict_suite    /tools/delivery-suite/ 301');
redirectsLines.push('/tools/ict_suite/   /tools/delivery-suite/ 301');
redirectsLines.push('/tools/ict_suite/*  /tools/delivery-suite/ 301');
redirectsLines.push('/tools/delivery-suite/learning-path   /curriculum/     301');
redirectsLines.push('/tools/delivery-suite/learning-path/  /curriculum/     301');
redirectsLines.push('/tools/simulator      /tools/backtest/       301');
redirectsLines.push('/tools/simulator/     /tools/backtest/       301');
redirectsLines.push('/tools/simulator/*    /tools/backtest/       301');
redirectsLines.push('');
// Missing documents use the generated 404 page. No success-status SPA catch-all.
for (const [from, to] of Object.entries(canonicalAliases)) {
  redirectsLines.push(`${from} ${to} 301`, `${from.slice(0, -1)} ${to} 301`);
}
for (const [from, to] of Object.entries(GLOSSARY_SUBCONCEPT_REDIRECTS)) {
  redirectsLines.push(`${from} ${to} 301`, `${from.slice(0, -1)} ${to} 301`);
}
// Cloudflare deduplicates by source path, not by the full formatted line.
const redirectTargets = new Map<string, string>();
const uniqueRedirectLines = redirectsLines.filter(line => {
  const parts = line.trim().split(/\s+/);
  if (!parts[0]?.startsWith('/') || parts.length !== 3) return true;
  const [source, target, status] = parts;
  const destination = `${target} ${status}`;
  if (redirectTargets.has(source)) {
    if (redirectTargets.get(source) !== destination) throw new Error(`Conflicting redirect for ${source}`);
    return false;
  }
  redirectTargets.set(source, destination);
  return true;
});
const redirectsContent = orderRedirectRules(uniqueRedirectLines.join('\n'));
fs.writeFileSync(path.resolve(distDir, '_redirects'), redirectsContent, 'utf-8');

console.log(`✓ Generated _redirects with ${textbookChapters.length * 2 + 17} legacy 301 rules`);

console.log('✓ Prerendering and SEO build completed successfully!');

fs.writeFileSync(path.resolve(distDir, 'seo-manifest.json'), JSON.stringify(allRoutes.map(r => ({
  path: new URL(r.canonical).pathname, title: r.title, description: r.description,
  outputPath: r.outputPath, indexable: !r.isNoindex,
})), null, 2));

// Optional AI orientation files, not a substitute for indexing or robots rules.
const llms = '# LearnSMC\n\n> Independent ICT and Smart Money Concepts study notes by Umer. Education is not investment advice or proof of future performance.\n\n## Main sections\n\n' +
  ['/curriculum/', '/masood/', '/tools/chartlab/', '/tools/delivery-suite/', '/tools/backtest/', '/tools/glossary/', '/tools/compare/', '/about/', '/contact/', '/disclaimer/'].map(p => {
    const r = allRoutes.find(r => new URL(r.canonical).pathname === p)!;
    return `- [${r.heading}](${r.canonical}): ${r.description}`;
  }).join('\n') + '\n\n## Attribution\n\nWritten notes: Umer. Linked videos retain their original authorship; linking does not imply endorsement or review. Canonical HTML pages are the primary source.\n';
fs.writeFileSync(path.join(distDir, 'llms.txt'), llms);
fs.writeFileSync(path.join(distDir, 'llms-full.txt'), llms + '\n## Published page directory\n\n' + allRoutes.filter(r => !r.isNoindex).map(r => `- [${r.heading}](${r.canonical}): ${r.description}`).join('\n') + '\n');

// Only completed language editions enter the public sitemap. Review builds remain noindex.
if (URDU_PUBLISHED || process.env.URDU_FULL_PREVIEW === 'true') generateUrduPages(distDir, allRoutes);
generateSocialCards(distDir);
normaliseCurriculumLinks(distDir);
minifyInlineDocuments(distDir);
applySitemapDates(distDir);
splitCurriculumSitemap(distDir);

function normaliseCurriculumLinks(dir:string){
 const walk=(d:string):string[]=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(d,e.name)):[path.join(d,e.name)]);
 for(const file of walk(dir).filter(f=>f.endsWith('.html'))){let html=fs.readFileSync(file,'utf8');html=html.replace(/href="([^"<>]+)"/g,(_all,value)=>'href="'+curriculumHref(value)+'"');html=html.replace(/(<link\b[^>]*rel="canonical"[^>]*href=")([^"#]*)(?:#[^"]*)?("[^>]*>)/g,'$1$2$3');fs.writeFileSync(file,html);}
}

for(const [old,target] of Object.entries(curriculumRedirects))for(const prefix of ['','/ur']){const file=path.join(distDir,prefix+old,'index.html'),destination=prefix+target;fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,`<!doctype html><html lang="${prefix?'ur':'en'}"${prefix?' dir="rtl"':''}><head><meta charset="utf-8"><meta name="robots" content="noindex,follow"><link rel="canonical" href="https://learnsmc.xyz${destination.split('#')[0]}"><meta http-equiv="refresh" content="0;url=${destination}"><title>${prefix?'سبق نئی جگہ منتقل ہو گیا ہے':'Lesson moved'} | LearnSMC</title></head><body><a href="${destination}">${prefix?'نئے مقام پر سبق پڑھیں':'Read the lesson at its new location'}</a><script>location.replace(${JSON.stringify(destination)})</script></body></html>`);}
