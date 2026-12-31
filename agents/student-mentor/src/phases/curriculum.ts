import crypto from 'node:crypto';
import type { Page } from 'playwright';
import type { BrowserSession } from '../browser.ts';
import {
  recordCompletedRoute,
  recordFailedRoute,
  recordMasterySnapshot,
} from '../checkpoint.ts';
import {
  CHAPTER_READ_BUTTON_SELECTOR,
  COMPLETED_CHAPTERS_STORAGE_KEY,
} from '../config.ts';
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

export const EXPECTED_CURRICULUM_CHAPTER_COUNT = 97;

export interface DiscoveredChapter {
  position: number;
  slug: string;
  route: string;
  title: string;
}

export interface CurriculumPhaseResult {
  discoveredCount: number;
  processedRoutes: string[];
  skippedRoutes: string[];
  failedRoutes: string[];
  shards: BrainShard[];
}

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

async function waitForPageHydration(page: Page, selectorToWait: string): Promise<void> {
  await page.waitForSelector(selectorToWait, { state: 'visible', timeout: 25000 });
  await page.waitForLoadState('networkidle', { timeout: 10000 }).catch(() => undefined);
}

async function readCompletedChaptersFromStorage(page: Page): Promise<number[]> {
  return page.evaluate((key: string) => {
    try {
      const raw = window.localStorage.getItem(key);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed)
        ? parsed.filter((n): n is number => typeof n === 'number' && Number.isFinite(n))
        : [];
    } catch {
      return [];
    }
  }, COMPLETED_CHAPTERS_STORAGE_KEY);
}

export async function discoverCurriculumChapters(
  session: BrowserSession,
  config: AgentConfig,
): Promise<DiscoveredChapter[]> {
  const indexRoute = `${localePrefixFor(config)}/curriculum/`;
  const indexUrl = `${config.targetUrl}${indexRoute}`;
  session.setCurrentRoute(indexRoute);

  await session.page.goto(indexUrl, { waitUntil: 'domcontentloaded', timeout: 30000 });
  await waitForPageHydration(session.page, 'a.rr-lesson-row');
  await session.runPassiveDomChecks(indexRoute);

  const rawRows = await session.page.evaluate(() => {
    const rows = Array.from(
      document.querySelectorAll('a.rr-lesson-row[href*="/learn/"]'),
    ) as HTMLAnchorElement[];
    return rows.map((a, idx) => {
      const href = a.getAttribute('href') || '';
      const numText = a.querySelector('.rr-number')?.textContent?.trim() || '';
      const parsedNum = Number.parseInt(numText, 10);
      const titleEl = a.querySelector('.rr-lesson-copy');
      const title = (titleEl?.firstChild?.textContent || a.textContent || '')
        .replace(/\s+/g, ' ')
        .trim();
      return {
        href,
        position: Number.isFinite(parsedNum) ? parsedNum : idx + 1,
        title,
      };
    });
  });

  const seen = new Set<string>();
  const discovered: DiscoveredChapter[] = [];
  for (const row of rawRows) {
    const normalizedRoute = normalizeRoutePath(row.href);
    if (seen.has(normalizedRoute)) continue;
    seen.add(normalizedRoute);
    const parts = normalizedRoute.split('/').filter(Boolean);
    const slug = parts[parts.length - 1] || '';
    if (!slug) continue;
    discovered.push({
      position: row.position,
      slug,
      route: normalizedRoute,
      title: row.title,
    });
  }

  if (discovered.length !== EXPECTED_CURRICULUM_CHAPTER_COUNT) {
    session.findings.push(
      makeFinding(
        'high',
        'curriculum_gap',
        indexRoute,
        `Curriculum discovery count mismatch: expected ${EXPECTED_CURRICULUM_CHAPTER_COUNT} chapters, found ${discovered.length}`,
        { expected: EXPECTED_CURRICULUM_CHAPTER_COUNT, discovered: discovered.length },
      ),
    );
  }

  return discovered;
}

