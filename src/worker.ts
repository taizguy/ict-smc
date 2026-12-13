import {curriculumTarget,canonicalChapterId} from './utils/curriculumMigration';
import { retiredGraphTarget } from './utils/knowledgeGraphRoutes';
import { GLOSSARY_SUBCONCEPT_REDIRECTS } from './utils/glossaryRoutes';
import { chapterCatalog } from './data/catalog.generated';
import { localeFromPath, localizedHref, withoutLocale } from './i18n/locale';
import { URDU_PUBLISHED } from './i18n/release';
import { mentorshipTracks } from './data/mentorshipTracks';

interface R2ObjectBodyLike {
  body: ReadableStream | null;
}

interface R2BucketLike {
  get: (key: string) => Promise<R2ObjectBodyLike | null>;
}

interface Env {
  ASSETS: { fetch: (request: Request) => Promise<Response> };
  MARKET_DATA?: R2BucketLike;
}

async function fetchStatic404(
  assetPath: '/404' | '/ur/404',
  url: URL,
  request: Request,
  env: Env,
  extraHeaders?: Record<string, string>,
): Promise<Response> {
  let page = await env.ASSETS.fetch(new Request(new URL(assetPath, url), request));
  if (page.status >= 300 && page.status < 400) {
    const location = page.headers.get('location');
    if (location) {
      page = await env.ASSETS.fetch(new Request(new URL(location, url), request));
    }
  }
  const headers = new Headers(page.headers);
  headers.delete('location');
  headers.set('X-Robots-Tag', 'noindex');
  if (extraHeaders) {
    for (const [key, value] of Object.entries(extraHeaders)) headers.set(key, value);
  }
  return new Response(request.method === 'HEAD' ? null : page.body, { status: 404, headers });
}

