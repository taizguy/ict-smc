import crypto from 'node:crypto';
import { waitForAppHydrated, type BrowserSession } from '../browser.ts';
import type { AgentConfig, AuditFinding, RunCheckpoint } from '../types.ts';

export interface MentorUiPhaseResult {
  launcherVisible: boolean;
  visualsCount: number;
  lookupCitationCount: number;
  offlineFallbackOk: boolean;
  darkModeBg: string | null;
  urduRtlDir: string | null;
  examLockedBeforeSubmit: boolean;
  examUnlockedAfterSubmit: boolean;
  storageIsolated: boolean;
  sessionPersisted: boolean;
}

const PROTECTED_LOCAL_STORAGE_PREFIX = 'ict_academy_';
const PROTECTED_LOCAL_STORAGE_EXACT = new Set([
  'learnsmc_chartlab_v2',
  'learnsmc_kg_v1',
  'learnsmc_journal_v2',
]);

function makeCriticalFinding(route: string, message: string, screenshotPath?: string): AuditFinding {
  return {
    id: crypto.randomUUID(),
    severity: 'critical',
    category: 'ui_bug',
    route,
    message,
    ...(screenshotPath ? { screenshotPath } : {}),
    timestamp: new Date().toISOString(),
  };
}

async function readProtectedStorageSnapshot(session: BrowserSession): Promise<Record<string, string | null>> {
  return session.page.evaluate(
    ({ prefix, exact }) => {
      const out: Record<string, string | null> = {};
      for (let i = 0; i < window.localStorage.length; i++) {
        const key = window.localStorage.key(i);
        if (!key) continue;
        if (key.startsWith(prefix) || exact.includes(key)) {
          out[key] = window.localStorage.getItem(key);
        }
      }
      return out;
    },
    { prefix: PROTECTED_LOCAL_STORAGE_PREFIX, exact: [...PROTECTED_LOCAL_STORAGE_EXACT] },
  );
}

/**
 * Verify the live Wave 4 LearnSMC Hybrid Mentor UI in a real browser:
 * launcher, lazy drawer, Visuals tab, Lookup tab, Ask Mentor offline fallback,
 * Light/Dark themes, Urdu RTL, Exam Lock lifecycle, and localStorage isolation.
 */