async function checkSamePageAnchors(
  page: Page,
  route: string,
  findings: AuditFinding[],
): Promise<void> {
  const broken = await page.evaluate(() => {
    const links = Array.from(
      document.querySelectorAll('.rr-local-contents a[href^="#"], main .rr-chapter-body a[href^="#"]'),
    ) as HTMLAnchorElement[];
    const missing: Array<{ href: string; text: string }> = [];
    for (const link of links) {
      const href = link.getAttribute('href') || '';
      if (!href || href === '#' || href === '#main-content') continue;
      const targetId = href.slice(1);
      if (!targetId) continue;
      if (!document.getElementById(targetId)) {
        missing.push({
          href,
          text: (link.textContent || '').replace(/\s+/g, ' ').trim(),
        });
      }
    }
    return missing;
  });

  for (const item of broken) {
    findings.push(
      makeFinding(
        'medium',
        'ui_bug',
        route,
        `Broken same-page anchor link ${item.href} ("${item.text}")`,
        item,
      ),
    );
  }
}

async function scrollPageToHydrateLazyVisuals(page: Page): Promise<void> {
  const totalHeight = await page.evaluate(() => document.documentElement.scrollHeight);
  const steps = 6;
  for (let s = 1; s <= steps; s++) {
    const targetY = Math.round((totalHeight * s) / steps);
    await page.evaluate((y) => window.scrollTo(0, y), targetY);
    await page.waitForTimeout(120);
  }
  await page.waitForTimeout(200);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(100);
}

async function exerciseSafeChapterInteractions(
  page: Page,
  route: string,
  findings: AuditFinding[],
): Promise<void> {
  const startPath = normalizeRoutePath(new URL(page.url()).pathname);

  // 1. Expand up to 5 collapsed <details> elements inside main .rr-chapter-body
  try {
    const summaries = page.locator(
      'main .rr-chapter-body details:not([open]) > summary',
    );
    const count = Math.min(await summaries.count(), 5);
    for (let i = 0; i < count; i++) {
      const summary = summaries.nth(0);
      if (await summary.isVisible().catch(() => false)) {
        await summary.click({ timeout: 3000 });
      }
    }
  } catch (err) {
    findings.push(
      makeFinding('medium', 'ui_bug', route, `Failed expanding <details> element: ${(err as Error).message}`),
    );
  }

  // 2. Click up to 6 safe non-navigation buttons inside main .rr-chapter-body
  // Strictly exclude a[href], .mentorship-read-action, .rr-scenes, .rr-notes, header share/bookmark buttons, and Mentor UI triggers
  try {
    const safeButtons = page.locator(
      'main .rr-chapter-body button:not([disabled]):not(.mentorship-read-action button):not(.rr-scenes button):not(.rr-notes button):not(.rr-byline button):not(.mentor-vis-btn):not(.mentor-launcher):not(:has(a[href]))',
    );
    const btnCount = Math.min(await safeButtons.count(), 6);
    for (let i = 0; i < btnCount; i++) {
      const btn = safeButtons.nth(i);
      const isExcluded = await btn
        .evaluate((el) =>
          Boolean(
            el.closest(
              'a[href], .mentorship-read-action, .rr-scenes, .rr-notes, .rr-byline, .mentor-vis-btn, .mentor-launcher, .mentor-drawer-root',
            ),
          ),
        )
        .catch(() => true);
      if (isExcluded) continue;
      if (!(await btn.isVisible().catch(() => false))) continue;

      await btn.click({ timeout: 3000 });
      const currentPath = normalizeRoutePath(new URL(page.url()).pathname);
      if (currentPath !== startPath) {
        findings.push(
          makeFinding(
            'high',
            'ui_bug',
            route,
            `Interactive button unexpectedly navigated away from ${startPath} to ${currentPath}`,
          ),
        );
        await page.goto(`${new URL(page.url()).origin}${startPath}`, {
          waitUntil: 'domcontentloaded',
          timeout: 30000,
        });
        await waitForPageHydration(page, 'main .rr-chapter-body');
        break;
      }
    }
  } catch (err) {
    findings.push(
      makeFinding('medium', 'ui_bug', route, `Safe button interaction error: ${(err as Error).message}`),
    );
  }

  // 3. Test up to 2 range/number inputs inside main .rr-chapter-body (outside .rr-notes)
  try {
    const inputs = page.locator(
      'main .rr-chapter-body input[type="range"]:not([disabled]), main .rr-chapter-body input[type="number"]:not([disabled])',
    );
    const inputCount = Math.min(await inputs.count(), 2);
    for (let i = 0; i < inputCount; i++) {
      const input = inputs.nth(i);
      const inNotes = await input.evaluate((el) => Boolean(el.closest('.rr-notes'))).catch(() => true);
      if (inNotes || !(await input.isVisible().catch(() => false))) continue;

      const meta = await input.evaluate((el) => {
        const inp = el as HTMLInputElement;
        const min = Number(inp.min || 0);
        const max = Number(inp.max || 100);
        const mid = Number.isFinite(min) && Number.isFinite(max) ? Math.round((min + max) / 2) : 50;
        return { type: inp.type, value: String(mid) };
      });
      await input.fill(meta.value, { timeout: 3000 });
    }
  } catch (err) {
    findings.push(
      makeFinding('medium', 'ui_bug', route, `Input interaction error: ${(err as Error).message}`),
    );
  }
}

