import type { Article } from './articles';

let articleModules: Record<string, () => Promise<{ default: Article }>> = {};
try {
  articleModules = import.meta.glob<{ default: Article }>('./articles-by-slug/*.json');
} catch {
  articleModules = {};
}
const loadedArticles = new Map<string, Article>();

export function registerArticleSync(article: Article): void {
  loadedArticles.set(article.slug, article);
}

export function getLoadedArticle(slug?: string): Article | undefined {
  return slug ? loadedArticles.get(slug) : undefined;
}

export async function loadArticleBySlug(slug?: string): Promise<Article | undefined> {
  if (!slug || slug === 'history') return undefined;
  const cached = loadedArticles.get(slug);
  if (cached) return cached;
  const loader = articleModules[`./articles-by-slug/${slug}.json`];
  if (!loader) return undefined;
  const mod = await loader();
  loadedArticles.set(slug, mod.default);
  return mod.default;
}
