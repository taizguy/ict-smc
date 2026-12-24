import crypto from 'node:crypto';
import type { Page } from 'playwright';
import type { BrowserSession } from '../browser.ts';
import { recordCompletedRoute, recordFailedRoute } from '../checkpoint.ts';
import {
  CorpusStore,
  computeSha256,
  normalizeCorpusText,
  normalizeRoutePath,
} from '../corpusStore.ts';
import { captureRenderedDomSnapshot, extractBrainShard } from '../extractor.ts';
import type {
  AgentConfig,
  AuditCategory,
  AuditFinding,
  AuditSeverity,
  BrainShard,
  RunCheckpoint,
} from '../types.ts';

export interface ReferencePhaseResult {
  processedRoutes: string[];
  skippedRoutes: string[];
  failedRoutes: string[];
  shards: BrainShard[];
}

const EXPECTED_GLOSSARY_CATEGORIES = [
  'foundations',
  'liquidity',
  'structure',
  'imbalances',
  'order-blocks',
  'time-and-sessions',
  'trade-models',
];

function makeFinding(
  severity: AuditSeverity,
  category: AuditCategory,
  route: string,
  message: string,
  details?: Record<string, unknown>,
  screenshotPath?: string,
): AuditFinding {
  return {
    id: crypto.randomUUID(),
    severity,
    category,
    route,
    message,
    ...(details ? { details } : {}),
    ...(screenshotPath ? { screenshotPath } : {}),
    timestamp: new Date().toISOString(),
  };
}

function localePrefixFor(config: AgentConfig): string {
  return config.locale === 'ur' ? '/ur' : '';
}

async function waitForMainHydration(page: Page): Promise<void> {
  await page.waitForSelector('main', { state: 'visible', timeout: 25000 });
  await page.waitForLoadState('networkidle', { timeout: 10000 }).catch(() => undefined);
}

function slugFromRoute(route: string): string {
  const parts = route.split('/').filter(Boolean);
  return parts.join('-') || 'reference';
}