async function markChapterReadAndVerify(
  session: BrowserSession,
  route: string,
): Promise<number> {
  const { page, findings } = session;
  const beforeIds = await readCompletedChaptersFromStorage(page);
  const readButton = page.locator(CHAPTER_READ_BUTTON_SELECTOR);
  const buttonCount = await readButton.count();

  if (buttonCount === 0) {
    const screenshotPath = await session.captureFailureScreenshot(`missing-read-btn-${route}`);
    findings.push(
      makeFinding(
        'critical',
        'state_sync',
        route,
        `Missing "Mark this chapter as completed" button (${CHAPTER_READ_BUTTON_SELECTOR})`,
        undefined,
        screenshotPath,
      ),
    );
    return beforeIds.length;
  }

  const alreadyDisabled = await readButton.first().isDisabled();
  if (alreadyDisabled) {
    return beforeIds.length;
  }

  if (await page.locator('.mentor-backdrop').isVisible().catch(() => false)) {
    await page.keyboard.press('Escape');
    await page.waitForSelector('.mentor-backdrop', { state: 'hidden', timeout: 1500 }).catch(() => undefined);
  }

  await readButton.first().click({ timeout: 5000 });

  try {
    await page.waitForFunction(
      (sel: string) => {
        const btn = document.querySelector(sel) as HTMLButtonElement | null;
        return Boolean(btn && btn.disabled);
      },
      CHAPTER_READ_BUTTON_SELECTOR,
      { timeout: 5000 },
    );
  } catch {
    const screenshotPath = await session.captureFailureScreenshot(`read-btn-not-disabled-${route}`);
    findings.push(
      makeFinding(
        'high',
        'state_sync',
        route,
        'Read button did not transition to disabled state after click',
        undefined,
        screenshotPath,
      ),
    );
  }

  const afterClickIds = await readCompletedChaptersFromStorage(page);
  if (afterClickIds.length !== beforeIds.length + 1) {
    const screenshotPath = await session.captureFailureScreenshot(`storage-count-mismatch-${route}`);
    findings.push(
      makeFinding(
        'critical',
        'state_sync',
        route,
        `Expected ${COMPLETED_CHAPTERS_STORAGE_KEY} length to grow from ${beforeIds.length} to ${beforeIds.length + 1}, got ${afterClickIds.length}`,
        { beforeIds, afterClickIds },
        screenshotPath,
      ),
    );
  }

  // Reload page and confirm read-state persists without storage hydration errors
  await page.reload({ waitUntil: 'domcontentloaded', timeout: 30000 });
  await waitForPageHydration(page, CHAPTER_READ_BUTTON_SELECTOR);

  const persistedDisabled = await page.locator(CHAPTER_READ_BUTTON_SELECTOR).first().isDisabled();
  const afterReloadIds = await readCompletedChaptersFromStorage(page);
  const hydrationAlert = await page.evaluate(() => {
    const alerts = Array.from(document.querySelectorAll('[role="alert"], .op-badge--fail'));
    return alerts
      .map((el) => (el.textContent || '').trim())
      .find((txt) => /saved data could not be read|storage/i.test(txt)) || null;
  });

  if (!persistedDisabled || afterReloadIds.length !== afterClickIds.length) {
    const screenshotPath = await session.captureFailureScreenshot(`reload-state-lost-${route}`);
    findings.push(
      makeFinding(
        'critical',
        'state_sync',
        route,
        `Chapter read state did not persist after reload (persistedDisabled=${persistedDisabled}, beforeReload=${afterClickIds.length}, afterReload=${afterReloadIds.length})`,
        { afterClickIds, afterReloadIds },
        screenshotPath,
      ),
    );
  }

  if (hydrationAlert) {
    const screenshotPath = await session.captureFailureScreenshot(`hydration-alert-${route}`);
    findings.push(
      makeFinding(
        'critical',
        'state_sync',
        route,
        `Storage hydration error banner detected after reload: ${hydrationAlert}`,
        undefined,
        screenshotPath,
      ),
    );
  }

  return afterReloadIds.length;
}

