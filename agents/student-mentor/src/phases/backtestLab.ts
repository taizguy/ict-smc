import crypto from 'node:crypto';
import type { Page } from 'playwright';
import { waitForAppHydrated, type BrowserSession } from '../browser.ts';
import { saveCheckpoint } from '../checkpoint.ts';
import type {
  AgentConfig,
  AuditCategory,
  AuditFinding,
  AuditSeverity,
  LabRunSummary,
  RunCheckpoint,
} from '../types.ts';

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

async function waitForBacktestCanvas(page: Page): Promise<boolean> {
  try {
    await page.waitForFunction(() => {
      const c = document.querySelector('.studio-canvas-stage canvas') as HTMLCanvasElement | null;
      if (!c) return false;
      const r = c.getBoundingClientRect();
      return r.width > 50 && r.height > 50;
    }, undefined, { timeout: 20000 });
    return true;
  } catch {
    return false;
  }
}

export async function runBacktestLabPhase(params: {
  session: BrowserSession;
  config: AgentConfig;
  checkpoint: RunCheckpoint;
}): Promise<LabRunSummary> {
  const { session, config, checkpoint } = params;
  const prefix = config.locale === 'ur' ? '/ur' : '';
  const route = `${prefix}/tools/backtest/`;
  const url = `${config.targetUrl}${route}`;

  session.setCurrentRoute(route);
  await session.page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });
  await waitForAppHydrated(session.page);
  const canvasReady = await waitForBacktestCanvas(session.page);
  await session.runPassiveDomChecks(route);

  if (!canvasReady) {
    const shot = await session.captureFailureScreenshot('backtest-no-canvas').catch(() => undefined);
    session.findings.push(
      makeFinding('critical', 'ui_bug', route, 'Backtest Lab canvas failed to render with non-zero dimensions', undefined, shot),
    );
  }

  // 1. Toggle Blind Mode
  let blindModeActive = false;
  const blindBtn = session.page.locator('button.studio-btn:has-text("Blind Mode")').first();
  if ((await blindBtn.count()) > 0) {
    await blindBtn.click({ timeout: 5000 });
    await session.page.waitForTimeout(400);
    const cls = (await blindBtn.getAttribute('class')) || '';
    blindModeActive = cls.includes('is-active');
    if (!blindModeActive) {
      session.findings.push(
        makeFinding('medium', 'ui_bug', route, 'Blind Mode button did not enter is-active state'),
      );
    }
  }

  // 2. Killzone Jump-To & step forward
  const jumpBtn = session.page.locator('button.studio-btn:has-text("[N] 09:30")').first();
  if ((await jumpBtn.count()) > 0) {
    await jumpBtn.click({ timeout: 3000 }).catch(() => undefined);
  }
  const step1Btn = session.page.locator('button[title*="Step +1"]').first();
  if ((await step1Btn.count()) > 0) {
    await step1Btn.click({ timeout: 2000 }).catch(() => undefined);
  }

  // 3. Place Buy Market order if enabled, step +10
  let orderPlaced = false;
  const buyBtn = session.page.locator('button.studio-btn.studio-btn-buy:has-text("Buy Market")').first();
  if ((await buyBtn.count()) > 0 && !(await buyBtn.isDisabled().catch(() => true))) {
    await buyBtn.click({ timeout: 3000 });
    orderPlaced = true;
    const step10Btn = session.page.locator('button[title*="Step +10"]').first();
    if ((await step10Btn.count()) > 0) {
      await step10Btn.click({ timeout: 2000 }).catch(() => undefined);
    }
  }

  // 4. Log a Skipped Setup
  let skippedLogged = false;
  const skipSelect = session.page.locator('select[aria-label="Skip setup reason"]').first();
  const skipBtn = session.page.locator('button.studio-btn:has-text("Log Skipped Setup")').first();
  if ((await skipSelect.count()) > 0 && (await skipBtn.count()) > 0) {
    await skipSelect.selectOption('Chop / No Setup');
    await skipBtn.click({ timeout: 3000 });
    skippedLogged = true;
  }

  // 5. Open & close 8-Playbook Lesson Drawer
  let drawerToggled = false;
  const drawerBtn = session.page.locator('button.studio-btn:has-text("Lesson Drawer")').first();
  if ((await drawerBtn.count()) > 0) {
    await drawerBtn.click({ timeout: 3000 });
    const closeDrawerBtn = session.page.locator('aside.bt-lesson-drawer button[aria-label="Close Lesson Drawer"]').first();
    if ((await closeDrawerBtn.count()) > 0) {
      await closeDrawerBtn.click({ timeout: 3000 });
      await session.page.locator('aside.bt-lesson-drawer').waitFor({ state: 'hidden', timeout: 3000 }).catch(() => undefined);
    } else {
      await drawerBtn.click({ timeout: 3000 }).catch(() => undefined);
    }
    drawerToggled = true;
  }

  // 6. Exercise Export JSON & Export CSV
  let exportsTriggered = 0;
  for (const label of ['Export JSON', 'Export CSV']) {
    const expBtn = session.page.locator(`button.studio-btn:has-text("${label}")`).first();
    if ((await expBtn.count()) > 0) {
      const [download] = await Promise.all([
        session.page.waitForEvent('download', { timeout: 4000 }).catch(() => null),
        expBtn.click({ timeout: 3000 }),
      ]);
      if (download) exportsTriggered++;
    }
  }

  // 7. Reload & verify learnsmc_backtest_sessions_v1 and learnsmc_backtest_journal_v2 persistence
  await session.page.reload({ waitUntil: 'domcontentloaded', timeout: 30000 });
  await waitForAppHydrated(session.page);
  await waitForBacktestCanvas(session.page);

  const storageState = await session.page.evaluate(() => {
    let sessions = null;
    let journal = null;
    try {
      const rawS = window.localStorage.getItem('learnsmc_backtest_sessions_v1');
      sessions = rawS ? JSON.parse(rawS) : null;
    } catch {
      sessions = null;
    }
    try {
      const rawJ = window.localStorage.getItem('learnsmc_backtest_journal_v2');
      journal = rawJ ? JSON.parse(rawJ) : null;
    } catch {
      journal = null;
    }
    return { sessions, journal };
  });

  const sessionsPersisted =
    Boolean(storageState.sessions) &&
    storageState.sessions.version === 1 &&
    (!skippedLogged || (Array.isArray(storageState.sessions.skippedSetups) && storageState.sessions.skippedSetups.length >= 1));

  if (!sessionsPersisted) {
    const shot = await session.captureFailureScreenshot('backtest-persistence-failed').catch(() => undefined);
    session.findings.push(
      makeFinding(
        'critical',
        'state_sync',
        route,
        'learnsmc_backtest_sessions_v1 did not persist blind session / skipped setup across reload',
        storageState,
        shot,
      ),
    );
  }

  await session.persistState();

  const summary: LabRunSummary = {
    labId: 'backtest',
    route,
    completedAt: new Date().toISOString(),
    passed: canvasReady && sessionsPersisted,
    metrics: {
      canvasReady,
      blindModeActive,
      orderPlaced,
      skippedLogged,
      drawerToggled,
      exportsTriggered,
      persistedSkippedCount: Array.isArray(storageState.sessions?.skippedSetups)
        ? storageState.sessions.skippedSetups.length
        : 0,
      persistedClosedTrades: Array.isArray(storageState.journal) ? storageState.journal.length : 0,
    },
  };

  checkpoint.wave2 = {
    ...checkpoint.wave2,
    labsCompleted: Array.from(new Set([...(checkpoint.wave2?.labsCompleted ?? []), 'backtest'])),
    labSummaries: [...(checkpoint.wave2?.labSummaries ?? []), summary],
  };
  await saveCheckpoint(config.checkpointPath, checkpoint);

  return summary;
}