/** Normalize documents at the edge; static assets and missing pages retain their real statuses. */
export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const needsHostRedirect = url.hostname === 'www.learnsmc.xyz' || (url.hostname === 'learnsmc.xyz' && url.protocol !== 'https:');
    if (needsHostRedirect) {
      url.hostname = 'learnsmc.xyz';
      url.protocol = 'https:';
    }
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      return needsHostRedirect ? Response.redirect(url.href, 301) : env.ASSETS.fetch(request);
    }
    if (url.pathname.startsWith('/data/ndx100/') && env.MARKET_DATA) {
      const key = url.pathname.replace(/^\/+/, '');
      const obj = await env.MARKET_DATA.get(key);
      if (obj) {
        const isManifest = key.endsWith('/manifest.json');
        return new Response(request.method === 'HEAD' ? null : obj.body, {
          status: 200,
          headers: {
            'Content-Type': 'application/json; charset=utf-8',
            'Access-Control-Allow-Origin': '*',
            'Cache-Control': isManifest
              ? 'public, max-age=300'
              : 'public, max-age=31536000, immutable',
          },
        });
      }
    }
    const original = url.pathname;
    const lowerOriginal = original.toLowerCase();
    if (lowerOriginal === '/index.html' || lowerOriginal === '/ur/index.html') {
      url.pathname = lowerOriginal === '/ur/index.html' ? '/ur/' : '/';
      return Response.redirect(url.href, 301);
    }
    const documentPath = !/\.[a-z0-9]{2,5}$/i.test(original);
    if (documentPath) {
      url.pathname = original.replace(/\/{2,}/g, '/').toLowerCase();
      if (!url.pathname.endsWith('/')) url.pathname += '/';
    }
    const locale = URDU_PUBLISHED ? localeFromPath(url.pathname) : 'en';
    const routePath = locale === 'ur' ? withoutLocale(url.pathname) : url.pathname;
    const exactAliases: Record<string, string> = {
      '/learn/': '/curriculum/',
      '/chapter/': '/curriculum/',
      '/workbench/': '/tools/',
      '/tools/concepts/': '/tools/glossary/',
      '/tools/graph/': '/tools/knowledge-graph/',
      '/tools/dashboard/': '/tools/profile/',
      '/tools/mastery-profile/': '/tools/profile/',
      '/tools/ict_suite/': '/tools/delivery-suite/',
      '/tools/ict-suite/': '/tools/delivery-suite/',
      '/tools/delivery-suite/learning-path/': '/curriculum/',
      '/masood/lectures/': '/masood/',
      '/masood/bias_calc/': '/masood/bias-calculator/',
      '/masood/rules/': '/masood/golden-rules/',
      ...GLOSSARY_SUBCONCEPT_REDIRECTS,
    };
    const prefixAliases: Array<[string, string]> = [
      ['/workbench/', '/tools/'],
      ['/tools/concepts/', '/tools/glossary/'],
      ['/tools/graph/', '/tools/knowledge-graph/'],
      ['/tools/dashboard/', '/tools/profile/'],
      ['/tools/mastery-profile/', '/tools/profile/'],
      ['/tools/ict_suite/', '/tools/delivery-suite/'],
      ['/tools/ict-suite/', '/tools/delivery-suite/'],
    ];
    const aliasTarget = exactAliases[routePath] || prefixAliases.find(([prefix]) => routePath.startsWith(prefix))?.[1];
    if (aliasTarget) {
      url.pathname = localizedHref(aliasTarget, locale);
      url.search = '';
      return Response.redirect(url.href, 301);
    }
    const curriculum=curriculumTarget(routePath);if(curriculum){const target=new URL(localizedHref(curriculum,locale),url);target.search=url.search;const track=url.searchParams.get('mentorship');const lesson=chapterCatalog.find(c=>target.pathname.replace(/^\/ur(?=\/)/,'')===`/learn/${c.slug}/`);if(track&&lesson&&mentorshipTracks.some(t=>t.slug===track&&t.chapterIds.includes(lesson.id))){target.searchParams.delete('mentorship');target.hash=`mentorship=${encodeURIComponent(track)}`;}return Response.redirect(target.href,301);}
    const graphTarget = retiredGraphTarget(routePath);
    if (graphTarget) {
      url.pathname = localizedHref(graphTarget, locale); url.search = '';
      return Response.redirect(url.href, 301);
    }
    const legacy = url.searchParams.get('chapter') || routePath.match(/^\/chapter[-/]([^/]+)\/?$/)?.[1] || routePath.match(/^\/learn\/(\d+)\/?$/)?.[1];
    if (legacy) {
      const migrated=curriculumTarget(`/learn/${legacy.toLowerCase()}/`);const legacySlug=migrated?.split('/')[2]||legacy.toLowerCase();const chapter = chapterCatalog.find(c => c.id === canonicalChapterId(Number(legacy)) || c.slug === legacySlug);
      if (chapter) {
        url.pathname = localizedHref(`/learn/${chapter.slug}/`, locale); url.search = '';if(Number.isFinite(Number(legacy))&&canonicalChapterId(Number(legacy))!==Number(legacy))url.hash=`merged-${legacy}`;if(migrated)url.hash=new URL(migrated,url).hash;
        return Response.redirect(url.href, 301);
      }
      if (needsHostRedirect) return Response.redirect(url.href, 301);
      return fetchStatic404(locale === 'ur' ? '/ur/404' : '/404', url, request, env, locale === 'ur' ? { 'Content-Language': 'ur' } : undefined);
    }
    // Mentorship is a reading preference. Redirect old query links to fragment
    // state so language alternates refer only to canonical lesson documents.
    const mentorship = url.searchParams.get('mentorship');
    const lessonSlug = routePath.match(/^\/learn\/([^/]+)\/?$/)?.[1];
    const lesson = lessonSlug && chapterCatalog.find(c => c.slug === lessonSlug);
    if (mentorship && lesson && mentorshipTracks.some(t => t.slug === mentorship && t.chapterIds.includes(lesson.id))) {
      url.pathname = localizedHref(`/learn/${lesson.slug}/`, locale);
      url.searchParams.delete('mentorship');
      url.hash = `mentorship=${encodeURIComponent(mentorship)}`;
      return Response.redirect(url.href, 301);
    }
    if (needsHostRedirect || url.pathname !== original) return Response.redirect(url.href, 301);
    const response = await env.ASSETS.fetch(request);
    if (response.status !== 404) {
      if (!response.headers.get('Content-Type')?.includes('text/html')) return response;
      const headers = new Headers(response.headers); headers.set('Content-Language', locale);
      return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
    }
    if (locale === 'ur') {
      return fetchStatic404('/ur/404', url, request, env, { 'Content-Language': 'ur' });
    }
    if (!response.body || !response.headers.get('Content-Type')?.includes('text/html')) {
      return fetchStatic404('/404', url, request, env);
    }
    const headers = new Headers(response.headers); headers.set('X-Robots-Tag', 'noindex');
    return new Response(request.method === 'HEAD' ? null : response.body, { status: 404, headers });
  },
};