export async function verifyMasteryProfileProgress(
  session: BrowserSession,
  config: AgentConfig,
  checkpoint: RunCheckpoint,
  afterRoute: string,
  expectedReadCount: number,
): Promise<void> {
  const profileRoute = `${localePrefixFor(config)}/tools/profile/`;
  const profileUrl = `${config.targetUrl}${profileRoute}`;
  session.setCurrentRoute(profileRoute);

  await session.page.goto(profileUrl, { waitUntil: 'domcontentloaded', timeout: 30000 });
  await waitForPageHydration(session.page, '.op-shell');
  await session.runPassiveDomChecks(profileRoute);

  const profileState = await session.page.evaluate(() => {
    const alertBanner = Array.from(document.querySelectorAll('[role="alert"], .op-badge--fail'))
      .map((el) => (el.textContent || '').replace(/\s+/g, ' ').trim())
      .find((txt) => /saved data could not be read|storage|could not be loaded/i.test(txt)) || null;

    const ringBtn = document.querySelector('.op-ring-btn:has(.op-ring-dot--c)') ??
      document.querySelectorAll('.op-ring-btn')[0] ??
      null;
    const ringText = (ringBtn?.textContent || '').replace(/\s+/g, ' ').trim();
    const ratioMatch = ringText.match(/(\d+)\s*\/\s*(\d+)/);
    const pctMatch = ringText.match(/\((\d+)%\)/);

    return {
      alertBanner,
      ringText,
      displayedDone: ratioMatch ? Number.parseInt(ratioMatch[1], 10) : null,
      displayedTotal: ratioMatch ? Number.parseInt(ratioMatch[2], 10) : null,
      profilePercent: pctMatch ? Number.parseInt(pctMatch[1], 10) : null,
    };
  });

  if (profileState.alertBanner) {
    const screenshotPath = await session.captureFailureScreenshot('profile-hydration-error');
    session.findings.push(
      makeFinding(
        'critical',
        'state_sync',
        profileRoute,
        `Mastery Profile displayed storage hydration error: ${profileState.alertBanner}`,
        profileState,
        screenshotPath,
      ),
    );
  }

  if (profileState.displayedDone !== expectedReadCount) {
    const screenshotPath = await session.captureFailureScreenshot('profile-count-mismatch');
    session.findings.push(
      makeFinding(
        'critical',
        'state_sync',
        profileRoute,
        `Mastery Profile mismatch after ${afterRoute}: expected ${expectedReadCount} read chapters, displayed ${profileState.displayedDone}`,
        profileState,
        screenshotPath,
      ),
    );
  }

  const prevSnapshot = checkpoint.masterySnapshots.at(-1);
  if (prevSnapshot && profileState.displayedDone !== null && profileState.displayedDone < prevSnapshot.readCount) {
    const screenshotPath = await session.captureFailureScreenshot('profile-non-monotonic');
    session.findings.push(
      makeFinding(
        'critical',
        'state_sync',
        profileRoute,
        `Mastery Profile progress regressed from ${prevSnapshot.readCount} to ${profileState.displayedDone}`,
        { prevSnapshot, profileState },
        screenshotPath,
      ),
    );
  }

  await recordMasterySnapshot(config.checkpointPath, checkpoint, {
    afterRoute,
    readCount: expectedReadCount,
    profilePercent: profileState.profilePercent,
  });
}

