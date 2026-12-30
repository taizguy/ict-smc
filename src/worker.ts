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
  GEMINI_API_KEY?: string;
  GEMINI_MODEL?: string;
  MENTOR_DAILY_LIMIT?: string;
}

interface ExecutionContextLike {
  waitUntil: (promise: Promise<unknown>) => void;
}

interface CloudflareCacheStorage {
  default?: Cache;
}

const MENTOR_WINDOW_MS = 86_400_000;
const mentorIpHits = new Map<string, number[]>();

function jsonResponse(payload: unknown, status = 200, extraHeaders?: Record<string, string>): Response {
  const headers = new Headers({
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  if (extraHeaders) {
    for (const [k, v] of Object.entries(extraHeaders)) headers.set(k, v);
  }
  applySecurityHeaders(headers, false);
  return new Response(JSON.stringify(payload), { status, headers });
}

function checkMentorRateLimit(ip: string, dailyLimitRaw?: string): boolean {
  const parsed = Number(dailyLimitRaw);
  const limit = Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : 15;
  const now = Date.now();
  const cutoff = now - MENTOR_WINDOW_MS;

  if (mentorIpHits.size > 500) {
    for (const [key, stamps] of mentorIpHits.entries()) {
      const fresh = stamps.filter((ts) => ts > cutoff);
      if (fresh.length === 0) mentorIpHits.delete(key);
      else mentorIpHits.set(key, fresh);
    }
  }

  const recent = (mentorIpHits.get(ip) || []).filter((ts) => ts > cutoff);
  if (recent.length >= limit) {
    mentorIpHits.set(ip, recent);
    return false;
  }
  recent.push(now);
  mentorIpHits.set(ip, recent);
  return true;
}

interface MentorSnippetInput {
  title?: string;
  route?: string;
  snippet?: string;
  quote?: string;
  heading?: string;
}

async function handleMentorApi(
  request: Request,
  env: Env,
  ctx?: ExecutionContextLike,
): Promise<Response> {
  if (request.method !== 'POST') {
    return jsonResponse({ error: 'POST required' }, 400, { Allow: 'POST' });
  }

  let body: {
    question?: unknown;
    stream?: unknown;
    masteryBand?: unknown;
    context?: {
      route?: unknown;
      locale?: unknown;
      pageKind?: unknown;
      pageTitle?: unknown;
      examLocked?: unknown;
      socraticOnly?: unknown;
      blindModeActive?: unknown;
    };
    contextChunks?: unknown;
    snippets?: unknown;
    history?: unknown;
    activeScreen?: unknown;
    activeVisual?: unknown;
  };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return jsonResponse({ error: 'Invalid JSON payload' }, 400);
  }

  if (!body || typeof body.question !== 'string') {
    return jsonResponse({ error: 'Invalid request payload' }, 400);
  }
  const question = body.question.trim();
  if (!question || question.length > 400) {
    return jsonResponse({ error: 'Question must be between 1 and 400 characters' }, 400);
  }

  const rawChunks = Array.isArray(body.contextChunks)
    ? body.contextChunks
    : Array.isArray(body.snippets)
      ? body.snippets
      : [];
  const extraScreenChunks: MentorSnippetInput[] = [];
  if (body.activeScreen && typeof body.activeScreen === 'object') {
    const s = body.activeScreen as MentorSnippetInput;
    extraScreenChunks.push({ title: '[ACTIVE_SCREEN]', route: s.route || '', heading: s.heading || '', snippet: s.snippet || '' });
  }
  if (body.activeVisual && typeof body.activeVisual === 'object') {
    const v = body.activeVisual as MentorSnippetInput;
    extraScreenChunks.push({ title: '[ACTIVE_VISUAL]', route: v.route || '', heading: v.heading || '', snippet: v.snippet || '' });
  }
  const combinedRawChunks = [...extraScreenChunks, ...rawChunks];
  const serializedChunks = JSON.stringify(combinedRawChunks);
  if (serializedChunks.length > 6000) {
    return jsonResponse({ error: 'Context payload exceeds 6000 characters' }, 400);
  }

  if (body.context?.examLocked === true) {
    return jsonResponse({ fallback: true, reason: 'exam_locked' });
  }

  const apiKey = env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return jsonResponse({ fallback: true, reason: 'static_only' });
  }

  const wantsStream = body.stream === true;
  const masteryBand =
    body.masteryBand === 'developing' || body.masteryBand === 'advanced'
      ? body.masteryBand
      : 'beginner';
  const locale = body.context?.locale === 'ur' ? 'ur' : 'en';
  const socraticOnly = body.context?.socraticOnly === true;
  const blindModeActive = body.context?.blindModeActive === true;
  const pageRoute = typeof body.context?.route === 'string' ? body.context.route : '/';
  const pageTitle = typeof body.context?.pageTitle === 'string' ? body.context.pageTitle : 'LearnSMC';

  const sanitizedSnippets: MentorSnippetInput[] = combinedRawChunks.slice(0, 8).map((item) => {
    const s = (item && typeof item === 'object' ? item : {}) as MentorSnippetInput;
    return {
      title: typeof s.title === 'string' ? s.title.slice(0, 140) : '',
      route: typeof s.route === 'string' ? s.route.slice(0, 180) : '',
      heading: typeof s.heading === 'string' ? s.heading.slice(0, 140) : '',
      snippet: typeof s.snippet === 'string' ? s.snippet.slice(0, 500) : '',
      quote: typeof s.quote === 'string' ? s.quote.slice(0, 300) : '',
    };
  });

  const curriculumSnippets = sanitizedSnippets.filter(
    (s) => s.title !== '[ACTIVE_SCREEN]' && s.title !== '[ACTIVE_VISUAL]',
  );
  const volatileSnippets = sanitizedSnippets.filter(
    (s) => s.title === '[ACTIVE_SCREEN]' || s.title === '[ACTIVE_VISUAL]',
  );

  const systemRules = [
    'You are the LearnSMC Educational Study Mentor.',
    'Answer ONLY using the provided LearnSMC curriculum and visual context chunks below.',
    'When the student asks about "this", "here", "this image", or "this diagram", prioritize the [ACTIVE_VISUAL] and [ACTIVE_SCREEN] context blocks first.',
    'Cite the exact LearnSMC chapter/page title and route in every answer.',
    'Strictly refuse live trade signals, buy/sell calls, price predictions, or personalized financial advice.',
    socraticOnly
      ? 'CHART LAB SOCRATIC MODE: Guide strictly with chapter rules and Socratic questions. Never spoil No Trade traps or exact bar/price coordinates.'
      : '',
    blindModeActive
      ? 'BACKTEST BLIND MODE: Never mention dates, years, ticker symbols, or future bars.'
      : '',
    locale === 'ur'
      ? 'Reply in natural, clear Urdu, keeping standard ICT/SMC acronyms (FVG, OB, BOS, MSS, OTE, SMT) in English.'
      : 'Reply in clear, concise English.',
  ]
    .filter(Boolean)
    .join('\n');

  const historyLines = Array.isArray(body.history)
    ? body.history
        .slice(-4)
        .map((h) => {
          const item = (h && typeof h === 'object' ? h : {}) as { role?: unknown; text?: unknown };
          const role = item.role === 'assistant' ? 'Mentor' : 'Student';
          const text = typeof item.text === 'string' ? item.text.slice(0, 300) : '';
          return text ? `${role}: ${text}` : '';
        })
        .filter(Boolean)
        .join('\n')
    : '';

  // Static -> Volatile prompt ordering for Gemini implicit caching
  const userPrompt = [
    `Curriculum context:\n${JSON.stringify(curriculumSnippets)}`,
    volatileSnippets.length > 0 ? `Active screen context:\n${JSON.stringify(volatileSnippets)}` : '',
    historyLines ? `Recent turns:\n${historyLines}` : '',
    `Current page: ${pageTitle} (${pageRoute})\nMastery band: ${masteryBand}\nQuestion: ${question}`,
  ]
    .filter(Boolean)
    .join('\n\n');

  // Zero-KV-cost PoP edge cache for non-ephemeral curriculum queries (checked before rate limit)
  const normRoute = pageRoute.split(/[?#]/)[0].toLowerCase();
  const isCacheable =
    !socraticOnly &&
    !blindModeActive &&
    volatileSnippets.length === 0 &&
    !historyLines &&
    question.length <= 240;
  const edgeCache =
    typeof caches !== 'undefined'
      ? (caches as unknown as CloudflareCacheStorage).default
      : undefined;
  const cacheKey = isCacheable
    ? new Request(
        `https://learnsmc.xyz/__mentor_cache?r=${encodeURIComponent(normRoute)}&l=${locale}&m=${masteryBand}&q=${encodeURIComponent(question.toLowerCase())}`,
        { method: 'GET' },
      )
    : undefined;

  if (cacheKey && edgeCache) {
    try {
      const cached = await edgeCache.match(cacheKey);
      if (cached) {
        const headers = new Headers(cached.headers);
        headers.set('X-Mentor-Cache', 'HIT');
        applySecurityHeaders(headers, false);
        return new Response(cached.body, { status: cached.status, headers });
      }
    } catch {
      // Ignore cache read failures
    }
  }

  const clientIp =
    request.headers.get('CF-Connecting-IP') ||
    request.headers.get('X-Forwarded-For')?.split(',')[0]?.trim() ||
    'unknown';
  if (!checkMentorRateLimit(clientIp, env.MENTOR_DAILY_LIMIT)) {
    return jsonResponse({ fallback: true, reason: 'rate_limited' });
  }

  const geminiPayload = JSON.stringify({
    systemInstruction: { parts: [{ text: systemRules }] },
    contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
    generationConfig: {
      temperature: 0.2,
      maxOutputTokens: 512,
    },
  });

  try {
    const model = env.GEMINI_MODEL?.trim() || 'gemini-3.5-flash-lite';

    if (wantsStream) {
      const upstreamStream = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:streamGenerateContent?alt=sse`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-goog-api-key': apiKey,
          },
          body: geminiPayload,
        },
      );

      if (!upstreamStream.ok || !upstreamStream.body) {
        return jsonResponse({ fallback: true, reason: 'upstream_unavailable' });
      }

      const { readable, writable } = new TransformStream();
      const pipePromise = upstreamStream.body.pipeTo(writable).catch(() => {});
      if (ctx) ctx.waitUntil(pipePromise);
      else void pipePromise;

      const headers = new Headers({
        'Content-Type': 'text/event-stream; charset=utf-8',
        'Cache-Control': 'no-store',
        'X-Mentor-Cache': 'MISS',
      });
      applySecurityHeaders(headers, false);
      return new Response(readable, { status: 200, headers });
    }

    const upstream = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey,
        },
        body: geminiPayload,
      },
    );

    if (!upstream.ok) {
      return jsonResponse({ fallback: true, reason: 'upstream_unavailable' });
    }

    const data = (await upstream.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const answer =
      data.candidates?.[0]?.content?.parts
        ?.map((p) => p.text || '')
        .join('')
        .trim() || '';

    if (!answer) {
      return jsonResponse({ fallback: true, reason: 'upstream_unavailable' });
    }

    const citations = curriculumSnippets
      .filter((s) => s.route && s.title)
      .slice(0, 3)
      .map((s) => ({
        route: s.route as string,
        title: s.title as string,
        quote: s.quote || s.snippet || '',
        heading: s.heading || undefined,
      }));

    const payload = { ok: true, fallback: false, answer, citations };
    if (cacheKey && edgeCache) {
      const cacheHeaders = new Headers({
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'public, max-age=3600',
      });
      const cacheResp = new Response(JSON.stringify(payload), { status: 200, headers: cacheHeaders });
      const putPromise = edgeCache.put(cacheKey, cacheResp).catch(() => {});
      if (ctx) ctx.waitUntil(putPromise);
      else void putPromise;
    }

    return jsonResponse(payload, 200, { 'X-Mentor-Cache': 'MISS' });
  } catch {
    return jsonResponse({ fallback: true, reason: 'upstream_unavailable' });
  }
}

const SECURITY_CSP =
  "object-src 'none'; base-uri 'self'; frame-ancestors 'self'; upgrade-insecure-requests; default-src 'self' https: data: blob:; script-src 'self' 'unsafe-inline' 'unsafe-eval' https:; style-src 'self' 'unsafe-inline' https:; img-src 'self' data: blob: https:; font-src 'self' data: https:; connect-src 'self' https:; frame-src 'self' https:;";

function applySecurityHeaders(headers: Headers, isHtml: boolean): void {
  headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload');
  headers.set('X-Content-Type-Options', 'nosniff');
  headers.set('X-Frame-Options', 'SAMEORIGIN');
  headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  if (isHtml) {
    headers.set('Content-Security-Policy', SECURITY_CSP);
  }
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
  applySecurityHeaders(headers, true);
  return new Response(request.method === 'HEAD' ? null : page.body, { status: 404, headers });
}

/** Normalize documents at the edge; static assets and missing pages retain their real statuses. */
export default {
  async fetch(request: Request, env: Env, ctx?: ExecutionContextLike): Promise<Response> {
    try {
      const url = new URL(request.url);
      if (url.pathname === '/api/mentor' || url.pathname === '/api/mentor/') {
        return handleMentorApi(request, env, ctx);
      }
      const needsHostRedirect = url.hostname === 'www.learnsmc.xyz' || (url.hostname === 'learnsmc.xyz' && url.protocol !== 'https:');
      if (needsHostRedirect) {
        url.hostname = 'learnsmc.xyz';
        url.protocol = 'https:';
      }
      if (request.method !== 'GET' && request.method !== 'HEAD') {
        if (needsHostRedirect) return Response.redirect(url.href, 301);
        const headers = new Headers({
          'Allow': 'GET, HEAD',
          'Content-Type': 'text/plain; charset=utf-8',
        });
        applySecurityHeaders(headers, false);
        return new Response('Method Not Allowed', { status: 405, headers });
      }
      if (url.pathname.startsWith('/data/ndx100/') && env.MARKET_DATA) {
        const key = url.pathname.replace(/^\/+/, '');
        const obj = await env.MARKET_DATA.get(key);
        if (obj) {
          const isManifest = key.endsWith('/manifest.json');
          const headers = new Headers({
            'Content-Type': 'application/json; charset=utf-8',
            'Access-Control-Allow-Origin': '*',
            'Cache-Control': isManifest
              ? 'public, max-age=300'
              : 'public, max-age=31536000, immutable',
          });
          applySecurityHeaders(headers, false);
          return new Response(request.method === 'HEAD' ? null : obj.body, {
            status: 200,
            headers,
          });
        }
      }
    const original = url.pathname;
    const lowerOriginal = original.toLowerCase();
    if (lowerOriginal === '/index.html' || lowerOriginal === '/ur/index.html') {
      url.pathname = lowerOriginal === '/ur/index.html' ? '/ur/' : '/';
      return Response.redirect(url.href, 301);
    }
    if (lowerOriginal === '/404' || lowerOriginal === '/404/' || lowerOriginal === '/ur/404' || lowerOriginal === '/ur/404/') {
      if (needsHostRedirect) return Response.redirect(url.href, 301);
      const isUr404 = lowerOriginal.startsWith('/ur/');
      return fetchStatic404(isUr404 ? '/ur/404' : '/404', url, request, env, isUr404 ? { 'Content-Language': 'ur' } : undefined);
    }
    const documentPath = !/\.[a-z0-9]{2,12}$/i.test(original);
    if (documentPath) {
      url.pathname = original.replace(/\/{2,}/g, '/').toLowerCase();
      if (!url.pathname.endsWith('/')) url.pathname += '/';
    }
    const locale = URDU_PUBLISHED ? localeFromPath(url.pathname) : 'en';
    const routePath = locale === 'ur' ? withoutLocale(url.pathname) : url.pathname;
    const GONE_EXACT_PATHS = new Set<string>([
      '/adsense/',
      '/masood/animations/',
      '/masood/bias-calculator/',
      '/masood/bias_calc/',
      '/masood/golden-rules/',
      '/masood/rules/',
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
    if (GONE_EXACT_PATHS.has(routePath) || routePath.startsWith('/masood/lectures/')) {
      if (needsHostRedirect) return Response.redirect(url.href, 301);
      const headers = new Headers({
        'Content-Type': 'text/html; charset=utf-8',
        'X-Robots-Tag': 'noindex',
        'Content-Language': locale,
      });
      applySecurityHeaders(headers, true);
      const body = request.method === 'HEAD'
        ? null
        : `<!doctype html><html lang="${locale}"><head><meta charset="utf-8"><meta name="robots" content="noindex"><title>410 Gone | LearnSMC</title></head><body><h1>410 Gone</h1><p>This page has been permanently removed. <a href="${localizedHref('/', locale)}">Return to LearnSMC</a>.</p></body></html>`;
      return new Response(body, { status: 410, headers });
    }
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
      '/tools/simulator/': '/tools/backtest/',
      // Consolidated Glossary category hubs -> /tools/glossary/
      '/tools/glossary/foundations/': '/tools/glossary/',
      '/tools/glossary/liquidity/': '/tools/glossary/',
      '/tools/glossary/structure/': '/tools/glossary/',
      '/tools/glossary/imbalances/': '/tools/glossary/',
      '/tools/glossary/order-blocks/': '/tools/glossary/',
      '/tools/glossary/time-and-sessions/': '/tools/glossary/',
      '/tools/glossary/trade-models/': '/tools/glossary/',
      // Consolidated Masood playlist directories -> /masood/
      '/masood/playlists/advanced/': '/masood/',
      '/masood/playlists/beginners/': '/masood/',
      '/masood/playlists/daily_bias/': '/masood/',
      '/masood/playlists/godfather/': '/masood/',
      '/masood/playlists/psychology/': '/masood/',
      '/masood/playlists/syndicate/': '/masood/',
      // Consolidated Compare pages -> 1:1 equivalent chapters
      '/tools/compare/bsl-vs-ssl/': '/learn/buyside-sellside-liquidity/',
      '/tools/compare/sweep-vs-liquidity-run/': '/learn/liquidity-engineering-and-liquidity-runs/',
      '/tools/compare/fpfvg-vs-regular-fvg/': '/learn/the-1st-presented-fvg-the-0931-rule/',
      '/tools/compare/vi-vs-fvg-vs-void/': '/learn/volume-imbalance-liquidity-void/',
      '/tools/compare/enigma-vs-reaper-vs-reflection-fvg/': '/learn/ict-2026-enigma-reaper-reflection-fvg/',
      '/tools/compare/internal-vs-external-structure/': '/learn/internal-vs-external-structure/',
      '/tools/compare/asia-vs-london-vs-ny-am/': '/learn/kill-zones-explained/',
      '/tools/compare/ndog-vs-nwog-vs-rth-gap/': '/learn/opening-gap-matrices-ndog-nwog-csod/',
      '/tools/compare/forex-vs-futures-vs-cfds/': '/learn/forex-futures-cfd-chart-differences/',
      '/tools/compare/partials-vs-breakeven-vs-trailing/': '/learn/trade-management/',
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
      ['/tools/simulator/', '/tools/backtest/'],
    ];
    const retiredSubHubRedirect =
      routePath.startsWith('/tools/chartlab/') && routePath !== '/tools/chartlab/'
        ? '/tools/chartlab/'
        : routePath.startsWith('/tools/delivery-suite/') && routePath !== '/tools/delivery-suite/'
          ? '/tools/delivery-suite/'
          : routePath.startsWith('/tools/backtest/') && routePath !== '/tools/backtest/'
            ? '/tools/backtest/'
            : undefined;
    const aliasTarget =
      exactAliases[routePath] ||
      prefixAliases.find(([prefix]) => routePath.startsWith(prefix))?.[1] ||
      retiredSubHubRedirect;
    if (aliasTarget) {
      const targetPath = localizedHref(aliasTarget, locale);
      if (targetPath !== url.pathname) {
        url.pathname = targetPath;
        url.search = '';
        return Response.redirect(url.href, 301);
      }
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
      const isHtml = Boolean(response.headers.get('Content-Type')?.includes('text/html'));
      const headers = new Headers(response.headers);
      if (isHtml) headers.set('Content-Language', locale);
      applySecurityHeaders(headers, isHtml);
      return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
    }
    if (locale === 'ur') {
      return fetchStatic404('/ur/404', url, request, env, { 'Content-Language': 'ur' });
    }
    if (!response.body || !response.headers.get('Content-Type')?.includes('text/html')) {
      return fetchStatic404('/404', url, request, env);
    }
    const headers = new Headers(response.headers);
    headers.set('X-Robots-Tag', 'noindex');
    applySecurityHeaders(headers, true);
    return new Response(request.method === 'HEAD' ? null : response.body, { status: 404, headers });
    } catch (err) {
      let pathname = request.url;
      try {
        pathname = new URL(request.url).pathname;
      } catch {
        // Keep raw URL string if parsing failed.
      }
      const message = err instanceof Error ? err.message : String(err);
      console.error(JSON.stringify({ event: 'worker_unhandled_error', pathname, method: request.method, message }));
      const headers = new Headers({
        'Content-Type': 'text/plain; charset=utf-8',
        'Cache-Control': 'no-store',
      });
      applySecurityHeaders(headers, false);
      return new Response('Internal Server Error', { status: 500, headers });
    }
  },
};