async function discoverHubChildLinks(page: Page, hubRoute: string): Promise<string[]> {
  const normalizedHub = normalizeRoutePath(hubRoute);
  const rawLinks = await page.evaluate((prefix: string) => {
    return Array.from(document.querySelectorAll(`main a[href*="${prefix}"]`))
      .map((a) => a.getAttribute('href') || '')
      .filter(Boolean);
  }, normalizedHub.replace(/^\/ur\//, '/'));

  const seen = new Set<string>();
  const children: string[] = [];
  for (const href of rawLinks) {
    const norm = normalizeRoutePath(href);
    if (norm === normalizedHub || !norm.includes(normalizedHub.replace(/^\/ur\//, '/'))) continue;
    if (seen.has(norm)) continue;
    seen.add(norm);
    children.push(norm);
  }
  return children;
}

async function verifyMasterclassHub(
  page: Page,
  route: string,
  findings: AuditFinding[],
): Promise<string[]> {
  const cardCount = await page.locator('[data-lesson-card]').count();
  if (cardCount === 0) {
    findings.push(
      makeFinding(
        'high',
        'curriculum_gap',
        route,
        'Masterclass hub rendered 0 lesson cards ([data-lesson-card])',
      ),
    );
  }

  // Exercise search input if present
  const searchInput = page.locator('.mc-search input[type="search"]');
  if ((await searchInput.count()) > 0 && (await searchInput.first().isVisible().catch(() => false))) {
    try {
      await searchInput.first().fill('FVG', { timeout: 3000 });
      await searchInput.first().fill('', { timeout: 3000 });
    } catch (err) {
      findings.push(
        makeFinding('medium', 'ui_bug', route, `Masterclass search failed: ${(err as Error).message}`),
      );
    }
  }

  // Exercise Grid/List view toggle if present
  const listToggle = page.locator('.mc-view-toggle button').nth(1);
  const gridToggle = page.locator('.mc-view-toggle button').nth(0);
  if ((await listToggle.count()) > 0 && (await listToggle.isVisible().catch(() => false))) {
    try {
      await listToggle.click({ timeout: 3000 });
      await gridToggle.click({ timeout: 3000 });
    } catch (err) {
      findings.push(
        makeFinding('medium', 'ui_bug', route, `Masterclass view toggle failed: ${(err as Error).message}`),
      );
    }
  }

  return discoverHubChildLinks(page, route);
}

async function verifyCompareHub(
  page: Page,
  route: string,
  findings: AuditFinding[],
): Promise<string[]> {
  const hasContent = await page.evaluate(() => {
    const tables = document.querySelectorAll('main table').length;
    const rows = document.querySelectorAll('main tr, main [data-comparison-card], main a[href*="/tools/compare/"]').length;
    return { tables, rows };
  });

  if (hasContent.tables === 0 && hasContent.rows === 0) {
    findings.push(
      makeFinding(
        'high',
        'curriculum_gap',
        route,
        'Compare Matrix hub rendered without comparison tables or comparison links',
      ),
    );
  }

  const searchInput = page.locator('main input[type="search"], main input[placeholder*="Search" i]');
  if ((await searchInput.count()) > 0 && (await searchInput.first().isVisible().catch(() => false))) {
    try {
      await searchInput.first().fill('FVG', { timeout: 3000 });
      await searchInput.first().fill('', { timeout: 3000 });
    } catch (err) {
      findings.push(
        makeFinding('medium', 'ui_bug', route, `Compare Matrix search failed: ${(err as Error).message}`),
      );
    }
  }

  const filterButtons = page.locator('main button[aria-pressed]');
  const btnCount = Math.min(await filterButtons.count(), 3);
  for (let i = 0; i < btnCount; i++) {
    const btn = filterButtons.nth(i);
    if (await btn.isVisible().catch(() => false)) {
      await btn.click({ timeout: 3000 }).catch(() => undefined);
    }
  }
  if (btnCount > 0) {
    await filterButtons.first().click({ timeout: 3000 }).catch(() => undefined);
  }

  return discoverHubChildLinks(page, route);
}

async function verifyGlossaryHub(
  page: Page,
  route: string,
  findings: AuditFinding[],
): Promise<string[]> {
  const foundSlugs = await page.evaluate(() => {
    const links = Array.from(document.querySelectorAll('main a[href*="/tools/glossary/"]')) as HTMLAnchorElement[];
    return links.map((a) => a.getAttribute('href') || '');
  });

  const missingCategories = EXPECTED_GLOSSARY_CATEGORIES.filter(
    (cat) => !foundSlugs.some((href) => href.includes(`/tools/glossary/${cat}/`)),
  );
  if (missingCategories.length > 0) {
    findings.push(
      makeFinding(
        'high',
        'curriculum_gap',
        route,
        `Glossary hub missing expected category panel links: ${missingCategories.join(', ')}`,
        { missingCategories },
      ),
    );
  }

  const searchInput = page.locator('main input[type="search"], main input[placeholder*="Search" i]');
  if ((await searchInput.count()) > 0 && (await searchInput.first().isVisible().catch(() => false))) {
    try {
      await searchInput.first().fill('FVG', { timeout: 3000 });
      await searchInput.first().fill('', { timeout: 3000 });
    } catch (err) {
      findings.push(
        makeFinding('medium', 'ui_bug', route, `Glossary search failed: ${(err as Error).message}`),
      );
    }
  }

  return discoverHubChildLinks(page, route);
}

export async function runReferencePagesPhase(params: {
  session: BrowserSession;
  config: AgentConfig;
  checkpoint: RunCheckpoint;
  corpus: CorpusStore;
  existingShardHashes?: Map<string, string>;
  onShardExtracted?: (shard: BrainShard) => Promise<void> | void;
}): Promise<ReferencePhaseResult> {
  const { session, config, checkpoint, corpus, existingShardHashes, onShardExtracted } = params;
  const prefix = localePrefixFor(config);
  const hubs = [
    { kind: 'masterclass' as const, route: `${prefix}/tools/masterclass/` },
    { kind: 'compare' as const, route: `${prefix}/tools/compare/` },
    { kind: 'glossary' as const, route: `${prefix}/tools/glossary/` },
  ];

  const processedRoutes: string[] = [];
  const skippedRoutes: string[] = [];
  const failedRoutes: string[] = [];
  const shards: BrainShard[] = [];
  const completedSet = new Set(checkpoint.completedRoutes.map(normalizeRoutePath));

  const visitAndExtractRoute = async (route: string, isHub: boolean): Promise<string[]> => {
    const normalizedRoute = normalizeRoutePath(route);
    if (config.resume && completedSet.has(normalizedRoute) && !isHub) {
      skippedRoutes.push(normalizedRoute);
      return [];
    }

    const fullUrl = `${config.targetUrl}${normalizedRoute}`;
    session.setCurrentRoute(normalizedRoute);

    try {
      await session.page.goto(fullUrl, { waitUntil: 'domcontentloaded', timeout: 30000 });
      await waitForMainHydration(session.page);
      await session.runPassiveDomChecks(normalizedRoute);

      let discoveredChildren: string[] = [];
      if (normalizedRoute === `${prefix}/tools/masterclass/`) {
        discoveredChildren = await verifyMasterclassHub(session.page, normalizedRoute, session.findings);
      } else if (normalizedRoute === `${prefix}/tools/compare/`) {
        discoveredChildren = await verifyCompareHub(session.page, normalizedRoute, session.findings);
      } else if (normalizedRoute === `${prefix}/tools/glossary/`) {
        discoveredChildren = await verifyGlossaryHub(session.page, normalizedRoute, session.findings);
      }

      if (!(config.resume && completedSet.has(normalizedRoute))) {
        const snapshot = await captureRenderedDomSnapshot(session.page, {
          route: normalizedRoute,
          url: fullUrl,
          locale: config.locale,
          kind: 'reference',
          id: `ref-${slugFromRoute(normalizedRoute)}`,
        });

        const currentHash = computeSha256(normalizeCorpusText(snapshot.rawText));
        const priorHash = existingShardHashes?.get(normalizedRoute);

        if (config.incremental && priorHash && priorHash === currentHash) {
          corpus.recordVisit({
            route: snapshot.route,
            url: snapshot.url,
            rawText: snapshot.rawText,
            headings: snapshot.headings,
            sections: snapshot.sections,
          });
          skippedRoutes.push(normalizedRoute);
        } else {
          const shard = await extractBrainShard({
            snapshot,
            corpus,
            mode: config.mode,
            findings: session.findings,
          });
          shards.push(shard);
          if (onShardExtracted) {
            await onShardExtracted(shard);
          }
        }

        await corpus.save(config.visitedCorpusPath);
        await session.persistState();
        await recordCompletedRoute(config.checkpointPath, checkpoint, normalizedRoute);
        completedSet.add(normalizedRoute);
        processedRoutes.push(normalizedRoute);
      }

      return discoveredChildren;
    } catch (err) {
      const screenshotPath = await session
        .captureFailureScreenshot(`ref-error-${slugFromRoute(normalizedRoute)}`)
        .catch(() => undefined);
      session.findings.push(
        makeFinding(
          'critical',
          'ui_bug',
          normalizedRoute,
          `Reference page crawl failed on ${normalizedRoute}: ${(err as Error).message}`,
          { stack: (err as Error).stack },
          screenshotPath,
        ),
      );
      await recordFailedRoute(config.checkpointPath, checkpoint, normalizedRoute);
      failedRoutes.push(normalizedRoute);
      return [];
    }
  };

  for (const hub of hubs) {
    const discoveredChildren = await visitAndExtractRoute(hub.route, true);
    const cappedChildren =
      config.limit !== undefined
        ? discoveredChildren.slice(0, Math.min(config.limit, 3))
        : discoveredChildren;

    for (const childRoute of cappedChildren) {
      await visitAndExtractRoute(childRoute, false);
    }
  }

  return {
    processedRoutes,
    skippedRoutes,
    failedRoutes,
    shards,
  };
}