export async function runCurriculumPhase(params: {
  session: BrowserSession;
  config: AgentConfig;
  checkpoint: RunCheckpoint;
  corpus: CorpusStore;
  existingShardHashes?: Map<string, string>;
  onShardExtracted?: (shard: BrainShard) => Promise<void> | void;
}): Promise<CurriculumPhaseResult> {
  const { session, config, checkpoint, corpus, existingShardHashes, onShardExtracted } = params;
  const discovered = await discoverCurriculumChapters(session, config);

  let queue = discovered;
  if (config.chapter) {
    const target = config.chapter.toLowerCase();
    const numeric = Number.parseInt(target, 10);
    queue = discovered.filter(
      (ch) => ch.slug.toLowerCase() === target || (Number.isFinite(numeric) && ch.position === numeric),
    );
    if (queue.length === 0) {
      session.findings.push(
        makeFinding(
          'high',
          'curriculum_gap',
          '/curriculum/',
          `--chapter="${config.chapter}" did not match any discovered curriculum chapter.`,
        ),
      );
    }
  }

  if (config.limit !== undefined) {
    queue = queue.slice(0, config.limit);
  }

  const processedRoutes: string[] = [];
  const skippedRoutes: string[] = [];
  const failedRoutes: string[] = [];
  const shards: BrainShard[] = [];
  const completedSet = new Set(checkpoint.completedRoutes.map(normalizeRoutePath));

  for (let i = 0; i < queue.length; i++) {
    const chapter = queue[i];
    if (config.resume && completedSet.has(chapter.route)) {
      skippedRoutes.push(chapter.route);
      continue;
    }

    const fullUrl = `${config.targetUrl}${chapter.route}`;
    session.setCurrentRoute(chapter.route);

    try {
      await session.page.goto(fullUrl, { waitUntil: 'domcontentloaded', timeout: 30000 });
      await waitForPageHydration(session.page, 'main .rr-chapter-body');
      await scrollPageToHydrateLazyVisuals(session.page);
      await session.runPassiveDomChecks(chapter.route);
      await checkSamePageAnchors(session.page, chapter.route, session.findings);

      const snapshot = await captureRenderedDomSnapshot(session.page, {
        route: chapter.route,
        url: fullUrl,
        locale: config.locale,
        kind: 'chapter',
        id: `chapter-${String(chapter.position).padStart(2, '0')}-${chapter.slug}`,
      });

      const currentHash = computeSha256(normalizeCorpusText(snapshot.rawText));
      const priorHash = existingShardHashes?.get(chapter.route);

      if (config.incremental && priorHash && priorHash === currentHash) {
        corpus.recordVisit({
          route: snapshot.route,
          url: snapshot.url,
          rawText: snapshot.rawText,
          headings: snapshot.headings,
          sections: snapshot.sections,
        });
        skippedRoutes.push(chapter.route);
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

      await exerciseSafeChapterInteractions(session.page, chapter.route, session.findings);

      const readCount = await markChapterReadAndVerify(session, chapter.route);
      await corpus.save(config.visitedCorpusPath);
      await session.persistState();
      await recordCompletedRoute(config.checkpointPath, checkpoint, chapter.route);
      completedSet.add(chapter.route);
      processedRoutes.push(chapter.route);

      const processedIdx = processedRoutes.length;
      const isLast = i === queue.length - 1;
      if (processedIdx === 1 || processedIdx % 10 === 0 || isLast) {
        await verifyMasteryProfileProgress(
          session,
          config,
          checkpoint,
          chapter.route,
          readCount,
        );
      }
    } catch (err) {
      const screenshotPath = await session
        .captureFailureScreenshot(`chapter-error-${chapter.slug}`)
        .catch(() => undefined);
      session.findings.push(
        makeFinding(
          'critical',
          'ui_bug',
          chapter.route,
          `Chapter crawl failed on ${chapter.route}: ${(err as Error).message}`,
          { stack: (err as Error).stack },
          screenshotPath,
        ),
      );
      await recordFailedRoute(config.checkpointPath, checkpoint, chapter.route);
      failedRoutes.push(chapter.route);
    }
  }

  return {
    discoveredCount: discovered.length,
    processedRoutes,
    skippedRoutes,
    failedRoutes,
    shards,
  };
}