export async function runMentorUiPhase(params: {
  session: BrowserSession;
  config: AgentConfig;
  checkpoint: RunCheckpoint;
}): Promise<MentorUiPhaseResult> {
  const { session, config, checkpoint } = params;
  const page = session.page;

  const ch1Route = '/learn/what-actually-moves-price/';
  const urCh1Route = '/ur/learn/what-actually-moves-price/';
  const examRoute = '/tools/profile/exams/foundations-mechanics/';

  const fail = async (route: string, msg: string, label: string) => {
    const shot = await session.captureFailureScreenshot(label).catch(() => undefined);
    session.findings.push(makeCriticalFinding(route, msg, shot));
  };

  // 1. Chapter 1 (EN): launcher, lazy drawer, Visuals, Lookup, Ask Mentor fallback, Light/Dark
  session.setCurrentRoute(ch1Route);
  await page.goto(`${config.targetUrl}${ch1Route}`, { waitUntil: 'domcontentloaded', timeout: 30000 });
  await waitForAppHydrated(page);
  await session.runPassiveDomChecks(ch1Route);
  if (!checkpoint.completedRoutes.includes(ch1Route)) checkpoint.completedRoutes.push(ch1Route);

  const initialStorage = await readProtectedStorageSnapshot(session);

  const launcher = page.locator('button[aria-label="Open LearnSMC Mentor"]');
  const launcherVisible = await launcher.isVisible().catch(() => false);
  if (!launcherVisible) {
    await fail(ch1Route, 'Floating Mentor launcher button is not visible.', 'mentor-launcher-missing');
  }

  await launcher.click();
  await page.waitForSelector('.mentor-drawer', { state: 'visible', timeout: 15000 });

  await page.waitForSelector('.mentor-vis-trigger', { state: 'visible', timeout: 10000 }).catch(() => undefined);
  const visualsCount = await page.locator('button.mentor-vis-trigger').count();
  if (visualsCount === 0) {
    await fail(ch1Route, 'Mentor Visuals tab listed 0 visuals on Chapter 1.', 'mentor-visuals-empty');
  }

  const visDetailVisible = await page.locator('.mentor-vis-detail').first().isVisible().catch(() => false);
  if (!visDetailVisible && visualsCount > 0) {
    await page.locator('button.mentor-vis-trigger').first().click();
  }
  const hasSummaryDetail = await page.locator('.mentor-vis-detail').first().isVisible().catch(() => false);
  if (!hasSummaryDetail) {
    await fail(ch1Route, 'Expanding a visual did not render wave2Explanation details.', 'mentor-vis-detail-missing');
  }

  // Lookup tab
  await page.locator('.mentor-tabs button[role="tab"]').nth(1).click();
  await page.locator('.mentor-body input.mentor-input').fill('order book');
  await page.locator('.mentor-body button[type="submit"].mentor-primary-btn').click();
  await page.waitForSelector('.mentor-body a.mentor-link', { state: 'visible', timeout: 10000 }).catch(() => undefined);
  const lookupCitationCount = await page.locator('.mentor-body a.mentor-link').count();
  if (lookupCitationCount === 0) {
    await fail(ch1Route, 'Mentor Lookup returned 0 cited LearnSMC results for "order book".', 'mentor-lookup-empty');
  }

  // Ask Mentor tab (Static Brain fallback on vite preview)
  await page.locator('.mentor-tabs button[role="tab"]').nth(2).click();
  await page.locator('.mentor-composer input.mentor-input').fill('What moves price?');
  await page.locator('.mentor-composer button[type="submit"].mentor-primary-btn').click();
  await page
    .waitForFunction(
      () => {
        const nodes = document.querySelectorAll('.mentor-msg.is-assistant .mentor-msg-text');
        const last = nodes[nodes.length - 1];
        const text = last?.textContent?.trim() || '';
        return text.length > 0 && !/thinking/i.test(text);
      },
      undefined,
      { timeout: 8000 },
    )
    .catch(() => undefined);
  const assistantText = await page.locator('.mentor-msg.is-assistant .mentor-msg-text').last().textContent().catch(() => '');
  const offlineFallbackOk = Boolean(assistantText && /offline curriculum index/i.test(assistantText));
  if (!offlineFallbackOk) {
    await fail(ch1Route, 'Ask Mentor did not render Static Brain fallback reply.', 'mentor-fallback-missing');
  }

  // Dark mode check
  await page.evaluate(() => {
    document.documentElement.dataset.theme = 'dark';
  });
  await page.waitForTimeout(80);
  const darkModeBg = await page.locator('.mentor-drawer').evaluate((el) => getComputedStyle(el).backgroundColor);
  if (darkModeBg !== 'rgb(8, 9, 10)') {
    await fail(ch1Route, `Expected Grok Dark drawer background rgb(8, 9, 10), got ${darkModeBg}.`, 'mentor-dark-theme');
  }
  await session.runPassiveDomChecks(ch1Route);
  await page.evaluate(() => {
    delete document.documentElement.dataset.theme;
  });

  await page.locator('.mentor-close-btn').click();
  await page.waitForSelector('.mentor-drawer', { state: 'hidden', timeout: 5000 }).catch(() => undefined);

  // 2. Urdu RTL check
  session.setCurrentRoute(urCh1Route);
  await page.goto(`${config.targetUrl}${urCh1Route}`, { waitUntil: 'domcontentloaded', timeout: 30000 });
  await waitForAppHydrated(page);
  await page.locator('button[aria-label="Open LearnSMC Mentor"]').click();
  await page.waitForSelector('.mentor-drawer', { state: 'visible', timeout: 15000 });
  const urduRtlDir = await page.locator('.mentor-drawer-root').getAttribute('dir');
  if (urduRtlDir !== 'rtl') {
    await fail(urCh1Route, `Expected dir="rtl" on .mentor-drawer-root for /ur/, got "${urduRtlDir}".`, 'mentor-ur-rtl');
  }
  await session.runPassiveDomChecks(urCh1Route);
  await page.locator('.mentor-close-btn').click();
  await page.waitForSelector('.mentor-drawer', { state: 'hidden', timeout: 5000 }).catch(() => undefined);

  // 3. Exam Lock check (isolated fresh Playwright context so prior exam runs never leak submission state)
  let examLockedBeforeSubmit = false;
  let examUnlockedAfterSubmit = false;
  session.setCurrentRoute(examRoute);
  const examContext = await session.browser.newContext({ viewport: { width: 1440, height: 900 } });
  try {
    const examPage = await examContext.newPage();
    await examPage.goto(`${config.targetUrl}${examRoute}`, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await waitForAppHydrated(examPage);
    await examPage.waitForSelector('form.op-stack fieldset.op-card', { state: 'visible', timeout: 20000 });

    await examPage.locator('button[aria-label="Open LearnSMC Mentor"]').click();
    await examPage.waitForSelector('.mentor-drawer', { state: 'visible', timeout: 15000 });
    await examPage.locator('.mentor-tabs button[role="tab"]').nth(2).click();
    examLockedBeforeSubmit = await examPage.locator('.mentor-composer input.mentor-input').isDisabled().catch(() => false);
    if (!examLockedBeforeSubmit) {
      await fail(examRoute, 'Exam Lock did not disable Mentor chat input before exam submission.', 'mentor-exam-lock-before');
    }
    await examPage.locator('.mentor-close-btn').click();
    await examPage.waitForSelector('.mentor-drawer', { state: 'hidden', timeout: 5000 }).catch(() => undefined);

    const fieldsets = examPage.locator('form.op-stack fieldset.op-card');
    const qCount = await fieldsets.count();
    for (let i = 0; i < qCount; i++) {
      await fieldsets.nth(i).locator('label.op-option-card').first().click();
    }
    await examPage.locator('form.op-stack button[type="submit"].op-pill-primary').first().click();
    await examPage.waitForSelector('section.op-card p.op-h2.op-num', { state: 'visible', timeout: 15000 });

    await examPage.locator('button[aria-label="Open LearnSMC Mentor"]').click();
    await examPage.waitForSelector('.mentor-drawer', { state: 'visible', timeout: 15000 });
    await examPage.locator('.mentor-tabs button[role="tab"]').nth(2).click();
    const disabledAfter = await examPage.locator('.mentor-composer input.mentor-input').isDisabled().catch(() => true);
    examUnlockedAfterSubmit = !disabledAfter;
    if (!examUnlockedAfterSubmit) {
      await fail(examRoute, 'Mentor chat input remained disabled after exam submission.', 'mentor-exam-unlock-after');
    }
    await examPage.locator('.mentor-close-btn').click();
  } finally {
    await examContext.close();
  }

  // 4. Storage isolation & sessionStorage persistence check
  const finalStorage = await readProtectedStorageSnapshot(session);
  const storageIsolated = JSON.stringify(initialStorage) === JSON.stringify(finalStorage);
  if (!storageIsolated) {
    await fail(examRoute, 'Protected localStorage keys were modified during Mentor UI flow.', 'mentor-storage-leak');
  }

  const sessionPersisted = await page.evaluate(() => {
    const raw = window.sessionStorage.getItem('learnsmc_mentor_session_v1');
    return Boolean(raw && raw.includes('What moves price?'));
  });
  if (!sessionPersisted) {
    await fail(examRoute, 'Mentor sessionStorage did not persist chat history.', 'mentor-session-missing');
  }

  return {
    launcherVisible,
    visualsCount,
    lookupCitationCount,
    offlineFallbackOk,
    darkModeBg,
    urduRtlDir,
    examLockedBeforeSubmit,
    examUnlockedAfterSubmit,
    storageIsolated,
    sessionPersisted,
  };
}
